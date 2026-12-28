import {aktivtKart,detaljkart} from './loypekart.mjs'
import source from '../innhold/lop.json' with {type:'json'}
import {render} from './visning.mjs'
const base=import.meta.env.BASE_URL
const root=document.getElementById('side')
const draft=new URLSearchParams(location.search).get('utkast')==='1'
const renderScreen=()=>{
 let data=source, notice=''
 if(draft){
  try {
    const pending=JSON.parse(localStorage.getItem('morothon:utkast:v1')||'null')
    if(pending){data=pending;notice='Forhåndsvisning av lokalt utkast'}
    else notice='Ingen lokal kladd. Viser testsiden.'
  }catch{notice='Kunne ikke lese kladden. Viser testsiden.'}
 }
 try{
   const markup=render(data,base)
   if(root.innerHTML!==markup)root.innerHTML=markup
 }catch{
   root.innerHTML=render(source,base)
   notice='Ufullstendig kladd. Viser testsiden.'
 }
 if(notice){
   const note=document.createElement('div');note.textContent=notice;note.className='preview'
   root.prepend(note)
 }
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
 const kart=document.querySelector('#loypekart')
 const visKart=kart?aktivtKart(kart,id=>{
   // Behold plassen i kartet, men vis riktig pris, påmeldingslenke og høydeprofil.
   const y=kart.getBoundingClientRect().top
   choose(id)
   if(location.hash==='#kort'||location.hash==='#lang')history.replaceState(null,'','#'+id)
   window.scrollBy(0,kart.getBoundingClientRect().top-y)
 }):null
 function choose(id) {
  if(!tabs.some(t=>t.dataset.valg===id))id=tabs[0].dataset.valg
  tabs.forEach(t=>{if(t.dataset.valg===id)t.setAttribute('aria-current','true');else t.removeAttribute('aria-current')})
  panels.forEach(p=>p.hidden=p.id!==id)
  if(kart){
    kart.hidden=!['kort','lang'].includes(id)
    kart.parentElement.classList.toggle('medkart',!kart.hidden)
    visKart('begge')
  }
 }
 function route(initial){
  const id=location.hash.slice(1)
  if(id==='loypekart'&&kart){
    if(initial||kart.hidden)choose('kort')
    visKart('begge')
    kart.scrollIntoView({behavior:'instant',block:'center'})
  }else if(tabs.some(t=>t.dataset.valg===id)){
    choose(id);document.getElementById(id).scrollIntoView({behavior:'instant'})
  }else if(initial){
    choose('kort')
    if(id)document.getElementById(id)?.scrollIntoView({behavior:'instant'})
  }
 }
 tabs.forEach(t=>t.onclick=()=>choose(t.dataset.valg))
 document.querySelectorAll('.verdi-kart').forEach(a=>a.onclick=()=>visKart('begge'))
 window.onhashchange=()=>route(false)
 route(true)
 document.querySelectorAll('a.kartlenke').forEach(a=>a.addEventListener('click',e=>{
   if(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||typeof HTMLDialogElement==='undefined')return
   e.preventDefault()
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
