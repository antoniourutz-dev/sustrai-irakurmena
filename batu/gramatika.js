'use strict';
// A separate reading view keeps the course, the dictionary and the learner's own notes together.
function createHBGrammar(env){
 const {B,D,I,esc,root,show,btn,link,back,bank,cloud,db,save,quiz,produce,say,today,popup,listenBtn,speak}=env;
 const $=id=>document.getElementById(id);
 const subjects=['','Idazkera eta ahoskera','Izena eta haren ingurua','Deklinabidea','Aditza','Esaldiaren antolaketa','Perpausen arteko loturak','Testua eta diskurtsoa','Eguneroko esapideak'];
 const notes=['','Hotsak, ortografia eta puntuazioa','Determinatzaileak, izenordainak eta maila','Kasuak, lekuak eta mugatasuna','Pertsonak, denbora, modua eta erregimena','Galderak, ezezkoa eta galdegaia','Menderakuntza, juntadura eta loturak','Kohesioa, ikuspegia eta antolatzaileak','Denbora, kopurua eta harremanak'];
 const levels=D.levels, goals=['Nire burua aurkeztu eta ingurua deskribatu','Eguneroko egoeretan zehaztasunez moldatu','Gertatutakoa kontatu eta iritzia eman','Ideiak lotu eta aukerak arrazoitu','Argudioak antolatu eta ñabardurak zaindu','Esanahia, ahotsa eta erregistroa landu'];
 const styles=['Ikasgaia','Praktika','Azterketa xehea','Kontsulta','Erronka','Azpiatala'];
 const plain=s=>String(s||'').replace(/\*/g,'');
 const mark=s=>esc(s).replace(/\*([^*]+)\*/g,'<mark>$1</mark>');
 const fold=s=>String(s??'').normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\d]+/gu,' ').trim();
 const short=(s,n)=>{s=plain(s).replace(/\s+/g,' ');return s.length<=n?s:s.slice(0,n).replace(/\s+\S*$/,'')+'…'};
 const rich=s=>String(s||'').split(/\n+/).filter(Boolean).map(t=>'<p>'+esc(t).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\*([^*]+)\*/g,'<i>$1</i>')+'</p>').join('');
 const eu=s=>!/[¿¡]|\b(?:castellano|español|traducir|ejemplo|respuesta correcta|se utiliza|cuando el|la oración|por ejemplo)\b/i.test(s);
 const stamp=(r)=>r.unit?'§ '+r.unit+' · '+r.page+'. or.':'';
 const norm=r=>({...r,head:fold(r.title),terms:fold(r.tags),index:fold([r.title,r.desc,r.tags,r.a,r.b,r.note,r.task,HBGramatika.scenes[r.id]?.flat(2).join(' '),subjects[r.subject],r.unit].join(' '))});
 const books=HBGramatika.lessons.map(([id,level,unit,page,title,desc,a,b,note,exercise,wrong,task,tags],i)=>norm({id,level,unit,page,title,desc,a,b,note,exercise,wrong,task,tags,subject:Number(unit[0]),kind:0,pos:i%12}));
 const practice=(bank?.cards||[]).flatMap(c=>{
  const ref=HBGramatika.references[c.id];if(!ref)return [];
  const [level,unit,page]=ref;
  return [norm({id:c.id,level,unit,page,title:c.title,desc:c.explain,kind:1,subject:+unit[0],tags:[c.fn,c.contrast,...c.examples||[]].join(' '),card:c})];
 });
 const lab=createGramategia(env,subjects,norm);
 const sakon=createSakon(env,subjects,norm,fold,lab);
 const base=books.concat(practice,lab.rows,sakon.rows);
 const topics={'Puntuazioa':1,'Ortografia eta hitz-eraketa':1,'Izen-sintagma':2,'Deklinabidea':3,'Aditza':4,'Perpausa eta sintaxia':6,'Perpausa':5,'Lokailuak':7,'Kohesioa':7,'Testu motak':7,'Erregistroa':7};
 function which(t,cat){
  if(/orduak|data |urterik/.test(t))return 8;
  if(/galdegaia|hitz.ordena|ezezko|mintzagai/.test(t))return 5;
  if(/erlatibo|kontzesio|mendeko|zehar.galdera|baldintz|kausazko|helburuzko|perpaus osagarri|hain |zenbat eta|ust(e|ea)|pentsa|ezean|elako/.test(t))return 6;
  if(/aitzitik|hain zuzen|ez ezik/.test(t))return 7;
  if(/nore(n|ki)|rantz|raino/.test(t))return 3;
  return topics[cat]||4
 }
 let catalog=base,connect=null,loaded=false,incomplete=false,screen=0;
 const memo=new Map();
 const state={lv:db.lv,tab:'path',sub:0,q:'',limit:18,open:'',letter:'',searchLv:'',bookmarkOnly:false};
 db.gram??={marks:{},done:{},last:{}};
 const progress=db.gram;
 const byId=id=>catalog.find(q=>q.id===id);
 const done=r=>!!progress.done[r.id];
 const keep=r=>!!progress.marks[r.id];
 const track=lv=>books.filter(r=>r.level===lv);
 const queue=lv=>{const a=track(lv),recent=byId(progress.last[lv]);return recent&&recent.level===lv&&!recent.kind&&!done(recent)?recent:a.find(r=>!done(r))||a[0]};
 const bookUrl=id=>'#fitxa/'+encodeURIComponent(id);
 const nextBook=r=>{const others=track(r.level);return others.slice(r.pos+1).concat(others.slice(0,r.pos)).find(x=>!done(x))||others[r.pos+1]};
 const cp=()=>cloud.client();
 function live(){
  if(connect)return connect;
  if(!cp())return Promise.resolve();
  connect=Promise.allSettled([
    cp().from('public_editorial_grammar_entries').select('id,code,category_label_eu,level,title_eu,short_explanation_eu,subcategory_label_eu,related_markers').order('sort_order').limit(500),
    cp().from('public_sustrai_grammar_lessons').select('id,level,title,category,summary,explanation,examples,key_point').limit(200)
  ]).then(res=>{
   const [list,small]=res.map(q=>q.status==='fulfilled'&&!q.value.error?q.value.data||[]:[]);
   const info=list.filter(z=>eu(z.title_eu)&&eu(z.short_explanation_eu)).map(z=>norm({kind:2,id:'ed-'+z.code,key:z.id,title:z.title_eu,level:z.level,desc:z.short_explanation_eu||z.subcategory_label_eu||'',subject:which(fold(z.title_eu),z.category_label_eu),tags:[z.category_label_eu,z.subcategory_label_eu,...Array.isArray(z.related_markers)?z.related_markers:[]].join(' ')}));
   const extras=small.filter(z=>eu(z.title)&&eu(z.explanation)).map(z=>norm({kind:3,id:'sr-'+z.id,title:z.title,desc:z.summary||z.explanation,level:z.level,subject:which(fold(z.title),z.category),tags:z.key_point,extra:z}));
   catalog=base.concat(info,extras);loaded=true;incomplete=!info.length||!extras.length;
  });return connect
 }
 function questions(r){
  if(r.kind===5)return sakon.questions(r);
  if(r.kind===1)return [{...B.grammar(r.card),lesson:r.id}];
  if(r.kind)return [];
  const [slot,answer]=r.exercise.match(/\[([^\]]+)\]/);
  const a=plain(r.a),b=plain(r.b),key=r.a.split('*')[1];
  return [
   B.choice('go.'+r.id,r.exercise.replace(slot,'_____'),answer,r.wrong,r.note,{type:'grammar',lesson:r.id,name:r.title,help:r.desc}),
   {id:'oro.'+r.id,lesson:r.id,name:r.title,type:'grammar',prompt:'Gogoratu lehen adibideko zatia.\n'+a.replace(key,'_____'),answer:key,why:a+'\n'+b,help:'Bigarren adibidea\n'+b}
  ];
 }
 function variants(r){
  const [title,pairs]=HBGramatika.scenes[r.id];
  const lines=pairs.map(([,v])=>plain(v));
  return pairs.map(([intent],i)=>B.choice('alda.'+r.id+'.'+i,intent,lines[i],lines.filter((_,j)=>i!==j),intent+' → '+lines[i]+'\n'+r.note,{
    type:'grammar',lesson:r.id,name:r.title,context:title,help:r.desc,
    specific:lines.map((s,j)=>[s,i===j?'Bai. '+intent+' → '+s:'Hautatu duzun esaldiaren zeregina\n'+pairs[j][0]+' → '+s+'\n\nEskatutakoa\n'+intent+' → '+lines[i]])
  }))
 }
 const pin=r=>btn('gPin',I('book',17)+(keep(r)?'Gordeta':'Gorde'),keep(r)?'g-saved soft tiny':'soft tiny',r.id);
 const row=(r,n='')=>link(bookUrl(r.id),'<span class="g-index">'+(done(r)?I('ok',19):n||r.level)+'</span><span class="g-data"><small>'+esc((n?r.level+' · ':'')+subjects[r.subject]+' · '+styles[r.kind])+'</small><b>'+esc(r.title)+'</b><span>'+esc(short(r.desc,104))+'</span></span>'+(keep(r)?I('book',17):I('arrow',17)),'g-row');
 const none='<div class="g-nothing"><b>Ez dugu bat datorren sarrerarik aurkitu.</b><p>Saiatu hitz baten zati batekin edo hautatu maila guztiak.</p>'+btn('gClear','Garbitu bilaketa','soft tiny')+'</div>';
 const nav=()=>'<div class="g-nav" aria-label="Gramatikaren atalak">'+[['path','Ibilbidea'],['topics','Gaiak'],['az','Aurkibidea'],['marks','Gordeta']].map(([v,t])=>'<button data-act="gTab" data-val="'+v+'" aria-pressed="'+(v===state.tab&&!state.q)+'">'+t+'</button>').join('')+'</div>';
 const levelsRow=(v,all)=>'<div class="g-levels">'+(all?btn('gLv','Denak',!v?'on':'','all'):'')+levels.map(l=>'<button aria-pressed="'+(l===v)+'" class="'+(l===v?'on':'')+'" data-act="gLv" data-val="'+l+'">'+l+'</button>').join('')+'</div>';
 function lib(arg){
  const cur=++screen;refCache.clear();
  if(levels.includes(arg)){state.lastUser=db.lv;state.lv=arg;state.tab='path';state.q=''}
  if(arg==='gordeta'){state.tab='marks';state.sub=0;state.q='';state.letter='';state.searchLv='';state.limit=18}
  if(db.lv!==state.lastUser&&!arg){state.lv=db.lv;state.lastUser=db.lv}
  show('<section class="g-wrap"><div class="g-top"><div><div class="eyebrow">HITZBIRA　 /　 A1 – C2</div><h1>Gramatika</h1></div><div class="g-search">'+I('search',21)+'<input type="search" id="finder" value="'+esc(state.q)+'" aria-label="Bilatu gramatikan" placeholder="Bilatu hitza, egitura edo adibidea…" autocomplete="off" spellcheck="false"><kbd>/</kbd></div></div><div id="gNav">'+nav()+'</div><div id="gResult"></div><div class="g-source">'+btn('gSources',I('practice',16)+'Iturriak eta irizpideak','plain tiny')+link('#lab','Aditzak eta deklinabidea'+I('arrow',16),'back')+'</div></section>');
  $('finder').oninput=()=>{state.q=$('finder').value.trim();state.searchLv='';state.limit=18;showList()};
  showList();
  if(!loaded)live().then(()=>{if(screen===cur&&$('gResult')&&(state.tab!=='path'||state.q))showList()});
 }
 const spread=(v,ids=[],limit=4)=>v.filter(r=>!ids.includes(r.id)).slice(0,limit);
 const matches=(q,level='')=>{
  const term=fold(q);if(!term)return [];
  const bits=term.split(' '),rank=r=>r.unit&&fold(r.unit)===term?-1:r.head===term?0:r.head.startsWith(term)?1:r.head.includes(term)?2:r.terms.includes(term)?3:r.index.includes(term)?4:5;
  return catalog.filter(r=>(!level||level===r.level)&&bits.every(w=>r.index.includes(w))).sort((a,b)=>rank(a)-rank(b)||Number(b.level===state.lv)-Number(a.level===state.lv)||a.kind-b.kind);
 };
 function path(){
  const lv=state.lv,all=track(lv),pass=all.filter(done).length,cur=queue(lv);
  const heading=pass===all.length?'Berrikusi':progress.last[lv]===cur.id?'Jarraitu ikasgaia':'Hasi ikasgaia';
  return '<div class="g-map">'+levelsRow(lv,false)+'<p class="meta">'+goals[levels.indexOf(lv)]+'</p></div>'+
   sakon.portal(lv)+lab.portal(lv)+'<div class="g-open"><div class="g-lead"><div class="eyebrow">'+lv+'　·　'+(cur.pos+1)+'. IKASGAIA</div><h2>'+esc(cur.title)+'</h2><p>'+esc(cur.desc)+'</p>'+link(bookUrl(cur.id),heading+I('arrow',17),'primary')+'</div><div class="g-sample"><span class="eyebrow">ALDERATU</span><p>'+mark(cur.a)+'</p><span class="g-line"></span><p>'+mark(cur.b)+'</p></div></div>'+
   '<div class="g-crumb"><h2>'+lv+' · Ikasgaiak</h2><div><span>'+pass+' / '+all.length+' landuta</span><progress max="'+all.length+'" value="'+pass+'"></progress></div></div>'+
   '<div class="g-course">'+all.map((r,j)=>row(r,String(j+1).padStart(2,'0'))).join('')+'</div>'+
   '<div class="rail">'+btn('gUnit','Mailako ariketak '+I('arrow',16),'primary',lv)+btn('gAll','Maila honetako sarrera guztiak','soft',lv)+'</div>';
 }
 function showList(){
  const target=$('gResult');if(!target)return;
  $('gNav').innerHTML=nav();const q=state.q;
  if(!q&&state.tab==='path'){target.innerHTML=path();return}
  let list=catalog,heading='',pre='',tail='';
  const chips=levelsRow(state.searchLv,true);
  if(q){
   list=matches(q,state.searchLv);heading='Bilaketaren emaitzak';pre=chips;
   if(cloud.user())tail='<div id="gPrivate"></div>';
  }else if(state.tab==='topics'&&!state.sub){
   target.innerHTML=chips+'<div class="g-shelves">'+subjects.slice(1).map((t,j)=>{
    const count=catalog.filter(r=>r.subject===j+1&&(!state.searchLv||r.level===state.searchLv)).length;
    return '<button data-act="gSubject" data-val="'+(j+1)+'" class="g-shelf" '+(!count?'disabled':'')+'><span class="g-index">0'+(j+1)+'</span><span><b>'+esc(t)+'</b><small>'+esc(notes[j+1])+'</small><small>'+count+' sarrera</small></span>'+I('arrow',18)+'</button>'
   }).join('')+'</div>';return
  }else if(state.tab==='topics'){
   heading=subjects[state.sub];pre=link('#atal','Atalez atal '+I('arrow',15),'back')+btn('gTab',I('back',16)+'Gai guztiak','plain tiny','topics')+chips;
   list=list.filter(r=>r.subject===state.sub&&(!state.searchLv||r.level===state.searchLv));
  }else if(state.tab==='marks'){
   heading='Gordetako sarrerak';list=list.filter(keep);if(!list.length){target.innerHTML='<div class="g-nothing"><b>Oraindik ez duzu sarrerarik gorde.</b><p>Ikasgai bat ireki eta sakatu «Gorde» hemen berriro aurkitzeko.</p>'+btn('gTab','Ikasgaietara','primary','path')+'</div>';return}
  }else{
   heading='Aurkibide alfabetikoa';pre=chips;
   list=list.filter(r=>!state.searchLv||r.level===state.searchLv).sort((a,b)=>a.head.localeCompare(b.head,'eu'));
   const letters=Array.from(new Set(list.map(r=>r.head[0].toUpperCase()))).sort();
   pre+='<div class="g-letters">'+['',...letters].map(l=>btn('gLetter',esc(l||'A–Z'),state.letter===l?'on':'',l)).join('')+'</div>';
   list=list.filter(r=>!state.letter||r.head[0].toUpperCase()===state.letter);
  }
  target.innerHTML=pre+'<div class="g-crumb"><h2>'+esc(heading)+'</h2><span aria-live="polite">'+list.length+' sarrera</span></div>'+
    (list.length?'<div class="g-course">'+list.slice(0,state.limit).map(r=>row(r)).join('')+'</div>':none)+
    (list.length>state.limit?btn('gMore','Gehiago ikusi '+I('down',16),'soft g-more'):'')+tail+
    (incomplete?'<p class="meta">Tokiko edukia erabilgarri dago. Ezin izan dira sareko sarrera guztiak kargatu.</p>'+btn('gRefresh','Saiatu berriro','soft tiny'):'');
  if(q&&cloud.user())privateRefs(q);
 }
 // The reverse index is requested only on demand under the signed-in user's existing access.
 // Never put source terms in URLs, synced notes, progress keys or the offline catalogue.
 let refTime,refSeq=0;
 const refCache=new Map();
 function renderRefs(data,key){
  const valid=data.filter(t=>/^[1-8](?:\.\d+)*$/.test(t.unit)&&Number.isInteger(+t.orria)&&+t.orria>0&&typeof t.term==='string'&&t.term.trim());
  if(!valid.length)return '<p class="meta">Ez dago lotutako terminorik ikusgai.</p>';
  const id=++refSeq;refCache.set(key,{id,data:valid});
  return '<div class="g-refs">'+valid.map((t,i)=>btn('gRef',esc(t.term)+'　§ '+esc(t.unit)+' · '+Number(t.orria)+'. or.','soft tiny',key+':'+id+':'+i)).join('')+'</div>';
 }
 function lookup(key){
  if(!cloud.user())return;
  const [scope,id,i]=key.split(':'),a=refCache.get(scope);
  if(a&&a.id===Number(id))return a.data[Number(i)]
 }
 function privateRefs(q){
  clearTimeout(refTime);
  if(q.length<2||!cp())return;
  refTime=setTimeout(async()=>{
   try{
    const u=q.replace(/^§\s*/,'').replace(/\.$/,'');
    const req=cp().from('hb_batu_ego_indizea_v1').select('term,unit,orria');
    const numeric=/^[1-8](?:\.\d+){1,6}$/.test(u);
    const word=q.replace(/[%_\\]/g,'').trim().slice(0,42);
    if(!numeric&&word.length<2)return;
    const {data,error}=await (numeric?req.eq('unit',u):req.ilike('term','%'+word+'%')).order('term').limit(30);
    if(error||!data?.length||!$('gPrivate')||state.q!==q||!cloud.user())return;
    $('gPrivate').innerHTML='<div class="g-crumb"><h2>Euskal Gramatika Osoa</h2></div><p class="meta">Barneko gai-aurkibidea. Egiaztatu orrialdea jatorrizko alean.</p>'+renderRefs(data,'search');
   }catch{}
  },300)
 }
 function originPanel(r){
   if(!cloud?.user?.()||!r.unit||!cp())return '';
   return '<div class="m-foot" id="gOrigin">'+btn('gOrigin',I('book',16)+'Ataleko terminoak · § '+esc(r.unit),'soft tiny',r.id)+'<div id="gTerms" aria-live="polite"></div></div>'
 }
 async function origin(id){
   const el=$('gTerms'),r=byId(id);
   if(!el||!r?.unit||!cloud.user()||!cp()||!/^[1-8](?:\.\d+)+$/.test(r.unit))return;
   if(el.childElementCount){el.replaceChildren();return}
   el.textContent='Aurkibidea kargatzen…';
   try{
    const read=()=>cp().from('hb_batu_ego_indizea_v1').select('unit,term,orria');
    const [main,below]=await Promise.all([read().eq('unit',r.unit).order('orria').limit(300),read().like('unit',r.unit+'.%').order('orria').limit(300)]);
    if(el!==$('gTerms')||!cloud.user())return;
    if(main.error||below.error)throw Error();
    const a=main.data||[],b=below.data||[];
    el.innerHTML=(a.length?'<h3>Atal honetan</h3>'+renderRefs(a,'exact'):'')+(b.length?'<h3>Azpiataletan</h3>'+renderRefs(b,'sub'):'')||'<p class="meta">Ez dago lotutako terminorik ikusgai.</p>';
   }catch{if(el===$('gTerms'))el.textContent='Ezin izan da aurkibidea ireki. Saiatu berriro.'}
 }
 const workshop=[
  null,
  ['Idatzi entzundako edo irakurritako esaldi labur bat zeure hitzekin. Imajina ezazu irratirako dela lehenik, eta kartel baterako gero.','Ahozko etenak markatu ditut','Idazkera eta puntuazioa aztertu ditut','Mezu bera gorde dut'],
  ['Sortu izen multzoa edo esapidea duen adibide bat. Aldatu xehetasun bakarra eta azaldu nola aldatu den erreferentzia edo esanahia.','Terminoaren eginkizuna azaldu dut','Osagai bat aldatu dut','Esanahi berria arrazoitu dut'],
  ['Idatzi galdera bat eta erantzuna. Aldatu lekuaren, pertsonaren edo kopuruaren datu bat eta berreraiki biak.','Kasua identifikatu dut','Multzo osoa deklinatu dut','Aditzaren komunztadura begiratu dut'],
  ['Sortu esaldi bat terminoaren erabilera erakusteko. Aldatu pertsona, denbora edo hiztunaren asmoa. Zein alde du bigarrenak?','Partaideak zehaztu ditut','Bi adizkiak egiaztatu ditut','Aldaketaren zergatia eman dut'],
  ['Asma ezazu bi lagunen arteko elkarrizketa. Errepikatu esaldi nagusia beste asmo edo galdegai batekin.','Lehen asmoa argitu dut','Doinua edo ordena aldatu dut','Bigarren irakurketa justifikatu dut'],
  ['Idatzi bi gertakari. Elkartu bi modutan eta azaldu bigarren bertsioak zer ñabardura duen.','Bi ideiak gorde ditut','Lotura zehaztu dut','Aditzen amaierak berrikusi ditut'],
  ['Idatzi hiru esaldiko argudio bat. Bigarren bertsioan aldatu ideien arteko lotura edo antolamendua.','Argudioaren haria argia da','Erreferenteak identifika daitezke','Loturaren eragina azaldu dut'],
  ['Jarri adibidea eguneroko mezu batean. Berridatzi beste hartzaile batentzat, datu nagusiei eutsita.','Lehen hartzailea kontuan hartu dut','Datuak gorde ditut','Erregistroa egokitu dut']
 ];
 function locate(u){
  const related=catalog.filter(t=>t.unit&&(t.unit===u||u.startsWith(t.unit+'.')||t.unit.startsWith(u+'.')));
  const rank=t=>Math.abs(t.unit.split('.').length-u.split('.').length)*10+(t.kind===5?-1:t.kind===4?0:1);
  return related.sort((a,b)=>rank(a)-rank(b));
 }
 function refDialog(key){
  const v=lookup(key);if(!v)return;
  const refs=locate(v.unit),exact=refs.filter(t=>t.unit===v.unit),near=refs.filter(t=>t.unit!==v.unit);
  const hits=fold(v.term).length<3?[]:matches(v.term).filter(t=>!refs.includes(t)&&(' '+t.index+' ').includes(' '+fold(v.term)+' '));
  const block=(name,items,n)=>items.length?'<h3>'+name+'</h3>'+items.slice(0,n).map(t=>row(t)).join(''):'';
  popup(v.term,'<p>Euskal Gramatika Osoa · § '+esc(v.unit)+' · '+Number(v.orria)+'. or.</p>'+
    btn('gResearch','Nire bi adibideak '+I('edit',16),'primary',key)+
    block('Atal bereko fitxak',exact,3)+block('Terminoa beste fitxa batzuetan',hits,3)+
    (!exact.length?'<p class="meta">Zenbaki horretarako ez dago fitxa berezirik. Ikus hurbileneko gaiak.</p>':'')+block('Lotutako atalak',near,4));
 }
 function research(key){
  const t=lookup(key);if(!t)return;
  const [lead,...criteria]=workshop[Number(t.unit[0])],r=locate(t.unit).find(x=>x.kind===5&&x.unit===t.unit)||locate(t.unit).find(x=>x.kind===4);
  document.querySelector('dialog[open]')?.close();
  produce({id:'terminoa',title:'Nire bi adibideak',task:'note',tag:'GRAMATIKA · NORBERAREN LANA',local:true,textOnly:true,lead,
    text:t.term+' · § '+t.unit+' · '+Number(t.orria)+'. or.\nIdatzi bi bertsio eta alderatu. Ariketa honetako testua ez da gordeko.',
    model:'Lehenengo esaldian … erabili dut, … adierazteko. Bigarrenean, … aldatu dut. Horren ondorioz, …',
    checks:'Begiratu aipatutako orrialdea. Egiaztatu terminoaren erabilera eta aztertu ea testuinguruak beste aukerarik onartzen duen.',criteria,back:r?'fitxa/'+r.id:'lib'});
 }
 const src=r=>r.unit?'<div class="g-bib"><b>Kontsultarako</b><p>Ilari Zubiri eta Entzi Zubiri, <i>Euskal Gramatika Osoa</i>. 3. argitalpena, 2012. '+stamp(r)+'</p><small>Erreferentzia bibliografikoa. Azalpena eta adibideak HitzBirarenak dira.</small></div>':'';
 function connections(r){
  const words=new Set((r.head+' '+r.terms).split(' ').filter(w=>w.length>3&&!['dira','izan','dugu','nola','beste','dago','perpaus','esaldi','adibide'].includes(w)));
  const rank=v=>(r.parent&&r.parent===v.unit?18:r.parent&&r.parent===v.parent?10:0)+((r.unit&&v.unit&&r.unit===v.unit)?12:r.unit&&v.unit&&r.unit.split('.').slice(0,3).join('.')===v.unit.split('.').slice(0,3).join('.')?7:0)+(v.subject===r.subject?2:0)+Array.from(words).filter(w=>(' '+v.head+' '+v.terms+' ').includes(' '+w+' ')).length*3+Number(v.level===r.level);
  return catalog.filter(v=>v.id!==r.id).map(v=>({v,score:rank(v)})).filter(s=>s.score>1).sort((a,b)=>b.score-a.score).map(v=>v.v)
 }
 function related(r){
  let a=connections(r),n=!r.kind&&nextBook(r);
  const items=spread(a,[n?.id],4);
  const reference=r.unit==='8.2'?['0035','35. araua · Orduak']:r.unit?.startsWith('4.11.')?['0014','14. araua · Hika']:null;
  return (n?'<a class="g-next" href="'+bookUrl(n.id)+'"><small>Hurrengo ikasgaia</small><b>'+esc(n.title)+'</b>'+I('arrow',18)+'</a>':'')+
    (items.length?'<h3>Lotutako gaiak</h3>'+items.map(x=>link(bookUrl(x.id),'<small>'+esc(x.level+' · '+styles[x.kind])+'</small><b>'+esc(x.title)+'</b>','g-related')).join(''):'')+src(r)+(reference?link('https://www.euskaltzaindia.eus/dok/arauak/Araua_'+reference[0]+'.pdf','Euskaltzaindia · '+reference[1],'back'):'')
 }
 function pane(r,body){
  return '<section class="g-wrap"><div class="g-toolbar">'+back('lib','Gramatika')+pin(r)+'</div><div class="g-article"><article><div class="eyebrow">'+esc(r.level+'　 /　 '+subjects[r.subject]+'　 ·　 '+styles[r.kind])+'</div><h1>'+esc(r.title)+'</h1>'+body+'</article><aside id="gAside">'+related(r)+'</aside></div></section>';
 }
 const taskButtons=r=>'<div class="g-actions">'+(r.kind<2?btn('gTry',I('play',15)+'Landu','primary',r.id):'')+btn('gOwn',I('edit',16)+'Nire esaldia','soft',r.id)+'</div>';
 function contrast(r){
  const [title,pairs]=HBGramatika.scenes[r.id];
  return '<section class="g-switch" aria-label="Esaldiak alderatu"><div class="eyebrow">ALDATU IKUSPEGIA</div><h3>'+esc(title)+'</h3>'+
   '<p class="meta">Zer adierazi nahi duzu?</p><div class="g-switches">'+pairs.map(([label],i)=>'<button data-act="gSwitch" data-val="'+i+'" aria-pressed="'+(i===0)+'" aria-controls="gLine"><span>'+String(i+1)+'</span>'+esc(label)+'</button>').join('')+'</div>'+
   '<p id="gLine" aria-live="polite">'+mark(pairs[0][1])+'</p>'+
   '<div class="rail">'+btn('gPairSound',I('sound',16)+'Entzun','soft tiny')+btn('gCompare','Hirurak batera','plain tiny')+'</div>'+
   '<div id="gAllLines" hidden>'+pairs.map(([t,v])=>'<p><small>'+esc(t)+'</small>'+mark(v)+'</p>').join('')+'</div>'+
   '<div class="g-actions">'+btn('gVariants','Hautatu esaldi egokia'+I('arrow',16),'primary',r.id)+'<small>3 ariketa</small></div></section>';
 }
 function guidePage(r){
  const q=questions(r)[0];
  return '<p class="g-intro">'+esc(r.desc)+'</p><div class="g-couplet"><div class="g-pair"><b>A</b><p>'+mark(r.a)+'</p></div><div class="g-pair"><b>B</b><p>'+mark(r.b)+'</p></div></div><div class="rail">'+listenBtn(plain(r.a+' '+r.b))+'</div>'+
    '<h2>Zer aldatu da?</h2><p>'+esc(r.note)+'</p>'+contrast(r)+
    '<div class="g-drill"><div class="eyebrow">HUTSUNEA BETE</div><h3>'+esc(q.prompt)+'</h3><div class="g-actions">'+q.options.map(v=>btn('gAnswer',esc(v),'soft',v)).join('')+'</div><div id="gFeed" role="status"></div></div>'+
    '<h2>Zure txanda</h2><p>'+esc(r.task)+'</p>'+taskButtons(r)+'<p class="meta">«Landu» sakatuta, hautatu erantzuna eta berreraiki adibidea oroimenez.</p>';
 }
 function cardPage(r){
  const c=r.card;
  return '<p class="g-intro">'+esc(c.explain)+'</p><div class="g-couplet">'+(c.examples||[]).map((b,i)=>'<div class="g-pair"><b>'+String.fromCharCode(i+65)+'</b><p>'+esc(b)+'</p></div>').join('')+'</div>'+
    (c.contrast?'<h2>Erreparatu aldeari</h2><p>'+esc(c.contrast)+'</p>':'')+taskButtons(r)+'<p class="meta">Praktikarako fitxa. Hizkuntza-berrikuspena egiteke.</p>'
 }
 function smallPage(r){
  const z=r.extra;
  const samples=Array.isArray(z.examples)?z.examples.map(t=>typeof t==='string'?t:t.eu||t.text_eu||t.text||t.sentence||'').filter(e=>e&&eu(e)):[];
  return '<p class="g-intro">'+esc(z.summary||'')+'</p>'+rich(z.explanation!==z.summary?z.explanation:'')+
   samples.map(s=>'<p class="g-model">'+esc(s)+'</p>').join('')+(z.key_point&&eu(z.key_point)?'<div class="g-note">'+rich(z.key_point)+'</div>':'')+taskButtons(r)
 }
 const titles={usage:'Erabilera',contrast:'Bereizketa',formation:'Nola osatu',summary:'Laburpena',definition:'Zer da?',warning:'Kontuz',exam_tip:'Azterketan',advanced_note:'Sakontzeko',taxonomy:'Sailkapena',explanation:'Azalpena'};
 const roles={good:'Adibidea',bad:'Berrikustekoa',contrast:'Alderatu',better:'Bertsio hobetua'};
 async function detail(r){
  if(memo.has(r.id))return memo.get(r.id);
  const req=await Promise.all([
   cp().from('public_editorial_grammar_entries').select('explanation_eu,use_when_eu,avoid_when_eu,warning_eu,source_guideline').eq('id',r.key).single(),
   cp().from('public_editorial_grammar_entry_sections').select('section_type,title_eu,body_eu,level_min').eq('entry_id',r.key).order('sort_order').limit(80),
   cp().from('public_editorial_grammar_entry_examples').select('example_type,text_eu,explanation_eu').eq('entry_id',r.key).order('sort_order').limit(60)
  ]);
  if(req.some(a=>a.error))throw Error('Ezin izan da fitxa osatu.');
  const [main,s,e]=req.map(a=>a.data);
  const clean=t=>t&&eu(t)?t:'';
  const sub=s.filter(z=>clean(z.body_eu)&&clean(z.title_eu||'eu'));
  const ex=e.filter(z=>clean(z.text_eu));
  const html='<p class="g-intro">'+esc(r.desc)+'</p>'+rich(main.explanation_eu!==r.desc?clean(main.explanation_eu):'')+
   (clean(main.use_when_eu)?'<h2>Noiz erabili?</h2>'+rich(main.use_when_eu):'')+
   (ex.length?'<h2>Adibideak</h2>'+ex.map(z=>'<div class="g-ex '+(z.example_type==='bad'?'g-bad':'')+'"><small>'+esc(roles[z.example_type]||'Adibidea')+'</small><p class="g-model">'+esc(z.text_eu)+'</p>'+rich(clean(z.explanation_eu))+'</div>').join(''):'')+
   (clean(main.warning_eu)||clean(main.avoid_when_eu)?'<div class="g-note"><strong>Kontuz</strong>'+rich(clean(main.avoid_when_eu))+rich(clean(main.warning_eu))+'</div>':'')+
   (sub.length?'<h2>Sakontzeko</h2>'+sub.map(z=>'<details class="g-moretext"><summary><small>'+esc([z.level_min,titles[z.section_type]||'Gehiago'].filter(Boolean).join(' · '))+'</small>'+esc(plain(z.title_eu||titles[z.section_type]||'Azalpena'))+'</summary>'+rich(z.body_eu)+'</details>').join(''):'')+
   taskButtons(r);
  memo.set(r.id,html);return html;
 }
 async function page(id){
  const request=++screen;state.open=id;refCache.clear();
  const current=()=>request===screen&&location.hash==='#fitxa/'+encodeURIComponent(id);
  let r=byId(id);
  if(!r&&!loaded){show(back('lib','Gramatika')+'<p>Fitxa kargatzen…</p>');await live();if(!current())return;r=byId(id)}
  if(!r){show(back('lib','Gramatika')+'<p>Ezin izan da sarrera ireki. Egiaztatu konexioa.</p>'+btn('gReload','Berriro saiatu','soft',id));return}
  if(!r.kind){if(state.tab==='path'&&!state.q){state.lv=r.level;state.lastUser=db.lv}progress.last[r.level]=r.id;save()}
  if(r.kind===2){
   show(pane(r,'<div id="gReading"><p class="g-intro">'+esc(r.desc)+'</p><p>Kargatzen…</p></div>'));
   try{const html=await detail(r);if(current()&&$('gReading'))$('gReading').innerHTML=html}
   catch{if(current()&&$('gReading'))$('gReading').innerHTML='<p>'+esc(r.desc)+'</p>'+btn('gReload','Berriro saiatu','soft',id)}
   return;
  }
  show(pane(r,(r.kind===5?sakon.article(r):r.kind===4?sakon.branch(r)+lab.article(r):r.kind===1?cardPage(r):r.kind===3?smallPage(r):guidePage(r))+originPanel(r)));
  if(!loaded)live().then(()=>{if(current()&&$('gAside'))$('gAside').innerHTML=related(r)});
 }
 function own(id){
  if(byId(id)?.kind===5)return sakon.write(byId(id));
  const r=byId(id),ex=r.kind===0?plain(r.a+'\n'+r.b):r.kind===1?r.card.examples?.join('\n'):r.kind===4?r.sample+'\n'+r.pair+'\n'+r.near+'\n'+r.formal:r.desc;
  produce({id:'gram-'+id,back:'fitxa/'+id,title:r.title,tag:r.level+' · GRAMATIKA',task:'note',lead:r.task||'Erabili ikasitakoa egoera berri batean. Idatzi zeure adibidea eta azaldu zergatik aukeratu duzun egitura hori.',text:r.desc,model:ex||r.desc,checks:r.note||r.card?.contrast||'Bilatu zure adibidean arauari dagokion zatia. Alderatu ereduarekin.',criteria:['Egoera berria sortu dut','Egitura testuingurura egokitu dut','Esanahia eta forma egiaztatu ditut']});
 }
 function record(q,ok){
  sakon.record(q,ok);
  if(!q.lesson||!ok)return;
  if(q.lesson.startsWith('argi-'))lab.record(q,ok);
  if(q.id.startsWith('alda.')){
    const steps=progress.steps??={};steps[q.lesson]=(steps[q.lesson]||0)|(1<<Number(q.id.split('.').pop()));
    if(steps[q.lesson]===7)progress.done[q.lesson]=today()||1;
  }
  if(q.id.startsWith('oro.')||q.id.startsWith('g.'))progress.done[q.lesson]=today()||1
 }
 function run(r,recall=false){
  const a=questions(r);quiz(recall?a.slice(1):a,r.title,{task:'grammar',return:'fitxa/'+r.id,continue:()=>own(r.id)});
 }
 const draw=()=>{state.limit=18;showList()};
 const actions={
  ...lab.actions,...sakon.actions,
  gLv:v=>{if(state.tab==='path'&&!state.q)state.lv=v;else state.searchLv=v==='all'?'':v;state.letter='';draw()},
  gAll:v=>{state.tab='az';state.searchLv=v;state.letter='';draw();$('gNav').scrollIntoView()},
  gTab:v=>{state.q='';state.tab=v;state.sub=0;state.letter='';state.searchLv='';$('finder').value='';draw()},
  gClear:()=>{state.q='';$('finder').value='';state.searchLv='';state.letter='';draw();$('finder').focus()},
  gSubject:v=>{state.sub=Number(v);draw();$('gNav').scrollIntoView()},
  gLetter:v=>{state.letter=v;draw()},
  gMore:()=>{state.limit+=30;showList()},
  gRefresh:()=>{connect=null;loaded=false;lib()},
  gReload:id=>{connect=null;loaded=false;page(id)},
  gPin:id=>{
    const r=byId(id);if(keep(r))delete progress.marks[id];else progress.marks[id]=today()||1;
    save();const old=root.querySelector('[data-act=gPin]');if(old)old.outerHTML=pin(r);say(keep(r)?'Gramatikan gorde da.':'Gordetakoen zerrendatik kendu da.');
  },
  gSwitch:v=>{
   const line=$('gLine');if(!line)return;
   for(const el of root.querySelectorAll('[data-act=gSwitch]'))el.setAttribute('aria-pressed',String(el.dataset.val===v));
   line.innerHTML=mark(HBGramatika.scenes[state.open][1][+v][1]);
  },
  gPairSound:()=>speak(1,$('gLine').textContent),
  gCompare:()=>{const group=$('gAllLines');group.hidden=!group.hidden;const b=root.querySelector('[data-act=gCompare]');b.textContent=group.hidden?'Hirurak batera':'Ezkutatu';b.setAttribute('aria-expanded',String(!group.hidden))},
  gVariants:id=>{
   const r=byId(id);quiz(B.select(variants(r),3,db.seen),r.title,{task:'grammar',return:'fitxa/'+r.id,continue:()=>own(r.id)});
  },
  gTry:id=>run(byId(id)),gRecall:id=>run(byId(id),true),gOwn:own,
  gAnswer:v=>{
   const r=byId(state.open),q=questions(r)[0],ok=v===q.answer;
   if(!$('gFeed')||$('gFeed').textContent)return;
   for(const el of root.querySelectorAll('[data-act=gAnswer]')){el.disabled=true;el.classList.toggle('g-correct',el.dataset.val===q.answer);el.classList.toggle('g-miss',!ok&&el.dataset.val===v)}
   B.record(db,q,ok,today());db.seen.push(q.id);save();
   $('gFeed').innerHTML='<div class="response '+(ok?'':'miss')+'"><strong>'+(ok?'Bikain!':'Erantzuna · '+esc(q.answer))+'</strong><p>'+esc(r.note)+'</p></div>'+btn('gRecall','Gogoratu adibidea'+I('arrow',16),'primary',r.id);
   $('gFeed').scrollIntoView({block:'nearest'});
  },
  gUnit:lv=>{
   const qs=B.select(track(lv).flatMap(r=>[questions(r)[0],...variants(r)]),6,db.seen);
   quiz(qs,lv+' · Gramatika',{task:'grammar',return:'lib',continue:()=>own(qs[0].lesson)});
  },
  gRef:refDialog,gOrigin:origin,gResearch:research,
  gSources:()=>popup('Iturriak eta irizpideak','<p><b>Ilari Zubiri eta Entzi Zubiri.</b> <i>Euskal Gramatika Osoa</i>. IkasBook, 3. argitalpena, 2012. Fitxetan § ikurrak atal zenbakia adierazten du. Orrialdeak liburuarenak dira.</p><p>Elkar, <i>Gramatika. Lan-koadernoa</i>, 13–16 (B2) eta 17–20 (C1). Erreferentziek gaia aurkitzen laguntzen dute. Lantegietako testuak eta ariketak HitzBirarenak dira.</p><p>HitzBirak sortu ditu ikasgaiak eta mailen araberako ibilbideak. Mailak ikasteko orientabideak dira. Ez dira azterketa bateko eduki ofizialen zerrenda.</p><p>Hizkera bat baino gehiago egokia denean, erreparatu testuinguruari. Eredu jakin bat gogoratzeko ariketetan, adibideko forma zehatza eskatzen da.</p><p>Sustraiko artikuluek erabilera, adibideak eta azalpen osagarriak biltzen dituzte. Zalantza arauemaileetarako, ikusi Euskaltzaindiaren indarreko arauak.</p><div class="rail">'+link('https://www.euskaltzaindia.eus/','Euskaltzaindia')+link('https://www.habe.euskadi.eus/helduen-euskalduntzearen-oinarrizko-curriculuma-heoc/webhabe00-edukiak/eu/','HABE · HEOC')+'</div>')
 };
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&$('finder')&&!e.target.matches('input,textarea,select')&&!document.querySelector('dialog[open]')){e.preventDefault();$('finder').focus()}});
 return {lib,page,lab,sakon,locate,actions,record,questions,variants,track,books,queue,own};
}
