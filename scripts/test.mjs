import {test} from 'node:test'
import assert from 'node:assert/strict'
import {season,osloDate,currentPrice,safeLink,safeMedia} from '../src/season.mjs'
import {render} from '../src/visning.mjs'
import data from '../innhold/lop.json' with {type:'json'}
const d=structuredClone(data)
d.arrangement={...d.arrangement,paameldingFra:'2026-11-14',paameldingTil:'2027-11-13',dato:'2027-11-13'}
d.forside.fase='auto'
d.lenker.paamelding='https://example.org/aarlig-paamelding'
d.priser=[{alder:'Fra 18 år',fra:'2026-12-01',til:'2027-11-07',pris:350,lisens:40},{alder:'Fra 18 år',fra:'2027-11-08',til:'2027-11-13',pris:500,lisens:50}]
test('Norsk lokaltid med sommer og vinter',()=>{
 assert.equal(osloDate(new Date('2027-11-12T23:10Z')),'2027-11-13')
 assert.equal(osloDate(new Date('2027-06-01T22:10Z')),'2027-06-02')
})
test('Faser og direkte påmelding',()=>{
 for(const [date,phase,open] of [['2026-11-13','for',false],['2026-11-14','apen',true],['2027-11-05','apen',true],['2027-11-06','snart',true],['2027-11-13','lopsdag',true],['2027-11-14','etter',false]]){
   assert.equal(season(d,date).phase,phase)
   assert.equal(season(d,date).open,open)
   const code=render(d,'/nettside/',date)
   assert.equal(code.includes('href="'+d.lenker.paamelding.replaceAll('&','&amp;')+'"'),open)
   assert.equal(code.match(/id="lopsdagen"/g).length,1)
   assert.equal(code.match(/id="historikk"/g).length,1)
 }
})
test('Prisgrense og løpsdag',()=>{
 assert.equal(currentPrice(d,'kort','2027-11-07').pris,350)
 assert.equal(currentPrice(d,'lang','2027-11-08').pris,500)
 assert.equal(currentPrice(d,'barn','2027-11-08'),undefined)
 const a=structuredClone(d)
 a.forside.fase='etter'
 assert.equal(season(a,'2027-11-05').open,false)
 a.forside.fase='lopsdag'
 assert.equal(season(a,'2027-11-05').phase,'lopsdag')
})
test('Utkast godtar ingen skript og har støtte for tomme valgfrie felt',()=>{
 assert.equal(safeMedia('../map.png'),'')
 assert.equal(safeLink('javascript:alert(1)'),'')
 const a=structuredClone(d)
 a.forside.slagord='<img src=x onerror=alert(1)>'
 a.sponsorer=null; a.nyheter=null; a.lenker.paamelding=''
 const text=render(a,'/nettside/','2027-06-01')
 assert.equal(text.includes('<img src=x'),false)
 assert.equal(text.includes('Meld meg på'),false)
})
test('Interne lenker og ressurser på testsiden',()=>{
 const text=render(data,'/nettside/')
 const ids=[...text.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]).concat(['topp'])
 assert.equal(new Set(ids).size,ids.length)
 for(const [,id] of text.matchAll(/href="#([^"]+)"/g))assert(ids.includes(id),id)
 for(const [,p] of text.matchAll(/src="([^"]+)"/g))assert(p.startsWith('/nettside/'),p)
 assert(!text.includes('undefined'))
})
test('En ny utgave kan vises uten påmelding eller startliste',()=>{
 const a=structuredClone(d)
 a.lenker.paamelding='';a.lenker.startliste=''
 a.forside.fase='for'
 for(const r of a.distanser)r.paamelding=''
 const before=render(a,'/nettside/','2026-11-01')
 assert(before.includes('Påmeldingen åpner 14. november 2026'))
 assert(!before.includes('Meld meg på'))
 assert(!before.includes('Startliste hos EQ Timing'))
 assert(!before.includes('href=""'))
 const waiting=render(a,'/nettside/','2027-06-10')
 assert(waiting.includes('Mer informasjon om påmelding kommer'))
 a.lenker.paamelding=d.lenker.paamelding
 a.forside.fase='auto'
 const after=render(a,'/nettside/','2027-06-10')
 assert(after.includes('Meld meg på'))
 assert.equal(after.split('href="'+a.lenker.paamelding+'"').length-1,4)
})
test('Tre løyper deler ett kart og kan velges hver for seg',()=>{
 const a=structuredClone(d)
 a.forside.sporKort='kart/kort.gpx';a.forside.sporLang='kart/lang.gpx'
 const html=render(a,'/nettside/')
 assert.equal(html.match(/id="loypekart"/g)?.length,1)
 assert(html.includes('data-vis="begge" aria-pressed="true"'))
 for(const id of ['kort','lang','junior']){
   assert(html.includes('data-vis="'+id+'"'))
   assert(html.includes('class="'+id+'linje"'))
   assert(html.includes('href="/nettside/kart/'+id+'.gpx"'))
 }
 a.forside.sporKort='kart/neste.gpx'
 const changed=render(a,'/nettside/')
 assert(!changed.includes('#loypekart'))
 assert(!changed.includes('id="loypekart"'))
 assert(changed.includes('/nettside/kart/neste.gpx'))
})
test('Redaktøren kan velge et eget bilde og oppgi fotograf',()=>{
 const a=structuredClone(d)
 a.forside.bilde='';a.forside.fotograf='Navn & Avis'
 const brand=render(a,'/nettside/')
 assert(brand.includes('class="egenprofil"'))
 assert(!brand.includes('class="fotoby"'))
 a.forside.bilde='bilder/eksempel.jpg';a.forside.bildetekst='To løpere på stien'
 const bilde=render(a,'/nettside/')
 assert(bilde.includes('src="/nettside/bilder/eksempel.jpg"'))
 assert(bilde.includes('alt="To løpere på stien"'))
 assert(bilde.includes('Foto · Navn &amp; Avis'))
})

