import {safeMedia} from './season.mjs'

// Beregn klokkeslett fra de samme startene som redaktøren viser under Distanser.
export function starter(tekst){
 const treff=String(tekst||'').match(/\b(?:[01]?\d|2[0-3])[.:][0-5]\d\b/g)||[]
 return [...new Set(treff.map(t=>{const [h,m]=t.split(/[.:]/).map(Number);return h*60+m}))].sort((a,b)=>a-b)
}
export function planvalg(d){
 const {sporKort,sporLang}=d.forside
 if(safeMedia(sporKort)!=='kart/kort.gpx'||safeMedia(sporLang)!=='kart/lang.gpx')return null
 const valg={}
 for(const id of ['kort','lang']){
  const r=d.distanser.find(r=>r.id===id)
  const tider=starter(r?.start)
  if(!tider.length)return null
  valg[id]={navn:r.navn,distanse:r.distanse,tider}
 }
 return valg
}
