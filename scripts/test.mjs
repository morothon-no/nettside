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
test('Begge løyper deler ett kart og kan velges hver for seg',()=>{
 const a=structuredClone(d)
 a.forside.sporKort='kart/kort.gpx';a.forside.sporLang='kart/lang.gpx'
 const html=render(a,'/nettside/')
 assert.equal(html.match(/id="loypekart"/g)?.length,1)
 assert(html.includes('data-vis="begge" aria-pressed="true"'))
 for(const id of ['kort','lang']){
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
 assert.deepEqual(punkter.filter(p=>p.type==='fjell').map(p=>p.navn),['Lindåsen','Torjusheia','Lundeheia'])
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

test('Kortmoro følger Langmoro fra stadion frem til felles kartpunkt',()=>{
 const {kort,lang}=ruter
 const k=kort.meters.indexOf(755),l=lang.meters.indexOf(805)
 assert(k>0 && l>0)
 const start=(r,i)=>r.path.slice(1).split(' ').slice(0,i+1)
 assert.deepEqual(kort.start,lang.start)
 assert.deepEqual(start(kort,k),start(lang,l))
 assert.deepEqual(posisjon('kort',755),[360.3,614.1])
 for(let m=0;m<=755;m+=5){
  const [x,y]=posisjon('kort',m)
  const [u,v]=posisjon('lang',m*805/755)
  assert(Math.hypot(x-u,y-v)*ruter.metersPerUnit<1,'Mer enn én meters avvik ved '+m+' m')
 }
 assert.deepEqual(posisjon('kort',852),[357.6,604.2])
 assert.equal(total('kort'),10800)
})

test('Typografi for Søgne er avgrenset til ordmerket og bevarer hele navnet',()=>{
 const a=structuredClone(d)
 a.arrangement.navn='Søgne Morothon'
 const html=render(a,'/')
 assert.equal(html.match(/class="sogne-o"/g)?.length,3)
 const tittel=html.match(/<h1 aria-label="Søgne Morothon">(.*?)<\/h1>/)?.[1]
 assert.equal(tittel?.replace(/<[^>]+>/g,''),'Søgne Morothon')
 assert(html.includes('Søgne stadion'))
 a.arrangement.navn='Øvre "Sør" <Løp>'
 const annet=render(a,'/')
 assert.equal(annet.match(/class="sogne-o"/g)?.length,2)
 assert(annet.includes('<h1 aria-label="Øvre &quot;Sør&quot; &lt;Løp&gt;">'))
})
