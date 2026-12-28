const $=id=>document.getElementById(id);
const {base,fields,source}=document.body.dataset;
const groups=JSON.parse(fields),original=JSON.parse(source);
const key='morothon:utkast:v1',preview=base+'?utkast=1';
const clone=x=>JSON.parse(JSON.stringify(x));
const texts={
  arrangement:['Årets løp','Oppdater opplysningene som vises på forsiden. Bruk «Ny utgave» når du skal klargjøre neste løp.'],
  forside:['Forside og kart','Velg hva som skal vises på forsiden. Her kan du prøve filer som allerede finnes. Last opp nye filer i Pages CMS.'],
  lenker:['Lenker','Kontroller at påmeldingen og startlisten gjelder riktig år.'],
  distanser:['Distanser','Åpne en distanse for å justere tid, beskrivelse og lenke.'],
  oppmote:['Før start','Kontroller startnummer, garderober og parkering. Kartpunktene ligger fast. Tøm teksten for en plass for å skjule den.'],
  starttider:['Program','Legg startene i tidsrekkefølge. Husk å sjekke klokkeslettene under Distanser også.','start'],
  priser:['Priser','Fyll inn startkontingent og lisens hver for seg. Begge datoene er med i perioden.','prisperiode'],
  praktisk:['Praktisk informasjon','Hjelp løperne med det de lurer på før start.','spørsmål'],
  nyheter:['Nyheter','Her kan du legge inn aktuelle beskjeder fra arrangørene.','nyhet'],
  galleri:['Bilder fra løpet','Velg godkjente bilder. Du kan bytte rekkefølge eller fjerne bilder her. Legg inn albumadressen under Lenker.','bilde'],
  sponsorer:['Sponsorer','Velg en eksisterende logo eller angi filnavnet som skal brukes i Pages CMS.','sponsor'],
  om:['Om Morothon','Bruk en tom linje for å starte et nytt avsnitt.'],
  kontakt:['Kontakt','Legg inn lenker til de som kan svare på spørsmål.','kontaktlenke']
};
const $el=(tag,text,style)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(style)e.className=style;return e};
const button=(name,handler,style)=>{const b=$el('button',name,style);b.type='button';b.onclick=handler;return b};
const getCols=g=>g.fields.filter(f=>!f.hidden);
const localDate=x=>new Date(x+'T12:00:00Z');
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Oslo'});
let data=clone(original),active=groups[0],saved=true;
try{
  const previous=JSON.parse(localStorage.getItem(key)||'null');
  if(previous && typeof previous==='object')previous.oppmote??=clone(original.oppmote||{});
  if(previous && groups.every(g=>g.list?Array.isArray(previous[g.name]||[]):previous[g.name]&&typeof previous[g.name]==='object')){
    data=previous;
    $('saved').textContent='Lokalt utkast åpnet. Endringer lagres bare i denne nettleseren.';
  }
}catch{$('saved').textContent='Kunne ikke åpne forrige utkast. Viser innholdet fra nettsiden.'}
function init(){for(const g of groups)data[g.name]??=g.list?[]:{}}
init();
function status(message,problem=false){
  $('title').textContent='Morothon '+(data.arrangement.dato||'').slice(0,4);
  if(message){$('saved').textContent=message;$('saved').classList.toggle('warn',problem)}
}
function save(){
  try{
    localStorage.setItem(key,JSON.stringify(data));
    if(!saved||!$('saved').textContent.startsWith('Lagret lokalt'))status('Lagret lokalt i denne nettleseren. Andre ser ingen endringer.');
    else status();
    saved=true;
  }catch{saved=false;status('Lagring er blokkert. Last ned utkastet før du lukker siden.',true)}
  return saved;
}
function confirmChange(question,note,action,apply){
  const ask=$('ask');ask.returnValue='';
  $('question').textContent=question;$('explanation').textContent=note;$('accept').textContent=action;
  ask.onclose=()=>{if(ask.returnValue==='ok')apply()};
  ask.showModal();
}
function problem(f,v){
  if(v==null || String(v).trim()==='')return f.required?'Fyll ut dette feltet.':'';
  if(f.type==='number'&&(!Number.isInteger(v)||v<f.options.min))return 'Skriv et helt tall fra '+f.options.min+'.';
  if(f.type==='date'&&!Number.isFinite(localDate(v).getTime()))return 'Velg en gyldig dato.';
  if(f.pattern && !new RegExp(f.pattern.regex||f.pattern).test(v))return f.pattern.message||'Kontroller feltet.';
  if(f.pattern?.regex?.includes('https:')){try{if(new URL(v).protocol!=='https:')return 'Bruk https://.'}catch{return 'Kontroller nettadressen.'}}
  if(f.type==='image'||f.type==='file'){
    if(!v.startsWith(f.options.media+'/')||v.includes('..')||!/^[-\p{L}\p{N}_. /]+$/u.test(v)||!(f.options.extensions||['jpg','jpeg','png','webp','avif']).includes(v.split('.').pop().toLowerCase()))return 'Velg en gyldig fil i '+f.options.media+'/.';
  }
  return '';
}
function field(group,f,row,index,update){
  const id=[group.name,index,f.name].join('-');
  const wrap=$el('div'),label=$el('label',f.label);
  label.htmlFor=id;
  const url=f.pattern?.regex?.includes('https:'),media=f.type==='file'||f.type==='image';
  if(url||media||f.type==='text'||['slagord','bildetekst','fase','sporsmal','tittel'].includes(f.name))wrap.className='wide';
  const control=$el(f.type==='select'?'select':f.type==='text'?'textarea':'input');
  control.id=id;control.name=id;control.required=!!f.required;
  if(f.type==='select')for(const opt of f.options.values)control.add(new Option(opt.label,opt.value));
  else if(f.type==='text')control.rows=group.name==='om'?10:4;
  else if(url)control.type='url';
  else if(f.type==='date'||f.type==='number'){control.type=f.type;if(f.options.min!=null)control.min=f.options.min}
  control.value=row[f.name]??'';
  wrap.append(label,control);
  if(f.description)wrap.append($el('small',f.description));
  let img;
  if(media){
    const list=$el('datalist');list.id=id+'-liste';control.setAttribute('list',list.id);
    const files=new Set([...Object.values(original.forside),...(original.galleri||[]).map(s=>s.bilde),...(original.sponsorer||[]).map(s=>s.bilde)]);
    for(const name of files)if(name&&!problem(f,name))list.append(new Option(name,name));
    wrap.append(list);
    if(!f.options.extensions?.includes('gpx')){
      img=$el('img','','thumb');img.alt='';img.onerror=()=>{img.hidden=true;img.style.display='none'};
      img.onload=()=>{img.hidden=false;img.style.display='block'};wrap.append(img);
    }
  }
  const note=$el('small','','err');note.id=id+'-varsel';control.setAttribute('aria-describedby',note.id);wrap.append(note);
  function check(){
    const v=row[f.name],msg=problem(f,v);
    note.textContent=msg;control.setAttribute('aria-invalid',String(!!msg));
    if(img){if(!msg&&v)img.src=base+v;else{img.removeAttribute('src');img.style.display='none'}}
  }
  control.oninput=()=>{
    row[f.name]=control.type==='number'&&control.value!==''?Number(control.value):control.value;
    save();update?.();check();
  };
  check();return wrap;
}
function choose(g,idx=-1,focus='',scroll=true){
  active=g;$('sections').value=g.name;
  for(const b of $('nav').children)b.setAttribute('aria-current',String(b.dataset.section===g.name));
  const rows=data[g.name],container=$('editor');
  $('section').textContent=texts[g.name][0];$('hint').textContent=texts[g.name][1];
  container.replaceChildren();
  function grid(row,i,update){
    const grid=$el('div','','grid');
    for(const f of getCols(g))grid.append(field(g,f,row,i,update));
    return grid;
  }
  if(!g.list)container.append(grid(rows,0));
  else{
    if(!rows.length)container.append($el('p','Ingen oppføringer ennå.','empty'));
    rows.forEach((row,i)=>{
      const details=$el('details'),summary=$el('summary');
      details.open=idx===i;
      const update=()=>{summary.textContent=g.list.collapsible.summary.replace(/\{(\w+)\}/g,(_,k)=>row[k]??'').trim()||(g.name==='galleri'?'Nytt bilde':'Ny '+texts[g.name][2])};
      update();details.append(summary,grid(row,i,update));
      const tools=$el('div','','tools');
      const move=to=>{rows.splice(to,0,...rows.splice(i,1));save();choose(g,to)};
      if(!g.list.max){
        if(i>0)tools.append(button('Flytt opp',()=>move(i-1)));
        if(i+1<rows.length)tools.append(button('Flytt ned',()=>move(i+1)));
        if(rows.length>(g.list.min||0))tools.append(button('Fjern',()=>confirmChange('Fjerne oppføringen?',summary.textContent,'Fjern',()=>{rows.splice(i,1);save();choose(g)}),'remove'));
      }
      if(tools.children.length)details.append(tools);
      container.append(details);
    });
    if(!g.list.max||rows.length<g.list.max)container.append(button('Legg til '+texts[g.name][2],()=>{
      rows.push(Object.fromEntries(g.fields.map(f=>[f.name,f.default??(f.type==='date'?today():'')])));
      save();choose(g,rows.length-1,g.fields[0].name);
    },'add'));
  }
  const dest=focus?$(g.name+'-'+Math.max(idx,0)+'-'+focus):idx>=0?container.querySelector('details[open] summary'):$('section');
  if(scroll&&dest){dest.focus({preventScroll:true});dest.scrollIntoView({block:'nearest'});if(dest.getBoundingClientRect().top<105)window.scrollBy(0,dest.getBoundingClientRect().top-120)}
}
for(const g of groups){
  const b=button(texts[g.name][0],()=>choose(g));b.dataset.section=g.name;$('nav').append(b);
  $('sections').add(new Option(texts[g.name][0],g.name));
}
$('sections').onchange=e=>choose(groups.find(g=>g.name===e.target.value));
$('reset').onclick=()=>confirmChange('Forkaste utkastet?','Alle endringer i denne nettleseren erstattes med innholdet fra testsiden.','Forkast',()=>{
  data=clone(original);init();
  try{localStorage.removeItem(key);status('Utkastet er forkastet. Viser innholdet fra testsiden.')}catch{save()}
  choose(active);
});
$('edition').onclick=()=>{
  const ref=data.arrangement.dato||original.arrangement.dato;
  $('raceDate').min=(+ref.slice(0,4)+1)+'-01-01';$('raceDate').value='';
  $('new').showModal();
};
$('newform').onsubmit=e=>{
  e.preventDefault();
  const next=$('raceDate').value,ref=data.arrangement.dato||original.arrangement.dato;
  const delta=localDate(next)-localDate(ref);
  const move=x=>x?new Date(localDate(x).getTime()+delta).toISOString().slice(0,10):'';
  const a=data.arrangement;
  a.dato=next;a.utgave=(a.utgave||original.arrangement.utgave)+1;
  a.paameldingFra=move(a.paameldingFra);a.paameldingTil=move(a.paameldingTil);
  for(const p of data.priser){p.fra=move(p.fra);p.til=move(p.til)}
  data.nyheter=[];data.forside.melding='';data.forside.fase='for';
  data.lenker.paamelding='';data.lenker.startliste='';
  for(const d of data.distanser)d.paamelding='';
  $('new').close();save();choose(groups[0]);
  if(saved)status('Ny lokal utgave. Oppdater lenkene og kontroller datoene, prisene og kartteksten. Forsiden viser «Før påmeldingen åpner».');
};
let mobile=window.innerWidth<720;
function fit(){
  const screen=$('screen'),w=screen.clientWidth,h=screen.clientHeight;
  if(!w||!h)return;
  const target=mobile?390:1366,scale=Math.min(w/target,1);
  Object.assign($('site').style,{width:target+'px',height:Math.round(h/scale)+'px',left:(w-target*scale)/2+'px',transform:'scale('+scale+')'});
  $('phone').setAttribute('aria-pressed',String(mobile));$('desktop').setAttribute('aria-pressed',String(!mobile));
}
$('phone').onclick=()=>{mobile=true;fit()};$('desktop').onclick=()=>{mobile=false;fit()};
$('preview').onclick=()=>{
  if(!save())return;
  $('view').showModal();fit();$('site').src=preview;
};
$('view').onclose=()=>{$('site').src='about:blank'};
new ResizeObserver(fit).observe($('screen'));
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();
$('share').onclick=()=>{
  const area=$('issues');area.replaceChildren();
  function issue(g,i,f,text){
    if(!area.children.length)area.append($el('strong','Sjekk før du overfører'));
    area.append(button(texts[g.name][0]+' · '+text,()=>{$('export').close();choose(g,i,f)}));
  }
  for(const g of groups)(g.list?data[g.name]:[data[g.name]]).forEach((row,i)=>{
    for(const f of getCols(g)){
      const needed=data.lenker.paamelding&&g.name==='distanser'&&f.name==='paamelding'&&row.id!=='barn'&&!row.paamelding;
      if(needed||problem(f,row[f.name]))issue(g,i,f.name,(g.list?(row.navn||i+1)+' · ':'')+f.label);
    }
    if(g.name==='priser'&&row.fra>row.til)issue(g,i,'fra',row.navn+' har omvendt datorekkefølge');
    if(g.name==='arrangement'&&(row.paameldingFra>row.paameldingTil||row.paameldingTil>row.dato))issue(g,i,'paameldingFra','Sjekk påmeldingsperioden');
  });
  $('json').value=JSON.stringify(data,null,2)+'\n';$('copyfeedback').textContent='';$('export').showModal();
};
$('download').onclick=()=>{
  const link=$el('a');link.href=URL.createObjectURL(new Blob([$('json').value],{type:'application/json'}));
  link.download='lop.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
};
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('json').value);$('copyfeedback').textContent='Utkastet er kopiert.'}
  catch{$('json').closest('details').open=true;$('json').select();$('copyfeedback').textContent='Kopier den markerte teksten manuelt.'}
};
status();choose(active,-1,'',false);
