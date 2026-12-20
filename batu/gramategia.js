'use strict';
function createGramategia(env,subjects,norm){
 const {B,D,I,esc,root,show,btn,link,back,db,save,quiz,produce,speak,today}=env;
 const {modes,indices,result,drill}=HBParadigmak;
 const $=id=>document.getElementById(id);
 const families=HBAtalak.families;
 const group=u=>u.split('.').slice(0,2).join('.');
 const family=u=>families.find(x=>x[0]===group(u));
 const rows=HBAtalak.rows.map(([unit,page,level,title,slot,other,why,second,alt,tip])=>{
  const [,heading,note,near,formal]=family(unit);
  return norm({kind:4,unit,page,level,title,slot,other,why,id:'argi-'+unit,subject:+unit[0],desc:why,note,second,alt,tip,tags:[slot,heading,second,tip].join(' '),sample:slot.replace(/[\[\]]/g,''),pair:second.replace(/[\[\]]/g,''),near,formal});
 });
 const row=id=>rows.find(r=>r.id===id);
 const count=items=>items.filter(x=>db.gram.done[x.id]).length;
 const goto=(r,l,c='m-go')=>link('#fitxa/'+r.id,esc(l||r.title)+I('arrow',16),c);
 const hint=(x,l)=>'<span class="m-tag">'+esc(x)+'</span>'+esc(l||'');
 const select=(a,k,t,on)=>'<button type="button" data-act="'+a+'" data-val="'+esc(k)+'" aria-pressed="'+on+'">'+esc(t)+'</button>';
 function gap(id,name,slot,alts,why,extra){
  const [whole,answer]=slot.match(/\[([^\]]+)\]/);
  return B.choice(id,slot.replace(whole,'_____'),answer,alts,why,{name,type:'grammar',...extra})
 }
 const question=r=>gap('gaia.'+r.unit,r.title,r.slot,[r.other],r.why,{lesson:r.id});
 const transfer=r=>gap('beste.'+r.unit,r.title,r.second,[r.alt],r.tip,{lesson:r.id,second:true});
 function record(q,ok){
  if(!ok||!q.lesson?.startsWith('argi-')||q.model||q.extension)return;
  const steps=db.gram.steps??={};
  steps[q.lesson]=(steps[q.lesson]||0)|(q.second?2:1);
  if(steps[q.lesson]===3)db.gram.done[q.lesson]=today()||1;
 }
 const repair=([k,title,note,,,slot,wrong])=>gap('zuz.'+k,title,slot,[wrong],note,{lesson:rows.find(r=>group(r.unit)===k).id,extension:true});
 const examSet=e=>e.set.map(([u,slot,b,c,reason],i)=>gap('froga.'+e.id+'.'+i,e.name+' · '+e.title,slot,[b,c],reason,{lesson:'argi-'+u,extension:true}));
 const title=(cap,h,sub='')=>'<div class="m-head"><div class="eyebrow">'+esc(cap)+'</div><h1>'+esc(h)+'</h1>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>';
 const start=k=>'<section class="g-wrap m-space"><div class="g-toolbar">'+back('lib','Gramatika')+'<nav class="m-nav" aria-label="Gramatika landu">'+[['bizi','Esaldi bizia'],['atal','Atalez atal'],['erronka','Azterketak']].map(([key,l])=>'<a href="#'+key+'" '+(k===key?'aria-current="page"':'')+'>'+l+'</a>').join('')+'</nav></div>';
 const story=['nor','lekua','nork','igorri','nori','hika'];
 const active=new Map();
 let mode=modes[0],before=null,overview=false,focusLevel='',pending=null;
 const values=m=>active.get(m.id)||m.axes.map(()=>0);
 const model=id=>modes.find(m=>m.id===id)||modes[0];
 function sentence(z,prev){
  const old=prev?prev.stem.split(' '):[],current=z.stem.split(' ');let a=0,b=0;
  if(prev){while(a<old.length&&a<current.length&&old[a]===current[a])a++;while(b<Math.min(old.length,current.length)-a&&old[old.length-1-b]===current[current.length-1-b])b++}
  return '<span class="m-stem">'+current.map((word,i)=>prev&&i>=a&&i<current.length-b?'<em>'+esc(word)+'</em>':esc(word)).join(' ')+'</span> <mark>'+esc(z.answer)+'</mark>'+esc(z.tail)
 }
 function portal(lv){
  const m=model(story[D.levels.indexOf(lv)]),v=values(m),items=rows.filter(r=>r.level===lv);
  const ax=m.id==='hika'?1:m.id==='lekua'?1:m.id==='nor'?0:m.id==='igorri'?2:1;
  return '<div class="m-portal"><div class="m-mini"><div class="m-kicker"><span class="m-dot"></span> ESALDI BIZIA　 /　 '+lv+'</div><div class="m-line" id="mSmall" aria-live="polite">'+sentence(result(m,v))+'</div>'+
    '<div class="m-fast">'+btn('mShift',I('repeat',16)+['Aldatu pertsona','Aldatu kasua','Aldatu kopurua','Aldatu kopurua','Aldatu kopurua','Aldatu tratamendua'][D.levels.indexOf(lv)],'m-flip',m.id+':'+ax)+link('#bizi/'+m.id,'Laborategia '+I('arrow',16),'m-enter')+'</div></div>'+
    '<div class="m-paths">'+link('#atal/denak~'+lv,'<span><small>'+lv+' · '+count(items)+' / '+items.length+' landuta</small><b>Atalez atal</b></span>'+I('arrow',18),'m-side')+
    link('#erronka','<span><small>HABE · HEO · IVAP · EGA</small><b>Azterketarako erronkak</b></span>'+I('arrow',18),'m-side')+'</div></div>'
 }
 function table(m,v){
   // Each cell is an actual state. The remaining axes label the row.
   const col=m.id==='hika'||m.id==='lekua'?1:m.id==='igorri'?2:0, heads=m.axes[col][1];
   const combos=indices(m).filter(x=>x[col]===0);
   return '<div class="m-table" tabindex="0" role="region" aria-label="Paradigma"><table><caption>'+esc(m.name)+' · '+indices(m).length+' konbinazio</caption><thead><tr><th scope="col">'+m.axes.filter((a,j)=>j!==col).map(a=>a[0]).join(' · ')+'</th>'+heads.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+
    combos.map(w=>'<tr><th scope="row">'+m.axes.map(([,opts],j)=>j===col?'':opts[w[j]]).filter(Boolean).join(' · ')+'</th>'+heads.map((h,i)=>{const a=w.slice();a[col]=i;return '<td>'+select('mCell',a.join(''),result(m,a).answer,v.join('')===a.join(''))+'</td>'}).join('')+'</tr>').join('')+'</tbody></table></div>'
 }
 function controls(){
  const m=mode,v=values(m),z=result(m,v),ref=row(z.lesson);
  return '<div class="m-scene"><div class="m-live"><div class="m-kicker"><span class="m-dot"></span> '+esc(m.name)+'</div><div role="status" aria-atomic="true"><div class="m-line">'+sentence(z,before)+'</div>'+
    (before?'<div class="m-prev"><span>Lehen</span> '+esc(before.line)+'</div>':'')+'<p>'+esc(z.why)+'</p></div><div class="m-fast">'+btn('mHear',I('sound',16)+'Entzun','m-flip')+(before?btn('mSwap',I('repeat',16)+'Trukatu','m-enter'):'')+'</div></div>'+
    '<div class="m-control" data-mode="'+m.id+'">'+m.axes.map(([key,opts],j)=>'<fieldset><legend>'+esc(key)+'</legend><div class="m-opts">'+opts.map((t,i)=>select('mAxis',j+':'+i,t,v[j]===i)).join('')+'</div></fieldset>').join('')+'</div></div>'+
    '<div class="m-rail">'+btn('mDrill','Probatu zeure burua'+I('arrow',16),'primary')+btn('mExpand',overview?'Ezkutatu taula':'Ikusi paradigma osoa','soft')+goto(ref,ref.title,'back')+'</div>'+(overview?table(m,v):'');
 }
 function live(k){
   mode=model(k);before=null;overview=false;
   show(start('bizi')+title('LABORATEGIA　 /　 A1 – C2','Esaldi bizia','Aldatu osagai bat eta ikusi zer gertatzen den esaldian.')+
    '<div class="m-choices">'+modes.map(m=>link('#bizi/'+m.id,m.name,m===mode?'m-here':'')).join('')+'</div><div id="mStage">'+controls()+'</div><div class="m-foot">'+link('#lab','Aditz eta deklinabide gehiago '+I('arrow',17),'back')+'</div></section>')
 }
 function update(v,selector){
  const old=values(mode);if(v.join('')!==old.join(''))before=result(mode,old);
  active.set(mode.id,v);const el=$('mStage'),scroll=el.querySelector('.m-table')?.scrollLeft||0;
  el.innerHTML=controls();if(el.querySelector('.m-table'))el.querySelector('.m-table').scrollLeft=scroll;
  el.querySelector(selector)?.focus({preventScroll:true});
  if(selector.includes('mAxis')&&window.innerWidth<701&&el.querySelector('.m-line').getBoundingClientRect().top<6)el.querySelector('.m-line').scrollIntoView({block:'start'});
 }
 function toModel(k){
  if(k==='4.11')return 'hika';
  if(k.startsWith('3.'))return 'lekua';
  if(k==='4.7'||k==='4.9')return 'nori';
  if(k==='4.1'||k==='4.3')return 'nor';
  if(k==='4.2'||k==='4.5'||k==='4.6')return 'igorri';
  return ''
 }
 // Reuse the notebook's schedule. Only mistakes due now appear here.
 function weak(items){
   const ids=new Set(items.map(x=>x.id));
   return Object.values(db.reviews||{}).filter(x=>x.errors&&x.due<=today()&&ids.has(x.card?.lesson)).sort((a,b)=>b.errors-a.errors||a.due-b.due)
 }
 function reviewStrip(items,id){
   const due=weak(items);if(!due.length)return '';
   const first=row(due[0].card.lesson);
   return '<div class="m-due"><div><div class="eyebrow">NIRE ZALANTZAK　·　'+due.length+'</div><p>'+esc(first.title)+'</p></div><div class="m-rail">'+goto(first,'Ikusi fitxa','back')+btn('mReview',I('repeat',16)+'Berrikusi ('+Math.min(6,due.length)+')','soft',id)+'</div></div>'
 }
 const path=(k,l=focusLevel)=>'#atal/'+k+(l?'~'+l:'');
 const meter=items=>'<span class="m-meter">'+count(items)+' / '+items.length+'<progress max="'+items.length+'" value="'+count(items)+'"></progress></span>';
 function map(arg=''){
  const [id,lv]=arg.split('~'),f=families.find(t=>t[0]===id);focusLevel=D.levels.includes(lv)?lv:'';
  const all=rows.filter(t=>!f||group(t.unit)===id),items=all.filter(t=>!focusLevel||t.level===focusLevel);
  const chips='<div class="m-choices">'+['',...D.levels].filter(l=>!l||all.some(t=>t.level===l)).map(l=>link(path(f?id:'denak',l),l||'Denak',l===focusLevel?'m-here':'')).join('')+'</div>';
  if(!f){
   const next=items.find(r=>!db.gram.done[r.id])||items[0];
   show(start('atal')+title('GRAMATIKA　 /　 '+items.length+' GAI','Atalez atal','Aukeratu maila edo arakatu gai guztiak. Bi egoerak asmatzean, gaia landutzat joko da.')+
    chips+reviewStrip(items,'denak')+'<div class="m-track">'+meter(items)+goto(next,(count(items)===items.length?'Berrikusi':'Jarraitu')+' · '+next.title,'primary')+'</div><div class="m-index">'+
    subjects.slice(1).map((name,i)=>{
     const set=items.filter(t=>t.subject===i+1);if(!set.length)return '';
     return '<section><h2><i>0'+(i+1)+'</i>'+esc(name)+'</h2>'+families.filter(t=>t[0].startsWith(i+1+'.')).map(([key,label])=>{
       const a=set.filter(t=>group(t.unit)===key);
       return a.length?link(path(key),'<b>'+esc(label)+'</b>'+meter(a)+I('arrow',17),'m-section'):'';
     }).join('')+'</section>';
    }).join('')+'</div></section>');return
  }
  show(start('atal')+link(path('denak'),I('back',15)+'Gai guztiak','back')+title(subjects[+id[0]]+'　 /　 § '+id,f[1])+chips+reviewStrip(items,id)+
    (items.length?'<div class="m-track">'+meter(items)+btn('mBlock','Landu multzoa'+I('play',16),'primary',id)+'</div>'+
    '<div class="m-list">'+items.map(t=>link('#fitxa/'+t.id,hint(t.level)+'<b>'+esc(t.title)+'</b><small>§ '+t.unit+'</small>'+I(db.gram.done[t.id]?'ok':'arrow',18),'m-unit')).join('')+'</div>':link(path(id,''),'Ikusi maila guztiak'))+
    (toModel(id)?link('#bizi/'+toModel(id),'Probatu laborategian '+I('arrow',16),'back'):'')+'</section>');
 }
 function reg(r,formal=false){
  return '<div class="m-opts">'+select('mReg',r.id+':0','Lagunartean',!formal)+select('mReg',r.id+':1','Idazkera zainduan',formal)+'</div><p class="m-example" aria-live="polite">'+esc(formal?r.formal:r.near)+'</p>'+
   '<div class="rail">'+btn('mRead',I('sound',16)+'Entzun','soft tiny')+btn('mPair','Biak alderatu','plain tiny',r.id)+'</div>'
 }
 function task(q){
   pending=q;
   return '<div class="eyebrow">'+(q.second?'02 / 02　 ·　 BESTE EGOERA BATEAN':'01 / 02　 ·　 AUKERATU')+'</div><p class="m-question">'+esc(q.prompt)+'</p><div class="g-actions">'+q.options.map(a=>btn('mPick',esc(a),'soft',a)).join('')+'</div><div id="mFeed" role="status"></div>'
 }
 function article(r){
  const k=group(r.unit),f=family(r.unit),q=question(r),l=focusLevel===r.level?focusLevel:'';
  const items=rows.filter(t=>group(t.unit)===k&&(!l||t.level===l));
  const others=items.slice(items.indexOf(r)+1).concat(items.slice(0,items.indexOf(r)));
  const next=others.find(t=>!db.gram.done[t.id])||others[0],m=toModel(k);
  return link(path(k,l),I('back',15)+esc(f[1]),'back')+
   '<section class="m-drill" id="mExercise" tabindex="-1">'+task(q)+'</section>'+
   '<details class="m-note" id="mWhy"><summary>Bi egoerak alderatu</summary><small>01</small><p class="m-example">'+esc(r.sample)+'</p><p>'+esc(r.why)+'</p><small>02</small><p class="m-example">'+esc(r.pair)+'</p><p>'+esc(r.tip)+'</p></details>'+
   '<h2>Kontuz honekin</h2><p>'+esc(r.note)+'</p>'+btn('mFix','Zuzendu beste esaldi bat','soft tiny',k)+
   '<h2>Nori ari zatzaizkio?</h2><p class="meta">'+esc(f[1])+' · Taldeko bi eredu, egoeraren arabera.</p><div id="mReg">'+reg(r)+'</div>'+
   '<div class="m-rail">'+btn('gOwn',I('edit',16)+'Nire esaldia','primary',r.id)+(m?link('#bizi/'+m,'Esaldi bizia','soft'):'')+link('#erronka','Azterketak','back')+'</div>'+
   (next?'<div class="m-foot">'+goto(next,'Hurrengoa · '+next.title)+'</div>':link(path('denak',l),'Beste gai bat '+I('arrow',16),'back'));
 }
 let chosen=HBEgoerak[0];
 function exam(id){
  chosen=HBEgoerak.find(e=>e.id===id)||HBEgoerak[0];const e=chosen;
  show(start('erronka')+title('GRAMATIKA　 /　 B2 – C1','Azterketarako erronkak','HitzBiraren praktika laburrak dira. Denborak eta atazak entrenatzekoak dira, ez proba ofizialak.')+
    '<div class="m-choices">'+HBEgoerak.map(x=>link('#erronka/'+x.id,x.name,e===x?'m-here':'')).join('')+'</div>'+
    '<div class="m-focus"><div><div class="m-kicker">'+e.name+'　 /　 '+e.lv+'　 ·　 6 GALDERA</div><h2>'+esc(e.title)+'</h2><p>'+esc(e.goal)+'</p></div><div class="m-fast">'+btn('mTest','Hasi · 4 min '+I('arrow',16),'m-flip','test')+btn('mTest','Denborarik gabe','m-enter','learn')+'</div></div>'+
    '<h2 class="m-sub">Erabili ikasitakoa</h2><div class="m-tasks">'+e.tasks.map((t,i)=>'<section><div class="eyebrow">'+I(t.oral?'mic':'edit',16)+(t.oral?' AHOZ　 ·　 3 MIN':' IDATZIZ　 ·　 8 MIN')+'</div><h3>'+esc(t.title)+'</h3><p>'+esc(t.lead)+'</p>'+btn('mTask','Ekin lanari'+I('arrow',16),'soft',i)+'</section>').join('')+'</div>'+
    '<div class="m-foot"><p>Erantzun irekiak zuk zeuk berrikusiko dituzu, eredu baten eta hiru irizpideren laguntzaz.</p><div class="rail">'+link('#exam/'+e.id,'Azterketen gunea','back')+link(e.url,'Erreferentzia ofiziala','back')+'</div></div></section>');
 }
 function work(e,n){
   const t=e.tasks[n];
   produce({...t,id:'erronka-'+e.id+'-'+n,tag:e.name+' · '+e.lv+' · '+(t.oral?'MINTZAMENA':'IDAZMENA'),back:'erronka/'+e.id,task:t.oral?'speaking':'writing',textOnly:!t.oral,time:t.oral?3:8})
 }
 const actions={
  mShift:k=>{
    const [id,j]=k.split(':'),m=model(id),v=values(m).slice(),prev=result(m,v);
    v[j]=(v[j]+1)%m.axes[j][1].length;active.set(m.id,v);$('mSmall').innerHTML=sentence(result(m,v),prev);
  },
  mAxis:k=>{const [j,i]=k.split(':').map(Number),v=values(mode).slice();v[j]=i;update(v,'[data-act=mAxis][data-val="'+k+'"]')},
  mCell:k=>{update(k.split('').map(Number),'[data-act=mCell][data-val="'+k+'"]');$('mStage').scrollIntoView({block:'start'})},
  mSwap:()=>{if(before)update(before.v,'[data-act=mSwap]')},
  mHear:()=>speak(1,result(mode,values(mode)).line),
  mExpand:()=>{overview=!overview;update(values(mode),'[data-act=mExpand]');if(overview)root.querySelector('.m-table').scrollIntoView({block:'nearest'})},
  mDrill:()=>{
   const m=mode,v=values(m),first=drill(B,m,v);
   const more=indices(m).filter(a=>a.join('')!==v.join('')).map(a=>drill(B,m,a));
   quiz([first,...B.select(more,4,db.seen)],m.name,{task:'grammar',return:'bizi/'+m.id,continue:()=>{location.hash='fitxa/'+first.lesson}});
  },
  mReview:k=>{
   const due=weak(rows.filter(r=>(k==='denak'||group(r.unit)===k)&&(!focusLevel||r.level===focusLevel))).slice(0,6);
   if(!due.length)return map(path(k).slice(6));
   quiz(due.map(x=>B.again(x.card)),'Nire zalantzak',{task:'grammar',return:path(k).slice(1),continue:()=>{location.hash='fitxa/'+due[0].card.lesson}})
  },
  mBlock:k=>{
   const pool=rows.filter(r=>group(r.unit)===k&&(!focusLevel||r.level===focusLevel)).flatMap(r=>[question(r),transfer(r)]);
   quiz(B.select(pool,Math.min(8,pool.length),db.seen),family(k)[1],{task:'grammar',return:path(k).slice(1),continue:()=>actions.mFix(k)});
  },
  mPick:v=>{
   const q=pending;if(!q||!$('mFeed'))return;pending=null;
   const ok=q.answer===v;
   for(const el of root.querySelectorAll('[data-act=mPick]')){el.disabled=true;el.classList.toggle('g-correct',el.dataset.val===q.answer);el.classList.toggle('g-miss',!ok&&el.dataset.val===v)}
   B.record(db,q,ok,today());record(q,ok);db.seen.push(q.id);save();
   $('mFeed').innerHTML='<div class="response '+(ok?'':'miss')+'"><strong>'+(ok?'Bikain!':'Erantzuna · '+esc(q.answer))+'</strong><p>'+esc(q.why)+'</p></div>'+
      (q.second?btn('mRecall','Idatzi biak oroimenez '+I('arrow',16),'primary',q.lesson):btn('mSecond','Aldatu egoera '+I('arrow',16),'primary',q.lesson));
   if(q.second)$('mWhy').open=true;
   $('mFeed').scrollIntoView({block:'nearest'});
  },
  mSecond:id=>{
   const panel=$('mExercise');if(!panel)return;
   $('mWhy').open=false;panel.innerHTML=task(transfer(row(id)));panel.focus({preventScroll:true});panel.scrollIntoView({block:'nearest'});
  },
  mRecall:id=>{
   const r=row(id);
   quiz([question(r),transfer(r)].map(q=>({...q,id:'buruz.'+q.id,options:[],context:'Idatzi ikusi berri duzun aukera zehatza.'})),r.title,{task:'grammar',return:'fitxa/'+id,continue:()=>actions.mFix(group(r.unit))})
  },
  mReg:v=>{const [id,i]=v.split(':');$('mReg').innerHTML=reg(row(id),i==='1');$('mReg').querySelector('[aria-pressed=true]').focus({preventScroll:true})},
  mRead:()=>speak(1,$('mReg').querySelector('.m-example').textContent),
  mPair:id=>{const r=row(id);$('mReg').innerHTML='<div class="m-compare"><small>Lagunartean</small><p class="m-example">'+esc(r.near)+'</p><small>Idazkera zainduan</small><p class="m-example">'+esc(r.formal)+'</p></div>'+btn('mReg','Itzuli','plain tiny',id+':0')},
  mFix:k=>{const f=family(k);quiz([repair(f)],f[1],{task:'grammar',return:path(k).slice(1),continue:()=>{location.hash='erronka'}})},
  mTask:i=>work(chosen,Number(i)),
  mTest:v=>{const e=chosen,t=v==='test';quiz(B.shuffle(examSet(e)),e.name+' · '+e.title,{task:'grammar',time:t?240:0,test:t,return:'erronka/'+e.id,continue:()=>work(e,0)})}
 };
 return {rows,families,question,transfer,record,repair,examSet,portal,article,map,live,exam,actions};
}
