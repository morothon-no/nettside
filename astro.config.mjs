import {readdirSync,readFileSync} from 'node:fs'
import YAML from 'yaml'
import {defineConfig} from 'astro/config'
// GitHub Pages skal fortsette å bygge testsiden til domenebyttet er godkjent.
const live=process.env.MOROTHON_LIVE==='1'
export default defineConfig({
  site:live?'https://www.morothon.no':'https://morothon-no.github.io',
  base:live||process.env.NODE_ENV==='development'?'/':'/nettside/',
  trailingSlash:'always',
  vite:{define:{
    __MOROTHON_FIELDS__:JSON.stringify(YAML.parse(readFileSync('.pages.yml','utf8')).content.find(x=>x.name==='lop').fields),
    __MOROTHON_MEDIA__:JSON.stringify(['bilder','kart'].flatMap(dir=>readdirSync('public/'+dir,{recursive:true}).map(file=>dir+'/'+String(file).replaceAll('\\','/'))))
  }},
  devToolbar:{enabled:false},
  server:{allowedHosts:true}
})
