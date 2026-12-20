/* node --test tests/*.test.cjs */
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const M=require('../ikasi/model.js');
const B=require('../istorioak/core.js');
const G=require('../istorioak/ikastaroa.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const d=M.day(new Date(2026,11,14,0,1));
const plan=(settings={})=>M.load(JSON.stringify({configured:true,prefs:settings}),d);

test('Plan variants fit the time budget, vary skills and use the selected goal',()=>{
  let checked=0;
  for(const goal of Object.keys(M.goals))
  for(const focus of ['mix','vocabulary','writing','speaking','grammar','reading'])
  for(const level of M.levels)
  for(const minutes of [5,15,30])
  for(const ctx of [{},{due:4,words:3},{partial:true,resume:{writing:'draft',reading:'exam'}},{finished:true,words:3}]){
    const p=plan({goal,focus,level,minutes});
    for(let n=0;n<7;n++){
      const {steps}=M.recommendation(p,ctx,d+n);
      assert.equal(steps.length,({5:1,15:2,30:3})[minutes],JSON.stringify({steps,p,ctx}));
      assert.equal(new Set(steps.map(s=>M.skill(s.key))).size,steps.length);
      assert.ok(steps.reduce((t,s)=>t+M.tasks[s.key][4],0)<=minutes);
      assert.ok(steps.every(s=>M.reasons[s.why]&&M.labels[M.skill(s.key)]));
      if(ctx.due)assert.equal(steps[0].key,'review');
      checked++;
    }
  }
  assert.equal(checked,6048);
  assert.equal(M.recommendation(plan({goal:'HABE',minutes:5}),{},d).steps[0].key,'read3');
  assert.equal(M.recommendation(plan({goal:'fluency',level:'B1'}),{},d).steps[0].key,'mini');
  assert.equal(M.recommendation(plan({focus:'vocabulary'}),{words:3},d).steps[0].key,'flash');
});

test('Local calendar, weekly goal, Monday rollover and one event per task type per day',()=>{
  const p=plan({target:3});
  assert.equal(M.day(new Date(2026,11,14,23,59)),d);
  assert.equal(M.week(p,d).days[0].date,d);
  assert.equal(M.record(p,'story',null,d-1),true);
  assert.equal(M.record(p,'story',null,d-1),false);
  assert.equal(M.week(p,d).active,0);
  for(const day of [d,d+1,d+2])for(const k of ['reading','talk'])M.record(p,k,null,day);
  assert.equal(M.week(p,d+2).active,3);
  assert.equal(M.week(p,d+2).work.length,6);
  assert.equal(M.streak(p,d+3),4);
  assert.equal(M.streak(p,d+4),0);
});

test('Short-term reinforcement uses only material results and self-assessment',()=>{
  const p=plan();
  M.record(p,'zinok',{correct:6,total:10},d);
  assert.deepEqual(M.recommendation(p,{},d+1).steps[0],{key:'zinok',why:'score'});
  p.confidence.writing={date:d,value:'hard'};
  assert.equal(M.recommendation(p,{},d+1).steps[0].why,'hard');
  assert.equal(M.recommendation(p,{due:1},d+1).steps[0].why,'due');
  p.confidence.writing.value='fine';p.confidence.vocabulary={date:d,value:'fine'};
  assert.ok(M.recommendation(p,{},d+1).steps.every(s=>!['hard','score'].includes(s.why)));
  M.record(p,'reading',{correct:0,total:2},d);
  assert.ok(M.recommendation(p,{},d+1).steps.every(s=>s.why!=='score'));
  assert.ok(M.recommendation(p,{},d+4).steps.every(s=>s.why!=='score'));
});

test('Resume matching exam and mode, keep daily selection, release stale review',()=>{
  const p=plan({goal:'IVAP',level:'C1'});
  const resume={reading:'/ivap/?exam=2022&mode=simulation',writing:'/idazlanak/?ataza=ivap-1&mode=training'};
  assert.equal(M.href('reading',p,{resume}),resume.reading);
  assert.equal(M.href('read3',p,{resume}),resume.reading);
  assert.equal(M.href('writing',p,{resume}),resume.writing+'&org=IVAP');
  assert.equal(M.href('speaking',p),'/ahozkoa/?org=IVAP');
  assert.equal(M.href('grammar',p),'/gramatika/?maila=C1');
  assert.equal(M.session(p,{resume},d)[0].why,'resume');
  p.session.steps[0]={key:'review',why:'choice'};
  assert.equal(M.session(p,{due:2},d)[0].key,'review');
  assert.notEqual(M.session(p,{due:0},d)[0].key,'review');
  const same=M.load(JSON.stringify(p),d);
  assert.deepEqual(same.session,p.session);
  assert.equal(M.load(JSON.stringify(p),d+1).session,null);
});
test('Untrusted or stale local data cannot invent tasks or profile labels',()=>{
  const p=M.load(JSON.stringify({
    prefs:{goal:['HABE'],minutes:-1,level:'<i>',target:6,focus:'constructor'},
    log:{[d]:['story','story','prototype','__proto__'],[d-90]:['talk']},
    scores:{reading:{correct:5,total:3,date:d}},
    confidence:{story:{date:d-14,value:'hard'}},
    session:{date:d,steps:[{key:'story',why:['choice']},{key:'__proto__',why:'choice'}]}
  }),d,'B1');
  assert.deepEqual(p.prefs,M.preferences({},'B1'));
  assert.deepEqual(p.log,{[d]:['story']});
  assert.deepEqual(p.scores,{});
  assert.deepEqual(p.confidence,{});
  assert.equal(p.session,null);
  assert.equal(M.load('broken',d).configured,false);
});
const routes=['','azterketak','irakurmena','ivap','habe','idazlanak','ahozkoa','gramatika','gramatika/ibilbidea','ariketak','aditzak','jokoak','jokoak/teusk','jokoak/zinok','jokoak/mintzakats','jokoak/gurutzegramak','mi-espacio','admin','admin/gurutzegramak','idazlanak/tailerra','baliabideak'];
test('Shared navigation, brand, plan, landscape, active page and offline assets across all 21 pages',()=>{
  const pages=routes.map(folder=>read(path.join(folder,'index.html')));
  function extract(html,cls){
    return html.match(new RegExp('<nav class="'+cls+'".*?</nav>','s'))?.[0].replaceAll(' aria-current="page"','');
  }
  const header=extract(pages[0],'site-nav'),tabs=extract(pages[0],'tabbar');
  pages.forEach((s,i)=>{
    const info=routes[i]||'home';
    assert.equal(extract(s,'site-nav'),header,info);
    if(!['habe','ivap'].includes(info))assert.equal(extract(s,'tabbar'),tabs,info);
    else assert.match(s,/class="site-back"/);
    for(const pattern of ['class="hb-trigger"','class="site-brand"','/ikasi/plan.js','/ikasi/model.js','/ikasi/hitzbira.css','/account-kit.js','/istorioak/ikastaroa.js','/auth.js'])
      assert.equal(s.split(pattern).length,2,info+' '+pattern);
    assert.ok(s.indexOf('/auth.js')<s.indexOf('/ikasi/plan.js'));
    assert.match(s,/<body data-hb="\w+" data-scene="\w+"/);
    const ids=[...s.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(ids.length,new Set(ids).size,info);
  });
  const sw=read('sw.js');
  for(const file of ['model.js','plan.js','hitzbira.css','paisaiak.webp'])assert.ok(sw.includes('/ikasi/'+file));
});
test('Plan completion comes from engagement, including both exam engines and all games',()=>{
  for(const [file,action] of Object.entries({
    'app.js':'reading','habe/app.js':'reading','idazlanak/app.js':'writing','ahozkoa/app.js':'speaking',
    'gramatika/ibilbidea/app.js':'grammar','aditzak/app.js':'practice','home.js':'story',
    'jokoak/teusk/app.js':'teusk','jokoak/zinok/app.js':'zinok','jokoak/mintzakats/app.js':'mint','jokoak/gurutzegramak/crossword.js':'cross'
  }))assert.ok(read(file).includes("HBStudy?.finish('"+action+"'"),file);
});


// Exercise the controller against a small in-memory document. No external services.
async function interfaceFor(page='home',saved={},writable=true){
  const ids={},events={},data=new Map(Object.entries(saved)),urls=[];
  let dialog;
  class Item{
    constructor(){
      this.dataset={}; this.classList={contains:()=>false,toggle(){}};
      this.style={setProperty:(name,value)=>this[name]=value};
      this.listeners={};this.hidden=false;this.value='';
    }
    get innerHTML(){return this.markup||''}
    set innerHTML(html){
      this.markup=html;
      for(const [,id] of html.matchAll(/ id="([^"]+)"/g))ids[id]=new Item();
    }
    setAttribute(k,v){this[k]=v}
    insertAdjacentHTML(where,value){this.markup+=value}
    closest(){return this}
    addEventListener(k,fn){this.listeners[k]=fn}
    querySelector(){return new Item()}
    querySelectorAll(){return []}
    replaceChildren(){this.markup=''}
    append(){}
    focus(){}
    scrollIntoView(){}
    showModal(){this.open=true}
    close(){this.open=false;this.listeners.close?.()}
  }
  const header=new Item();
  const body=new Item();body.dataset.hb=page;
  if(page==='space')ids.hbDashboard=new Item();
  else if(!['admin','habe','ivap','studio'].includes(page))ids.hbContext=new Item();
  const document={
    body,getElementById:k=>ids[k],querySelector:()=>header,querySelectorAll:()=>[],
    createElement:k=>k==='dialog'?(dialog=new Item()):new Item(),
    addEventListener:(k,fn)=>{events[k]=fn}
  };
  const window={addEventListener(){},SustraiCloud:{
    ready:Promise.resolve(),canSaveStories:()=>writable,flush(){},user:()=>null,
    studyKeys:()=>[...data.keys()],
    storage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
  }};
  const run=vm.createContext({window,document,location:{hash:'',pathname:'/',search:'',assign:v=>urls.push(v)},
    Bidaia:B,Getaria:G,HitzPlan:M,Ahotsa:{available:false,release(){}},clearTimeout(){},setTimeout(){},
    FormData:class{constructor(v){return Object.entries(v)}}});
  for(const name of ['account-kit.js','ikasi/plan.js'])vm.runInContext(read(name),run,{filename:name});
  await window.HBStudy.ready;
  function click(action){
    const target=new Item();target.dataset.hbAction=action;
    events.click({target});
  }
  function setup(prefs){
    click('settings');
    ids.hbSettings.onsubmit({target:prefs,preventDefault(){}});
  }
  return {dialog,header,ids,click,setup,urls,data,api:window.HBStudy,profile:()=>M.load(data.get(M.key))};
}
test('Controller boots without recording page views on every route',async()=>{
  for(const folder of routes){
    const page=read(path.join(folder,'index.html')).match(/data-hb="([^"]+)"/)[1];
    const ui=await interfaceFor(page);
    assert.equal(ui.data.size,0,page);
    assert.equal(ui.header['--hb-progress'],'0%');
    ui.click('plan');
    assert.match(ui.dialog.innerHTML,/hbSettings/);
    ui.click('close');
    assert.equal(ui.dialog.open,false);
    if(ui.ids.hbContext)assert.match(ui.ids.hbContext.innerHTML,/hb-step-ring/);
    if(page==='space')assert.match(ui.ids.hbDashboard.innerHTML,/hb-week/);
  }
});
test('Settings, swap and resume with the real storage key parser',async()=>{
  const ui=await interfaceFor('home',{
    'sustrai-habe-aa-answers-0':'{"1":"B"}','sustrai-ivap-sim-answers-v1-2020-03-02-0':'{"2":"A"}',
    'sustrai-answers-v3-2019-10-26-0':'{"3":"A"}','sustrai-timer-v2-2019-10-26':'{"done":true}'
  });
  ui.setup({goal:'IVAP',minutes:'15',level:'C1',target:'3',focus:'mix'});
  const p=ui.profile();
  assert.equal(p.prefs.level,'C1');assert.equal(p.prefs.target,3);
  assert.equal(JSON.parse(ui.data.get(B.key)).level,'C1');
  assert.equal(p.session.steps[0].why,'resume');
  ui.click('swap:1');
  assert.match(ui.dialog.innerHTML,/choose:1:mini/);
  ui.click('choose:1:mini');
  assert.equal(ui.profile().session.steps[1].key,'mini');
  assert.deepEqual(ui.profile().session.steps[0],p.session.steps[0]);
  ui.click('start:reading');
  assert.equal(ui.urls[0],'/ivap/?exam=2020-03-02&mode=simulation');
});
test('Writing, speaking, brief practice and reflection never copy private work into the plan',async()=>{
  const ui=await interfaceFor('writing');
  ui.setup({goal:'life',minutes:5,level:'B1',focus:'writing'});
  assert.equal(ui.profile().session.steps[0].key,'note');
  ui.click('start:note');
  ui.ids.hbDraft.value='Kaixo';
  ui.click('compare:note');
  assert.match(ui.ids.hbHint.textContent,/hiru hitz/);
  ui.ids.hbDraft.value='Arratsaldean etorriko zara nirekin?';
  ui.click('compare:note');
  assert.equal(ui.ids.hbCompare.hidden,false);
  ui.click('self:note');
  assert.equal(ui.header['--hb-progress'],'100%');
  ui.click('today');ui.click('catalog');ui.click('start:talk');ui.click('compare:talk');ui.click('self:talk');
  ui.click('today');ui.click('catalog');ui.click('start:mini');
  for(const a of [1,0,0]){
    ui.click('answer:'+a);assert.match(ui.ids.hbResponse.innerHTML,/continue/);ui.click('continue');
  }
  const p=ui.profile();
  assert.equal(p.scores.grammar.correct,2);
  assert.deepEqual(p.log[M.day()],['note','talk','mini']);
  assert.doesNotMatch(ui.data.get(M.key),/Arratsaldean|Kaixo/);
});
test('Refuse to overwrite unavailable account state. Recover an unfinished draft only for the right goal',async()=>{
  const saved={'sustrai-writer-c1:habe-azoka:training':'Aurreko lana','sustrai-oral-c1:ivap-1:simulation':'{"notes":{"opening":"A"}}'};
  const ui=await interfaceFor('home',saved,false);
  ui.setup({goal:'HABE',minutes:15,level:'C1'});
  assert.equal(ui.data.size,2);
  assert.match(ui.dialog.innerHTML,/ezin da gorde/);
  const loaded=await interfaceFor('space',saved);
  loaded.setup({goal:'HABE',minutes:15,level:'C1'});
  assert.equal(loaded.profile().session.steps[0].key,'writing');
  loaded.click('start:writing');
  assert.equal(loaded.urls[0],'/idazlanak/?ataza=habe-azoka&mode=training&org=HABE');
  loaded.setup({goal:'IVAP',minutes:15,level:'C1'});
  assert.equal(loaded.profile().session.steps[0].key,'speaking');
  loaded.click('start:speaking');
  assert.equal(loaded.urls[1],'/ahozkoa/?ataza=ivap-1&mode=simulation&org=IVAP');
});


test('Short exam tasks match the selected institution, have a clear minimum and distinguish practice from official material',async()=>{
  for(const [goal,titles] of [
    ['IVAP',/Herritarren arreta|Liburutegia|Udalaren webgunea|Auzoko obrak/],
    ['HABE',/Etxetik lan egitea|Auzoko dendak|Euskara aisialdian|Mugikorrak ikasgelan/]
  ]){
    const ui=await interfaceFor('home');
    ui.setup({goal,minutes:5,focus:'writing',level:'C1'});
    assert.equal(ui.profile().session.steps[0].key,'note');
    assert.match(ui.dialog.innerHTML,titles);
    ui.click('start:note');
    assert.match(ui.dialog.innerHTML,/Ez da proba ofiziala/);
    ui.ids.hbDraft.value='Egun on, lagunok.';
    ui.click('compare:note');
    assert.match(ui.ids.hbHint.textContent,/12 hitz/);
    ui.ids.hbDraft.value='Gure kalea itxiko dugu astelehenean eta asteazkenean berriro zabalduko dugu lanak amaitu ondoren.';
    ui.click('compare:note');
    assert.equal(ui.ids.hbCompare.hidden,false);
    ui.click('self:note');
    assert.equal(ui.header['--hb-progress'],'100%');
    assert.doesNotMatch(ui.data.get(M.key),/kalea/);
  }
});
test('Both reading workshops reward three distinct new answers, never a repeated answer',()=>{
  for(const file of ['app.js','habe/app.js']){
    const source=read(file);
    const start=source.indexOf('const hbAnswers=new Map();');
    const end=source.indexOf('}',source.indexOf(' renderQuestion();',start));
    assert.ok(start>0&&end>start);
    const answers={},events=[];
    const c=vm.createContext({
      window:{HBStudy:{finish:k=>events.push(k)}},part:0,current:1,
      exam:()=>({id:'2026'}),answersOf:()=>answers,answers:()=>answers,requestedMode:()=>'practice',
      storageKey(){},answerKey(){},write(){},save(){},renderQuestion(){},renderPassage(){},tabs(){},
      progressBar(){},renderTabs(){},renderProgress(){}
    });
    vm.runInContext(source.slice(start,end+1),c);
    function choose(n,answer){c.current=n;if(c.choose)c.choose(answer);else c.commitChoice(n,answer);}
    choose(1,'A');choose(1,'B');choose(2,'A');
    assert.equal(events.length,0);
    choose(3,'A');choose(4,'A');
    assert.deepEqual(events,['reading']);
  }
});

