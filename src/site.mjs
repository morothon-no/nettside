import {aktivtKart,detaljkart} from './loypekart.mjs'
import source from '../innhold/lop.json' with {type:'json'}
import {valgtLoype} from './planvalg.mjs'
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
 const tabs=[...root.querySelectorAll('[data-valg]')], panels=[...root.querySelectorAll('.rute')]
 const detalj=root.querySelector('.detalj'), felt=[...root.querySelectorAll('[data-profil]')]
 const planfot=root.querySelector('.planfot')
 const gyldige=tabs.map(t=>t.dataset.valg)
 const har=id=>gyldige.includes(id)
 const kanVise=id=>felt.some(p=>p.dataset.profil===id)
 const distanse=id=>data.distanser.find(r=>r.id===id)?.distanse
 let valgt
 // Kart og høydeprofil er en forhåndsvisning. Bare et aktivt løypevalg endrer påmeldingen.
 const visKart=kart?aktivtKart(kart,id=>{
   const bytte=kart.querySelector('.kartbytte')
   for(const p of felt){
     p.hidden=p.dataset.profil!==id
     if(p.hidden)continue
     const navn=p.querySelector('.visningsnavn')
     navn.hidden=id===valgt
     navn.textContent='Viser '+document.getElementById(id).getAttribute('aria-label')+' · '+distanse(id)
   }
   bytte.hidden=id===valgt
   bytte.querySelector('span').textContent='Valgt løp · '+distanse(valgt)
   const a=bytte.querySelector('a')
   a.textContent='Velg '+distanse(id)
   a.href='#'+id
   a.onclick=()=>kart.querySelector('dialog')?.close()
 }):null
 function utforsk(vis){
   detalj.classList.toggle('utfoldet',vis)
   for(const knapp of detalj.querySelectorAll('.utforsk')){
     const aktiv=vis&&knapp.closest('.rute').id===valgt
     knapp.setAttribute('aria-expanded',String(aktiv))
     knapp.querySelector('span').textContent=aktiv?'Skjul løypa':'Utforsk løypa'
   }
 }
 for(const knapp of detalj.querySelectorAll('.utforsk')){
   knapp.onclick=()=>{
     const vis=!detalj.classList.contains('utfoldet')
     utforsk(vis)
     if(!vis)visKart(valgt)
   }
 }
 function choose(id){
   const byttet=valgt!==id
   valgt=id
   tabs.forEach(t=>{if(t.dataset.valg===id)t.setAttribute('aria-current','true');else t.removeAttribute('aria-current')})
   panels.forEach(p=>p.hidden=p.id!==id)
   if(planfot){
     planfot.hidden=!['kort','lang'].includes(id)
     const link=new URL(planfot.href)
     if(planfot.hidden)link.searchParams.delete('loype')
     else link.searchParams.set('loype',id)
     planfot.href=link.href
   }
   if(kart){
     kart.hidden=!kanVise(id)
     detalj.classList.toggle('medkart',!kart.hidden)
     if(byttet)utforsk(false)
     if(!kart.hidden)visKart(id)
     else{
       kart.querySelector('.spiller')?.click()
       for(const p of felt)p.hidden=true
     }
   }
 }
 function route(initial){
   const id=location.hash.slice(1)
   if(initial||har(id)){
     const params=new URL(location.href)
     const fraGuide=params.searchParams.get('loype')
     const onske=har(id)?id:fraGuide
     choose(valgtLoype(onske,draft,gyldige,true))
     if(har(id)&&fraGuide&&fraGuide!==id){
       params.searchParams.delete('loype')
       history.replaceState(null,'',params)
     }
     if(!har(onske)&&kart&&!kart.hidden)visKart('begge')
   }
   let el=document.getElementById(id)
   if(id==='loypekart'&&kart){
     if(kart.hidden)choose('kort')
     utforsk(true)
     visKart('begge')
     kart.scrollIntoView({behavior:'instant',block:'center'})
     return
   }
   if(!el&&['parkering','stafett'].includes(id))el=document.getElementById('praktisk')
   if(el?.matches('details')){
     for(let p=el;p;p=p.parentElement.closest('details'))p.open=true
   }
   if(har(id)&&document.activeElement?.matches('a:focus-visible'))el.focus({preventScroll:true})
   if(el&&(initial||har(id)||el.matches('details')))el.scrollIntoView({behavior:'instant'})
 }
 // Også et nytt klikk på et allerede aktivt anker skal åpne et lukket svar.
 root.onclick=e=>{
   const link=e.target.closest('a[href^="#"]')
   if(!link||link.hash!==location.hash||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return
   if(har(link.hash.slice(1))||link.hash==='#loypekart'||document.getElementById(link.hash.slice(1))?.matches('details')){
     e.preventDefault()
     route(false)
   }
 }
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
if(!draft)renderScreen()
else import('./tilgang.mjs').then(async({sjekkUtkast})=>{
 if(!await sjekkUtkast()){location.replace(base+'admin/');return}
 renderScreen()
 window.addEventListener('storage',e=>{if(e.key==='morothon:utkast:v1')renderScreen()})
})
