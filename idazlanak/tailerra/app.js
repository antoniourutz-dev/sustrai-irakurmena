'use strict';
(async()=>{
 const $=id=>document.getElementById(id),cloud=window.SustraiCloud;
 const T=HBText,B=HBTailBank,bank=new Map(B.map(x=>[x.code,x])),prefix='sustrai-tailerra-doc-',progress='sustrai-tailerra-practice';
 const params=new URLSearchParams(location.search);
 const esc=s=>String(s??'').replace(/[<>"&']/g,c=>'&#'+c.charCodeAt(0)+';');
 const uid=()=>crypto.randomUUID(),date=t=>new Date(t).toLocaleDateString('eu-ES');
 const btn=(act,text,cls='')=>`<button type="button" class="${cls}" data-tw="${esc(act)}">${esc(text)}</button>`;
 const field=(k,name,v,max=150,area=0,attrs='')=>`<label>${esc(name)}${area?`<textarea id="tw-${k}" rows="${area}" maxlength="${max}" ${attrs}>${esc(v)}</textarea>`:`<input id="tw-${k}" value="${esc(v)}" maxlength="${max}" ${attrs}>`}</label>`;
 const value=k=>$('tw-'+k)?.value||'';
 const root=$('twView'),notice=$('twNotice'),tabs=$('twTabs');
 const definitions={mine:'Nire idazlanak',new:'Idazlan berria',errors:'Nire akatsak',practice:'Entrenamendua',groups:'Taldeak'};
 let page='',doc=null,exercise,attempt='',selection=null,busy=false,teacher=false,network=false;
 const notes=new Map(),docs=new Map(),practised={};
 let groups=[],owned=[],submissions=[];
 const status=(s='')=>{notice.textContent=s;notice.hidden=!s;if(s)notice.scrollIntoView({block:'nearest'});};
 const parse=(key,fallback)=>{try{return JSON.parse(cloud.storage.getItem(key))||fallback;}catch{return fallback;}};
 const set=(key,v)=>{
   if(!cloud.canSaveStories())return false;
   const data=JSON.stringify(v);
   if(data.length>245000)return false;
   cloud.storage.setItem(key,data);
   return cloud.storage.getItem(key)===data;
 };
 await cloud.ready;
 const user=cloud.user(),db=cloud.client(),enabled=!!user&&cloud.canSaveStories();
 const own=d=>d.owner_id===user?.id;
 const submitted=d=>!!d?.owner_id;
 const mine=()=>submissions.filter(own);
 const inbox=()=>submissions.filter(d=>!own(d));
 const local=()=>[...docs.values()].sort((a,b)=>b.updated-a.updated);
 const find=id=>docs.get(id)||submissions.find(d=>d.id===id);
 const get=async result=>{const r=await result;if(r.error)throw r.error;return r.data;};
 async function refresh(){
   if(!enabled)return;
   try{
     const [roster,role,works]=await Promise.all([
       get(db.rpc('sr_my_groups')),get(db.rpc('sr_is_teacher')),
       get(db.from('sr_tailerra').select('*').order('created_at',{ascending:false}).limit(300))
     ]);
     groups=roster||[];submissions=works||[];teacher=!!role;
     if(teacher)owned=await get(db.from('sr_groups').select('id,name,join_code').eq('teacher_id',user.id).eq('archived',false));
     network=true;
   }catch{network=false;}
 }
 function start(view,html){
   page=view;selection=null;status();
   if(teacher)definitions.teacher='Irakaslea';
   tabs.innerHTML=Object.entries(definitions).map(([k,v])=>btn(k,v,k===view?'is-on':'')).join('');
   root.innerHTML=html;
   $('twAccess').textContent=!cloud.canSaveStories()?'Ezin da gorde. Deskargatu lana irten aurretik.':!user?'Gonbidatua · Zirriborroak gailu honetan gordetzen dira.':!network?'Ezin izan dira taldeak eta bidalketak kargatu. Saiatu berriro.':'Zure kontua · Zuk hautatutako bertsioa bakarrik bidaliko zaio irakasleari.';
 }
 function openDraft(data={}){
   doc={title:'',body:'',notes:'',prompt:'',signature:'',marks:[],teacher_note:'',base:0,...data,id:uid(),updated:Date.now()};
   edit();
 }
 function persist(){
   if(!doc||submitted(doc))return;
   doc.updated=Date.now();docs.set(doc.id,doc);
   const saved=set(prefix+doc.id,doc);
   if($('twSync'))$('twSync').textContent=!saved?'Ezin izan da gorde. Deskargatu Word fitxategia.':user?'Sinkronizazioa aktibo':'Gailuan gordeta';
   if(!saved)status('Ezin izan da gorde. Deskargatu Word fitxategia irten aurretik.');
 }
 function item(d){
   const state=d.status|| (d.marks.length?'Berrikusita':'Zirriborroa');
   const name=submitted(d)&&!own(d)?d.student_label+' · ':'';
   return `<article class="tw-item"><div><small>${esc(name)}${date(d.updated||d.created_at)} · ${T.words(d.body)} hitz · ${esc(state)}${d.previous||d.parent_id?' · Bertsio berria':''}</small>
   <h3>${esc(d.title||'Izenbururik gabe')}</h3></div><div class="hb-row">${btn('open:'+d.id,d.status==='itzulita'?'Ikusi zuzenketa':'Ireki','hb-go')}${submitted(d)?'':btn('delete:'+d.id,'Ezabatu')}</div></article>`;
 }
 const importBox=()=>`<details class="hb-fold"><summary>Inportatu dokumentua edo itsatsi testua</summary>
   <p>DOCX, Word 97–2003 (.doc) edo TXT · 5 MB gehienez. Zure nabigatzailean irakurriko da. Egiaztatu izenburua, enuntziatua, gorputza eta sinadura.</p>
   <label>Aukeratu dokumentua<input id="twFile" type="file" accept=".docx,.doc,.txt"></label>
   ${field('paste','Edo itsatsi hemen','',50000,4)}${btn('parse','Banatu atalak')}</details>`;
 function home(){
   doc=null;
   const drafts=local(),rows=mine(),pending=rows.filter(d=>d.status==='itzulita'&&!rows.some(v=>v.parent_id===d.id)&&!drafts.some(v=>v.previous===d.id));
   start('mine',`<div class="hb-row hb-apart"><h2>Nire idazlanak</h2>${btn('refresh','Eguneratu')}</div>
    ${pending.length?`<div class="hb-oat"><b>Berridazteko prest</b>${pending.map(item).join('')}</div>`:''}
    ${drafts.length?drafts.map(item).join(''):`<p>Hasi lehenengo paragrafoarekin. Irakurri ozen, aukeratu hobetu nahi duzun esaldi bat eta idatzi berriro.</p>`}
    <div class="hb-row">${btn('new','Idazten hasi →','hb-go')}<a href="/idazlanak/">IVAP eta HABEko atazak →</a></div>
    ${importBox()}${rows.length?'<h2>Bidalketak</h2>'+rows.map(item).join(''):''}`);
 }
 function display(d){
   return `<div class="tw-paper">${T.segments(d).map(s=>s.m?`<u>${esc(s.text)}</u> <ins>${esc(s.m.correction)}</ins>`:esc(s.text)).join('')}</div>`;
 }
 function annotations(d,change=false){
   return (d.marks||[]).map((m,i)=>`<article class="hb-oat"><small>${esc(m.code)} · ${esc(bank.get(m.code)?.label_eu)}</small><p>${esc(m.quote)} → <strong>${esc(m.correction)}</strong></p><p>${esc(m.note||bank.get(m.code)?.hint_eu)}</p>
     ${change?btn('remove:'+i,'Kendu'):btn('try:'+m.code,'Landu adibide batekin')}</article>`).join('');
 }
 function compare(d){
   const prev=find(d.previous||d.parent_id);
   if(!prev)return '';
   return `<details class="hb-fold" open><summary>Aurreko bertsioa · ${T.words(prev.body)} hitz</summary>${display(prev)}<p>${esc(prev.teacher_note)}</p>${annotations(prev)}</details>`;
 }
 function metrics(){
   const p=T.paragraphs(doc.body),n=T.words(doc.body);
   $('twWords').textContent=n+' hitz'+(doc.min?' · Helburua '+doc.min:'')+' · '+p.length+' paragrafo';
   $('twParts').textContent=p.length?'Paragrafoak · '+p.join(' / '):'Sinadura, enuntziatua eta eskema ez dira zenbatzen.';
 }
 function edit(){
   const parent=mine().find(x=>x.id===doc.parent_id),prev=find(doc.previous);
   start('new',`<div class="hb-row hb-apart"><h2>${prev?'Berridatzi':'Idatzi'}</h2><small id="twSync" role="status">${docs.has(doc.id)?'Zirriborroa':'Gordetze automatikoa'}</small></div>
   <div class="tw-grid"><section>
   ${field('title','Izenburua',doc.title)}
   <details class="hb-fold" ${doc.prompt||doc.notes?'open':''}><summary>Enuntziatua eta eskema</summary>
     ${field('prompt','Zer egin behar duzu?',doc.prompt,6000,4,parent?'readonly':'')}
     ${field('notes','Norentzat? Zein da ideia nagusia? Nola arrazoituko duzu?',doc.notes,18000,4)}
   </details>
   ${field('body','Zure testua',doc.body,24000,12,'lang="eu" spellcheck="true"')}
   <b id="twWords" aria-live="polite"></b><small id="twParts"></small>
   ${field('signature','Agurra eta sinadura · zenbaketatik kanpo',doc.signature,160)}
   <div class="hb-row">${btn('review','Berrikusi →','hb-go')}${btn('word','Word (.docx)')}${btn('mine','Itzuli')}</div></section>
   <aside>${compare(doc)}
    <div class="hb-oat"><h3>Irakurlearen begietatik</h3><p>Lehen paragrafoan argi dago zure asmoa? Lotu bigarren ideia adibide zehatz batekin.</p>
    <p>Hautatu adizki bat testuan eta bilatu tauletan.</p>${btn('lookup','Aditzak kontsultatu ↗')}</div>
    <details class="hb-fold"><summary>Ideiak lotzeko</summary><p>Arrazoia · izan ere<br>Kontrastea · hala ere<br>Ondorioa · horregatik<br>Gehitzeko · horrez gain</p></details>
    <a href="/gramatika/" target="_blank" rel="noopener">Gramatika ↗</a></aside></div>`);
   metrics();
 }
 function open(d){
   if(!d)return home();
   doc=d;
   if(!submitted(d)&&!d.marks.length&&!d.teacher_note&&!d.reviewed)return edit();
   if(submitted(d)&&!own(d)&&d.status!=='itzulita')return correct();
   const returned=d.status==='itzulita',localDoc=!submitted(d);
   const next=local().find(x=>x.previous===d.id)||mine().find(x=>x.parent_id===d.id);
   const available=groups.filter(g=>!d.parent_id||find(d.parent_id)?.group_id===g.id);
   const sent=d.sent&&mine().find(x=>x.id===d.sent);
   const canRevise=localDoc||(returned&&own(d));
   start(!localDoc&&!own(d)?'teacher':'mine',`<small>${T.words(d.body)} hitz · ${esc(d.status||'Norberaren berrikuspena')}</small>
   <h2>${esc(d.title||'Idazlana')}</h2>${d.prompt?`<details class="hb-fold"><summary>Enuntziatua</summary><p>${esc(d.prompt)}</p></details>`:''}
   <div class="tw-grid"><section>${display(d)}<p>${esc(d.signature)}</p>${compare(d)}</section>
   <aside><h3>Zuzenketak · ${d.marks.length}</h3><p>${esc(d.teacher_note||(!canRevise?'Irakaslearen erantzunaren zain.':''))}</p>${annotations(d)}
   ${canRevise?btn(next?'open:'+next.id:'revise',next?'Ireki hurrengo bertsioa':'Berridatzi →','hb-go'):''}</aside></div>
   <div class="hb-row">${btn('word','Word (.docx)')}${localDoc?btn('review','Oharrak editatu'):''}${btn(!localDoc&&!own(d)?'teacher':'mine','Itzuli')}</div>
   ${localDoc?(sent?btn('open:'+sent.id,'Ikusi bidalketa'):available.length?`<details class="hb-fold"><summary>Irakasleari bidali</summary><p>Taldeko irakasleak enuntziatua, testua eta sinadura jasoko ditu. Bidalitako bertsioa ezin da aldatu.</p><label>Taldea<select id="tw-group">${available.map(g=>`<option value="${esc(g.id)}">${esc(g.name)} · ${esc(g.teacher)}</option>`).join('')}</select></label>${btn('send','Bidali bertsio hau','hb-go')}</details>`:btn('groups','Irakaslearekin lan egin →')):''}`);
 }
 function correct(){
   const staff=submitted(doc);
   if(staff){
     if(!notes.has(doc.id))notes.set(doc.id,{...doc,marks:[]});
     doc=notes.get(doc.id);
   }
   start(staff?'teacher':'mine',`<div class="hb-row hb-apart"><h2>${staff?esc(doc.student_label):'Berrikusi testua'}</h2><small>${T.words(doc.body)} hitz</small></div>
    <h3>${esc(doc.title)}</h3><p>${esc(doc.prompt)}</p>
    ${staff&&doc.status==='bidalita'?btn('accept','Hasi zuzenketa','hb-go'):''}
    <div class="tw-grid"><section>
    ${field('source','Hautatu hobetu nahi duzun zatia eta sakatu «Markatu».',doc.body,24000,12,'readonly')}
    <div class="hb-row">${btn('mark','Markatu','hb-go')}${btn('lookup','Aditzak ↗')}</div>
    <div id="twMarks">${annotations(doc,true)}</div>${compare(doc)}</section>
    <aside><div id="twMark" class="hb-oat" hidden>
      <b id="twQuote"></b><label>Akats mota<select id="tw-code">${B.map(r=>`<option value="${r.code}">${r.code} · ${esc(r.label_eu)}</option>`).join('')}</select></label>
      <p id="twHint"></p>${field('correction','Proposamena','',500)}${field('note','Azalpena','',1000,3)}
      ${btn('annotate','Gehitu zuzenketa','hb-go')}</div>
    ${field('teacher_note',staff?'Azken iruzkina':'Zer aldatuko duzu hurrengo bertsioan?',doc.teacher_note,2500,4)}
    ${staff?'<p>Itzuli arte, oharrak orri hau zabalik dagoen bitartean bakarrik gordeko dira.</p>':''}
    <div class="hb-row">${btn(staff?'return':'done',staff?'Itzuli ikasleari':'Ikusi bertsioa','hb-go')}${btn(staff?'teacher':doc.marks.length?'revise':'edit',staff?'Itzuli':doc.marks.length?'Berridatzi':'Jarraitu idazten')}</div></aside></div>`);
 }
 function errorList(){
   const stats=B.map(r=>({...r,marks:[...mine(),...local()].flatMap(d=>d.marks.filter(m=>m.code===r.code))})).sort((a,b)=>b.marks.length-a.marks.length);
   const recommended=stats.find(r=>r.marks.length&&!practised[r.code])||stats[0];
   start('errors',`<h2>Nire akatsak</h2><p>Zuk eta irakasleak markatutako zatiak bildu ditugu. Aukeratu alderdi bat gaur lantzeko.</p>
   <div class="hb-row">${btn('try:'+recommended.code,'Hasi hemen · '+recommended.label_eu,'hb-go')}<a href="/baliabideak/">Aditzen taulak →</a></div>
   ${stats.map(r=>`<details class="hb-fold"><summary>${esc(r.label_eu)} · ${r.marks.length} marka · ${practised[r.code]||0} ariketa eginda</summary><p>${esc(r.hint_eu)}</p>
     ${r.marks.map(m=>`<p>${esc(m.quote)} → <b>${esc(m.correction)}</b></p>`).join('')||'<p>'+esc(r.example_eu)+'</p>'}${btn('try:'+r.code,'Praktikatu')}</details>`).join('')}`);
 }
 function train(code,index){
   const r=bank.get(code)||B.find(x=>x.code==='LOK');
   const i=(index??practised[r.code]??0)%r.items.length;
   exercise={r,i};attempt='';
   const [task,source]=r.items[i];
   start('practice',`<div class="tw-grid"><section><small>${esc(r.label_eu)} · ${i+1} / ${r.items.length}</small><h2>Hobetu esaldi bat</h2>
   <p>${esc(task)}</p><blockquote>${esc(source)}</blockquote>
   ${field('answer','Zure bertsioa','',2500,5)}
   <div id="twAnswer">${btn('answer','Alderatu ereduarekin','hb-go')}</div></section>
   <aside><div class="hb-oat"><h3>Pista bat behar duzu?</h3><details><summary>Ikusi pista</summary><p>${esc(r.hint_eu)}</p></details>
   ${r.code==='AD-LAG'?'<a href="/baliabideak/">Aditzak landu →</a>':''}</div>
   <label>Landu beste gai bat<select id="tw-topic">${B.map(t=>`<option value="${t.code}" ${t===r?'selected':''}>${esc(t.label_eu)}</option>`).join('')}</select></label>
   ${doc?btn('open:'+doc.id,'Itzuli idazlanera'):''}</aside></div>`);
 }
 function roster(){
   start('groups',`<h2>Nire taldeak</h2>${!enabled?`<p>Saioa hasi talde batean sartzeko eta idazlanak bidaltzeko. Bakarka, konturik gabe ere praktika dezakezu.</p>${btn('login','Saioa hasi','hb-go')}`:
    `<p>Kodearekin bat eginez gero, irakasleak zure izena, helbide elektronikoa, jarduera eta aurrerapena ikusi ahalko ditu. Tailerreko zirriborroak pribatuak dira.</p>
    ${groups.map(g=>`<div class="tw-item"><b>${esc(g.name)} · ${esc(g.teacher)}</b>${btn('leave:'+g.id,'Taldetik irten')}</div>`).join('')}
    ${field('join','Irakaslearen kodea','',20)}${btn('join','Sartu taldean','hb-go')}`}
    ${doc?btn('open:'+doc.id,'Itzuli idazlanera'):''}`);
 }
 function panel(){
   if(!teacher)return;
   start('teacher',`<div class="hb-row hb-apart"><h2>Irakaslearen panela</h2>${btn('refresh','Eguneratu')}</div>
    ${owned.map(g=>`<p>${esc(g.name)} · <b>${esc(g.join_code)}</b></p>`).join('')}
    <details class="hb-fold" ${owned.length?'':'open'}><summary>Talde berria</summary>${field('name','Izena','',80)}${btn('create','Sortu eta lortu kodea')}</details>
    <h3>Zuzentzeko</h3>${inbox().filter(d=>d.status!=='itzulita').map(item).join('')||'<p>Ez dago bidalketa berririk.</p>'}
    <details class="hb-fold"><summary>Itzulitako lanak</summary>${inbox().filter(d=>d.status==='itzulita').map(item).join('')}</details>`);
 }
 function imported(data){
   if(!data.body.trim()||data.body.length>24000||data.prompt.length>6000||data.notes.length>18000||data.title.length>150)return status('Berrikusi dokumentua eta itsatsi gorputza bakarrik. Gehienez 24.000 karaktere.');
   openDraft({...data,base:T.words(data.body)});
   status('Egiaztatu banaketa. Sinadura eta eskema ez dira zenbatzen. Aldatu testua edo sakatu «Berrikusi» gordetzeko.');
 }
 async function action(act,id){
   switch(act){
   case 'mine':home();break;
   case 'new':openDraft();break;
   case 'open':open(find(id));break;
   case 'edit':doc.reviewed=false;edit();break;
   case 'groups':roster();break;
   case 'teacher':panel();break;
   case 'refresh':await refresh();page==='teacher'?panel():home();break;
   case 'errors':errorList();break;
   case 'practice':case 'try':train(id);break;
   case 'parse':imported(T.parse(value('paste')));break;
   case 'login':cloud.openLogin('login');break;
   case 'word':await T.download({...doc,author:doc.student_label||cloud.profile()?.display_name||''});break;
   case 'delete':
     if(docs.has(id)&&confirm('Ezabatu zirriborro hau? Bidalitako bertsioak mantenduko dira.')){
       cloud.storage.removeItem(prefix+id);docs.delete(id);home();
     }break;
   case 'review':
     if(!T.words(doc.body))return status('Idatzi testua lehenik.');
     if(!doc.title.trim())doc.title=doc.body.trim().split('\n')[0].slice(0,74);
     persist();correct();break;
   case 'done':
     doc.reviewed=true;persist();
     if(T.words(doc.body)-doc.base>=30)window.HBStudy?.finish('writing');
     if(doc.previous&&find(doc.previous)?.body.trim()!==doc.body.trim()&&T.words(doc.body)>=5)window.HBStudy?.finish('rewrite');
     open(doc);break;
   case 'revise':{
     if(!submitted(doc))persist();
     const old=doc;
     openDraft({title:old.title,prompt:old.prompt,notes:old.notes||'',body:old.body,signature:old.signature,min:old.min,base:T.words(old.body),previous:old.id,parent_id:submitted(old)?old.id:old.parent_id});
     break;
   }
   case 'lookup':{
     const box=$('tw-body')||$('tw-source');
     const term=box.value.slice(box.selectionStart,box.selectionEnd).trim();
     window.open('/baliabideak/'+(/^[\p{L}-]{1,35}$/u.test(term)?'?q='+encodeURIComponent(term):''),'_blank','noopener');break;
   }
   case 'mark':{
     const box=$('tw-source');selection=T.mark(doc.body,box.selectionStart,box.selectionEnd,doc.marks);
     if(!selection)return status('Hautatu gehienez 500 karaktere paragrafo berean, aurreko markak ukitu gabe.');
     $('twQuote').textContent=selection.quote;$('twMark').hidden=false;
     $('twHint').textContent=bank.get(value('code')).hint_eu;$('tw-correction').focus();break;
   }
   case 'annotate':{
     if(!selection||!value('correction').trim())return status('Idatzi proposamena.');
     if(doc.marks.length>=100)return status('Gehienez 100 marka.');
     const code=value('code');
     doc.marks.push({...selection,code,correction:value('correction').trim(),note:value('note').trim()||bank.get(code).hint_eu});
     doc.marks.sort((a,b)=>a.start-b.start);
     selection=null;$('twMark').hidden=true;$('tw-correction').value='';$('tw-note').value='';
     persist();$('twMarks').innerHTML=annotations(doc,true);break;
   }
   case 'remove':doc.marks.splice(+id,1);persist();$('twMarks').innerHTML=annotations(doc,true);break;
   case 'answer':{
     const [,,model,why]=exercise.r.items[exercise.i];
     attempt=value('answer').trim();
     if(!attempt)return status('Saiatu zure bertsioa idazten lehenik.');
     $('tw-answer').readOnly=true;
     $('twAnswer').innerHTML=`<h3>Eredu posible bat</h3><blockquote>${esc(model)}</blockquote><p>${esc(why)}</p><p>Zer aldatu duzu? Alderatu bi bertsioak.</p><div class="hb-row">${btn('learnt','Ulertu dut','hb-go')}${btn('again','Berriro saiatu')}</div>`;
     $('twAnswer').scrollIntoView({block:'nearest'});break;
   }
   case 'again':train(exercise.r.code,exercise.i);break;
   case 'learnt':{
     if(!attempt)return;
     const r=exercise.r;attempt='';practised[r.code]=(practised[r.code]||0)+1;
     const saved=set(progress,practised);
     window.HBStudy?.finish('rewrite');
     $('twAnswer').innerHTML=`<h3>Ariketa eginda</h3><p>Orain erabili ikasitakoa zure testuan.</p><div class="hb-row">${doc?btn('open:'+doc.id,'Itzuli idazlanera','hb-go'):btn('new','Idazten hasi','hb-go')}${btn('try:'+(r.items.length===1?B[(B.indexOf(r)+1)%B.length].code:r.code),'Hurrengo ariketa')}</div>`;
     if(!saved)status('Saio honetarako bakarrik.');break;
   }
   case 'join':
     if(!value('join').trim()||!await get(db.rpc('sr_join_group',{p_code:value('join')})))return status('Egiaztatu taldearen kodea.');
     await refresh();roster();break;
   case 'leave':
     if(!confirm('Taldetik irten? Irakasleak ezingo ditu zure bidalketak ireki edo zuzendu.'))return;
     await get(db.from('sr_group_members').delete().eq('user_id',user.id).eq('group_id',id));
     await refresh();roster();break;
   case 'create':
     if(!value('name').trim())return status('Idatzi taldearen izena.');
     await get(db.from('sr_groups').insert({name:value('name').trim()}));await refresh();panel();break;
   case 'send':{
     if(!doc.title.trim()){status('Idatzi izenburua bidali aurretik.');return;}
     if(doc.parent_id&&find(doc.parent_id)?.body.trim()===doc.body.trim())return status('Aldatu testua berriz bidali aurretik.');
     if(doc.sent||!value('group')||!confirm('Bidali bertsio hau hautatutako taldeko irakasleari?'))return;
     const {title,body,prompt,signature,parent_id}=doc;
     const result=await get(db.from('sr_tailerra').insert({title,body,prompt,signature,parent_id:parent_id||null,group_id:value('group')}).select().single());
     doc.sent=result.id;persist();submissions.unshift(result);open(result);break;
   }
   case 'accept':case 'return':{
     const finish=act==='return';
     if(finish&&(!doc.marks.length&&!doc.teacher_note.trim()))return status('Gehitu iruzkin bat edo zuzenketa bat.');
     if(finish&&!confirm('Itzuli zuzenketa ikasleari? Ezingo duzu gero aldatu.'))return;
     const changes=finish?{status:'itzulita',marks:doc.marks,teacher_note:doc.teacher_note}:{status:'zuzentzen'};
     const result=await get(db.from('sr_tailerra').update(changes).eq('id',doc.id).eq('status',doc.status).select().single());
     Object.assign(find(doc.id),result);
     if(finish){notes.delete(doc.id);panel();}else{doc.status=result.status;correct();}
     break;
   }
   }
 }
 root.addEventListener('input',e=>{
   const k=e.target.id.slice(3);
   if(!doc||!['body','title','prompt','notes','signature','teacher_note'].includes(k))return;
   doc[k]=e.target.value;
   if(k==='body')doc.reviewed=false;
   if(k==='body')metrics();
   persist();
 });
 root.addEventListener('change',async e=>{
   if(e.target.id==='tw-code')$('twHint').textContent=bank.get(value('code')).hint_eu;
   if(e.target.id==='tw-topic')train(value('topic'));
   if(e.target.id==='twFile'&&e.target.files[0]){
     try{const data=await T.read(e.target.files[0]);if(e.target.isConnected)imported(data);}catch(err){status(err.message);}
   }
 });
 $('twApp').addEventListener('click',async e=>{
   const b=e.target.closest('button[data-tw]');if(!b||busy)return;
   busy=true;status();b.disabled=true;
   try{await action(...b.dataset.tw.split(':'));}
   catch(err){status(err.code==='23505'?'Bertsio hau dagoeneko bidalita dago. Eguneratu zerrenda.':'Ezin izan da ekintza burutu. Egiaztatu konexioa eta baimenak, eta saiatu berriro.');}
   finally{busy=false;b.disabled=false;if(!b.isConnected&&root.getBoundingClientRect().top<0)tabs.scrollIntoView({block:'start'});}
 });
 for(const key of cloud.studyKeys().filter(k=>k.startsWith(prefix))){
   const d=parse(key,null);
   if(d&&d.id===key.slice(prefix.length)&&typeof d.body==='string'&&Array.isArray(d.marks))docs.set(d.id,d);
 }
 const done=parse(progress,{});
 for(const r of B)if(Number.isSafeInteger(done[r.code])&&done[r.code]>=0)practised[r.code]=done[r.code];
 await refresh();
 const copy=params.get('kopia');
 if(copy&&/^[\da-f-]{36}$/.test(copy)){
   const key='hb-writing-'+copy;
   let d;
   try{d=JSON.parse(sessionStorage.getItem(key));sessionStorage.removeItem(key);}catch{}
   if(d&&d.user===(user?.id||'guest')){
     openDraft(d.data);persist();history.replaceState(null,'','?lana='+doc.id);
   }else{home();status('Ezin izan da kopia ireki. Jatorrizko zirriborroa Idazmenean dago.');}
 }else if(params.has('lana'))open(find(params.get('lana')));
 else if(params.has('praktika'))train(params.get('praktika'));
 else if(params.has('berria'))openDraft();
 else if(params.has('irakaslea')&&teacher)panel();
 else home();
})();
