/* Signo website: speak English words with a British voice; close the language menu on outside click. No tracking. */
(function () {
  var synth = window.speechSynthesis, hasSynth = !!(synth && window.SpeechSynthesisUtterance);
  // The app's recorded voice (data-clip, Alice) plays first; the browser's en-GB voice is the fallback.
  if (!hasSynth && !document.querySelector('[data-clip]')) { document.documentElement.classList.add('no-speech'); return; }
  var voice = null, audio = null;
  function pick() {
    var v = synth.getVoices();
    voice = v.filter(function (x) { return x.lang === 'en-GB' || x.lang === 'en_GB'; })[0] || v.filter(function (x) { return /^en/i.test(x.lang); })[0] || null;
  }
  if (hasSynth) { pick(); if (synth.addEventListener) synth.addEventListener('voiceschanged', pick); }
  function done(b) { b.classList.remove('playing'); }
  function speak(b) {
    if (!hasSynth) return done(b);
    var u = new SpeechSynthesisUtterance(b.getAttribute('data-say'));
    u.lang = 'en-GB'; u.rate = 0.9;
    if (voice) u.voice = voice;
    u.onend = u.onerror = function () { done(b); };
    synth.speak(u);
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-say]');
    if (!b) return;
    if (hasSynth) synth.cancel();
    if (audio) { audio.pause(); audio = null; }
    document.querySelectorAll('.playing').forEach(function (x) { x.classList.remove('playing'); });
    b.classList.add('playing');
    var clip = b.getAttribute('data-clip');
    if (!clip) return speak(b);
    var a = audio = new Audio(clip);
    a.onended = function () { done(b); };
    a.onerror = function () { if (audio === a) speak(b); };
    var pr = a.play();
    if (pr && pr.catch) pr.catch(function () { if (audio === a) speak(b); });
  });
})();
document.addEventListener('click', function (ev) {
  var d = document.querySelector('details.langs[open]');
  if (d && !d.contains(ev.target)) d.removeAttribute('open');
});
