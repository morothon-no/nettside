import {safeLink,safeMedia} from './season.mjs'

const repo='https://api.github.com/repos/morothon-no/nettside'
const file='/contents/innhold/lop.json'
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
        else if(v && f.pattern?.regex?.includes('https:')&&!safeLink(v))add(f,'Ugyldig lenke.')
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

function encode(data){
  const bytes=new TextEncoder().encode(JSON.stringify(data,null,2)+'\n')
  let str=''
  for(const byte of bytes)str+=String.fromCharCode(byte)
  return btoa(str)
}
export function github(send=fetch){
  async function api(path,key,body){
    const headers={Accept:'application/vnd.github+json'}
    if(key)headers.Authorization='Bearer '+key
    const init={headers,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(25000)}
    if(body){
      headers['Content-Type']='application/json'
      init.method='PUT'
      init.body=JSON.stringify(body)
    }
    let r
    try{r=await send(repo+path,init)}
    catch{throw Error(body?'Mangler svar fra GitHub. Kontroller status før du prøver igjen.':'Fikk ikke kontakt med GitHub. Prøv igjen.')}
    if(!r.ok){
      if(r.status===401)throw Error('Nøkkelen er ugyldig eller utløpt. Bruk en ny nøkkel.')
      if([403,404].includes(r.status))throw Error('GitHub avviste forespørselen. Sjekk tilgang til nettside og Contents, eller prøv igjen senere.')
      if([409,422].includes(r.status))throw Object.assign(Error('GitHub avviste endringen. Bruk nøkkelen til å hente nyeste versjon før du fortsetter.'),{conflict:true})
      throw Error('GitHub svarte med feil '+r.status+'. Kontroller status før du prøver igjen.')
    }
    return r.json()
  }
  async function les(ref='main',key){
    if(ref!=='main'&&!sha.test(ref))throw Error('Ukjent versjon.')
    const r=await api(file+'?ref='+ref,key)
    if(!sha.test(r.sha)||r.encoding!=='base64')throw Error('Ufullstendig svar fra GitHub.')
    return {sha:r.sha,data:JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(r.content),c=>c.charCodeAt(0))))}
  }
  async function forrige(current,key){
    const commits=await api('/commits?path=innhold%2Flop.json&sha=main&per_page=2',key)
    const parent=commits[0]?.parents?.[0]?.sha
    if(!parent)throw Error('Ingen tidligere versjon funnet.')
    const latest=await les(commits[0].sha,key)
    if(latest.sha!==current.sha)throw Error('Innholdet ble nettopp endret. Prøv igjen.')
    return (await les(parent,key)).data
  }
  async function publiser(data,version,key,undo=false){
    if(!sha.test(version)||!/^github_pat_[A-Za-z0-9_]+$/.test(key))throw Error('Bruk en avgrenset GitHub-nøkkel (fine-grained).')
    const result=await api(file,key,{branch:'main',sha:version,content:encode(data),message:undo?'Gjenopprett forrige løpsinnhold fra admin':'Oppdater løpsinnhold fra admin'})
    if(!sha.test(result.commit?.sha)||!sha.test(result.content?.sha))throw Error('Kontroller publiseringen i GitHub.')
    return {revision:result.commit.sha,blob:result.content.sha}
  }
  return {les,forrige,publiser}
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
