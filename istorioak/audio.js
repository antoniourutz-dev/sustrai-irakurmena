/* No upload. Each new screen releases the stream and revokes its temporary URL. */
'use strict';
const Ahotsa = (() => {
  let stream, recorder, timer, url, playing, revision = 0;
  const engine = window.speechSynthesis;
  const voice = () => engine?.getVoices().find(v => /^eu(-|_|$)/i.test(v.lang));
  function update() {
    document.querySelectorAll('[data-listen]').forEach(button => { button.hidden = !voice(); });
  }
  engine?.addEventListener('voiceschanged', update);
  function listen(text, button) {
    if (!voice()) return;
    if (playing) {
      const stop = playing === button;
      engine.cancel();
      playing.setAttribute('aria-pressed','false');
      playing = null;
      if (stop) return;
    }
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = voice().lang;
    speech.voice = voice();
    speech.rate = .87;
    speech.onend = speech.onerror = () => {
      button.setAttribute('aria-pressed','false');
      if (playing === button) playing = null;
    };
    playing = button;
    button.setAttribute('aria-pressed','true');
    engine.speak(speech);
  }
  function stop() {
    clearTimeout(timer);
    if (recorder?.state === 'recording') recorder.stop();
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
  }
  function release() {
    revision++;
    stop();
    if (playing) engine?.cancel();
    playing = null;
    if (url) URL.revokeObjectURL(url);
    url = null;
    recorder = null;
  }
  const available = !!(window.MediaRecorder && navigator.mediaDevices?.getUserMedia);
  async function record(button, player, status) {
    if (stream) { stop(); return; }
    release();
    const id = revision;
    player.hidden = true;
    player.removeAttribute('src');
    button.disabled = true;
    status.textContent = 'Mikrofonoaren baimenaren zain…';
    try {
      const mic = await navigator.mediaDevices.getUserMedia({ audio:true });
      if (id !== revision || document.hidden) {
        mic.getTracks().forEach(track => track.stop());
        status.textContent = 'Ez da grabatu.';
        return;
      }
      stream = mic;
      recorder = new MediaRecorder(stream);
      const parts = [];
      recorder.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
      recorder.onstop = () => {
        if (id !== revision) return;
        stop();
        button.textContent = 'Berriro grabatu';
        status.textContent = parts.length ? 'Entzun zure grabazioa eta alderatu ereduarekin.' : 'Ez da soinurik jaso.';
        if (parts.length) {
          url = URL.createObjectURL(new Blob(parts,{type:recorder.mimeType}));
          player.src = url;
          player.hidden = false;
        }
      };
      recorder.start();
      button.textContent = 'Gelditu';
      status.textContent = 'Grabatzen… Gehienez 45 segundo.';
      timer = setTimeout(stop,45000);
    } catch {
      if (id === revision) {
        stop();
        status.textContent = 'Ezin da grabatu. Ozen esan edo idatzi zure erantzuna.';
      }
    } finally { button.disabled = false; }
  }
  window.addEventListener('pagehide', release);
  document.addEventListener('visibilitychange',() => { if (document.hidden) stop(); });
  return {available, update, listen, release, record};
})();
