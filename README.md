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
2. Bekreft drikkestasjoner, aldersgrenser og løyper. Endre også friteksten i praktisk informasjon. Bruk nye filnavn når du skifter løypefiler. Oppdater høydegrunnlag i innhold/ruter.json ved ny trasé. Profilene, felleskartet og løpsplanen er knyttet til de kontrollerte spornavnene. Kartet viser begge distansene fra start. Det kan forstørres og filtreres på distanse. Direkte lenke ligger på /nettside/#loypekart.
3. Legg til bilder og eventuelle nye logoer under Medier i Pages CMS. Bruk kun godkjente filer. Velg hovedbilde i «Forside og løypefiler» og fyll inn bildets beskrivelse og navn på fotograf. Uten hovedbilde vises arrangørens egen løpergrafikk. Løpslogo, bakgrunn, kart og merker kommer fra Morothons egne sider. Puls, stegfrekvens og tidsstempler er fjernet fra GPX.
4. Velg «Automatisk etter dato» og kontroller mobil og PC. Før åpning vises løypene. Siste uke kommer programmet først, og etter løpsdagen vises historikken først. Datoene følger norsk tid. Endelig påmeldingsstatus avgjøres av EQ Timing.
5. Les gjennom alle tekster og test lenkene etter publisering. Unngå å gjennomføre en reell bestilling ved testing.

## Utvikling

Bruk Node 22.12 eller nyere og npm ci, npm test og npm run build. Med npm run dev starter lokal visning i rotkatalogen. GitHub Actions publiserer dist under /nettside/ på GitHub Pages fra main. Feil i innholdskontrollen stopper publisering og beholder forrige fungerende versjon.

Ikke legg inn eget domene i dette prosjektet før arrangørene har godkjent byttet.

## Løpsbilder og interaktivt kart

