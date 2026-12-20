'use strict';
(async()=>{
 const $=id=>document.getElementById(id), cloud=window.SustraiCloud;
 const {systems,modes,normal,decode,matches,accepts,shuffle}=HBForms;
 const key='sustrai-adizkiak-v1',params=new URLSearchParams(location.search);
 const esc=s=>String(s??'').replace(/[<>"&']/g,c=>'&#'+c.charCodeAt(0)+';');
 const unique=a=>[...new Set(a)];
 const btn=(act,t,cl='')=>`<button type="button" class="${cl}" data-form="${esc(act)}">${t}</button>`;
 const option=(v,t,chosen)=>`<option value="${esc(v)}" ${v===chosen?'selected':''}>${esc(t)}</option>`;
 const fetchPage=async name=>{const r=await fetch('/baliabideak/'+name+'.json');if(!r.ok)throw Error();return r.json();};
 let forms,ready;
 try{
   const [a,b,ok]=await Promise.all([fetchPage('laguntzaileak'),fetchPage('trinkoak'),cloud.ready]);
   forms=[...a,...b].map(decode);ready=ok!==false&&cloud.canSaveStories();
 }catch{
   $('vfBody').innerHTML='Ezin izan dira taulak kargatu. <a href="/baliabideak/">Saiatu berriro</a>';return;
 }
 const byId=new Map(forms.map(x=>[x.id,x]));
 const trinkoak=unique(forms.filter(x=>x.tr).map(x=>x.group));
 let saved=new Set(),hard=new Set(),quiz=null,group=systems[0],mode=0,roles={},only='',hide=false,chunk=60;
 try{
   const data=JSON.parse(cloud.storage.getItem(key)||'{}');
   saved=new Set(data.saved?.filter(id=>byId.has(id)));hard=new Set(data.hard?.filter(id=>byId.has(id)));
 }catch{}
 function persist(){
   const value=JSON.stringify({saved:[...saved],hard:[...hard]});
   if(ready)cloud.storage.setItem(key,value);
   if(!ready||cloud.storage.getItem(key)!==value)$('vfOrigin').textContent='Saio honetan bakarrik gorde dira aldaketak.';
 }
 // Signed-in learners use the published release. A partial response cannot replace the offline edition.
 async function sync(){
   if(!cloud.user()||!ready)return;
   try{
     const query=offset=>cloud.client().from('hb_runtime_pilot_records')
       .select('ref:payload->>id,word:payload->>form')
       .eq('release_code','hb-1.2-e461f43').in('kind',['aux','synthetic'])
       .order('kind').order('record_id').range(offset,offset+749);
     const responses=await Promise.all([0,750,1500].map(query));
     const rows=responses.flatMap(r=>r.data||[]);
     if(new Set(rows.map(r=>r.ref)).size!==forms.length||rows.some(r=>!byId.has(r.ref)||!r.word))return;
     if(quiz)return;
     rows.forEach(r=>{const f=byId.get(r.ref);Object.assign(f,decode([r.ref,r.word,f.example,f.page]));});
     $('vfOrigin').textContent='HitzBira · Supabaserekin sinkronizatuta';
     if(!$('vfDetail').open)render();
   }catch{/* The verified snapshot works offline. */}
 }
 const q=()=>$('vfQuery').value.trim();
 const current=()=>forms.filter(x=>x.group===group&&x.mode===mode);
 const subset=()=>{
   if(q()||only){
     const rows=forms.filter(x=>(!only||(only==='saved'?saved:hard).has(x.id))&&matches(x,q()));
     return rows.sort((a,b)=>Number(normal(b.form)===normal(q()))-Number(normal(a.form)===normal(q())));
   }
   return current().filter(x=>x.roles.every((r,i)=>!roles[i]||r===roles[i]));
 };
 const caption=x=>x.names.map((role,i)=>role+' · '+x.roles[i]).join('   /   ');
 const ex=x=>x.example?`<blockquote>${esc(x.example).replace(/_{2,}/g,'<b>'+esc(x.form)+'</b>')}</blockquote>`:'';
 function render(){
   const list=subset(),global=!!(q()||only),tr=trinkoak.includes(group);
   $('vfFilters').hidden=global;
   $('vfFilters').innerHTML=`<div class="hb-row">${btn('aux','Laguntzaileak',tr?'':'is-on')}${btn('tr','Trinkoak',tr?'is-on':'')}</div>
   <div class="hb-row vf-select"><label>${tr?'Aditza':'Sistema'}<select id="vfGroup">${(tr?trinkoak:systems).map(x=>option(x,x,group)).join('')}</select></label>
   <label>Modua eta denbora<select id="vfMode">${modes.slice(0,tr?2:11).map((m,i)=>option(i,m,mode)).join('')}</select></label>
   ${(current()[0]?.names||[]).map((n,i)=>`<label>${n}<select data-role="${i}">${option('','Denak',roles[i])}${unique(current().map(x=>x.roles[i])).map(v=>option(v,v,roles[i])).join('')}</select></label>`).join('')}</div>`;
   $('vfTools').innerHTML=btn('clear','Taulak',global?'':'is-on')+btn('saved','★ Gordeak · '+saved.size,only==='saved'?'is-on':'')+btn('hard','Berrikusi · '+hard.size,only==='hard'?'is-on':'');
   $('vfCount').textContent=list.length+' adizki';
   $('vfActions').innerHTML=list.length?btn('hide',hide?'Erakutsi formak':'Ezkutatu formak')+btn('quiz','Praktikatu · '+Math.min(list.length,5),'hb-go'):'';
   $('vfBody').innerHTML=!list.length?`<p>${q()?'Ez dago bat datorren adizkirik. Saiatu adizki laburrago batekin.':only==='saved'?'Sakatu izarra zailak egiten zaizkizun adizkiak gordetzeko.':'Ez dago berrikusteko formarik aukeraketa honetan.'}</p>${btn('clear','Itzuli tauletara')}`:
   `<div class="vf-scroll" tabindex="0" role="region" aria-label="Adizkien taula"><table class="vf-table"><thead><tr>${(global?['Aditza · Modua','Pertsonak']:list[0].names).map(t=>'<th scope="col">'+t+'</th>').join('')}<th scope="col">Adizkia</th><th scope="col">Gorde</th></tr></thead><tbody>
   ${list.slice(0,chunk).map(x=>`<tr>${(global?[x.group+' · '+modes[x.mode],caption(x)]:x.roles).map(t=>'<td>'+esc(t)+'</td>').join('')}<td>${btn((hide?'reveal:':'open:')+x.id,hide?'Ikusi':esc(x.form),'vf-word')}</td><td><button type="button" class="vf-star" aria-label="Gorde · ${esc(caption(x))}" aria-pressed="${saved.has(x.id)}" data-form="save:${esc(x.id)}">${saved.has(x.id)?'★':'☆'}</button></td></tr>`).join('')}
   </tbody></table></div>${list.length>chunk?btn('more','Erakutsi gehiago') : ''}`;
 }
 const modal=$('vfDetail');
 function show(html){
   modal.innerHTML=`<div class="hb-row hb-apart"><span class="hb-kicker">Aditzak</span>${btn('close','Itxi ×')}</div>`+html;
   if(!modal.open)modal.showModal();
   modal.scrollTop=0;modal.querySelector('input')?.focus();
 }
 function detail(x){
   const same=forms.filter(v=>v.group===x.group&&String(v.roles)===String(x.roles));
   show(`<h2>${esc(x.form)}</h2><p>${esc(caption(x))}</p>${ex(x)}<h3>${esc(x.group)} · Alderatu</h3>
   <div class="vf-compare">${same.map(v=>btn('open:'+v.id,esc(modes[v.mode])+' <b>'+esc(v.form)+'</b>',v===x?'is-on':'')).join('')}</div>
   <div class="hb-row">${btn('table:'+x.id,'Ikusi taulan','hb-go')}${btn('save:'+x.id,saved.has(x.id)?'★ Gordeta':'☆ Gorde')}${x.page?`<a href="https://www.euskaltzaindia.eus/dok/euskera/11616.pdf#page=${parseInt(x.page,10)}" target="_blank" rel="noopener">Iturria · ${esc(x.page)}. or.</a>`:''}</div>`);
 }
 function start(list){
   if(!list.length)return;
   quiz={list:shuffle(list).slice(0,5),index:0,wrong:[],answered:false};ask();
 }
 function ask(){
   quiz.answered=false;
   const x=quiz.list[quiz.index];
   show(`<p>${quiz.index+1} / ${quiz.list.length} · ${esc(x.group)}</p><h2>${esc(modes[x.mode])}</h2><p><b>${esc(caption(x))}</b></p>
   ${x.example?'<blockquote>'+esc(x.example)+'</blockquote>':''}
   <form id="vfQuiz"><label>Idatzi adizkia<input autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60" required></label><button class="hb-go">Egiaztatu</button></form><div id="vfFeedback" role="status"></div>`);
 }
 modal.addEventListener('submit',e=>{
   e.preventDefault();if(!quiz||quiz.answered)return;
   const input=e.target.querySelector('input'),x=quiz.list[quiz.index];
   if(!input.value.trim())return;
   quiz.answered=true;
   const ok=accepts(x,input.value);
   if(ok)hard.delete(x.id);else{hard.add(x.id);quiz.wrong.push(x);}
   persist();input.disabled=true;e.target.querySelector('button').hidden=true;
   $('vfFeedback').innerHTML=`<p><b>${ok?'Bikain!':'Erantzuna'} · ${esc(x.form)}</b></p>${ex(x)}${btn('next',quiz.index+1===quiz.list.length?'Emaitzak':'Hurrengoa →','hb-go')}`;
   $('vfFeedback').querySelector('button').focus();
 });
 modal.addEventListener('close',()=>{quiz=null;render();});
 function reset(g=group,m=mode){
   group=g;mode=m;roles={};only='';$('vfQuery').value='';chunk=60;
 }
 document.addEventListener('click',e=>{
   const b=e.target.closest('[data-form]');if(!b)return;
   const [act,id]=b.dataset.form.split(':'),x=byId.get(id);
   if(act==='close')return modal.close();
   if(act==='open')return detail(x);
   if(act==='reveal'){b.textContent=x.form;b.dataset.form='open:'+id;return;}
   if(act==='table'){reset(x.group,x.mode);hide=false;roles={...x.roles};modal.close();}
   if(act==='save'){
     saved.has(id)?saved.delete(id):saved.add(id);persist();
     if(modal.open)return detail(x);
   }
   if(act==='hide')hide=!hide;
   if(act==='clear')reset();
   if(act==='more')chunk+=60;
   if(act==='tr'||act==='aux')reset(act==='tr'?trinkoak[0]:systems[0],0);
   if(['saved','hard'].includes(act)){reset();only=act;}
   if(act==='quiz')return start(subset());
   if(act==='retry')return start(quiz.wrong);
   if(act==='next'){
     if(++quiz.index<quiz.list.length)return ask();
     const total=quiz.list.length,correct=total-quiz.wrong.length;
     if(total===5)window.HBStudy?.finish('forms',{correct,total});
     return show(`<h2>${correct} / ${total} zuzen</h2>${quiz.wrong.map(v=>`<p>${esc(v.group)} · ${esc(modes[v.mode])}<br>${esc(caption(v))} → <b>${esc(v.form)}</b></p>`).join('')}
     <p>${total===5?'Gaurko praktika osatu duzu.':'Planeko urratsa osatzeko, egin bost adizkiko sorta bat.'}</p>
     <div class="hb-row">${quiz.wrong.length?btn('retry','Errepikatu hutsak','hb-go'):''}${btn('close','Itzuli taulara')}</div>`);
   }
   render();
 });
 $('vfFilters').addEventListener('change',e=>{
   const f=e.target;
   if(f.id==='vfGroup')reset(f.value,mode);else if(f.id==='vfMode')reset(group,+f.value);else roles[f.dataset.role]=f.value;
   render();
 });
 $('vfQuery').value=(params.get('q')||'').slice(0,70);
 $('vfQuery').oninput=()=>{chunk=60;render();};
 render();
 if(params.has('praktika')){
   const due=shuffle([...hard].map(k=>byId.get(k))).slice(0,5);
   const more=shuffle(forms.filter(x=>!hard.has(x.id)&&x.mode<2&&x.example));
   start([...due,...more.slice(0,5-due.length)]);
 }
 sync();
})();
