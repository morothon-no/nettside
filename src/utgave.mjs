import {safeLink} from './season.mjs'

const dag=86400000
const iso=ms=>new Date(ms).toISOString().slice(0,10)
const gyldig=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&iso(Date.parse(s))===s
export function nyUtgave(kilde,next,{paamelding='',startliste=''}={}){
 const data=structuredClone(kilde),a=data.arrangement
 const ref=a.dato
 if(!gyldig(ref)||!gyldig(next)||next.slice(0,4)<=ref.slice(0,4))throw Error('Velg en løpsdato i et senere år.')
 for(const link of [paamelding,startliste])if(link&&(!safeLink(link)||/\s/.test(link)))throw Error('Bruk hele lenker som begynner med https://.')
 const start=iso(Date.parse(ref)+dag)
 const november=ref.slice(0,4)+'-11-30'
 const mandag=iso(Date.parse(next)-(new Date(next).getUTCDay()+6)%7*dag)
 const siste=iso(Date.parse(mandag)-dag)
 const aar=Number(next.slice(0,4))-Number(ref.slice(0,4))
 // Andre prisoppsett får beholde sine egne kampanjedatoer.
 function flytt(x){
  if(!gyldig(x))return x
  if(x===ref)return next
  if(x===kilde.arrangement.paameldingFra)return start
  const dager=Date.parse(ref)-Date.parse(x)
  if(dager<=28*dag)return iso(Date.parse(next)-dager)
  const t=new Date(x),m=t.getUTCMonth()
  t.setUTCFullYear(t.getUTCFullYear()+aar)
  if(t.getUTCMonth()!==m)t.setUTCDate(0)
  return iso(Math.max(+t,Date.parse(start)))
 }
 a.dato=next;a.utgave=Number(a.utgave)+1
 a.paameldingFra=start;a.paameldingTil=next
 for(const alder of new Set(data.priser.map(p=>p.alder))){
  const r=data.priser.filter(p=>p.alder===alder).sort((x,y)=>x.fra.localeCompare(y.fra))
  const hel=r[0].fra===kilde.arrangement.paameldingFra&&r.at(-1).til===ref
  const standard=r.length===3&&start<=november&&november<siste&&
   (hel||r[0].til.endsWith('-11-30')&&r[1].fra.endsWith('-12-01')&&r[2].til===ref)
  if(standard){
   r[0].fra=start;r[0].til=november
   r[1].fra=iso(Date.parse(november)+dag);r[1].til=siste
   r[2].fra=mandag;r[2].til=next
  }else if(r.length===2&&r[1].til===ref&&Date.parse(ref)-Date.parse(r[1].fra)<=7*dag&&start<=siste){
   r[0].fra=flytt(r[0].fra);r[0].til=siste
   r[1].fra=mandag;r[1].til=next
  }else{
   for(const p of r){p.fra=flytt(p.fra);p.til=flytt(p.til)}
  }
 }
 data.nyheter=[];data.forside.melding='';data.forside.fase='auto'
 data.lenker.paamelding=paamelding;data.lenker.startliste=startliste
 for(const d of data.distanser)d.paamelding=''
 return data
}

// Skriv sikkerhetskopien først. Ved feil beholdes den aktive kladden.
export function byttUtkast(storage,key,forventet,fra,til){
 const base=key+':grunnlag',kopi=key+':utgavekopi'
 if(storage.getItem(key)!==forventet)throw Error('Utkastet er endret i en annen fane. Last siden på nytt.')
 const tidligere=storage.getItem(kopi),grunnlag=storage.getItem(base)
 const ny=JSON.stringify(til.data)
 const skriv=(k,v)=>v===null?storage.removeItem(k):storage.setItem(k,v)
 storage.setItem(kopi,JSON.stringify(fra))
 try{
  skriv(base,til.grunnlag?JSON.stringify(til.grunnlag):null)
  storage.setItem(key,ny)
 }catch(err){
  skriv(base,grunnlag);skriv(kopi,tidligere)
  throw err
 }
 return ny
}