import {punkter,posisjon,hoyde,total,iLoype,beskriv} from '../src/punkter.mjs'
import ruter from '../innhold/ruter.json' with {type:'json'}
test('Samme avstand i kart og profil. To drikkestasjoner på kort og tre på lang',()=>{
 for(const id of ['kort','lang']){
  const r=ruter[id],sted=iLoype(id)
  assert.equal(r.meters.length,r.path.split(' ').length)
  assert.equal(total(id),Math.round(r.km*1000))
  assert.equal(r.meters[0],0)
  assert(r.meters.every((m,i)=>i===0||m>r.meters[i-1]))
  assert.equal(sted.filter(p=>p.type==='vann').length,id==='kort'?2:3)
  assert.equal(sted.length,id==='kort'?3:6)
  assert.deepEqual(posisjon(id,0),r.start)
  assert.deepEqual(posisjon(id,total(id)),r.end)
  for(const p of sted){
   assert(p[id]>0&&p[id]<total(id))
   assert(p.xy[id].every(n=>n>=0&&n<=100))
   assert(Number.isFinite(hoyde(id,p[id])))
   assert(beskriv(p,id).includes(p.navn))
   if(p.kort){
    const [x,y]=posisjon('kort',p.kort),[u,v]=posisjon('lang',p.lang)
    assert(Math.hypot(x-u,y-v)<2,p.navn)
   }
  }
 }
 assert.deepEqual(punkter.filter(p=>p.type==='fjell').map(p=>p.navn),['Linnåsen','Torjusheia','Lundeheia'])
 for(const [p,x,y,z] of [[1,184,203,232],[3,136,336,203],[5,234,569,117]]){
  const [u,v]=posisjon('lang',punkter[p].lang)
  assert(Math.hypot(x-u,y-v)<1)
  assert(Math.abs(z-hoyde('lang',punkter[p].lang))<3)
 }
})
test('Bytte av kart eller GPX gir ikke gamle punkter på nye traseer',()=>{
 const a=structuredClone(d)
 const normal=render(a,'/')
 assert.equal(normal.match(/class="pin /g)?.length,6)
 assert.equal(normal.match(/class="merke /g)?.length,9)
 assert.equal(normal.match(/data-kart="/g)?.length,2)
 a.forside.kartKort='kart/ny.webp'
 assert(!render(a,'/').includes('data-kart="kort"'))
 a.forside.sporLang='kart/ny.gpx'
 const ny=render(a,'/')
 assert(!ny.includes('data-punkt='))
 assert(!ny.includes('data-kart='))
 assert(!ny.includes('Spill av'))
})
test('Bilder kan forstørres uten Facebook og fjernes i admin',()=>{
 const a=structuredClone(d)
 a.galleri=[{bilde:'bilder/lop.jpg',bildetekst:'To <løpere>',fotograf:'Navn & Navn'}]
 a.lenker.album='https://www.facebook.com/morothon/photos'
 const side=render(a,'/nettside/')
 assert(side.includes('href="/nettside/bilder/lop.jpg"'))
 assert(side.includes('To &lt;løpere&gt;'))
 assert(side.includes('Navn &amp; Navn'))
 assert(side.includes('href="'+a.lenker.album+'"'))
 a.galleri=[];a.lenker.album=''
 assert(!render(a,'/').includes('#bilder'))
})

import {readFileSync} from 'node:fs'
test('Begge GPX-filer og kartet går øst for kunstgressbanen fra felles start',()=>{
 const gpx=id=>[...readFileSync('public/kart/'+id+'.gpx','utf8').matchAll(/<trkpt lat="([0-9.]+)" lon="([0-9.]+)">/g)].map(m=>m.slice(1).map(Number))
 const kort=gpx('kort'),lang=gpx('lang')
 const knekk=kort.findIndex(([lat])=>lat>58.10134)
 assert(knekk>100)
 assert.deepEqual(kort.slice(0,knekk),lang.slice(0,knekk))
 const bane=kort.slice(0,knekk).filter(([lat])=>lat>=58.0993&&lat<=58.0999)
 assert(bane.length>0&&bane.every(([,lon])=>lon>7.81123))
 assert.deepEqual(ruter.kort.start,ruter.lang.start)
 for(let m=0;m<=950;m+=5)assert.deepEqual(posisjon('kort',m),posisjon('lang',m))
 assert.deepEqual(posisjon('kort',805),[360.3,614.1])
 assert.equal(total('kort'),10917)
 assert.equal(ruter.kort.climbM,358)
 const [lat,lon]=kort.at(-1),[lat2,lon2]=lang.at(-1)
 assert(Math.hypot((lat-lat2)*111400,(lon-lon2)*58900)<3)
})

test('Overskrifter og ordmerker bevarer hele ord uten særskilt merking av Ø',()=>{
 const a=structuredClone(d)
 a.arrangement.navn='Søgne Morothon'
 const html=render(a,'/')
 assert(!html.includes('sogne-o'))
 const tittel=html.match(/<h1 aria-label="Søgne Morothon">(.*?)<\/h1>/)?.[1]
 assert.equal(tittel?.replace(/<[^>]+>/g,''),'Søgne Morothon')
 assert(html.includes('Søgne stadion'))
 a.arrangement.navn='Øvre "Sør" <Løp>'
 const annet=render(a,'/')
 assert(!annet.includes('sogne-o'))
 assert(annet.includes('<h1 aria-label="Øvre &quot;Sør&quot; &lt;Løp&gt;">'))
})

test('Oppmøte og parkering vises én gang før, under og etter løpet',()=>{
 const a=structuredClone(d)
 a.oppmote={startnummer:'Kvelden før & fra 08.30',garderober:'Dusj <ved start>',parkeringsinfo:'Se <skilt>',
   kunstgress:'Ved banen',innfart:'Park & Ride',sentrum16:'Kort stopp A',sentrum8:'Kort stopp B'}
 for(const dato of ['2027-06-01','2027-11-12','2027-11-13','2027-11-14']){
  const html=render(a,'/nettside/',dato)
  assert.equal(html.match(/id="parkering"/g)?.length,1)
  assert.equal(html.match(/href="#parkering"/g)?.length,1)
  assert(html.indexOf('id="parkering"')>html.indexOf('id="praktisk"'))
  assert(html.includes('<details id="parkering"><summary>Hvor kan jeg parkere?'))
  const program=html.split('id="lopsdagen"')[1].split('</section>')[0]
  assert(program.includes('Kvelden før &amp; fra 08.30'))
  assert(program.includes('Dusj &lt;ved start&gt;'))
  const kart=html.split('id="parkering"')[1].split('</details>')[0]
  assert(kart.includes('Se &lt;skilt&gt;'))
  assert(kart.includes('src="/nettside/kart/tangvall.svg?v=3"'))
  assert(kart.includes('href="/nettside/kart/tangvall.svg?v=3"'))
  assert(kart.includes('Park &amp; Ride')&&kart.includes('Søgne stadion'))
  assert.doesNotMatch(kart,/gangvei|gangtid|til fots|550 m|7–8 min/i)
  assert.equal(kart.match(/www\.google\.com\/maps/g)?.length,1)
  assert.doesNotMatch(kart,/Ved banen|Kort stopp|Sentrumsveien|kunstgress/)
 }
})

test('Oversiktskartet viser Park & Ride og stadion uten gangrute eller tidsanslag',()=>{
 const svg=readFileSync('public/kart/tangvall.svg','utf8')
 assert.doesNotMatch(svg,/gangvei|gangtid|550 m|\d+ min|stroke-dasharray/i)
 const merke=id=>svg.match(new RegExp('<circle id="'+id+'" cx="([0-9]+)" cy="([0-9]+)"')).slice(1).map(Number)
 const kartpunkt=(lat,lon)=>[Math.round((lon-7.8056)*58000),Math.round((58.10058-lat)*110000)]
 const html=render(d,'/nettside/').split('id="parkering"')[1].split('</details>')[0]
 const pos=html.match(/query=([\d.]+)%2C([\d.]+)/)
 assert.deepEqual(merke('parkering'),kartpunkt(pos[1],pos[2]))
 const start=readFileSync('public/kart/kort.gpx','utf8').match(/<trkpt lat="([\d.]+)" lon="([\d.]+)">/)
 assert.deepEqual(merke('stadion'),kartpunkt(start[1],start[2]))
})

test('Felles beskjed alene og eldre utkast viser ikke skjulte parkeringsplasser',()=>{
 const a=structuredClone(d)
 a.oppmote={innfart:'  ',sentrum16:'',sentrum8:'Eneste åpne plass'}
 const delvis=render(a,'/')
 assert.doesNotMatch(delvis,/id="parkering"|href="#parkering"|Eneste åpne plass|tangvall\.svg/)
 a.oppmote={parkeringsinfo:'Følg vaktene'}
 const beskjed=render(a,'/')
 assert(beskjed.includes('id="parkering"')&&beskjed.includes('Følg vaktene'))
 assert.doesNotMatch(beskjed,/tangvall\.svg|7–8 min|Park &amp; Ride/)
 delete a.oppmote
 const gammel=render(a,'/')
 assert(gammel.includes('id="lopsdagen"'))
 assert(!gammel.includes('id="parkering"')&&!gammel.includes('href="#parkering"'))
 assert(!gammel.includes('undefined'))
})

import stigning from '../innhold/stigning.json' with {type:'json'}
import {passering,verdi,klokke,varighet} from '../src/planmodell.mjs'
import {planvalg,starter,startvalg,valgtLoype} from '../src/planvalg.mjs'
test('Løpsplanen bruker startene fra distansene og skjules ved nye GPX-filer',()=>{
 const a=structuredClone(d)
 for(const r of a.distanser)if(['kort','lang'].includes(r.id))r.start='09.00 eller 10.00'
 a.forside.sporKort='kart/kort.gpx';a.forside.sporLang='kart/lang.gpx'
 assert.deepEqual(planvalg(a).kort.tider,[540,600])
 assert.deepEqual(starter('kl. 9.15 og 10:05'),[555,605])
 assert.deepEqual(starter('Tid kommer'),[])
 const html=render(a,'/nettside/',a.arrangement.paameldingFra)
 for(const id of ['kort','lang'])assert(html.includes('href="/nettside/lopsplan/?loype='+id+'"'))
 for(const del of [html.split('<nav ')[1].split('</nav>')[0],html.split('class="inn hero-inn"')[1].split('</section>')[0],html.split('id="lopsdagen"')[1].split('</section>')[0]]){
  assert(!del.includes('lopsplan/'))
 }
 assert(html.includes('class="planfot" href="/nettside/lopsplan/"'))
 assert.deepEqual([...html.split('<nav ')[1].split('</nav>')[0].matchAll(/href="#([^"]+)"/g)].map(m=>m[1]),['loyper','lopsdagen','historikk','om'])
 for(const id of ['kort','lang','junior']){
  assert(html.includes('aria-controls="loypekart profil-'+id+'"'))
  assert(html.includes('id="profil-'+id+'"'))
 }
 a.forside.sporKort='kart/neste.gpx'
 assert.equal(planvalg(a),null)
 assert(!render(a,'/nettside/').includes('lopsplan/'))
})
test('Løpsplanen følger høydeprofil, drikkestasjoner og mål helt til siste meter',()=>{
 for(const id of ['kort','lang']){
  const {pf,hi}=stigning[id],lengde=total(id),tid=id==='kort'?90:150
  assert.equal(pf.at(-1)[0],lengde)
  assert.equal(Math.round(pf.at(-1)[2]),ruter[id].climbM)
  assert.equal(passering(pf,0,tid),0)
  assert.equal(passering(pf,lengde,tid),tid)
  assert.equal(verdi(pf,lengde,1),pf.at(-1)[1])
  assert.equal(klokke(600+passering(pf,lengde,tid)),id==='kort'?'11.30':'12.30')
  assert.equal(varighet(tid),id==='kort'?'1:30':'2:30')
  assert(hi[0]>=0&&hi[0]+1000<=lengde)
  assert(Math.abs(verdi(pf,hi[0]+1000,2)-verdi(pf,hi[0],2)-hi[1])<2)
  let forrige=-1
  for(const [m] of pf){
   const t=passering(pf,m,tid)
   assert(t>=forrige&&t<=tid)
   forrige=t
  }
  for(const p of iLoype(id)){
   const m=p[id]
   assert(Math.abs(verdi(pf,m,1)-hoyde(id,m))<2)
   assert(passering(pf,m,tid)>0&&passering(pf,m,tid)<tid)
  }
 }
})

test('Sponsorlogoer kan ha egen lenke eller stå alene, også under et eget domene',()=>{
 const a=structuredClone(d)
 a.sponsorer=[
  {navn:'Senter',bilde:'bilder/tangvall-arena.png',url:'https://example.org/senter'},
  {navn:'Bank & Co',bilde:'bilder/sg-sparebank.png',url:''}
 ]
 for(const base of ['/','/nettside/']){
  const del=render(a,base).split('id="samarbeidspartnere"')[1].split('</section>')[0]
  assert.equal(del.match(/<a /g)?.length,1)
  assert(del.includes('href="https://example.org/senter"'))
  assert(del.includes(base+'bilder/tangvall-arena.png')&&del.includes('aria-label="Senter"'))
  assert(del.includes(base+'bilder/sg-sparebank.png')&&del.includes('alt="Bank &amp; Co"'))
 }
})

import {nyUtgave} from '../src/utgave.mjs'
import {kalender} from '../src/kalender.mjs'
test('Årsskifte bevarer kampanjemåneden og flytter siste prisuke med løpet',()=>{
 const kilde=structuredClone(d)
 kilde.priser.unshift({fra:'2026-11-14',til:'2026-11-30',pris:200,lisens:30,alder:'Fra 18 år'})
 kilde.distanser[0].paamelding='https://example.org/old'
 const n=nyUtgave(kilde,'2028-11-11')
 assert.equal(kilde.arrangement.dato,'2027-11-13')
 assert.equal(n.arrangement.utgave,Number(kilde.arrangement.utgave)+1)
 assert.equal(n.arrangement.paameldingFra,'2027-11-14')
 assert.equal(n.arrangement.paameldingTil,'2028-11-11')
 assert.deepEqual(n.priser.map(p=>[p.fra,p.til]),[['2027-11-14','2027-11-30'],['2027-12-01','2028-11-05'],['2028-11-06','2028-11-11']])
 assert(!n.lenker.paamelding&&!n.lenker.startliste&&n.distanser.every(r=>!r.paamelding))
 assert.deepEqual(n.sponsorer,kilde.sponsorer)
 assert.equal(n.forside.fase,'auto')
 assert.equal(n.nyheter.length,0)
 n.lenker.paamelding='https://example.org/register'
 n.lenker.startliste='https://example.org/list'
 n.distanser.find(r=>r.id==='kort').paamelding='https://example.org/short'
 n.sponsorer=[{navn:'Testsponsor',bilde:'bilder/loper.webp',url:'https://example.org/partner'}]
 n.priser[1].pris=372
 n.forside.fase='auto'
 const html=render(n,'/','2028-02-29')
 for(const p of ['register','list','short','partner'])assert(html.includes('https://example.org/'+p))
 assert(html.includes('412 kr')&&!html.includes('https://example.org/old'))
 assert(!render(n,'/','2028-11-12').includes('https://example.org/register'))
})
test('Kalenderen følger utgaven, alle puljer og norsk tekst uten å splitte UTF-8',()=>{
 const n=nyUtgave(d,'2028-11-11')
 n.starttider=[{tid:'09.00',tekst:'Æøå'.repeat(30)+'; hei,\nny linje'},{tid:'10.00',tekst:'Siste start'}]
 const cal=kalender(n,'https://www.morothon.no/#lopsdagen')
 assert(cal.split('\r\n').every(s=>Buffer.byteLength(s)<=75))
 const flat=cal.replaceAll('\r\n ','')
 for(const part of ['DTSTART;VALUE=DATE:20281111','DTEND;VALUE=DATE:20281112','09.00 – Æøå','10.00 – Siste start','\\; hei\\,\\nny linje'])assert(flat.includes(part))
})

test('Løypevalget gir en egen knapp for riktig plan og et felleskart uten bildetekst',()=>{
 const side=render({...d,forside:{...d.forside,karttekst:""}},"/nettside/","2027-05-01")
 const kart=side.match(/<figure class="samkart medterreng"[\s\S]*?<\/figure>/)[0]
 assert(!kart.includes('<figcaption'))
 for(const id of ['kort','lang']){
  const panel=side.split('<article class="rute" id="'+id+'"')[1].split('</article>')[0]
  assert(panel.includes('class="knapp planlenke" href="/nettside/lopsplan/?loype='+id+'"'))
 }
})

import {guider,omtale} from '../src/guide.mjs'
test('Søketitler, kalendertekst og løypeguider følger ny utgave',()=>{
 const n=nyUtgave(d,'2028-11-11')
 n.distanser.find(x=>x.id==='kort').distanse='12 km'
 n.galleri=[]
 const g=guider(n),o=omtale(n)
 assert.equal(new Set(g.map(x=>x.slug)).size,6)
 assert(o.tekst.includes('11. november 2028')&&o.kort.includes('12 km')&&o.fakta.includes('12 km'))
 assert(g[0].tittel.includes('12 km')&&g[0].tittel.includes('2028'))
 assert(!JSON.stringify(o).includes('2027'))
 assert(g.every(x=>!x.foto))
 for(const x of g)assert(render(n,'/').includes('href="/'+x.slug+'/"'))
})

test('Toppfeltet viser full dato før løpsnavnet og følger ny utgave',()=>{
 for(const x of [d,nyUtgave(d,'2028-11-11')]){
  const hero=render(x,'/').split('class="inn hero-inn">')[1].split('</section>')[0]
  assert(hero.startsWith('<div class="lopsdato">'))
  assert(hero.split('<h1')[0].includes('<time datetime="'+x.arrangement.dato+'">Lørdag '+(x===d?'13. november 2027':'11. november 2028')+'</time>'))
  assert(hero.includes(x.arrangement.utgave+'. utgave · Terrengløp'))
  assert(hero.includes(x.arrangement.sted))
 }
})

import {kanMaale} from '../src/statistikk.mjs'
test('Besøksstatistikk gjelder bare publiserte sider og respekterer personvernvalg',()=>{
 const testUrl=(path='',top=true,privacy=false)=>kanMaale(new URL(path,'https://www.morothon.no/'),top,privacy)
 assert(testUrl('/'))
 assert(testUrl('/lopsplan/?loype=lang'))
 for(const path of ['/?utkast=1','/lopsplan/?loype=kort&utkast=1','/admin/','https://morothon-no.github.io/nettside/','http://localhost:4321/'])assert(!testUrl(path))
 assert(!testUrl('/',false))
 assert(!testUrl('/',true,true))
})

import {github,valgListe,velg,endringer,kontroller} from '../src/publisering.mjs'
const versjon='a'.repeat(40), eldre='b'.repeat(40)
const simulert='test-okt'
test('Eldre kladd kan publisere én aldersgrense uten å bytte ut sponsorene',()=>{
 // Faste testdata slik at redaksjonelle endringer ikke påvirker testen.
 const data={distanser:[{id:'kort',alder:''}],sponsorer:[{navn:'A'},{navn:'B'}]}
 const kladd=structuredClone(data)
 kladd.distanser[0].alder='Fra 13 år'
 kladd.sponsorer.reverse()
 const valg=valgListe(data,kladd)
 assert.equal(valg.length,2)
 assert.deepEqual(valg[1].path,['sponsorer'])
 const resultat=velg(data,[valg[0]])
 assert.deepEqual(resultat.sponsorer,data.sponsorer)
 assert.equal(resultat.distanser[0].alder,'Fra 13 år')
 assert.equal(endringer(data,resultat).length,1)
 assert.deepEqual(velg(data,valg),kladd)
})
import {startLogin,sjekkSvar,worker} from '../src/publisering.mjs'
test('GitHub-innlogging knyttes til rett fane og må være fersk',async()=>{
 const {request,url}=await startLogin('test','undo')
 const dest=new URL(url)
 assert.equal(dest.origin,'https://github.com')
 assert.equal(dest.searchParams.get('redirect_uri'),'https://www.morothon.no/admin/')
 assert.equal(dest.searchParams.get('code_challenge_method'),'S256')
 assert(!url.includes(request.verifier))
 const params=new URLSearchParams({code:'test',state:request.state})
 assert.equal(sjekkSvar(params,request).verifier,request.verifier)
 assert.throws(()=>sjekkSvar(params,{...request,expires:0}))
 assert.throws(()=>sjekkSvar(params,{...request,state:'feil'}))
 params.set('error','access_denied')
 assert.throws(()=>sjekkSvar(params,request))
})
test('Publisering via Worker krever økt og sender riktig versjon',async()=>{
 const klient=github(async(url,opts)=>{
  assert.equal(url,worker+'/publish')
  assert.equal(opts.method,'POST')
  assert.equal(opts.redirect,'error')
  assert.equal(opts.credentials,'omit')
  assert.deepEqual(JSON.parse(opts.body),{version:versjon,data,ticket:simulert,undo:false})
  return Response.json({revision:eldre,blob:versjon})
 })
 assert.deepEqual(await klient.publiser(data,versjon,simulert),{revision:eldre,blob:versjon})
 await assert.rejects(klient.publiser(data,versjon,''),/innlogging/)
 await assert.rejects(klient.publiser(data,'main',simulert),/versjon/)
})
test('Ingen automatisk overskriving ved avslag, konflikt eller tidsavbrudd',async()=>{
 for(const status of [401,403,409,422,500,0]){
  let n=0
  const k=github(()=>{n++;if(!status)throw Error();return new Response('',{status})})
  await assert.rejects(k.publiser(data,versjon,simulert))
  assert.equal(n,1)
 }
})
test('Angre henter innhold fra forelder til siste filendring og sjekker versjonen',async()=>{
 const k=github(async (path,o)=>{
   assert.equal(o.headers.Authorization,undefined)
   if(path.endsWith('/history'))return Response.json({latest:versjon,previous:eldre})
   const a=JSON.parse(o.body).ref===eldre
   return Response.json({sha:a?eldre:versjon,data:a?d:data})
 })
 assert.deepEqual(await k.forrige({sha:versjon}),d)
 await assert.rejects(k.forrige({sha:eldre}),/endret/)
})
test('Ugyldig påmeldingsperiode og overlappende priser stopper publisering',()=>{
 const g=[{name:'priser',list:{},fields:[]},{name:'arrangement',fields:[]}]
 const feil=x=>kontroller(x,g,()=>null)
 assert.deepEqual(feil(data),[])
 const a=structuredClone(data)
 a.priser.push(a.priser[0]);a.arrangement.paameldingTil='2099-12-12'
 assert.equal(feil(a).length,2)
})

import {program,oppgraderProgram} from '../src/program.mjs'
test('Program samler felles puljer, skiller ulike starter og sorterer andre aktiviteter',()=>{
 const n={distanser:[
  {id:'kort',navn:'Kortmoro',start:'9:00 eller 10.00',distanse:'11 km'},
  {id:'lang',navn:'Langmoro',start:'09.00 eller 10.30',distanse:'21 km'},
  {id:'barn',navn:'Barneløp',start:'Ca. 10.15',distanse:'400 m'}
 ],starttider:[{tid:'08.30',tekst:'Åpning'}]}
 const p=program(n)
 assert.deepEqual(p.map(x=>x.tid),['08.30','09.00','10.00','Ca. 10.15','10.30'])
 assert.match(p[1].tekst,/11 og 21 km/)
 assert.match(p[2].tekst,/Kortmoro, 11 km/)
 assert.match(p[4].tekst,/Langmoro, 21 km/)
})
test('Eldre utkast beholder egne poster. Endret juniorstart følger nettsiden og kalenderen',()=>{
 const n=structuredClone(d)
 n.starttider=[{tid:'10.05',tekst:'Juniormoro, 3,1 km'},{tid:'Ca. 10.15',tekst:'Barneløp ved stadion'},{tid:'12.00',tekst:'Premieutdeling'}]
 oppgraderProgram(n)
 assert.equal(n.starttider.length,1)
 Object.assign(n.distanser.find(r=>r.id==='junior'),{start:'11:25',distanse:'4 km',navn:'Testjunior'})
 const html=render(n,'/','2027-05-01')
 assert(html.includes('<b>11.25</b><span>Testjunior, 4 km</span>'))
 assert(!html.includes('Juniormoro, 3,1 km'))
 const cal=kalender(n,'https://www.morothon.no/').replaceAll('\r\n ','')
 assert(cal.includes('11.25 – Testjunior\\, 4 km'))
 assert(cal.includes('12.00 – Premieutdeling'))
})

import {medFakta} from '../src/fakta.mjs'
import {oppgraderFakta} from '../src/eldre-utkast.mjs'
test('FAQ deler tider, distanser, sted og drikkestasjoner uten å endre redaktørteksten',()=>{
 const n=structuredClone(d)
 n.arrangement.sted='Test <arena>'
 n.oppmote={startnummer:'Henting på [sted]'}
 n.praktisk=[{sporsmal:'Test',svar:'[puljer] [tidtaking] [drikke] [junior] [juniordistanse]'}]
 const finn=id=>n.distanser.find(x=>x.id===id)
 Object.assign(finn('kort'),{navn:'Korte',start:'8:40 eller 10.20',distanse:'11 km',drikkestasjoner:'1'})
 Object.assign(finn('lang'),{start:'08.40 eller 10.20',distanse:'22 km'})
 Object.assign(finn('junior'),{navn:'Unge',alder:'11–16 år',distanse:'4 km'})
 const html=render(n,'/')
 for(const x of ['Henting på Test &lt;arena&gt;','11 og 22 km – Hovedstart kl. 10.20','uten tidtaking kl. 08.40','Korte har én drikkestasjon.','Unge (11–16 år) 4 km'])assert(html.includes(x),x)
 assert(n.praktisk[0].svar.startsWith('[puljer]'))
 finn('lang').start='11.10'
 const svar=medFakta(n).praktisk[0].svar
 assert(svar.includes('22 km – Start kl. 11.10.'))
 assert(!svar.includes('uten tidtaking kl. 11.10'))
})
test('Egne formuleringer og lenker i gamle utkast beholdes',()=>{
 const n={praktisk:[{svar:'Min egen tekst'}],lenker:{facebook:'https://example.org/ny'},kontakt:[{url:'https://example.org/annen'}]}
 assert.deepEqual(oppgraderFakta(structuredClone(n)),n)
})

import {byttUtkast} from '../src/utgave.mjs'
test('2028 og 2029 følger dagen etter forrige løp og mandag i løpsuken',()=>{
 const kilde=structuredClone(d)
 kilde.forside.fase='etter'
 kilde.priser.unshift({alder:'Fra 18 år',fra:'2026-11-14',til:'2026-11-30',pris:200,lisens:30})
 kilde.priser.push({alder:'10–17 år',fra:'2026-11-14',til:'2027-11-13',pris:100,lisens:30})
 const a=nyUtgave(kilde,'2028-11-11')
 const b=nyUtgave(a,'2029-11-10',{paamelding:'https://example.org/felles',startliste:'https://example.org/liste'})
 assert.equal(b.arrangement.paameldingFra,'2028-11-12')
 assert.deepEqual(b.priser.map(p=>[p.fra,p.til]),[['2028-11-12','2028-11-30'],['2028-12-01','2029-11-04'],['2029-11-05','2029-11-10'],['2028-11-12','2029-11-10']])
 assert.equal(nyUtgave(a,'2029-11-11').priser[2].fra,'2029-11-05')
 assert.equal(nyUtgave(a,'2029-11-12').priser[2].fra,'2029-11-12')
 assert.equal(season(a,'2028-02-01').phase,'for')
 assert(!season(b,'2028-11-11').open)
 assert(season(b,'2028-11-12').open)
 assert.equal(season(b,'2029-11-11').phase,'etter')
 const html=render(b,'/','2028-11-12')
 assert.equal(html.split('href="https://example.org/felles"').length-1,4)
 assert(html.includes('https://example.org/liste'))
 assert.throws(()=>nyUtgave(a,'2029-02-29'))
 assert.throws(()=>nyUtgave(a,'2028-12-15'))
 assert.throws(()=>nyUtgave(a,'2029-11-11',{paamelding:'javascript:test'}))
})
test('Utkast kan byttes tilbake. Full lagring og konkurrerende faner bevarer kopiene',()=>{
 const map=new Map(),k='utkast',base=k+':grunnlag',copy=k+':utgavekopi'
 let fail=''
 const store={getItem:x=>map.get(x)??null,removeItem:x=>map.delete(x),setItem(x,v){if(x===fail)throw Error('fullt');map.set(x,v)}}
 const first={data:{sted:'Søgne'},grunnlag:null},next={data:{sted:'Neste'},grunnlag:{x:1}}
 const sent=byttUtkast(store,k,null,first,next)
 assert.deepEqual(JSON.parse(map.get(copy)),first)
 const before=new Map(map)
 assert.throws(()=>byttUtkast(store,k,'utdatert',next,first))
 for(fail of [copy,k]){
  assert.throws(()=>byttUtkast(store,k,sent,next,first))
  assert.deepEqual(map,before)
 }
 fail=''
 byttUtkast(store,k,sent,next,first)
 assert.deepEqual(JSON.parse(map.get(k)),first.data)
 assert.deepEqual(JSON.parse(map.get(copy)),next)
 assert(!map.has(base))
})
test('Juniormoro har eget nærkart, vendepunkt og renset GPS-spor',()=>{
 const r=ruter.junior,html=render(d,'/')
 assert.equal(total('junior'),3075)
 assert.equal(r.path.split(' ').length,r.meters.length)
 assert(r.meters.every((m,i)=>!i||r.meters[i-1]<m))
 assert.deepEqual(posisjon('junior',0),r.start)
 assert.deepEqual(posisjon('junior',3075),r.end)
 assert(posisjon('junior',r.turnM)[1]<568)
 assert(r.profile.every(([k,z])=>Number.isFinite(hoyde('junior',k*1000))&&z<=r.maxM))
 for(const m of [1000,r.turnM,2000])assert(html.includes('data-meter="'+m+'"'))
 assert(!html.includes('lopsplan/?loype=junior'))
 const gpx=readFileSync('public/kart/junior.gpx','utf8')
 assert.equal(gpx.match(/<trkpt /g).length,759)
 assert(!/<(time|metadata|extensions|author|email)\b/i.test(gpx))
})
test('Kilometer følger GPS-avstand, og kartbakgrunnen er på som standard',()=>{
 const html=render(d,'/nettside/')
 assert(html.includes('class="bakgrunn" aria-pressed="true"'))
 assert(html.includes('data-src="/nettside/kart/sogne.webp"'))
 assert(!html.includes('href="/nettside/kart/sogne.webp"'))
 assert(readFileSync('public/kart/sogne.webp').length>0)
 for(const id of ['kort','lang']){
  const del=html.split('class="veiviser for-'+id+'"')[1].split('class="veiviser')[0].split('class="posisjon"')[0]
  const merker=[...del.matchAll(/class="kmmerke( fin)?" data-meter="(\d+)"/g)]
  assert.equal(merker.length,Math.floor(total(id)/1000))
  assert.deepEqual(merker.filter(m=>!m[1]).map(m=>Number(m[2])/1000),id==='kort'?[2,4,6,8,10]:[5,10,15])
  for(const [i,m] of merker.entries()){
   const meter=(i+1)*1000
   assert.equal(+m[2],meter)
   assert(del.includes('class="kmstrek" d="M'+posisjon(id,meter).join(' ')+'L'))
  }
 }
})
test('Kontakt godtar e-post uten å åpne andre lenkefelt for e-post',()=>{
 const a=structuredClone(d)
 a.kontakt=[{navn:'Spør arrangøren',url:'info@morothon.no'}]
 const gruppe={name:'kontakt',list:{},fields:[{name:'url',pattern:{regex:'https:'}}]}
 assert.deepEqual(kontroller(a,[gruppe],()=>null),[])
 assert(render(a,'/').includes('href="mailto:info@morothon.no">Spør arrangøren</a>'))
 assert.equal(safeLink('info@morothon.no'),'')
 a.kontakt[0].url='info@morothon.no?bcc=test@example.org'
 assert.equal(kontroller(a,[gruppe],()=>null).length,1)
})
import {tegnProfil,esc} from '../src/visning.mjs'
import {tegnKart} from '../src/loypekart.mjs'
test('Løypeguidene deler kart og høydeprofil med forsiden og åpner på valgt distanse',()=>{
 const side=render(d,'/')
 for(const id of ['kort','lang']){
  const r=d.distanser.find(x=>x.id===id)
  const graf=tegnProfil(r,ruter[id],true)
  assert(side.includes(graf))
  assert(graf.includes('data-id="'+id+'"'))
  const kart=tegnKart(ruter,d.distanser,esc,'','/nettside/',r)
  assert(kart.includes('data-spor="'+id+'"'))
  assert(kart.includes('data-src="/nettside/kart/sogne.webp"'))
  assert(!kart.includes('data-vis='))
  assert(kart.includes('class="framdrift"'))
 }
})

test('Valg av løype er adskilt fra kartvisning og lokalt utkast',()=>{
 const utvalg=['kort','lang','junior','barn']
 const minne=new Map()
 const opprinnelig=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage')
 try{
  Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{
   getItem:k=>minne.get(k),setItem:(k,v)=>minne.set(k,v)
  }})
  assert.equal(valgtLoype(null,false,utvalg),'kort')
  assert.equal(valgtLoype('lang',false,utvalg,true),'lang')
  assert.equal(valgtLoype(null,true,utvalg),'kort')
  assert.equal(valgtLoype('kort',false,['kort','lang']),'kort')
  assert.equal(valgtLoype('ukjent',false,utvalg),'lang')
  assert.equal(valgtLoype('junior',false,utvalg,true),'junior')
  assert.equal(valgtLoype(null,false,['kort','lang']),'kort')
  delete globalThis.sessionStorage
  assert.equal(valgtLoype('lang',false,utvalg,true),'lang')
  assert.equal(valgtLoype(null,false,utvalg),'kort')
 }finally{
  if(opprinnelig)Object.defineProperty(globalThis,'sessionStorage',opprinnelig)
  else delete globalThis.sessionStorage
 }
})

test('Løypesider og forside skiller puljene og respekterer egne starttekster',()=>{
 const start='08.45 eller 10.30'
 assert.equal(startvalg({id:'kort',start}),'08.45 tidlig start · 10.30 hovedstart')
 assert.equal(startvalg({id:'lang',start:'Kl. 09.00, fellesstart'}),'Kl. 09.00, fellesstart')
 assert.equal(startvalg({id:'barn',start:'Ca. 10.15'}),'Ca. 10.15')
 const n=nyUtgave(d,'2028-11-11')
 n.distanser.find(r=>r.id==='lang').start=start
 const html=render(n,'/','2028-02-06')
 assert(html.includes('08.45 tidlig start · 10.30 hovedstart'))
 const panel=html.split('<article class="rute" id="lang"')[1].split('</article>')[0]
 assert(panel.includes('href="#lopsdagen">Se programmet'))
 for(const r of d.distanser)if(r.paamelding)assert(!html.includes('href="'+esc(r.paamelding)+'"'))
 assert(html.includes('id="lopsdagen"')&&html.includes('<details id="priser">')&&html.includes('<details id="praktisk">'))
})

import YAML from 'yaml'
import {omrader,tekster,sideFor,anker} from '../src/adminstruktur.mjs'

test('Alle redigerbare felt har én plass i admin, også når lister er tomme',()=>{
 const schema=YAML.parse(readFileSync('.pages.yml','utf8')).content.find(x=>x.name==='lop')
 const sider=omrader.flatMap(x=>x.sider)
 assert.equal(new Set(sider).size,sider.length)
 const brukt=new Set()
 for(const gruppe of schema.fields){
  for(const felt of gruppe.fields.filter(f=>!f.hidden)){
   const side=sideFor(gruppe.name,felt.name)
   assert(sider.includes(side),gruppe.name+'.'+felt.name)
   assert(tekster[side][0]&&tekster[side][1])
   if(gruppe.list)assert.equal(side,gruppe.name)
   brukt.add(side)
  }
 }
 assert.deepEqual(brukt,new Set(sider))
})

test('Felt fra samme innholdskilde kan redigeres under riktig oppgave',()=>{
 for(const [gruppe,felt] of [['arrangement','paameldingFra'],['arrangement','paameldingTil'],['lenker','paamelding'],['lenker','startliste']]){
  assert.equal(sideFor(gruppe,felt),'paamelding')
 }
 assert.equal(sideFor('distanser','paamelding'),'distanser')
 assert.equal(sideFor('forside','sporKort'),'kart')
 assert.equal(sideFor('lenker','lisens'),'priser')
 assert.equal(sideFor('lenker','kart'),'oppmote')
 assert.equal(sideFor('lenker','album'),'galleri')
})

test('Forhåndsvisning peker på riktig distanse og riktig del av utkastet',()=>{
 const a=structuredClone(d)
 a.nyheter=[{tittel:'Nyhet',tekst:'Prøve',dato:a.arrangement.dato}]
 a.oppmote={...a.oppmote,innfart:'Park & Ride'}
 a.forside.sporKort='kart/kort.gpx';a.forside.sporLang='kart/lang.gpx'
 const html=render(a,'/','2027-05-01')
 for(const id of ['kort','lang','junior','barn'])assert.equal(anker('distanser',id),id)
 assert.equal(anker('distanser'),'loyper')
 assert.equal(anker('oppmote',null,true),'parkering')
 for(const side of ['nyheter','oppmote','starttider','priser','paamelding','kart','praktisk','om','kontakt','lenker']){
  assert(html.includes('id="'+anker(side)+'"'),side)
 }
})

test('Prisoversikten viser totalen og skiller startkontingent fra lisens',()=>{
 const n=structuredClone(d)
 const vis=()=>render(n,'/','2027-01-02')
 assert(vis().includes('<b>390 kr</b><small>350 kr + 40 kr i lisens</small>'))
 assert(vis().includes('<b>550 kr</b><small>500 kr + 50 kr i lisens</small>'))
 n.priser[0].lisens=45
 assert(vis().includes('<b>395 kr</b><small>350 kr + 45 kr i lisens</small>'))
})
test('Lundeheia ligger ved den siste lokale toppen i begge høydeprofilene',()=>{
 const p=punkter.find(x=>x.navn==='Lundeheia')
 for(const id of ['kort','lang']){
  const m=p[id]
  const topp=Math.max(...ruter[id].profile.filter(([km])=>Math.abs(km*1000-m)<250).map(([,h])=>h))
  assert(Math.abs(topp-hoyde(id,m))<1)
  assert(hoyde(id,m)>hoyde(id,m+100))
 }
})
