/* Pure progress model for the six chapters. Day numbers refer to the learner's local calendar. */
'use strict';
const Bidaia = (() => {
  const key = 'sustrai-istorioak-getaria-v1';
  const levels = ['B1', 'B2', 'C1'];
  const day = (date = new Date()) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  const valid = (value, limit) => Number.isInteger(value) && value >= 0 && value < limit;
  const subset = (a, max) => Array.isArray(a) ? [...new Set(a.filter(x => valid(x, max)))] : [];
  function track(source = {}) {
    const {done, i, step, branch, misses, cards, solved, tiles} = source || {};
    const route = {
      done: subset(done, 6), used: subset(source?.used, 6), i: valid(i,6) ? i : 0, step: valid(step,5) ? step : 0,
      branch: branch === 1 ? 1 : 0, misses: subset(misses,3), cards: {},
      solved: solved === true && [0,2,3].includes(step),
      tiles: step === 3 ? subset(tiles,i === 5 ? 4 : 5) : []
    };
    for (const [k,v] of Object.entries(cards || {})) {
      if (/^[0-5]-[0-2]$/.test(k) && valid(v?.due,1e6) && valid(v?.box,6)) {
        route.cards[k] = { due: v.due, box: v.box };
      }
    }
    return route;
  }
  function load(raw) {
    let source;
    try { source = JSON.parse(raw); } catch { /* start with a clean notebook */ }
    return {
      level: levels.includes(source?.level) ? source.level : 'B2',
      words: subset(source?.words,18),
      days: subset(source?.days,1e6).slice(-365),
      routes: levels.map((_, i) => track(source?.routes?.[i]))
    };
  }
  const route = state => state.routes[levels.indexOf(state.level)];
  function streak(state, today = day()) {
    let d = state.days.includes(today) ? today : today - 1;
    let count = 0;
    while (state.days.includes(d--)) count++;
    return count;
  }
  function mark(state, d = day()) {
    if (!state.days.includes(d)) state.days = [...state.days.slice(-364), d];
  }
  function pending(r, today = day()) {
    return Object.keys(r.cards)
      .filter(id => r.cards[id].due <= today)
      .sort((a,b) => r.cards[a].due - r.cards[b].due || r.cards[a].box - r.cards[b].box);
  }
  function schedule(r, id, recalled, today = day()) {
    // An early practice test cannot advance a card ahead of its scheduled review.
    const previous = r.cards[id];
    if (recalled && previous?.due > today) return;
    const box = recalled ? Math.min((previous?.box || 0) + 1, 5) : 0;
    r.cards[id] = {box, due: today + [0,1,3,7,14,30][box]};
  }
  function answer(state, correct, today = day()) {
    const r = route(state);
    const kind = [0,-1,1,2,-1][r.step];
    if (kind < 0 || r.solved) return;
    if (!correct && !r.misses.includes(kind)) r.misses.push(kind);
    r.solved = correct;
    schedule(r, r.i + '-' + kind, correct && !r.misses.includes(kind), today);
    if (correct) mark(state, today);
  }
  function select(r, i) {
    if (!valid(i,6)) return;
    Object.assign(r, {i, step:0, branch:0, solved:false, misses:[], tiles:[]});
  }
  function advance(r, branch = 0) {
    if (r.step === 4 || (r.step !== 1 && !r.solved)) return;
    if (r.step === 1) r.branch = branch === 1 ? 1 : 0;
    r.step++;
    r.tiles = [];
    r.solved = false;
  }
  function complete(state) {
    const r = route(state);
    if (r.step !== 4) return;
    mark(state);
    if (!r.done.includes(r.i)) r.done.push(r.i);
    const next = [1,2,3,4,5,6].map(n => (r.i+n)%6).find(n => !r.done.includes(n));
    select(r, next ?? 0);
  }
  function shuffle(list, random = Math.random) {
    const values = [...list];
    for (let i=values.length-1;i>0;i--) {
      const j = Math.floor(random()*(i+1));
      [values[i], values[j]] = [values[j], values[i]];
    }
    return values;
  }
  const normalize = s => s.normalize('NFC').trim().toLowerCase().replace(/\s+/g,' ').replace(/[.?!]+$/,'');
  return {key, levels, day, route, load, streak, mark, pending, schedule, answer, select, advance, complete, shuffle, normalize};
})();
if (typeof module !== 'undefined') module.exports = Bidaia;
