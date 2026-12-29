// Vestenden av innfartsparkeringen ved fv. 439, samme sted som P på kartet.
const parkOgReis='https://www.google.com/maps/search/?api=1&amp;query=58.098244%2C7.810841'

export function visParkering(info,base,esc,ikon='<span aria-hidden="true">+</span>'){
 const innfart=info.innfart?.trim()
 const beskjed=info.parkeringsinfo?.trim()
 if(!innfart&&!beskjed)return ''
 const kart=base+'kart/tangvall.svg?v=3'
 return `<details id="parkering"><summary>Hvor kan jeg parkere?${ikon}</summary>
  <div class="parkering"><div class="p-intro">
  ${innfart?`<p class="lead">${esc(innfart)}</p>
    <a class="p-lenke" href="${parkOgReis}">Vis Park &amp; Ride i Google Maps <span class="lenkepil" aria-hidden="true"></span></a>`:''}
  ${beskjed?`<p class="beskjed p-skilt">${esc(beskjed).replace(/^([^\n]+)\n/,'<strong>$1</strong>\n')}</p>`:''}</div>
  ${innfart?`<figure>
    <a class="kartlenke p-kart" target="_blank" rel="noopener" href="${kart}" data-tekst="Park &amp; Ride og Søgne stadion" aria-label="Forstørr kartet over Park &amp; Ride og Søgne stadion">
      <img src="${kart}" alt="Park &amp; Ride ligger ved fv. 439 nordøst for Søgne stadion. Tangvall skole ligger mellom dem." width="600" height="480" loading="lazy">
      <span aria-hidden="true">Forstørr <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="8" cy="8" r="6"/><path d="M13 13l5 5M8 5.5v5M5.5 8h5"/></svg></span>
    </a>
    <figcaption><a href="https://www.openstreetmap.org/copyright">© OpenStreetMap-bidragsytere</a></figcaption>
  </figure>`:''}
 </div></details>`
}
