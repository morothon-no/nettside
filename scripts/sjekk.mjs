import {existsSync,readFileSync} from 'node:fs'
import {parse} from 'yaml'
import {safeMedia,safeLink,kontaktlenke} from '../src/season.mjs'
import assert from 'node:assert/strict'
const config=parse(readFileSync('.pages.yml','utf8'))
const d=JSON.parse(readFileSync('innhold/lop.json','utf8'))
function check(fields,data){
  for(const f of fields){
    const val=data[f.name]
    if(f.required)assert(val!==undefined&&val!==null&&val!==''&&!((Array.isArray(val)&&!val.length)),f.label+' mangler')
    if(val==null||val==='')continue
    for(const x of f.list ? val : [val]){
      if(f.type==='object')check(f.fields,x)
      if(f.type==='date')assert.equal(new Date(x+'T00:00:00Z').toISOString().slice(0,10),x,f.label)
      if(f.type==='number')assert(Number.isFinite(x)&&x>=0,f.label)
      if(f.type==='string'&&f.pattern)assert(new RegExp(f.pattern.regex||f.pattern).test(x),f.label)
      if(f.type==='select')assert(f.options.values.some(o=>o.value===x),f.label)
      if(['image','file'].includes(f.type))assert(safeMedia(x)&&existsSync('public/'+safeMedia(x)),f.label+' finnes ikke: '+x)
    }
  }
}
check(config.content[0].fields,d)
assert.deepEqual(d.distanser.map(l=>l.id).sort(),['barn','junior','kort','lang'])
assert(d.arrangement.paameldingFra<=d.arrangement.paameldingTil&&d.arrangement.paameldingTil<=d.arrangement.dato,'Sjekk påmeldingsperioden')
for(const k of d.kontakt)assert(kontaktlenke(k.url),'Ugyldig kontaktlenke')
for(const a of [...Object.values(d.lenker),...d.distanser.map(l=>l.paamelding),...[...(d.sponsorer||[]),...(d.nyheter||[])].map(l=>l.url)])if(a)assert(safeLink(a),'Ugyldig lenke '+a)
for(const p of d.priser){
  assert(p.fra<=p.til&&p.til<=d.arrangement.dato&&p.til>=d.arrangement.paameldingFra,'Kontroller datoer for '+p.navn)
  assert(!d.priser.some(q=>q!==p && p.alder===q.alder && q.fra<=p.til && q.til>=p.fra),'Prisperioder overlapper: '+p.navn)
}
for(const s of [d.forside.sporKort,d.forside.sporLang,'kart/junior.gpx']){
 const gpx=readFileSync('public/'+safeMedia(s),'utf8')
 assert(gpx.includes('<trkpt ')&&!/<(?:\w+:)?(?:hr|cad|heartrate|email|author|time|extensions)\b/i.test(gpx),'Velg en renset GPX-fil uten treningsdata')
}
console.log('Innhold, prisdatoer, mediefiler og GPX er kontrollert.')

