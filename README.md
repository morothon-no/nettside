# Søgne Morothon

[Åpne nettsiden](https://www.morothon.no/) · [Rediger og publiser](https://www.morothon.no/admin/) · [Rediger i Pages CMS](https://app.pagescms.org/github/morothon-no/nettside/main/file/lop)

Dette prosjektet publiserer løpssiden på www.morothon.no. Påmeldingen hos EQ Timing er reell. Historikk og e-post driftes separat.

## Redigering

- Velg «Logg inn med GitHub» på https://www.morothon.no/admin/. Du må ha skrivetilgang til nettside. Økten varer i inntil tre timer i samme fane. Logg ut etter bruk. Lokale utkast blir liggende.
- Prøv en endring på egen enhet. Den lagres i denne nettleseren. Bruk «Forhåndsvis» for å kontrollere siden på mobil og PC. «Verktøy» samler besøksstatistikk, bilder, kopiering av utkast og angre. «Forkast utkast» henter den innlastede versjonen på nytt.
- Velg «Publiser». Kontroller før- og etterverdier. For eldre utkast må du velge hvilke endringer som skal bli med. Hele listen må velges samlet når rekkefølgen eller antall rader er endret.
- En bekreftelse oppdaterer innhold/lop.json på main med versjonskontroll. Vent på bekreftelse fra nettsiden. Ved feil kan du følge publiseringen i Actions. En avvist endring kan kontrolleres på nytt uten å forkaste utkastet.
- «Angre siste publisering» viser forrige versjon av innhold/lop.json og lagrer den som en ny endring etter bekreftelse. Dette gjelder også endringer fra Pages CMS og siste lagring som eventuelt feilet under bygging. Bilder, kode og andre filer endres ikke.
- Nye filer lastes opp i Pages CMS før de velges i admin. «Ta med utkast» gir en lokal kopi. Ikke publiser hemmeligheter eller originalspor med treningsdata. GitHub-historikken er offentlig.

### Finn riktig felt

| Meny | Her redigerer du |
| --- | --- |
| Årets løp | Dato, sted, utgave, påmeldingsperiode, EQ Timing, startliste og priser |
| Løyper | Distanser, starttider, direkte påmeldingslenker, kart og GPX |
| Løpsdagen | Andre programposter, startnummer, garderober, parkering, spørsmål og svar |
| Forside og bilder | Hovedbilde, slagord, beskjeder, visning før og etter løpet, nyheter og album |
| Om og kontakt | Historien, sponsorer, kontakt, resultater og klubblenker |

På mobil åpner du feltlisten under «Rediger». Programmet bygges fra starttidene i «Distanser». Bruk en tom linje etter innledningen i «Om løpet» for å velge hvor mye som vises på forsiden.

## Neste utgave

1. Velg «Ny utgave» og dato. Legg inn felles påmeldingslenke og startliste hvis de er klare. De kan også legges inn senere under «Årets løp» → «Påmelding». Direktelenker for Kortmoro, Langmoro og Juniormoro er valgfrie. Sjekk oversikten og trykk «Bekreft og opprett utkast». Dette lagrer bare lokalt.
2. Bekreft drikkestasjoner, aldersgrenser og løyper. Svar med felt i klammer følger automatisk Årets løp og Distanser. Kontroller øvrig fritekst, tidtakingsregler og de offisielle klassenavnene hos EQ Timing. Bruk nye filnavn når du skifter løypefiler. Oppdater høydegrunnlag i innhold/ruter.json ved ny trasé. Profilene, felleskartet og løpsplanen er knyttet til de kontrollerte spornavnene. Kartet viser begge distansene fra start. Det kan forstørres og filtreres på distanse. Direkte lenke ligger på /#loypekart.
3. Legg til bilder og eventuelle nye logoer under Medier i Pages CMS. Bruk kun godkjente filer. Velg hovedbilde i «Forside og bilder» → «Forside» og fyll inn bildets beskrivelse og navn på fotograf. Uten hovedbilde vises arrangørens egen løpergrafikk. Løpslogo, bakgrunn, kart og merker kommer fra Morothons egne sider. Puls, stegfrekvens og tidsstempler er fjernet fra GPX.
4. Kontroller mobil og PC. «Automatisk etter dato» velges av veiviseren. Før åpning vises løypene. Siste uke kommer programmet først, og etter løpsdagen vises historikken først. Datoene følger norsk tid. Endelig påmeldingsstatus avgjøres av EQ Timing.
5. Les gjennom alle tekster og test lenkene etter publisering. Unngå å gjennomføre en reell bestilling ved testing.

## Utvikling

Bruk Node 22.12 eller nyere og npm ci, npm test og npm run build. Med npm run dev starter lokal visning i rotkatalogen. GitHub Actions publiserer dist på www.morothon.no via GitHub Pages fra main. Feil i innholdskontrollen stopper publisering og beholder forrige fungerende versjon.


## Løpsbilder og interaktivt kart

- [Hovedbildet av løperne i myra](https://www.facebook.com/photo.php?fbid=1767481441918128&set=pb.100059688681571.-2207520000&type=3) er levert av arrangøren. Filen public/bilder/morothon-i-myra.webp er uendret og kreditert ambientlight.no som angitt på bildet.
- [Det tidligere hovedbildet med startnummer 152](https://www.facebook.com/photo/?fbid=1778258664173739) og bildene av [løperen i høstsol](https://www.facebook.com/photo/?fbid=1778254837507455), [to deltakere på stien](https://www.facebook.com/photo/?fbid=1778259027507036) og [feltet på heia](https://www.facebook.com/photo/?fbid=1778259354173670) er fra arrangørens eget album 7. november 2026. Filene i public/bilder er uendret. Utsnittet styres med object-position i src/galleri.css. De vises uten tilkobling til Facebook. Bytt hovedbilde under «Forside og bilder» → «Forside», og rediger resten under «Bilder». Adressen til hele albumet ligger under bildene. Hvis du vil skjule hele galleriet, tøm både listen og albumlenken.
- På mobil åpner «Utforsk løypa» kartet, høydeprofilen og GPX-lenken. På [felleskartet](https://www.morothon.no/#loypekart) kan besøkende sammenligne de tre GPS-sporene. I fellesvisningen følger avspilleren den valgte distansen. Velger man en topp som bare finnes på Langmoro, går avspilleren og høydeprofilen over til Langmoro. Påmeldingen og løpsplanen følger fortsatt den valgte distansen helt til deltakeren selv velger en annen. Skyveknappen kan også styres med piltastene i steg på 100 meter.
- Punktene i src/punkter.mjs følger meter langs hvert av GPS-sporene i public/kart. Feltet xy er prosent fra venstre og toppen av hvert enkelt kartbilde. Høydeprofil, bevegelse og avstander følger samme spor. I innhold/ruter.json angir meters tilbakelagt distanse i originalsporet ved hvert bevart knekkpunkt i path. Ved endret trasé må disse verdiene, kart og punkter kontrolleres samlet.
- Kortmoro har felles start med [Langmoro 2023](https://www.morothon.no/morothon-2025/kartfiler/) de første 952 meterne, øst for kunstgressbanen. Derfra følger traséen arrangørens Kortmoro-spor fra 2026, fra 863 m i opptaket. Endepunktene i skjøten ligger under én meter fra hverandre. En høydeforskjell på to meter mellom opptakene er jevnet ut over de neste 100 meterne. Både GPX-filen og felleskartet følger den avklarte traséen. Avstanden på 10,917 km og 358 høydemeter er GPS-estimater for den sammensatte traséen. Den offisielle distansen er 10 km.
- Stasjonene er anslått etter [stafettkartene](https://www.morothon.no/stafett/). Kontroller dem før hvert løp, særlig der 2023-sporet og årets trasé avviker. «Før Lundeheia» er drikkestasjonen. «Lundeheia» er siste markante topp på stien. Høydemeter og avstander er veiledende.

## Oppmøte og parkering på Tangvall

Kontroller [løpsdagen](https://www.morothon.no/#lopsdagen) og [parkeringskartet](https://www.morothon.no/#parkering) før hvert løp. Parkering ligger under «Hvor kan jeg parkere?» i Spørsmål og svar. Prøv endringer under «Før start» i [lokal admin](https://www.morothon.no/admin/). Publiser under «Startnummer, garderober og parkering» i [Pages CMS](https://app.pagescms.org/github/morothon-no/nettside/main/file/lop). Tøm «Park & Ride ved hovedveien» for å skjule kartet og lenken. Den felles beskjeden om parkering kan stå alene.

- Bekreft tidspunkt og sted for startnummerutlevering, garderober og eventuelle avsperringer. Sjekk skilt og vilkår for [innfartsparkeringen](https://www.akt.no/planlegg-reisen/innfartsparkering/). Vis bare Park & Ride. For øvrig gjelder parkeringsskiltene på Tangvall.
- Kartgrunnlag © [OpenStreetMap-bidragsytere](https://www.openstreetmap.org/copyright) (ODbL). Kontroller at Park & Ride og Søgne stadion er riktig markert i `public/kart/tangvall.svg`, og at Google Maps-lenken i `src/parkering.mjs` peker til Park & Ride.

## Min løpsplan

[Prøv Kortmoro](https://www.morothon.no/lopsplan/?loype=kort) eller [Langmoro](https://www.morothon.no/lopsplan/?loype=lang). «Min løpsplan» ligger rett under påmeldingen for Kortmoro og Langmoro, på løypesidene og nederst på forsiden når en av disse distansene er valgt. Ved direkte besøk på løpsplanen brukes sist valgte voksenløype i samme fane hvis den er tilgjengelig. Ellers åpnes Kortmoro. Siden henter dato, sted, løypenavn og startvalg ved bygging. Endre starttider og distanser under «Distanser». Programmet og nye kalenderfiler oppdateres automatisk. Bruk «Program» for andre aktiviteter, som premieutdeling. Hvis et nytt filnavn er valgt for et av GPX-sporene, eller starttidene mangler, skjules lenkene inntil grunnlaget er klart.

- Passeringstidene er omtrentlige. Modellen vekter én høydemeter opp som ti meter på flatmark og fordeler valgt sluttid etter denne summen.
- Ved nye løypespor må også innhold/stigning.json oppdateres. Hver profil (pf) har avstand i meter, høyde over havet og samlet stigning. Interpoler GPS-høydene hver andre meter og bruk samme utjevning som i innhold/ruter.json. Samlet stigning er summen av positive høydeforskjeller. Ta vare på verdier for hver 20. meter og ved mål. Feltet hi inneholder startmeter og stigning for kilometeren med mest stigning.
- Kontroller drikkestasjoner, topper, start og mål i begge distanser. Sjekk også utskriftsvisningen etter store endringer i tekst eller antall punkter.

## Samarbeidspartnere

Rediger navn, logo og lenke under «Sponsorer». Bruk fortrinnsvis en gjennomsiktig PNG uten ramme, med tekst som er lesbar på hvit bakgrunn. Tom nettadresse viser logoen uten lenke. Kontroller både mobil og PC på [samarbeidspartnere](https://www.morothon.no/#samarbeidspartnere).

Logoene er lagret lokalt fra [Repstad Eiendom](https://www.repstad-eiendom.no/), [Søgne og Greipstad Sparebank](https://sgsparebank.no/), [Tangvall Arena](https://www.tangvallarena.no/) og [Löplabbet Kristiansand](https://loplabbet.no/loplabbet-kristiansand). Tangvall Arena har hvit skrift i originalen. For akkurat filen `bilder/tangvall-arena.png` bruker siden mørk skrift på hvit bakgrunn. Velg et nytt filnavn ved bytte av logo.

## Klargjøring for domenebytte

1. Kjør `npm test` og `MOROTHON_LIVE=1 npm run build` for å teste produksjonsbygget lokalt. Uten variabelen bruker det lokale bygget testadressen og noindex.
2. Ta kopi av Webnode-innholdet, domenets DNS-oppføringer og gjeldende webmål. Avklar domenefornyelse og e-postavtale før oppsigelse. Kontroller mottak og svar fra info@morothon.no. Behold e-postoppføringer, navnetjenere og historikk.morothon.no.
3. Publiseringsjobben setter MOROTHON_LIVE til 1. I Pages skal eget domene være www.morothon.no. Behold verifiseringsposten for organisasjonen i DNS. Kontroller sertifikat og tvungen HTTPS.
4. Test begge adressene, mobilmeny, påmelding, startliste, kart, løpsplan, resultater, kalender, delingsbilde, admin, e-post og 404. Kontroller sitemap.xml og de gamle Webnode-lenkene. På GitHub Pages går de videre straks via HTML. Ved feil, gjenopprett de lagrede weboppføringene, ta bort egendefinert domene i Pages og bygg testsiden på nytt uten miljøvariabelen. Hold Webnode tilgjengelig til kontrollen er ferdig.

## Ny utgave

Veiviseren setter påmeldingsstart til dagen etter forrige løpsdato og siste dag til løpsdagen. For standardoppsettet varer tidligpris ut november. Ordinær pris begynner 1. desember og varer ut søndagen før løpsuken. Siste periode begynner mandagen i løpsuken. Se «Juster datoer og priser» for endringer. Datoene beregnes når ny løpsdato velges. Endrer du den igjen i veiviseren, beregnes forslagene på nytt.

«Hent utkast fra …» bytter mellom gjeldende og forrige lokale utkast i samme nettleser. Det er én kopi. Neste årsbytte erstatter den. Bruk «Ta med utkast» før du tømmer nettleserdata eller vil beholde flere kopier. «Angre siste publisering» gjelder derimot det publiserte innholdet.

Sjekk alle perioder og eventuelle årstall i fritekst før publisering. Bekreft sponsoravtalene og prøv ny kalender og løpsplan i utkastet. Kalenderen er en heldagshendelse med tidene fra programmet. En nedlastet fil oppdateres ikke automatisk. Delingsknappen deler alltid nettsidens adresse uten utkastet.

## Søkesider og løpskalendere

Årets utgave i Pages CMS er felles kilde til løpsdato, navn, distanser, startvalg, galleri, spørsmål og praktisk informasjon. De seks undersidene ligger på faste adresser og oppdateres ved publisering. Kalendertekster, bilder, lenker til aktuelle oppføringer og søkeverktøy finnes under [Løpskalendere, bilder og søk](https://www.morothon.no/admin/omtale/). Denne siden krever samme innlogging som redigering og viser siste lagrede versjon på GitHub. Admin og forhåndsvisning kontrollerer tilgang hos publiseringstjenesten før de viser data. Nettsidekoden og det publiserte løpsinnholdet er offentlig. Ingen eksterne meldinger sendes automatisk.

Etter publisering, sjekk EQ Timing og kalenderne mot dato, distanser og eventuell stafett. Kontroller «Endre» mot riktig år. Bruk kun bilder dere kan viderelisensiere eller har samtykke til å distribuere. Ved endret trasé må redaksjonelle løypebeskrivelser, høydegrunnlag og GPS-punkter gjennomgås. Ved nye GPX-filnavn skjuler guiden gammel høydeprofil og punkter. Ved endring av sted utenfor Søgne må geografiske opplysninger også oppdateres.

Kontroller HTTPS for både www og rotdomenet. Registrer domenet hos Google Search Console og Bing Webmaster Tools med en arrangørkonto, og send inn https://www.morothon.no/sitemap.xml. Bruk nettadresseinspeksjon for forsiden og løypene. Kontroller status etter publisering og sammenlign visninger, klikk og søkeord over tilsvarende perioder hvert år. Sidekartet, delingsinformasjon og strukturerte data oppdateres automatisk ved bygging.

## Automatisk utfylling

Under «Løpsdagen» → «Spørsmål og svar» ser du ferdige svar under redigeringsfeltene. Behold klammene der fakta skal følge endringer. [sted] bruker startstedet. [puljer] og [tidtaking] bruker tidene fra voksenløypene. Den første av flere starter regnes som tidlig start og den siste som hovedstart. [drikke] viser antall drikkestasjoner. [kort], [lang], [junior] og [juniordistanse] henter løypenavn, juniorens aldersgruppe og distanse. Kartkoordinater og hentetider må sjekkes separat. Facebook-siden endres under «Kontakt» og bildealbumet under «Lenker».
