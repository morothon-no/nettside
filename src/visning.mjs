import {medFakta,vannTekst} from './fakta.mjs'
import {lopsdagen} from './lopsdagen.mjs'
import {guider} from "./guide.mjs"
import {planvalg,startvalg} from './planvalg.mjs'
import {profilpunkter,profilTak} from './punkter.mjs'
import {tegnKart} from './loypekart.mjs'
import {season,osloDate,dato,safeLink,kontaktlenke,safeMedia,currentPrice} from './season.mjs'
import ruter from '../innhold/ruter.json' with {type:'json'}
const escapeMap={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}
export const esc=v=>String(v??'').replace(/[&<>"']/g,x=>escapeMap[x])
export const ordmerke=(base,til="#topp")=>`<a class="brand" href="${til}" aria-label="Søgne Morothon, til toppen"><img width="56" height="60" src="${base}bilder/loper.webp" alt=""><span>Søgne<b>Morothon</b></span></a>`
const paths={
 del:'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/>',
 opp:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
 kalender:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h.1m3.9 0h.1m3.9 0h.1"/>',
 sted:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
 meny:'<path d="M3 5h18M3 12h18M3 19h13"/>',
 lukk:'<path d="m5 5 14 14M5 19 19 5"/>',
 pluss:'<path d="M4 12h16m-8-8v16"/>',
 ned:'<path d="m8 10 4 4 4-4"/>',
 kart:'<path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3V5Zm7-3v17m6-14v17"/>',
 gpx:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
 tid:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
 vann:'<path d="M19 15a7 7 0 1 1-14 0C5 11 12 2 12 2s7 9 7 13Z"/>',
 topp:'<path d="m2 19 8-15 5 9 3-5 5 11ZM7 10l3 2 3-2"/>',
 barn:'<circle cx="12" cy="12" r="9"/><path d="M8 14q4 5 8 0M9 9h.1m5.9 0h.1"/>'
}
const ic=name=>`<svg class="ikon" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
const url=s=>esc(safeLink(s))
const anchor=s=>s.startsWith('#')?esc(s):url(s)
export function render(d,base,today=osloDate()){
 d=medFakta(d)
 const {arrangement:a,forside:f,lenker:l,distanser:lop}=d
 const {phase,open,top,main}=season(d,today)
 const file=s=>esc(base+safeMedia(s))
 const date=dato(a.dato,{dateStyle:'full'}), year=esc(a.dato.slice(0,4))
 const logo=ordmerke(base)
 const plan=planvalg(d)
 const heroName=a.navn.trim().split(/\s+/)
 const title=heroName.length===1?esc(a.navn):`<span>${esc(heroName.slice(0,-1).join(' '))}</span> ${esc(heroName.at(-1))}`
 const under=phase==='etter'?'Takk for turen gjennom Søgneskogene!':phase==='lopsdag'?'Vi ses på startstreken i dag!':esc(f.slagord)
 const bilder=(d.galleri||[]).filter(b=>safeMedia(b.bilde).startsWith('bilder/'))
 const album=url(l.album)
 const fellesFoto=bilder.length&&bilder.every(b=>b.fotograf===bilder[0].fotograf)?bilder[0].fotograf:''
 const galleri=bilder.length||album?`<section class="inn galleri" id="bilder" aria-labelledby="galleritittel">
  <div class="galleritopp"><h2 id="galleritittel">Bilder fra løpet</h2>
   ${album?`<a href="${album}">${/https:\/\/(?:www\.)?facebook\.com\//i.test(album)?'Flere bilder på Facebook':'Åpne bildealbumet'} <span class="lenkepil" aria-hidden="true"></span></a>`:''}
  </div>
  ${bilder.length?`<div class="bilderad">${bilder.map(b=>{
    const src=file(b.bilde),tekst=esc(b.bildetekst||'Løpsbilde fra Søgne Morothon')
    return `<figure><a class="kartlenke" href="${src}" data-tekst="${tekst}" aria-label="Forstørr bildet. ${tekst}">
     <img src="${src}" width="1536" height="2048" alt="${tekst}" loading="lazy" decoding="async">
     <span aria-hidden="true">${ic('pluss')}</span></a>
     ${!fellesFoto&&b.fotograf?`<figcaption>Foto · ${esc(b.fotograf)}</figcaption>`:''}</figure>`
  }).join('')}</div>`:''}
  ${fellesFoto?`<p>Foto · ${esc(fellesFoto)}</p>`:''}
 </section>`:''
 const submenu=`<a href="#loyper">Løyper</a>${top[1]==='#lopsdagen'?'':'<a href="#lopsdagen">Løpsdagen</a>'}<a href="#historikk">${phase==='etter'?'Historikk':'Resultater'}</a><a href="#om">Om løpet</a>`
 const cta=`<a class="knapp" href="${anchor(top[1])}">${esc(top[0])}</a>`
 const samkart=safeMedia(f.sporKort)==='kart/kort.gpx'&&safeMedia(f.sporLang)==='kart/lang.gpx'
 const switches=lop.map((r)=>`<a href="#${esc(r.id)}" class="valg" data-valg="${esc(r.id)}"><span>${esc(r.distanse)}<i>${ic('pluss')}</i></span><b>${esc(r.navn)}</b><small>${r.id==='barn'?(/^ca\.?\s/i.test(r.start)?'Ca. kl. ':'Start kl. ')+esc(r.start.replace(/^ca\.?\s*/i,''))+'<span class="valginfo">Påmelding på stedet</span>':(r.alder?esc(r.alder):'')+'<span'+(r.alder?' class="valginfo"':'')+'>Start kl. '+esc(r.start)+'</span>'}</small></a>`).join('')
 const foto=safeMedia(f.bilde)
 const myrbilde=foto==='bilder/morothon-i-myra.webp'
 const maal=myrbilde?'width="1889" height="1261"':'width="1536" height="2048"'
 const motiv=foto?`<div class="fotokant"><img class="foto" fetchpriority="high" alt="${esc(f.bildetekst)}" src="${file(foto)}" ${maal}>${f.fotograf?`<span class="fotoby">Foto · ${esc(f.fotograf)}</span>`:''}</div>`:`<div class="egenprofil" aria-hidden="true"><img src="${base}bilder/loper.webp" alt="" width="494" height="577"></div>`
 const program=lopsdagen({d,base,today,phase,open,esc,ic,url,date,year})
 const early=['snart','lopsdag'].includes(phase)
 const history=`<section class="historie" id="historikk"><div class="inn histGrid">
  <div><div class="etikett">Resultater og merker</div><h2>Finn din<br><em>Morothon-historie</em></h2><p>Første start, beste tid eller tiende tur gjennom myra? Finn igjen løpene dine og se merkene du har fått.</p>
  <div class="knapper"><a class="knapp" href="${url(l.historikk)}">Søk etter en løper</a><a class="knapp ramme" href="${url(l.resultater)}">Årsresultater</a><a class="tekstlenke" href="${url(l.rekorder)}">Rekorder</a></div></div>
  <figure><div>${[5,10,15].map(n=>`<img loading="lazy" width="430" height="320" src="${base}bilder/merke-${n}.webp" alt="Merke for ${n} deltakelser">`).join('')}</div><figcaption>Bronse, sølv og gull ved 5, 10 og 15 deltakelser</figcaption></figure></div></section>`
 const [intro]=d.om.tekst.split(/\n\s*\n/)
 const lesMer=guider(d).filter(g=>!g.r&&g.slug!=='historien')
 return `<a class="skip" href="#innhold">Hopp til innholdet</a>
 <header><div class="inn topp">${logo}<nav class="hovedmeny" id="meny" aria-label="Hovedmeny">${submenu}</nav>
 <div class="navknapp">${cta}<button class="menyknapp" aria-expanded="false" aria-label="Åpne meny" aria-controls="meny">${ic('meny')}${ic('lukk')}</button></div></div></header>
 <main id="innhold">
 ${f.melding?`<aside class="melding"><div class="inn">${esc(f.melding)}</div></aside>`:''}
 <section class="helt${myrbilde?' myr':foto?'':' utenfoto'}">${motiv}
 <div class="inn hero-inn"><div class="lopsdato">${ic('kalender')}<time datetime="${esc(a.dato)}">${esc(date)}</time></div><h1 aria-label="${esc(a.navn)}">${title}</h1>
 <p class="slag">${under}</p>
 <div class="fakta"><a href="${url(l.kart)}">${ic('sted')}${esc(a.sted)}</a><span>${esc(a.utgave)}. utgave · Terrengløp</span></div>
 <div class="knapper"><a class="knapp" href="${anchor(main[1])}">${esc(main[0])}</a><a class="knapp ramme" href="${early&&l.startliste?url(l.startliste):url(l.historikk)}">${early&&l.startliste?'Se startlisten':'Finn min historie'}</a></div>
 </div></section>
 ${phase==='etter'?history:''}${early?program:''}
 <section id="loyper" class="velger"><div class="inn"><h2 class="etikett">Hvilken løype passer deg?</h2><div class="valgmeny">${switches}</div></div></section>
 <section class="detalj inn" aria-label="Løypedetaljer">
 ${lop.map(r=>panel(r,d,open,file,today,samkart,base,plan)).join('')}
 ${samkart?tegnKart(ruter,lop,esc,f.karttekst,base):''}
 </section>
 ${early?'':program}
 ${phase==='etter'?'':history}
 ${d.nyheter?.length?`<section class="inn nyheter" id="aktuelt"><h2>Aktuelt</h2>${d.nyheter.map(n=>`<article><time>${dato(n.dato)}</time><h3>${esc(n.tittel)}</h3><p>${esc(n.tekst)}</p>${n.url?`<a href="${url(n.url)}">Les mer om ${esc(n.tittel)}</a>`:''}</article>`).join('')}</section>`:''}
 ${galleri}
 <section class="inn om" id="om"><div><div class="etikett" id="guide-navn">Terrengløp i Søgne, Kristiansand · Agder</div><h2>${esc(d.om.tittel)}</h2></div>
 <div><p>${esc(intro)}</p><div class="linjer"><a href="${base}historien/">Les hele historien</a>${galleri?'<a href="#bilder">Bilder fra løpet</a>':''}</div></div></section>
 ${d.sponsorer?.length?`<section class="inn partnere" id="samarbeidspartnere" aria-labelledby="partnertittel">
 <h2 class="etikett" id="partnertittel">Våre samarbeidspartnere</h2>
 <div>${d.sponsorer.map(s=>{
   const img=s.bilde==='bilder/tangvall-arena.png'
     ?`<span class="arena-logo" role="img" aria-label="${esc(s.navn)}" style="--logo:url('${file(s.bilde)}')"></span>`
     :`<img src="${file(s.bilde)}" alt="${esc(s.navn)}" loading="lazy">`
   const lenke=url(s.url)
   return lenke?`<a href="${lenke}">${img}</a>`:img
 }).join('')}</div></section>`:''}
 </main>
 <footer id="kontakt"><div class="inn bunn">${logo}<div class="lesmer"><h3>For deltakere</h3>
 ${plan?`<a class="planfot" href="${base}lopsplan/">Min løpsplan</a>`:''}
 ${lesMer.map(g=>`<a href="${base}${g.slug}/">${esc(g.navn)}</a>`).join('')}</div>
 <div><h3>Kontakt</h3>${d.kontakt.map(k=>`<a href="${esc(kontaktlenke(k.url))}">${esc(k.navn)}</a>`).join('')}</div>
 <div><h3>Arrangører</h3><a href="${url(l.klubb)}">Søgne Friidrett</a><a href="${url(l.skiklubb)}">Søgne Skiklubb</a></div></div>
 <div class="inn fotnote"><span>© ${year} ${esc(a.navn)}</span><details class="om-statistikk"><summary>Besøksstatistikk</summary><p>Vi bruker Cloudflare Web Analytics for å se hvor mange som besøker sidene, hvor trafikken kommer fra og hvor raskt sidene laster. Målingen bruker ingen informasjonskapsler. Vi respekterer Do Not Track og Global Privacy Control. <a href="https://www.cloudflare.com/web-analytics/">Les om Cloudflare Web Analytics</a></p></details><a href="${base}admin/">For arrangører</a></div></footer>
 <a class="tiltopp" href="#topp" aria-label="Til toppen" title="Til toppen" hidden>${ic('opp')}</a>`
}
export function tegnProfil(r,profile,samkart){
 const short=profile?.km
 const pts=profile?.profile.map(([x,y])=>[+(x/short*500).toFixed(1),+(167-y/profilTak(r.id)*154).toFixed(1)].join(',')).join(' ')
 return `<div class="graf"><div class="graflabel"><b>Høydeprofil</b><span>${ic('topp')} Topp ${profile.maxM} moh. · ca. ${profile.climbM} m opp</span></div>
 <div class="diagram" ${samkart?'data-id="'+r.id+'"':''}>
 <svg role="img" aria-label="Høydeprofil for ${esc(r.navn)}, høyeste punkt ${profile.maxM} meter over havet" viewBox="0 0 500 170" preserveAspectRatio="none">
 <defs><linearGradient id="g${esc(r.id)}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#10c9ba" stop-opacity=".42"/><stop offset="1" stop-color="#10c9ba" stop-opacity=".06"/></linearGradient></defs>
 <path fill="none" stroke="#c4d9d5" stroke-dasharray="3 5" d="M0 44H500M0 105H500M0 167H500"/>
 <polygon fill="url(#g${esc(r.id)})" points="0,167 ${pts} 500,167"/><polyline stroke="#007b70" stroke-linejoin="round" stroke-width="2.5" vector-effect="non-scaling-stroke" fill="none" points="${pts}"/></svg>
 ${samkart?profilpunkter(r.id)+'<span class="lodd"></span>':''}</div>
 <div class="aksen"><span>Start</span><span>${(short/2).toLocaleString('nb-NO',{maximumFractionDigits:1})} km</span><span>Mål · ${short.toFixed(1).replace('.',',')} km</span></div>
 ${samkart?'<div class="profilstatus"></div><p class="bruksinfo">Dra langs profilen eller trykk på et punkt for å følge løypa.</p>':''}</div>`
}

function panel(r,d,open,file,today,samkart,base,plan){
 const l=d.lenker, f=d.forside
 const name={kort:'Kort',lang:'Lang',junior:'Junior',barn:'Barn'}[r.id]
 const data=ruter[r.id]
 const map=f['kart'+name], track=r.id==='junior'?'kart/junior.gpx':f['spor'+name]
 const profile=safeMedia(track)==='kart/'+r.id+'.gpx'&&data?.profile?data:null
 const p=currentPrice(d,r.id,today)
 const pinmap=profile&&safeMedia(map)==='kart/'+data.mapWebp
 const maplink=r.id==='junior'&&samkart&&map==='kart/junior.jpg'?'':map?`<a class="kartlenke" ${pinmap?'data-kart="'+r.id+'"':''} href="${file(map)}" target="_blank" rel="noopener" data-tekst="Løypekart for ${esc(r.navn)}">${ic('kart')} ${pinmap&&samkart?'Forstørr kart':'Vis løypekart'}</a>`:`<a href="${url(l.kart)}">${ic('sted')} Finn stadion</a>`
 const graph=profile?tegnProfil(r,profile,samkart):map?`<a href="${file(map)}" class="kartlenke kartmini" data-tekst="Løypekart for ${esc(r.navn)}"><img src="${file(map)}" loading="lazy" alt="Åpne løypekart for ${esc(r.navn)}"></a>`:`<div class="barnmerke">${ic('barn')}<h3>Premie til alle barna</h3><p>Påmelding ved start og mål på ${esc(d.arrangement.sted)}.</p></div>`
 const utforsk=profile&&samkart
 const utstyr=`${graph}<div class="linjer">${['kort','lang'].includes(r.id)?`<a href="${base}${r.id}moro/">Om ${esc(r.navn)}</a>`:""}${maplink}${track?`<a download href="${file(track)}">${ic('gpx')} Last ned GPX</a>`:''}</div>${map&&f.karttekst&&!samkart?`<p class="fint">${esc(f.karttekst)}</p>`:''}`
 const velg=esc(r.id)
 return `<article class="rute" id="${velg}" aria-label="${esc(r.navn)}" tabindex="-1"><div class="ruteinfo">
 <div class="rutehode"><div class="etikett">${esc(r.distanse)} · ${esc(r.alder||'Terrengløp')}</div><a class="bytt" href="#loyper">Bytt distanse</a></div>
 <h2>${esc(r.navn)}</h2><p>${esc(r.beskrivelse)}</p>
 <div class="linjer rutefakta"><span>${ic('tid')}${esc(startvalg(r))}</span>${r.drikkestasjoner?`<span>${ic('vann')}${esc(vannTekst(r.drikkestasjoner))}</span>`:''}</div>
 <div class="knapper">${open&&(r.paamelding||r.id!=='barn')?`<a class="knapp mork" href="${url(r.paamelding||l.paamelding)}">${r.paamelding?'Meld meg på '+esc(r.distanse):'Påmelding hos EQ Timing'}</a>`:`<a class="knapp mork" href="#lopsdagen">Se programmet</a>`}
 ${p&&open?`<a class="prislenke" href="#priser">${r.id==='junior'?'Ungdom':'Voksen'} ${Number(p.pris)+Number(p.lisens)} kr <small>inkl. lisens</small></a>`:''}</div>
 ${utforsk?`<div class="loypevalg">
 <button class="utforsk" type="button" aria-expanded="false" aria-controls="loypekart profil-${velg}">${ic('kart')}<span>Utforsk løypa</span></button>
 ${plan?.[r.id]?`<a class="knapp planlenke" href="${base}lopsplan/?loype=${velg}">${ic('tid')} Min løpsplan</a>`:''}</div>`:''}
 </div>${utforsk?'':`<div>${utstyr}</div>`}</article>
 ${utforsk?`<div class="profilfelt" id="profil-${velg}" data-profil="${velg}"><div class="visningsnavn" hidden></div>${utstyr}</div>`:''}`
}
