/* Pure study plan. No ranking, estimated ability or automatic grade for free work. */
'use strict';
const HitzPlan = (() => {
  const key = 'sustrai-hitzbira-plana-v1';
  const levels = ['B1','B2','C1'];
  const goals = {
    life: 'Eguneroko elkarrizketak', fluency: 'Zuzentasuna eta jarioa',
    HABE: 'HABE · C1', IVAP: 'IVAP · C1'
  };
  const labels = {
    reading:'Irakurmena', writing:'Idazmena', speaking:'Mintzamena',
    grammar:'Gramatika', vocabulary:'Hiztegia', story:'Istorioak', review:'Berrikuspena'
  };
  const tasks = {
    story:['story','Getariako misterioa','Osatu istorioaren atal bat eta erabili bertako esamolde bat.','/#istorioa',5],
    flash:['vocabulary','Nire hitzak','Gogoratu gordetako hitzak eta erabili bat elkarrizketa batean.','/#hitzak',5],
    review:['review','Gogoratu ikasitakoa','Erantzun zain dituzun galderak. Ondoren, begiratu ereduei.','/#berrikusi',5],
    read3:['reading','Hiru galdera','Erantzun irakurmen-probako hiru galdera berri.','/irakurmena/',5],
    reading:['reading','Irakurri eta erantzun','Aukeratu irakurgai bat eta erantzun hiru galdera berri.','/irakurmena/',10],
    forms:['grammar','Bost adizki','Idatzi bost adizki eta errepikatu huts egin dituzunak.','/baliabideak/?praktika=1',5],
    rewrite:['writing','Hobetu esaldi bat','Berridatzi esaldi bat eta alderatu ereduarekin.','/idazlanak/tailerra/?praktika=LOK',5],
    writing:['writing','Osatu paragrafo bat','Idatzi gutxienez 30 hitz berri. Lotu bi ideia adibide batekin.','/idazlanak/',10],
    speaking:['speaking','Prestatu zure azalpena','Osatu eskemako bi atal eta azaldu ideia nagusia ozen.','/ahozkoa/',10],
    grammar:['grammar','Arau bat, zure esaldian','Irakurri gai bat eta sortu zure adibidea edo osatu praktika gidatua.','/gramatika/',5],
    practice:['grammar','Jarri araua praktikan','Gorde ariketa bateko erantzunak edo osatu gaurko praktika laburra.','/ariketak/',10],
    zinok:['vocabulary','Bilatu sinonimoak','Amaitu ZINOKeko hamar hitzeko partida bat.','/jokoak/zinok/',5],
    teusk:['grammar','Aukeratu forma egokia','Osatu TEUSKeko sorta bat eta aztertu zuzenketak.','/jokoak/teusk/',10],
    mint:['grammar','Eguneko erronka','Erantzun MINTZAKATSeko 20 galderak eta berrikusi hutsak.','/jokoak/mintzakats/',15],
    cross:['vocabulary','Hitzak gurutzatu','Osatu gaurko gurutzegrametako bat, pistak erabiliz.','/jokoak/gurutzegramak/',10],
    talk:['speaking','Esan ozen','Prestatu eguneroko elkarrizketa bat eta probatu zure ahotsa.','#talk',5],
    note:['writing','Idatzi mezu bat','Eman zure erantzuna euskaraz eta alderatu ereduarekin.','#note',5],
    mini:['grammar','Hiru esaldi, hiru pista','Aukeratu forma egokia eta azaldu zergatia zeure hitzekin.','#mini',5]
  };
  const rotations = {
    life:['story','talk','zinok','note','story','talk','mini'],
    fluency:['grammar','practice','story','teusk','zinok','talk','mint','forms','rewrite'],
    HABE:['reading','writing','speaking','grammar','reading','writing','speaking'],
    IVAP:['reading','speaking','writing','practice','reading','speaking','writing']
  };
  const has = (obj,k) => Object.hasOwn(obj,k);
  const number = (v,lo,hi) => Number.isInteger(v) && v>=lo && v<=hi;
  const day = (date = new Date()) => Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;
  const parse = (v,fallback=null) => {try{return JSON.parse(v)??fallback;}catch{return fallback;}};
  const unique = (values,obj) => Array.isArray(values) ? [...new Set(values.filter(k=>typeof k==='string' && has(obj,k)))] : [];
  function preferences(input,defaultLevel='B2') {
    return {
      goal:typeof input?.goal==='string'&&has(goals,input.goal)?input.goal:'life',
      level:levels.includes(input?.level)?input.level:levels.includes(defaultLevel)?defaultLevel:'B2',
      focus:['mix','reading','writing','speaking','grammar','vocabulary'].includes(input?.focus)?input.focus:'mix',
      minutes:[5,15,30].includes(input?.minutes)?input.minutes:15,
      target:[3,5,7].includes(input?.target)?input.target:5
    };
  }
  function load(raw,today=day(),defaultLevel) {
    const source=parse(raw);
    const plan={
      prefs: preferences(source?.prefs,defaultLevel), configured:source?.configured===true,
      since: number(source?.since,0,today) ? source.since : today,
      log:{}, confidence:{}, scores:{}, session:null
    };
    for(let d=today-89;d<=today;d++){
      const values=unique(source?.log?.[d],tasks);
      if(values.length)plan.log[d]=values;
    }
    for(const skill of Object.keys(labels)){
      const answer=source?.confidence?.[skill];
      if(number(answer?.date,today-13,today)&&['hard','fine'].includes(answer?.value))
        plan.confidence[skill]={date:answer.date,value:answer.value};
      const score=source?.scores?.[skill];
      if(number(score?.date,today-13,today)&&number(score?.correct,0,500)&&number(score?.total,1,500)&&score.total>=score.correct)
        plan.scores[skill]={date:score.date,correct:score.correct,total:score.total};
    }
    const s=source?.session;
    if(s?.date===today&&Array.isArray(s.steps)){
      const steps=s.steps.filter(v=>typeof v?.key==='string'&&has(tasks,v.key)&&typeof v.why==='string'&&has(reasons,v.why))
        .slice(0,3).map(v=>({key:v.key,why:v.why}));
      if(steps.length) plan.session={date:today,steps};
    }
    return plan;
  }
  const reasons = {
    saved:'Gorde dituzun hitzak berrerabiliz, hiztegia zure eguneroko hizkerara eramango duzu.',
    due:'Gaur berrikusteko galderak dituzu. Saiatu erantzuten eredua begiratu aurretik.',
    focus:'Zuk aukeratutako lehentasuna da. Gaur trebetasun horri helduko diogu.',
    hard:'Zaila egin zitzaizula adierazi zenuen. Probatu beste behin, laguntzarekin.',
    score:'Azken saioko erantzun batzuek zalantzak sortu zizkizuten. Egin beste saio labur bat.',
    resume:'Hasitako lana duzu. Jarraitu utzitako lekutik.',
    exam:'Azterketa prestatzen ari zara. Txandakatu ulermena eta ekoizpena.',
    life:'Erabili euskara eguneroko egoera batean, eredu batetik abiatuta.',
    fluency:'Landu zehaztasuna eta probatu ikasitakoa esaldi oso batean.',
    variety:'Aldatu trebetasuna ikasitakoa beste egoera batean erabiltzeko.',
    choice:'Zuk aukeratu duzu jarduera hau gaurko saiorako.'
  };
  const skill = key=>tasks[key][0];
  const count = minutes=>minutes===5?1:minutes===15?2:3;
  const exam = prefs=>['IVAP','HABE'].includes(prefs.goal);
  function adapted(key,p,budget) {
    if(p.level==='B1'&&!exam(p)) key=({reading:'story',writing:'note',speaking:'talk',grammar:'mini',practice:'mini',mint:'mini',teusk:'mini',cross:'zinok'})[key]||key;
    if(tasks[key][4]<=budget)return key;
    if(key==='reading' && (exam(p)||p.level==='C1'))return 'read3';
    return ({writing:'note',speaking:'talk',reading:'story',grammar:'mini',vocabulary:'zinok'})[skill(key)]||key;
  }
  function suggested(focus,p,dayIndex) {
    const variants={
      reading:['reading'],writing:['writing','note','rewrite'],speaking:['speaking','talk'],
      grammar:['grammar','practice','mini','teusk','forms'],vocabulary:p.level==='C1'?['zinok','cross']:['zinok'],
      story:['story'],review:['story']
    };
    const pool=variants[focus];
    return pool?.[dayIndex%pool.length];
  }
  function recommendation(plan,context={},today=day()) {
    const p=plan.prefs, steps=[], limit=count(p.minutes), idx=Math.max(0,today-plan.since);
    let left=p.minutes;
    function add(raw,why) {
      if(!raw||steps.length>=limit)return;
      if(raw==='story'&&context.finished&&!context.partial&&why!=='focus'&&why!=='hard'&&why!=='score'){
        raw=context.words?'flash':'note';why=context.words?'saved':'variety';
      }
      const key=adapted(raw,p,left-(limit-steps.length-1)*5);
      if(why==='resume'&&key!==raw&&key!=='read3')why='variety';
      if(steps.some(s=>s.key===key || skill(s.key)===skill(key)))return;
      steps.push({key,why});
      left-=tasks[key][4];
    }
    if(context.due)add('review','due');
    for (const [k,v] of Object.entries(plan.confidence).sort((a,b)=>b[1].date-a[1].date))
      if(v.value==='hard'&&v.date<today&&today-v.date<=3){add(suggested(k,p,idx),'hard');break;}
    const recent = Object.entries(plan.scores).filter(([k,v])=>v.total>=3&&v.correct/v.total<.7&&today-v.date<=3&&v.date<today&&plan.confidence[k]?.value!=='fine')
      .sort((a,b)=>b[1].date-a[1].date);
    if(recent.length)add(suggested(recent[0][0],p,idx),'score');
    if(context.words&&p.focus==='vocabulary'&&idx%2===0)add('flash','saved');
    if(p.focus!=='mix')add(suggested(p.focus,p,idx),'focus');
    const order=rotations[p.goal];
    const inProgress=context.resume||{};
    const first=order[idx%order.length];
    if(inProgress[first])add(first,'resume');
    else if(exam(p))add(['reading','writing','speaking'].find(k=>inProgress[k]),'resume');
    else if(context.partial)add('story','resume');
    for(let j=0;j<order.length;j++)add(order[(idx+j)%order.length],inProgress[order[(idx+j)%order.length]]?'resume':j===0?(exam(p)?'exam':p.goal):'variety');
    for(const fallback of ['story','zinok','talk','mini','note'])add(fallback,'variety');
    return {date:today,steps};
  }
  function done(plan,key,d=day()){return !!plan.log[d]?.includes(key);}
  function session(plan,context={},today=day()){
    if(plan.session?.date!==today)plan.session=recommendation(plan,context,today);
    const steps=plan.session.steps;
    // Do not trap a learner on a stale review after completing the queue elsewhere.
    for(const [key,available] of [['review',context.due],['flash',context.words]]){
      if(available||!steps.some(s=>s.key===key)||done(plan,key,today))continue;
      const replacement=recommendation(plan,context,today).steps.find(s=>!steps.some(old=>old.key===s.key));
      const fallback=['story','talk','mini','note','zinok'].find(k=>steps.every(s=>skill(s.key)!==skill(k)));
      const spare=plan.prefs.minutes-steps.filter(s=>s.key!==key).reduce((n,s)=>n+tasks[s.key][4],0);
      steps[steps.findIndex(s=>s.key===key)]=replacement&&tasks[replacement.key][4]<=spare&&steps.every(s=>skill(s.key)!==skill(replacement.key))?replacement:{key:fallback,why:'variety'};
    }
    return steps.map(s=>({...s,done:done(plan,s.key,today)}));
  }
  function record(plan,key,score,today=day()){
    if(!has(tasks,key))return false;
    const updated=!done(plan,key,today);
    if(updated)(plan.log[today]??=[]).push(key);
    if(number(score?.total,1,500)&&number(score?.correct,0,score.total))
      plan.scores[skill(key)]={date:today,correct:score.correct,total:score.total};
    return updated;
  }
  function week(plan,today=day()){
    const monday=today-((today+3)%7);
    const days=Array.from({length:7},(_,i)=>({date:monday+i,entries:plan.log[monday+i]||[]}));
    return {days,active:days.filter(d=>d.entries.length).length,work:days.flatMap(d=>d.entries)};
  }
  function streak(plan,today=day()){
    let d=today-(plan.log[today]?0:1),n=0;
    while(plan.log[d--]?.length)n++;
    return n;
  }
  function href(key,plan,context={}) {
    if(key==='read3')key='reading';
    const p=plan.prefs;
    const url=context.resume?.[key];
    if(url&&key==='reading')return url;
    if(['reading','writing','speaking'].includes(key)&&exam(p))return (url||tasks[key][3])+(url?'&':'?')+'org='+p.goal;
    if(url)return url;
    if(key==='grammar')return p.level==='B2'?'/gramatika/ibilbidea/':'/gramatika/?maila='+ (p.level==='C1'?'C1':'B2');
    if(key==='practice')return '/ariketak/?maila='+(p.level==='C1'?'C1':'B2');
    return tasks[key][3];
  }
  return {key,levels,goals,labels,tasks,reasons,skill,parse,day,load,preferences,exam,recommendation,done,session,record,week,streak,href};
})();
if(typeof module!=='undefined')module.exports=HitzPlan;
