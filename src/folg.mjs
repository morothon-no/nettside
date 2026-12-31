import {punkter,km,type,beskriv,hoyde,total,profilTak,posisjon,iLoype} from './punkter.mjs'
import ruter from '../innhold/ruter.json' with {type:'json'}

export function kobleProfil(figur,bytt){
 const finn=s=>figur.querySelector(s)
 const spill=finn('.spill'), slider=finn('.framdrift'), prikk=finn('.posisjon')
 const leser=finn('.kartstatus'), info=finn('.kartinfo'), liten=finn('.minigraf')
 const profiler=[...document.querySelectorAll('.diagram[data-id]')]
 const punktknapper=[...figur.querySelectorAll('[data-punkt]'),...profiler.flatMap(g=>[...g.querySelectorAll('button')])]
 const navnFor=r=>document.getElementById(r)?.getAttribute('aria-label')||''
 let id, meter, diagram, valgt, frame, sist, detalj, punktliste
 function vis(m,punkt){
  meter=Math.max(0,Math.min(m,total(id)))
  const kmIgjen=total(id)-meter
  const p=punkt||punktliste.find(t=>Math.abs(t[id]-meter)<35)
  const vann=punktliste.find(t=>t.type==='vann'&&t[id]>(p?.[id]??meter))
  const z=hoyde(id,meter)
  const [x,y]=posisjon(id,meter)
  const andel=meter/total(id)*100
  const vending=id==='junior'&&Math.abs(meter-ruter.junior.turnM)<20
  const hvor=vending?'Vending':p?p.navn:!meter?'Start':!kmIgjen?'Mål':''
  if(p!==valgt){
   for(const el of punktknapper)el.classList.toggle('valgt',punkter[el.dataset.punkt]===p)
   valgt=p
  }
  prikk.setAttribute('transform','translate('+x+' '+y+')')
  prikk.style.visibility=p?'hidden':'visible'
  diagram.style.setProperty('--x',andel+'%')
  diagram.style.setProperty('--y',(167-z/profilTak(id)*154)/170*100+'%')
  slider.value=String(Math.round(meter))
  slider.parentElement.style.setProperty('--x',andel+'%')
  const dist=km(meter)+' · '+Math.round(z)+' moh.'
  const neste=vann?'Neste drikkestasjon om '+(vann[id]-meter<100?'under 100 m':km(vann[id]-meter)):kmIgjen>0?(kmIgjen<100?'Under 100 m':km(kmIgjen))+' til mål':'Tilbake på stadion'
  const tittel=(p?type(p)+' · ':'')+(hvor?hvor+' · ':'')
  const verdi=tittel+dist+' '+neste
  if(slider.getAttribute('aria-valuetext')!==verdi){
   detalj.textContent=tittel+dist
   leser.textContent=(hvor?hvor+' · ':'')+dist
   info.textContent=(p?type(p)+' · ':'')+neste
   slider.setAttribute('aria-valuetext',verdi)
  }
 }
 function stopp(){
  if(frame)cancelAnimationFrame(frame)
  frame=0
  spill.classList.remove('spiller')
  spill.setAttribute('aria-label','Spill av '+navnFor(id||'kort'))
  spill.title=spill.getAttribute('aria-label')
 }
 function steg(tid){
  const neste=meter+Math.min(120,tid-sist)*total(id)/45000
  sist=tid
  const p=punktliste.find(t=>meter<t[id]&&t[id]<=neste)
  vis(p?p[id]:neste,p)
  if(meter===total(id))return stopp()
  if(p)sist+=1750
  frame=requestAnimationFrame(vent)
 }
 function vent(tid){
  if(!figur.isConnected)return stopp()
  if(tid>=sist)steg(tid)
  else frame=requestAnimationFrame(vent)
 }
 spill.onclick=()=>{
  if(frame)return stopp()
  if(meter>=total(id))vis(0)
  spill.classList.add('spiller')
  spill.title='Pause'
  spill.setAttribute('aria-label','Pause')
  sist=performance.now()
  frame=requestAnimationFrame(vent)
 }
 slider.oninput=()=>{stopp();vis(Number(slider.value))}
 slider.onpointerdown=stopp
 slider.onkeydown=e=>{
  const diff={ArrowLeft:-100,ArrowDown:-100,ArrowRight:100,ArrowUp:100,PageDown:-1000,PageUp:1000}[e.key]
  if(!diff)return
  e.preventDefault()
  stopp()
  vis(meter+diff)
 }
 for(const el of figur.querySelectorAll('[data-meter]')){
  el.onclick=()=>{stopp();vis(Number(el.dataset.meter))}
  el.onkeydown=e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();el.onclick()}
  }
 }
 for(const el of punktknapper){
  el.onclick=()=>{
   const p=punkter[el.dataset.punkt]
   if(!p[id])bytt(p.kort?'kort':'lang')
   hopp(p)
  }
  if(el.tagName.toLowerCase()==='g'){
   el.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();el.onclick()}
   }
  }
 }
 function hopp(p){stopp();vis(p[id],p)}
 for(const g of profiler){
  const scrub=e=>{
   const r=g.getBoundingClientRect()
   stopp()
   vis((e.clientX-r.left)/r.width*total(id))
  }
  g.onpointerdown=e=>{
   if(e.target.closest('button')||e.button!==0)return
   g.setPointerCapture(e.pointerId)
   scrub(e)
  }
  g.onpointermove=e=>{
   if(g.hasPointerCapture(e.pointerId))scrub(e)
  }
 }
 function velg(ny){
  stopp()
  if(!['kort','lang','junior'].includes(ny)||ny===id)return
  id=ny
  punktliste=iLoype(id)
  diagram=profiler.find(g=>g.dataset.id===id)
  detalj=diagram.parentElement.querySelector('.profilstatus')
  slider.removeAttribute('aria-valuetext')
  slider.max=String(total(id))
  const navn=navnFor(id)
  figur.dataset.aktiv=id
  slider.setAttribute('aria-label','Følg '+navn+' i kartet')
  finn('.folger').textContent=navn
  liten.setAttribute('points','0,100 '+ruter[id].profile.map(([k,z])=>(k*1000/total(id)*500).toFixed(1)+','+(99-z/profilTak(id)*100).toFixed(1)).join(' ')+' 500,100')
  for(const el of figur.querySelectorAll('.pin')){
   const p=punkter[el.dataset.punkt],r=p[id]?id:'lang'
   if(!navnFor(r))continue
   const navn=beskriv(p,r)+' på '+navnFor(r)
   el.querySelector('title').textContent=navn
   el.setAttribute('aria-label',navn)
  }
  stopp()
  vis(0)
 }
 return {velg,stopp}
}
