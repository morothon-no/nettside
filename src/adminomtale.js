import {omtale} from './guide.mjs'
import {safeMedia,safeLink} from './season.mjs'
import './admin.css'
import './adminomtale.css'

export function vis({current,base,session,logout}){
 const d=current.data
const {navn,kort,tekst,fakta}=omtale(d)
const url=new URL(base,location.origin).href
const korreksjon='Hei! Kan dere kontrollere oppføringen for '+navn+' i Søgne, Kristiansand? Samle gjerne eventuelle duplikater under samme arrangement. Vi ønsker at alle de individuelle distansene er søkbare.\n\n'+tekst+'\n\n'+fakta+'\n\nOppdatert informasjon og påmelding finnes på '+url+'\n\nTakk for hjelpen!'
const felter=[['Kort omtale',navn+'\n'+kort],['Presentasjon',tekst+'\n\n'+fakta+'\n\n'+url],['Forslag til rettelse',korreksjon],['Nettstedskart',url+'sitemap.xml']]
const kilder=[
 ['Søgne Morothon hos Løpskalender','https://www.lopskalender.com/lopssider/sogne_morothon/','Kontroller at datoen er bekreftet.'],
 ...(d.arrangement.dato==='2027-11-13'?[['Morothon 2027 hos Løpskalender','https://www.lopskalender.com/lopssider/morothon_2027/','Sammenlign med oppføringen over.'],['Morothon 2027 hos RaceUp','https://www.raceup.org/no/event/morothon-2027-2027-11-13-kristiansand','Kontroller distansene før du eventuelt gjør krav på arrangementet.']]:[]),
 ['Kontakt Løpskalender','https://www.lopskalender.com/kontakt-oss/','Sjekk dato og dubletter før du oppretter en ny oppføring.'],
 ['GoTrail','https://gotrail.run/no/event/morothon','Kontroller årstallet før du velger «Endre».'],
 ['Running.life','https://running.life/no/event/morothon','Bruk «Endre» på riktig utgave.'],
 ['RaceUp','https://www.raceup.org/no/','Søk etter årets løp og bekreft arrangørtilgangen.'],
 ['Kondis','https://terminlista.kondis.no/','Sjekk terminlista. Be om arrangørtilgang ved behov.'],
 ['Visit Sørlandet','https://www.visitsorlandet.com/hva-skjer/registrer-arrangement/','Velg Region Kristiansand.'],
 ['Google Search Console','https://search.google.com/search-console/','Bruk domeneområdet morothon.no. Sjekk indeksering og søk som gir klikk.'],
 ['Bing Webmaster Tools','https://www.bing.com/webmasters/','Legg til nettstedet og send inn nettstedskartet.']]
const bilder=[{bilde:d.forside.bilde,bildetekst:d.forside.bildetekst,fotograf:d.forside.fotograf},...d.galleri||[]].filter(b=>safeMedia(b.bilde).startsWith('bilder/'))
 document.title='Løpskalendere og søk · '+navn
 const main=document.createElement('main')
 main.className='pakke'
 document.body.replaceChildren(main)
 function el(parent,tag,text=''){
  const node=document.createElement(tag)
  node.textContent=text
  parent.append(node)
  return node
 }
 const bar=el(main,'div')
 bar.className='headrow'
 el(bar,'a','← Til redigering').href=base+'admin/'
 const logoutButton=el(bar,'button','Logg ut')
 logoutButton.onclick=logout
 logoutButton.title=session.login
 el(main,'h1',navn)
 el(main,'p','Tekstene følger siste lagrede versjon i GitHub. Kontroller dato, distanser og påmeldingsstatus før du deler.')
 felter.forEach(([label,value],i)=>{
  const section=el(main,'section')
  el(section,'label',label).htmlFor='felt'+i
  const t=el(section,'textarea')
  t.id='felt'+i;t.rows=[4,11,14,2][i];t.readOnly=true;t.value=value
  const b=el(section,'button','Kopier')
  const m=el(section,'span');m.setAttribute('role','status')
  b.onclick=async()=>{
   try{await navigator.clipboard.writeText(t.value);m.textContent=' Kopiert'}
   catch{t.focus();t.select();m.textContent=' Merkingen er klar. Velg Kopier.'}
  }
 })
 el(main,'h2','Bilder fra løpet')
 el(main,'p','Velg bilder dere har lov til å dele videre. Oppgi fotograf og avklar bruksrett med fotografen før ekstern publisering.')
 const photos=el(main,'div');photos.className='fotos'
 for(const b of bilder){
  const a=el(photos,'a');a.href=base+safeMedia(b.bilde);a.download=''
  const img=el(a,'img');img.alt=b.bildetekst||'';img.loading='lazy';img.src=a.href
  a.append((b.fotograf||'Last ned bilde')+' ↓')
 }
 el(main,'h2','Sjekkliste for ny utgave')
 if(safeLink(d.lenker.paamelding)){
  el(el(main,'p'),'a','Sjekk årets oppføring hos EQ Timing').href=safeLink(d.lenker.paamelding)
 }
 for(const [navn,link,hjelp] of kilder){
  const p=el(main,'p')
  el(p,'a',navn).href=link
  p.append(' · '+hjelp)
 }
 el(main,'p','Etter endringer kan det ta tid før kalenderne og søkemotorene viser den nye informasjonen. Sjekk søk, visninger og klikk månedlig og sammenlign samme periode før løpet hvert år.')
}
