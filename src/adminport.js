import {github,startLogin,sjekkSvar} from './publisering.mjs'
import {origin,authKey,husket,kontrollerOkt,passPa,loggUt,lukk} from './tilgang.mjs'

const api=github(),pendingKey='morothon:innlogging'
const base=import.meta.env.BASE_URL
const omtale=document.body.dataset.side==='omtale'
const button=document.getElementById('inn')
const status=document.getElementById('melding')
const params=new URLSearchParams(location.search)
const callback=params.has('code')||params.has('error')
if(callback)history.replaceState(null,'',location.pathname)
const secure=window.top===window.self&&location.origin===origin

function message(text,wait=false){
 status.textContent=text
 button.disabled=wait
}

button.onclick=async()=>{
 if(!secure)return
 message('Kobler til GitHub …',true)
 try{
  const {id}=await api.api('config')
  const {url,request}=await startLogin(id,omtale?'omtale':'edit')
  sessionStorage.setItem(pendingKey,JSON.stringify(request))
  location.assign(url)
 }catch(err){message(err.message)}
}
async function start(){
 if(!secure){message('Åpne www.morothon.no/admin/ i en egen fane for å logge inn.',true);return}
 try{
   if(sessionStorage.getItem('morothon:utloggingsvarsel')){
     sessionStorage.removeItem('morothon:utloggingsvarsel')
     message('Logget ut lokalt. GitHub kunne ikke bekrefte avslutning av økten.');return
   }
   let session=husket(),action
   if(callback){
     message('Kontrollerer GitHub-tilgangen …',true)
     const request=JSON.parse(sessionStorage.getItem(pendingKey))
     sessionStorage.removeItem(pendingKey)
     const body=sjekkSvar(params,request)
     session=await api.api('login',body)
     action=request.action
     sessionStorage.setItem(authKey,JSON.stringify(session))
   }
   if(!session){button.disabled=false;return}
   message('Sjekker tilgang …',true)
   const current=await kontrollerOkt(session,api)
   if(husket()?.ticket!==session.ticket)return lukk()
   if(action==='omtale'){location.replace(base+'admin/omtale/');return}
   const side=omtale?await import('./adminomtale.js'):await import('./admin.js')
   if(session.until<=Date.now()||husket()?.ticket!==session.ticket)return lukk()
   passPa(session)
   side.vis({current,session,api,base,logout:()=>loggUt(session),lukk})
 }catch(err){
   if(err.status===401||err.status===403)try{sessionStorage.removeItem(authKey)}catch{}
   if(!button.isConnected){document.body.replaceChildren(document.createTextNode('Kunne ikke åpne admin. Last siden på nytt.'));return}
   message(err.status===403?'GitHub-kontoen har ikke redigeringstilgang til Morothon.':err.message)
 }
}
start()
