import {defineConfig} from 'astro/config'
export default defineConfig({
  site: 'https://morothon-no.github.io',
  base: process.env.NODE_ENV === 'development' ? '/' : '/nettside/',
  trailingSlash: 'always',
  devToolbar: {enabled:false},
  server: {allowedHosts:true}
})
