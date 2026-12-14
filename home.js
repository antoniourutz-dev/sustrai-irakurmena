/* Home, story reader and scheduled practice. Only course literals and model-validated
   numbers enter templates. Profile text and open practice never enter HTML. */
'use strict';
(async () => {
  const $ = id => document.getElementById(id);
  const cloud = window.SustraiCloud;
  const dialog = $('reader');
  const words = Getaria.flatMap(ch => ch.words);
  const daily = Bidaia.day() % words.length;
  const icon = i => `<svg aria-hidden="true" class="i i-${i}"><use href="#ic-${i}"/></svg>`;
  const button = (action, label, cls='quick', more='') =>
    `<button type="button" class="${cls}" data-go="${action}" ${more}>${label}</button>`;
  const cta = (action, label, more) => button(action,label+' '+icon('arrow'),'ink',more);
  const listen = id => button('listen', icon('sound')+' Entzun','quick',`data-listen="${id}" aria-pressed="false" hidden`);
  const help = (content, label='Ayuda en castellano', lang='es') =>
    `<details lang="${lang}"><summary>${label}</summary><p>${content}</p></details>`;
  const foot = (right, left='') => `<div class="reader-foot">${left}${right}</div>`;
  const meter = (n,total) => `<progress value="${n}" max="${total}" aria-label="Aurrerapena"></progress>`;
  const after = '<div id="feedback" role="status" tabindex="-1"></div>';
  const main = document.querySelector('.home');
  let quiz, state, persistent = true;
  let draft = '';
  let store;
  const route = () => Bidaia.route(state);
  const level = () => Bidaia.levels.indexOf(state.level);
  const due = () => Bidaia.pending(route());
  const partial = r => r.step || r.solved || r.misses.length;
  function challenge(id) {
    const [title,task,example,spanish] = Kalean[id];
    const used = route().used.includes(id);
    return `<div class="eyebrow">${icon('pin')} Euskara kalera · ${id+1}. atala</div>
      <h3>${title}</h3><p>${task}</p>
      <blockquote>«${example}»</blockquote>${help(spanish)}
      ${button('used:'+id,icon('check')+(used?'Egin dut!':'Eginda markatu'),'quick',`aria-pressed="${used}"`)}`;
  }
  function refresh() {
    const r = route();
    const ch = Getaria[r.i];
    const count = due().length;
    $('days').textContent = (window.HBStudy?.streak() ?? Bidaia.streak(state)) + ' egun';
    $('level').textContent = state.level;
    $('level').parentElement.setAttribute('aria-label', state.level + ' · Nire ikasketa-plana');
    $('wordCount').hidden = !state.words.length;
    $('wordCount').textContent = state.words.length;
    $('chapterTitle').textContent = ch.title;
    $('chapter').textContent = (r.i+1) + ' / 6';
    $('premise').textContent = ch.hook;
    $('topic').textContent = ch.objective;
    $('startText').textContent = partial(r) ? 'Jarraitu' : r.done.includes(r.i) ? 'Berriro hasi' : r.i ? 'Hasi atala' : 'Hasi istorioa';
    $('completed').textContent = `${state.level} · ${r.done.length} / 6 atal osatuta`;
    $('journey').value = r.done.length;
    const task = r.done.findLast(i=>!r.used.includes(i));
    $('outside').hidden = task==null;
    $('outside').innerHTML = task==null ? '' : challenge(task);
    $('due').hidden = !count;
    $('dueText').textContent = count + ' galdera dituzu berrikusteko';
    [$('word').textContent,$('translation').textContent,$('example').textContent] = words[daily];
    const saved = state.words.includes(daily);
    const saveButton = main.querySelector('[data-go="saveDaily"]');
    saveButton.setAttribute('aria-pressed',String(saved));
    saveButton.querySelector('span').textContent = saved ? 'Gordeta' : 'Gorde';
    for (const a of main.querySelectorAll('a.category')) {
      if (/^\/(gramatika|ariketak)\/$/.test(a.pathname)) a.search = level() ? '?maila='+state.level : '';
    }
    $('storageAlert').hidden = persistent;
  }
  function save() {
    if (persistent) {
      try {
        const data = JSON.stringify(state);
        store.setItem(Bidaia.key,data);
        persistent = store.getItem(Bidaia.key) === data;
      } catch { persistent = false; }
    }
    refresh();
  }
  function screen(tag,title,html,progress='') {
    Ahotsa.release();
    dialog.innerHTML = `<div class="reader-bar"><div class="eyebrow">${icon('book')} ${tag}</div>${button('close',icon('cross'),'','aria-label="Itxi"')}</div>
      <div class="reader-body">${progress}<h2 id="readerTitle" tabindex="-1">${title}</h2>${html}</div>`;
    dialog.setAttribute('aria-labelledby','readerTitle');
    if (!dialog.open) dialog.showModal();
    Ahotsa.update();
    dialog.scrollTop = 0;
    $('readerTitle').focus({preventScroll:true});
  }
  function showResult(ok, text, next='', heading='') {
    const el = $('feedback');
    el.className = 'result' + (ok ? '' : ' again');
    el.innerHTML = `<strong>${heading || (ok ? 'Bikain!' : 'Ia lortu duzu!')}</strong><p>${text}</p>${next}`;
    el.scrollIntoView({block:'nearest'});
    if (ok) el.querySelector('button')?.focus({preventScroll:true});
  }
  function wordRow(id) {
    const [term, es, example] = words[id];
    const saved = state.words.includes(id);
    return `<div class="listrow"><div><b>${term}</b> · <span lang="es">${es}</span><small>${example}</small></div>
      ${button('save:'+id,icon('save'),'quick',`aria-label="Gorde · ${term}" aria-pressed="${saved}"`)}</div>`;
  }
  function toggle(id) {
    const a = state.words;
    if (a.includes(id)) a.splice(a.indexOf(id),1);
    else a.unshift(id);
    save();
  }
  function chapters() {
    const r = route();
    screen(state.level + ' · 6 atal', 'Getariako misterioa',
      `<p>Aurkitu gutunaren hartzailea. Atal bakoitzean, irakurri, aukeratu bidea eta probatu zure ahotsa.</p>
       ${partial(r) ? '<p class="note">Beste atal bat aukeratuz gero, oraingo ataleko urratsak berriro egin beharko dituzu. Amaitutako atalak eta berrikuspenak gordeko dira.</p>' : ''}
       ${Getaria.map((ch,i) => button('open:'+i,
        `<span class="badge">0${i+1}</span><div>${ch.title}<small>${ch.objective} · ${ch.levels[level()].topic}</small></div>${r.done.includes(i) ? icon('check')+'<span class="sr-only">Osatuta</span>' : icon('arrow')}`,
        'listrow', `aria-pressed="${i===r.i}"`)).join('')}${foot(button('level','Maila aldatu'),button('activity','Nire aurrerapena'))}`);
  }
  function chooseLevel() {
    const hints = ['Gaztelaniazko laguntza · Lekua eta denbora','Eguneroko elkarrizketak · Deklinabidea eta aditzak','Loturak eta ñabardurak · Esaldi konplexuak'];
    screen('Istorioak','Aukeratu zure maila',
      `<p>Istorio bera irakurriko duzu. Gramatika-erronka eta laguntza mailaren arabera aldatuko dira. Maila bakoitzak bere aurrerapena du.</p>
       ${Bidaia.levels.map((l,i) => button('pick:'+i,`<span class="badge">${l}</span><div>${hints[i]}<small>${state.routes[i].done.length} / 6 atal</small></div>${l===state.level?icon('check'):''}`,'listrow',`aria-pressed="${l===state.level}"`)).join('')}
       <p class="note">Mailak orientagarriak dira. Ez da maila-proba ofiziala.</p>`);
  }
  function activity() {
    const r = route();
    const next = Math.min(...Object.values(r.cards).map(x=>x.due)) - Bidaia.day();
    const n = due().length;
    const practice = r.done.length ?
      `<h3>Euskara kalera · ${r.used.filter(i=>r.done.includes(i)).length} / ${r.done.length}</h3>
       ${r.done.map(id=>`<details><summary>${r.used.includes(id)?'✓ ':''}${Kalean[id][0]}</summary><div class="outside">${challenge(id)}</div></details>`).join('')}` : '';
    screen(state.level+' · Istorioak','Nire aurrerapena',
      `<div class="summary"><div><b class="stat">${r.done.length}/6</b>Atalak</div><div><b class="stat">${Bidaia.streak(state)}</b>Egun segidan</div><div><b class="stat">${state.words.length}</b>Hitz gordeta</div></div>
       ${meter(r.done.length,6)}
       <h3>${n ? 'Gaurko berrikuspena' : 'Hurrengo urratsa'}</h3>
       <p>${n ? n+' galdera prest dituzu. Hasi zailenak egin zaizkizunekin.' : Number.isFinite(next) ? 'Hurrengo berrikuspena '+(next===1?'bihar.':next+' egun barru.') : 'Egin lehen atala. Zalantzak gaur berrikusiko dituzu, eta asmatutakoa bihar.'}</p>
       <p class="note">Lehen saioan asmatuz gero, tartea luzatuko da. Berrikuspenen arteko tarteak 1, 3, 7, 14 eta 30 egunekoak dira. Istorioetan eta berrikuspenetan egindako lana zenbatzen da hemen.</p>
       ${practice}${foot(n?cta('review','Berrikusi'):cta('story',r.done.length===6?'Berriro irakurri':'Jarraitu'),button('chapters','Atal guztiak'))}`);
  }
  function notebook() {
    screen('Hiztegia','Nire hitzak', state.words.length ?
      `<p>Gogoratu esanahia adibideari begiratu aurretik.</p>${cta('flash','Hitzak landu')}${state.words.map(wordRow).join('')}` :
      `<p>Gorde zure lehen hitza. Istorioetako hiztegian ere aurkituko duzu ikur hau ${icon('save')}.</p>${wordRow(daily)}${foot(cta('story','Irakurri istorioa'))}`);
  }
  function options(values) {
    return Bidaia.shuffle(values.map((_,i)=>i)).map((id,position)=>
      button('answer:'+id, `<span class="badge">${'ABC'[position]}</span>${values[id]}`, 'choice')).join('');
  }
  function showStory() {
    const r = route();
    const ch = Getaria[r.i];
    const g = ch.levels[level()];
    const label = `${state.level} · ${r.i+1}. atala · ${r.step+1} / 5`;
    const render = (title,html) => screen(label,title,html,meter(r.step+1,5));
    const spanish = help(ch.es).replace('<details ',level()===0?'<details open ':'<details ');
    const lexicon = `<details><summary>Hiztegia · 3 hitz</summary>${ch.words.map((_,i)=>wordRow(3*r.i+i)).join('')}</details>`;
    quiz = {type:'story', tried:false};
    if (r.step === 0) {
      quiz.why = ch.why;
      render(ch.title,`<div class="story-art frame-${r.i}" aria-hidden="true"></div><p id="passage" class="story">${ch.story}</p>
        ${listen('passage')}${spanish}${lexicon}<h3>${ch.question}</h3>
        <div id="options">${options(ch.answers)}</div>${after}`);
    } else if (r.step === 1) {
      render('Zer esango duzu?',`<p>Bi aukerak dira egokiak. Zure esku dago nola jarraitu.</p>
        ${help(ch.story,'Berriro irakurri','eu')}
        ${ch.paths.map(([eu,es],i) => button('branch:'+i,`<div>${eu}${level()===0?`<small lang="es">${es}</small>`:''}</div>${icon('arrow')}`,'listrow')).join('')}
        ${level()?help(ch.paths.map(path=>path[1]).join('<br>')):''}`);
    } else if (r.step === 2) {
      const path = ch.paths[r.branch];
      quiz.why = g.line.replace('___',g.answers[0]) + ' ' + g.tip;
      quiz.cue = g.cue;
      render(g.topic,`<p class="note">Zuk · ${path[0]}</p><p class="story" id="passage">${path[2]}</p>${listen('passage')}
        <h3>Osatu esaldia</h3><p class="answer">${g.line}</p>${help(g.translation)}
        <div id="options">${options(g.answers)}</div>${after}`);
    } else if (r.step === 3) {
      quiz.order = Bidaia.shuffle(ch.order.map((_,i)=>i));
      if (quiz.order.every((v,i)=>v===i)) quiz.order.reverse();
      render('Berreraiki esaldia',`<p>Gogoan hartu eredua eta jarri zatiak ordena berean. Sakatu zati bat kentzeko.</p>
        <details id="model" open><summary>Esaldi eredugarria</summary><p class="story" id="sample">${ch.model}</p>${listen('sample')}</details>
        <div id="slot" class="slot" aria-label="Zure esaldia" aria-live="polite"></div><div class="tiles" id="tiles"></div>
        ${foot(cta('check','Egiaztatu','id="check" disabled'),button('reset','Garbitu'))}${after}`);
      drawTiles();
    } else {
      render('Orain, zure hitzekin',`<p>${ch.voice}</p>
        <p class="story" id="sample">${r.i===5 ? ch.paths[r.branch][0] : ch.model}</p>
        <div class="actions">${listen('sample')}${Ahotsa.available ? button('record',icon('mic')+' Grabatu','quick','id="record"'):''}</div>
        <audio id="audio" aria-label="Zure grabazioa" controls hidden></audio><p id="status" role="status"></p>
        <p class="note">Ozen esan edo idatzi. ${Ahotsa.available?'Grabazioa gailu honetan bakarrik entzun daiteke eta urratsa uztean ezabatuko da. ':''}Ez dago zuzenketa automatikorik.</p>
        <label for="draft"><b>Zure erantzuna</b> · aukerakoa</label>
        <textarea id="draft" maxlength="700" placeholder="Idatzi hemen…"></textarea>
        <p class="note">Zirriborroa ez da gordeko. Ulertzen da esan nahi duzuna? Erabili al duzu hitz berriren bat?</p>
        ${foot(cta('finish','Amaitu atala'))}`);
      $('draft').value = draft;
      $('draft').oninput = e => { draft = e.target.value; };
    }
    if (r.solved) correctStory();
  }
  function drawTiles() {
    const r = route();
    const pieces = Getaria[r.i].order;
    $('slot').innerHTML = r.tiles.map(i=>button('remove:'+i,pieces[i],'tile')).join('') || '<span class="note">Aukeratu lehen zatia…</span>';
    $('tiles').innerHTML = quiz.order.map(i=>button('add:'+i,pieces[i],'tile',r.tiles.includes(i)?'disabled':'')).join('');
    $('check').disabled = r.tiles.length !== pieces.length;
    $('model').open = !r.tiles.length;
  }
  function correctStory() {
    const r = route();
    if (r.step === 3) {
      dialog.querySelectorAll('.tile,#check,[data-go="reset"]').forEach(b=>b.disabled=true);
      quiz.why = Getaria[r.i].model + ' Ereduaren ordena berreskuratu duzu.';
    } else {
      $('options').querySelectorAll('button').forEach(b=>{
        b.disabled = true;
        b.classList.toggle('good',b.dataset.go==='answer:0');
      });
    }
    showResult(true,quiz.why,foot(cta('next','Jarraitu')));
  }
  function answerStory(ok, target) {
    const r = route();
    if (r.solved) return;
    Bidaia.answer(state,ok);
    save();
    if (ok) { correctStory(); return; }
    if (r.step === 3) {
      const first = r.tiles.findIndex((v,i)=>v!==i);
      showResult(false,`Ereduan, ${first+1}. zatia «${Getaria[r.i].order[first]}» da. Beste ordena batzuk ere zuzenak izan daitezke. Saiatu ereduari jarraitzen.`);
    } else {
      target.disabled = true;
      showResult(false,quiz.tried ? quiz.why : quiz.cue || quiz.why,'','Saiatu berriro');
      dialog.querySelector('.choice:not(:disabled)')?.focus({preventScroll:true});
    }
    quiz.tried = true;
  }
  function finish() {
    const r = route();
    const ch = Getaria[r.i];
    const id = r.i;
    const misses = r.misses.length;
    const verse = id===5 ? draft.trim() : '';
    draft = '';
    Bidaia.complete(state);
    save();
    window.HBStudy?.finish('story',{correct:3-misses,total:3});
    screen(state.level+' · '+(id+1)+'. atala',r.done.length===6?'Misterioa argitu duzu!':'Atala osatu duzu!',
      `<p class="story" id="passage">${ch.ending}</p>${listen('passage')}
       <blockquote id="yourVerse" hidden></blockquote>
       <div class="outside">${challenge(id)}</div>
       <p>${3-misses} / 3 lehen saiakeran. ${misses ? 'Berrikusi zalantzak beste behin.' : 'Bihar hiru galderak berrikusteko aukera izango duzu.'}</p>
       <h3>Gorde zure hitzak</h3>${ch.words.map((_,i)=>wordRow(3*id+i)).join('')}
       <div class="actions">${due().length?button('review',icon('loop')+' Berrikusi ('+due().length+')'):''}${button('chapters','Atal guztiak')}${button('studyPlan','Nire plana →')}</div>
       ${foot(r.done.length===6 ? cta('activity','Nire aurrerapena') : cta('story','Hurrengo atala'),button('studyPlan','Nire plana →'),button('close','Hasiera'))}`);
    if (verse) {
      $('yourVerse').textContent = 'Zure lerroa · '+verse;
      $('yourVerse').hidden = false;
    }
  }
  function drill(type) {
    const list = type==='flash' ? Bidaia.shuffle(state.words) : due();
    quiz = {type,list,index:0,hits:0};
    nextCard();
  }
  function nextCard() {
    const {index,list,type,hits} = quiz;
    const flash = type==='flash';
    const heading = flash ? 'Nire hitzak' : state.level+' · Berrikuspena';
    if (index >= list.length) {
      if(list.length)window.HBStudy?.finish(flash?'flash':'review',{correct:hits,total:list.length});
      screen(heading,'Saioa amaitu duzu',
        `<p>${hits} / ${list.length} lehen saiakeran.</p>
         <p>${flash ? 'Erabili hitz hauetako bat gaur norbaitekin hitz egitean.' : due().length ? 'Zalantzak berriro landu ditzakezu orain.' : 'Gaurko galdera guztiak berrikusi dituzu.'}</p>
         ${foot(!flash && due().length ? cta('review','Berrikusi') : cta('story','Istoriora joan'),button('studyPlan','Nire plana →'),button('close','Hasiera'))}`);
      return;
    }
    quiz.tried = false;
    quiz.lock = false;
    let title, html;
    const key = list[index];
    if (flash) {
      const [word,es,example] = words[key];
      title = 'Nola esaten da euskaraz?';
      const other = Bidaia.shuffle(words.filter(w=>w[0]!==word)).slice(0,2);
      html = `<p class="story" lang="es">${es}</p>${options([word,...other.map(w=>w[0])])}`;
      quiz.why = example;
    } else {
      const [i,kind] = key.split('-').map(Number);
      const ch = Getaria[i];
      const g = ch.levels[level()];
      if (kind===0) {
        title = ch.question;
        html = help(ch.story,'Berriro irakurri','eu') + options(ch.answers);
        quiz.why = ch.why;
      } else {
        const part = Math.floor(ch.order.length/2);
        title = kind === 1 ? 'Beste testuinguru batean' : 'Gogoratu esaldia';
        const line = kind===1 ? g.next : ch.order.map((v,j)=>j===part?'___':v).join(' ');
        quiz.solution = kind===1 ? g.answers[0] : ch.order[part];
        quiz.why = line.replace('___',quiz.solution) + (kind===1?' '+g.tip:'');
        html = `<p class="note">${kind === 1 ? g.topic + ' · Erabili ataleko forma bera.' : 'Idatzi ereduan falta den zatia.'}</p>
          <p class="answer">${line}</p>
          <form id="fill"><label for="typed">Osatu hutsunea</label><input id="typed" required maxlength="70" autocomplete="off" spellcheck="false">
          ${foot('<button class="ink" type="submit">Egiaztatu</button>',button('reveal','Erakutsi erantzuna'))}</form>`;
      }
    }
    screen(heading+' · '+(index+1)+' / '+list.length,title,
      `<div id="options">${html}</div>${after}`,meter(index+1,list.length));
    if ($('fill')) $('fill').onsubmit = e => {
      e.preventDefault();
      if ($('typed').value.trim()) answerDrill(Bidaia.normalize($('typed').value)===Bidaia.normalize(quiz.solution));
    };
  }
  function answerDrill(ok) {
    if (quiz.lock) return;
    quiz.lock = true;
    if (ok) { quiz.hits++; Bidaia.mark(state); }
    if (quiz.type==='review') Bidaia.schedule(route(),quiz.list[quiz.index],ok);
    save();
    $('options').querySelectorAll('button,input').forEach(el=>{
      el.disabled = true;
      if (el.dataset.go==='answer:0') el.classList.add('good');
    });
    showResult(ok,quiz.why,foot(cta('card','Jarraitu')),ok?'Oso ondo!':'Gogoratu eredua');
    $('feedback').querySelector('button').focus({preventScroll:true});
  }
  function go(action,target) {
    const [page,parameter] = action.split(':');
    const n = Number(parameter);
    const r = route();
    switch (page) {
      case 'studyPlan': dialog.close(); window.HBStudy?.open(); break;
      case 'close': dialog.close(); break;
      case 'level': chooseLevel(); break;
      case 'pick': state.level=Bidaia.levels[n]; draft=''; save(); window.HBStudy?.level(state.level); dialog.close(); break;
      case 'activity': activity(); break;
      case 'meaning':
        $('translation').hidden = !$('translation').hidden;
        target.setAttribute('aria-expanded',String(!$('translation').hidden)); break;
      case 'used': {
        if (!r.done.includes(n)) return;
        const wasUsed = r.used.includes(n);
        if (wasUsed) r.used.splice(r.used.indexOf(n),1);
        else { r.used.push(n); Bidaia.mark(state); }
        save();
        if (dialog.open) {
          if ($('readerTitle').textContent==='Nire aurrerapena') activity();
          else target.closest('.outside').innerHTML=challenge(n);
        } else activity();
        break;
      }
      case 'saveDaily': toggle(daily); break;
      case 'save':
        toggle(n);
        target.setAttribute('aria-pressed',String(state.words.includes(n)));
        if ($('readerTitle').textContent==='Nire hitzak') notebook();
        break;
      case 'words': notebook(); break;
      case 'chapters': chapters(); break;
      case 'open':
        if (r.i!==n) { draft=''; Bidaia.select(r,n); save(); }
        showStory(); break;
      case 'story': showStory(); break;
      case 'answer': quiz.type==='story' ? answerStory(n===0,target) : answerDrill(n===0); break;
      case 'branch':
      case 'next':
        Bidaia.advance(r,n); save(); showStory(); break;
      case 'add':
      case 'remove':
      case 'reset':
        if (page==='add') r.tiles.push(n);
        if (page==='remove') r.tiles.splice(r.tiles.indexOf(n),1);
        if (page==='reset') r.tiles=[];
        $('feedback').replaceChildren();
        $('feedback').className='';
        drawTiles();
        save();
        (dialog.querySelector('#tiles button:enabled') || $('check')).focus({preventScroll:true});
        break;
      case 'check': answerStory(r.tiles.every((v,i)=>v===i),target); break;
      case 'listen': Ahotsa.listen($(target.dataset.listen).textContent,target); break;
      case 'record': Ahotsa.record(target,$('audio'),$('status')); break;
      case 'finish': finish(); break;
      case 'review':
      case 'flash': drill(page); break;
      case 'reveal': answerDrill(false); break;
      case 'card': quiz.index++; nextCard(); break;
    }
  }
  function fromLink() {
    const action = { '#istorioa':'story', '#atalak':'chapters', '#hitzak':'words', '#berrikusi':'review', '#aurrerapena':'activity' }[location.hash];
    if (action) {
      history.replaceState(null,'',location.pathname+location.search);
      go(action);
    }
  }
  // Start without authentication for guests, never overwrite a failed cloud read.
  $('homeRegister').onclick = () => cloud?.openLogin('signup');
  main.setAttribute('aria-busy','true');
  main.querySelectorAll('[data-go]').forEach(b=>b.disabled=true);
  try { await cloud?.ready; } catch { persistent = false; }
  const active = Boolean(cloud?.user() && cloud.profile()?.active);
  const name = String(cloud?.profile()?.name||'').trim().split(/\s/)[0];
  if (active && name && name.length<=18 && !name.includes('@')) $('studentName').textContent=', '+name;
  if (active) {
    $('accountLead').textContent = 'Ikusi zure lanak, emaitzak eta istorioetako aurrerapena.';
    $('homeSpaceLink').className = 'home-account-cta';
  }
  $('homeRegister').hidden = active || !cloud?.client();
  if (cloud?.user() && !cloud.canSaveStories?.()) persistent=false;
  try {
    store = cloud?.storage || localStorage;
    state = Bidaia.load(persistent ? store.getItem(Bidaia.key) : null);
  } catch { persistent=false; state=Bidaia.load(null); }
  window.hbSetStoryLevel=level=>{
    if(persistent)state=Bidaia.load(store.getItem(Bidaia.key));
    if(state.level!==level){state.level=level;draft='';save();}
    else refresh();
  };
  refresh();
  main.removeAttribute('aria-busy');
  main.querySelectorAll('[data-go]').forEach(b=>b.disabled=false);
  dialog.addEventListener('close', () => { Ahotsa.release(); dialog.replaceChildren(); window.HBStudy?.update(); cloud?.flush(); });
  for (const root of [main,dialog]) root.addEventListener('click', event => {
    const target = event.target.closest('button[data-go]');
    if (target && !target.disabled) go(target.dataset.go,target);
  });
  window.addEventListener('hashchange',fromLink);
  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  fromLink();
})();
