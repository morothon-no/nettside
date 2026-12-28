// Flytt kampanjedatoer etter kalenderen, men behold avstand til løpsdagen i innspurten.
export function nyUtgave(kilde,next){
 const data=structuredClone(kilde),a=data.arrangement
 const ref=a.dato,aar=Number(next.slice(0,4))-Number(ref.slice(0,4))
 const iso=ms=>new Date(ms).toISOString().slice(0,10)
 const flytt=x=>{
  if(!x)return ''
  const dager=Date.parse(ref)-Date.parse(x)
  if(dager<=28*86400000)return iso(Date.parse(next)-dager)
  const t=new Date(x),m=t.getUTCMonth()
  t.setUTCFullYear(t.getUTCFullYear()+aar)
  if(t.getUTCMonth()!==m)t.setUTCDate(0)
  return iso(Math.max(+t,Date.parse(ref)+86400000))
 }
 a.dato=next;a.utgave=Number(a.utgave)+1
 a.paameldingFra=flytt(a.paameldingFra);a.paameldingTil=flytt(a.paameldingTil)
 for(const p of data.priser){p.fra=flytt(p.fra);p.til=flytt(p.til)}
 data.nyheter=[];data.forside.melding='';data.forside.fase='for'
 data.lenker.paamelding='';data.lenker.startliste=''
 for(const d of data.distanser)d.paamelding=''
 return data
}
