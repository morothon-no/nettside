// Bytt bare uendrede standardtekster i utkast fra før automatisk utfylling.
const gamle=new Map([
 [
  "Du kan vanligvis hente startnummeret kvelden før løpet kl. 17.00–19.00. På løpsdagen kan du hente det på Søgne stadion fra kl. 08.30.",
  "Du kan vanligvis hente startnummeret kvelden før løpet kl. 17.00–19.00. På løpsdagen kan du hente det på [sted] fra kl. 08.30."
 ],
 [
  "Det første Morothon gikk i 1992. I de tidlige årene tok løperne buss inn i skogen. Derfra måtte de finne veien hjem på egen hånd. Det var ingen løypemerking, og noen brukte ukene før start til å prøve ut snarveier.\n\nI dag er løypene merket, og vi starter og avslutter på Søgne stadion. Noen løper for å sette rekord. Andre vil slå naboen eller bare komme seg gjennom myra. Søgne Friidrett og Søgne Skiklubb arrangerer løpet sammen.",
  "Det første Morothon-løpet ble arrangert i 1992. I de tidlige årene tok løperne buss inn i skogen. Derfra måtte de finne veien hjem på egen hånd. Det var ingen løypemerking, og noen brukte ukene før start til å prøve ut snarveier.\n\nI dag er løypene merket, og vi starter og avslutter på [sted]. Noen løper for å sette rekord. Andre vil slå naboen eller bare komme seg gjennom myra. Søgne Friidrett og Søgne Skiklubb arrangerer løpet sammen."
 ],
 [
  "Alle løpene starter og slutter på Søgne stadion.",
  "Alle løpene starter og slutter på [sted]."
 ],
 [
  "På 10 og 20 km går hovedstarten kl. 10.00. Tror du at du vil bruke mer enn 3–3,5 timer, anbefaler vi å starte kl. 09.00.",
  "[puljer]\nHvis du regner med å bruke over tre timer, anbefaler vi tidlig start der det er mulig."
 ],
 [
  "Ja. Velg puljen uten tidtaking kl. 09.00 på 10 eller 20 km. Da publiserer vi ikke resultatet ditt.",
  "[tidtaking]\nNår du løper uten tidtaking, publiserer vi ikke resultatet ditt."
 ],
 [
  "Ja, vi merker løypene. Du kan også laste ned GPX-sporene for Kortmoro og Langmoro.",
  "Ja, vi merker løypene. Du kan også laste ned GPX-sporene for [kort] og [lang]."
 ],
 [
  "Du passerer tre drikkestasjoner på Langmoro og to på Kortmoro. Lever avfallet ditt der. Det er ikke tillatt å kaste søppel langs løypa.",
  "[drikke] Lever avfallet ditt på drikkestasjonene. Det er ikke tillatt å kaste søppel langs løypa."
 ],
 [
  "Barneløpet har påmelding på stadion på løpsdagen. For Juniormoro melder du på deltakere mellom 10 og 17 år hos EQ Timing. Velg «3 km – Ungdom».",
  "Barneløpet har påmelding på stadion på løpsdagen. Meld på deltakere i [junior] hos EQ Timing. Velg «[juniordistanse] – Ungdom»."
 ],
 [
  "En tur inn i Hellersdalen og tilbake til stadion. Hos EQ Timing finner du løpet under «3 km – Ungdom».",
  "En tur fra stadion i retning Hellersdalen og tilbake til stadion. Hos EQ Timing finner du løpet under «[juniordistanse] – Ungdom»."
 ]
])
export function oppgraderFakta(d){
 if(!d)return d
 function flytt(rad,k){
  if(rad&&gamle.has(rad[k]))rad[k]=gamle.get(rad[k])
 }
 flytt(d.oppmote,'startnummer')
 flytt(d.om,'tekst')
 for(const r of d.praktisk||[])flytt(r,'svar')
 for(const r of d.distanser||[])flytt(r,'beskrivelse')
 if(d.lenker?.facebook&&d.kontakt?.some(k=>k.url===d.lenker.facebook))delete d.lenker.facebook
 return d
}
