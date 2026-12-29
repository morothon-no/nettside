import {program as lopsprogram} from './program.mjs'
// Legg løpet inn som en heldag. Løperen velger selv startpulje.
const ren=s=>String(s??'').replaceAll('\\','\\\\').replace(/[,;]/g,x=>'\\'+x).replace(/\r\n?|\n/g,'\\n')
function brett(linje){
 let n=0,res=''
 for(const tegn of linje){
  const bytes=new TextEncoder().encode(tegn).length
  if(n+bytes>75){res+='\r\n ';n=1}
  res+=tegn;n+=bytes
 }
 return res
}
export function kalender(d,url,now=new Date()){
 const {navn,sted,dato,utgave}=d.arrangement
 const dag=new Date(dato+'T00:00:00Z')
 dag.setUTCDate(dag.getUTCDate()+1)
 const program=lopsprogram(d).map(x=>x.tid+' – '+x.tekst).join('\n')
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sogne Morothon//Lopsdag//NB','CALSCALE:GREGORIAN','BEGIN:VEVENT',
  'UID:morothon-'+Number(utgave)+'@morothon.no','DTSTAMP:'+now.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',
  'DTSTART;VALUE=DATE:'+dato.replaceAll('-',''),'DTEND;VALUE=DATE:'+dag.toISOString().slice(0,10).replaceAll('-',''),
  'SUMMARY:'+ren(navn+' '+dato.slice(0,4)),'LOCATION:'+ren(sted+', Søgne'),
  'DESCRIPTION:'+ren(program+'\n\nSe oppdatert program på '+url),'URL:'+url,
  'END:VEVENT','END:VCALENDAR',''].map(brett).join('\r\n')
}
