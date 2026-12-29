import {aktivtKart,detaljkart} from './loypekart.mjs'
import source from '../innhold/lop.json' with {type:'json'}
import {render} from './visning.mjs'
import {oppgraderFakta} from './eldre-utkast.mjs'
import {oppgraderProgram} from './program.mjs'
import {kalender} from './kalender.mjs'
const base=import.meta.env.BASE_URL
const root=document.getElementById('side')
const draft=new URLSearchParams(location.search).get('utkast')==='1'
const renderScreen=()=>{
 let data=source, notice=''
 if(draft){
  try {
    const pending=JSON.parse(localStorage.getItem('morothon:utkast:v1')||'null')
    if(pending){data=oppgraderFakta(oppgraderProgram(pending));notice='Forhåndsvisning av lokalt utkast'}
    else notice='Ingen lokal kladd. Viser nettsiden.'
  }catch{notice='Kunne ikke lese kladden. Viser nettsiden.'}
 }
 try{
   const markup=render(data,base)
   if(root.innerHTML!==markup)root.innerHTML=markup
 }catch{
   data=source;root.innerHTML=render(source,base)
   notice='Ufullstendig kladd. Viser nettsiden.'
 }
 if(draft)for(const a of root.querySelectorAll('a')){
   if(a.pathname===base+'lopsplan/'&&a.origin===location.origin){
     const link=new URL(a.href);link.searchParams.set('utkast','1');a.href=link.href
   }
 }
 if(notice){
   const note=document.createElement('div');note.textContent=notice;note.className='preview'
   root.prepend(note)
 }
 const url=new URL(base,location.origin).href
 const del=document.querySelector('#del-lop')
 const melding=document.querySelector('.delstatus')
 const title=data.arrangement.navn+' '+data.arrangement.dato.slice(0,4)
 del.hidden=false
 del.onclick=async()=>{
   melding.replaceChildren()
   if(navigator.share){
     try{await navigator.share({title,text:title,url});return}
     catch(e){if(e.name==='AbortError')return}
   }
   try{
     await navigator.clipboard.writeText(url)
     melding.textContent='Lenken er kopiert.'
   }catch{
     const felt=document.createElement('input')
     felt.readOnly=true;felt.value=url;felt.setAttribute('aria-label','Lenke til Morothon')
     melding.append('Kopier lenken ',felt);felt.select()
   }
 }
 const fil=document.querySelector('.lopverktoy a')
 if(draft&&fil)fil.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(kalender(data,url+'#lopsdagen'))
 const opp=document.querySelector('.tiltopp')
 const kart=document.querySelector('#loypekart')
 window.onscroll=()=>{
   const r=kart?.getBoundingClientRect()
   const overKart=r&&r.right>innerWidth-80&&r.bottom>innerHeight-85&&r.top<innerHeight
   opp.hidden=window.scrollY<window.innerHeight*.85||overKart
 }
 window.onscroll()
 const menu=document.querySelector('#meny'), toggle=document.querySelector('.menyknapp')
 const setMenu=open=>{
   menu.classList.toggle('vis',open)
   toggle.setAttribute('aria-expanded',String(open))
   toggle.setAttribute('aria-label',open?'Lukk meny':'Åpne meny')
 }
 toggle.onclick=()=>setMenu(!menu.classList.contains('vis'))
 document.onclick=e=>{if(!toggle.contains(e.target))setMenu(false)}
 document.onkeydown=e=>{if(e.key==='Escape'&&menu.classList.contains('vis')){setMenu(false);toggle.focus()}}
 const tabs=[...document.querySelectorAll('[data-valg]')], panels=[...document.querySelectorAll('.rute')]
 const visKart=kart?aktivtKart(kart,id=>{
   // Behold plassen i kartet, men vis riktig pris, påmeldingslenke og høydeprofil.
   const y=kart.getBoundingClientRect().top
   choose(id)
   if(['#kort','#lang','#junior'].includes(location.hash))history.replaceState(null,'','#'+id)
   window.scrollBy(0,kart.getBoundingClientRect().top-y)
 }):null
 function choose(id) {
  if(!tabs.some(t=>t.dataset.valg===id))id=tabs[0].dataset.valg
  tabs.forEach(t=>{if(t.dataset.valg===id)t.setAttribute('aria-current','true');else t.removeAttribute('aria-current')})
  panels.forEach(p=>p.hidden=p.id!==id)
  if(kart){
    kart.hidden=!['kort','lang','junior'].includes(id)
    kart.parentElement.classList.toggle('medkart',!kart.hidden)
    visKart(['kort','lang','junior'].includes(id)?id:'begge')
  }
 }
 function route(initial){
  const id=location.hash.slice(1)
  if(id==='stafett'||id==='parkering'){
    if(initial)choose('kort')
    const faq=document.getElementById(id)
    if(faq)faq.open=true
    ;(faq||document.getElementById('praktisk')).scrollIntoView({behavior:'instant'})
  }else if(id==='loypekart'&&kart){
    if(initial||kart.hidden)choose('kort')
    visKart('begge')
    kart.scrollIntoView({behavior:'instant',block:'center'})
  }else if(tabs.some(t=>t.dataset.valg===id)){
    choose(id);document.getElementById(id).scrollIntoView({behavior:'instant'})
  }else if(initial){
    choose('kort')
    if(kart)visKart('begge')
    if(id)document.getElementById(id)?.scrollIntoView({behavior:'instant'})
  }
 }
 tabs.forEach(t=>t.onclick=()=>choose(t.dataset.valg))
 document.querySelectorAll('.verdi-kart').forEach(a=>a.onclick=()=>visKart('begge'))
 document.querySelectorAll('.til-junior').forEach(a=>a.onclick=e=>{
   e.preventDefault()
   visKart('junior')
   kart.scrollIntoView({behavior:'instant',block:'center'})
   kart.querySelector('[data-vis=junior]').focus({preventScroll:true})
 })
 window.onhashchange=()=>route(false)
 route(true)
 document.querySelectorAll('a.kartlenke').forEach(a=>a.addEventListener('click',e=>{
   if(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||typeof HTMLDialogElement==='undefined')return
   e.preventDefault()
   if(kart&&a.dataset.kart){
     visKart(a.dataset.kart)
     kart.querySelector('.stor').click()
     return
   }
   const box=document.createElement('dialog')
   box.className='kart';box.setAttribute('aria-label',a.dataset.tekst)
   const img=new Image();img.src=a.href;img.alt=a.dataset.tekst
   const open=document.createElement('a');open.textContent='Åpne i full størrelse';open.href=a.href;open.target='_blank';open.rel='noopener'
   const close=document.createElement('button');close.textContent='Lukk';close.className='knapp mork';close.onclick=()=>box.close()
   const bar=document.createElement('div');bar.append(open,close)
   box.append(bar)
   if(a.dataset.kart)detaljkart(box,img,a.dataset.kart)
   else box.append(img)
   box.onclick=e=>{if(e.target===box)box.close()}
   box.addEventListener('close',()=>{box.remove();document.body.classList.remove('stopp');a.focus({preventScroll:true})})
   document.body.append(box);box.showModal();document.body.classList.add('stopp')
 }))
}
renderScreen()
if(draft)window.addEventListener('storage',e=>{if(e.key==='morothon:utkast:v1')renderScreen()})
