// Vestenden av innfartsparkeringen ved fv. 439, samme sted som P på kartet.
const parkOgReis='https://www.google.com/maps/search/?api=1&amp;query=58.098244%2C7.810841'

export function visParkering(info,base,esc){
 const innfart=info.innfart?.trim()
 const beskjed=info.parkeringsinfo?.trim()
 if(!innfart&&!beskjed)return ''
 const kart=base+'kart/tangvall.svg?v=2'
 return `<section class="parkering inn" id="parkering" aria-labelledby="p-tittel">
  <div class="p-intro"><h2 id="p-tittel">Parkering på Tangvall</h2>
  ${innfart?`<p class="lead">${esc(innfart)}</p>
    <a class="p-lenke" href="${parkOgReis}">Vis Park &amp; Ride i Google Maps <span aria-hidden="true">↗</span></a>
    <h3>Ca. 7–8 min til fots <span>· 550 m</span></h3>
    <p class="beskjed">Gå fra vestenden av parkeringsplassen med Tangvall skole på høyre hånd. Ta til høyre i Rådhusveien og følg den til Søgne stadion.</p>`:''}
  ${beskjed?`<p class="beskjed p-skilt">${esc(beskjed).replace(/^([^\n]+)\n/,'<strong>$1</strong>\n')}</p>`:''}</div>
  ${innfart?`<figure>
    <a class="kartlenke p-kart" href="${kart}" data-tekst="Gangvei fra Park &amp; Ride til Søgne stadion" aria-label="Forstørr kartet over gangveien fra Park &amp; Ride til Søgne stadion">
      <img src="${kart}" alt="Gangveien går langs østsiden av Tangvall skole og vestover langs Rådhusveien til stadion." width="600" height="480" loading="lazy">
      <span aria-hidden="true">Forstørr <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="8" cy="8" r="6"/><path d="M13 13l5 5M8 5.5v5M5.5 8h5"/></svg></span>
    </a>
    <figcaption><a href="https://www.openstreetmap.org/copyright">© OpenStreetMap-bidragsytere</a></figcaption>
  </figure>`:''}
 </section>`
}
