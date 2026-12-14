'use strict';
(async () => {
  const account = window.SustraiCloud;
  await account.ready;
  const root = document.getElementById('stories');
  if (account.user() && !account.canSaveStories?.()) return;
  window.hbStorySummary=()=>{
  const state = Bidaia.load(account.storage.getItem(Bidaia.key));
  const route = Bidaia.route(state);
  const due = Bidaia.pending(route).length;
  document.getElementById('storyCount').textContent =
    state.level + ' · ' + route.done.length + ' / 6 atal osatuta · ' + state.words.length + ' hitz gordeta';
  document.getElementById('storyNext').textContent =
    route.done.length === 6 ? 'Atalak ikusi' : 'Jarraitu · '+(route.i+1)+'. atala';
  document.getElementById('storyNext').href=route.done.length===6?'/#atalak':'/#istorioa';
  const review = document.getElementById('storyReview');
  review.hidden=!due;
  if (due) {
    review.textContent='Berrikusi ('+due+')';
    review.hidden=false;
  }
  root.hidden=false;
  };
  window.hbStorySummary();
})();
