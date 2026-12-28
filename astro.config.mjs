import {defineConfig} from 'astro/config'
// GitHub Pages skal fortsette å bygge testsiden til domenebyttet er godkjent.
const live=process.env.MOROTHON_LIVE==='1'
export default defineConfig({
  site:live?'https://www.morothon.no':'https://morothon-no.github.io',
  base:live||process.env.NODE_ENV==='development'?'/':'/nettside/',
  trailingSlash:'always',
  devToolbar:{enabled:false},
  server:{allowedHosts:true}
})
