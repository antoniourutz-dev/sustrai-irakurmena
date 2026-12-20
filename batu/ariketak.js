'use strict';
// Practice by reference. Stored state contains item IDs and outcomes only.
function createHari(env,volumes,mission,byUnit){
 const {B,I,esc,btn,show,back,link,db,save,quiz}=env;
 const modeNames={pick:'Aukeratu',write:'Osatu',open:'Ekoitzi'};
 const books=volumes.map(v=>{
   const [topics,data]=HBHariak[v.num];
   const list=data.map(([group,title,frame,why],i)=>{
     const [slot,answer,wrong]=frame.match(/\[([^~\]]+)(?:~([^\]]+))?\]/);
     const type=frame.startsWith('?')?'open':wrong?'pick':'write';
     const model=frame.replace(/^\?/,'').replace(slot,answer);
     const prompt=type==='open'?frame.slice(1).replace(slot,'').trim():frame.replace(slot,'_____');
     const ref=v.num+'.'+(i+1);
     return {id:'hari.'+ref,ref,n:i+1,num:v.num,lv:v.lv,theme:v.theme,guide:byUnit.get(v.items[group-1].unit).id,group,title,topic:topics[group-1],type,answer,wrong,prompt,model,why}
   });
   const extra=HBBerridatzi[v.num].map(([n,prompt,answer,why])=>{
     const src=list[n-1];
     return {...src,id:src.id+'b',ref:src.ref+'b',type:'open',rewrite:true,prompt,answer,why,model:answer,wrong:undefined}
   });
   return {key:String(v.num),num:v.num,lv:v.lv,theme:v.theme,title:v.title,topics,list,extra,story:HBElkarrizketak.find(t=>t.n===v.num)}
 });
 const rows=books.flatMap(b=>b.list),rewrites=books.flatMap(b=>b.extra),map=new Map([...rows,...rewrites].map(x=>[x.ref,x]));
 const book=n=>books.find(b=>b.num===Number(n));
 function shelf(key){
   const [id,part]=String(key||'').split('-'),b=book(id);
   return b&&part==='berri'&&b.extra.length?{...b,key:id+'-berri',main:b.list,list:b.extra,rewrite:true}:b
 }
 const result=t=>db.gram.hari?.[t.id]||0;
 const passed=t=>result(t)>0;
 const done=xs=>xs.filter(passed).length;
 const status=t=>result(t)===2?'Alderatuta':passed(t)?'Asmatuta':result(t)===-1?'Berrikusi':'Egiteko';
 function record(q,ok){
   if(!q.hari)return;
   (db.gram.hari??={})[q.id]=ok?q.self?2:1:-1
 }
 function reflect(ref,val){
   const t=map.get(ref);if(!t||t.type!=='open')return;
   record({hari:true,self:true,id:t.id},val==='read');save();
   const el=document.getElementById('hReflect');if(el)el.innerHTML='<strong role="status">'+status(t)+'</strong>'
 }
 const route=n=>'#ariketak/'+n;
 const note=t=>t.ref==='17.72'?'HitzBiraren ordezko ariketa. 72. ariketaren gakoa badago, baina enuntziatua falta da kontsultatutako alean.':t.ref==='20.4'?'4. ariketa HitzBiraren ereduarekin landuko dugu. Kontsultatutako gakoak ez du jarduera osoa argitzen.':'';
 function task(t){
   const extra=note(t);
   const name=t.lv+' · '+t.num+' / '+String(t.n).padStart(2,'0')+' · '+(t.rewrite?'Berridatzi · ':'')+t.title;
   const why=(t.type==='open'?'Eredu bat\n'+t.answer:t.model)+'\n\n'+t.why;
   const base={rewrite:t.rewrite,id:t.id,name,type:'grammar',hari:true,ref:t.ref,kind:t.type,prompt:t.prompt,answer:t.answer,
    context:t.topic+(extra?'\n'+extra:''),why};
   if(t.type==='pick')return {...base,options:B.shuffle([t.answer,t.wrong])};
   if(t.type==='open')return {...base,self:true};
   return {...base,modelOnly:true,help:t.answer.replace(/[\p{L}\d]+/gu,w=>w[0]+'·'.repeat(Math.max(0,w.length-1))),
     why:why+'\nEredu zehatza landu dugu. Beste formulazio batzuk ere egokiak izan daitezke.'}
 }
 function review(q,value){
   if(!q.hari)return '';
   const pair=map.get(q.rewrite?q.ref.slice(0,-1):q.ref+'b');
   const swap=pair?link(route(pair.ref),q.rewrite?'Oinarrizko ariketa':'Berridatzi esaldi osoa','soft tiny'):'';
   if(!q.self){const t=map.get(q.ref);return t?'<div class="rail">'+link('#fitxa/'+t.guide,'Lotutako gramatika'+I('arrow',16),'soft tiny')+link(route(t.num+'-'+t.group),'Gai bereko ariketak','soft tiny')+swap+'</div>':''}
   if(!B.clean(value))return '<p>Ez da erantzunik gorde. Beste saio batean saia zaitezke.</p>'+swap;
   return swap+'<div id="hReflect" class="h-reflect"><p>Konparatu zure testua ereduarekin. Esanahiari eta tonuari eutsi diezu?</p><div class="rail">'+btn('hRead','Alderatu dut','soft tiny',q.ref)+btn('hLater','Berriro landu','soft tiny',q.ref)+'</div></div>'
 }
 const modes=[['all','Denak'],['next','Egiteko'],['review','Berrikusi'],['done','Landuta']];
 const fold=s=>String(s||'').normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g,'').trim();
 const initial=()=>({q:'',group:'',state:'all',type:''});
 const filters=new Map();
 function filter(n){if(!filters.has(n))filters.set(n,initial());return filters.get(n)}
 function filtered(b){
   const f=filter(b.key),q=fold(f.q),numeric=/^\d+(?:\.\d+)?$/.test(q);
   const condition={all:()=>true,next:t=>result(t)===0,review:t=>result(t)===-1,done:passed};
   return b.list.filter(t=>(!f.group||t.group===+f.group)&&(!f.type||f.type===t.type)&&condition[f.state](t)&&
     (numeric?String(t.n)===q||t.ref===q||t.num+'.'+t.n===q:q.split(/\s+/).every(w=>fold([t.title,t.topic,t.prompt,t.why].join(' ')).includes(w))))
 }
 function series(xs){
   // First revisit errors, then new items. A wrong answer never disappears when the small global queue rotates.
   const by=k=>B.shuffle(xs.filter(k));
   return [...by(x=>result(x)===-1),...by(x=>result(x)===0),...by(passed)].slice(0,5)
 }
 function run(xs,b){
   if(!xs.length)return;
   quiz(xs.map(task),b.theme+' · '+b.num,{task:'grammar',return:'ariketak/'+b.key,continue:()=>mission(b.num,false)})
 }
 function entry(v){
   const a=v?book(v.num).list:rows;
   const errors=a.filter(t=>result(t)===-1).length;
   return '<div class="h-door"><div><small>ARIKETAZ ARIKETA　·　'+done(a)+' / '+a.length+'</small><h2>'+(v?esc(v.theme):'Zer landu nahi duzu?')+'</h2>'+
    '<p>'+(v?'Bilatu ariketa zenbakiz edo gaiz.':'Zortzi koaderno, ariketak banan-banan eta bosteko saioak.')+(errors?'　'+errors+' berrikusteko.':'')+'</p></div>'+
    link(v?route(v.num):'#ariketak','Ariketak ikusi'+I('arrow',18),'primary')+'</div>';
 }
 function overview(){
   const pair=b=>link(route(b.num),'<span><small>'+b.lv+'　·　'+b.num+'. koadernoa</small><strong>'+esc(b.title)+'</strong><span>'+done(b.list)+' / '+b.list.length+' landuta'+(b.extra.length?' · '+b.extra.length+' berridazketa':'')+'</span></span>'+I('arrow',19),'h-pair');
   show('<section class="g-wrap h-map">'+back('koadernoak','Lan-koadernoak')+'<div class="h-title"><div class="eyebrow">B2　/　C1　·　HITZBIRA</div><h1>Ariketaz ariketa</h1><p>Gai bakoitza bi mailatan. Hautatu koadernoa eta sortu zeure saioa.</p></div>'+
    books.slice(0,4).map((b,i)=>'<div class="h-band"><h2><small>0'+(i+1)+'</small>'+esc(b.theme)+'</h2>'+pair(b)+pair(books[i+4])+'</div>').join('')+
    '<p class="g-bib">Elkar · <i>Gramatika. Lan-koadernoa</i>, 13–20. Zenbakiek jatorrizko koadernoetako kokapena adierazten dute. Hemen aurkituko dituzun testuak, jarduerak eta azalpenak HitzBirak sortu ditu. Zeregin irekiak ereduekin alderatzen dira, notarik jarri gabe.</p></section>')
 }
 const select=(k,label,options,v)=>'<label>'+label+'<select data-hari="'+k+'">'+options.map(([id,t])=>'<option value="'+id+'" '+(String(id)===v?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>';
 function draw(b){
   const el=document.getElementById('hList');if(!el)return;
   const xs=filtered(b),n=xs.length;
   el.innerHTML='<div class="h-tools"><span aria-live="polite">'+n+' ariketa · '+done(xs)+' landuta</span>'+
     (n?btn('hStart',I('play',16)+'Hasi saioa · '+Math.min(5,n),'primary',b.key):'')+btn('hClear','Garbitu','plain tiny',b.key)+'</div>'+
     (n?'<div class="h-cards">'+xs.map(t=>link(route(t.ref),'<span class="h-num">'+String(t.n).padStart(2,'0')+'</span><span class="h-info"><small>'+esc(t.topic)+'</small><b>'+esc(t.title)+'</b><span>'+(t.rewrite?'Berridatzi':modeNames[t.type])+'　·　'+status(t)+'</span></span>'+I(passed(t)?'ok':result(t)===-1?'repeat':'arrow',18),'h-item '+(passed(t)?'h-ok':result(t)===-1?'h-due':''))).join('')+'</div>':'<p>Ez dago emaitzarik. Saiatu beste hitz batekin edo garbitu iragazkiak.</p>')
 }
 function challenge(b){
   const t=b.story;
   return '<aside class="h-case"><div><small>BI TXANDATAN　·　'+b.lv+'</small><h2>'+esc(t.title)+'</h2>'+
    '<p>'+esc(t.lead)+'</p><div class="h-prep"><span>Prestatzeko</span>'+t.refs.map(k=>link(route(b.num+'.'+k),k+'. '+esc(b.list[k-1].title),'h-ref')).join('')+'</div></div>'+
    '<div class="rail">'+link(route(b.num+'-ahoz'),I('mic',16)+'Ahoz','primary')+link(route(b.num+'-idatziz'),I('edit',16)+'Idatziz','soft')+'</div></aside>'
 }
 function dialogue(b,oral){
   const t=b.story;
   env.produce({...t,id:'hari-kasua-'+b.num+(oral?'-ahoz':'-idatziz'),tag:b.lv+' · '+b.num+' · '+(oral?'AHOZ':'IDATZIZ')+' · 2 TXANDA',
     task:oral?'talk':'note',back:'ariketak/'+b.num,oral,textOnly:!oral,
     lead:t.lead+
       '\n\n'+(oral?'Grabatu edo esan ozen lehen erantzuna.':'Idatzi lehen erantzuna.')+' Gero, irakurri solaskidearen mezua eta egokitu zure proposamena.',
     model:'1. txanda\n'+t.model,second:'2. txanda\n'+t.second,
     extra:'HitzBirak sortutako egoera da. Amaitzean, saiatu berriro eredua begiratu gabe.'})
 }
 function page(arg){
   if(map.has(arg)){const t=map.get(arg);run([t],shelf(t.num+(t.rewrite?'-berri':'')));return}
   const [id,g]=String(arg||'').split('-'),b=shelf(arg);if(!b)return overview();
   if(g==='ahoz'||g==='idatziz')return dialogue(b,g==='ahoz');
   if(g&&b.topics[+g-1])filters.set(b.key,{...initial(),group:g});
   const f=filter(b.key),other=b.num<17?b.num+4:b.num-4;
   show('<section class="g-wrap h-map">'+back('ariketak','Koaderno guztiak')+'<div class="h-sheet"><div><div class="eyebrow">'+b.lv+'　·　'+b.num+'. KOADERNOA</div><h1>'+(b.rewrite?'Berridatzi':esc(b.theme))+'</h1><p>'+esc(b.title)+'</p><div class="rail">'+link(route(other),book(other).lv+' mailan '+I('arrow',16),'soft tiny')+link('#koadernoak/'+b.num,'Lantegira','soft tiny')+'</div></div>'+
    '<div class="h-count"><strong>'+done(b.list)+' <small>/ '+b.list.length+'</small></strong><progress value="'+done(b.list)+'" max="'+b.list.length+'" aria-label="Landutako ariketak"></progress><span>'+b.list.filter(t=>result(t)===-1).length+' berrikusteko</span></div></div>'+
    (b.extra.length?'<div class="rail h-switch">'+link(route(b.num),'Ariketak · '+done(b.main||b.list)+' / '+(b.main||b.list).length,b.rewrite?'soft':'primary')+link(route(b.num+'-berri'),'Berridatzi · '+done(b.extra)+' / '+b.extra.length,b.rewrite?'primary':'soft')+'</div>':'')+
    (b.rewrite?'<p class="h-help">Idatzi esaldi osoa eredua ikusi aurretik. Alderatu esanahia, eskatu zaizun egitura eta aditzaren komunztadura. Erantzun bat baino gehiago egon daiteke.</p>':challenge(b))+'<div class="h-filter"><label>Bilatu<input type="search" data-hari="q" id="hSearch" placeholder="Hitza edo zenbakia" value="'+esc(f.q)+'"></label>'+
    select('group','Gaia',[['','Gai guztiak'],...b.topics.map((v,i)=>[i+1,v]).filter(([k])=>b.list.some(t=>t.group===k))],f.group)+(b.rewrite?'':select('type','Ariketa mota',[['','Mota guztiak'],...Object.entries(modeNames).filter(([k])=>b.list.some(t=>t.type===k))],f.type))+select('state','Egoera',modes,f.state)+'</div>'+
    '<p class="h-help">Saioan, zalantzak lehenik eta ariketa berriak gero. «Osatu» ariketetan eredu zehatz bat bilatzen dugu. Ekoizpenetan, alderatu zure erantzuna ereduarekin eta aukeratu berriro landu nahi duzun.</p><div id="hList"></div>'+
    '<p class="g-bib">Erreferentzia · Elkar, <i>Gramatika. Lan-koadernoa</i>, '+b.num+'. HitzBiraren ariketa propioak dira. Zenbakia erreferentzia da. '+esc(note({ref:b.num===17?'17.72':b.num===20?'20.4':''}))+'</p></section>');
   document.querySelectorAll('[data-hari]').forEach(el=>{el.oninput=()=>{f[el.dataset.hari]=el.value;draw(b)}});
   draw(b)
 }
 const actions={
   hStart:n=>{const b=shelf(n),list=series(filtered(b));if(!list.length)return;history.pushState(null,'',route(n+'-saioa'));run(list,b)},
   hClear:n=>{filters.delete(n);if(location.hash.includes('-'))history.replaceState(null,'',route(n));page(n);document.getElementById('hSearch')?.focus()},
   hRead:ref=>reflect(ref,'read'),hLater:ref=>reflect(ref,'later')
 };
 return {rows,books,rewrites,entry,page,task,record,review,actions,series};
}
