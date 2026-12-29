import {safeLink,kontaktlenke,safeMedia} from './season.mjs'

const sha=/^[a-f0-9]{40}$/
export const lik=(a,b)=>JSON.stringify(a)===JSON.stringify(b)

export function endringer(a,b,path=[],out=[]){
  if(lik(a,b)) return out
  if(a && b && typeof a==='object' && typeof b==='object' && Array.isArray(a)===Array.isArray(b)){
    for(const k of new Set([...Object.keys(a),...Object.keys(b)]))endringer(a[k],b[k],[...path,k],out)
  }else out.push({path,from:a,to:b})
  return out
}

export function kontroller(d,grupper,feltfeil){
  const feil=[]
  for(const g of grupper){
    const rows=g.list?d[g.name]:[d[g.name]]
    if(!Array.isArray(rows)||rows.length<(g.list?.min||0)||rows.length>(g.list?.max??Infinity)){
      feil.push({g,i:-1,text:'Kontroller antall oppføringer.'})
      continue
    }
    rows.forEach((row,i)=>{
      function add(f,msg){feil.push({g,i,f:f?.name,text:[g.list&&('Nr. '+(i+1)),f?.label,msg].filter(Boolean).join(' · ')})}
      for(const f of g.fields){
        const v=row?.[f.name]
        const msg=feltfeil(f,v)
        if(msg)add(f,msg)
        else if(v && f.type==='select'&&!f.options.values.some(o=>o.value===v))add(f,'Velg en gyldig verdi.')
        else if(v && ['file','image'].includes(f.type)&&!safeMedia(v))add(f,'Kontroller filnavnet.')
        else if(v && f.pattern?.regex?.includes('https:')&&!(g.name==='kontakt'?kontaktlenke:safeLink)(v))add(f,'Ugyldig lenke.')
      }
      if(g.name==='priser'){
        if(row.fra>row.til||row.til>d.arrangement.dato||row.til<d.arrangement.paameldingFra)add(null,'Sjekk prisperioden mot løpsdato og påmeldingsstart.')
        if(rows.slice(0,i).some(q=>q.alder===row.alder&&q.fra<=row.til&&q.til>=row.fra))add(null,'Prisperiodene overlapper.')
      }
    })
  }
  const a=d.arrangement
  if(a.paameldingFra>a.paameldingTil||a.paameldingTil>a.dato)feil.push({g:grupper.find(g=>g.name==='arrangement'),i:0,text:'Sjekk påmeldingsperioden.'})
  if(d.distanser.map(x=>x.id).sort().join()!=='barn,junior,kort,lang')feil.push({g:grupper.find(g=>g.name==='distanser'),i:-1,text:'Kontroller distansene.'})
  return feil
}

export const worker='https://morothon-publisering.damofra75.workers.dev'
export function github(send=fetch){
  async function api(path,data={}){
    const init={method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),credentials:'omit',
      cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(25000)}
    let r
    try{r=await send(worker+'/'+path,init)}
    catch{throw Error(path==='publish'?'Mangler svar. Kontroller publiseringen før du prøver igjen.':'Fikk ikke kontakt med innloggingstjenesten. Prøv igjen.')}
    if(!r.ok){
      const messages={401:'Innloggingen er utløpt. Logg inn på nytt.',403:'GitHub-kontoen mangler tilgang til å publisere på Morothon.',404:'Sjekk tilgangen til nettside på GitHub.',409:'En annen versjon ligger på GitHub. Hent nyeste versjon før du fortsetter.',422:'GitHub avviste endringen. Hent nyeste versjon og sjekk innholdet.',429:'For mange forespørsler. Prøv igjen senere.',503:'Innloggingen er ikke konfigurert ennå.'}
      throw Object.assign(Error(messages[r.status]||'Tjenesten svarte med feil '+r.status+'. Kontroller status før du prøver igjen.'),{conflict:[409,422].includes(r.status),status:r.status})
    }
    return r.json()
  }
  async function les(ref='main',ticket){
    if(ref!=='main'&&!sha.test(ref))throw Error('Ukjent versjon.')
    const r=await api('read',{ref,ticket})
    if(!sha.test(r.sha)||!r.data?.arrangement)throw Error('Ufullstendig svar fra GitHub.')
    return r
  }
  async function forrige(current,ticket){
    const {previous,latest}=await api('history',{ticket})
    if(!previous)throw Error('Ingen tidligere versjon funnet.')
    if((await les(latest,ticket)).sha!==current.sha)throw Error('Innholdet ble nettopp endret. Prøv igjen.')
    return (await les(previous,ticket)).data
  }
  async function publiser(data,version,ticket,undo=false){
    if(!sha.test(version)||!ticket)throw Error('Kontroller innlogging og versjon.')
    const result=await api('publish',{data,version,ticket,undo})
    if(!sha.test(result.revision)||!sha.test(result.blob))throw Error('Kontroller publiseringen i GitHub.')
    return result
  }
  return {les,forrige,publiser,api}
}
function tilfeldig(){
  return Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')
}
export async function startLogin(id,action){
  const state=tilfeldig(),verifier=tilfeldig()
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))
  const code_challenge=btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
  const params=new URLSearchParams({client_id:id,redirect_uri:'https://www.morothon.no/admin/',state,code_challenge,code_challenge_method:'S256'})
  return {url:'https://github.com/login/oauth/authorize?'+params,request:{state,verifier,action,expires:Date.now()+600000}}
}
export function sjekkSvar(params,request){
  if(!request||request.expires<=Date.now()||!request.state||params.get('state')!==request.state)throw Error('Utdatert innlogging. Prøv igjen i samme fane.')
  if(params.has('error')||!params.get('code'))throw Error('Innloggingen ble avbrutt. Utkastet er beholdt.')
  return {code:params.get('code'),verifier:request.verifier}
}

// Ikke del opp endringer som flytter eller fjerner rader.
export function valgListe(original,utkast){
  const list=[]
  for(const name of new Set([...Object.keys(original),...Object.keys(utkast)])){
    const a=original[name], b=utkast[name]
    if(lik(a,b))continue
    const ids=rows=>rows.map(r=>r.id??r.navn??r.bilde??r.tittel??r.sporsmal)
    if(Array.isArray(a)&&Array.isArray(b)&&!lik(ids(a),ids(b))){
      list.push({path:[name],from:a,to:b})
    }else endringer(a,b,[name],list)
  }
  return list
}
export function velg(original,valg){
  const result=structuredClone(original)
  for(const {path,to} of valg){
    let node=result
    for(const k of path.slice(0,-1)){
      if(!Object.hasOwn(node,k))throw Error('Ukjent felt')
      node=node[k]
    }
    const k=path.at(-1)
    if(to===undefined)delete node[k]
    else Object.defineProperty(node,k,{value:structuredClone(to),enumerable:true,writable:true,configurable:true})
  }
  return result
}