- [Hovedbildet av løperne i myra](https://www.facebook.com/photo.php?fbid=1767481441918128&set=pb.100059688681571.-2207520000&type=3) er levert av arrangøren. Filen public/bilder/morothon-i-myra.webp er uendret og kreditert ambientlight.no som angitt på bildet.
- [Det tidligere hovedbildet med startnummer 152](https://www.facebook.com/photo/?fbid=1778258664173739) og bildene av [løperen i høstsol](https://www.facebook.com/photo/?fbid=1778254837507455), [to deltakere på stien](https://www.facebook.com/photo/?fbid=1778259027507036) og [feltet på heia](https://www.facebook.com/photo/?fbid=1778259354173670) er fra arrangørens eget album 7. november 2026. Filene i public/bilder er uendret. Utsnittet styres med object-position i src/galleri.css. De vises uten tilkobling til Facebook. Bytt hovedbilde under «Forside og kart», og rediger resten under «Bilder fra løpet». Adressen til hele albumet ligger under «Lenker». Hvis du vil skjule hele galleriet, tøm både listen og albumlenken.
- På /nettside/#loypekart kan besøkende velge løype eller sammenligne begge. I fellesvisningen følger avspilleren den valgte distansen. Velger man en topp som bare finnes på Langmoro, går avspilleren og høydeprofilen over til Langmoro. Skyveknappen kan også styres med piltastene i steg på 100 meter.
- Punktene i src/punkter.mjs følger meter langs hvert av GPS-sporene i public/kart. Feltet xy er prosent fra venstre og toppen av hvert enkelt kartbilde. Høydeprofil, bevegelse og avstander følger samme spor. I innhold/ruter.json angir meters tilbakelagt distanse i originalsporet ved hvert bevart knekkpunkt i path. Ved endret trasé må disse verdiene, kart og punkter kontrolleres samlet.
- Kortmoro har felles start med [Langmoro 2023](https://www.morothon.no/morothon-2025/kartfiler/) de første 952 meterne, øst for kunstgressbanen. Derfra følger traséen arrangørens Kortmoro-spor fra 2026, fra 863 m i opptaket. Endepunktene i skjøten ligger under én meter fra hverandre. En høydeforskjell på to meter mellom opptakene er jevnet ut over de neste 100 meterne. Både GPX-filen og felleskartet følger den avklarte traséen. Avstanden på 10,917 km og 358 høydemeter er GPS-estimater for den sammensatte traséen. Den offisielle distansen er 10 km.
- Stasjonene er anslått etter [stafettkartene](https://www.morothon.no/stafett/). Kontroller dem før hvert løp, særlig der 2023-sporet og årets trasé avviker. «Før Lundeheia» er drikkestasjonen. «Lundeheia» er siste markante topp på stien. Høydemeter og avstander er veiledende.

## Oppmøte og parkering på Tangvall

Kontroller [løpsdagen](https://morothon-no.github.io/nettside/#lopsdagen) og [parkeringskartet](https://morothon-no.github.io/nettside/#parkering) før hvert løp. Prøv endringer under «Før start» i [lokal admin](https://morothon-no.github.io/nettside/admin/). Publiser under «Startnummer, garderober og parkering» i [Pages CMS](https://app.pagescms.org/github/morothon-no/nettside/main/file/lop). Tøm «Park & Ride ved hovedveien» for å skjule kartet og lenken. Den felles beskjeden om parkering kan stå alene.

- Bekreft tidspunkt og sted for startnummerutlevering, garderober og eventuelle avsperringer. Sjekk skilt og vilkår for [innfartsparkeringen](https://www.akt.no/planlegg-reisen/innfartsparkering/). Vis bare Park & Ride. For øvrig gjelder parkeringsskiltene på Tangvall.
- Kartgrunnlag © [OpenStreetMap-bidragsytere](https://www.openstreetmap.org/copyright) (ODbL). Kontroller at Park & Ride og Søgne stadion er riktig markert i `public/kart/tangvall.svg`, og at Google Maps-lenken i `src/parkering.mjs` peker til Park & Ride.

## Min løpsplan

[Prøv Kortmoro](https://morothon-no.github.io/nettside/lopsplan/?loype=kort) eller [Langmoro](https://morothon-no.github.io/nettside/lopsplan/?loype=lang). «Min løpsplan» ligger i hovedmenyen, ved starttidene og under begge distansene. På mobil finnes også en snarvei under knappene øverst på forsiden. Siden henter dato, sted, løypenavn og startvalg ved bygging. Oppdater klokkeslett under Distanser og sjekk at de stemmer med programmet. Hvis et nytt filnavn er valgt for et av GPX-sporene, eller starttidene mangler, skjules lenkene inntil grunnlaget er klart.

- Passeringstidene er omtrentlige. Modellen vekter én høydemeter opp som ti meter på flatmark og fordeler valgt sluttid etter denne summen.
- Ved nye løypespor må også innhold/stigning.json oppdateres. Hver profil (pf) har avstand i meter, høyde over havet og samlet stigning. Interpoler GPS-høydene hver andre meter og bruk samme utjevning som i innhold/ruter.json. Samlet stigning er summen av positive høydeforskjeller. Ta vare på verdier for hver 20. meter og ved mål. Feltet hi inneholder startmeter og stigning for kilometeren med mest stigning.
- Kontroller drikkestasjoner, topper, start og mål i begge distanser. Sjekk også utskriftsvisningen etter store endringer i tekst eller antall punkter.

## Samarbeidspartnere

Rediger navn, logo og lenke under «Sponsorer». Bruk fortrinnsvis en gjennomsiktig PNG uten ramme, med tekst som er lesbar på hvit bakgrunn. Tom nettadresse viser logoen uten lenke. Kontroller både mobil og PC på [samarbeidspartnere](https://morothon-no.github.io/nettside/#samarbeidspartnere).

Logoene er lagret lokalt fra [Repstad Eiendom](https://www.repstad-eiendom.no/), [Søgne og Greipstad Sparebank](https://sgsparebank.no/), [Tangvall Arena](https://www.tangvallarena.no/) og [Löplabbet Kristiansand](https://loplabbet.no/loplabbet-kristiansand). Tangvall Arena har hvit skrift i originalen. For akkurat filen `bilder/tangvall-arena.png` bruker siden mørk skrift på hvit bakgrunn. Velg et nytt filnavn ved bytte av logo.

## Klargjøring for domenebytte

1. Vent på godkjenning. Standardbygget er fortsatt testsiden med «noindex». Kjør `npm test` og `MOROTHON_LIVE=1 npm run build` lokalt for å prøve www.morothon.no uten å publisere. Kjør deretter `npm run build` for testoppsett.
2. Ta kopi av Webnode-innholdet, domenets DNS-oppføringer og gjeldende webmål. Avklar domenefornyelse og e-postavtale før oppsigelse. Kontroller mottak og svar fra info@morothon.no. Behold e-postoppføringer, navnetjenere og historikk.morothon.no.
3. Etter godkjenning, verifiser domenet i GitHub og konfigurer www.morothon.no i Pages for nettside. Sett miljøvariabelen MOROTHON_LIVE til strengen «1» på byggesteget i GitHub Actions. Koordiner publisering og bytte av weboppføringer for www og rotdomenet etter gjeldende Pages-anvisninger. Kontroller sertifikat og slå på tvungen HTTPS når det er klart.
4. Test begge adressene, mobilmeny, påmelding, startliste, kart, løpsplan, resultater, kalender, delingsbilde, admin, e-post og 404. Kontroller sitemap.xml og de gamle Webnode-lenkene. På GitHub Pages går de videre straks via HTML. Ved feil, gjenopprett de lagrede weboppføringene, ta bort egendefinert domene i Pages og bygg testsiden på nytt uten miljøvariabelen. Hold Webnode tilgjengelig til kontrollen er ferdig.

## Ny utgave

«Ny utgave» lager et lokalt utkast. Påmeldingslenker og startliste tømmes. Tidlige prisperioder beholder kalenderdatoen så langt mulig. De siste fire ukene følger løpsdagen. Sjekk alle perioder og eventuelle årstall i fritekst før publisering. Bekreft sponsoravtalene og prøv ny kalender og løpsplan i utkastet. Kalenderen er en heldagshendelse med tidene fra programmet. En nedlastet fil oppdateres ikke automatisk. Delingsknappen deler alltid nettsidens adresse uten utkastet.
