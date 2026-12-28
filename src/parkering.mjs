// Samme koordinater brukes for lenkene og for plasseringen på Tangvall-kartet.
const plasser=[
 {nr:1,id:'innfart',navn:'Park &amp; Ride',lat:58.098007,lon:7.810442},
 {nr:2,id:'kunstgress',navn:'Ved kunstgressbanen',lat:58.09884,lon:7.81046},
 {nr:3,id:'sentrum16',navn:'Sentrumsveien 16',lat:58.097354,lon:7.811951,kort:true},
 {nr:4,id:'sentrum8',navn:'Sentrumsveien 8',lat:58.098369,lon:7.81327,kort:true}
]
function kartpunkt({nr,id,navn,lat,lon,kort},erKart,beskrivelse){
 const href='https://www.google.com/maps/search/?api=1&amp;query='+lat+'%2C'+lon
 const x=((lon-7.8056)*58000/600*100).toFixed(3),y=((58.10058-lat)*110000/635*100).toFixed(3)
 const merke=`<span class="p-nr${kort?' p-kort':''}">${nr}</span>`
 if(erKart)return `<a class="p-punkt" data-plass="${id}" style="left:${x}%;top:${y}%" href="${href}" aria-label="${nr}. ${navn} i Google Maps">${merke}</a>`
 return `<li><a class="p-lenke" data-plass="${id}" href="${href}">${merke}<span><b>${navn}</b> <span aria-hidden="true">↗</span><span class="p-tekst">${beskrivelse}</span></span></a></li>`
}
export function visParkering(info,base,esc){
 const aktive=plasser.filter(p=>info[p.id]?.trim())
 const liste=kort=>aktive.filter(p=>!!p.kort===kort).map(p=>kartpunkt(p,false,esc(info[p.id]))).join('')
 const vanlig=liste(false),kort=liste(true)
 const beskjed=info.parkeringsinfo?.trim()
 if(!aktive.length&&!beskjed)return ''
 return `<section class="parkering inn" id="parkering" aria-labelledby="p-tittel">
  <div class="p-intro"><h2 id="p-tittel">Parkering på Tangvall</h2>
  ${beskjed?`<p class="beskjed">${esc(beskjed).replace(/^([^\n]+)\n/,'<strong>$1</strong>\n')}</p>`:''}</div>
  ${aktive.length?`<div class="p-valg">
    ${vanlig?`<ul>${vanlig}</ul>`:''}
    ${kort?`<h3>Kort stopp for å hente startnummer</h3><ul>${kort}</ul>`:''}
  </div>
  <figure><div class="p-kart">
    <img src="${base}kart/tangvall.svg" alt="Søgne stadion ligger sørvest for Tangvall skole. Kunstgressbanen ligger nord for fv. 439." width="600" height="635" loading="lazy">
    ${aktive.map(p=>kartpunkt(p,true)).join('')}
  </div>
  <figcaption>Trykk på et tall for å åpne Google Maps. <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap-bidragsytere</a></figcaption></figure>`:''}
 </section>`
}
