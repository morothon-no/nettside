import {kartpunkter,symbol,knapp,iLoype,punkter,beskriv} from './punkter.mjs'
import {kobleProfil} from './folg.mjs'
// Begge rutene er projisert på det samme rutenettet. Koordinatene er i innhold/ruter.json.
export function tegnKart(ruter,lop,esc,merknad){
 const navn=id=>esc(lop.find(l=>l.id===id)?.distanse)
 const [bx,by]=ruter.kort.start.map((v,i)=>Math.round((v+ruter.lang.start[i])/2))
 const strek=(500/ruter.metersPerUnit).toFixed(2)
 return `<figure class="samkart" id="loypekart" data-spor="begge" aria-label="Kortmoro og Langmoro i samme kart">
  <div class="kartflate">
   <div class="kartmeny">
    <div role="group" aria-label="Vis løyper i kartet">
     <button type="button" data-vis="begge" aria-pressed="true">Begge</button>
     <button type="button" data-vis="kort" aria-pressed="false"><i></i>${navn('kort')}</button>
     <button type="button" data-vis="lang" aria-pressed="false"><i></i>${navn('lang')}</button>
    </div>
    <button type="button" class="stor" aria-label="Forstørr løypekartet" title="Forstørr løypekartet"><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" aria-hidden="true"><path d="M3 9V3h6M15 3h6v6M3 15v6h6m6 0h6v-6"/></svg></button>
   </div>
   <div class="kartvindu">
    <svg class="spor" viewBox="-65 -4 530 748" role="group" aria-label="Langmoro går lenger nord enn Kortmoro. Begge har start og mål på Søgne stadion.">
     <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path class="langlinje" stroke="#1ff5e7" stroke-width="11" d="${ruter.lang.path}"/>
      <path class="kortkant" stroke="#032126" stroke-width="8" d="${ruter.kort.path}"/>
      <path class="kortlinje" stroke="#ffc74b" stroke-width="5.5" d="${ruter.kort.path}"/>
     </g>
     <g fill="white" font-size="23" font-weight="700" text-anchor="middle">
      <circle cx="${bx}" cy="${by}" r="11" stroke="#031e22" stroke-width="4"/>
      <text x="${bx-5}" y="${by+45}">Søgne stadion</text>
      <g class="nord" fill="#c4dbdb" font-size="20"><path d="M397 39l-11 32 11-5 11 5Z"/><text x="397" y="95">N</text>
       </g><g fill="#c4dbdb" font-size="20"><path d="M-21 706v7h${strek}v-7" stroke="currentColor" stroke-width="3" fill="none"/>
       <text x="6" y="692">500 m</text>
      </g>
     </g>
     ${kartpunkter()}
     <g class="posisjon" pointer-events="none" aria-hidden="true" transform="translate(${bx} ${by})">
      <circle r="22" fill="#ff603c" opacity=".32"/><circle r="11" fill="#ff603c" stroke="white" stroke-width="4"/>
     </g>
    </svg>
   </div>
   <div class="forklaring">${[['vann','Drikkestasjon'],['fjell','Løypetopp']].map(([t,n])=>`<span><svg class="${t}" viewBox="-15 -15 30 30" aria-hidden="true">${symbol(t)}</svg>${n}</span>`).join('')}</div>
   <div class="avspiller">
    <div class="statusrad"><strong class="folger">Kortmoro</strong><b class="kartstatus"></b></div>
    <div class="spillerad">
     <button class="spill" type="button" aria-label="Spill av Kortmoro">▶</button>
     <div class="miniprofil">
      <svg aria-hidden="true" viewBox="0 0 500 100" preserveAspectRatio="none"><polygon class="minigraf"/></svg>
      <input class="framdrift" type="range" min="0" step="1" value="0" aria-label="Følg løypa i kartet">
     </div>
    </div>
    <div class="kartinfo"></div>
   </div>
  </div>
  <figcaption>${esc(merknad||'Veiledende løypespor fra '+ruter.kort.year+'.')}</figcaption>
 </figure>`
}

export function aktivtKart(figur,velgDistanse){
 const valg=figur.querySelectorAll('[data-vis]'),linjer=figur.querySelector('.spor')
 const begge=linjer.getAttribute('aria-label')
 const profil=kobleProfil(figur,velgDistanse)
 function velg(id){
  figur.dataset.spor=id
  profil.velg(document.querySelector('.rute:not([hidden])')?.id)
  linjer.setAttribute('viewBox',id==='kort'?'-29 270 468 466':'-65 -4 530 748')
  for(const b of valg)b.setAttribute('aria-pressed',String(b.dataset.vis===id))
  linjer.setAttribute('aria-label',id==='begge'?begge:(id==='kort'?'Kortmoro':'Langmoro')+' fra Søgne stadion og tilbake.')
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
   nullstill();figur.prepend(flate);dialog.remove()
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
