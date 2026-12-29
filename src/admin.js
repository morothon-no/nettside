import {dato,kontaktlenke} from './season.mjs'
import {github,startLogin,sjekkSvar,kontroller,lik,endringer,valgListe,velg} from './publisering.mjs'
import {oppgraderFakta} from './eldre-utkast.mjs'
import {fakta,fyll} from './fakta.mjs'
import {program,oppgraderProgram} from './program.mjs'
import {nyUtgave,byttUtkast} from './utgave.mjs'
const $=id=>document.getElementById(id);
const {base,fields,source}=document.body.dataset;
const groups=JSON.parse(fields);let original=JSON.parse(source);
const mediafiler=new Set(JSON.parse(document.body.dataset.media))
const key='morothon:utkast:v1',preview=base+'?utkast=1';
const clone=x=>JSON.parse(JSON.stringify(x));
const texts={
  arrangement:['Årets løp','Oppdater opplysningene som vises på forsiden. Bruk «Ny utgave» når du skal klargjøre neste løp.'],
  forside:['Forside og kart','Velg hva som skal vises på forsiden. Her kan du prøve filer som allerede finnes. Last opp nye filer i Pages CMS.'],
  lenker:['Lenker','Kontroller at påmeldingen og startlisten gjelder riktig år.'],
  distanser:['Distanser','Åpne en distanse for å justere tid, beskrivelse og lenke.'],
  oppmote:['Før start','Kontroller startnummer, garderober og parkering.'],
  starttider:['Program','Startene hentes automatisk fra Distanser. Legg til andre aktiviteter nedenfor.','programpost'],
  priser:['Priser','Fyll inn startkontingent og lisens hver for seg. Begge datoene er med i perioden.','prisperiode'],
  praktisk:['Praktisk informasjon','Tekst i klammer fylles ut automatisk. Se det ferdige svaret under feltet. Parkering redigeres under «Før start».','spørsmål'],
  nyheter:['Nyheter','Her kan du legge inn aktuelle beskjeder fra arrangørene.','nyhet'],
  galleri:['Bilder fra løpet','Velg godkjente bilder. Du kan bytte rekkefølge eller fjerne bilder her. Legg inn albumadressen under Lenker.','bilde'],
  sponsorer:['Sponsorer','Velg en eksisterende logo eller angi filnavnet som skal brukes i Pages CMS.','sponsor'],
  om:['Om Morothon','Bruk en tom linje for å starte et nytt avsnitt.'],
  kontakt:['Kontakt','Her redigerer du kontaktlenker og Facebook-siden. Bildealbumet har egen adresse under Lenker.','kontaktlenke']
};
const $el=(tag,text,style)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(style)e.className=style;return e};
const button=(name,handler,style)=>{const b=$el('button',name,style);b.type='button';b.onclick=handler;return b};
const getCols=g=>g.fields.filter(f=>!f.hidden);
const localDate=x=>new Date(x+'T12:00:00Z');
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Oslo'});
const baseKey=key+':grunnlag'
let grunnlag=clone(original),lastDraft,otherTab=false
let data=clone(original),active=groups[0],saved=true;
try{
  lastDraft=localStorage.getItem(key);const previous=JSON.parse(lastDraft||'null');
  if(previous && typeof previous==='object')previous.oppmote??=clone(original.oppmote||{});
  if(previous && groups.every(g=>g.list?Array.isArray(previous[g.name]||[]):previous[g.name]&&typeof previous[g.name]==='object')){
    data=oppgraderFakta(oppgraderProgram(previous));
    grunnlag=oppgraderFakta(oppgraderProgram(JSON.parse(localStorage.getItem(baseKey)||'null')))||null;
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
    if(otherTab || (lastDraft!==undefined&&localStorage.getItem(key)!==lastDraft)){
      status('En annen fane har lagret et utkast. Ta med utkastet herfra før du laster på nytt.',true)
      return false
    }
    const val=JSON.stringify(data)
    if(grunnlag)localStorage.setItem(baseKey,JSON.stringify(grunnlag))
    localStorage.setItem(key,val);lastDraft=val;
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
  if(f.pattern?.regex?.includes('@')&&kontaktlenke(v).startsWith('mailto:'))return '';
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
  else if(url&&!f.pattern.regex.includes('@'))control.type='url';
  else if(f.type==='date'||f.type==='number'){control.type=f.type;if(f.options.min!=null)control.min=f.options.min}
  control.value=row[f.name]??'';
  wrap.append(label,control);
  if(f.description)wrap.append($el('small',f.description));
  let img;
  if(media){
    const list=$el('datalist');list.id=id+'-liste';control.setAttribute('list',list.id);
    const files=mediafiler;
    for(const name of files)if(name&&!problem(f,name))list.append(new Option(name,name));
    wrap.append(list);
    if(!f.options.extensions?.includes('gpx')){
      img=$el('img','','thumb');img.alt='';img.onerror=()=>{img.hidden=true;img.style.display='none'};
      img.onload=()=>{img.hidden=false;img.style.display='block'};wrap.append(img);
    }
  }
  const note=$el('small','','err');note.id=id+'-varsel';control.setAttribute('aria-describedby',note.id);wrap.append(note);
  const visFakta=['svar','startnummer','beskrivelse','tekst'].includes(f.name)&&['praktisk','oppmote','distanser','om'].includes(group.name)
  const ferdig=$el('small','','utfylt')
  if(visFakta)wrap.append(ferdig)
  function check(){
    const v=row[f.name],msg=problem(f,v);
    if(visFakta){
      const tekst=fyll(v,fakta(data))
      ferdig.hidden=tekst===v
      ferdig.textContent=ferdig.hidden?'':'På nettsiden\n'+tekst
    }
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
  const schedule=$el('div','','programliste')
  function refresh(){
    if(g.name!=='starttider'&&g.name!=='distanser')return
    schedule.replaceChildren($el('h3','Dagens program'))
    for(const {tid,tekst} of program(data)){
      const line=$el('div')
      line.append($el('strong',tid),$el('span',tekst))
      schedule.append(line)
    }
  }
  if(g.name==='starttider'||g.name==='distanser'){
    refresh()
    if(g.name==='starttider'){
      container.append(schedule,button('Endre distanser og starttider',()=>choose(groups.find(x=>x.name==='distanser')),'add'),$el('h3','Andre programposter'))
    }
  }
  function grid(row,i,update){
    const grid=$el('div','','grid');
    for(const f of getCols(g))grid.append(field(g,f,row,i,update));
    return grid;
  }
  if(!g.list)container.append(grid(rows,0));
  else{
    if(!rows.length&&g.name!=='starttider')container.append($el('p','Ingen oppføringer ennå.','empty'));
    rows.forEach((row,i)=>{
      const details=$el('details'),summary=$el('summary');
      details.open=idx===i;
      const update=()=>{summary.textContent=g.list.collapsible.summary.replace(/\{(\w+)\}/g,(_,k)=>row[k]??'').trim()||(g.name==='galleri'?'Nytt bilde':'Ny '+texts[g.name][2])};
      update();details.append(summary,grid(row,i,()=>{update();refresh()}));
      const tools=$el('div','','tools');
      const move=to=>{rows.splice(to,0,...rows.splice(i,1));save();choose(g,to)};
      if(!g.list.max){
        if(g.name!=='starttider'&&i>0)tools.append(button('Flytt opp',()=>move(i-1)));
        if(g.name!=='starttider'&&i+1<rows.length)tools.append(button('Flytt ned',()=>move(i+1)));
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
  if(g.name==='distanser')container.append(schedule)
  if(g.name==='praktisk')container.prepend(button('Rediger parkering',()=>choose(groups.find(x=>x.name==='oppmote'),0,'innfart'),'add'))
  const dest=focus?$(g.name+'-'+Math.max(idx,0)+'-'+focus):idx>=0?container.querySelector('details[open] summary'):$('section');
  if(scroll&&dest){dest.focus({preventScroll:true});dest.scrollIntoView({block:'nearest'});if(dest.getBoundingClientRect().top<105)window.scrollBy(0,dest.getBoundingClientRect().top-120)}
}
for(const g of groups){
  const b=button(texts[g.name][0],()=>choose(g));b.dataset.section=g.name;$('nav').append(b);
  $('sections').add(new Option(texts[g.name][0],g.name));
}
$('sections').onchange=e=>choose(groups.find(g=>g.name===e.target.value));
$('reset').onclick=()=>otherTab?location.reload():confirmChange('Forkaste utkastet?','Alle endringer i denne nettleseren erstattes med innholdet fra nettsiden.','Forkast',()=>{
  data=clone(original);init();
  try{localStorage.removeItem(key);localStorage.removeItem(baseKey);lastDraft=null;grunnlag=clone(original);otherTab=false;status('Utkastet er forkastet. Viser innholdet fra nettsiden.')}catch{save()}
  choose(active);
});
const backupKey=key+':utgavekopi'
function backupLabel(){
  const btn=$('restoreEdition')
  try{
    const copy=JSON.parse(localStorage.getItem(backupKey))
    btn.hidden=!copy?.data?.arrangement?.dato
    if(!btn.hidden)btn.textContent='Hent utkast fra '+copy.data.arrangement.dato.slice(0,4)
  }catch{btn.hidden=true}
}
backupLabel()
function switchDraft(next,message){
  if(otherTab||lastDraft===undefined)throw Error('Kontroller lagring og last siden på nytt før du bytter utkast.')
  lastDraft=byttUtkast(localStorage,key,lastDraft,{data,grunnlag},next)
  data=next.data;grunnlag=next.grunnlag;saved=true
  init();backupLabel();choose(groups[0]);status(message)
}
$('restoreEdition').onclick=()=>{
  try{
    const backup=JSON.parse(localStorage.getItem(backupKey))
    confirmChange('Hent utkast fra '+backup.data.arrangement.dato.slice(0,4)+'?',
      'Du bytter mellom to lokale utkast. Vi tar vare på det du jobber med nå. Nettsiden endres ikke.',
      'Hent utkast',()=>{
        try{switchDraft(backup,'Forrige utkast er hentet. Du kan bytte tilbake på samme måte.')}
        catch{status('Kunne ikke hente kopien. Sjekk lokal lagring og andre faner.',true)}
      })
  }catch{status('Utkastkopien er ikke tilgjengelig i denne nettleseren.',true)}
}
const yearForm=$('newform')
let candidate=null
const shortDate=x=>x?x.split('-').reverse().join('.'):'–'
function yearSummary(){
  const a=candidate.arrangement
  $('yearName').textContent=a.navn+' · '+a.utgave+'. utgave · '+dato(a.dato,{dateStyle:'full'})
  $('yearDates').textContent='Påmelding '+shortDate(a.paameldingFra)+' – '+shortDate(a.paameldingTil)
  $('yearPrices').replaceChildren()
  for(const p of candidate.priser){
    const line=$el('div')
    line.append($el('span',p.navn+' · '+shortDate(p.fra)+' – '+shortDate(p.til)),$el('strong',(Number(p.pris)+Number(p.lisens))+' kr'))
    $('yearPrices').append(line)
  }
  $('yearError').textContent=''
}
function yearOptions(){
  const a=candidate.arrangement
  const from=$('yearFrom'),until=$('yearUntil')
  from.value=a.paameldingFra;until.value=a.paameldingTil
  from.required=until.required=true
  from.max=until.max=a.dato
  function periods(){
    $('periods').replaceChildren()
    candidate.priser.forEach(p=>{
      const box=$el('fieldset'),grid=$el('div','','grid')
      box.append($el('legend',p.navn+' · '+p.alder),grid)
      for(const [k,title] of [['fra','Fra'],['til','Til'],['pris','Pris uten lisens'],['lisens','Lisens']]){
        const label=$el('label',title),input=$el('input')
        input.type=['fra','til'].includes(k)?'date':'number'
        input.required=true;input.value=p[k]
        if(input.type==='number')input.min='0'
        else input.max=a.dato
        input.oninput=()=>{p[k]=input.type==='number'?Number(input.value):input.value;yearSummary()}
        label.append(input);grid.append(label)
      }
      $('periods').append(box)
    })
  }
  for(const [input,prop,k] of [[from,'paameldingFra','fra'],[until,'paameldingTil','til']]){
    input.onchange=()=>{
      if(!input.value)return
      for(const p of candidate.priser)if(p[k]===a[prop])p[k]=input.value
      a[prop]=input.value;periods();yearSummary()
    }
  }
  periods()
  const list=$('carry')
  list.replaceChildren()
  for(const r of candidate.distanser)list.append($el('div',r.navn+' · '+r.distanse+' · '+r.start))
  list.append($el('div','Sponsorer · '+((candidate.sponsorer||[]).map(s=>s.navn).join(', ')||'Ingen')))
  list.append($el('div','Program, kart, bilder og praktisk informasjon'))
  if(candidate.starttider?.length)list.append($el('div','Andre programposter · '+candidate.starttider.map(p=>p.tid+' '+p.tekst).join(', ')))
  yearSummary()
}
$('edition').onclick=()=>{
  yearForm.reset();candidate=null
  $('raceDate').min=(Number((data.arrangement.dato||original.arrangement.dato).slice(0,4))+1)+'-01-01'
  $('yearFields').hidden=$('yearCreate').disabled=true
  $('yearError').textContent=''
  yearForm.querySelector('details').open=false
  $('new').showModal();$('new').scrollTop=0
}
$('raceDate').oninput=()=>{
  const date=$('raceDate')
  $('yearFields').hidden=$('yearCreate').disabled=true
  candidate=null
  $('yearError').textContent=''
  if(!date.value||!date.validity.valid)return
  try{
    candidate=nyUtgave({...data,arrangement:{...data.arrangement,dato:data.arrangement.dato||original.arrangement.dato,utgave:data.arrangement.utgave||original.arrangement.utgave}},date.value)
    yearOptions()
    $('yearFields').hidden=$('yearCreate').disabled=false
  }catch(err){$('yearError').textContent=err.message}
}
yearForm.addEventListener('invalid',e=>{
  const details=e.target.closest('details')
  if(details)details.open=true
},true)
yearForm.onsubmit=e=>{
  e.preventDefault()
  if(!candidate||candidate.arrangement.dato!==$('raceDate').value)return
  candidate.lenker.paamelding=$('yearRegistration').value.trim()
  candidate.lenker.startliste=$('yearList').value.trim()
  const errors=kontroller(candidate,groups,problem).filter(x=>['priser','lenker','arrangement'].includes(x.g?.name))
  if(errors.length){
    if(errors.some(x=>x.g.name==='priser'||x.g.name==='arrangement'))yearForm.querySelector('details').open=true
    $('yearError').textContent=errors[0].text
    $('yearError').scrollIntoView({block:'nearest'})
    return
  }
  try{
    switchDraft({data:candidate,grunnlag},'Ny lokal utgave. Forrige utkast er lagret her. '+(candidate.lenker.paamelding?'Forsiden styres automatisk av datoene.':'Legg til felles påmeldingslenke under Lenker når den er klar.'))
    $('new').close()
  }catch{
    $('yearError').textContent='Kunne ikke lagre sikkerhetskopi og utkast. Sjekk lagringsplass og andre faner. Din gamle kladd er beholdt.'
  }
}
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
      if(problem(f,row[f.name]))issue(g,i,f.name,(g.list?(row.navn||i+1)+' · ':'')+f.label);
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

const api=github(), review=$('review')
let baseline={data:clone(original),sha:document.body.dataset.blob}
let previousContent=oppgraderFakta(oppgraderProgram(JSON.parse(document.body.dataset.previous)))
let refreshRequired=false
let generation=0, pending, sending=false, watching=0
const msg=(text,warn=false)=>{
  $('summary').textContent=text
  $('summary').classList.toggle('warn',warn)
}
window.addEventListener('storage',e=>{
  if(e.key===key||e.key===null){
    otherTab=true
    status('Utkastet ble endret i en annen fane. Ta vare på lokale endringer og last siden på nytt.',true)
    if(review.open&&!sending)review.close()
  }
})
$('store').onclick=()=>{if(save())status('Utkast lagret på denne enheten kl. '+new Date().toLocaleTimeString('nb-NO')+'. Ingen endringer er publisert.')}
const authKey='morothon:okt',pendingKey='morothon:innlogging'
const secure=window.top===window.self&&location.origin==='https://www.morothon.no'
let session=null,expiryTimer
function actionLabel(undo){
  if(!session)return 'Logg inn med GitHub'
  return refreshRequired?'Hent nyeste versjon':undo?'Gjenopprett og publiser':'Bekreft publisering'
}
function setSession(value){
  clearTimeout(expiryTimer)
  session=value?.until>Date.now()&&value?.ticket?value:null
  if(session){
    sessionStorage.setItem(authKey,JSON.stringify(session))
    expiryTimer=setTimeout(()=>setSession(null),session.until-Date.now())
  }else{
    try{sessionStorage.removeItem(authKey)}catch{}
  }
  $('who').textContent=session?'Innlogget som '+session.login:'Du kan lage utkast uten å logge inn.'
  $('login').textContent=session?'Logg ut':'Logg inn med GitHub'
  if(pending)$('send').textContent=actionLabel(pending.undo)
}
async function login(action){
  if(!secure){status('Åpne admin direkte på www.morothon.no for å logge inn.',true);return}
  if(!save())return
  $('login').disabled=$('send').disabled=true
  try{
    const {id}=await api.api('config')
    const {url,request}=await startLogin(id,action)
    sessionStorage.setItem(pendingKey,JSON.stringify(request))
    location.assign(url)
  }catch(err){
    if(review.open)$('failure').textContent=err.message
    else status(err.message,true)
    $('login').disabled=$('send').disabled=false
  }
}
$('login').onclick=async()=>{
  if(!session)return login('edit')
  const ticket=session.ticket
  setSession(null)
  status('Logget ut. Utkastet er fortsatt lagret lokalt.')
  try{await api.api('logout',{ticket})}catch{status('Logget ut lokalt. GitHub kunne ikke bekrefte avslutning av økten.',true)}
}
async function receive(){
  const params=new URLSearchParams(location.search)
  const callback=params.has('code')||params.has('error')
  if(callback)history.replaceState(null,'',location.pathname)
  if(!secure){$('login').disabled=true;return}
  try{
    if(!callback){setSession(JSON.parse(sessionStorage.getItem(authKey)));return}
    const request=JSON.parse(sessionStorage.getItem(pendingKey))
    sessionStorage.removeItem(pendingKey)
    const body=sjekkSvar(params,request)
    $('login').disabled=$('publish').disabled=$('undo').disabled=true
    $('who').textContent='Sjekker tilgang …'
    setSession(await api.api('login',body))
    if(['publish','undo'].includes(request.action))await prepare(request.action==='undo')
  }catch(err){setSession(null);status(err.message,true)}
  finally{$('login').disabled=$('publish').disabled=$('undo').disabled=false}
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
review.oncancel=e=>{if(sending)e.preventDefault()}
review.onclose=()=>{generation++;pending=null}

const display=v=>v==null||v===''?'(tomt)':typeof v==='object'?Object.values(v).filter(Boolean).join(' · '):String(v)
function showDiff(list,valg){
  $('changes').replaceChildren()
  for(const {path,from,to} of list){
    const g=groups.find(x=>x.name===path[0])
    const field=g?.fields.find(x=>x.name===path.at(-1))
    const title=[texts[path[0]]?.[0]||path[0],g?.list&&path.length>1&&(data[path[0]]?.[path[1]]?.navn||'Nr. '+(+path[1]+1)),field?.label].filter(Boolean)
    const box=$el('div','','diff')
    if(valg){
      const cb=$el('input')
      cb.type='checkbox'
      cb.onchange=()=>{
        const item=list.find(v=>v.path===path)
        if(cb.checked)valg.add(item);else valg.delete(item)
        $('reconcile').disabled=!valg.size
        $('reconcile').textContent='Se gjennom valgte endringer ('+valg.size+')'
      }
      const label=$el('label')
      label.append(cb,document.createTextNode(title.join(' · ')))
      box.append(label)
    }else box.append($el('strong',title.join(' · ')))
    const format=x=>Array.isArray(x)?x.map(display).join('\n'):display(x)
    box.append($el('div','Før · '+format(from)),$el('div',(valg?'Utkast':'Nå')+' · '+format(to)))
    $('changes').append(box)
  }
}
function issues(target,undo){
  const errors=kontroller(target,groups,(f,value)=>{
    const error=problem(f,value)
    if(error)return error
    if(value&&['image','file'].includes(f.type)&&!mediafiler.has(value))return 'Filen mangler. Last den opp i Pages CMS og last siden på nytt.'
    return ''
  })
  for(const {g,i,f,text} of errors){
    const title=texts[g.name][0]+' · '+text
    $('checks').append(undo?$el('p',title):button(title,()=>{review.close();choose(g,i,f)}))
  }
  if(errors.length)msg(undo?'Den gamle versjonen passer ikke lenger til dagens skjema.':'Rett feltene under før publisering. Trykk for å gå til feltet.',true)
  return errors.length
}
async function prepare(undo){
  if(sending||!save())return
  const id=++generation
  pending=null
  $('reviewTitle').textContent=undo?'Angre siste publisering':'Publiser på nettsiden'
  $('changes').replaceChildren()
  $('checks').replaceChildren()
  $('failure').textContent=''
  $('authorize').hidden=$('reconcile').hidden=true

  msg('Kontrollerer innholdet mot siste versjon …')
  review.showModal()
  review.scrollTop=0
  try{
    if(refreshRequired&&window.top===window.self&&location.origin==='https://www.morothon.no'){
      pending={undo}
      msg('En annen versjon ligger på GitHub. Hent den før du fortsetter. Dette publiserer ingenting.',true)
      $('authorize').hidden=false
      $('send').textContent=actionLabel(undo)
      return
    }
    const current=baseline
    if(id!==generation)return
    let target=undo?(previousContent||await api.forrige(current,session?.ticket)):clone(data)
    if(id!==generation)return
    if(undo&&issues(target,true))return
    let list=endringer(current.data,target)
    if(!list.length){
      msg('Ingen endringer å publisere. Utkastet er likt den innlastede versjonen.')
      return
    }
    const stale=!undo&&(!grunnlag||!lik(grunnlag,current.data))
    if(stale){
      const valgt=new Set()
      msg((grunnlag?'GitHub har nyere innhold. ':'Du har et eldre utkast. ')+'Kryss av for det du vil publisere. Andre felt beholder verdiene fra GitHub. Hele utkastet blir liggende lokalt.',true)
      showDiff(valgListe(current.data,target),valgt)
      $('reconcile').hidden=false
      $('reconcile').disabled=true
      $('reconcile').textContent='Velg endringer over'
      $('reconcile').onclick=()=>{
        if(id!==generation||!valgt.size)return
        target=velg(current.data,valgt)
        list=endringer(current.data,target)
        $('checks').replaceChildren()
        review.scrollTop=0
        if(issues(target,false))return
        ready()
      }
    }else if(undo||!issues(target,false))ready()
    function ready(){
      showDiff(list)
      pending={target,sha:current.sha,undo,partial:stale&&!lik(target,data)}
      $('reconcile').hidden=true
      if(window.top!==window.self || location.origin!=='https://www.morothon.no'){
        msg('Åpne www.morothon.no/admin/ direkte i en sikker fane for å publisere.',true)
        return
      }
      $('authorize').hidden=false
      $('send').textContent=actionLabel(undo)
      msg(undo?'Forrige versjon av løpsinnholdet publiseres på nytt. Lokale endringer beholdes i utkastet.':list.length+' '+(list.length===1?'endring blir synlig':'endringer blir synlige')+' på morothon.no når kontrollene er godkjent.')
    }
  }catch(err){if(id===generation)msg(err.message,true)}
}
$('publish').onclick=()=>prepare(false)
$('undo').onclick=()=>prepare(true)
function progress(text){
  const box=$('progress')
  box.hidden=false
  box.replaceChildren(document.createTextNode(text+' '))
  const a=$el('a','Følg publiseringen ↗')
  a.href='https://github.com/morothon-no/nettside/actions/workflows/nettside.yml'
  a.rel='noopener noreferrer';a.target='_blank'
  box.append(a)
}
async function monitor(commit,target){
  const id=++watching
  for(let i=0;i<20;i++){
    await new Promise(done=>setTimeout(done,9000))
    if(id!==watching)return
    try{
      const r=await fetch(base+'admin/?versjon='+commit+'&sjekk='+i,{cache:'no-store',signal:AbortSignal.timeout(8000)})
      if(!r.ok)continue
      const page=new DOMParser().parseFromString(await r.text(),'text/html')
      if(id===watching&&page.body.dataset.versjon===commit&&lik(JSON.parse(page.body.dataset.source),target)){
        progress('Publisert på morothon.no.');return
      }
    }catch{}
  }
  if(id===watching)progress('Endringen er lagret i GitHub, men er ennå ikke bekreftet på nettsiden. Ikke send på nytt. Velg «Følg publiseringen» for å sjekke status. Ved rødt kryss, del lenken til kjøringen med den som drifter siden.')
}
$('send').onclick=async()=>{
  if(!pending||sending)return
  if(window.top!==window.self || location.origin!=='https://www.morothon.no'){
    $('failure').textContent='Publisering er bare tilgjengelig direkte på www.morothon.no/admin/.';return
  }
  const {target,sha,undo,partial}=pending
  if(!save()){review.close();return}
  if(!session||session.until<=Date.now())return login(undo?'undo':'publish')
  const token=session.ticket
  sending=$('cancelPublish').disabled=$('send').disabled=true
  $('failure').textContent=''
  $('send').textContent='Sender til GitHub …'
  try{
    if(refreshRequired){
      const latest=await api.les('main',token)
      const prev=undo?oppgraderFakta(oppgraderProgram(await api.forrige(latest,token))):null
      baseline=latest
      previousContent=prev
      original=clone(latest.data)
      refreshRequired=false
      review.close()
      progress('Hentet nyeste innhold fra GitHub. Åpne kontrollen på nytt og velg endringene du vil beholde.')
      return
    }
    const commit=await api.publiser(target,sha,token,undo)
    previousContent=baseline.data
    baseline={data:clone(target),sha:commit.blob}
    original=clone(target)
    const dirty=partial||(undo&&!lik(data,grunnlag))
    if(!dirty){
      data=clone(target);grunnlag=clone(target)
      if(save())status('Lokalt utkast samsvarer med innholdet sendt til GitHub.')
      choose(active,-1,'',false)
    }else{
      grunnlag=null
      try{localStorage.removeItem(baseKey)}catch{}
      status('Hele utkastet er beholdt på enheten. Ved neste publisering velger du feltene på nytt.')
    }
    review.close()
    progress('Lagret i GitHub. Venter på at nettsiden skal bli oppdatert …')
    $('progress').scrollIntoView({block:'center'})
    monitor(commit.revision,target)
  }catch(err){
    if(err.status===401||err.status===403)setSession(null)
    if(err.conflict)refreshRequired=true
    $('failure').textContent=err.message
  }
  finally{
    sending=$('cancelPublish').disabled=$('send').disabled=false
    $('send').textContent=actionLabel(undo)
  }
}

receive()
