import {test} from 'node:test'
import assert from 'node:assert/strict'
import app from './publisering.mjs'
import original from '../innhold/lop.json' with {type:'json'}
const env={CLIENT_ID:'test',CLIENT_SECRET:'kun i lokal test'}
const version='a'.repeat(40), origin='https://www.morothon.no'
function call(path,input={},site=origin,method='POST'){
  return app.fetch(new Request('https://example.org/'+path,{method,headers:{Origin:site,'Content-Type':'application/json'},body:method==='POST'?JSON.stringify(input):null}),env)
}
test('Avviser andre nettsteder og ugyldige økter før kontakt med GitHub',async()=>{
  assert.equal((await call('config',{},'https://example.org')).status,403)
  assert.equal((await call('config',{},origin,'GET')).status,405)
  assert.equal((await call('config',{},origin,'OPTIONS')).status,204)
  for(const path of ['read','history','publish']){
    assert.equal((await call(path)).status,401)
    assert.equal((await call(path,{ticket:'invalid'})).status,401)
  }
  assert.equal((await call('login',{code:'mangler'})).status,400)
  assert.deepEqual(await (await call('config')).json(),{id:'test'})
})
test('Innlogging, skrivetilgang, utkast, versjonskonflikt, publisering, angre og utlogging',async t=>{
 let push=false,conflict=false,count=1,db=original,writes=0
 t.mock.method(globalThis,'fetch',async(url,init)=>{
   if(url==='https://github.com/login/oauth/access_token'){
     assert.equal(JSON.parse(init.body).code_verifier,'x'.repeat(64))
     return Response.json({access_token:'test-intern',expires_in:3600})
   }
   if(url.endsWith('/applications/test/token'))return new Response(null,{status:204})
   assert.equal(init.headers.Authorization,'Bearer test-intern')
   if(url.endsWith('/user/installations'))return Response.json({installations:[{account:{login:'morothon-no'},id:1,repository_selection:'selected'}]})
   if(url.endsWith('/user/installations/1/repositories'))return Response.json({total_count:count,repositories:[{full_name:'morothon-no/nettside',permissions:{push}}]})
   if(url.endsWith('/user'))return Response.json({login:'testbruker'})
   if(url.endsWith('/contents/innhold/lop.json?ref=main'))return Response.json({sha:version,content:Buffer.from(JSON.stringify(db)).toString('base64')})
   assert.equal(url,'https://api.github.com/repos/morothon-no/nettside/contents/innhold/lop.json')
   const body=JSON.parse(init.body)
   assert.equal(body.branch,'main')
   assert.equal(body.sha,version)
   if(conflict)return new Response(null,{status:409})
   db=JSON.parse(Buffer.from(body.content,'base64'))
   writes++
   return Response.json({content:{sha:version},commit:{sha:version}})
 })
 const auth={code:'testverdi',verifier:'x'.repeat(64)}
 assert.equal((await call('login',auth)).status,403)
 push=true;count=2
 assert.equal((await call('login',auth)).status,403)
 count=1
 const login=await (await call('login',auth)).json()
 assert.equal(login.login,'testbruker')
 assert(!JSON.stringify(login).includes('test-intern'))
 assert.deepEqual(await (await call('read',login)).json(),{sha:version,data:original})
 const patch=structuredClone(original)
 patch.distanser[0].alder='Fra 13 år – æøå'
 const input={version,data:patch,undo:false,ticket:login.ticket}
 assert.equal((await call('publish',{...input,ticket:'invalid'})).status,401)
 push=false
 for(const path of ['read','history'])assert.equal((await call(path,login)).status,403)
 assert.equal((await call('publish',input)).status,403)
 push=true;conflict=true
 assert.equal((await call('publish',input)).status,409)
 assert.equal(writes,0)
 conflict=false
 assert.equal((await call('publish',input)).status,200)
 assert.deepEqual(db,patch)
 assert.equal((await call('publish',{...input,undo:true,data:original})).status,200)
 assert.deepEqual(db,original)
 assert.equal(writes,2)
 assert.equal((await call('logout',login)).status,200)
})
