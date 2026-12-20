'use strict';
const API_URL = "https://awdajwrzxceqazmaorxc.supabase.co";
const API_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF3ZGFqd3J6eGNlcWF6bWFvcnhjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM2MDcyMjUsImV4cCI6MjA4OTE4MzIyNX0.OjjmvIiGf020pF2Frie2wCPiVCAPO-uWWdzoN4nkwCQ";
const headers = {'apikey':API_KEY,'Authorization':'Bearer '+API_KEY};
const $ = id => document.getElementById(id);
const escapeHtml = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const GENRES = {iritzi_artikulua:'Iritzi-artikulua',gutuna:'Gutuna',gutun_irekia:'Gutun irekia',eskaera:'Eskaera',kexa:'Kexa',txostena:'Txostena',bestea:'Beste testu bat'};
let tasks=[], supports=[], selected=null, mode='training', started=false, elapsed=0, running=false, clockId=null, lastNotice=null;
let assistOpened = new Set();
let markerKit=null, savedKit=null, glossaryKit=null;
function refreshMarkedPrompt(){
  if(!selected||!markerKit)return;
  markerKit.fillSelectable($('contextText'), selected.context_eu, 'context');
  markerKit.fillSelectable($('instructionText'), selected.instruction_eu, 'instruction');
  const notes=Array.isArray(selected.official_material)?selected.official_material.filter(n=>n&&typeof n.text==='string'&&n.text.trim()):[];
  const grid=$('officialMaterialGrid');
  grid.querySelectorAll('.official-note-body').forEach((el,index)=>{
    const note=notes[index];
    if(note)markerKit.fillSelectable(el, note.text, 'official'+index);
  });
  const guidance=Array.isArray(selected.exam_guidance)?selected.exam_guidance:[];
  $('officialGuidanceList').querySelectorAll('li').forEach((li,index)=>{
    if(guidance[index])markerKit.fillSelectable(li, guidance[index], 'guidance'+index);
  });
  if(selected.source_excerpt_eu)markerKit.fillSelectable($('originalExcerptText'), selected.source_excerpt_eu, 'excerpt');
}
function notify(message){
  const el=$('toast'); el.textContent=message; el.hidden=false;
  if(lastNotice)clearTimeout(lastNotice);
  lastNotice=setTimeout(()=>el.hidden=true,4000);
}
function safeSource(input){
  try{const url=new URL(input);return url.protocol==='https:'&&url.hostname==='drive.google.com'?url.toString():null}catch{return null}
}
async function readTable(table,fields){
  const u=new URL(API_URL+'/rest/v1/'+table);
  u.searchParams.set('select',fields);
  u.searchParams.set('publication_status','eq.published');
  const response=await fetch(u,{headers:await window.SustraiCloud.headers(headers),cache:'no-store'});
  if(!response.ok)throw Error('Ezin izan dira atazak kargatu ('+response.status+').');
  const values=await response.json();
  if(!Array.isArray(values))throw Error('Zerbitzariaren erantzuna ez da egokia.');
  return values;
}
const draftKey=()=>selected?'sustrai-writer-c1:'+selected.slug+':'+mode:'';
function loadDraft(){try{return window.SustraiCloud.storage.getItem(draftKey())||''}catch{return ''}}
function saveDraft(){if(!selected)return;try{window.SustraiCloud.storage.setItem(draftKey(),$('draft').value);$('saveState').textContent=window.SustraiCloud.user()?'Hodeira bidaltzen…':'Gordeta gailu honetan'}catch{$('saveState').textContent='Ezin izan da automatikoki gorde'}}
function countWords(text){return (text.trim().match(/[\p{L}\p{N}]+(?:['’·-][\p{L}\p{N}]+)*/gu)||[]).length}
function updateWordCount(){
  const words=countWords($('draft').value),min=selected?.min_words??null;
  $('wordCounter').textContent=words+' hitz';
  $('wordTarget').textContent=min?'Gutxienekoa: '+min+' hitz':'Gutxienekoa: ez zehaztua';
  $('wordCounter').classList.toggle('achieved',min!==null&&words>=min);
  $('copyDraft').disabled=!$('draft').value.trim();
  $('downloadDraft').disabled=!$('draft').value.trim();
}
function selectTaskBySlug(slug){
  const item=tasks.find(t=>t.slug===slug);
  if(!item)return;
  selected=item;
  $('writingTitle').textContent=item.title_eu;
  $('promptHeading').textContent=item.title_eu;
  $('taskMeta').replaceChildren();
  const noteTotal=Array.isArray(item.official_material)?item.official_material.length:0;
  const chips=[item.org_code,item.exam_reference,GENRES[item.genre]||item.genre,noteTotal?noteTotal+' jatorrizko datu':null,item.min_words?item.min_words+' hitz gutxienez':null,item.recommended_minutes?item.recommended_minutes+' min':null].filter(Boolean);
  for(const x of chips){const el=document.createElement('span');el.textContent=x;$('taskMeta').append(el)}
  const link=safeSource(item.source_url);
  $('sourceLink').hidden=!link;
  if(link)$('sourceLink').href=link;
  const notes=Array.isArray(item.official_material)?item.official_material.filter(n=>n&&typeof n.text==='string'&&n.text.trim()):[];
  $('officialMaterialSection').hidden=!notes.length;
  $('officialMaterialCount').textContent=notes.length?'('+notes.length+' testu)':'';
  const grid=$('officialMaterialGrid');grid.replaceChildren();
  notes.forEach((note,index)=>{
    const card=document.createElement('blockquote');
    card.className='official-note';
    const idx=document.createElement('span');
    idx.className='official-note-index';
    idx.textContent='JATORRIZKO DATUA '+(index+1);
    const body=document.createElement('div');
    body.className='official-note-body';
    card.append(idx,body);
    grid.append(card);
  });
  $('originalExcerpt').hidden=!item.source_excerpt_eu;
  $('originalExcerpt').open=false;
  const guidance=Array.isArray(item.exam_guidance)?item.exam_guidance:[];
  $('officialGuidance').hidden=guidance.length===0;
  $('officialGuidance').open=guidance.length>0;
  $('officialGuidanceList').replaceChildren(...guidance.map(()=>{let li=document.createElement('li');return li}));
  refreshMarkedPrompt();
  $('draft').disabled=false;if($('twCopy'))$('twCopy').disabled=false;
  $('draft').value=loadDraft();
  $('timerToggle').disabled=false;
  $('clearDraft').disabled=false;
  elapsed=0;running=false;
  updateClock();
  $('timeGuidance').textContent=item.recommended_minutes?item.recommended_minutes+' min gomendatuak':'Denbora-muga: ez egiaztatua';
  updateWordCount();
  renderSupports(); renderList();
  window.SustraiEskema?.setTask(item,mode);
  window.SustraiReview?.setTask(item,mode);
  savedKit?.refresh();glossaryKit?.refresh();
  try{sessionStorage.setItem('sustrai-writer-last',slug)}catch{}
}
function renderList(){
  const selectedOrg=$('sourceFilter').value,selectedGenre=$('genreFilter').value;
  const search=$('taskSearch').value.toLocaleLowerCase('eu').trim();
  const filtered=tasks.filter(t=>(selectedOrg==='all'||t.org_code===selectedOrg)
    &&(selectedGenre==='all'||t.genre===selectedGenre)
    &&(!search||[t.title_eu,t.exam_reference,t.context_eu].some(v=>String(v||'').toLocaleLowerCase('eu').includes(search))));
  $('catalogCount').textContent=filtered.length+' / '+tasks.length+' ataza';
  const list=$('taskList');list.replaceChildren();
  if(!filtered.length){list.textContent='Ez dago atazarik iragazki honekin.';return}
  for(const task of filtered){
    const btn=document.createElement('button');btn.type='button';btn.className='task-card'+(task.slug===selected?.slug?' selected':'');
    btn.setAttribute('aria-pressed',String(task.slug===selected?.slug));
    btn.innerHTML='<span class="small">'+escapeHtml(task.org_code)+' · '+escapeHtml(task.exam_reference)+'</span><strong>'+escapeHtml(task.title_eu)+'</strong><span class="task-genre">'+escapeHtml(GENRES[task.genre]||task.genre)+'</span>';
    btn.onclick=()=>{selectTaskBySlug(task.slug);if(window.SustraiStage)window.SustraiStage.opened(task.slug);else try{const url=new URL(window.location.href);url.searchParams.set('ataza',task.slug);window.history.replaceState(null,'',url.toString())}catch{}};
    list.append(btn);
  }
}
function supportSection(kind,target){
  const support=supports.find(s=>s.prompt_id===selected?.id&&s.support_kind===kind);
  const box=$(target);box.replaceChildren();
  for(const item of (Array.isArray(support?.items)?support.items:[])){
    const el=document.createElement('div');el.className='support-item';
    if(kind==='lexicon')el.innerHTML='<strong>'+escapeHtml(item.expression)+'</strong><p>'+escapeHtml(item.example)+'</p>'+(item.nuance_eu?'<small>'+escapeHtml(item.nuance_eu)+'</small>':'');
    if(kind==='structures')el.innerHTML='<strong>'+escapeHtml(item.function_eu)+'</strong><p>'+escapeHtml(item.example)+'</p>'+(item.usage_note_eu?'<small>'+escapeHtml(item.usage_note_eu)+'</small>':'');
    if(kind==='planning')el.innerHTML='<p><span class="index">'+escapeHtml(item.step)+'.</span>'+escapeHtml(item.instruction)+'</p>';
    box.append(el);
  }
  if(!box.childElementCount)box.textContent='Ez dago gai honetarako laguntza zehatzik oraingoz.';
}
function renderSupports(){
  for(const id of ['planningDetails','lexiconDetails','structuresDetails'])$(id).open=false;
  assistOpened=new Set();
  $('helpBadge').textContent='Laguntzarik erabili gabe';
  $('supportReady').hidden=mode==='simulation';
  $('simulationHelp').hidden=mode!=='simulation';
  const auditNotice=$('supportAuditNote');
  if(auditNotice)auditNotice.hidden=!selected||mode==='simulation'||!supports.some(s=>s.prompt_id===selected.id&&String(s.source_note||'').includes('behin-behineko'));
  if(!selected)return;
  supportSection('planning','planningSupport');
  supportSection('lexicon','lexiconSupport');
  supportSection('structures','structuresSupport');
}
function setMode(next){
  if(next===mode)return;
  if(selected)saveDraft();
  mode=next;
  $('trainingMode').classList.toggle('active',next==='training');
  $('simulationMode').classList.toggle('active',next==='simulation');
  $('trainingMode').setAttribute('aria-pressed',String(next==='training'));
  $('simulationMode').setAttribute('aria-pressed',String(next==='simulation'));
  $('modeNote').textContent=next==='simulation'?'Simulazioa: idazki autonomoa, hizkuntza-laguntzarik gabe.':'Entrenamendua: ideiak, hiztegia eta egiturak nahi duzunean ireki.';
  $('draft').value=loadDraft();
  updateWordCount();renderSupports();
  window.SustraiEskema?.setMode(next);
  if(selected)window.SustraiReview?.setTask(selected,next);
  glossaryKit?.refresh();
  if(next==='simulation')notify('Simulazioan laguntzak ezkutuan daude.');
}
function formatClock(seconds){const m=Math.floor(seconds/60),s=seconds%60;return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
function setFocusMode(on){
  document.body.classList.toggle('focus-mode',!!on);
  const exit=$('exitFocus');
  if(exit)exit.hidden=!on;
}
function updateClock(){
  $('timerDisplay').textContent=formatClock(elapsed);
  $('timerToggle').textContent=running?'Gelditu':'Hasi';
  setFocusMode(running);
}
function toggleTimer(){
  if(!selected)return;
  running=!running;
  updateClock();
  notify(running?'Kontzentrazio-modua: kronometroa martxan':'Kronometroa geldituta');
}
function startClock(){clockId=setInterval(()=>{if(!running)return;elapsed++;updateClock();if(selected?.recommended_minutes&&elapsed===selected.recommended_minutes*60)notify('Gomendatutako denbora amaitu da.')},1000)}
async function copyDraft(){
  if(!selected||!$('draft').value.trim())return;
  try{await navigator.clipboard.writeText($('draft').value);notify('Testua kopiatu da.')}
  catch{notify('Ezin izan da kopiatu. Hautatu testua eskuz.')}
}
function downloadDraft(){
  if(!selected||!$('draft').value.trim())return;
  const title='HitzBira · IDAZLANA\n'+selected.org_code+' · '+selected.exam_reference+'\n'+selected.title_eu+'\n\n';
  const blob=new Blob([title+$('draft').value],{type:'text/plain;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='sustrai-'+selected.slug+'.txt';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function clearDraft(){
  if(!selected||!$('draft').value.trim())return;
  if(!confirm('Ziur zaude idazlan hau ezabatu nahi duzula? Ezin da desegin.'))return;
  $('draft').value='';saveDraft();updateWordCount();notify('Zirriborroa ezabatu da.');
}
async function start(){await window.SustraiCloud.ready;
  markerKit=window.SustraiMarker?.createMarkerKit({
    storageKey:'sustrai-writer-marks',
    getScope:()=>selected?selected.slug:'none',
    onChange:refreshMarkedPrompt
  });
  markerKit?.setup();
  savedKit=window.SustraiStudy?.saved({
    root:$('savedDrafts'),eyebrow:'ZURE IDAZLANAK',title:'Gordetako idazlanak',noun:'idazlana',
    saveLabel:'Gorde idazlan hau',loadLabel:'Editorean ireki',
    note:'Gorde ataza honetarako idazten duzun bertsio bakoitza, geroago ikusi eta zure aurrerapena alderatzeko.',
    emptyList:'Oraindik ez duzu idazlanik gorde ataza honetan.',emptyMessage:'Idatzi zerbait gorde aurretik.',
    key:()=>selected?'sustrai-writer-saved:'+selected.slug:null,
    capture:()=>{const text=$('draft').value.trim();return text?{text:text.slice(0,20000),words:countWords(text),mode}:null},
    meta:item=>[(item.words||0)+' hitz',item.mode==='simulation'?'Simulazioa':'Entrenamendua'],
    view:item=>{const p=document.createElement('p');p.className='study-text';p.textContent=item.text||'';return p},
    isDirty:item=>{const now=$('draft').value.trim();return !!now&&now!==item.text},
    load:item=>{$('draft').value=item.text||'';saveDraft();updateWordCount();$('draft').focus()},
    notify
  });
  // Personal notes are a help, so they stay out of a simulation.
  glossaryKit=window.SustraiStudy?.glossary({root:$('glossaryPanel'),key:()=>selected&&mode!=='simulation'?'sustrai-glossary:writing:'+selected.slug:null,notify});
  $('sourceFilter').onchange=renderList;
  $('genreFilter').onchange=renderList;
  $('taskSearch').oninput=renderList;
  $('trainingMode').onclick=()=>setMode('training');
  $('simulationMode').onclick=()=>setMode('simulation');
  const initialCounts=new Map();
  $('draft').addEventListener('input',()=>{
    const k=draftKey();
    if(k&&!initialCounts.has(k))initialCounts.set(k,countWords(loadDraft()));
    updateWordCount();saveDraft();
    if(k&&countWords($('draft').value)-initialCounts.get(k)>=30){
      initialCounts.set(k,Infinity);
      window.HBStudy?.finish('writing');
    }
  });
  $('copyDraft').onclick=copyDraft;$('downloadDraft').onclick=downloadDraft;
  $('timerToggle').onclick=toggleTimer;$('clearDraft').onclick=clearDraft;
  if($('exitFocus'))$('exitFocus').onclick=()=>{running=false;updateClock();notify('Kontzentrazio-modua itxita')};
  for(const id of ['planningDetails','lexiconDetails','structuresDetails']){
    $(id).addEventListener('toggle',()=>{if(!$(id).open||!selected||mode==='simulation')return;assistOpened.add(id);$('helpBadge').textContent=assistOpened.size+' laguntza-atal irekita';});
  }
  startClock();
  try{
    const [raw,supportData]=await Promise.all([
      readTable('sr_writing_prompts','id,slug,organism_id,level,exam_reference,title_eu,genre,audience_eu,context_eu,instruction_eu,exam_guidance,min_words,recommended_minutes,source_url,source_section,source_status,official_material,source_excerpt_eu,source_excerpt_kind'),
      readTable('sr_writing_supports','prompt_id,support_kind,version,items,is_official,source_note')
    ]);
    const mapping={'IVAP':'IVAP','HABE':'HABE'};
    // The organization IDs are obtained through the existing published catalog, never inferred from slug.
    const organismData=await (async()=>{const response=await fetch(API_URL+'/rest/v1/sr_organisms?select=id,code',{headers});if(!response.ok)throw Error('Erakundeak ezin izan dira irakurri');return response.json()})();
    const organizations=new Map(organismData.map(x=>[x.id,x.code]));
    tasks=raw.filter(x=>organizations.has(x.organism_id)).map(x=>({...x,org_code:organizations.get(x.organism_id)})).sort((a,b)=>a.org_code.localeCompare(b.org_code)||b.exam_reference.localeCompare(a.exam_reference)||a.title_eu.localeCompare(b.title_eu,'eu'));
    supports=supportData.filter(x=>!x.is_official).sort((a,b)=>Number(b.version||0)-Number(a.version||0));
    $('taskList').setAttribute('aria-busy','false');
    if(!tasks.length)throw Error('Oraindik ez dago idazlanik argitaratuta.');
    let previous;try{previous=sessionStorage.getItem('sustrai-writer-last')}catch{}
    let requested=null,requestedMode=null;try{const params=new URLSearchParams(window.location.search);requested=params.get('ataza');requestedMode=params.get('mode')}catch{}
    const org=new URLSearchParams(location.search).get('org');
    const matches=tasks.filter(t=>t.org_code===org);
    if(matches.length)$('sourceFilter').value=org;
    const pool=matches.length?matches:tasks;
    const startSlug=pool.find(t=>t.slug===requested)?.slug||pool.find(t=>t.slug===previous)?.slug||pool[0].slug;
    selectTaskBySlug(startSlug);
    if(requestedMode==='simulation')setMode('simulation');
    window.SustraiStage?.init({breakpoint:850,open:slug=>{selectTaskBySlug(slug);return selected?.slug===slug},title:()=>selected?.title_eu||''});
  }catch(error){
    $('taskList').setAttribute('aria-busy','false');
    $('taskList').textContent=error.message||'Ezin izan da kargatu.';
    notify('Arazoa atazak kargatzean. Freskatu orria.');
    console.error(error);
  }
}
start();

// Copy explicitly into a separate draft, preserving the original timed task.
$('twCopy')?.addEventListener('click',()=>{
 if(!selected)return;
 if(mode==='simulation'&&!confirm('Simulaziotik irten eta kopia bat tailerrean ireki nahi duzu?'))return;
 const cloud=window.SustraiCloud;
 const title=selected.title_eu||'Idazlana',prompt=[selected.context_eu,selected.instruction_eu].filter(Boolean).join('\n\n'),body=$('draft').value;
 let outline={};
 try{outline=JSON.parse(cloud.storage.getItem('sustrai-outline-v1:'+selected.slug+':'+mode)||'{}')||{};}catch{}
 const notes=[outline.audience,outline.goal,outline.thesis,...(outline.ideas||[]).map(r=>[r.idea,r.reason].filter(Boolean).join(' · ')),...Object.values(outline.route||{})].filter(Boolean).join('\n');
 if(body.length>24000||prompt.length>6000||notes.length>18000||title.length>150)return notify('Testua luzeegia da. Ireki tailerra eta itsatsi zatika.');
 const id=crypto.randomUUID();
 try{
   sessionStorage.setItem('hb-writing-'+id,JSON.stringify({user:cloud.user()?.id||'guest',data:{title,prompt,body,notes,min:selected.min_words,base:countWords(body)}}));
   saveDraft();location.assign('/idazlanak/tailerra/?kopia='+id);
 }catch{notify('Ezin izan da kopia egin. Kopiatu testua eta itsatsi tailerrean.');}
});
