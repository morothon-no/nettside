import {planvalg,valgtLoype} from './planvalg.mjs'
import {dato} from './season.mjs'
import {iLoype,km,total} from './punkter.mjs'
import {passering,verdi,klokke,varighet} from './planmodell.mjs'
import hoyder from '../innhold/stigning.json' with {type:'json'}

const $=s=>document.getElementById(s)
const set=(s,v)=>$(s).textContent=v
const press=(s,val)=>$(s).setAttribute('aria-pressed',String(val))
const bind=(s,f)=>$(s).addEventListener('click',f)

function startPlan(oppsett){
 if(new URLSearchParams(location.search).get('utkast')==='1'){
  try{
   const d=JSON.parse(localStorage.getItem('morothon:utkast:v1'))
   const v=d&&planvalg(d)
   if(v){
    const a=d.arrangement
    document.querySelector('.eyebrow').textContent='Utkast · '+a.sted+' · '+dato(a.dato,{dateStyle:'long'})
    document.title='Min løpsplan · Utkast '+a.dato.slice(0,4)
    oppsett.dataset.valg=JSON.stringify(v);oppsett.dataset.sted=a.sted
    oppsett.dataset.base+='?utkast=1'
    document.querySelector('.brand').href=oppsett.dataset.base
    for(const id of ['kort','lang']){
     const b=document.createElement('b');b.textContent=v[id].navn
     $(id).replaceChildren(v[id].distanse+' ',b)
    }
   }
  }catch{document.querySelector('.eyebrow').textContent='Kunne ikke lese utkastet. Viser gjeldende løpsplan.'}
 }
 const valg=JSON.parse(oppsett.dataset.valg)
 const maal=oppsett.dataset.sted
 const routes={}
 for(const k of ['kort','lang']){
  const {pf,hi}=hoyder[k]
  const pts=iLoype(k).map(p=>[p.navn,p.type,p[k]])
  const dist=total(k)
  pts.push([maal,'mål',dist])
  routes[k]={n:valg[k].navn,dist,up:Math.round(pf.at(-1)[2]),pts,pf,hi}
 }
 const goals={lang:150,kort:90}
 let id,r,m,start,highlight=false
 const at=(x,j)=>verdi(r.pf,x,j)
 const progress=x=>passering(r.pf,x,goals[id])
 const time=t=>klokke(start+t)
 const defaultPoint=()=>r.pts.find(([n])=>n===(id==='lang'?'Torjusheia':'Lundeheia'))?.[2]??0
const icon=t=>'<svg class="ico" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><use href="#'+t+'"/></svg>'
function paint(){
 const el=$('chart'),w=el.clientWidth,h=el.clientHeight;if(!w||!h)return
 const top=id==='lang'?250:200, X=v=>+(v*w/r.dist).toFixed(2),Y=z=>+(h-z*h/top).toFixed(2),x=X(m),y=Y(at(m,1)),gold='#ffcc66'
 const path=r.pf.map(([a,z],i)=>(i?'L':'M')+X(a)+','+Y(z)).join('')
 const grid=[0,50,100,150,200].filter(k=>k<top),step=id==='lang'?5000:2500,labels=[0,step,2*step,3*step,r.dist]
 const d=r.hi[0],a=X(d),b=X(d+1000)
 el.innerHTML='<defs><linearGradient id="grade" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#1bf2d2" stop-opacity=".68"/><stop offset="1" stop-color="#1bf2d2" stop-opacity=".09"/></linearGradient><clipPath id="zone"><rect x="'+a+'" y="0" width="'+(b-a)+'" height="'+h+'"/></clipPath></defs>'+
 grid.map(k=>'<path d="M0 '+Y(k)+'H'+w+'" stroke="#bce9ed" stroke-opacity=".3" stroke-dasharray="2 4"/>').join('')+
 '<path fill="url(#grade)" d="'+path+'L'+w+' '+h+' H0Z"/><path stroke="#2df3d8" stroke-width="2.25" fill="none" d="'+path+'"/><rect x="'+a+'" width="'+(b-a)+'" height="'+h+'" fill="'+gold+'" opacity="'+(highlight?'.28':'.13')+'"/><path clip-path="url(#zone)" d="'+path+'" fill="none" stroke="'+gold+'" stroke-width="3"/>'+
 r.pts.map(([n,t,k])=>'<circle cx="'+X(k)+'" cy="'+Y(at(k,1))+'" r="4" fill="'+(t==='fjell'?gold:t==='mål'?'#fff':'#6fcbff')+'" stroke="#05262b" stroke-width="1.5"/>').join('')+
 '<g id="pin"><path d="M0 0V'+h+'" stroke="#fff" stroke-dasharray="4 4"/><circle r="10" fill="white" opacity=".3"/><circle r="6" fill="#06363b" stroke="white" stroke-width="3"/></g>'
 $('ticks').innerHTML=grid.map(v=>'<span class="axis y" style="bottom:'+v*100/top+'%">'+v+'</span>').join('')+labels.map(v=>'<span class="axis x" style="left:'+v*100/r.dist+'%">'+(v===0?'Start':v===r.dist?'Mål':(v/1000).toString().replace('.',','))+'</span>').join('')
 pin()
}
function pin(){
 const g=$('pin');if(!g)return
 g.setAttribute('transform','translate('+m/r.dist*$('chart').clientWidth+' 0)')
 const pos=$('chart').clientHeight*(1-at(m,1)/(id==='lang'?250:200))
 g.querySelectorAll('circle').forEach(el=>el.setAttribute('cy',pos))
}
function update(){
 const p=r.pts.find(v=>v[2]===m),vann=r.pts.find(v=>v[1]==='vann'&&v[2]>m)
 const label=highlight?'Mest stigning':m===0?'Start på stadion':p?(p[1]==='mål'?'Mål på stadion':p[0]):'I løypa'
 set('place',label);set('km',km(m));set('alt',Math.round(at(m,1))+' m');set('left',Math.round(r.pf.at(-1)[2]-at(m,2))+' m')
 const delta=x=>x<100?'under 100 m':km(x)
 set('next',highlight?'Ca. '+time(progress(r.hi[0]))+'–'+time(progress(r.hi[0]+1000))+' gjennom denne kilometeren.':vann?'Neste drikkestasjon om '+delta(vann[2]-m)+' · '+vann[0]+'.':m===r.dist?'Her er du i mål.':delta(r.dist-m)+' igjen til mål på '+maal+'.')
 set('eta',highlight?'+'+r.hi[1]+' m':(m===0?'Kl. ':'Ca. kl. ')+time(progress(m)))
 $('scrub').value=m;$('scrub').setAttribute('aria-valuetext',label+' · '+km(m)+' · '+$('left').textContent+' opp igjen · '+$('eta').textContent)
 r.pts.forEach((pt,i)=>press('pt'+i,pt[2]===m))
 press('climb',highlight);pin()
}
function timings(){
 set('goal',varighet(goals[id]));set('finish',time(goals[id]))
 const tider=valg[id].tider
 tider.forEach(t=>press('start'+t,start===t))
 $('hint').hidden=!(goals[id]>180&&start>tider[0])
 set('tidlig',klokke(tider[0]))
 $('minus').disabled=goals[id]<=(id==='lang'?60:25)
 $('plus').disabled=goals[id]>=480
 r.pts.forEach((pt,i)=>{
  const t=progress(pt[2])
  set('tm'+i,time(t));set('el'+i,varighet(t)+' fra start')
 })
 update()
}
function choose(k){
 id=k;r=routes[id];m=defaultPoint();highlight=false
 const tider=valg[id].tider
 if(!tider.includes(start))start=tider.at(-1)
 $('starter').replaceChildren(...tider.map(t=>{
  const b=document.createElement('button')
  b.id='start'+t
  b.textContent=klokke(t)
  b.onclick=()=>{start=t;timings()}
  return b
 }))
 $('tilbake').href=oppsett.dataset.base+'#'+id
 const url=new URL(location.href)
 if(url.searchParams.get('loype')!==id){
  url.searchParams.set('loype',id)
  history.replaceState(null,'',url)
 }
 press('kort',id==='kort');press('lang',id==='lang')
 set('route',r.n+'  /  '+km(r.dist)+' GPS  ·  '+r.up+' m opp')
 set('climbtext',km(r.hi[0]).replace(' km','')+'–'+km(r.hi[0]+1000)+'  ·  ca. '+r.hi[1]+' m opp')
 $('scrub').max=r.dist
 $('rows').innerHTML=r.pts.map(([n,t,x],i)=>'<button class="row" id="pt'+i+'"><span class="icon '+t+'">'+icon(t)+'</span><span class="name"><span id="navn'+i+'"></span><small>'+km(x)+' · '+({vann:'Drikke',fjell:'Topp',mål:'Mål'})[t]+'</small></span><span class="when"><span id="tm'+i+'"></span><small id="el'+i+'"></small></span></button>').join('')
 r.pts.forEach((pt,i)=>set('navn'+i,pt[0]))
 r.pts.forEach((pt,i)=>bind('pt'+i,()=>{m=pt[2];highlight=false;paint();update();if(innerWidth<=800&&!matchMedia('print').matches)$('route').scrollIntoView({block:'start'})}))
 timings();paint()
}
bind('kort',()=>choose('kort'));bind('lang',()=>choose('lang'))
bind('plus',()=>{goals[id]+=5;timings()});bind('minus',()=>{goals[id]-=5;timings()})
bind('climb',()=>{highlight=!highlight;m=highlight?r.hi[0]+500:defaultPoint();paint();update()})
$('scrub').oninput=e=>{m=+e.target.value;if(highlight){highlight=false;paint()}update()}
$('scrub').onkeydown=e=>{
 const diff={ArrowLeft:-100,ArrowDown:-100,ArrowRight:100,ArrowUp:100,PageUp:1000,PageDown:-1000}[e.key]
 if(diff){e.preventDefault();$('scrub').value=m+diff;$('scrub').oninput(e)}
}
bind('print',()=>window.print())
const params=new URLSearchParams(location.search)
choose(valgtLoype(params.get('loype'),params.get('utkast')==='1',['kort','lang']))
new ResizeObserver(paint).observe($('graph'))
window.addEventListener('beforeprint',paint)
}
if(new URLSearchParams(location.search).get('utkast')==='1'){
 import('./tilgang.mjs').then(async({sjekkUtkast})=>{
   if(!await sjekkUtkast()){location.replace(import.meta.env.BASE_URL+'admin/');return}
   if($('oppsett'))startPlan($('oppsett'))
 })
}else if($('oppsett'))startPlan($('oppsett'))
