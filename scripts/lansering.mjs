import {readFileSync,mkdirSync,writeFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {esc} from '../src/visning.mjs'
import {safeLink} from '../src/season.mjs'
import d from '../innhold/lop.json' with {type:'json'}

const live=process.env.MOROTHON_LIVE==='1'
const base=live?'https://www.morothon.no/':'https://morothon-no.github.io/nettside/'
const read=p=>readFileSync('dist/'+p,'utf8')
const save=(p,s)=>writeFileSync('dist/'+p,s)
const html=read('index.html')
const pages=['','lopsplan/']
for(const path of pages){
 const page=read(path+'index.html')
 assert(page.includes('<link rel="canonical" href="'+base+path+'"'))
 assert.equal(page.includes('name="robots" content="noindex'),!live)
 const image=page.match(/property="og:image" content="([^"]+)"/)[1]
 assert(image.startsWith(base)&&existsSync('dist/'+decodeURI(image.slice(base.length))))
}
for(const p of ['404.html','admin/index.html'])assert(read(p).includes('content="noindex'))
assert.equal(JSON.parse(html.match(/type="application\/ld\+json">([^<]+)/)[1]).startDate,d.arrangement.dato)
assert(read('morothon.ics').replaceAll('\r\n ','').includes('URL:'+base+'#lopsdagen'))
if(live){
 save('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n')
 save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>'<url><loc>'+base+p+'</loc></url>').join('')+'</urlset>')
}
const has=id=>html.includes('id="'+id+'"')
const redirects={
 'om-oss':'#om','om-morothon':'#om','sørlands3ppelen':'#historikk','a2-mila':'#historikk',
 'sørlands3ppelen/sørlands3ppelen-2014':'#historikk',
 'påmelding':'#loyper',pamelding:'#loyper',paamelding:'#loyper',
 'morothon-2025/kartfiler':has('loypekart')?'#loypekart':'#loyper',
 rekorder:safeLink(d.lenker.rekorder)||'#historikk',
 stafett:has('stafett')?'#stafett':'#praktisk',
 'news/velkommen-til-vår-nye-nettside!':'','news/spørsmål-og-forslag':'#kontakt'
}
for(const [path,target] of Object.entries(redirects)){
 if(target.startsWith('#'))assert(has(target.slice(1)),target)
 const to=esc(new URL(target,base).href)
 mkdirSync('dist/'+path,{recursive:true})
 save(path+'/index.html',`<!doctype html><html lang="nb"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=${to}"><link rel="canonical" href="${to}"><title>Søgne Morothon</title><p><a href="${to}">Gå videre til Søgne Morothon</a></p></html>`)
}

// Kontroller interne adresser også når domenet byttes fra en undermappe til roten.
for(const file of ['index.html','404.html','lopsplan/index.html','admin/index.html']){
 const page=read(file)
 for(const [,link] of page.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)){
  const u=new URL(link,base)
  assert(u.href.startsWith(base),link)
  const rel=decodeURI(u.pathname.slice(new URL(base).pathname.length))
  const dest=rel+(u.pathname.endsWith('/')?'index.html':'')
  assert(existsSync('dist/'+dest),link)
  if(u.hash&&dest.endsWith('.html'))assert(read(dest).includes('id="'+u.hash.slice(1)+'"'),link)
 }
}
