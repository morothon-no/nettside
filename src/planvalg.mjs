import {klokke} from './planmodell.mjs'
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

// Samme puljer og rekkefølge som i programmet, også etter redigering i admin.
export function startvalg(r){
 const tider=starter(r.start)
 if(!['kort','lang'].includes(r.id)||tider.length!==2||!/^\s*\d{1,2}[.:]\d\d\s+(?:eller|og)\s+\d{1,2}[.:]\d\d\s*$/i.test(r.start))return r.start
 return klokke(tider[0])+' tidlig start · '+klokke(tider[1])+' hovedstart'
}

// Bare eksplisitte løypevalg på forsiden lagres. Utkast holdes adskilt fra publikumsvisningen.
export function valgtLoype(onske,utkast,gyldige,husk=false){
 const nokkel=utkast?'morothon:utkast:loype':'morothon:loype'
 if(gyldige.includes(onske)){
  if(husk)try{sessionStorage.setItem(nokkel,onske)}catch{}
  return onske
 }
 try{
  const sist=sessionStorage.getItem(nokkel)
  if(gyldige.includes(sist))return sist
 }catch{}
 return gyldige.includes('kort')?'kort':gyldige[0]
}
