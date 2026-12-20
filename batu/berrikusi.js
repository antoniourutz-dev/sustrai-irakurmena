'use strict';
// A separate editorial view. Reviewer drafts never update a task, a grade or the shared catalogue.
function HBReviewRows(s){
 const out=[],cues={
  pick:'Bi aukerak txandaka irakurri. Bigarrena ere onargarria al da testuinguru honetan?',
  write:'Eman beste erantzun posible bat. Nahikoa zehatza al da eskatutako forma?',
  open:'Egiaztatu ereduak eskaria betetzen duela. Zer beste bertsio onartuko zenuke?',
  rewrite:'Egiaztatu egitura berria, informazioaren fokua eta esanahia. Zer aldaera geratu da kanpoan?',
  case:'Begiratu nork nori hitz egiten dion. Bigarren erantzunak eragozpenari heltzen dio?'
 };
 const alerts={'17.72':'Enuntziatua falta da kontsultatutako alean. HitzBiraren ordezko jarduera da.','20.4':'Kontsultatutako gakoa osatu gabe dago. Aztertu eredua bereziki.','15.44':'Iritzi irekia da. Begiratu kontrako jarrerak ere baduen tokia.'};
 for(const b of s.hari.books){
   const add=(id,ref,kind,title,question,model,why,url,topic,choices=[])=>{
     const flag=alerts[ref]||'';
     out.push({id,ref,num:b.num,lv:b.lv,kind,title,question,model,why,url,topic,choices,flag,cue:cues[kind]})
   };
   for(const t of [...b.list,...b.extra]){
     const kind=t.rewrite?'rewrite':t.type;
     add(t.id,t.ref,kind,t.title,t.prompt,t.type==='open'?t.answer:t.model,t.why,'#ariketak/'+t.ref,t.topic,t.wrong?[t.answer,t.wrong].sort():[])
   }
   for(const w of s.volumes.find(x=>x.num===b.num).items){
     for(const j of [0,1]){
       const frame=j?w.frame:w.sentence;
       const [whole,ans,bad]=frame.match(/\[([^~\]]+)(?:~([^\]]+))?\]/);
       add(w.id+(j?'.2':''),b.num+' · L'+w.n+(j?'b':'a'),j?'write':'pick',w.name,(j?w.instruction+'\n':'')+frame.replace(whole,'_____'),frame.replace(whole,ans),j?w.note:w.why,'#koadernoak/'+b.num,b.topics[w.n-1],bad?[ans,bad].sort():[])
     }
   }
   const t=b.story;
   add('hari.kasua.'+b.num,b.num+' · K','case',t.title,[t.lead,t.text,'2. txanda',t.reply].join('\n\n'),[t.model,t.second].join('\n\n'),[t.checks,...t.criteria].join('\n\n'),'#ariketak/'+b.num+'-ahoz',b.theme)
 }
 return out.sort((a,b)=>Number(!!b.flag)-Number(!!a.flag));
}
function HBReview({s,show,esc,link,back},arg){
 const rows=HBReviewRows(s),known=new Map(rows.map(t=>[t.id,t]));
 const edition='hb_batu_hariak_a11f5b87',key=edition+'.review.1';
 const $=id=>document.getElementById(id);
 const states={todo:'Aztertu gabe',ok:'Egokia',check:'Zalantza',edit:'Aldatu'};
 const kinds={pick:'Aukeratu',write:'Osatu',open:'Ekoitzi',rewrite:'Berridatzi',case:'Bi txandatan'};
 let notes=Object.create(null),active=rows.find(t=>t.ref===arg)||rows[0],list=[],available=true;
 const state=t=>notes[t.id]?.state||'todo';
 const valid=v=>v&&known.has(v.id)&&Object.hasOwn(states,v.state)&&typeof v.note==='string'&&v.note.length<=1800;
 try{const items=JSON.parse(sessionStorage.getItem(key)||'[]');if(Array.isArray(items))for(const r of items)if(valid(r))notes[r.id]=r}catch{available=false}
 const select=(id,label,pairs)=>'<label>'+label+'<select id="'+id+'">'+pairs.map(([k,v])=>'<option value="'+esc(k)+'">'+esc(v)+'</option>').join('')+'</select></label>';
 const all=(id,label,options)=>select(id,label,[['','Guztiak'],...options]);
 show('<section class="g-wrap h-map yr">'+back('ariketak','Ariketak')+
   '<div class="eyebrow">HITZBIRA　·　B2 / C1</div><h1>Irakaslearen berrikuspena</h1>'+
   '<p>Aztertu ariketak banan-banan. Balorazioak fitxa honetan baino ez dira gordetzen. Deskargatu lana fitxa itxi aurretik. Ez dute ikaslearen emaitzarik edo argitaratutako edukirik aldatzen.</p>'+
   '<div class="rail"><button id="yrExport" class="primary">Deskargatu JSONa</button><button id="yrLoad" class="soft">Ireki aurreko lana</button><input id="yrFile" type="file" accept=".json,application/json" hidden><span id="yrNotice" role="status"></span></div>'+
   '<p id="yrStats"></p><div class="h-filter"><label>Bilatu<input id="yrQ" type="search" placeholder="17.72, 14.34b…"></label>'+
   all('yrBook','Koadernoa',s.volumes.map(b=>[b.num,b.lv+' · '+b.num]))+
   all('yrKind','Mota',Object.entries(kinds))+all('yrState','Balorazioa',[['flag','Lehentasuna'],...Object.entries(states)])+'</div>'+
   '<div class="yr-top"><button class="soft" id="yrPrev">Aurrekoa</button><b id="yrPos"></b><button class="soft" id="yrNext">Hurrengoa</button></div>'+
   '<div id="yrPanel"></div></section>');
 const msg=t=>$('yrNotice').textContent=t;
 const count=()=>{$('yrStats').textContent=rows.filter(t=>state(t)!=='todo').length+' / '+rows.length+' baloratuta　·　'+rows.filter(t=>state(t)==='edit').length+' aldatzeko　·　'+rows.filter(t=>state(t)==='check').length+' zalantzan'};
 function persist(){
   try{sessionStorage.setItem(key,JSON.stringify(Object.values(notes)));available=true}catch{available=false}
   msg(available?'Fitxa honetan gordeta':'Ezin da fitxan gorde. Deskargatu JSONa orain.');count()
 }
 function remember(){
   if(!active)return;
   const note=$('yrNote').value,st=$('yrRate').value;
   if(!note.trim()&&st==='todo')delete notes[active.id];
   else notes[active.id]={id:active.id,state:st,note};
   persist()
 }
 const matches=t=>{
   const term=$('yrQ').value.toLowerCase().trim(),st=$('yrState').value;
   const text=[t.ref,t.id,t.topic,t.title,t.question,t.model,t.why].join(' ').toLowerCase();
   return (!$('yrBook').value||t.num===+$('yrBook').value)&&(!$('yrKind').value||t.kind===$('yrKind').value)&&
    (!st||(st==='flag'?!!t.flag:state(t)===st))&&(/^\d+\.\d+b?$/.test(term)?t.ref===term:text.includes(term))
 };
 function draw(offset=0){
   const old=list.indexOf(active);
   list=rows.filter(matches);
   const i=list.indexOf(active);
   const pos=i>=0?i+offset:i<0&&offset?old+(offset<0?-1:0):0;
   const j=Math.min(list.length-1,Math.max(0,pos));active=list[j];
   $('yrPos').textContent=(j+1)+' / '+list.length;
   $('yrPrev').disabled=j<=0;$('yrNext').disabled=j>=list.length-1;
   if(!active){$('yrPanel').innerHTML='<p>Ez dago emaitzarik iragazki hauekin.</p>';return}
   const t=active;
   const para=v=>'<p>'+esc(v)+'</p>';
   $('yrPanel').innerHTML='<article><div class="eyebrow">'+esc(t.lv+' · '+t.ref+' · '+kinds[t.kind])+'</div><h2>'+esc(t.title)+'</h2><b>'+esc(t.topic)+'</b>'+
     (t.flag?'<p class="yr-flag">'+esc(t.flag)+'</p>':'')+para(t.question)+(t.choices.length?'<strong>'+esc(t.choices.join('　/　'))+'</strong>':'')+
     '<div class="yr-model"><b>Eredua</b>'+para(t.model)+'<b>Azalpena</b>'+para(t.why)+'</div>'+link(t.url,'Ikaslearen ikuspegia','back')+'</article>'+
     '<aside><h2>Zer hobetu?</h2>'+para(t.cue)+select('yrRate','Balorazioa',Object.entries(states))+
     '<label>Oharra edo ordezko testua<textarea id="yrNote" maxlength="1800" rows="6" placeholder="Idatzi zuzenketa eta arrazoia. Ez sartu datu pertsonalik."></textarea></label>'+
     '<button class="primary" id="yrApply">Hurrengora joan</button></aside>';
   $('yrRate').value=state(t);$('yrNote').value=notes[t.id]?.note||'';
   $('yrNote').oninput=remember;$('yrRate').onchange=remember;
   $('yrApply').onclick=()=>move(1)
 }
 function move(step){draw(step);$('yrPos').scrollIntoView({block:'center'})}
 $('yrPrev').onclick=()=>move(-1);$('yrNext').onclick=()=>move(1);
 for(const id of ['yrQ','yrBook','yrKind','yrState'])$(id).oninput=()=>{active=null;draw()};
 $('yrExport').onclick=()=>{
   const entries=Object.values(notes);
   const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify({edition,entries},null,2)],{type:'application/json'}));
   a.href=url;a.download='HitzBira-berrikuspena.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
   msg(entries.length+' ohar prestatu dira.')
 };
 $('yrLoad').onclick=()=>$('yrFile').click();
 $('yrFile').onchange=async e=>{
   const file=e.target.files[0];if(!file)return;e.target.value='';
   try{
     if(file.size>9000000)throw Error();
     const obj=JSON.parse(await file.text());
     if(!$('yrPanel'))return;
     if(obj.edition!==edition||!Array.isArray(obj.entries)||obj.entries.length>rows.length||!obj.entries.every(valid))throw Error();
     let added=0;
     for(const {id,state,note} of obj.entries)if(!notes[id]){notes[id]={id,state,note};added++}
     persist();draw();if(available)msg(added+' ohar gehitu dira. Lehendik zeudenak mantendu dira.')
   }catch{if($('yrNotice'))msg('Ezin izan da ireki. Erabili edizio honetako berrikuspen fitxategia.')}
 };
 count();draw();if(!available)msg('Deskargatu JSONa irten aurretik.')
}
