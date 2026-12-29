import {posisjon,kartpunkter,symbol,knapp,iLoype,punkter,beskriv} from './punkter.mjs'
import {kobleProfil} from './folg.mjs'
// Nærkartet bruker samme koordinater som oversikten, med fem ganger større målestokk.
function juniorkart(ruter){
 const xy=m=>posisjon('junior',m).map((n,i)=>(n-[260,552][i])*5)
 const merke=(m,navn,tx,ty)=>{
  const [x,y]=xy(m)
  return `<g class="juniorpunkt" role="button" tabindex="0" data-meter="${m}" aria-label="Vis ${navn} i høydeprofilen">
    <path d="M${x} ${y} L${tx} ${ty}" stroke="#c1dddc" stroke-width="2"/>
    <circle cx="${x}" cy="${y}" r="8" fill="#04252a" stroke="#fff" stroke-width="4"/>
    <rect x="${tx-55}" y="${ty-35}" width="110" height="70" fill="transparent"/>
    <rect x="${tx-50}" y="${ty-22}" width="100" height="44" rx="12" fill="#143d42" stroke="#ff9aca" stroke-width="2"/>
    <text x="${tx}" y="${ty+8}">${navn}</text>
   </g>`
 }
 const pil=m=>{
  const [x,y]=xy(m),[a,b]=xy(m+12)
  return `<path transform="translate(${x} ${y}) rotate(${Math.atan2(b-y,a-x)*180/Math.PI})" d="M-11 -9L10 0 -11 9 -6 0Z" fill="#fff" stroke="#04252a" stroke-width="3" stroke-linejoin="round"/>`
 }
 return `<g class="juniordetaljer" transform="translate(260 552) scale(.2)" fill="white" font-size="22" font-weight="700" text-anchor="middle">
   ${[300,480,2570,2890].map(pil).join('')}
   ${merke(1000,'1 km',83,280)}
   ${merke(ruter.junior.turnM,'Vending',238,60)}
   ${merke(2000,'2 km',295,310)}
   <text x="361" y="647">Søgne stadion</text>
   <g fill="#c4dbdb" font-size="20">
    <path d="M407 42l-10 31 10-5 10 5Z"/><text x="407" y="98">N</text>
    <path d="M50 640v7h${(100*5/ruter.metersPerUnit).toFixed(2)}v-7" stroke="#c4dbdb" stroke-width="3" fill="none"/>
    <text x="77" y="626">100 m</text>
   </g>
  </g>`
}

// Rutene er projisert på det samme rutenettet. Koordinatene er i innhold/ruter.json.
export function tegnKart(ruter,lop,esc,merknad){
 const navn=id=>esc(lop.find(l=>l.id===id)?.distanse)
 const [bx,by]=ruter.lang.start
 const strek=(500/ruter.metersPerUnit).toFixed(2)
 return `<figure class="samkart" id="loypekart" data-spor="begge" aria-label="Juniormoro, Kortmoro og Langmoro i samme kart">
  <div class="kartflate">
   <div class="kartmeny">
    <div role="group" aria-label="Vis løyper i kartet">
     <button type="button" data-vis="begge" aria-pressed="true">Alle</button>
     <button type="button" data-vis="junior" aria-pressed="false"><i></i>${navn('junior')}</button>
     <button type="button" data-vis="kort" aria-pressed="false"><i></i>${navn('kort')}</button>
     <button type="button" data-vis="lang" aria-pressed="false"><i></i>${navn('lang')}</button>
    </div>
    <button type="button" class="stor" aria-label="Forstørr løypekartet" title="Forstørr løypekartet"><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" aria-hidden="true"><path d="M3 9V3h6M15 3h6v6M3 15v6h6m6 0h6v-6"/></svg></button>
   </div>
   <div class="kartvindu">
    <svg class="spor" viewBox="-65 -4 530 748" role="group" aria-label="Juniormoro, Kortmoro og Langmoro har start og mål på Søgne stadion.">
     <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path class="langlinje" stroke="#1ff5e7" stroke-width="11" d="${ruter.lang.path}"/>
      <path class="kortkant" stroke="#032126" stroke-width="8" d="${ruter.kort.path}"/>
      <path class="kortlinje" stroke="#ffc74b" stroke-width="5.5" d="${ruter.kort.path}"/>
      <path class="juniorkant" stroke="#04252a" stroke-width="7" d="${ruter.junior.path}"/>
      <path class="juniorlinje" stroke="#ff9aca" stroke-width="4.5" d="${ruter.junior.path}"/>
     </g>
     ${juniorkart(ruter)}
     <g class="voksenkart" fill="white" font-size="23" font-weight="700" text-anchor="middle">
      <circle cx="${bx}" cy="${by}" r="11" stroke="#031e22" stroke-width="4"/>
      <text x="${bx-5}" y="${by+45}">Søgne stadion</text>
      <g class="nord" fill="#c4dbdb" font-size="20"><path d="M397 39l-11 32 11-5 11 5Z"/><text x="397" y="95">N</text>
       </g><g fill="#c4dbdb" font-size="20"><path d="M-21 706v7h${strek}v-7" stroke="currentColor" stroke-width="3" fill="none"/>
       <text x="6" y="692">500 m</text>
      </g>
     </g>
     ${kartpunkter()}
     <g class="posisjon" pointer-events="none" aria-hidden="true" transform="translate(${bx} ${by})">
      <g class="markor"><circle r="22" fill="#ff603c" opacity=".32"/><circle r="11" fill="#ff603c" stroke="white" stroke-width="4"/></g>
     </g>
    </svg>
   </div>
   <div class="forklaring">${[['vann','Drikkestasjon'],['fjell','Løypetopp']].map(([t,n])=>`<span><svg class="${t}" viewBox="-15 -15 30 30" aria-hidden="true">${symbol(t)}</svg>${n}</span>`).join('')}</div>
   <div class="avspiller">
    <div class="statusrad"><strong class="folger">Kortmoro</strong><b class="kartstatus"></b></div>
    <div class="spillerad">
     <button class="spill" type="button" aria-label="Spill av Kortmoro"></button>
     <div class="miniprofil">
      <svg aria-hidden="true" viewBox="0 0 500 100" preserveAspectRatio="none"><polygon class="minigraf"/></svg>
      <input class="framdrift" type="range" min="0" step="1" value="0" aria-label="Følg løypa i kartet">
     </div>
    </div>
    <div class="kartinfo"></div>
   </div>
  </div>
  ${merknad?.trim()?`<figcaption>${esc(merknad)}</figcaption>`:""}
 </figure>`
}

