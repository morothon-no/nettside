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
