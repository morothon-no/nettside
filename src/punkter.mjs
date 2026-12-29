// Meter langs hvert løypespor. XY er prosent fra øvre venstre hjørne på hvert enkelt WebP-kart.
// Drikkestasjonene er anslått fra stafettkartene. Toppene er høydepunkter langs stien.
import ruter from '../innhold/ruter.json' with {type:'json'}
export const punkter=[
 {navn:'Gloppa',type:'vann',lang:4335,kort:4359,xy:{lang:[81.69,58.27],kort:[76.42,57.30]},tekst:[345,306,'middle']},
 {navn:'Lindåsen',type:'fjell',lang:7088,xy:{lang:[56.04,28.39]},tekst:[236,184,'start']},
 {navn:'Nepstadmyra',type:'vann',lang:11335,xy:{lang:[30.64,17.57]},tekst:[218,113,'start']},
 {navn:'Torjusheia',type:'fjell',lang:14529,xy:{lang:[46.59,48.14]},tekst:[95,342,'end']},
 {navn:'Før Lundeheia',type:'vann',lang:16639,kort:7270,xy:{lang:[58.48,71.65],kort:[52.03,71.24]},tekst:[158,521,'end']},
 {navn:'Lundeheia',type:'fjell',lang:17623,kort:8291,xy:{lang:[66.10,82.89],kort:[59.76,82.80]},tekst:[178,589,'end']}
]
const spor={}
export const profilTak=id=>id==='junior'?42:250
for(const id of ['kort','lang','junior']){
 const r=ruter[id]
 // Avstand til hvert knekkpunkt før forenkling bevarer riktig tempo gjennom svingene.
 spor[id]=r.path.slice(1).split(' ').map((v,i)=>[r.meters[i],...v.split(',').map(Number)])
}
function les(liste,d){
 let a=0,b=liste.length-1
 while(b-a>1){
  const k=(a+b)>>1
  if(liste[k][0]<d)a=k
  else b=k
 }
 const andel=Math.max(0,Math.min(1,(d-liste[a][0])/(liste[b][0]-liste[a][0])))
 return liste[a].slice(1).map((v,i)=>v+(liste[b][i+1]-v)*andel)
}
export const posisjon=(id,m)=>les(spor[id],m)
export const hoyde=(id,m)=>les(ruter[id].profile,m/1000)[0]
export const total=id=>ruter[id].meters.at(-1)
export const km=m=>(m/1000).toFixed(1).replace('.',',')+' km'
export const type=p=>p.type==='vann'?'Drikkestasjon':'Løypetopp'
export const beskriv=(p,id)=>type(p)+' · '+p.navn+' · ca. '+km(p[id])
export const iLoype=id=>punkter.filter(p=>p[id]!=null)
export const symbol=t=>t==='vann'
 ?'<path d="M0 -11 C-2 -8 -8 -1 -8 3 A8 8 0 1 0 8 3 C8 -1 2 -8 0 -11Z" fill="currentColor"/><path d="M-4 3q0 3 3 4" stroke="#fff" fill="none" stroke-width="2" stroke-linecap="round"/>'
 :'<path d="M-13 8 -4 -10 2 -1 6 -6 14 8Z" fill="currentColor"/><path d="M-7 -1 -4 -3 -1 -1 -4 -6Z" fill="white"/>'
export function knapp(p,id,x,y){
 const navn=beskriv(p,id)
 return `<button class="merke ${p.type}" type="button" data-punkt="${punkter.indexOf(p)}" aria-label="${navn}" title="${navn}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%"><svg viewBox="-15 -15 30 30" aria-hidden="true">${symbol(p.type)}</svg></button>`
}
export function profilpunkter(id){
 return iLoype(id).map(p=>knapp(p,id,p[id]/total(id)*100,(167-hoyde(id,p[id])/250*154)/170*100)).join('')
}
export function kartpunkter(){
 return punkter.map((p,i)=>{
  const [x,y]=posisjon('lang',p.lang),[tx,ty,anker]=p.tekst
  const ytterkant=tx+(anker==='middle'?0:anker==='end'?-1:1)*p.navn.length*13
  const hint=[type(p),p.navn,...['kort','lang'].filter(id=>p[id]).map(id=>(id==='kort'?'Kortmoro':'Langmoro')+' ca. '+km(p[id]))].join(' · ')
  return `<g class="pin ${p.type}${p.kort?'':' kunlang'}" role="button" tabindex="0" data-punkt="${i}" aria-label="${hint}">
   <title>${hint}</title>
   <rect x="${Math.min(x,ytterkant)-16}" y="${Math.min(y,ty)-20}" width="${Math.abs(ytterkant-x)+32}" height="${Math.abs(ty-y)+34}" fill="transparent"/>
   <path d="M${x} ${y} L${tx} ${ty-6}" stroke="#d7f3ee" stroke-width="2" fill="none"/>
   <text x="${tx}" y="${ty}" text-anchor="${anker}">${p.navn}</text>
   <g transform="translate(${x} ${y})">
    <circle r="31" fill="transparent"/><circle class="felt" r="19" fill="white" stroke="#04252a" stroke-width="3"/>
    <g transform="scale(1.15)">${symbol(p.type)}</g>
   </g></g>`
 }).join('')
}
