import {dato,safeMedia} from './season.mjs'
export function omtale(d){
 const a=d.arrangement
 const r=id=>d.distanser.find(x=>x.id===id)
 const navn=a.navn+' '+a.dato.slice(0,4)
 const dag=dato(a.dato)
 const dist=r('kort').distanse+' og '+r('lang').distanse

 const kort=dag+' · '+a.sted+'. Løp '+dist+' i Søgneskogene på Sørlandet. Junior- og barneløp, løypekart og personlig løpsplan.'
 const fakta=d.distanser.map(x=>x.navn+' · '+x.distanse+(x.alder?' · '+x.alder:'')+' · '+x.start).join('\n')
 const tekst=a.navn+' er et terrengløp på Sørlandet med start og mål på '+a.sted+' i Kristiansand. '+dato(a.dato,{dateStyle:'full'})+' går løpet for '+a.utgave+'. gang. Velg '+r('kort').navn+' ('+r('kort').distanse+') eller '+r('lang').navn+' ('+r('lang').distanse+'). Begge tar deg ut på stiene i Søgneskogene. Vi har også '+r('junior').navn+' og barneløp. På morothon.no kan du sammenligne løypene og lage din egen løpsplan.'
 return {navn,dag,dist,kort,fakta,tekst}
}
export function guider(d){
 const {navn,dag}=omtale(d)
 const fotos=(d.galleri||[]).filter(x=>safeMedia(x.bilde).startsWith('bilder/'))
 const lop=(id,i)=>{
  const r=d.distanser.find(x=>x.id===id)
  return {id,slug:id==='kort'?'kortmoro':'langmoro',navn:r.navn,tittel:r.navn+' – '+r.distanse+' terrengløp i Kristiansand | '+navn,
   ingress:r.beskrivelse,beskrivelse:r.distanse+' fra '+d.arrangement.sted+' '+dag+'. Se løypekart og starttider for '+r.navn+'. Finn ut hva som venter på stien.',foto:fotos[i],r}
 }
 const art=(slug,overskrift,ingress,i)=>({slug,navn:overskrift,tittel:overskrift+' | '+d.arrangement.navn,ingress,beskrivelse:ingress,foto:fotos[i]})
 return [lop('kort',0),lop('lang',2),
 art('mitt-forste-terrenglop','Mitt første terrengløp','Hvilken løype passer meg, hva skal jeg ha på føttene og hvor fort bør jeg starte? Slik forbereder du deg til ditt første Morothon.',1),
 art('sogneskogene','Opplev Søgneskogene','Fra Tangvall til myr, svaberg og skogssti. Bli kjent med terrenget i Søgne, vest i Kristiansand, før du velger løype.',2),
 art('historien','Morothons historie','Den første starten gikk i 1992. Bli med tilbake til tiden før løypene ble merket, finn gamle resultater og se hvem som har løyperekordene.',1),
 art('sporsmal','Ofte stilte spørsmål','Finn svar om startnummer, tidtaking, garderober og parkering på Tangvall før Søgne Morothon.',0)]
}
