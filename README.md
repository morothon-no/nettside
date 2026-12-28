# Søgne Morothon

[Åpne testsiden](https://morothon-no.github.io/nettside/) · [Prøv lokalt utkast](https://morothon-no.github.io/nettside/admin/) · [Rediger i Pages CMS](https://app.pagescms.org/github/morothon-no/nettside/main/file/lop)

Dette er et separat, offentlig testprosjekt for løpssiden. Domenet og historikksiden forvaltes separat.
Testsiden ber søkemotorer om å la den være uindeksert. Påmelding hos EQ Timing er reell.

## Redigering

- Åpne «For arrangører» for å prøve en endring på egen enhet. Den lagres i denne nettleseren. Bruk «Forhåndsvis» for å kontrollere siden på mobil og PC. «Forkast utkast» henter publisert innhold på nytt.
- Den som har skrivetilgang kan oppdatere feltene i Pages CMS. Logg inn med GitHub og åpne Morothon. «Save» gjelder alle som besøker testadressen. Ved lagring på main bygger GitHub testsiden på nytt. Kontroller resultatet i Actions.
- For å overføre en hel kladd, bruk «Ta med utkast», sammenlign med gjeldende innhold og oppdater innhold/lop.json i GitHub. En redaktør kan også legge inn feltene direkte i Pages CMS. Publiser aldri personopplysninger, hemmeligheter eller originalspor med treningsdata. Alle versjoner i GitHub er offentlige.
- For å gå tilbake kan en tidligere versjon av innhold/lop.json hentes fra filhistorikken og lagres som en ny endring.

## Neste utgave

1. Velg «Ny utgave» i kladderedigeringen og angi dato. Kontroller utgavenummer, kalender, tider og priser. Du kan publisere datoen for neste år med tomme påmeldingslenker. Når påmeldingen er klar, legg til EQ-lenkene for arrangementet, startlisten og hver distanse. Gå tilbake til «Automatisk etter dato» under «Forside og løypefiler».
2. Bekreft drikkestasjoner, aldersgrenser og løyper. Endre også friteksten i praktisk informasjon. Bruk nye filnavn når du skifter løypefiler. Oppdater høydegrunnlag i innhold/ruter.json ved ny trasé. Profilene og felleskartet fra 2023 vises bare med de opprinnelige spornavnene. Kartet viser begge distansene fra start. Det kan forstørres og filtreres på distanse. Direkte lenke ligger på /nettside/#loypekart.
3. Legg til bilder og eventuelle nye logoer under Medier i Pages CMS. Bruk kun godkjente filer. Velg hovedbilde i «Forside og løypefiler» og fyll inn bildets beskrivelse og navn på fotograf. Uten hovedbilde vises arrangørens egen løpergrafikk. Løpslogo, bakgrunn, partnere, kart og merker kommer fra Morothons egne sider. Puls, stegfrekvens og tidsstempler er fjernet fra GPX.
4. Velg «Automatisk etter dato» og kontroller mobil og PC. Før åpning vises løypene. Siste uke kommer programmet først, og etter løpsdagen vises historikken først. Datoene følger norsk tid. Endelig påmeldingsstatus avgjøres av EQ Timing.
5. Les gjennom alle tekster og test lenkene etter publisering. Unngå å gjennomføre en reell bestilling ved testing.

## Utvikling

Bruk Node 22.12 eller nyere og npm ci, npm test og npm run build. Med npm run dev starter lokal visning i rotkatalogen. GitHub Actions publiserer dist under /nettside/ på GitHub Pages fra main. Feil i innholdskontrollen stopper publisering og beholder forrige fungerende versjon.

Ikke legg inn eget domene i dette prosjektet før arrangørene har godkjent byttet.

## Løpsbilder og interaktivt kart

- [Hovedbildet av løperne i myra](https://www.facebook.com/photo.php?fbid=1767481441918128&set=pb.100059688681571.-2207520000&type=3) er levert av arrangøren. Filen public/bilder/morothon-i-myra.webp er uendret og kreditert ambientlight.no som angitt på bildet.
- [Det tidligere hovedbildet med startnummer 152](https://www.facebook.com/photo/?fbid=1778258664173739) og bildene av [løperen i høstsol](https://www.facebook.com/photo/?fbid=1778254837507455), [to deltakere på stien](https://www.facebook.com/photo/?fbid=1778259027507036) og [feltet på heia](https://www.facebook.com/photo/?fbid=1778259354173670) er fra arrangørens eget album 7. november 2026. Filene i public/bilder er uendret. Utsnittet styres med object-position i src/galleri.css. De vises uten tilkobling til Facebook. Bytt hovedbilde under «Forside og kart», og rediger resten under «Bilder fra løpet». Adressen til hele albumet ligger under «Lenker». Hvis du vil skjule hele galleriet, tøm både listen og albumlenken.
- På /nettside/#loypekart kan besøkende velge løype eller sammenligne begge. I fellesvisningen følger avspilleren den valgte distansen. Velger man en topp som bare finnes på Langmoro, går avspilleren og høydeprofilen over til Langmoro. Skyveknappen kan også styres med piltastene i steg på 100 meter.
- Punktene i src/punkter.mjs følger meter langs hvert [GPS-spor](https://www.morothon.no/morothon-2025/kartfiler/). Feltet xy er prosent fra venstre og toppen av hvert enkelt kartbilde. Høydeprofil, bevegelse og avstander følger samme spor. I innhold/ruter.json angir meters tilbakelagt distanse i originalsporet ved hvert bevart knekkpunkt i path. Ved endret trasé må disse verdiene, kart og punkter kontrolleres samlet.
- Begge løypene starter likt på Søgne stadion. I kartet og avspillingen følger Kortmoro Langmoros strek til det felles punktet (360.3, 614.1). Dette tilsvarer 755 m i Kortmoro-sporet og 805 m i Langmoro-sporet. Ved ny generering fra de samme 2023-filene kopieres startpunkt og kartlinje frem til skjøten fra Langmoro. For denne strekningen ganges Langmoros meterverdier med 755/805 og avrundes til hele meter. Resterende punkter, høydeprofilen og GPX-filene til nedlasting følger de opprinnelige opptakene.
- Stasjonene er anslått etter [stafettkartene](https://www.morothon.no/stafett/). Kontroller dem før hvert løp, særlig der 2023-sporet og årets trasé avviker. «Før Lundeheia» er drikkestasjonen. «Lundeheia» er siste markante topp på stien. Høydemeter og avstander er veiledende.
