import {starter} from './planvalg.mjs'
import {klokke, avstander} from './program.mjs'

const antall=['ingen','én','to','tre','fire','fem','seks','sju','åtte','ni','ti','elleve','tolv']
export const vannTekst=(n,medOrd=false)=>(medOrd?antall[Number(n)]??n:n)+' '+(Number(n)===1?'drikkestasjon':'drikkestasjoner')

function puljer(lop,uten){
 const grupper=new Map()
 for(const r of lop){
  const tider=starter(r.start)
  const tid=tider.map(klokke)
  const tekst=tid.length<2
    ? (uten?'Se hvilke valg som tilbys hos EQ Timing.':'Start kl. '+(tid[0]||r.start)+'.')
    : (uten?'Velg puljen uten tidtaking kl. '+tid[0]+'.':'Hovedstart kl. '+tid.at(-1)+'. Tidlig start kl. '+tid[0]+'.')
  if(!grupper.has(tekst))grupper.set(tekst,[])
  grupper.get(tekst).push(r)
 }
 return [...grupper].map(([s,rs])=>avstander(rs)+' – '+s).join('\n')
}

export function fakta(d){
 const finn=id=>d.distanser.find(r=>r.id===id)
 const kort=finn('kort'),lang=finn('lang'),junior=finn('junior')
 const lop=[kort,lang]
 const vann=lop.filter(r=>r.drikkestasjoner!==''&&r.drikkestasjoner!=null)
 return {
  sted:d.arrangement.sted,
  puljer:puljer(lop,false),
  tidtaking:puljer(lop,true),
  drikke:vann.map(r=>r.navn+' har '+vannTekst(r.drikkestasjoner,true)+'.').join(' '),
  kort:kort.navn,lang:lang.navn,
  junior:junior.navn+(junior.alder?' ('+junior.alder+')':''),
  juniordistanse:junior.distanse
 }
}
export function fyll(tekst,verdier){
 return tekst?.replace(/\[([a-z]+)\]/g,(m,k)=>Object.hasOwn(verdier,k)?verdier[k]:m)
}
export function medFakta(d){
 const v=fakta(d)
 const inn=s=>fyll(s,v)
 return {...d,oppmote:{...d.oppmote,startnummer:inn(d.oppmote?.startnummer)},
  om:{...d.om,tekst:inn(d.om.tekst)},
  praktisk:(d.praktisk||[]).map(x=>({...x,svar:inn(x.svar)})),
  distanser:d.distanser.map(r=>({...r,beskrivelse:inn(r.beskrivelse)}))}
}
