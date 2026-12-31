import {github} from './publisering.mjs'

export const origin='https://www.morothon.no'
export const authKey='morothon:okt'
const logoutKey='morothon:utlogget'
const api=github()
export function husket(){
 try{return JSON.parse(sessionStorage.getItem(authKey))}catch{return null}
}

// Et tidspunkt eller en bruker i nettleseren gir aldri tilgang alene.
// Worker sjekker den forseglede økten og GitHub-skrivetilgang ved hver lesing.
export async function kontrollerOkt(session,client=api){
 if(!session?.ticket||!Number.isFinite(session.until)||session.until<=Date.now())
   throw Object.assign(Error('Økten er utløpt. Logg inn på nytt.'),{status:401})
 const current=await client.les('main',session.ticket)
 if(session.until<=Date.now())throw Object.assign(Error('Økten er utløpt.'),{status:401})
 return current
}

export function lukk(){
 try{sessionStorage.removeItem(authKey)}catch{}
 document.body.replaceChildren()
 const dest=import.meta.env.BASE_URL
 location.replace(dest+(location.pathname===dest+'admin/omtale/'?'admin/omtale/':'admin/'))
}
export async function loggUt(session){
 try{sessionStorage.removeItem(authKey);localStorage.setItem(logoutKey,String(Date.now()))}catch{}
 document.body.replaceChildren()
 document.body.textContent='Logger ut …'
 try{await api.api('logout',{ticket:session.ticket})}
 catch{try{sessionStorage.setItem('morothon:utloggingsvarsel','1')}catch{}}
 lukk()
}

export function passPa(session){
 let last=Date.now()
 const guard=()=>{
   if(Date.now()>=session.until||husket()?.ticket!==session.ticket){lukk();return}
   if(document.visibilityState==='visible'&&Date.now()-last>=300000){
     last=Date.now()
     kontrollerOkt(session).catch(lukk)
   }
 }
 setTimeout(lukk,Math.max(0,session.until-Date.now()))
 setInterval(guard,60000)
 document.addEventListener('visibilitychange',guard)
 window.addEventListener('storage',e=>{if(e.key===logoutKey||e.key===null)lukk()})
 window.addEventListener('pagehide',()=>{document.body.replaceChildren()})
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
}

export async function sjekkUtkast(){
 if(location.origin!==origin)return false
 const session=husket()
 if(!session)return false
 try{
   await kontrollerOkt(session)
   if(husket()?.ticket!==session.ticket)return false
   passPa(session)
   return true
 }catch{return false}
}
