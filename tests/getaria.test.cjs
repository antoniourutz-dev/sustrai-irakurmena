/* Run with node --test tests/getaria.test.cjs. No network or test user required. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const B = require('../istorioak/core.js');
const chapters = require('../istorioak/ikastaroa.js');
const file = name => fs.readFileSync(path.join(__dirname,'..',name),'utf8');

test('Each chapter has two different scenes, a reproducible quote and three grammar tasks',()=>{
  assert.equal(chapters.length,6);
  assert.equal(new Set(chapters.flatMap(c=>c.words.map(w=>w[0]))).size,18);
  for (const [i,c] of chapters.entries()) {
    assert.equal(c.order.join(' '),c.model);
    assert.equal(c.order.length,i===5?4:5);
    assert.equal(c.paths.length,2);
    assert.notEqual(c.paths[0][2],c.paths[1][2]);
    assert.equal(c.levels.length,3);
    assert.equal(c.words.length,3);
    assert.equal(new Set(c.answers).size,3);
    for (const g of c.levels) {
      assert.equal(new Set(g.answers).size,3);
      for (const line of [g.line,g.next]) assert.equal(line.split('___').length,2);
    }
  }
});
test('Both branches of all chapters and levels survive reloads, do not advance on an error and finish only once',()=>{
  for (const branch of [0,1]) {
    let state=B.load(null);
    const reload=()=>{state=B.load(JSON.stringify(state));return B.route(state)};
    for(const level of B.levels) {
      state.level=level;
      assert.deepEqual(B.route(state).done,[]);
      for(let i=0;i<6;i++) {
        let r=B.route(state);
        assert.equal(r.i,i);
        B.answer(state,false);
        B.advance(r);
        assert.equal(r.step,0);
        B.answer(state,true);
        r=reload();
        assert.equal(r.solved,true);
        B.advance(r);
        B.advance(r,branch);
        r=reload();
        assert.equal(r.branch,branch);
        assert.equal(r.step,2);
        B.answer(state,true);
        B.advance(r);
        r.tiles=chapters[i].order.map((_,j)=>j);
        r=reload();
        assert.equal(r.tiles.length,chapters[i].order.length);
        B.answer(state,true);
        B.advance(r);
        assert.equal(r.step,4);
        assert.deepEqual(r.misses,[0]);
        B.complete(state);
        B.complete(state);
        assert.equal(reload().done.length,i+1);
      }
      assert.equal(B.pending(B.route(state)).length,6);
      assert.equal(B.pending(B.route(state),B.day()+1).length,18);
    }
    assert.equal(state.days.length,1);
  }
});
test('Intervals, early practice, missed review and calendar boundaries',()=>{
  const state=B.load(null), r=B.route(state);
  let d=20100;
  for(const n of [1,3,7,14,30,30]) {
    B.schedule(r,'0-0',true,d);
    B.schedule(r,'0-0',true,d);
    assert.equal(r.cards['0-0'].due,d+n);
    assert.deepEqual(B.pending(r,d+n-1),[]);
    assert.deepEqual(B.pending(r,d+n),['0-0']);
    d+=n;
  }
  B.schedule(r,'0-0',false,d);
  assert.deepEqual(B.pending(r,d),['0-0']);
  B.schedule(r,'0-0',true,d);
  assert.equal(r.cards['0-0'].due,d+1);
  [d-2,d-1,d-1,d].forEach(t=>B.mark(state,t));
  assert.equal(B.streak(state,d+1),3);
  assert.equal(B.streak(state,d+2),0);
  assert.equal(B.day(new Date(2026,2,30,1))-B.day(new Date(2026,2,29,1)),1);
});
test('Stored state is bounded and scoped to the current level',()=>{
  const data = B.load(JSON.stringify({level:"other",words:[17,17,-1,18,"x"],routes:[null,{i:10,done:[5,5,8],step:-9,cards:{'6-1':{box:0,due:123}}}]}));
  assert.deepEqual(data.words,[17]);
  assert.equal(data.level,'B2');
  assert.deepEqual(B.route(data).done,[5]);
  assert.deepEqual(B.pending(B.route(data)),[]);
  assert.equal(B.route(data).i,0);
  assert.deepEqual(B.load('bad'),B.load(null));
  assert.equal(B.normalize(' NIRE  laguna! '),'nire laguna');
});
test('Reader assets and shortcuts are included in PWA and loaded in order',()=>{
  const worker=file('sw.js'), index=file('index.html');
  for(const name of fs.readdirSync(path.join(__dirname,'../istorioak'))) {
    assert.ok(worker.includes('/istorioak/'+name),name);
  }
  for(const part of ['core','audio','ikastaroa']) {
    assert.ok(index.includes('/istorioak/'+part+'.js?v='));
    assert.ok(index.indexOf('/istorioak/'+part+'.js')<index.indexOf('/home.js'));
  }
  const shortcuts=JSON.parse(file('manifest.webmanifest')).shortcuts;
  assert.ok(shortcuts.some(x=>x.url==='/#istorioa'));
});
test('Real-life practice and the notebook persist without recording learner text or audio',()=>{
  const state=B.load(null);
  state.words.push(4);
  B.route(state).used.push(3);
  const reloaded=B.load(JSON.stringify(state));
  assert.deepEqual(reloaded.words,[4]);
  assert.deepEqual(B.route(reloaded).used,[3]);
  reloaded.level='C1';
  assert.deepEqual(B.route(reloaded).used,[]);
  assert.deepEqual(reloaded.words,[4]);
  assert.doesNotMatch(JSON.stringify(reloaded),/draft|recording|audio/);
  assert.doesNotMatch(file('istorioak/audio.js'),/fetch\(|localStorage|storage\.setItem/);
});

// Deterministic media lifecycle tests with simulated device events.
function microphone(getUserMedia) {
  const events={}, calls=[];
  class Recorder {
    constructor(){this.state='inactive'; this.mimeType='audio/webm'}
    start(){this.state='recording'}
    stop(){
      this.state='inactive';
      queueMicrotask(()=>{
        this.ondataavailable({data:new Blob(['sample'])});
        this.onstop();
      });
    }
  }
  const listen = (key,fn)=>{events[key]=fn};
  const api = require('node:vm').runInNewContext(file('istorioak/audio.js')+'\nAhotsa;',{
    window:{ MediaRecorder:Recorder, addEventListener:listen },
    navigator:{mediaDevices:{getUserMedia}},
    document:{hidden:false,addEventListener:listen},
    URL:{createObjectURL:()=>{calls.push('create');return 'blob:voice'},revokeObjectURL:url=>calls.push(url)},
    MediaRecorder:Recorder, Blob, setTimeout, clearTimeout
  });
  const button={}, player={removeAttribute(){}}, status={};
  return {api,calls,events,button,player,status,run:()=>api.record(button,player,status)};
}
test('Denied recording permissions give a writing fallback without creating any audio',async()=>{
  const mic=microphone(async()=>{throw new Error('denied')});
  await mic.run();
  assert.match(mic.status.textContent,/idatzi/);
  assert.equal(mic.button.disabled,false);
  assert.deepEqual(mic.calls,[]);
});
test('Leaving before permission resolves immediately releases the eventual stream',async()=>{
  let resolve, stops=0;
  const mic=microphone(()=>new Promise(r=>resolve=r));
  const pending=mic.run();
  mic.api.release();
  resolve({getTracks:()=>[{stop(){stops++}}]});
  await pending;
  assert.equal(stops,1);
  assert.deepEqual(mic.calls,[]);
});
test('A stopped recording can be heard locally, then the temporary URL is revoked',async()=>{
  let stops=0;
  const mic=microphone(async()=>({getTracks:()=>[{stop(){stops++}}]}));
  await mic.run();
  await mic.run();
  assert.equal(stops,1);
  assert.equal(mic.player.hidden,false);
  assert.equal(mic.player.src,'blob:voice');
  mic.events.pagehide();
  assert.deepEqual(mic.calls,['create','blob:voice']);
});
test('Closing during recording stops the track and discards late audio events',async()=>{
  let stops=0;
  const mic=microphone(async()=>({getTracks:()=>[{stop(){stops++}}]}));
  await mic.run();
  mic.api.release();
  await Promise.resolve();
  assert.equal(stops,1);
  assert.deepEqual(mic.calls,[]);
});
