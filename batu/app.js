'use strict';
(async()=>{
const B=Batu,D=BatuData,$=id=>document.getElementById(id),root=$('content'),modal=$('modal'),cloud=window.SustraiCloud;
const esc=t=>String(t??'').replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'})[k]);
const lines=t=>esc(t).replace(/\n/g,'<br>');
const icons={
 home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3z',practice:'M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1zM12 6v15',ear:'M3 14v-3a9 9 0 0 1 18 0v3M3 13h4v8H5a2 2 0 0 1-2-2zM21 13h-4v8h2a2 2 0 0 0 2-2z',exam:'M9 5H5v16h14V5h-4M9 3h6v4H9zM8 14l3 3 5-6',notes:'M6 3h13v18H6zM3 7h5M3 12h5M3 17h5M11 8h5M11 12h3',
 arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',down:'m6 9 6 6 6-6',mic:'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-4 0h8',book:'M6 3h12v18l-6-4-6 4z',time:'M12 7v5l4 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',ok:'m4 12 5 5L20 6',play:'M7 4v16l13-8z',close:'M5 5l14 14M19 5 5 19',edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',repeat:'M3 12a9 9 0 1 0 3-7L3 8m0-6v6h6',sound:'M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 4a11 11 0 0 1 0 16',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
};
const I=(k,w=20)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const btn=(a,t,c='soft',data='')=>'<button type="button" class="'+c+'" data-act="'+a+'" data-val="'+esc(data)+'">'+t+'</button>';
const link=(url,t,c='soft')=>'<a class="'+c+'" href="'+esc(url)+'">'+t+'</a>';
const go=r=>{if(location.hash==='#'+r)route();else location.hash=r};
const wrap=(a,b)=>'<div class="row">'+a+b+'</div>';
const opt=(v,t,sel)=>'<option value="'+esc(v)+'" '+(sel===v?'selected':'')+'>'+esc(t)+'</option>';
const parse=HitzPlan.parse,today=HitzPlan.day,bankReq=fetch('/batu/banks.json?v=1').then(r=>r.json()).catch(()=>null);
await cloud.ready;
const store=cloud.storage,canSave=cloud.canSaveStories(),key='sustrai-batu-v1';
const readPlan=()=>HitzPlan.load(store.getItem(HitzPlan.key),today(),'C1');
const plan=readPlan();
let db={lang:'es',lv:plan.prefs.level,minutes:plan.prefs.minutes,chapter:{},finished:{},city:{},circuits:{},choice:{},stats:{},reviews:{},notes:[],stars:[],seen:[],history:[],runs:{},custom:[],...parse(store.getItem(key),{})};
const T=(es,eu)=>db.lang==='eu'?eu:es,L=()=>Math.max(0,D.levels.indexOf(db.lv));
let bank=await bankReq,timeout,routeId=0,session=null,mediaStream=null,recorder=null,soundUrl=null,clock,activeText='',recorded=false,request=0,clockEnd=0,wordIndex=0,examOrg=D.exams[db.exam]?db.exam:'HABE';
let source=[],remoteList=[],dbOk=false,privateOk=false,topic='all',filter='all',mediaLevel='all';
const say=t=>{clearTimeout(timeout);$('notice').textContent=t;$('notice').classList.add('visible');timeout=setTimeout(()=>$('notice').classList.remove('visible'),3800)};
const archiveKey=n=>key+'-book-'+n;
const allTexts=()=>{
 const full=db.notes.slice();
 for(let i=(db.volumes||0)-1;i>=0;i--)full.push(...parse(store.getItem(archiveKey(i)),[]));
 return full;
};
function archiveTexts(){
 // Move older entries into page-sized chunks, keeping the complete two-turn texts.
 while(db.notes.length>12){
  const n=db.volumes||0,name=archiveKey(n),page=JSON.stringify(db.notes.slice(-10));
  store.setItem(name,page);
  if(store.getItem(name)!==page)return false;
  db.volumes=n+1;db.notes.splice(-10);
 }
 return true;
}
const save=()=>{
 if(!canSave)return say(T('Sesión de solo lectura. Vuelve a entrar antes de guardar.','Saioa irakurtzeko soilik da.'));
 db.history=db.history.slice(-100);db.seen=db.seen.slice(-200);if(!archiveTexts())return say(T('Sin espacio. Descarga el cuaderno desde esta pantalla.','Ez dago lekurik. Deskargatu koadernoa.'));
 let raw=JSON.stringify(db);
 while(raw.length>235000&&db.reviews&&Object.keys(db.reviews).length>5){delete db.reviews[Object.keys(db.reviews)[0]];raw=JSON.stringify(db)}
 if(raw.length>245000)return say(T('Espacio insuficiente. Exporta el cuaderno.','Ez dago lekurik. Esportatu koadernoa.'));
 store.setItem(key,raw);
 if(store.getItem(key)!==raw)return say(T('El navegador no ha guardado tus cambios.','Ezin izan dira aldaketak gorde.'));
 return true;
};
function finish(k,title,score){
 const d=today(),p=readPlan();
 if(canSave){HitzPlan.record(p,k,score,d);store.setItem(HitzPlan.key,JSON.stringify(p));}
 db.history.push({d,k,title,score});save();nav();
}
const due=()=>Object.entries(db.reviews).filter(([,v])=>v.due<=today()).sort((a,b)=>a[1].due-b[1].due);
function nav(){
 document.documentElement.lang=db.lang;
 const tabs=[['home','home','Hoy','Gaur'],['practice','practice','Practicar','Landu'],['listen','ear','Escuchar','Entzun'],['exam','exam','Exámenes','Azterketak'],['notes','notes','Cuaderno','Koadernoa']];
 let active=location.hash.slice(1).split('/')[0]||'home';
 if(['story','path'].includes(active))active='home';if(active==='case')active='exam';if(['audio','voice'].includes(active))active='listen';if(active==='review')active='notes';if(['lab','talk','lib','room','scene','city','write','quiz','course','life','remote','discover'].includes(active))active='practice';
 $('tabs').innerHTML=tabs.map(([id,icon,es,eu])=>'<a href="#'+id+'" '+(active===id?'aria-current="page"':'')+'>'+I(icon,18)+T(es,eu)+(id==='notes'&&due().length?'<b>'+due().length+'</b>':'')+'</a>').join('');
 $('settings').innerHTML=btn('language',db.lang==='es'?'EU':'ES','plain lang')+btn('levels',esc(db.lv)+I('down',15),'level');
}
function show(html){
 root.innerHTML=html;root.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
}
function popup(h,html){modal.innerHTML=wrap('<h2>'+esc(h)+'</h2>','<button class="plain" data-act="close" aria-label="Itxi · Cerrar">'+I('close')+'</button>')+html;modal.showModal()}
const back=(where='practice',txt=T('Práctica','Praktika'))=>link('#'+where,I('back',17)+esc(txt),'back');
const duration=()=>db.minutes===5?5:db.minutes===30?15:10;
const passed=i=>db.finished[db.lv+i]||i<(db.chapter[db.lv]||0);
const doneChapter=()=>Getaria.every((_,j)=>passed(j));
const chapterIndex=()=>doneChapter()?5:Getaria.findIndex((_,j)=>!passed(j));
function activityWeek(plan){
 const w=HitzPlan.week(plan);
 for(const d of w.days)if(!d.entries.length&&db.history.some(v=>v.d===d.date))d.entries=['batu'];
 w.active=w.days.filter(d=>d.entries.length).length;return w
}
function levels(){
 popup(T('Mi recorrido','Nire ibilbidea'),'<p>'+T('Elige el nivel de práctica. Puedes cambiarlo en cualquier momento.','Aukeratu praktika-maila. Nahi duzunean alda dezakezu.')+'</p><div class="levels">'+D.levels.map((l,i)=>btn('level','<strong>'+l+'</strong><span>'+esc(D.angles[i][0])+'</span>',db.lv===l?'picked':'',l)).join('')+'</div><h3>'+T('Tiempo diario','Eguneko tartea')+'</h3><div class="rail">'+[5,15,30].map(m=>btn('minutes',m+' min',db.minutes===m?'primary':'soft',m)).join('')+'</div><hr>'+btn('diagnostic',T('Orientarme con 6 preguntas','6 galderako orientazioa')+I('arrow'),'primary')+'<p class="meta">'+T('Orientación de lectura. No certifica el nivel.','Irakurmenaren orientazioa. Ez da maila-ziurtagiria.')+'</p>');
}
function tile(url,n,title,desc,meta){
 return '<a class="tile" href="#'+url+'"><div class="photo p'+n+'"></div><div class="inside"><div class="eyebrow">'+esc(meta)+'</div>'+wrap('<h3>'+esc(title)+'</h3>',I('arrow',18))+'<p>'+esc(desc)+'</p></div></a>';
}
function home(){
 const i=chapterIndex(),c=Getaria[i],p=readPlan(),w=activityWeek(p),n=due().length,dt=today(),count=db.history.filter(h=>h.d===dt).length;
 const hero='<section class="hero"><div class="copy"><div class="eyebrow"><span class="dot"></span> GETARIA　 /　'+(i+1)+' '+T('DE','/')+' 6　 ·　'+esc(db.lv)+'</div><h1>'+esc(c.title)+'</h1><p>'+esc(T(['Un sobre azul en el puerto. Media foto. ¿A quién va dirigida la carta?','Tres golpes en la puerta. Alguien quiere que escuches una grabación.','Una canción entre la niebla. ¿Quién cantaba desde abajo?','Una mujer reconoce tu foto y guarda un secreto de hace treinta años.','El reloj marca las siete. Te queda una hora para reunir dos voces.','Falta un verso. Esta vez lo vas a escribir tú.'][i],c.hook))+'</p><div class="rail">'+link('#story/'+i,I('play',16)+T(doneChapter()?'Volver al final':db.runs[db.lv+i]?'Continuar':'Entrar en la historia',doneChapter()?'Amaierara':db.runs[db.lv+i]?'Jarraitu':'Hasi istorioa'),'primary')+link('#path',T('Capítulos','Atalak')+I('arrow',16),'plain')+'</div></div></section>';
 const routeLabel=T('Tu sesión de hoy','Gaurko saioa');
 const quick=(dest,icon,t,sub)=>link('#'+dest,'<span class="disc">'+I(icon,21)+'</span><span><strong>'+esc(t)+'</strong><small>'+esc(sub)+'</small></span>'+I('arrow',17),'quick');
 const nextG=nextCity();
 const routeSteps=[nextG===-1?quick('talk','mic',D.talk[L()][0],T('Ensaya una conversación','Elkarrizketa landu')):quick('scene/'+nextG,'mic',Gasteiz[nextG][0],T('Gasteiz · Conversación '+(nextG%4+1)+' de 4','Gasteiz · '+(nextG%4+1)+'. elkarrizketa')) ,quick(n?'review':'daily','repeat',n?T('Volver a intentar','Saiatu berriro'):T('Reto del día','Eguneko erronka'),n?n+T(' para repasar',' berrikusteko'):duration()+T(' preguntas variadas',' galdera')),quick(db.exam?'exam/'+db.exam:'write','edit',db.exam?D.exams[db.exam][0]:T('Un mensaje para Ane','Anerentzako mezua'),db.exam?T('Ir a mi preparación','Azterketa prestatu'):T('Escribe y compara','Idatzi eta alderatu'))];
 if(n)[routeSteps[0],routeSteps[1]]=[routeSteps[1],routeSteps[0]];
 const take=db.exam||Object.keys(db.circuits).reverse().find(k=>[1,2].includes(db.circuits[k].part));
 if(take&&Object.hasOwn(Saiakerak,take)){
   const stage=db.circuits[take]?.part||0;
   const pending=stage===1||stage===2;
   const where=pending?'case/'+take:'exam/'+take;
   const line=pending?T(stage===1?'Continuar con la redacción':'Defender mi propuesta',stage===1?'Jarraitu idazmenarekin':'Defendatu proposamena'):T('Mi preparación','Nire prestaketa');
   if(db.exam)routeSteps.pop();
   routeSteps.splice(!pending&&n&&db.minutes>5?1:0,0,quick(where,stage===2?'mic':stage===1?'edit':'exam',D.exams[take][0]+' · '+line,pending?Saiakerak[take][0]:T('Elegir ejercicio o modelo','Ariketa edo eredua aukeratu')));
 }
 show('<div class="hello">'+wrap('<div><div class="eyebrow">'+T('TU EUSKERA','ZURE EUSKARA')+'</div><h2>'+(['Egun on','Arratsalde on','Gabon'][new Date().getHours()<14?0:new Date().getHours()<21?1:2])+ '!</h2></div>','<div class="week" aria-label="'+w.active+' '+T('días activos','egun aktibo')+'">'+w.days.map((d,j)=>'<span class="'+(d.entries.length?'hit ':'')+(d.date===dt?'now':'')+'">'+T('LMXJVSD','A A A O O L I'.replaceAll(' ',''))[j]+'<i>'+(d.entries.length?I('ok',12):'')+'</i></span>').join('')+'</div>')+'</div>'+hero+
 wrap('<h2>'+routeLabel+'</h2>',btn('levels',I('time',16)+db.minutes+' min '+I('down',15),'plain'))+
 '<div class="grid">'+routeSteps.slice(0,db.minutes===5?1:db.minutes===15?2:3).join('')+'</div>'+
 (count?'<p class="meta">'+T('Actividades de hoy','Gaurko jarduerak')+' · '+count+'</p>':'')+
 wrap('<h2>'+T('Explora a tu ritmo','Zure erritmoan')+'</h2>',link('#practice',T('Ver todo','Dena ikusi')+I('arrow',16),'back'))+
 '<div class="grid cards">'+tile('listen',0,'Benetako ahotsak',T('De las fiestas de Mutriku a una entrevista con Jasone Osoro.','Mutrikuko jaietatik Jasone Osororen elkarrizketara.'),'ENTZUMENA')+
 tile('lab',1,'Hizkuntza-laborategia',T('Verbos, casos y gramática con ejemplos y práctica.','Aditzak, kasuak eta gramatika adibideekin.'),'GRAMATIKA')+
 tile('exam',2,'Azterketak',T('Prepara tu prueba por destrezas o a contrarreloj.','Landu trebetasunak edo egin erlojupeko saioa.'),'HABE · IVAP · EGA · HEO')+'</div>'+
 (doneChapter()?link('#course',T('Siguiente serie · Radio de barrio','Hurrengo saila · Auzoko irratia')+I('arrow'),'primary'):'')+
 '<footer>'+T('Tu progreso se guarda ','Zure aurrerapena ')+(cloud.user()?T('en tu cuenta','zure kontuan gordetzen da'):T('en este navegador','nabigatzaile honetan gordetzen da'))+' · '+link('/mi-espacio/',T('Mi espacio','Nire espazioa'),'back')+'</footer>');
}
function paths(){
 show(back('home','HitzBira')+'<h1>Getariako misterioa</h1><p>'+esc(D.angles[L()][1])+'</p><div class="grid cards">'+Getaria.map((c,i)=>tile('story/'+i,i%4,c.title,c.objective,(passed(i)?'✓ ':'')+'0'+(i+1)+' / 06')).join('')+'</div>'+link('/#istorioa',T('Abrir la edición original de Getaria','Ireki Getariako jatorrizko bertsioa'),'soft'));
}
const resource=(url,icon,t,sub)=>link(url,I(icon,25)+'<div><strong>'+esc(t)+'</strong><small>'+esc(sub)+'</small></div>'+I('arrow',17),'resource');
function practice(){
 const R=resource;
 const items=[
 ['#city','mic','Gasteiz · Kontzertua',T('Escucha, reconstruye y responde','Entzun, berreraiki eta erantzun')],
 ['#path','practice','Getariako misterioa',T('Seis capítulos con decisiones','Sei atal erabakiekin')],
 ['#life','edit','Eguneroko mezuak',T('Trae un mensaje y prepara una respuesta','Ekarri mezu bat eta prestatu erantzuna')],
 ['#talk','mic','Mintzamena',T('Conversación, réplica y grabación','Elkarrizketa, erantzuna eta grabazioa')],
 ['#listen','ear','Entzumena',T('Radio, testimonios y audios de examen','Irratia, lekukotasunak eta probak')],
 ['#lab','grid','Aditzak eta deklinabidea',T('Laboratorio y ejercicios por forma','Laborategia eta formak')],
 ['#lib','search','Gramatika',T('Busca una duda y pruébala','Bilatu zalantza eta praktikatu')],
 ['#course','practice','Auzoko irratia',T('Misiones, lecturas y prensa','Misioak, irakurgaiak eta prentsa')],
 ['#write','edit','Idazmena',T('Escribir, editar y guardar','Idatzi, editatu eta gorde')],
 ['#exam','exam','Azterketak',T('Pruebas por convocatoria o destreza','Deialdiak eta trebetasunak')],
 ['#custom','grid',T('A tu medida','Zure neurrira'),T('Temas, cantidad y tiempo','Gaiak, kopurua eta denbora')],
 ['#review','repeat',T('Repaso','Berrikuspena'),T('Recuerda sin pistas','Gogoratu laguntzarik gabe')],
 ['#notes','notes','Nire hitzak',T('Palabras y ejemplos guardados','Gordetako hitzak eta adibideak')]
 ];
 const extra=[
 ['/laborategia/?atala=bidea','practice','Bidea · Bira','HitzBira · A1–C2'],
 ['/gramatika/ibilbidea/','grid','Gramatika B2','Ikasketa-ibilbidea'],
 ['/baliabideak/?praktika=1','grid','Adizkiak','Orainaldia · Iragana · Trinkoak'],
 ['/idazlanak/tailerra/','edit','Idazketa-tailerra','Lokailuak · Akatsak · Berridazketa'],
 ['/jokoak/zinok/','grid','Zinok','Sinonimoak'],
 ['/jokoak/gurutzegramak/','grid','Gurutzegramak','Hiztegia'],
 ['/jokoak/teusk/','grid','Teusk','Gramatika'],
 ['/jokoak/mintzakats/','grid','Mintzakats','Akatsak zuzentzen'],
 ['/ariketak/','practice','Ariketa gehiago','Sustrai · Praktika']
 ];
 show('<div class="eyebrow">A1 — C2</div><h1>'+T('¿Qué quieres practicar?','Zer landu nahi duzu?')+'</h1>'+btn('diagnostic',T('Orientar mi nivel','Nire maila orientatu'),'soft')+'<div class="grid list">'+items.map(r=>R(...r)).join('')+'</div><h2>'+T('Talleres y juegos','Tailerrak eta jokoak')+'</h2><div class="grid list">'+extra.map(r=>R(...r)).join('')+'</div>');
}
function uiTitle(t,sub=''){return '<div class="eyebrow">'+esc(sub)+'</div><h1>'+esc(t)+'</h1>'}
const frame=(html,head='')=>show('<div class="focus">'+head+'<section class="paper">'+html+'</section></div>');
function quiz(items,title,opts={}){
 if(!items.length){frame('<h2>'+T('No hay ejercicios con esta selección.','Ez dago ariketarik aukera horiekin.')+'</h2>'+back());return;}
 session={items,title,i:0,correct:0,errors:[],self:0,answers:[],opts,start:Date.now(),locked:false};
 if(opts.time){startClock(opts.time,()=>{if(!session||session.ended)return;while(session.i<items.length){score(items[session.i],'');session.i++}summary()})}
 if(opts.story!==undefined)session.i=db.runs[db.lv+opts.story]?.i||0;
 nextQ();
}
const clockHtml=()=>'<b class="clock" id="clock"></b>';
const showAudio=id=>'<iframe title="Entzungaia" allow="autoplay" referrerpolicy="no-referrer" src="https://drive.google.com/file/d/'+encodeURIComponent(id)+'/preview" width="100%" height="110"></iframe><details><summary>'+T('Si no se reproduce','Entzuten ez bada')+'</summary><p>'+T('Comprueba el acceso de Drive o selecciona tu copia local del audio.','Egiaztatu Driveko sarbidea edo aukeratu tokiko audioa.')+'</p><input type="file" id="local" accept="audio/*"><audio id="myAudio" controls></audio></details>';
function bindLocal(){
 if($('local'))$('local').onchange=()=>{const f=$('local').files[0];if(f){clearBlob();soundUrl=URL.createObjectURL(f);$('myAudio').src=soundUrl}};
}
function listenBtn(text){
 activeText=text;
 return btn('speak',I('sound',17)+T('Escuchar','Entzun'),'soft tiny')+btn('slow','0,75×','soft tiny');
}
function nextQ(){
 const {items,i,title,opts}=session,q=items[i],c=opts.story!==undefined?Getaria[opts.story]:null;
 session.locked=false;
 if(c&&i===1&&!db.runs[db.lv+opts.story]?.branch)return choosePath(c);
 const header=wrap(back(opts.return||'practice',opts.return==='exam'?'Azterketak':title),'<span class="meta">'+(i+1)+' / '+items.length+' '+clockHtml()+'</span>')+'<progress max="'+items.length+'" value="'+i+'"></progress>';
 const scene=q.context?'<div class="excerpt" lang="eu">'+lines(q.context)+'</div>':'';
 let controls='';
 if(opts.city!=null)controls='<div class="rail">'+listenBtn(q.context)+'</div><details><summary>'+T('Tu misión','Zure egitekoa')+'</summary><p>'+esc(Gasteiz[opts.city][7])+'</p></details>';
 if(c&&i===0)controls='<div class="rail">'+listenBtn(q.context)+btn('gloss',I('book',16)+T('Palabras','Hitzak'),'soft tiny')+'</div>';
 if(c&&i===1)controls='<p class="reply">'+esc(c.paths[db.runs[db.lv+opts.story].branch-1][2])+'</p>';
 const answers=q.options?.length?q.options.map((a,j)=>btn('pick','<span>'+String.fromCharCode(65+j)+'</span><div>'+esc(/^[A-H][.)]\s/.test(a)?a.slice(2).trim():a)+'</div>','option',j)).join(''):
 '<form id="fill"><label for="typed">'+T('Tu respuesta','Zure erantzuna')+'</label><input id="typed" required maxlength="600" autocomplete="off" spellcheck="false"><button class="primary">'+T(q.self?'Ver modelo':opts.test?'Siguiente':'Comprobar',q.self?'Ikusi eredua':opts.test?'Hurrengoa':'Egiaztatu')+I('arrow',17)+'</button></form>';
 const body='<div class="eyebrow">'+esc(q.name||title)+'</div>'+scene+controls+
 (q.cue?'<p>'+I('time',15)+' '+esc(q.cue)+'</p>':'')+
 ((!opts.test&&q.help)||q.translation&&!opts.test?'<details><summary>'+T('Una pista','Pista bat')+'</summary><p>'+lines([q.help,q.translation].filter(Boolean).join('\n'))+'</p></details>':'')+
 '<h2 lang="eu" class="prompt">'+lines(q.prompt)+'</h2><div class="answers">'+answers+'</div><div id="response" aria-live="polite"></div>'+
 (opts.test?'':btn('skip',T('No lo sé todavía','Oraindik ez dakit'),'plain skipq'));
 if(q.drive&&$('soundDock')?.dataset.track===q.drive){$('panelHead').innerHTML=header;$('panelBody').innerHTML=body}
 else frame((q.drive?'<div id="soundDock" data-track="'+esc(q.drive)+'">'+showAudio(q.drive)+'</div>':'')+'<div id="panelBody">'+body+'</div>','<div id="panelHead">'+header+'</div>');
 if(q.drive)bindLocal();
 if($('fill'))$('fill').onsubmit=e=>{e.preventDefault();if(B.clean($('typed').value))answer($('typed').value)};
 tick();
}
function choosePath(c){
 frame('<div class="eyebrow">'+esc(c.title)+'</div><h2>'+T('¿Qué le dices?','Zer esango diozu?')+'</h2>'+c.paths.map(([eu,es],j)=>btn('branch',esc(eu)+(L()<3?'<small>'+esc(es)+'</small>':''),'option branch',j)).join(''),back('path','Getaria'));
}
function score(q,val){
 const ok=B.match(q,val);
 session.answers.push({q,val,ok});
 if(q.self)session.self++;else{
   if(ok)session.correct++;else session.errors.push(q);
   if(!session.opts.diagnostic){B.record(db,q,ok,today());db.seen.push(q.id);save()}
 }
 return ok;
}
function answer(val){
 if(!session||session.locked||session.ended)return;
 const q=session.items[session.i];session.locked=true;
 const ok=score(q,val);
 if(session.opts.test){advance();return}
 const feedback=q.specific?.find(([k])=>k===val)?.[1]||q.why;
 root.querySelectorAll('.option').forEach((el,j)=>{el.disabled=true;const v=q.options[j];if(v===q.answer)el.classList.add('right');else if(v===val)el.classList.add('wrong')});
 root.querySelectorAll('#fill button,#typed,.skipq').forEach(e=>e.disabled=true);
 const label=q.self?T('Compara con el modelo','Alderatu ereduarekin'):ok?'Bikain!':T('Fíjate en esta pista','Begiratu pista honi');
 const final=session.i+1===session.items.length;
 $('response').innerHTML='<div class="response '+(ok||q.self?'':'miss')+'"><strong>'+label+'</strong>'+(!ok&&!q.self?'<h3>'+esc(q.answer)+'</h3>':'')+'<p>'+lines(feedback)+'</p></div><div class="rail">'+btn('next',T(final?'Continuar':'Siguiente',final?'Jarraitu':'Hurrengoa')+I('arrow',17),'primary')+(!q.remote?btn('pin',I('book',17)+T('Guardar','Gorde')):'')+'</div>';
 $('response').scrollIntoView({block:'nearest'});root.querySelector('[data-act=next]').focus({preventScroll:true});
}
function advance(){
 const z=session;if(!z||!z.locked||z.ended)return;
 if(++z.i>=z.items.length)return summary();
 if(z.opts.story!==undefined){db.runs[db.lv+z.opts.story]={i:z.i};save()}
 nextQ();
}
function summary(){
 clearInterval(clock);
 const z=session;if(z.ended)return;z.ended=true;
 if(z.opts.circuit){
   db.circuits[z.opts.circuit]={part:1,correct:z.correct,start:today()};save();
 }
 if(z.opts.city!=null){const n=z.opts.city;if(db.city[n]!==3)db.city[n]=1;save();return rebuild(n)}
 if(z.opts.story!==undefined){const i=z.opts.story;db.runs[db.lv+i]={i:0,writing:true};save();return storyOutput(i)}
 const num=z.items.length-z.self,scoreText=z.correct+' / '+num;
 if(!z.opts.diagnostic)finish(z.opts.task||'practice',z.title,num?{correct:z.correct,total:num}:undefined);
 const wrong=z.answers.filter(x=>!x.ok&&!x.q.self);
 const advisor=z.opts.diagnostic?'<p>'+T('Empieza por la primera lectura que te ha costado. Esto solo mide seis decisiones de comprensión.','Landu lehenengo zalantza eragin dizun irakurgaia. Sei erabaki baino ez dira.')+'</p>'+btn('levels',T('Elegir nivel','Maila aukeratu'),'primary'):'';
 const detail=(z.opts.test?z.answers:wrong).map(({q,val,ok})=>'<div class="reviewline"><b>'+(ok?'✓ ':'↻ ')+esc(q.name||'')+'</b><p>'+esc(q.prompt)+'</p>'+(!ok?'<small>'+esc(val||'—')+'</small>':'')+'<strong>'+esc(q.answer)+'</strong><p>'+esc(q.why)+'</p></div>').join('');
 const transfer=z.opts.continue;
 frame(uiTitle(num?scoreText:T('Revisión personal','Norberaren berrikuspena'),z.title)+'<p>'+T('Tiempo empleado','Erabilitako denbora')+' · '+mmss(Math.floor((Date.now()-z.start)/1000))+(z.self?' · '+z.self+' '+T('abiertas sin nota','ireki, notarik gabe'):'')+'</p>'+
 advisor+'<div class="rail">'+(z.errors.length&&!z.opts.diagnostic?btn('retry',I('repeat',16)+T('Reintentar fallos','Berriro saiatu'),'primary'):'')+(transfer?btn('extend',(z.opts.circuit?T('Pasar a la redacción','Idazmenera joan'):T('Ahora úsalo','Orain erabili'))+I('arrow'),'primary'):link('#talk',I('mic',15)+T('Hablar','Hitz egin'),'soft'))+link('#home',T('Inicio','Hasiera'),'plain')+'</div>'+detail,back(z.opts.return||'practice',T('Volver','Itzuli')));
}
function daily(test=false,custom=false){
 if(!bank)return unavailable();
 const cards=bank.cards.filter(c=>custom?topic==='all'||c.family===topic:c.level===['Hastapena','Aurrera','Maisutasuna'][Math.floor(L()/2)]);
 const count=custom?Number($('howmany').value):duration(),sec=custom?Number($('howlong').value)*60:0;
 const list=B.select(cards.map(B.grammar),count,db.seen);
 if(!list.length)return say(T('Cambia la selección.','Aldatu aukera.'));
 quiz(list,custom?T('A tu medida','Zure neurrira'):'Gaurko erronka',{test:test||sec>0,time:sec,continue:()=>useCard(list[0])});
}
function useCard(q){
 const example=String(q.help||'').split('\n').slice(1)[0]||q.answer;
 produce({id:q.id+'-apply',title:q.name,lead:T('Utiliza esta estructura en un mensaje sobre algo que te haya pasado hoy.','Erabili egitura hau gaur gertatu zaizun zerbait kontatzeko.'),text:example,model:q.why,checks:T('¿Has cambiado el contexto y mantenido la estructura?','Testuingurua aldatu eta egiturari eutsi diozu?')});
}
function custom(){
 if(!bank)return unavailable();const families=new Map(bank.cards.map(c=>[c.family,c.family.toUpperCase()+' · '+c.title]));
 frame(uiTitle(T('A tu medida','Zure neurrira'),'GRAMATIKA')+'<p>'+T('Practica sin reloj o elige una prueba con corrección al final. Cada tanda prioriza preguntas nuevas.','Praktikatu lasai edo aukeratu amaieran zuzentzeko proba. Galdera berriak lehenesten dira.')+'</p><label>'+T('Tema','Gaia')+'<select id="theme">'+opt('all',T('Todos los temas','Gai guztiak'),topic)+[...families].map(([v,t])=>opt(v,t,topic)).join('')+'</select></label><div class="twice"><label>'+T('Máximo de preguntas','Gehieneko galdera kopurua')+'<select id="howmany">'+[5,10,20,40].map(n=>opt(n,n,10)).join('')+'</select></label><label>'+T('Tiempo','Denbora')+'<select id="howlong">'+opt(0,T('Sin reloj','Erlojurik gabe'),0)+[3,5,10,20,30].map(n=>opt(n,n+' min')).join('')+'</select></label></div>'+btn('custom',T('Empezar','Hasi')+I('arrow'),'primary'),back());
}
function unavailable(){frame('<p>'+T('No se pudo cargar el banco. Tu progreso está guardado por separado.','Ezin izan da bankua kargatu. Zure lana bereiz gordetzen da.')+'</p>'+btn('reload',T('Reintentar','Saiatu berriro'),'primary'),back())}
function startStory(i){
 if(db.runs[db.lv+i]?.writing)return storyOutput(i);
 quiz(B.story(i,L(),Getaria),Getaria[i].title,{story:i,return:'path'});
}
function storyOutput(i){
 const c=Getaria[i],a=D.angles[L()],m=D.mini[i];
 produce({id:'st'+db.lv+i,title:c.title,lead:L()===0?T('Di tu frase y devuelve la pregunta.','Esan zure esaldia eta egin galdera bat.'):a[1],text:L()<=1?m[0]:c.story,model:L()===0?m[6]:L()===1?c.model:a[2]+' · '+c.voice,checks:a[3],task:'story',oral:true,branch:i});
}
function storyEnd(i){
 db.finished[db.lv+i]=true;delete db.runs[db.lv+i];save();
 const c=Getaria[i];frame('<div class="eyebrow">GETARIA · '+(i+1)+' / 6</div><h1>'+esc(c.title)+'</h1><p class="quote">'+esc(c.ending)+'</p><h3>'+T('Fuera del puerto','Portutik kanpo')+'</h3><p>'+esc(D.shift[i][0])+'</p><details><summary>'+T('Una respuesta posible','Erantzun posible bat')+'</summary><p>'+esc(D.shift[i][1])+'</p><b>'+esc(D.shift[i][2])+'</b></details><div class="rail">'+link(i<5?'#story/'+(i+1):'#course',T(i<5?'Siguiente capítulo':'Radio de barrio',i<5?'Hurrengo atala':'Auzoko irratia')+I('arrow'),'primary')+link('#notes',T('Mi cuaderno','Koadernoa'))+'</div>',back('home','HitzBira'));
}
let puzzle=null;
function nextCity(){
 return Gasteiz.findIndex((_,j)=>Math.floor(j/4)===L()&&db.city[j]!==3);
}
function cityMap(){
 const first=L()*4,rows=Gasteiz.slice(first,first+4),hit=rows.filter((_,i)=>db.city[first+i]===3).length;
 const titles=['Lehen agurra','Plazarako bidea','Kontzertua hastear','Azken autobusa','Irratiko kronika','Mahai-ingurua'];
 const goals=['Saluda, pide entradas y presenta a un amigo.','Acordad el trayecto y la hora. Aclara por dónde entrar.','Recupera una bolsa, resuelve un imprevisto y retransmite un cambio.','Negocia una solución para que todos puedan volver a casa.','Relata el concierto sin confundir los datos con las opiniones.','Edita los testimonios. Conserva el tono, el sentido y la incertidumbre.'];
 const eu=['Agurtu, eskatu sarrerak eta aurkeztu lagun bat.','Adostu bidea eta ordua. Argitu nondik sartu.','Aurkitu poltsa, konpondu ezusteko bat eta zabaldu oharra.','Bilatu denak etxera itzultzeko modua.','Kontatu gertatutakoa datuak eta iritziak bereiziz.','Moldatu lekukotzak tonua, esanahia eta zalantzak errespetatuz.'];
 show(back()+'<section class="focus">'+uiTitle(titles[L()],'GASTEIZ · KONTZERTUA')+'<p>'+esc(T(goals[L()],eu[L()]))+'</p><div class="rail">'+D.levels.map(l=>btn('cityLevel',l,l===db.lv?'primary tiny':'soft tiny',l)).join('')+'</div>'+
 '<progress value="'+hit+'" max="4"></progress>'+wrap('<h3>'+T('Escenas','Eszenak')+'</h3>','<b>'+hit+' / 4</b>')+
 '<div class="answers">'+rows.map(([t,x],j)=>resource('#scene/'+(first+j),db.city[first+j]===3?'ok':'mic','0'+(j+1)+' · '+t,x)).join('')+'</div>'+
 '<p class="meta">'+T('Un mismo concierto con seis perspectivas. Cambia de nivel libremente.','Kontzertu bakarra, sei ikuspegi. Aldatu maila nahi duzunean.')+'</p>'+link('#talk',T('Otra conversación','Beste elkarrizketa bat')+I('arrow',16))+'</section>');
}
function startCity(n){
 const lv=D.levels[Math.floor(n/4)];
 if(lv!==db.lv){db.lv=lv;syncPrefs();nav()}
 if(db.city[n]===1)return rebuild(n);
 if(db.city[n]===2)return citySay(n);
 const row=B.city(Gasteiz[n],n);
 quiz([row.q],row.name,{city:n,return:'city'});
}
function rebuild(n){
 const data=B.city(Gasteiz[n],n),list=data.pieces.map((_,j)=>j),mix=B.shuffle(list);
 if(mix.every((v,i)=>v===i))mix.push(mix.shift());
 puzzle={n,data,mix,order:[],cue:false,verified:false};
 frame(uiTitle(data.name,'GASTEIZ · '+db.lv+' · 2 / 3')+'<p>'+T('Reconstruye la frase que acabas de ver. Puede haber otros órdenes válidos. Aquí practicamos la memoria.','Berreraiki ikusi berri duzun esaldia. Beste ordena batzuk ere zuzenak izan daitezke. Oroimena landuko dugu.')+'</p><div class="rail">'+listenBtn(data.model)+btn('reveal',T('Ver de nuevo','Ikusi berriro'),'plain tiny')+'</div><div id="puzzle"></div>',back('city','Gasteiz'));
 drawPuzzle();
}
function drawPuzzle(){
 const {data,mix,order,cue,verified}=puzzle;
 const f=order.map(i=>data.pieces[i]).join(' '),all=order.length===mix.length;
 $('puzzle').innerHTML=(cue?'<p class="quote">'+esc(data.model)+'</p>':'')+'<div class="mine" aria-live="polite">'+esc(f||'…')+'</div>'+
 '<div class="rail">'+mix.filter(i=>!order.includes(i)).map(i=>btn('chunk',esc(data.pieces[i]),'soft',i)).join('')+'</div>'+
 (verified?'<div class="response"><b>'+T('¡Lo tienes!','Lortu duzu!')+'</b><p>'+esc(data.q.why)+'</p></div>'+btn('citySay',T('Responder a mi manera','Nire erara erantzun')+I('mic',16),'primary'):
 '<div class="rail">'+(order.length?btn('undo',T('Deshacer','Desegin'),'plain tiny'):'')+(all?btn('checkOrder',T('Comprobar','Egiaztatu')+I('ok',16),'primary'):'')+'</div><div id="diff" role="status"></div>');
}
function chunk(j){
 if(!puzzle||puzzle.verified||!puzzle.mix.includes(j)||puzzle.order.includes(j))return;
 puzzle.order.push(j);drawPuzzle()
}
function checkOrder(){
 const {n,order,data}=puzzle;
 if(order.length!==data.pieces.length)return;
 const i=order.findIndex((v,j)=>data.pieces[j]!==data.pieces[v]);
 if(i>=0){order.length=i;drawPuzzle();$('diff').innerHTML='<p class="response miss">'+T('En el modelo, la siguiente pieza era ','Ereduko hurrengo zatia ')+ '<b>'+esc(data.pieces[i])+'</b>. '+T('Continúa desde aquí.','Jarraitu hemendik.')+'</p>';return;}
 puzzle.verified=true;if(db.city[n]!==3)db.city[n]=2;save();drawPuzzle();
}
function citySay(n){
 const q=B.city(Gasteiz[n],n);
 produce({city:n,id:'gasteiz-'+n,tag:'GASTEIZ · '+db.lv+' · 3 / 3',title:q.name,lead:T(q.es,'Erantzun zure erara. Gero, jarraitu elkarrizketa.'),text:q.context,reply:q.reply,model:q.model,second:q.second,checks:q.q.why,back:'city',oral:true})
}
function cityDone(n,pts){
 db.city[n]=3;save();const next=nextCity(),nextLv=D.levels[L()+1];
 frame(uiTitle(next<0?'Lortu duzu!':'Aurrera!',db.lv+' · GASTEIZ')+'<p>'+T('Has completado la conversación y marcado '+pts+' de 3 criterios.','Elkarrizketa osatu eta 3 irizpidetatik '+pts+' markatu dituzu.')+'</p><p class="quote">'+esc(Gasteiz[n][6])+'</p><div class="rail">'+(next>=0?link('#scene/'+next,esc(Gasteiz[next][0])+I('arrow',16),'primary'):nextLv?link('#scene/'+(4*L()+4),nextLv+' · Gasteiz'+I('arrow'),'primary'):link('#voice','Getaria · Ahotsak','primary'))+link('#notes','Koadernoa')+'</div>',back('city','Gasteiz'));
}
function diagnostic(){
 quiz(D.cues.map(([a,b,q,r,x,y,w],i)=>B.choice('test'+i,q,r,[x,y],w,{context:a+' '+b,name:D.levels[i]})),T('Orientación · Lectura','Orientazioa · Irakurmena'),{test:true,diagnostic:true});
}
let work=null,turn=0;
function mmss(sec){return [Math.floor(sec/60),Math.max(0,sec%60)].map(n=>String(n).padStart(2,'0')).join(':')}
function tick(){if($('clock')&&clockEnd){const left=Math.max(0,Math.ceil((clockEnd-Date.now())/1000));$('clock').textContent=mmss(left)}}
function startClock(sec,cb){clearInterval(clock);clockEnd=Date.now()+sec*1000;tick();clock=setInterval(()=>{tick();if(Date.now()>=clockEnd){clearInterval(clock);cb()}},500)}
function clearBlob(){if(soundUrl){URL.revokeObjectURL(soundUrl);soundUrl=null}}
function cleanMedia(){
 request++;window.speechSynthesis?.cancel();
 if(recorder&&recorder.state!=='inactive')recorder.stop();
 mediaStream?.getTracks().forEach(t=>t.stop());mediaStream=null;recorder=null;clearBlob();
}
async function recordVoice(){
 if(recorder?.state==='recording'){recorder.stop();return;}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return say(T('Este navegador no permite grabar. Escribe o practica en voz alta.','Ezin da grabatu. Idatzi edo hitz egin ozen.'));
 const id=++request;
 const button=$('record');button.disabled=true;
 try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:true});
   if(id!==request){stream.getTracks().forEach(t=>t.stop());return}
   mediaStream=stream;const r=new MediaRecorder(stream),chunks=[];
   recorder=r;clearBlob();
   r.ondataavailable=ev=>{if(ev.data.size)chunks.push(ev.data)};
   r.onstop=()=>{
      stream.getTracks().forEach(t=>t.stop());
      if(id!==request)return;
      recorder=null;button.textContent=T('Volver a grabar','Grabatu berriro');button.classList.remove('hot');
      if(!chunks.length)return say(T('Grabación vacía','Grabazio hutsa'));
      const blob=new Blob(chunks,{type:r.mimeType});soundUrl=URL.createObjectURL(blob);recorded=true;
      $('playback').innerHTML='<audio controls src="'+soundUrl+'"></audio><a download="HitzBira.'+(/mp4/.test(r.mimeType)?'m4a':/ogg/.test(r.mimeType)?'ogg':'webm')+'" href="'+soundUrl+'">'+T('Descargar grabación','Deskargatu grabazioa')+'</a>';
   };
   r.start(1000);button.classList.add('hot');button.textContent=T('Detener','Gelditu');
   setTimeout(()=>{if(r.state==='recording')r.stop()},600000);
 }catch{mediaStream?.getTracks().forEach(t=>t.stop());say(T('No se pudo usar el micrófono. Puedes responder por escrito.','Ezin da mikrofonoa erabili. Idatziz ere erantzun dezakezu.'))}
 finally{button.disabled=false}
}
function speak(rate){
 const engine=window.speechSynthesis,voice=engine?.getVoices().find(v=>/^eu(?:-|_|$)/i.test(v.lang));
 if(!voice)return say(T('Tu dispositivo no tiene una voz en euskera. En Escuchar tienes grabaciones reales.','Ez dago euskarazko ahotsik. Entzun atalean benetako grabazioak dituzu.'));
 engine.cancel();const u=new SpeechSynthesisUtterance(activeText);u.voice=voice;u.lang=voice.lang;u.rate=rate;engine.speak(u)
}
function talkItem(i){
 const [title,text,model,reply,second,checks,extra]=D.talk[i];return {id:'talk'+i,title,text,lead:T('Responde sin leer el modelo. Después llegará una réplica.','Erantzun eredua irakurri gabe. Ondoren beste txanda bat izango duzu.'),model,reply,second,checks,extra,oral:true}
}
function produce(o){
 cleanMedia();work=o;turn=0;recorded=false;
 const draft=key+'-'+o.id;
 const previous=o.local||!o.reply?'':store.getItem(draft+'-first');
 const saved=o.local?'':store.getItem(draft)||'';
 if(previous){o.first=previous;turn=1}
 const caps=o.min?' / '+o.min:'';
 const criteria=o.criteria?o.criteria:L()<2?['Ulertzen da · Se entiende','Erantzun dut · He respondido','Beste txanda bat eman dut · He dado paso']:['Egokitasuna · '+T('He respondido a quien me habla','Solaskideari egokitu natzaio'),'Koherentzia · '+T('Las ideas están conectadas','Ideiak lotu ditut'),'Zuzentasuna · '+T('He revisado verbos y casos','Aditzak eta kasuak berrikusi ditut')];
 frame(wrap('<div class="eyebrow">'+esc(o.tag||db.lv+' · '+(o.oral?'MINTZAMENA':'IDAZMENA'))+'</div>',clockHtml())+'<h1>'+esc(o.title)+'</h1><p>'+lines(o.lead)+'</p><div class="excerpt" id="stimulus">'+lines(o.text)+'</div><div class="rail">'+(o.local?'':listenBtn(o.text))+'</div>'+
 '<div id="reply"></div><label for="draft">'+T('Tu respuesta','Zure erantzuna')+'</label><textarea id="draft" rows="'+(o.oral?3:8)+'" maxlength="4000" placeholder="'+T('Escribe aquí…','Idatzi hemen…')+'">'+esc(saved)+'</textarea>'+
 wrap('<small id="word"></small>',o.local?'':btn('copyDraft',I('book',15)+T('Guardar copia','Gorde kopia'),'plain tiny'))+'<div id="markers" class="meta"></div>'+
 '<div class="rail"><button class="soft" data-act="record" id="record">'+I('mic',17)+T('Grabar','Grabatu')+'</button>'+btn('before',T('Ya lo he dicho en voz alta','Ozen esan dut'),'plain tiny')+'</div><div id="playback"></div><small>'+T('El audio se queda en esta pantalla. Descárgalo antes de cambiar de turno.','Audioa pantaila honetan geratzen da. Deskargatu txanda aldatu aurretik.')+'</small>'+
 '<div class="rail" id="step">'+btn('compare',T(o.reply?'Recibir réplica':'Contrastar respuesta',o.reply?'Hurrengo txanda':'Alderatu erantzuna')+I('arrow',17),'primary')+'</div><section id="check" hidden>'+
 '<div class="response"><b>'+T('Modelo orientativo','Eredu bat')+'</b><p>'+lines(o.model)+'</p>'+(o.second?'<p>'+lines(o.second)+'</p>':'')+'<strong>'+lines(o.checks)+'</strong></div>'+
 '<p>'+T('Autoevaluación. Marca solo lo que has conseguido.','Autoebaluazioa. Markatu lortu duzuna.')+'</p>'+criteria.map(t=>'<label class="check"><input type="checkbox">'+esc(t)+'</label>').join('')+
 (o.extra?'<p>'+esc(o.extra)+'</p>':'')+'<div class="rail">'+btn('complete',T('Terminar y guardar','Amaitu eta gorde')+I('ok',16),'primary')+btn('redo',T('Mejorar mi versión','Nire bertsioa hobetu'))+'</div></section>',back(o.back||'practice',T('Volver','Itzuli')));
 const update=()=>{
   const value=$('draft').value,n=B.words(value).length;
   $('word').textContent=n+caps+' '+T('palabras · orientativo','hitz · gutxi gorabehera');
   const markers=['izan ere','beraz','bestetik','horregatik','hala ere','aldiz','arren','ondorioz','nahiz eta','baina','ordea','gainera','behintzat','dena den','alegia'].filter(x=>(' '+B.norm(value).replace(/[.,!?;:]/g,' ')+' ').includes(' '+x+' '));
   $('markers').textContent=markers.length?'Lokailuak · '+markers.join(', '):'';
 };
 if(o.textOnly){$('record').parentElement.hidden=true;$('playback').nextElementSibling.hidden=true}
 if(previous)showReply(previous);
 update();$('draft').oninput=()=>{update();if(!o.local&&canSave)store.setItem(draft,$('draft').value)};
 if(o.time)startClock(o.time*60,()=>{$('clock').textContent=T('Tiempo cumplido · revisión','Denbora amaituta · berrikuspena');say(T('Ha terminado el tiempo de práctica. Revisa tu respuesta.','Denbora amaitu da. Berrikusi erantzuna.'))});
}
function showReply(v){
 $('reply').innerHTML=(v?'<p class="mine">'+lines(v)+'</p>':'')+'<p class="reply">'+lines(work.reply)+'</p>';
 activeText=work.reply;
 $('step').innerHTML=btn('compare',T('Contrastar respuesta','Alderatu erantzuna')+I('arrow'),'primary');
}
function compare(){
 const v=$('draft').value.trim();
 if(recorder?.state==='recording')return say(T('Detén antes la grabación.','Gelditu grabazioa lehenik.'));
 if(work.textOnly&&!v)return say(T('Escribe tu respuesta para continuar.','Idatzi erantzuna jarraitzeko.'));
 if(!recorded&&!v)return say(T('Escribe, graba o confirma tu respuesta oral.','Idatzi, grabatu edo baieztatu ahozko erantzuna.'));
 if(!turn&&work.reply){
   work.first=v;turn=1;if(canSave&&!work.local&&v)store.setItem(key+'-'+work.id+'-first',v);cleanMedia();recorded=false;$('playback').innerHTML='';
   showReply(v);$('draft').value='';$('draft').dispatchEvent(new Event('input'));$('draft').focus();return;
 }
 clearInterval(clock);clockEnd=0;$('check').hidden=false;$('step').hidden=true;$('check').scrollIntoView({block:'nearest'});
}
function note(o,quiet=false){
 if(!o.text?.trim())return say(T('Escribe primero.','Idatzi lehenik.'));
 db.notes.unshift({...o,text:o.text,day:today()});if(!save())return false;if(!quiet)say(T('Guardado en tu cuaderno','Koadernoan gordeta'));return true;
}
function complete(){
 const o=work,pts=$('check').querySelectorAll('input:checked').length;
 const v=[o.first,$('draft').value.trim()].filter(Boolean).join('\n\n');
 const saved=!v||o.local||note({title:o.title,text:v,pts},true);
 if(saved&&!o.local&&canSave){store.removeItem(key+'-'+o.id);store.removeItem(key+'-'+o.id+'-first')}
 finish(o.task||(o.oral?'talk':'note'),o.title);
 clearInterval(clock);cleanMedia();
 if(o.branch!==undefined)return storyEnd(o.branch);
 if(o.city!=null)return cityDone(o.city,pts);
 if(o.circuit)return stageDone(o,pts);
 frame(uiTitle('Eginda!',o.title)+'<p>'+T('Criterios que has marcado','Markatu dituzun irizpideak')+' · '+pts+'/3</p><p>'+esc(o.extra||o.checks)+'</p><div class="rail">'+link('#notes',T('Mi cuaderno','Nire koadernoa'),'primary')+btn('redo',T('Otra versión','Beste bertsio bat'))+link('#home',T('Inicio','Hasiera'),'plain')+'</div>',back(o.back||'practice',T('Volver','Itzuli')));
}
function life(){
 frame(uiTitle(T('Responder a un mensaje','Mezu bati erantzun'),'EGUNEROKOA')+'<p>'+T('Pega un mensaje breve sin datos personales. Buscaré horas y expresiones frecuentes. El texto se procesa aquí y no se guarda.','Itsatsi mezu labur bat datu pertsonalik gabe. Orduak eta esapideak bilatuko ditut. Mezua ez da gordeko.')+'</p><textarea id="sms" rows="4" maxlength="1000">Kaixo! Bihar ezin naiz seietan iritsi. Zazpietan elkartuko gara plazan?</textarea>'+btn('life',T('Preparar respuesta','Prestatu erantzuna')+I('arrow'),'primary'),back());
}
function respond(){
 const v=$('sms').value.trim();if(!v)return;
 const hours=['','ordu batean','bietan','hiruretan','lauretan','bostetan','seietan','zazpietan','zortzietan','bederatzietan','hamarretan','hamaiketan','hamabietan'];
 const cues=hours.flatMap((h,n)=>n&&new RegExp('(?:^|[^a-zñ])'+h+'(?=$|[^a-zñ])','iu').test(B.norm(v))?[h+' → '+n+':00']:[]);
 cues.push(...(v.match(/\b(?:[01]?\d|2[0-3])[:.][0-5]\d(?:ean|etan)?\b/g)||[]));
 const map={gaur:'hoy',bihar:'mañana',atzo:'ayer',ezin:'no poder',ordez:'en lugar de',plazan:'en la plaza',geltokian:'en la parada o estación',elkartu:'quedar',gero:'después'};
 for(const [w,m] of Object.entries(map))if(new RegExp('(?:^|[^a-zñ])'+w+(w==='elkartu'?'[a-z]*':'')+'(?=$|[^a-zñ])','iu').test(B.norm(v)))cues.push(w+' → '+m);
 produce({id:'local',title:T('Tu turno','Zure txanda'),text:v,lead:cues.join(' · ')||T('No he identificado expresiones de la lista. Pide una aclaración.','Ez dut zerrendako esapiderik aurkitu. Eskatu argibide bat.'),local:true,model:'Ados. Non eta zer ordutan elkartuko gara, orduan?',checks:T('Confirma los datos que hayas entendido y pregunta por lo que falte.','Baieztatu ulertutakoa eta galdetu falta dena.')});
}
function lab(){
 if(!bank)return unavailable();
 const cases=new Set(bank.decl.flatMap(x=>Object.keys(x.forms)));
 show(back()+uiTitle('Hizkuntza-laborategia',T('Formas y ejemplos','Formak eta adibideak'))+'<div class="twice labs"><section class="paper"><div class="eyebrow">'+bank.forms.toLocaleString('es')+' · HITZBIRA</div><h2>Aditzak</h2><label>'+T('Sistema','Sistema')+'<select id="sys">'+B.systems.map((v,i)=>opt(i,v,0)).join('')+'</select></label><label>'+T('Modo y tiempo','Modua eta denbora')+'<select id="mode">'+B.modes.map((v,i)=>opt(i,v,0)).join('')+'</select></label><div class="rail">'+btn('verb',T('Practicar','Landu')+I('arrow',17),'primary')+btn('verbtable',T('Ver formas','Ikusi formak'))+'</div></section><section class="paper"><div class="eyebrow">'+bank.decl.length+' · HITZBIRA</div><h2>Deklinabidea</h2><label>'+T('Caso','Kasua')+'<select id="case">'+opt('*',T('Mezclar','Nahasi'))+[...cases].map(k=>opt(k,k,'NON')).join('')+'</select></label><label>'+T('Número','Numeroa')+'<select id="num">'+['Denak','Singularra','Plurala','Mugagabea'].map((v,i)=>opt(i?String(i-1):'*',v,'0')).join('')+'</select></label><div class="rail">'+btn('decl',T('Practicar','Landu')+I('arrow',17),'primary')+btn('dtable',T('Ver formas','Ikusi formak'))+'</div></section></div><p class="meta">'+T('Material de práctica en revisión. La selección de formas no estima tu nivel.','Praktikarako materiala berrikusten ari da. Aukeraketak ez du zure maila neurtzen.')+'</p><div class="rail">'+link('#lib',T('Buscar una regla','Bilatu araua'))+link('/baliabideak/','Sustrai · Baliabideak')+link('/laborategia/?aditzak=study&ikasi=lab','Bira · Laborategia')+'</div>');
 $('sys').onchange=()=>{$('mode').disabled=$('sys').value==='4'};
}
async function practiceForms(action){
 const id=routeId;let qs,name;
 try{
 if(action.startsWith('v')){
   const system=$('sys').value,mode=$('mode').value,part=system==='4'?'synthetic':system+'-'+mode;
   const res=await fetch('/laborategia/aditzak/data/'+part+'.json?v=1');
   if(!res.ok)throw Error('load');
   qs=B.verbs(await res.json());name=B.systems[system]+(system==='4'?'':' · '+B.modes[mode]);
 }else{qs=B.decline(bank.decl,$('case').value,$('num').value);name='Deklinabidea'}
 if(id!==routeId)return;
 if(!qs.length)return say(T('Prueba otra combinación.','Probatu beste konbinazio bat.'));
 if(action.endsWith('table')){
   popup(name,'<input type="search" id="filtertable" aria-label="Bilatu" placeholder="'+T('Buscar una forma','Bilatu forma')+'"><div id="rows"></div>');
   const f=()=>{$('rows').innerHTML=qs.filter(x=>B.norm(x.name+' '+x.prompt+' '+x.answer).includes(B.norm($('filtertable').value))).map(x=>'<div class="reviewline"><small>'+esc(x.name)+'</small>'+wrap('<p>'+lines(x.prompt)+'</p>','<b>'+esc(x.answer)+'</b>')+'</div>').join('')};
   $('filtertable').oninput=f;f()
 }else quiz(B.select(qs,duration(),db.seen),name,{task:action==='verb'?'forms':'practice',return:'lab'});
 }catch{say(T('No se pudo abrir esta serie. Comprueba la conexión.','Ezin izan da sorta ireki. Egiaztatu konexioa.'))}
}
function lib(){
 if(!bank)return unavailable();
 show(back()+uiTitle('Gramatika','HITZBIRA · SUSTRAI')+'<input type="search" id="finder" placeholder="Bilatu · nahiz eta, erlatiboa, ordea…" aria-label="Bilatu"><div id="rules"></div>');
 const update=()=>{
   const opened=new Set([...$('rules').querySelectorAll('details[open]')].map(e=>e.dataset.id));
   const q=B.norm($('finder').value);
   const fields=bank.cards.concat(source);
   const results=fields.filter(c=>B.norm([c.title,c.explain,...c.examples||[],c.family,c.contrast].join(' ')).includes(q));
   $('rules').innerHTML='<p class="meta">'+results.length+' · '+T('Fichas de práctica','Praktika-fitxak')+'</p>'+results.map(c=>'<details class="sheet" data-id="'+esc(c.id)+'" '+(opened.has(String(c.id))?'open':'')+'><summary>'+esc(c.title)+'<small>'+esc(c.originLive?'Supabase · C1':c.level)+'</small></summary><p>'+esc(c.explain)+'</p>'+(c.examples||[]).map(t=>'<p class="sample">'+lines(t)+'</p>').join('')+'<p>'+esc(c.contrast)+'</p><div class="rail">'+(!c.originLive?btn('ruletry',T('Practicar','Landu'),'primary',c.id):'')+btn('saverule',I('book',15)+T('Guardar','Gorde'),'soft',c.id)+'</div></details>').join('')+(results.length?'':'<p>'+T('Prueba con un término más corto.','Saiatu hitz laburrago batekin.')+'</p>');
 };$('finder').oninput=update;update();
 if(!source.length)cloud.client()?.from('grammar_lessons').select('id,title,summary,explanation,examples,key_point').eq('status','published').then(({data})=>{
    if(data){source=data.map(t=>({id:'sql'+t.id,originLive:true,title:t.title,explain:t.summary||t.explanation,contrast:t.key_point,examples:Array.isArray(t.examples)?t.examples.map(e=>typeof e==='string'?e:e.eu||e.text||e.sentence||'').filter(Boolean):[]}));if($('rules'))update()}
 });
}
function star(term,explanation){
 if(db.stars.length>=60&&!db.stars.some(s=>s.term===term))return say(T('Ya tienes 60 fichas. Exporta el cuaderno y quita una para añadir otra.','60 fitxa dituzu. Esportatu eta kendu bat beste bat gehitzeko.'));
 db.stars=[{term,explanation},...db.stars.filter(a=>a.term!==term)];if(save())say(T('Guardado en tu cuaderno','Koadernoan gordeta'))
}
function gloss(){
 const words=Getaria[session.opts.story].words;
 popup('Hitzak',words.map(([t,es,e],i)=>'<section><h3>'+esc(t)+'</h3><span>'+esc(es)+'</span><p>'+esc(e)+'</p>'+btn('word',I('book',15)+T('Guardar','Gorde'),'soft tiny',i)+'</section>').join(''))
}
async function retrieve(code){
 const {data,error}=await cloud.client().from('hb_batu_practice_v1').select('code,title,area,level,qty,body').eq('code',code).maybeSingle();
 if(error||!data)throw Error('unavailable');return data
}
async function course(){
 const id=routeId;
 show(back()+uiTitle('Auzoko irratia',T('Banco de práctica','Praktika-bankua'))+'<div id="catalog"><p>…</p></div>');
 let error=false;
 if(cloud.user()&&!remoteList.length){
  try{const r=await cloud.client().from('hb_batu_practice_v1').select('code,title,area,level,qty').order('code').limit(900);if(r.error)throw r.error;remoteList=r.data;privateOk=!!r.data.length}catch{error=true}
 }
 if(id!==routeId)return;
 if(!privateOk){
   $('catalog').innerHTML='<section class="paper"><div class="eyebrow">'+T('Práctica abierta','Praktika irekia')+'</div><h2>Getariatik zuzenean</h2><p>'+T('Escucha un recuerdo del puerto. Conviértelo en una crónica para tu barrio y contesta a una objeción.','Entzun portuko oroitzapen bat. Egin auzorako kronika eta erantzun objekzio bati.')+'</p><div class="rail">'+link('#voice',T('Entrar en la radio','Sartu irratian')+I('arrow'),'primary')+link('#talk','Mintzamena')+'</div></section><h2>'+T('Colección interna','Barne-bilduma')+'</h2><p>'+T('Las misiones de radio, los textos B2 y C1, Berria y el archivo de Drive se abren con una cuenta interna de Sustrai con acceso.','Irratiko misioak, B2 eta C1 testuak, Berria eta Driveko bilduma Sustraiko barne-baimenarekin irekitzen dira.')+'</p>'+(error?btn('reload',T('Reintentar','Saiatu berriro')):!cloud.user()?btn('login',T('Entrar con mi cuenta','Hasi saioa')):'');
   return;
 }
 const areas={all:T('Todo','Dena'),mission:'Misioak',scene:'Eszenak',pair:'Elkarrizketak',reading:'Irakurmena',gap:'Hutsuneak',radio:'Entzumena',press:'Berria'};
 $('catalog').innerHTML='<div class="twice"><select id="kind" aria-label="Atala">'+Object.entries(areas).map(([v,t])=>opt(v,t,filter)).join('')+'</select><select id="lv" aria-label="Maila">'+opt('all',T('Todos los niveles','Maila guztiak'),'all')+[...D.levels,'EU'].map(v=>opt(v,v==='EU'?T('Sin nivel asignado','Mailarik gabe'):v)).join('')+'</select></div><input id="q" type="search" placeholder="Bilatu · izenburua, kodea…" aria-label="Bilatu"><div id="units"></div>';
 let limit=30;
 const render=()=>{
  const q=B.norm($('q').value),l=$('lv').value;filter=$('kind').value;
  const items=remoteList.filter(z=>(filter==='all'||filter===z.area)&&(l==='all'||z.level===l)&&B.norm(z.title+' '+z.code).includes(q)).sort((a,b)=>(b.level===db.lv)-(a.level===db.lv)||Object.keys(areas).indexOf(a.area)-Object.keys(areas).indexOf(b.area));
  $('units').innerHTML='<p class="meta">'+items.length+' '+T('series','sorta')+'</p><div class="grid list">'+items.slice(0,limit).map(r=>resource('#remote/'+encodeURIComponent(r.code),r.area==='radio'?'ear':'practice',r.title,areas[r.area]+' · '+r.level+(r.qty?' · '+r.qty:''))).join('')+'</div>'+(items.length>limit?'<button class="soft" id="more">'+T('Ver más','Gehiago')+'</button>':'');
  if($('more'))$('more').onclick=()=>{limit+=30;render()}
 };for(const n of ['kind','lv','q'])$(n).oninput=()=>{limit=30;render()};render()
}
async function remote(code){
 const id=routeId;frame('Kargatzen…',back('course','Auzoko irratia'));
 try{
   const row=await retrieve(code);if(id!==routeId)return;
   const {title,area,body:b}=row;
   const o={id:code,title,back:'course'};
   if(area==='mission'){
     const parts=b[0].split('\n').map(l=>l.replaceAll('*','').trim());
     return produce({...o,lead:parts[1],text:parts[3],model:parts[2],checks:parts[3],oral:!(/idatzi|gutun|escribe/i.test(parts[1]))})
   }
   if(area==='pair')return produce({...o,lead:b[0],text:b[1],model:b[2],reply:b[3],second:b[4],checks:b[5],extra:b[6],oral:true});
   const more=area==='scene'?()=>produce({...o,lead:b[10],text:b[2],model:b[11],checks:b[12],extra:b[13],oral:true}):area==='radio'?()=>produce({...o,lead:'Mintzamena',text:B.cleanMD(b.challenge),model:'Entzun dudanaren arabera… / Nik, aldiz, …',checks:'Bereizi hizlariak esan duena eta zure iritzia.',oral:true}):()=>produce({...o,lead:'Laburtu ideia bat eta eman zure iritzia.',text:title,model:'Gaiari dagokionez, … / Hala ere, …',checks:'Eman adibide bat eta desberdindu datua eta iritzia.'});
   if(!row.qty){frame(uiTitle(title,'AUDIOA')+showAudio(b.drive)+'<p>'+esc(B.cleanMD(b.challenge))+'</p>'+btn('extend',T('Responder','Erantzun'),'primary'),back('course','Irratia'));session={opts:{continue:more}};bindLocal();return;}
   quiz(B.format(row),title,{task:area==='reading'?'reading':area==='radio'?'audio':'practice',continue:more,return:'course'});
 }catch{frame('<p>'+T('No se ha podido abrir la ficha con esta sesión.','Ezin izan da fitxa ireki saio honetan.')+'</p>'+back('course','Irratia'))}
}
function listening(){
 show(uiTitle(T('Escucha de verdad','Benetako ahotsak'),'ENTZUMENA')+
 '<section class="feature"><div class="photo p3"></div><div><div class="eyebrow">GETARIA · 01:15</div><h2>Arrain-saltzaileak kalez kale</h2><p>'+T('Claudia Iribar recuerda cómo se repartía el pescado. Escucha su forma de decirlo y prepara una crónica.','Claudia Iribarrek arraina nola banatzen zen gogoratzen du. Entzun eta prestatu kronika.')+'</p>'+link('#voice',I('play',15)+T('Entrar en la historia','Sartu istorioan'),'primary')+'</div></section>'+
 wrap('<h2>HEO · EOI</h2>',btn('archive',T('Archivo de radio','Irrati-artxiboa')+I('arrow',15),'plain'))+
 '<p>'+T('Audios de los modelos de las Escuelas Oficiales de Idiomas de Euskadi. Las consignas de escucha son propias.','EAEko hizkuntza-eskola ofizialen ereduetako audioak. Entzuteko ariketak HitzBirarenak dira.')+'</p><div class="rail">'+['all','A2','B1','B2','C1'].map(m=>btn('audioFilter',m==='all'?T('Todos','Denak'):m,mediaLevel===m?'primary tiny':'soft tiny',m)).join('')+'</div><div class="grid list">'+D.media.map(([l,t],i)=>mediaLevel==='all'||mediaLevel===l?resource('#audio/'+i,'ear',t,l+' · Entzumena'):'').join('')+'</div>');
}
function audioPage(i){
 const [lv,title,url,lead,hint]=D.media[i];const model=hint||'Lehenik, gai nagusia … / Hori argitzeko, hizlariak … / Nire zalantza da …';
 produce({title,id:'eoia'+i,back:'listen',restart:()=>audioPage(i),lead:T('Escucha una vez sin escribir. A la segunda, apunta un dato que puedas justificar.','Entzun lehen aldiz ezer idatzi gabe. Bigarrenean, idatzi egiazta dezakezun datu bat.'),tag:'ENTZUMENA · HEO '+lv,text:lead,model,task:'audio',checks:T('Vuelve a localizar el fragmento que justifica tu respuesta. El ejercicio es de autocorrección.','Aurkitu erantzuna justifikatzen duen pasartea. Zuk zeuk berrikusi erantzuna.')});
 $('stimulus').nextElementSibling.remove();$('stimulus').insertAdjacentHTML('beforebegin','<audio preload="metadata" id="track" controls src="'+esc(url)+'"></audio><div class="rail">'+btn('rewind','−10 s','soft tiny')+btn('speed','0,8×','soft tiny')+btn('speed','1×','soft tiny','1')+btn('bookmark',T('Marcar inicio','Markatu hasiera'),'soft tiny')+btn('frommark',T('Repetir','Errepikatu'),'soft tiny')+'</div><small id="clip"></small><small>'+link(D.exams.EOI[3],T('Fuente · Gobierno Vasco','Iturria · Eusko Jaurlaritza'),'back')+'</small>');
 $('track').onerror=ev=>{if(ev.target!==$('track')||!$('clip'))return;$('clip').textContent=T('El audio externo no responde. Prueba otra pista o el testimonio de Getaria.','Kanpoko audioak ez du erantzuten. Probatu beste pista bat edo Getariako lekukotza.')};
}
function voice(){
 frame(uiTitle('Arrain-saltzaileak kalez kale','GETARIA · 01:15')+'<p>'+T('Primera escucha. ¿Hacia qué pueblo iban? Segunda escucha. ¿Qué pasaba en las casas de Getaria?','Lehen entzunaldian, nora joaten ziren jakin. Bigarrenean, erreparatu Getariako etxeetan gertatzen zenari.')+'</p>'+
 '<iframe class="film" title="Claudia Iribar Salegi · Ahotsak" src="https://ahotsak.eus/getaria/pasarteak/get-020-012/embed/widget" allowfullscreen></iframe><small>'+link('https://ahotsak.eus/getaria/pasarteak/get-020-012/','Claudia Iribar Salegi · Ahotsak.eus · GET-020-012','back')+'</small><details><summary>'+T('Ayuda en euskera batua','Laguntza batuan')+'</summary><p>Getariako saltzaile batzuk Zarautzeraino ibiltzen ziren, zama buruan hartuta. Herrian bertan arrantzale asko zegoenez, etxeen artean ere banatzen zuten arraina.</p></details>'+btn('checkVoice',T('Comprobar lo entendido','Egiaztatu ulertutakoa')+I('arrow'),'primary'),back('listen','Entzumena'));
}
function voiceQuiz(){
 const qs=[
 B.choice('a.g.1','Nora joaten ziren saltzaile batzuk Getariatik?','Zarautzera',['Zumaia aldera','Donostiara'],'Zarautz da lekukoak aipatzen duen helmuga. NORA? Zarautzera.'),
 B.choice('a.g.2','Nola garraiatzen zuten zama oinez zihoazenean?','Buru gainean',['Gurpildun saskian','Bizkarrean lotuta'],'Lekukoak buruan eramandako pisua nabarmentzen du.'),
 B.choice('a.g.3','Zergatik ez zen beti salerosketarik behar Getarian?','Arrantzale asko zegoen eta elkarri ematen zioten arraina.',['Ez zegoen arrainik.','Saltzea debekatuta zegoen.'],'Etxe askotan arrantzarekin zuten loturak trukea errazten zuen.')
 ].map(q=>({...q,type:'listening',name:'Getaria'}));
 quiz(qs,'Ahotsak · Getaria',{task:'audio',return:'voice',continue:()=>produce({title:'Getariatik zuzenean',id:'voice',oral:true,back:'voice',text:'Entzule batek dio arrain guztia kalean saltzen zela. Kontatu entzun duzuna.',lead:D.angles[L()][1],model:'Saltzaile batzuk Zarautzera joaten ziren. Getarian, berriz, etxeen artean banatzen zuten arraina sarritan.',reply:'Horrek esan nahi du inork ez zuela arrainik erosten?',second:'Ez. Lekukoak ohitura bat azaldu du. Ez du esan denek beti berdin jokatzen zutenik.',checks:'Bereizi lekukotza jakin bat eta baieztapen orokor bat.'})});
}
function caseIntro(org){
 const c=Saiakerak[org],progress=db.circuits[org],step=progress?.part||0;
 const name=[T('Empezar el caso','Hasi kasua'),T('Continuar con la redacción','Jarraitu idazmenarekin'),T('Defender mi propuesta','Defendatu proposamena'),T('Repetir caso','Errepikatu kasua')][step];
 return '<section class="paper integrated"><div class="eyebrow">'+T('CASO PRÁCTICO PROPIO','GURE PRAKTIKA')+' · '+step+' / 3</div><h2>'+esc(c[0])+'</h2><p>'+T('Lee el caso, escribe para un destinatario y defiende tu postura ante una objeción. Solo se puntúan las tres preguntas de lectura.','Irakurri, idatzi hartzaile bati eta erantzun objekzio bati. Irakurmeneko hiru galderak bakarrik puntuatuko dira.')+'</p>'+
 '<progress max="3" value="'+step+'"></progress><p class="meta">Irakurmena · 4 min　 Idazmena · '+D.exams[org][7]+' min　 Ahozkoa · '+(org==='HABE'?5:3)+' min</p>'+
 '<div class="rail">'+btn('runCase',name+I('arrow',17),'primary')+(step&&step<3?btn('caseNew',T('Repetir lectura','Berriro irakurri'),'plain tiny'):'')+'</div></section>';
}
function startCase(fromStart=false){
 const org=examOrg,c=Saiakerak[org],part=db.circuits[org]?.part;
 if(!fromStart&&(part===1||part===2))return caseOutput(part===2);
 quiz(B.caseItems(org,c),D.exams[org][0]+' · '+c[0],{time:240,test:true,circuit:org,task:'reading',return:'exam/'+org,continue:()=>caseOutput(false)})
}
function caseOutput(oral){
 const org=examOrg,c=Saiakerak[org],d=D.exams[org],record=db.circuits[org];
 if(!record)return startCase(true);
 const ref=oral&&record.fragment?'\n\n'+T('Inicio de tu escrito','Idazlanaren hasiera')+' · '+record.fragment:'';
 const models={
  HABE:'Grabazioak lagungarriak izan daitezke zuzenekoa galdu dutenentzat. Dena den, gonbidatuek zer zabaldu nahi duten ere aintzat hartu beharko genuke.',
  IVAP:'Obrak direla eta, kultura-etxea bi astez itxita egongo da. Ordezko aretoa behar baduzue, eskatu ostiralera arte udalaren webgunean. Harreran lagunduko dizuegu.',
  EGA:'Salmenta daturik gabe, nekez neur daiteke aldaketaren eragina. Hala ere, dendarien iritzia eta banatzaileen eskaera uztartzeko modua badago.',
  EOI:'Asteazken arratsaldean itxita dagoenez, asteartean joan gaitezke seietatik zortzietara. Tailerrera joan nahi badugu, ordea, aurrez deitu beharko dugu.',
  EEP:'Lehen elkarteak baliabideak bildu nahi ditu. Bigarrenak, berriz, gazte guztien parte-hartzea du kezka. Proba epe baterako, bi moldeak txandaka erabil litezke.',
  PROF:'Ostegunean bederatzietako hitzordua duzuenok hamaiketan etorri behar duzue. Ezin bazarete ordu horretan etorri, deitu harrerara.'
 };
 produce({id:'circuit-'+org+(oral?'-oral':'-text'),title:c[0],tag:d[0]+' · '+(oral?'3 / 3 · AHOZKOA':'2 / 3 · IDAZMENA'),circuit:org,back:'exam/'+org,task:oral?'speaking':'writing',oral,
  text:c[1]+ref,lead:oral?c[5]:d[4],reply:oral?c[6]:'',second:oral?c[7]:'',model:models[org],
  checks:T('El modelo es un fragmento. Contrasta tu propuesta con el caso y revisa el registro.','Eredua pasarte bat da. Alderatu zure proposamena kasuarekin eta berrikusi erregistroa.'),
  criteria:[c[8][0],oral?T('He respondido a la objeción','Objekzioari erantzun diot'):T('He ajustado el tono al destinatario','Tonua hartzaileari egokitu diot'),c[8][2]],
  min:oral?0:d[6],time:oral?(org==='HABE'?5:3):d[7],textOnly:!oral});
}
function stageDone(o,pts){
 const org=o.circuit,r=db.circuits[org],c=Saiakerak[org],oral=o.oral;
 if(!oral){
  r.fragment=$('draft').value.trim().slice(0,320);r.written=pts;r.part=2;
 }else{r.oral=pts;r.part=3;delete r.fragment}
 save();
 frame(uiTitle(oral?T('Caso completado','Kasua osatuta'):T('Tu escrito está listo','Idazlana prest dago'),c[0])+
 '<div class="answers">'+wrap('<b>Irakurmena</b>','<b>'+r.correct+' / 3</b>')+
 wrap('<b>Idazmena</b>','<span>'+r.written+' / 3 · '+T('autoevaluación','autoebaluazioa')+'</span>')+
 (oral?wrap('<b>Mintzamena</b>','<span>'+r.oral+' / 3 · '+T('autoevaluación','autoebaluazioa')+'</span>'):'')+'</div>'+
 '<p>'+T('Cada destreza se revisa por separado. Sin equivalencia con una nota oficial.','Trebetasunak banaka berrikusten dira. Ez da nota ofiziala.')+'</p>'+
 '<div class="rail">'+(oral?link('#review',T('Repasar fallos','Berrikusi hutsak'),'primary'):btn('caseNext',T('Pasar a la defensa oral','Ahozko defentsara joan')+I('mic',16),'primary'))+link('#notes','Koadernoa')+'</div>',back('exam/'+org,'Azterketak'));
}
function exam(){
 const o=examOrg,[title,l,parts,url,desc,spoken,min,time]=D.exams[o],official=['IVAP','HABE'].includes(o);
 const description=official?T('Modelos publicados en Sustrai. Las convocatorias disponibles dependen de tu acceso.','Sustraiko eredu argitaratuak. Deialdiak zure sarbidearen arabera agertzen dira.'):T('Entrenamiento propio. Los tiempos y extensiones son metas de práctica.','Gure entrenamendua. Denbora eta luzera praktikarako helburuak dira.');
 show(uiTitle(T('Prepara tu examen','Prestatu azterketa'),'AZTERKETAK')+'<div class="rail exams">'+Object.entries(D.exams).map(([k,a])=>btn('org',esc(a[0]),o===k?'primary':'soft',k)).join('')+'</div>'+
 '<section class="paper">'+wrap('<div class="eyebrow">'+esc(l)+' · '+esc(parts)+'</div>',btn('goal',db.exam===o?I('ok')+T('Quitar objetivo','Kendu helburua'):T('Fijar objetivo','Hautatu helburua'),'soft tiny'))+'<h2>'+esc(title)+'</h2><p>'+description+'</p>'+
 (official?'<div class="grid list">'+[resource('/'+o.toLowerCase()+'/?mode=simulation','time','Irakurmena',T('Simulacro cronometrado','Denbora neurtuta')),resource('/idazlanak/?org='+o+'&mode=simulation','edit','Idazmena',T('Consigna y contador','Enuntziatua eta kontagailua')),resource('/ahozkoa/?org='+o+'&mode=simulation','mic','Mintzamena',T('Preparación y exposición','Prestaketa eta azalpena'))].join('')+'</div><details id="catalogDetails"><summary>'+T('Elegir convocatoria o tarea','Aukeratu deialdia edo ataza')+'</summary><div id="officialList">…</div></details>':'')+
 (o==='HABE'?'<p class="meta">'+T('Referencia C1 abierta 2026 · lectura 60 min, escritura 90 min, escucha 30 min y oral 40 min.','2026ko C1 irekia · irakurmena 60 min, idazmena 90 min, entzumena 30 min eta mintzamena 40 min.')+'</p>':'')+
 (url?link(url,T('Consultar la referencia oficial','Ikusi erreferentzia ofiziala'),'back'):'')+'</section>'+
 caseIntro(o)+'<h2>'+T('Entrenamiento propio','Entrenamendu propioa')+'</h2><p class="meta">'+T('Tiempos de práctica. Las respuestas abiertas llevan criterios de revisión, sin nota automática.','Praktika-denborak. Erantzun irekiak zuk berrikusiko dituzu, nota automatikorik gabe.')+'</p><div class="grid list">'+
 [[o==='EGA'?'Atarikoa':'Hizkuntzaren erabilera','examQuiz','exam','10 · 8 min'],[o==='EOI'?'Idatzizko bitartekotza':'Idazmena','examWrite','edit',min+' hitz · '+time+' min'],[o==='EOI'?'Ahozko bitartekotza':'Mintzamena','examSpeak','mic',o==='HABE'?'5 min · Bakarrizketa':'3 min · Ahozkoa']].map(([t,k,ic,h])=>btn(k,I(ic,22)+'<div><strong>'+esc(t)+'</strong><small>'+esc(h)+'</small></div>'+I('arrow',17),'resource')).join('')+
 resource('#listen','ear','Entzumena',T('Escucha guiada','Entzunaldi gidatua'))+resource('#custom','time',T('Otra convocatoria','Beste deialdi bat'),T('Ajusta temas, cantidad y tiempo','Gaiak, kopurua eta denbora'))+'</div>');
 if(official)loadOfficial(o,routeId);
}
async function loadOfficial(org,id){
 try{
 const client=cloud.client();
 const res=await client.from('sr_organisms').select('id,code').eq('code',org).single();
 if(res.error)throw res.error;
 const rows=await Promise.all([['sr_exams','slug,title,session_label,level'],['sr_writing_prompts','slug,title_eu,level'],['sr_speaking_prompts','slug,title_eu,level']].map(([table,cols])=>client.from(table).select(cols).eq('organism_id',res.data.id).eq('publication_status','published').order('slug')));
 if(routeId!==id||org!==examOrg)return;
 const html=rows.map(({data,error},j)=>{
   if(error||!data?.length)return '';
   return '<h3>'+['Irakurmena','Idazmena','Mintzamena'][j]+' · '+data.length+'</h3>'+data.map(r=>{
    const slug=!j&&org==='IVAP'?r.slug.replace(/^ivap-/,''):r.slug;
    const dest=['/'+org.toLowerCase()+'/?exam=','/idazlanak/?ataza=','/ahozkoa/?ataza='][j]+encodeURIComponent(slug)+'&mode=practice&org='+org;
    return link(dest,esc((r.level||'')+' · '+(r.title_eu||r.session_label||r.title||slug))+I('arrow',16),'examLink')
   }).join('')
 }).join('');
 if(!html)throw Error('Empty');$('officialList').innerHTML=html;dbOk=true;
 }catch{if(routeId===id&&$('officialList'))$('officialList').textContent=T('No se pudo cargar el selector. Usa los accesos por destreza o vuelve a conectar.','Ezin izan da hautatzailea kargatu. Erabili goiko sarbideak.')}
}
function examWork(oral){
 const [title,level,,url,task,speaking,min,time]=D.exams[examOrg];
 produce({id:'ex'+examOrg+(oral?'m':'i'),title,tag:level+' · '+(oral?'MINTZAMENA':'IDAZMENA'),back:'exam',task:oral?'speaking':'writing',lead:oral?T('Defiende tu postura y responde a la objeción.','Defendatu zure iritzia eta erantzun objekzioari.'):T('Redacta para la persona indicada. Revisa antes de cerrar.','Idatzi hartzailea kontuan hartuta. Amaitu aurretik berrikusi.'),text:oral?task+'\n\n'+speaking:task,oral,min:oral?0:min,time:oral?(examOrg==='HABE'?5:3):time,model:examOrg==='EOI'?'Goizez lan egiten duzunez, astearte arratsaldean joan zaitezke, seietatik zortzietara. Gogoan izan tailerrean parte hartzeko tokia gorde behar dela.':examOrg==='PROF'?'Ostegunean hamaiketan etorri beharko duzu, bederatzietan beharrean. Ordu hori ez badatorkizu ondo, deitu harrerara.':examOrg==='IVAP'?'Lanak direla eta, kultura-etxea bi astez itxita egongo da. Bitartean, liburutegiko ikasgela erabil dezakezue.':examOrg==='EGA'?'Dendariek erosle gehiago sumatu dituzte. Alabaina, banatzaileek ere lekua behar dute. Zamalanetarako ordutegi mugatua adostea proposatuko nuke.':examOrg==='EEP'?'Egoitza bakar batek baliabideak partekatzeko aukera ematen du. Herriz herriko saioek, berriz, gazte gehiagori hurbilduko liekete eskaintza.':'Grabazioak aukera ematen dio zuzenekoa galdu duenari saioa entzuteko. Nolanahi ere, parte-hartzaileei aldez aurretik azaldu behar zaie zer zabalduko den.',checks:'Eredua pasarte laburra da. Egiaztatu hartzailea, helburua, ideien lotura eta amaierako proposamena.'});
}
async function review(){
 const id=routeId,pending=due();if(!pending.length)return frame(uiTitle(T('Repaso al día','Dena egunean'),'BERRIKUSPENA')+'<p>'+T('Cuando falles, aquí aparecerá otra oportunidad. Después de acertar, volverá en 1, 3, 7, 14 y 30 días.','Huts egindakoan, hemen izango duzu beste aukera bat. Asmatutakoan, 1, 3, 7, 14 eta 30 egunera itzuliko da.')+'</p>'+link('#daily',T('Reto del día','Eguneko erronka'),'primary'),back('notes','Koadernoa'));
 const cache=new Map(),items=[];
 frame('…',back('notes','Koadernoa'));
 for(const [,r] of pending.slice(0,12)){
   let q=r.card;
   if(q.remote){
    try{
     if(!cache.has(q.remote))cache.set(q.remote,B.format(await retrieve(q.remote)));
     q=cache.get(q.remote)[q.idx];
    }catch{continue}
   }
   if(q)items.push(B.again(q))
 }
 if(id!==routeId)return;
 if(!items.length)return frame('<p>'+T('Necesitas una conexión y acceso a la colección. Se mantienen los repasos pendientes.','Konexioa eta sarbidea behar dituzu. Errepasoak gordeta daude.')+'</p>',back('notes','Koadernoa'));
 quiz(items,T('Repaso','Berrikuspena'),{task:'review',return:'notes',continue:()=>useCard(items[0])});
}
function notes(){
 const w=activityWeek(readPlan()),n=due().length;
 const stat=Object.entries(db.stats).map(([skill,v])=>'<div class="stat"><strong>'+v.right+'/'+v.total+'</strong><small>'+esc(({grammar:'Gramatika',reading:'Irakurmena',listening:'Entzumena'})[skill]||skill)+'</small></div>').join('');
 const words=db.stars.map((w,i)=>'<details><summary>'+esc(w.term)+'</summary><p>'+lines(w.explanation)+'</p><div class="rail">'+btn('apply',T('Usar en mi frase','Nire esaldian erabili'),'soft',i)+btn('unpin',T('Quitar','Kendu'),'plain',i)+'</div></details>').join('');
 const textos=allTexts().map((r,i)=>'<details><summary>'+esc(r.title)+' · '+new Date(r.day*86400000).toISOString().slice(0,10)+'</summary><p>'+lines(r.text)+'</p>'+btn('revise',T('Reescribir','Berridatzi'),'soft',i)+'</details>').join('');
 const history=db.history.slice(-12).reverse().map(v=>wrap('<span>'+esc(v.title)+'</span>','<small>'+esc(v.score?v.score.correct+'/'+v.score.total:new Date(v.d*86400000).toISOString().slice(0,10))+'</small>')).join('');
 show(uiTitle(T('Mi cuaderno','Nire koadernoa'),'KOADERNOA')+'<section class="paper">'+wrap('<h2>'+T('Para repasar','Berrikusteko')+' · '+n+'</h2>',link('#review',I('repeat',16)+T('Repasar','Berrikusi'),'primary'))+
 '<p class="meta">'+T('Aciertos por intento. Las producciones libres se revisan aparte.','Saiakeretako asmatzeak. Ekoizpen libreak bereiz berrikusten dira.')+'</p><div class="rail">'+stat+'<div class="stat"><strong>'+w.active+'/7</strong><small>'+T('Días esta semana','Egunak astean')+'</small></div></div></section>'+
 '<div class="twice"><div><h2>'+T('Palabras y reglas','Hitzak eta arauak')+'</h2>'+(words||link('#lib',T('Buscar y guardar una ficha','Bilatu eta gorde fitxa bat')+I('arrow',16)))+'</div><div><h2>'+T('Mis versiones','Nire bertsioak')+'</h2>'+(textos||link('#write',T('Escribir mi primer mensaje','Idatzi lehen mezua')+I('edit',16)))+'</div></div><h2>'+T('Actividad reciente','Azken jarduera')+'</h2><section class="paper">'+(history||'—')+'</section><div class="rail">'+btn('export',T('Descargar mis textos','Deskargatu testuak'))+link('/mi-espacio/',T('Progreso de Sustrai','Sustraiko aurrerapena'))+link('/#hitzak','Getaria · Nire hitzak')+'</div>');
}
function draft(){
 const i=chapterIndex(),c=Getaria[i],a=D.angles[L()];
 produce({id:'msg'+db.lv+i,title:'Anerentzako mezua',lead:L()<=1?T('Dile a Ane dónde estás y hazle una pregunta.','Esan Aneri non zauden eta egin galdera bat.'):a[1],text:L()<=1?D.mini[i][0]:c.story,model:L()<=1?D.mini[i][6]:c.model+' · '+a[2],min:[8,25,60,120,150,230][L()],checks:a[3]});
}
function exportNotes(){
 const content=allTexts().map(r=>r.title+'\n'+r.text).concat(db.stars.map(s=>s.term+'\n'+s.explanation)).join('\n\n');
 if(!content)return say(T('Guarda primero un texto o una palabra.','Gorde testu bat edo hitz bat.'));
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=UTF-8'}));a.download='HitzBira-koadernoa.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function route(){
 routeId++;clearInterval(clock);clockEnd=0;cleanMedia();session=null;work=null;modal.close();nav();
 const [route,arg]=location.hash.slice(1).split('/');
 if(['case','exam'].includes(route)&&Object.hasOwn(D.exams,arg))examOrg=arg;
 if(route==='case')return [1,2].includes(db.circuits[examOrg]?.part)?startCase():exam();
 const routes={home,practice,city:cityMap,scene:()=>startCity(/^(?:[0-9]|1\d|2[0-3])$/.test(arg)?+arg:L()*4),listen:listening,path:paths,notes,review,lib,course,lab,custom,exam,talk:()=>produce(talkItem(L())),daily:()=>daily(),life,write:draft,voice,
  story:()=>startStory(/^[0-5]$/.test(arg)?+arg:chapterIndex()),
  remote:()=>/^[\w-]{1,60}$/.test(arg)?remote(arg):course(),audio:()=>audioPage(/^(?:[0-9]|1[0-2])$/.test(arg)?+arg:0)};
 return (Object.hasOwn(routes,route)?routes[route]:home)();
}
const actions={
 chunk:v=>chunk(+v),undo:()=>{puzzle.order.pop();drawPuzzle()},reveal:()=>{puzzle.cue=true;drawPuzzle()},checkOrder,citySay:()=>citySay(puzzle.n),
 cityLevel:v=>{if(D.levels.includes(v)){db.lv=v;syncPrefs();nav();cityMap()}},
 close:()=>modal.close(),levels,diagnostic:()=>{modal.close();quizReset();diagnostic()},
 language:()=>{db.lang=db.lang==='es'?'eu':'es';save();nav();if(!session&&!work)route();else say(T('Idioma cambiado para la siguiente actividad.','Hizkuntza aldatu da hurrengo ariketarako.'))},
 level:v=>{if(!D.levels.includes(v))return;db.lv=v;syncPrefs();modal.close();go('home')},
 minutes:v=>{db.minutes=+v;syncPrefs();modal.close();go('home')},
 goal:()=>{db.exam=db.exam===examOrg?null:examOrg;syncPrefs();exam();say(db.exam?T('Tu objetivo aparecerá en Hoy.','Helburua Gaur atalean agertuko da.'):T('Objetivo retirado.','Helburua kenduta.'))},org:v=>{if(Object.hasOwn(D.exams,v)){examOrg=v;go('exam/'+v)}},login:()=>cloud.openLogin('login'),
 reload:()=>location.reload(),decl:()=>practiceForms('decl'),verb:()=>practiceForms('verb'),verbtable:()=>practiceForms('verbtable'),dtable:()=>practiceForms('dtable'),
 custom:()=>{topic=$('theme').value;daily(false,true)},life:respond,
 ruletry:v=>{const q=B.grammar(bank.cards.find(c=>c.id===v));quiz([q],q.name,{return:'lib',continue:()=>useCard(q)})},
 saverule:v=>{const c=bank.cards.concat(source).find(x=>x.id===v);star(c.title,[c.explain,...c.examples||[]].join('\n'))},
 word:v=>{const [w,es,x]=Getaria[session.opts.story].words[v];star(w,es+'\n'+x)},gloss,
 pin:()=>{const q=session.items[session.i];star(q.answer,[q.prompt,q.why].join('\n'))},
 unpin:i=>{db.stars.splice(+i,1);save();notes()},apply:i=>{const w=db.stars[i];produce({id:'own'+i,title:w.term,text:w.explanation,lead:T('Usa esta expresión en otra situación.','Erabili esapidea beste egoera batean.'),model:w.term,checks:T('¿Has mantenido el sentido?','Esanahiari eutsi diozu?')})},
 revise:i=>{const n=allTexts()[i];produce({id:'rev'+n.day+'-'+i,title:n.title,text:n.text,lead:T('Reescribe para otro destinatario. Conserva los hechos.','Aldatu hartzailea, baina eutsi datuei.'),model:n.text,checks:T('Compara el tono de las dos versiones.','Alderatu bi bertsioen tonua.')})},
 export:exportNotes,archive:()=>{filter='radio';go('course')},audioFilter:v=>{mediaLevel=v;listening()},
 speak:()=>speak(1),slow:()=>speak(.75),speed:v=>{$('track').playbackRate=v?1:.8},rewind:()=>{$('track').currentTime=Math.max(0,$('track').currentTime-10)},
 bookmark:()=>{let t=$('track');t.dataset.start=t.currentTime;$('clip').textContent=mmss(Math.floor(t.currentTime))},
 frommark:()=>{const t=$('track');t.currentTime=Number(t.dataset.start)||0;t.play().catch(()=>say('Audioa ezin izan da kargatu.'))},
 runCase:()=>startCase(),caseNext:()=>caseOutput(true),caseNew:()=>startCase(true),checkVoice:voiceQuiz,examWrite:()=>examWork(false),examSpeak:()=>examWork(true),
 examQuiz:()=>{if(!bank)return unavailable();const qs=bank.cards.filter(q=>q.level!=='Hastapena'||examOrg==='PROF').map(B.grammar);quiz(B.select(qs,10,db.seen),D.exams[examOrg][0]+' · Praktika',{time:480,test:true,return:'exam',continue:()=>examWork(false)})},
 branch:v=>{db.runs[db.lv+session.opts.story]={i:1,branch:+v+1};save();nextQ()},
 pick:v=>answer(session.items[session.i].options[+v]),skip:()=>answer(''),next:advance,
 retry:()=>{const s=session;quiz(s.errors.map(B.again),s.title,{...s.opts,test:false,time:0,circuit:null})},extend:()=>session.opts.continue(),
 before:()=>{recorded=true;say(T('Respuesta oral indicada. Continúa para contrastarla.','Ahozko erantzuna adierazita. Jarraitu alderatzeko.'))},
 copyDraft:()=>note({title:work.title,text:$('draft').value}),record:recordVoice,compare,complete,
 redo:()=>{const text=$('draft')?.value||'';if(text&&!work.local)note({title:work.title,text},true);if(work.restart)return work.restart();produce({...work,first:''})}
};
function quizReset(){routeId++;clearInterval(clock);clockEnd=0;cleanMedia();session=null;work=null}
function syncPrefs(){
 const p=readPlan();
 if(HitzPlan.levels.includes(db.lv))p.prefs.level=db.lv;
 if(['HABE','IVAP'].includes(db.exam))p.prefs.goal=db.exam;
 p.prefs.minutes=db.minutes;p.session=null;
 if(canSave)store.setItem(HitzPlan.key,JSON.stringify(p));save();
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('button[data-act]');if(!el||el.disabled||!Object.hasOwn(actions,el.dataset.act))return;
 const fn=actions[el.dataset.act];Promise.resolve().then(()=>fn(el.dataset.val)).catch(e=>{console.error(e.message);say(T('No se pudo completar. Vuelve a intentarlo.','Ezin izan da osatu. Saiatu berriro.'))});
});
window.addEventListener('hashchange',route);
window.addEventListener('pagehide',()=>{cleanMedia();cloud.flush()});
window.addEventListener('pageshow',ev=>{if(ev.persisted)location.reload()});
window.HBStudy={reload:()=>location.reload()};
route();
})().catch(err=>{console.error(err.message);document.getElementById('content').innerHTML='<section class="paper"><h2>Ez da kargatu · No se pudo cargar</h2><a href="/batu/">Saiatu berriro · Reintentar</a> · <a href="/#istorioa">Getaria</a></section>'});
