// Redigeringsmenyen er uavhengig av feltnavnene i eksisterende utkast og Pages CMS.
export const omrader=[
 {navn:'Årets løp',ikon:'M4 5h16v16H4z M4 10h16M8 3v4m8-4v4M8 14h2m4 0h2M8 17h2',sider:['arrangement','paamelding','priser']},
 {navn:'Løyper',ikon:'M3 19l6-14 5 9 3-5 5 10zM7 10l2 2 2-2',sider:['distanser','kart']},
 {navn:'Løpsdagen',ikon:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',sider:['starttider','oppmote','praktisk']},
 {navn:'Forside og bilder',ikon:'M3 4h18v16H3zM3 17l5-5 4 4 4-6 5 6M11 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0',sider:['forside','nyheter','galleri']},
 {navn:'Om og kontakt',ikon:'M3 4h18v13H9l-6 4zM8 9h8M8 13h5',sider:['om','sponsorer','kontakt','lenker']}
]
export const tekster={
 arrangement:['Dato og sted','Endringene gjelder hele nettsiden. Bruk «Ny utgave» for å klargjøre neste år.'],
 paamelding:['Påmelding','Velg påmeldingsperiode og legg inn årets lenker fra EQ Timing.'],
 priser:['Priser','Åpne en prisperiode for å endre datoer, startkontingent og lisens.'],
 distanser:['Distanser','Endre starttiden her. Programmet, kalenderen og løpsplanen følger med.'],
 kart:['Kart og GPX','Kartfiler og GPS-spor for løypene. Kontroller kartet etter et filbytte.'],
 starttider:['Program','Starttidene hentes fra Distanser. Legg til andre aktiviteter, for eksempel premieutdeling.','programpost'],
 oppmote:['Før start','Her redigerer du startnummer, garderober og parkering.'],
 praktisk:['Spørsmål og svar','Felt i klammer fylles ut automatisk. Du ser det ferdige svaret under teksten.','spørsmål'],
 forside:['Forside','Oppdater hovedbildet, slagordet og eventuelle beskjeder til deltakerne.'],
 nyheter:['Nyheter','Nyhetene vises under «Aktuelt» på forsiden.','nyhet'],
 galleri:['Bilder','Velg løpsbilder og rekkefølgen de vises i.','bilde'],
 om:['Om løpet','Skriv historien om Morothon. Første avsnitt brukes også på forsiden.'],
 sponsorer:['Sponsorer','Legg inn navn, logo og lenke til hver samarbeidspartner.','sponsor'],
 kontakt:['Kontakt','Kontaktlenker og sosiale medier vises nederst på nettsiden.','kontaktlenke'],
 lenker:['Lenker','Resultater, historikk og arrangørklubber. Lenker til EQ Timing ligger under Påmelding.']
}
const plassering={
 arrangement:{paameldingFra:'paamelding',paameldingTil:'paamelding'},
 lenker:{paamelding:'paamelding',startliste:'paamelding',lisens:'priser',kart:'oppmote',album:'galleri'},
 forside:{karttekst:'kart',kartKort:'kart',kartLang:'kart',kartJunior:'kart',sporKort:'kart',sporLang:'kart'}
}
export const sideFor=(gruppe,felt)=>plassering[gruppe]?.[felt]||gruppe
export function anker(side,distanse,parkering){
 if(side==='distanser')return distanse||'loyper'
 if(side==='oppmote'&&parkering)return 'parkering'
 return {paamelding:'loyper',priser:'priser',kart:'loypekart',starttider:'lopsdagen',
  oppmote:'lopsdagen',praktisk:'praktisk',galleri:'bilder',om:'om',
  sponsorer:'samarbeidspartnere',kontakt:'kontakt',lenker:'historikk',nyheter:'aktuelt'}[side]||''
}
