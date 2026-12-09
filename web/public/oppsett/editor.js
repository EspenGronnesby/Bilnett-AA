// Both clients edit the same portable document. Device preferences stay in the host.
const host = window.PresetHost
const key = 'rave.layouts.v1'
const root = document.querySelector('main')
const alertBox = document.querySelector('[role=alert]')
const param = new URLSearchParams(location.search)
const config = host ? JSON.parse(host.config()) : Object.fromEntries(param)
const names = {standard:'Standard',poster:'Musikkplakat',original:'Tidligere original',party:'Party-scene',lyrics:'Tekstfokus',cinema:'Filmvisning'}
const corners = {tl:'Øverst til venstre',tr:'Øverst til høyre',bl:'Nederst til venstre',br:'Nederst til høyre'}
// The app has one portrait layout plus Filmvisning; anything else from the website opens as «Tidligere original».
const layouts = side => side === 'landscape' ? ['standard','lyrics','party','cinema'] : host ? ['original','cinema'] : ['poster','original','lyrics','party','cinema']
// A damaged library must never leave an empty editor: start fresh instead.
function read(){
  try{
    const l=JSON.parse((host ? host.library() : localStorage.getItem(key)) || 'null')
    if(l&&Array.isArray(l.items))return {active:l.active??null,items:l.items.filter(x=>x&&typeof x.id==='string'&&x.preset&&typeof x.preset.name==='string'&&x.preset.portrait&&x.preset.landscape)}
  }catch{}
  return {active:null,items:[]}
}
let lib = read(), draft, editId, side, part, note
function persist() {
  const json = JSON.stringify(lib)
  if (host) host.save(json)
  else localStorage.setItem(key,json)
  list()
}
function el(tag,text,parent=root) {
  const e=document.createElement(tag)
  if(text!==null)e.textContent=text
  parent.append(e)
  return e
}
function btn(text,action,parent=root) {
  const b=el('button',text,parent); b.onclick=action; return b
}
function row(){const e=el('div',null);e.className='bar';return e}
function defaults(side) {
  return {base:config[side] || layouts(side)[0],cover:100,title:100,lyrics:Number(config.lyrics)||100,clock:100,showClock:config.clock==='true',corner:'tl',split:50}
}
function unique(name,id) {
  let n=name,i=2
  while(lib.items.some(x=>x.id!==id && x.preset.name===n)) n=name+' ('+i+++')'
  return n
}
function begin(p,id=null){
  draft=structuredClone(p);editId=id;side=config.side||'landscape';part='cover';note=''
  for(const s of ['portrait','landscape']) if(!layouts(s).includes(draft[s].base)){
    note=names[draft[s].base]+' vises som Tidligere original på Android. Valget beholdes for nettsiden.'
  }
  editor()
}
function list(){
  draft=null;root.replaceChildren();alertBox.textContent=''
  const bar=row()
  btn('Nytt oppsett',()=>begin({version:1,name:unique('Mitt oppsett'),portrait:defaults('portrait'),landscape:defaults('landscape')}),bar).className='primary'
  btn('Importer',()=>host ? host.pick() : document.querySelector('[type=file]').click(),bar)
  if(lib.active)btn('Bruk grunnoppsett',()=>{lib.active=null;persist()},bar)
  for(const {id,preset} of lib.items){
    const a=el('article',null);el('strong',preset.name+(preset.look?' · med innstillinger':'')+(id===lib.active?' · Aktivt':''),a)
    btn('Bruk',()=>{lib.active=id;persist()},a)
    btn('Rediger',()=>begin(preset,id),a)
    btn('Dupliser',()=>begin({...preset,name:unique(preset.name)}),a)
    btn('Del',()=>share(preset),a)
    btn('Slett',()=>{a.replaceChildren();el('strong','Slett «'+preset.name+'»?',a);btn('Slett oppsett',()=>{lib.items=lib.items.filter(x=>x.id!==id);if(lib.active===id)lib.active=null;persist()},a);btn('Avbryt',list,a)},a)
  }
}
function share(p){
  const json=JSON.stringify(p,null,2)
  if(host)return host.share(json)
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));a.download=p.name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
// Oppsett v2: innstillingene et oppsett husker. Samme regler som web/src/ui/presetLook.ts og LayoutPresets.kt (PresetLook).
const lookStyles=['scroll','words','karaoke','big','bass']
const fxKeys=['bolger_styrke','bolger_bredde','bolger_ofte','risting','strobe','blink','aura_utslag','aura_skarphet']
function cleanLook(o){
  if(!o||typeof o!=='object'||Array.isArray(o))return undefined
  const l={}
  if(lookStyles.includes(o.lyricsStyle))l.lyricsStyle=o.lyricsStyle
  for(const k of ['lyricsGlass','showLyrics','videoOn','koko'])if(typeof o[k]==='boolean')l[k]=o[k]
  if(Number.isInteger(o.dim)&&o.dim>=0&&o.dim<=100)l.dim=o.dim
  if(o.partyFx&&typeof o.partyFx==='object'&&!Array.isArray(o.partyFx)){
    const fx=Object.fromEntries(Object.entries(o.partyFx).filter(([k,v])=>fxKeys.includes(k)&&typeof v==='number'&&Number.isFinite(v)))
    if(Object.keys(fx).length)l.partyFx=fx
  }
  return Object.keys(l).length?l:undefined
}
function parseFile(text){
  const p=JSON.parse(text)
  if(p.version!==1||typeof p.name!=='string'||!p.name.trim()||p.name.length>80)throw Error()
  const out={version:1,name:unique(p.name.trim())}
  for(const s of ['portrait','landscape']){
    const v=p[s], allowed=s==='portrait'?['poster','original','lyrics','cinema','party']:layouts(s)
    if(!allowed.includes(v.base)||!Object.hasOwn(corners,v.corner)||typeof v.showClock!=='boolean')throw Error()
    const obj={base:v.base,corner:v.corner,showClock:v.showClock}
    for(const k of ['cover','title','lyrics','clock','split']){
      if(!Number.isInteger(v[k])||v[k]<(k==='split'?30:70)||v[k]>(k==='split'?70:150))throw Error()
      obj[k]=v[k]
    }
    out[s]=obj
  }
  const look=cleanLook(p.look)
  if(look)out.look=look
  return out
}
window.importPreset=text=>{try{begin(parseFile(text))}catch{alertBox.textContent='Kunne ikke lese oppsettet. Velg en gyldig Rave-fil (versjon 1).'}}
document.querySelector('[type=file]').onchange=async e=>{const f=e.target.files[0];if(f)window.importPreset(f.size<=65536?await f.text():'');e.target.value=''}
function select(label,options,value,change){
  const l=el('label',label),s=el('select',null,l)
  for(const [id,text] of Object.entries(options)){const o=el('option',text,s);o.value=id}
  s.value=value;s.onchange=()=>change(s.value)
}
function editor(){
  root.replaceChildren();alertBox.textContent=note
  const v=draft[side], tall=side==='portrait', cinema=v.base==='cinema'
  const label=el('label','Navn'),name=el('input',null,label);name.type='text';name.maxLength=80;name.value=draft.name;name.oninput=()=>draft.name=name.value
  const tabs=row();for(const [id,text] of [['landscape','Liggende'],['portrait','Stående']])btn(text,()=>{side=id;editor()},tabs).setAttribute('aria-pressed',String(side===id))
  const baseOptions=Object.fromEntries(layouts(side).map(k=>[k,names[k]]))
  if(!(v.base in baseOptions))baseOptions[v.base]=names[v.base]+' (på nett)'
  select('Grunnoppsett',baseOptions,v.base,k=>{v.base=k;editor()})
  const preview=el('div',null);preview.className='preview'+(tall?' tall':'')
  const hero=el('div',null,preview);hero.className='hero'
  const choose=k=>{part=k;editor()}
  const art=btn('',()=>choose('cover'),hero);art.className='art';art.setAttribute('aria-label','Cover');art.hidden=cinema
  const title=btn('Midnatt · Rave',()=>choose('title'),hero)
  const words=btn('Vi følger lyset',()=>choose('lyrics'),preview);words.className='words'
  const time=btn('22:48',()=>choose('clock'),preview);time.className='time';time.hidden=!v.showClock
  const l=el('label','Vis klokke'),check=el('input',null,l);check.type='checkbox';check.checked=v.showClock;check.onchange=()=>{v.showClock=check.checked;editor()}
  if(v.showClock)select('Plassering',corners,v.corner,k=>{v.corner=k;editor()})
  const fields={...(!cinema?{cover:'Cover'}:{}),title:'Tittel og artist',lyrics:'Sangtekst',...(v.showClock?{clock:'Klokke'}:{}),...(!cinema&&!(host&&(tall||v.base==='party'))?{split:'Plass til cover og tittel'}:{})}
  if(!(part in fields))part='title'
  select('Juster',fields,part,choose)
  const line=el('label',fields[part]),range=el('input',null,line),out=el('output',null,line)
  range.type='range';range.min=part==='split'?30:70;range.max=part==='split'?70:150;range.value=v[part]
  function paint(){
    const unit=tall?1.6:3
    hero.style.flex='0 0 '+v.split+'%';words.style.flex='1'
    art.style.width=v.cover*(v.base==='lyrics'?.12:.23)*unit+'px'
    title.style.fontSize=v.title*.14+'px';words.style.fontSize=v.lyrics*.13+'px';time.style.fontSize=v.clock*.12+'px'
    time.style[v.corner[0]==='t'?'top':'bottom']='4%';time.style[v.corner[1]==='l'?'left':'right']='4%'
    out.value=v[part]+' %'
  }
  range.oninput=()=>{v[part]=Number(range.value);paint()};paint()
  const actions=row();btn('Lagre',()=>{if(!draft.name.trim()){name.focus();return}
    draft.name=unique(draft.name.trim(),editId);const id=editId||(crypto.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2));const item={id,preset:draft}
    if(editId)lib.items=lib.items.map(x=>x.id===id?item:x);else lib.items.push(item)
    lib.active=id;persist()
  },actions).className='primary';btn('Avbryt',list,actions)
}
// Esc: first out of the edit, then out of the page (the website's sheet hears it via postMessage; inside an iframe
// its own key listener never sees keys typed here).
window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.target.closest?.('select'))return
  if(draft)list()
  else if(!host&&parent!==window)parent.postMessage({type:'rave-preset-escape'},location.origin)
})
window.addEventListener('storage',e=>{if(e.key===key){lib=read();if(!draft)list()}})
// Appen: delingen hentet nye oppsett (WebView får ingen storage-hendelse). Et åpent utkast beholdes.
window.presetsChanged=()=>{lib=read();if(!draft)list()}
list()
