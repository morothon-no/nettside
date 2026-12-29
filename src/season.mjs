export const osloDate = (now = new Date()) =>
  new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Oslo',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)
export const dato = (v,opts={dateStyle:'long'}) => {
  const d=new Date(v+'T12:00:00Z')
  if(isNaN(d))return 'Dato kommer'
  const s=d.toLocaleDateString('nb-NO',{...opts,timeZone:'Europe/Oslo'})
  return s.charAt(0).toUpperCase()+s.slice(1)
}
export function season(d, today=osloDate()){
  const {dato:race,paameldingFra:start,paameldingTil:end}=d.arrangement
  const manual=d.forside.fase
  const days=(Date.parse(race)-Date.parse(today))/86400000
  const phase=manual && manual!=='auto' ? manual : days<0 ? 'etter' : days===0 ? 'lopsdag' :
    today<start ? 'for' : days<=7||today>end ? 'snart' : !d.lenker.paamelding ? 'for' : 'apen'
  const open=Boolean(d.lenker.paamelding && today>=start && today<=end && days>=0 && !['for','etter'].includes(phase))
  const main={
    for:['Utforsk løypene','#loyper'],apen:open?['Velg distanse','#loyper']:['Se programmet','#lopsdagen'],
    snart:['Se programmet','#lopsdagen'],lopsdag:['Dagens program','#lopsdagen'],etter:['Se resultater',d.lenker.resultater]
  }[phase]
  const top=open?['Meld meg på','#loyper']:phase==='etter'?['Resultater',d.lenker.resultater]:['Løpsdagen','#lopsdagen']
  return {phase,open,main,top}
}
export const safeLink=s=>{try{let a=new URL(s);return a.protocol==='https:'&&!a.username&&!a.password?a.href:''}catch{return ''}}
export const safeMedia=s=>typeof s==='string'&&/^\/?(?:kart|bilder)\/(?!.*\.\.)(?:[\p{L}\d ._/-])+\.(?:png|jpe?g|webp|avif|gpx)$/iu.test(s)?s.replace(/^\//,''):''
export const currentPrice=(d,id,today=osloDate())=>d.priser.find(p=>p.fra<=today&&p.til>=today&&
  (id==='junior'?p.alder.includes('17'):id==='barn'?false:p.alder.includes('18')))


export const kontaktlenke=s=>/^[a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(s)?'mailto:'+s:safeLink(s)
