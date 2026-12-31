import {program} from './program.mjs'
import {visParkering} from './parkering.mjs'
import {dato} from './season.mjs'

const kortDato=v=>dato(v,{day:'numeric',month:'short',year:'numeric'})

function prisoversikt({d,today,phase,open,esc,url}){
 const {arrangement:a,lenker:l}=d
 const priser=d.priser.filter(p=>p.til>=today||phase==='etter')
 let status='Påmeldingen er stengt.'
 if(phase==='for'&&a.paameldingFra>today)status='Påmeldingen åpner '+dato(a.paameldingFra)+'.'
 else if(!l.paamelding&&today<=a.paameldingTil&&phase!=='etter')status='Mer informasjon om påmelding kommer.'
 return `${priser.map(p=>`<div class="pris">
  <div><strong>${esc(p.alder)} · ${esc(p.navn)}</strong><small>${p.fra<=today&&today<=p.til?'Til og med '+kortDato(p.til):kortDato(p.fra)+' – '+kortDato(p.til)}</small></div>
  <div><b>${Number(p.pris)+Number(p.lisens)} kr</b><small>${esc(p.pris)} kr + ${esc(p.lisens)} kr i lisens</small></div>
 </div>`).join('')}
 <p class="fint">Totalprisen er startkontingenten pluss engangslisensen. Barneløpet har egen påmelding på stadion. <a href="${url(l.lisens)}">Les om lisens</a>.</p>
 ${open?`<a class="knapp mork" href="${url(l.paamelding)}">Påmelding hos EQ Timing</a>`:`<p>${status}</p>`}`
}

export function lopsdagen(valg){
 const {d,base,phase,esc,ic,url,date,year}=valg
 const {arrangement:a,lenker:l,oppmote={},praktisk=[]}=d
 const parkering=visParkering(oppmote||{},base,esc,ic('pluss'))
 const stafett=praktisk?.findIndex(item=>/stafett/i.test(item.sporsmal))
 const skjema=program(d)
 return `<section id="lopsdagen" aria-labelledby="dagstittel">
 <div class="program inn">
  <div class="dagssted">
   <div class="etikett">${esc(date)}</div><h2 id="dagstittel">Løpsdagen</h2>
   <div class="dagslenker">
    <a href="${url(l.kart)}" aria-label="Start og mål på ${esc(a.sted)} i Google Maps">${ic('sted')}${esc(a.sted)}</a>
    ${parkering?`<a href="#parkering">${ic('kart')}Parkering</a>`:''}
   </div>
  </div>
  <div class="dagsprogram">
   <h3 class="etikett">${d.starttider?.length?'Program og starttider':'Starttider'}</h3>
   <div class="tidliste">${skjema.map(s=>`<div><b>${esc(s.tid)}</b><span>${esc(s.tekst)}</span></div>`).join('')}</div>
   ${l.startliste?`<a class="dagsliste" href="${url(l.startliste)}">Startliste hos EQ Timing <span class="lenkepil" aria-hidden="true"></span></a>`:''}
  </div>
  <div class="dagshenting">
   ${oppmote?.startnummer?`<h3>Startnummer</h3><p class="beskjed">${esc(oppmote.startnummer)}</p>`:''}
   ${oppmote?.garderober?`<h3>Garderober og dusj</h3><p class="beskjed">${esc(oppmote.garderober)}</p>`:''}
   <div class="lopverktoy">
    ${phase!=='etter'?`<a href="${base}morothon.ics" download="Morothon-${year}.ics">${ic('kalender')} Legg i kalender</a>`:''}
    <button type="button" id="del-lop" hidden>${ic('del')} Del Morothon</button>
   </div>
   <div class="delstatus" role="status"></div>
  </div>
 </div>
 <div class="info">
  <div class="inn dagsvalg">
   <details id="priser"><summary>Priser og påmelding${ic('pluss')}</summary>
    ${prisoversikt(valg)}
   </details>
   <details id="praktisk"><summary>Spørsmål og svar${ic('pluss')}</summary>
    ${parkering}
    ${(praktisk||[]).map((item,i)=>`<details${i===stafett?' id="stafett"':''}><summary>${esc(item.sporsmal)}${ic('pluss')}</summary><p>${esc(item.svar)}</p></details>`).join('')}
   </details>
  </div>
 </div>
 </section>`
}
