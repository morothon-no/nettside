// Morothon — separat Worker, ingen database eller innlogging på publikumssidene.
const origin='https://www.morothon.no'
const callback=origin+'/admin/'
const repo='morothon-no/nettside'
const file='/repos/'+repo+'/contents/innhold/lop.json'
const utf=new TextEncoder()
const decode=b=>new TextDecoder('utf-8',{fatal:true,ignoreBOM:false}).decode(b)
function b64(bytes){
  let text=''
  for(const byte of bytes)text+=String.fromCharCode(byte)
  return btoa(text)
}
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const sha=s=>typeof s==='string' && /^[a-f0-9]{40}$/.test(s)
const fail=status=>{throw Object.assign(Error(),{status})}
const valid=(condition,status=400)=>{if(!condition)fail(status)}

async function sessionKey(env){
  const key=await crypto.subtle.digest('SHA-256',utf.encode('morothon-login-v1:'+env.CLIENT_SECRET))
  return crypto.subtle.importKey('raw',key,'AES-GCM',false,['encrypt','decrypt'])
}
async function seal(env,session){
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const box=await crypto.subtle.encrypt({name:'AES-GCM',iv},await sessionKey(env),utf.encode(JSON.stringify(session)))
  return b64(iv)+'.'+b64(new Uint8Array(box))
}
async function unseal(env,ticket){
  try{
    const [iv,box]=ticket.split('.')
    const session=JSON.parse(decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(iv)},await sessionKey(env),bytes(box))))
    valid(session.until>Date.now(),401)
    return session
  }catch{fail(401)}
}

async function handle(path,input,env){
  const {CLIENT_ID:id,CLIENT_SECRET:secret}=env
  valid(id&&secret,503)
  const headers={'User-Agent':'Morothon-redaktor',Accept:'application/json','Content-Type':'application/json'}
  async function git(route,token,method='GET',body){
    const r=await fetch('https://api.github.com'+route,{method,redirect:'error',
      headers:{...headers,Authorization:'Bearer '+token},body:body&&JSON.stringify(body)})
    if(!r.ok)fail([401,403,404,409,422,429].includes(r.status)?r.status:502)
    return r.json()
  }
  async function access(token){
    const {installations}=await git('/user/installations',token)
    const install=installations.find(i=>i.account?.login===repo.split('/')[0])
    valid(install&&install.repository_selection==='selected'&&!install.suspended_at,403)
    const result=await git('/user/installations/'+install.id+'/repositories',token)
    valid(result.total_count===1&&result.repositories[0]?.full_name===repo&&result.repositories[0]?.permissions?.push,403)
  }
  if(path==='/config')return {id}
  if(path==='/login'){
    valid(typeof input.code==='string'&&/^[a-zA-Z0-9_-]{8,128}$/.test(input.code))
    valid(typeof input.verifier==='string'&&/^[A-Za-z0-9_-]{43,128}$/.test(input.verifier))
    const r=await fetch('https://github.com/login/oauth/access_token',{method:'POST',redirect:'error',headers,
      body:JSON.stringify({client_id:id,client_secret:secret,redirect_uri:callback,code:input.code,code_verifier:input.verifier})})
    valid(r.ok,502)
    const {access_token:token,expires_in}=await r.json()
    valid(token,401)
    await access(token)
    const {login}=await git('/user',token)
    const until=Date.now()+Math.min(expires_in||10800,10800)*1000
    return {login,until,ticket:await seal(env,{token,until})}
  }
  const {token}=await unseal(env,input.ticket)
  if(path==='/logout'){
    const r=await fetch('https://api.github.com/applications/'+id+'/token',{method:'DELETE',redirect:'error',
      headers:{...headers,Authorization:'Basic '+btoa(id+':'+secret)},body:JSON.stringify({access_token:token})})
    valid(r.ok||r.status===404,502)
    return {ok:true}
  }
  await access(token)
  if(path==='/read'){
    const ref=input.ref||'main'
    valid(ref==='main'||sha(ref))
    const r=await git(file+'?ref='+ref,token)
    return {sha:r.sha,data:JSON.parse(decode(bytes(r.content)))}
  }
  if(path==='/history'){
    const list=await git('/repos/'+repo+'/commits?path=innhold%2Flop.json&sha=main&per_page=2',token)
    return {latest:list[0]?.sha,previous:list[0]?.parents?.[0]?.sha}
  }
  valid(path==='/publish',404)
  const {data,version,undo}=input
  valid(sha(version)&&typeof undo==='boolean'&&data?.arrangement?.navn&&Array.isArray(data.distanser)&&data.distanser.map(x=>x.id).sort().join()==='barn,junior,kort,lang')
  const encoded=utf.encode(JSON.stringify(data,null,2)+'\n')
  valid(encoded.length<250000,413)
  const r=await git(file,token,'PUT',{branch:'main',sha:version,content:b64(encoded),
    message:undo?'Gjenopprett forrige løpsinnhold fra admin':'Oppdater løpsinnhold fra admin'})
  valid(sha(r.commit?.sha)&&sha(r.content?.sha),502)
  return {revision:r.commit.sha,blob:r.content.sha}
}
export default {
  async fetch(req,env){
    const url=new URL(req.url)
    const headers={'Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff'}
    if(req.headers.get('Origin')!==origin||url.search)return new Response(null,{status:403,headers})
    headers['Access-Control-Allow-Origin']=origin
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,
      'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600'}})
    try{
      valid(req.method==='POST'&&req.headers.get('Content-Type')==='application/json',405)
      valid(Number(req.headers.get('Content-Length')||0)<=300000,413)
      const input=await req.json().catch(()=>fail(400))
      const result=await handle(url.pathname,input,env)
      return Response.json(result,{headers})
    }catch(e){
      return Response.json({ok:false},{status:e.status||502,headers})
    }
  }
}