export function aktivtKart(figur,velgDistanse){
 const valg=figur.querySelectorAll('[data-vis]'),linjer=figur.querySelector('.spor')
 const begge=linjer.getAttribute('aria-label')
 let nullstillZoom
 const profil=kobleProfil(figur,velgDistanse)
 function velg(id){
  if(figur.dataset.spor!==id)nullstillZoom?.()
  figur.dataset.spor=id
  profil.velg(document.querySelector('.rute:not([hidden])')?.id)
  linjer.setAttribute('viewBox',id==='junior'?'260 552 100 140':id==='kort'?'-29 270 468 466':'-65 -4 530 748')
  for(const b of valg)b.setAttribute('aria-pressed',String(b.dataset.vis===id))
  linjer.setAttribute('aria-label',id==='begge'?begge:figur.querySelector('.folger').textContent+' fra Søgne stadion og tilbake.')
 }
 for(const b of valg)b.onclick=()=>{
  const id=b.dataset.vis
  if(id!=='begge')velgDistanse(id)
  velg(id)
 }
 const knapp=figur.querySelector('.stor'),flate=figur.querySelector('.kartflate')
 if(typeof HTMLDialogElement==='undefined'){knapp.hidden=true;return velg}
 knapp.onclick=()=>{
  const dialog=document.createElement('dialog')
  dialog.className='storkart'
  dialog.setAttribute('aria-label','Forstørret løypekart')
  const rad=document.createElement('div'),lukk=document.createElement('button')
  rad.className='kartfot'
  lukk.textContent='Lukk';lukk.onclick=()=>dialog.close()
  const vindu=flate.querySelector('.kartvindu')
  const zoom=document.createElement('button')
  const nullstill=()=>{flate.classList.remove('zoomet');zoom.textContent='Zoom inn';vindu.scrollTo(0,0)}
  nullstillZoom=nullstill
  nullstill()
  zoom.onclick=()=>{
   if(flate.classList.contains('zoomet'))return nullstill()
   flate.classList.add('zoomet');zoom.textContent='Zoom ut'
   vindu.scrollLeft=(vindu.scrollWidth-vindu.clientWidth)/2
   vindu.scrollTop=(vindu.scrollHeight-vindu.clientHeight)/2
  }
  rad.append(zoom,lukk)
  const h=flate.offsetHeight
  figur.style.minHeight=h+'px';knapp.hidden=true
  dialog.append(flate,rad);figur.prepend(dialog)
  document.body.classList.add('stopp')
  dialog.onclose=()=>{
   profil.stopp()
   nullstill();nullstillZoom=null;figur.prepend(flate);dialog.remove()
   figur.style.minHeight='';knapp.hidden=false;document.body.classList.remove('stopp')
   knapp.focus({preventScroll:true})
  }
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  dialog.showModal();lukk.focus({preventScroll:true})
 }
 return velg
}

export function detaljkart(box,img,id){
 const ramme=document.createElement('div'),tekst=document.createElement('p')
 ramme.className='papirkart'
 ramme.append(img)
 tekst.className='punktinfo'
 tekst.setAttribute('role','status')
 tekst.textContent='Trykk på et punkt for å se navn og avstand.'
 for(const p of iLoype(id)){
  ramme.insertAdjacentHTML('beforeend',knapp(p,id,...p.xy[id]))
 }
 ramme.onclick=e=>{
  const valgt=e.target.closest('[data-punkt]')
  if(!valgt)return
  for(const b of ramme.querySelectorAll('button'))b.classList.toggle('valgt',b===valgt)
  tekst.textContent=beskriv(punkter[valgt.dataset.punkt],id)
 }
 box.append(ramme,tekst)
}
