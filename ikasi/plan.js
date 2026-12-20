/* Global study companion. The shell is static, so navigation also works if a service is slow. */
'use strict';
(() => {
  const M=HitzPlan, cloud=window.SustraiCloud, kit=window.SustraiAccountKit;
  const page=document.body.dataset.hb;
  const $=id=>document.getElementById(id);
  const target=$('hbContext'), dashboard=$('hbDashboard');
  const dialog=document.createElement('dialog');
  dialog.className='hb-dialog';
  dialog.setAttribute('aria-label','Nire plana');
  document.body.append(dialog);
  const status=document.createElement('div');
  status.className='hb-toast';
  status.setAttribute('role','status');
  status.hidden=true;
  document.body.append(status);
  let profile, store, today=M.day(), snapshot, steps=[], writable=true, activeRound=null, clock;
  const button=(action,label,cls='hb-minor',attrs='')=>`<button type="button" class="${cls}" data-hb-action="${action}" ${attrs}>${label}</button>`;
  const primary=(action,label)=>button(action,label+' <span aria-hidden="true">→</span>','hb-primary');
  const cap=title=>`<div class="hb-kicker">${title}</div>`;
  const date=d=>{const x=new Date(d*86400000);return (x.getUTCMonth()+1)+'/'+x.getUTCDate();};
  const modules = {
    workshop:['Idazlan Tailerra','rewrite','writing'],resources:['Aditzen taulak','forms'],
    exams:['Azterketak','reading','writing','speaking','read3'],
    reading:['Irakurmena','reading','read3'],writing:['Idazmena','writing','note','rewrite'],speaking:['Mintzamena','speaking','talk'],
    grammar:['Gramatika','grammar','mini'],path:['B2ko ibilbidea','grammar','mini'],
    practice:['Ariketak','practice','mini'],verbs:['Aditzak','practice','mini','forms'],
    games:['Jokoak','zinok','teusk','cross','mint'],zinok:['ZINOK','zinok'],teusk:['TEUSK','teusk'],
    cross:['Gurutzegramak','cross'],mint:['MINTZAKATS','mint']
  };
  function entry(key){
    const t=M.tasks[key];
    if(!M.exam(profile.prefs)||!['talk','note'].includes(key))return t;
    const prompt=promptFor(today);
    const label=key==='talk'?'Azaldu zure jarrera':'Idatzi proposamen bat';
    return [t[0],label+' · '+prompt[0],prompt[1],t[3],t[4]];
  }
  const title=key=>key==='story'?Getaria[snapshot.story.i].title:entry(key)[1];
  const labels={mix:'Orekatua',reading:'Irakurmena',speaking:'Mintzamena',writing:'Idazmena',vocabulary:'Hiztegia',grammar:'Gramatika'};
  const advice={
    exams:'Hasi trebetasun batekin. Aukeratu lan bat edo jarraitu hasitakoa.',
    grammar:'Irakurri azalpen bat. Gero, idatzi zure esaldia laguntzarik gabe.',
    path:'Egin praktika gidatua eta gorde erantzunak.',
    practice:'Aukeratu jarduera bat edo probatu hiru esaldi konturik gabe.',
    verbs:'Gorde erantzunak jarduera planera gehitzeko.',
    games:'Partida amaitzean emaitza zure aurrerapenean agertuko da.'
  };
  const next=()=>steps.find(s=>!s.done);
  const counter=()=>steps.filter(s=>s.done).length+' / '+steps.length;
  const goal=()=>M.goals[profile.prefs.goal];
  function context(){
    const history=Bidaia.load(store?.getItem(Bidaia.key));
    history.level=profile.prefs.level;
    const story=Bidaia.route(history);
    const resume={};
    const keys=store?(cloud?.studyKeys?.()||[]):[];
    const completed=new Set();
    for(const k of keys){
      const rec=kit?.parseReadingKey(k);
      if(rec?.kind==='timer' && M.parse(store.getItem(k))?.done)completed.add(kit.readingHref(rec,rec.mode));
    }
    for(const k of keys){
      const rec=kit?.parseReadingKey(k);
      if(rec?.kind==='answers'&&(!M.exam(profile.prefs)||rec.org===profile.prefs.goal)){
        const url=kit.readingHref(rec,rec.mode);
        if(!completed.has(url)&&Object.values(M.parse(store.getItem(k),{})).some(Boolean)) resume.reading??=url;
      }
      if(!kit||!/^sustrai-(writer-c1|oral-c1):/.test(k))continue;
      if(M.exam(profile.prefs)&&/:(ivap|habe)-/i.test(k)&&!k.toUpperCase().includes(':'+profile.prefs.goal+'-'))continue;
      const meta=kit.parseWork(k);
      const raw=store.getItem(k);
      if(meta.kind==='draft'&&raw?.trim())resume.writing??=meta.href;
      if(meta.kind==='notes'){
        const data=M.parse(raw);
        const filled=Object.values(data?.notes||{}).filter(v=>String(v).trim()).length;
        if(filled&&filled<4)resume.speaking??=meta.href;
      }
    }
    const practice=M.parse(store?.getItem('sustrai-tailerra-practice'),{});
    const marks={};
    for(const k of keys.filter(k=>k.startsWith('sustrai-tailerra-doc-'))){
      const d=M.parse(store.getItem(k));
      if(Array.isArray(d?.marks))for(const m of d.marks){
        if(/^(AD-LAG|DEK|LOK|ORT|LEX|SIN|KOH|ERREG|PUNT|KALK)$/.test(m?.code))marks[m.code]=(marks[m.code]||0)+1;
      }
    }
    const pending=k=>marks[k]-(Number(practice[k])||0);
    const top=Object.keys(marks).sort((a,b)=>pending(b)-pending(a))[0];
    if(top&&pending(top)>0)resume.rewrite='/idazlanak/tailerra/?praktika='+top;
    return {story,resume,words:history.words.length,finished:story.done.length===Getaria.length,due:Bidaia.pending(story,today).length,partial:!!(story.step||story.solved||story.misses.length)};
  }
  function persist(){
    if(!writable)return;
    try {
      const raw=JSON.stringify(profile);
      store.setItem(M.key,raw);
      if(store.getItem(M.key)!==raw)writable=false;
    } catch {writable=false;}
  }
  function rollover(){
    const d=M.day();
    if(today===d)return;
    today=d;
    profile=M.load(JSON.stringify(profile),d);
    snapshot=context();
    steps=M.session(profile,snapshot,d);
  }
  function announcement(message){
    clearTimeout(clock);
    status.innerHTML=message+' '+button('plan','Ikusi plana');
    status.hidden=false;
    clock=setTimeout(()=>{status.hidden=true;},5000);
  }
  function show(heading,body,tag='Nire plana'){
    if(dialog.open)Ahotsa.release();
    status.hidden=true;
    dialog.innerHTML=`<div class="hb-top">${cap(tag)}${button('close','×','hb-close','aria-label="Itxi"')}</div>
      <div class="hb-body"><h2 id="hbTitle" tabindex="-1">${heading}</h2>${body}
      ${!writable?'<p role="status">Une honetan ezin da gorde. Plana saio honetan bakarrik dago erabilgarri.</p>':''}</div>`;
    dialog.setAttribute('aria-labelledby','hbTitle');
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    $('hbTitle').focus({preventScroll:true});
  }
  function reason(s){
    if(s.why==='saved')return snapshot.words+' hitz gordeta. '+M.reasons.saved;
    if(s.why==='score'){
      const score=profile.scores[M.skill(s.key)];
      if(score)return `Azken emaitza · ${score.correct} / ${score.total}. Berrikusi zalantzak beste testuinguru batean.`;
    }
    if(s.why==='due')return snapshot.due+' galdera zain. Saiatu erantzuten eredua begiratu aurretik.';
    return M.reasons[s.why];
  }
  function days(){
    const week=M.week(profile,today);
    const names=['Al','Ar','Az','Og','Or','Lr','Ig'];
    return `<div class="hb-between"><b>Aste honetan</b><span>${week.active} / ${profile.prefs.target} egun</span></div>
      <div class="hb-week">${week.days.map((d,i)=>`<div class="${d.entries.length?'is-done':''} ${d.date===today?'is-today':''}" ${d.date===today?'aria-current="date"':''}>
        <small>${names[i]}</small><span aria-label="${date(d.date)} · ${d.entries.length} jarduera">${d.entries.length?'✓':new Date(d.date*86400000).getUTCDate()}</span></div>`).join('')}</div>`;
  }
  function how(key){
    const value=profile.confidence[M.skill(key)];
    const rating=value?.date===today?value.value:'';
    return `<div class="hb-rating"><span>Nola joan da?</span>
      ${button('rate:'+key+':hard','Kostatu zait','hb-choice',`aria-pressed="${rating==='hard'}"`)}
      ${button('rate:'+key+':fine','Ondo','hb-choice',`aria-pressed="${rating==='fine'}"`)}</div>`;
  }
  const outcomes={
    reading:'Testu batean erantzunak bilatu dituzu.',writing:'Zure ideiak idatziz antolatu dituzu.',
    speaking:'Ahozko erantzuna prestatu duzu.',vocabulary:'Hitzen esanahia landu duzu.',
    grammar:'Forma egokiak testuinguruan landu dituzu.',story:'Istorioari jarraitu eta erabakiak hartu dituzu.',
    review:'Aurreko saio bateko galderak berrikusi dituzu.'
  };
  function achieved(key){return outcomes[M.skill(key)];}
  function timeline(){
    return `<ol class="hb-steps">${steps.map((s,i)=>`<li class="${s.done?'is-done':s===next()?'is-now':''}">
      <span class="hb-num">${s.done?'✓':i+1}</span><div>
      <div class="hb-small">${M.labels[M.skill(s.key)]} · ${entry(s.key)[4]} min${s.done?' · Eginda':''}</div>
      <h3>${s.done?entry(s.key)[1]:title(s.key)}</h3><p>${s.done?achieved(s.key):entry(s.key)[2]}</p>
      ${s.done?how(s.key):`<p class="hb-reason">${reason(s)}</p><div class="hb-actions">
        ${button('start:'+s.key,s===next()?'Hasi →':'Ireki',s===next()?'hb-primary':'hb-minor')}
        ${button('swap:'+i,'Aldatu')}</div>`}</div></li>`).join('')}</ol>`;
  }
  function tomorrow(){
    const due=Bidaia.pending(snapshot.story,today+1).length;
    const forecast=M.recommendation(profile,{...snapshot,due},today+1).steps[0];
    const label=M.exam(profile.prefs)&&['talk','note'].includes(forecast.key)?M.labels[M.skill(forecast.key)]+' · '+promptFor(today+1)[0]:title(forecast.key);
    return `<div class="hb-tomorrow">${cap('Biharko proposamena')}<strong>${label}</strong>
     <p>${forecast.why==='due'?due+' galdera berrikusteko.':M.reasons[forecast.why]}</p></div>`;
  }
  function dashboardView(){
    const week=M.week(profile,today);
    const counts=week.work.reduce((a,k)=>{const s=M.skill(k);a[s]=(a[s]||0)+1;return a;},{});
    return `<div class="hb-columns"><div>${cap('Gaurko plana · '+counter())}
       <h2>${profile.configured?goal():'Zer lortu nahi duzu?'}</h2>
       ${!profile.configured?'<p>Aukeratu helburua, maila eta daukazun denbora. Hona hemen lehen proposamena.</p>'+primary('settings','Sortu nire plana'):preferences()}
       ${timeline()}${extraWork()}</div><div>${days()}<div class="hb-activity">
       <h3>${week.work.length?'Landutako trebetasunak':'Zure lehen urratsa'}</h3>
       ${week.work.length?Object.keys(counts).map(s=>`<div class="hb-between"><span>${M.labels[s]}</span><b>${counts[s]} jarduera</b></div>`).join(''):'<p>Osatu jarduera bat aste honetako aurrerapena ikusteko.</p>'}
       <p class="hb-small">Egunean jarduera mota bakoitza behin zenbatzen da. Ez da maila-proba.</p></div>
       ${tomorrow()}<div class="hb-actions">${button('settings','Plana doitu')}${button('catalog','Jarduera guztiak')}</div>
       </div></div>`;
  }
  function extraWork(){
    const extras=(profile.log[today]||[]).filter(key=>!steps.some(s=>s.key===key));
    return extras.length?'<details class="hb-extra"><summary>Planetik kanpo eginda · '+extras.length+'</summary>'+
      extras.map(k=>'<h3>'+entry(k)[1]+'</h3><p>'+achieved(k)+'</p>'+how(k)).join('')+'</details>':'';
  }
  function preferences(){
    return `<p class="hb-small">${profile.prefs.level} · ${profile.prefs.minutes} min egunean · ${profile.prefs.target} egun astean · ${labels[profile.prefs.focus]}</p>`;
  }
  let followUp='';
  async function checkReturns(){
    const uid=cloud?.user?.()?.id;
    if(!uid||!['home','space','writing','workshop'].includes(page)||!writable)return;
    try{
      const {data,error}=await cloud.client().from('sr_tailerra').select('id,status,parent_id').eq('owner_id',uid).order('created_at',{ascending:false}).limit(300);
      if(error||!data)return;
      const revised=new Set(data.map(d=>d.parent_id));
      for(const key of cloud.studyKeys().filter(k=>k.startsWith('sustrai-tailerra-doc-'))){
        const d=M.parse(store.getItem(key));
        if(d?.previous&&d.body)revised.add(d.previous);
      }
      const next=data.find(d=>d.status==='itzulita'&&!revised.has(d.id));
      followUp=next&&/^[a-f0-9-]{36}$/.test(next.id)?'<div class="hb-bridge"><b>Irakaslearen zuzenketa prest</b><a href="/idazlanak/tailerra/?lana='+next.id+'">Berridatzi →</a></div>':'';
      const box=$('hbFollow');
      if(box)box.innerHTML=followUp;
    }catch{}
  }
  function planView(){
    show(next()?'Gaurko plana':'Gaurkoa eginda!',
      `<div class="hb-between"><b>${goal()}</b>${button('settings','Doitu plana')}</div>${preferences()}${followUp}${days()}${timeline()}${extraWork()}${tomorrow()}
       <div class="hb-actions">${button('catalog','Jarduera guztiak')}<a href="/mi-espacio/">Nire espazioa →</a></div>`,counter()+' urrats · '+M.streak(profile,today)+' egun segidan');
  }
  function select(name,label,options,chosen){
    return `<label class="hb-field">${label}<select name="${name}">${Object.entries(options).map(([v,title])=>
      `<option value="${v}" ${String(chosen)===v?'selected':''}>${title}</option>`).join('')}</select></label>`;
  }
  function settings(){
    const p=profile.prefs;
    show('Zure ikasketa-plana',`<p>Esan zer lortu nahi duzun. Planak kontuan hartuko ditu zure emaitzak, amaitu gabeko lanak eta berrikuspenak.</p>
      <form id="hbSettings">
      ${select('goal','Zertarako ari zara ikasten?',M.goals,p.goal)}
      <div class="hb-fields">
      ${select('level','Oraingo maila',{B1:'B1 · Laguntzarekin',B2:'B2 · Tartekoa',C1:'C1 · Aurreratua'},p.level)}
      ${select('focus','Zer indartu nahi duzu?',labels,p.focus)}
      ${select('minutes','Denbora egunean',{5:'5 minutu',15:'15 minutu',30:'30 minutu'},p.minutes)}
      ${select('target','Astean zenbat egun?',{3:'3 egun',5:'5 egun',7:'7 egun'},p.target)}
      </div>
      <p class="hb-small">Mailak istorioak eta praktika laburra egokitzen ditu. Azterketako materialak C1ekoak dira. Iraupenak orientagarriak dira.</p>
      <div class="hb-actions"><button class="hb-primary" type="submit">${profile.configured?'Gorde aldaketak':'Sortu nire plana'} →</button>${button('today','Gaurko saioa')}</div>
      </form>`,'Nire plana · '+(cloud?.user()?'Nire kontua':'Gailu honetan'));
    $('hbSettings').onsubmit=e=>{
      e.preventDefault();
      const f=Object.fromEntries(new FormData(e.target));
      profile.prefs=M.preferences({...f,target:+f.target,minutes:+f.minutes});
      if(!profile.configured)profile.since=today;
      profile.configured=true;
      profile.session=null;
      changeLevel(profile.prefs.level);
      refresh(true);
      planView();
    };
  }
  function changeLevel(level){
    if(typeof window.hbSetStoryLevel==='function')window.hbSetStoryLevel(level);
    else if(writable){
      const data=Bidaia.load(store.getItem(Bidaia.key));
      if(data.level!==level){
        data.level=level;
        store.setItem(Bidaia.key,JSON.stringify(data));
      }
    }
    window.hbStorySummary?.();
  }
  function options(index=-1){
    const swapping=index>=0;
    const pool=Object.keys(M.tasks).filter(k=>(k!=='read3'||swapping&&profile.prefs.minutes===5)&&(k!=='flash'||snapshot.words)&&(k!=='review'||snapshot.due>0));
    const remaining=profile.prefs.minutes-steps.reduce((n,s,i)=>n+(i===index?0:entry(s.key)[4]),0);
    const choices=pool.filter(k=>!swapping||(!steps.some(s=>s.key===k)&&entry(k)[4]<=remaining));
    show(swapping?'Aldatu jarduera':'Aukeratu jarduera',
      `<p>${swapping?'Gainerako urratsak bere horretan geratuko dira.':'Hemen ere egin dezakezu praktika, gaurko plana aldatu gabe.'}</p>
       ${choices.map(k=>button(swapping?'choose:'+index+':'+k:'start:'+k,
         `<span><b>${title(k)}</b><small>${M.labels[M.skill(k)]} · ${entry(k)[4]} min</small></span><span>→</span>`,'hb-option')).join('')}
       ${button('today','← Itzuli planera')}`);
  }
  function contextView(){
    const n=next(),item=modules[page];
    const completed=steps.filter(s=>s.done).length;
    const rate=Math.round(completed*100/steps.length);
    document.body.dataset.hbLevel=profile.prefs.level;
    const trigger=document.querySelector('.hb-trigger');
    trigger.style.setProperty('--hb-progress',rate+'%');
    trigger.setAttribute('aria-label','Nire plana · '+counter()+' urrats osatuta');
    if($('days'))$('days').textContent=M.streak(profile,today)+' egun';
    if($('level'))$('level').textContent=profile.prefs.level;
    if(dashboard)dashboard.innerHTML=dashboardView();
    if(!target)return;
    target.hidden=false;
    const home=page==='home';
    if(!home&&!item){target.hidden=true;return;}
    const match=steps.find(s=>!s.done && item?.includes(s.key));
    const done=steps.find(s=>s.done && item?.includes(s.key));
    const current=match||n;
    let summary,lead,actions='';
    if(home){
      summary=profile.configured ? (n?title(n.key):'Gaurko plana osatu duzu!'):'Zer lortu nahi duzu euskaraz?';
      lead=profile.configured?(n?reason(n):'Ikusi biharko proposamena eta aste honetako aurrerapena.'):'Aukeratu helburua, maila eta denbora. Gaurko saioa zuretzat prestatuko dugu.';
      if(!profile.configured)actions=primary('settings','Sortu nire plana');
      else actions=(n?primary('start:'+n.key,'Jarraitu'):'')+button('today','Ikusi plana');
    }else{
      const primaryTask=match?.key||item[1];
      summary=done&&!match ? 'Eginda · '+title(done.key) : match ? title(primaryTask) : item[0]+' · Gaurko erronka';
      lead=done&&!match ? (n?'Hurrengo urratsa · '+title(n.key):'Ikusi biharko proposamena.') :
        match ? entry(primaryTask)[2] : advice[page]||entry(primaryTask)[2];
      if(done&&!match) actions=button('today','Hurrengo urratsa →','hb-primary');
      else if(['resources','workshop'].includes(page)||match&&['rewrite','forms'].includes(primaryTask))actions=primary('start:'+primaryTask,'Praktikatu');
      else if(match&&(['exams','games'].includes(page)||['talk','note','mini'].includes(primaryTask)||snapshot.resume?.[primaryTask]&&page==='reading'))
        actions=primary('start:'+primaryTask,'Hasi');
      else if(['practice','verbs','grammar','path'].includes(page))actions=button('start:mini','Praktika laburra →');
      else if(page==='writing'||page==='speaking')actions=button('start:'+(page==='writing'?'note':'talk'),'5 minutuko praktika →');
      else if(page==='exams'&&M.exam(profile.prefs))actions=button('start:reading',profile.prefs.goal+' →');
      else actions=button('plan',profile.configured?'Ikusi plana →':'Sortu nire plana →');
    }
    target.innerHTML=`<span class="hb-step-ring" style="--hb-progress:${rate}%">${completed}/${steps.length}</span>
      <div class="hb-description">${cap(profile.configured?'Gaurko plana · '+goal():'Nire plana')}<b>${summary}</b>
      <p>${lead}</p></div><div class="hb-actions">${actions}</div>`;
    if(!writable)target.insertAdjacentHTML('beforeend','<small role="status">Ezin da gorde. Saio honetarako bakarrik.</small>');
  }
  function refresh(write=false) {
    rollover();
    snapshot=context();
    steps=M.session(profile,snapshot,today);
    if(write)persist();
    contextView();
    for(const a of document.querySelectorAll('.site-nav a,.tabbar a,.areas-card,.home .category')){
      if(['/gramatika/','/ariketak/'].includes(a.pathname)){
        a.search=profile.prefs.level==='C1'?'?maila=C1':'';
      }
      if(['/irakurmena/','/ahozkoa/','/idazlanak/'].includes(a.pathname))a.search=M.exam(profile.prefs)?'?org='+profile.prefs.goal:'';
    }
  }
  function complete(key,score){
    if(!profile)return;
    rollover();
    if(key==='reading'&&steps.some(s=>s.key==='read3'))key='read3';
    if(key==='mini'&&!steps.some(s=>s.key==='mini')){
      const substitute=steps.find(s=>!s.done&&['practice','grammar'].includes(s.key));
      if(substitute)key=substitute.key;
    }
    const first=M.record(profile,key,score,today);
    if(!first&&!score)return;
    refresh(true);
    if(first&&!dialog.open&&!$('reader')?.open&&!document.body.classList.contains('focus-mode'))
      announcement('Eginda · '+M.labels[M.skill(key)]);
  }
  function launch(key){
    if(!Object.hasOwn(M.tasks,key))return;
    if(['talk','note'].includes(key)){production(key);return;}
    if(key==='mini'){mini();return;}
    const href=M.href(key,profile,snapshot);
    if(dialog.open)dialog.close();
    if(location.pathname+location.search===href&&!['forms','rewrite'].includes(key)){
      const main=document.querySelector('.hb-context + *,main.layout,main.workspace');
      main?.scrollIntoView({block:'start'});
      return;
    }
    persist();
    location.assign(href);
  }
  // Real-life prompts rotate by local day. Draft and recording never enter the plan.
  const scenes=[
    ['Tabernan','Eskatu zerbait eta galdetu zenbat balio duen.','Egun on! Kafe ebaki bat eta tortilla pintxo bat, mesedez. Zenbat da dena?','Eskatu duzu nahi zenuena? Prezioa galdetu duzu?'],
    ['Autobusean','Galdetu zein geltokitan jaitsi behar duzun eta eskatu abisatzeko.','Barkatu, non jaitsi behar dut azokara joateko? Abisatuko didazu, mesedez?','Esan duzu nora zoazen? Laguntza eskatu duzu?'],
    ['Lagunartean','Egin plan bat larunbaterako eta proposatu alternatiba bat euria egiten badu.','Zatoz larunbatean mendira! Euria egiten badu, zinemara joan gaitezke.','Zehaztu duzu eguna? Baldintza bat erabili duzu?'],
    ['Lanean','Azaldu zergatik iritsiko zaren berandu eta proposatu beste ordu bat.','Berandu iritsiko naiz trena galdu dudalako. Bilera hamarretan has dezakegu?','Arrazoia eman duzu? Beste ordu bat proposatu duzu?'],
    ['Azokan','Galdetu fruta nondik datorren eta eskatu kilo erdi bat.','Nongoak dira sagar hauek? Emaidazu kilo erdi bat, mesedez.','Jatorriaz galdetu duzu? Kantitatea zehaztu duzu?'],
    ['Auzoan','Gomendatu leku bat auzora iritsi berri den norbaiti eta eman arrazoi bat.','Zoaz plazako liburutegira. Leku lasaia da eta irakurketa talde bat dago.','Toki bat aipatu duzu? Zergatik gustatzen zaizun azaldu duzu?'],
    ['Telefonoz','Ez duzu ondo ulertu. Eskatu berriro esateko eta baieztatu hitzordua.','Esango didazu berriro, polikiago? Orduan, bihar seietan elkartuko gara, ezta?','Argibideak eskatu dituzu? Hitzordua baieztatu duzu?']
  ];
  // Original C1 warm-ups. These do not simulate the official format or assign grades.
  const warmups={
    IVAP:[
      ['Herritarren arreta','Proposatu itxaronaldiak laburtzeko neurri bat eta aipatu muga bat.','Aurretiko hitzorduen kopurua handitzea proposatzen dut. Nolanahi ere, hitzordurik gabe datozenentzat ere tarte bat gorde beharko litzateke.','Zehaztu duzu neurria? Kontuan hartu duzu nori egin diezaiokeen kalte?'],
      ['Liburutegia','Azaldu udalari zergatik luzatu behar den liburutegiko ordutegia eta nola probatuko zenukeen aldaketa.','Ikasle askok ezin dute arratsaldez liburutegira joan. Azterketa garaian ordubete geroago ixtea eta erabilera neurtzea proposatzen dugu.','Beharrari erantzuten dio neurriak? Badago emaitza neurtzeko modurik?'],
      ['Udalaren webgunea','Azaldu izapide bat errazteko aldaketa eta eman adibide zehatz bat.','Izapide bakoitzaren hasieran beharrezko agiriak zerrendatuko nituzke. Hartara, eskatzaileek ez lukete inprimakia erdibidean utzi beharko, esaterako, ziurtagiri baten bila joateko.','Arazoa ulertzen da? Adibideak argitzen du proposamena?'],
      ['Auzoko obrak','Jakinarazi auzotarrei kale bat itxiko dela, zergatia eta ordezko bidea aipatuta.','Ur hodia konpontzeko, astelehenean Kale Nagusia itxiko dugu. Plazara joateko, erabili Eliza kalea. Eragozpenak barkatuko dizkiguzuelakoan gaude.','Argi daude eguna, arrazoia eta ibilbide berria?']
    ],
    HABE:[
      ['Etxetik lan egitea','Eman iritzia telelanari buruz, kontrako argudio bati ere erantzunez.','Etxetik lan egiteak joan-etorriak aurrezten ditu. Egia da taldearen kohesioa ahuldu dezakeela, baina astean bitan elkartuz gero, arrisku hori txikiagoa litzateke.','Aipatu duzu beste ikuspegi bat? Zure erantzuna arrazoitu duzu?'],
      ['Auzoko dendak','Azaldu nola eragiten duen sareko erosketak auzoan eta proposatu irtenbide bat.','Sarean erostea erosoa da, baina kaleak hustu egiten dira dendak ixten direnean. Auzoko saltokiek banaketa zerbitzu bateratua eskain lezakete.','Lotu dituzu kausa eta ondorioa? Proposamena zehatza da?'],
      ['Euskara aisialdian','Konbentzitu lagun talde bat euskarazko jarduera bat antolatzeko. Aipatu balizko eragozpen bat.','Zer iruditzen zaizue euskarazko film bat ikustea? Baten batek elkarrizketei jarraitzeko zailtasunak izanez gero, azpitituluak jar ditzakegu.','Egokitu duzu tonua lagunartera? Eman duzu konponbiderik?'],
      ['Mugikorrak ikasgelan','Alderatu debekua eta erabilera mugatua. Ondorioztatu zein den zure aukera.','Debekuak arreta galtzea eragotz dezake. Hala ere, mugikorra hiztegi gisa erabil daitekeenez, nahiago nuke zertarako eta noiz erabili adostea.','Bi aukerak azaldu dituzu? Ondorioak lotura du arrazoiekin?']
    ]
  };
  function promptFor(day){
    const pool=warmups[profile.prefs.goal]||scenes;
    return pool[day%pool.length];
  }
  function production(key){
    const [where,cue,model,check]=promptFor(today);
    const talk=key==='talk';
    const extra={B1:'Hasi bi esaldi laburrekin.',B2:'Lotu ideiak eta erabili lokailu bat.',C1:'Egokitu erregistroa solaskideari eta eskaini beste aukera bat.'}[profile.prefs.level];
    const framing=M.exam(profile.prefs)?'<p class="hb-small">'+profile.prefs.goal+' · Prestatzeko ariketa laburra. Ez da proba ofiziala.'+(talk?'':' Idatzi 12 hitz gutxienez.')+'</p>':'';
    show(where,`${framing}<p>${cue} ${extra}</p>
      ${talk ? `<p>Esan ozen erantzuna. ${Ahotsa.available?'Nahi baduzu, grabatu 45 segundo gehienez. Irten bezain laster ezabatuko da.':''}</p>
      ${Ahotsa.available?button('record','Grabatu','hb-minor','id="hbRecord"'):''}<audio id="hbPlayer" controls hidden></audio><p id="hbMic" role="status"></p>`:
      '<label class="hb-field">Zure mezua<textarea id="hbDraft" placeholder="Idatzi hemen…" rows="4" maxlength="700"></textarea></label><p class="hb-small">Zirriborroa ez da gordeko.</p>'}
      <p id="hbHint" role="status"></p>${primary('compare:'+key,'Alderatu ereduarekin')}
      <div id="hbCompare" hidden><blockquote>${model}</blockquote><p>${check}</p>
      <p class="hb-small">Autoebaluazioa da. Ez da nota automatikorik emango.</p>
      ${primary('self:'+key,'Egin eta berrikusi dut')}</div>`,M.labels[M.skill(key)]+' · '+profile.prefs.level);
  }
  function mini(){
    const level=M.levels.indexOf(profile.prefs.level);
    const pool=Getaria.map(c=>c.levels[level]);
    const urgent=Bidaia.pending(snapshot.story,today).filter(k=>k.endsWith('-1')).map(k=>Number(k.split('-')[0]));
    const order=[...new Set([...urgent,...pool.map((_,n)=>(today+n)%pool.length)])];
    activeRound={questions:order.slice(0,3).map(n=>pool[n]),i:0,right:0};
    renderGap();
  }
  function renderGap(){
    const r=activeRound,q=r.questions[r.i];
    show(q.topic,`<p class="hb-gap">${q.line}</p>${Bidaia.shuffle([0,1,2]).map(i=>button('answer:'+i,q.answers[i],'hb-option')).join('')}
     <details><summary>Pista</summary><p>${q.cue}</p></details><div role="status" id="hbResponse"></div>`,
     'Praktika laburra · '+profile.prefs.level+' · '+(r.i+1)+' / 3');
  }
  function feedback(key){
    show('Saioa eginda',`<p>${title(key)}</p>${how(key)}<div class="hb-actions">${primary('today','Gaurko plana')}${button('close','Itxi')}</div>`);
  }
  function handle(action,targetButton){
    rollover();
    const [cmd,key,val]=action.split(':');
    switch(cmd){
      case 'plan': profile.configured?planView():settings();break;
      case 'today': planView();break;
      case 'settings': settings();break;
      case 'start': launch(key);break;
      case 'swap': options(Number(key));break;
      case 'catalog': options();break;
      case 'choose':
        profile.session.steps[Number(key)]={key:val,why:'choice'};
        refresh(true);planView();break;
      case 'rate':
        profile.confidence[M.skill(key)]={date:today,value:val};
        persist();
        targetButton.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===targetButton)));
        targetButton.parentElement.querySelector('span').textContent=val==='hard'?'Berriro landuko dugu.':'Oso ondo!';
        for(const box of document.querySelectorAll('.hb-tomorrow'))box.outerHTML=tomorrow();
        if(!dialog.open)contextView();
        break;
      case 'record': Ahotsa.record($('hbRecord'),$('hbPlayer'),$('hbMic'));break;
      case 'compare':
        if(key==='note'&&($('hbDraft').value.trim().match(/[\p{L}]+/gu)||[]).length<(M.exam(profile.prefs)?12:3)){
          $('hbHint').textContent='Idatzi gutxienez '+(M.exam(profile.prefs)?'12':'hiru')+' hitz ereduarekin alderatu aurretik.';$('hbDraft').focus();return;
        }
        $('hbHint').textContent='';
        $('hbCompare').hidden=false;
        targetButton.hidden=true;
        $('hbCompare').scrollIntoView({block:'nearest'});break;
      case 'self':complete(key);feedback(key);break;
      case 'answer':{
        const r=activeRound,q=r.questions[r.i];
        if(+key===0)r.right++;
        for(const b of dialog.querySelectorAll('.hb-option')){
          b.disabled=true;
          b.classList.toggle('is-correct',b.dataset.hbAction==='answer:0');
        }
        $('hbResponse').innerHTML=`<h3>${+key===0?'Bikain!':'Begiratu ereduari'}</h3>
          <p>${q.line.replace('___',q.answers[0])}</p><p>${q.tip}</p>${primary('continue',r.i===2?'Amaitu':'Jarraitu')}`;
        $('hbResponse').querySelector('button').focus();break;
      }
      case 'continue':
        if(++activeRound.i<3)renderGap();
        else{
          const correct=activeRound.right;
          complete('mini',{correct,total:3});
          show(correct+' / 3 · Praktika eginda',`<p>${correct===3?'Erabili forma horietako bat zure hurrengo elkarrizketan.':'Irakurri berriro adibideak eta sortu antzeko esaldi bat.'}</p>
            ${activeRound.questions.map(q=>`<p class="hb-gap">${q.line.replace('___',q.answers[0])}</p>`).join('')}
            ${how('mini')}${primary('today','Gaurko plana')}`);
        }
        break;
      case 'close':dialog.close();break;
    }
  }
  dialog.addEventListener('close',()=>{Ahotsa.release();dialog.replaceChildren();activeRound=null;cloud?.flush();});
  function transfer(){
    const node=$('hbTransfer');
    if(!node)return;
    node.hidden=false;
    node.innerHTML=`<h3>Erabili ikasitakoa</h3>
      <label class="hb-field">Idatzi adibide bat zure hitzekin.<textarea rows="3" maxlength="700" id="hbExample"></textarea></label>
      <p class="hb-small">Alderatu goiko ereduarekin. Ariketa honetako testua ez da gordeko edo automatikoki zuzenduko.</p>
      <p role="status" id="hbCheck"></p>${button('example','Idatzi eta alderatu dut','hb-primary')}`;
    node.querySelector('button').onclick=()=>{
      if(($('hbExample').value.match(/[\p{L}]+/gu)||[]).length<3){
        $('hbCheck').textContent='Erabili gutxienez hiru hitz.';return;
      }
      complete('grammar');feedback('grammar');
    };
  }
  function boot(ok=true){
    writable=ok!==false&&cloud?.canSaveStories?.()!==false;
    try{store=cloud?.storage||localStorage;}catch{writable=false;}
    if(!writable)store=null;
    const history=Bidaia.load(store?.getItem(Bidaia.key));
    profile=M.load(store?.getItem(M.key),today,history.level);
    if(!profile.configured && page==='home' && history.level!==profile.prefs.level)profile.prefs.level=history.level;
    refresh();
    document.addEventListener('click',event=>{
      const b=event.target.closest('button[data-hb-action]');
      if(b&&!b.disabled&&b.dataset.hbAction!=='example')handle(b.dataset.hbAction,b);
    });
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden)return;
      if(today!==M.day())refresh();
    });
    window.addEventListener('pageshow',e=>{if(e.persisted&&!dialog.open)bootState();});
    window.addEventListener('storage',e=>{if(e.key===M.key&&!cloud?.user()&&!dialog.open)bootState();});
    checkReturns();
    if(location.hash==='#plana'){
      historyReplace();profile.configured?planView():settings();
    }
  }
  function historyReplace(){window.history.replaceState(null,'',location.pathname+location.search);}
  function bootState(){
    if(!writable)return;
    today=M.day();
    const raw=store.getItem(M.key);
    profile=M.load(raw,today,Bidaia.load(store.getItem(Bidaia.key)).level);
    window.hbStorySummary?.();
    refresh();
  }
  const ready=Promise.resolve(cloud?.ready).then(boot,()=>boot(false));
  // Cross-module integration uses completed work, never page views.
  window.HBStudy={
    ready,transfer,
    finish:(key,score)=>void ready.then(()=>complete(key,score)),
    update:()=>void ready.then(()=>refresh()),
    level:l=>void ready.then(()=>{if(M.levels.includes(l)){profile.prefs.level=l;profile.session=null;refresh(true);}}),
    open:()=>void ready.then(planView),
    reload:()=>void ready.then(()=>{bootState();window.hbSetStoryLevel?.(profile.prefs.level);}),
    streak:()=>profile?M.streak(profile,today):0
  };
})();
