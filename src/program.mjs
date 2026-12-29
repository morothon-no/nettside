import {starter} from './planvalg.mjs'

// Gamle nettleserutkast har de fire publiserte startene som fritekst.
// Behold eventuelle egne poster og endrede tekster.
const gamle=new Set([
 'Tidlig start for 10 og 20 km, med eller uten tidtaking',
 'Hovedstart for 10 og 20 km','Juniormoro, 3,1 km','Juniormoro, 3 km','Barneløp ved stadion'
])
export function oppgraderProgram(d){
 if(d&&Array.isArray(d.starttider)&&d.starttider.some(s=>s.tekst==='Hovedstart for 10 og 20 km'||s.tekst==='Barneløp ved stadion'))d.starttider=d.starttider.filter(s=>!gamle.has(s.tekst))
 return d
}

export const klokke=m=>[Math.floor(m/60),m%60].map(v=>String(v).padStart(2,'0')).join('.')
export function avstander(lop){
 const navn=lop.map(r=>r.distanse.trim())
 const km=navn.every(v=>/^\d+(?:[.,]\d+)? km$/.test(v))
 return km?navn.map(v=>v.slice(0,-3)).join(' og ')+' km':navn.join(' og ')
}

export function program(d){
 const rows=[],puljer=new Map()
 for(const r of d.distanser){
  const tider=starter(r.start)
  const ca=/^\s*ca\.?\s/i.test(r.start)
  const voksen=['kort','lang'].includes(r.id)
  const tekst=r.navn+', '+r.distanse+(r.id==='barn'?' ved stadion':'')
  if(!tider.length)rows.push({tid:r.start||'–',tekst,min:Infinity})
  tider.forEach((min,i)=>{
   const tid=(ca?'Ca. ':'')+klokke(min)
   if(!voksen){rows.push({tid,min,tekst});return}
   const type=tider.length===1?'Start':i===0?'Tidlig start':i===tider.length-1?'Hovedstart':'Start'
   const key=tid+type
   if(!puljer.has(key))puljer.set(key,{min,tid,type,lop:[]})
   puljer.get(key).lop.push(r)
  })
 }
 for(const {min,tid,type,lop} of puljer.values()){
  const hva=lop.length===1?lop[0].navn+', '+lop[0].distanse:avstander(lop)
  rows.push({min,tid,tekst:type+' for '+hva+(type==='Tidlig start'?', med eller uten tidtaking':'')})
 }
 for(const s of d.starttider||[])rows.push({...s,min:starter(s.tid)[0]??Infinity})
 return rows.sort((a,b)=>a.min-b.min).map(({tid,tekst})=>({tid,tekst}))
}
