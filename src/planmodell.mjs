// Profilen har avstand i meter, høyde i meter over havet og samlet stigning frem til punktet.
export function verdi(profil,m,felt){
 const x=Math.max(0,Math.min(m,profil.at(-1)[0]))
 let a=0,b=profil.length-1
 while(b-a>1){
  const i=(a+b)>>1
  if(profil[i][0]<=x)a=i
  else b=i
 }
 const fra=profil[a],til=profil[b]
 return fra[felt]+(til[felt]-fra[felt])*(x-fra[0])/(til[0]-fra[0])
}
export function passering(profil,m,minutter){
 const [lengde,,stigning]=profil.at(-1)
 const arbeid=Math.max(0,Math.min(m,lengde))+10*verdi(profil,m,2)
 return Math.round(minutter*arbeid/(lengde+10*stigning))
}
const to=x=>String(x).padStart(2,'0')
export const varighet=t=>Math.floor(t/60)+':'+to(t%60)
export const klokke=t=>to(Math.floor(t/60)%24)+'.'+to(t%60)
