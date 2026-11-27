/* Testolina — salvataggio dati, voce, microfono, suoni.
 * Tutti i dati restano SUL DISPOSITIVO (localStorage): nessun account per il bambino,
 * nessun dato inviato a server, nessuna pubblicità, nessun tracciamento.
 */
(function (T) {
  'use strict';

  // ---------------- STORAGE ----------------
  T.store = {
    KEY: 'testolina.v1',
    data: null,
    fresh() {
      return { v: 1, pin: null, license: null, settings: { voice: true, sound: true, mic: true }, profiles: [], createdAt: Date.now() };
    },
    load() {
      try { this.data = JSON.parse(localStorage.getItem(this.KEY)); } catch (e) { this.data = null; }
      if (!this.data || typeof this.data !== 'object') this.data = this.fresh();
      this.data.settings = Object.assign({ voice: true, sound: true, mic: true }, this.data.settings);
      this.data.profiles = this.data.profiles || [];
      return this.data;
    },
    save() {
      try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); } catch (e) { /* memoria piena o modalità privata */ }
    },
    licensed() { return !!(this.data.license && T.license.check(this.data.license)); },
  };

  T.newProfile = (o) => ({
    id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: o.name, age: o.age, avatar: o.avatar, goals: o.goals,
    limit: o.limit, breakEvery: o.breakEvery,
    stars: 0, worlds: {}, pets: [], activePet: 0, owned: [],
    stats: { subj: {}, days: {}, mistakes: [] },
    mission: { date: '', done: false }, bonus: { date: '', min: 0 }, bosses: [],
    createdAt: Date.now(),
  });

  T.day = (p) => {
    const k = T.today();
    p.stats.days[k] = p.stats.days[k] || { sec: 0, ok: 0, ko: 0, levels: 0 };
    return p.stats.days[k];
  };
  T.bonusMin = (p) => (p.bonus && p.bonus.date === T.today() ? p.bonus.min : 0);
  T.secondsLeft = (p) => p.limit * 60 + T.bonusMin(p) * 60 - T.day(p).sec;

  // ---------------- VOCE (sintesi) ----------------
  T.voice = {
    ok: typeof window !== 'undefined' && 'speechSynthesis' in window,
    pick(lang) {
      const vs = window.speechSynthesis.getVoices();
      const m = vs.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(lang));
      return m.find((v) => /google|alice|federica|paola|luca|serena|daniel|kate|samantha/i.test(v.name)) || m[0];
    },
    speak(text, lang, opts) {
      opts = opts || {};
      if (!this.ok || !T.store.data.settings.voice || !text) { if (opts.onend) opts.onend(); return; }
      const clean = String(text).replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}️]/gu, '').replace(/_{2,}/g, ', ').trim();
      const u = new SpeechSynthesisUtterance(clean);
      const l = lang === 'en' ? 'en' : 'it';
      u.lang = l === 'en' ? 'en-GB' : 'it-IT';
      const v = this.pick(l);
      if (v) u.voice = v;
      u.rate = opts.rate || 0.9;
      u.pitch = 1.05;
      if (opts.onend) { u.onend = opts.onend; u.onerror = opts.onend; }
      window.speechSynthesis.speak(u);
    },
    stop() { if (this.ok) window.speechSynthesis.cancel(); },
  };
  if (T.voice.ok) { window.speechSynthesis.getVoices(); window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices(); }

  // ---------------- MICROFONO (riconoscimento vocale) ----------------
  T.mic = {
    Rec: typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null,
    blocked: false,
    available() { return !!this.Rec && !this.blocked && T.store.data.settings.mic !== false; },
    listen(lang, onResult, onError) {
      let done = false;
      const r = new this.Rec();
      r.lang = lang === 'en' ? 'en-US' : 'it-IT';
      r.interimResults = false;
      r.maxAlternatives = 5;
      r.continuous = false;
      r.onresult = (e) => { if (done) return; done = true; onResult([...e.results[0]].map((a) => a.transcript)); };
      r.onerror = (e) => { if (done) return; done = true; onError(e.error || 'error'); };
      r.onend = () => { if (done) return; done = true; onError('no-speech'); };
      try { r.start(); } catch (e) { done = true; onError('start'); }
      return r;
    },
  };

  // ---------------- SUONI (sintetizzati, nessun file) ----------------
  let ctx = null;
  function tone(freq, start, dur, type, vol) {
    if (!T.store.data.settings.sound) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
      g.gain.exponentialRampToValueAtTime(vol || 0.18, ctx.currentTime + start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(ctx.currentTime + start); o.stop(ctx.currentTime + start + dur + 0.05);
    } catch (e) { /* audio non disponibile */ }
  }
  T.sfx = {
    good() { tone(523, 0, 0.15); tone(659, 0.1, 0.15); tone(784, 0.2, 0.25); },
    bad() { tone(220, 0, 0.25, 'triangle', 0.12); },
    tap() { tone(660, 0, 0.06, 'sine', 0.08); },
    win() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.2, 'triangle', 0.15)); },
    pad(i) { tone([330, 392, 494, 587][i], 0, 0.35, 'sine', 0.2); },
  };
})(globalThis.T = globalThis.T || {});
