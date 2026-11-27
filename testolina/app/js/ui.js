/* Testolina — interfaccia: schermate bambino, motori di gioco, area genitori. */
(function (T) {
  'use strict';
  const app = document.getElementById('app');
  const esc = T.esc;
  const data = () => T.store.data;
  const save = () => T.store.save();
  const $ = (s) => document.querySelector(s);
  const CHILD = new Set(['home', 'world', 'play', 'result', 'pet']);
  const SCR = {};
  const A = {};
  let screen = '', P = {}, cur = null, G = null;
  let sess = 0, lastCount = 0;
  let timers = [];

  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  const world = (id) => T.WORLDS.find((w) => w.id === id);
  const WP = (p, w) => (p.worlds[w] = p.worlds[w] || { grade: 0, level: 0, stars: [] });
  const bandOf = (p, w) => Math.min(3, T.band(p.age) + WP(p, w).grade);
  const minutes = (s) => Math.max(0, Math.round(s / 60));
  const fmtDate = (k) => { const [y, m, d] = k.split('-'); return `${d}/${m}/${y}`; };

  function go(name, p) {
    clearTimers();
    T.voice.stop();
    screen = name; P = p || {};
    const s = SCR[name];
    app.innerHTML = s.html(P);
    app.className = 'scr-' + name;
    window.scrollTo(0, 0);
    if (s.mount) s.mount(P);
  }
  const rerender = () => go(screen, P);

  function toast(msg) {
    document.querySelectorAll('.toast').forEach((x) => x.remove());
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2300);
    setTimeout(() => t.remove(), 2800);
  }

  function modal(inner) {
    const m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = `<div class="sheet">${inner}</div>`;
    document.body.appendChild(m);
    return m;
  }
  function confirmBox(msg, yes, no) {
    return new Promise((res) => {
      const m = modal(`<p class="confirm-msg">${esc(msg)}</p><div class="row"><button class="btn ghost" data-r="0">${no || 'Annulla'}</button><button class="btn" data-r="1">${yes || 'Conferma'}</button></div>`);
      m.addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (b) { m.remove(); res(b.dataset.r === '1'); } });
    });
  }

  // ------------------------------------------------------------ PIN
  function askPin(title) {
    return new Promise((resolve) => {
      if (!data().pin) return resolve(true);
      let v = '';
      const m = modal(`<h3>${esc(title)}</h3><p class="muted">Inserisci il PIN genitore</p><div class="pin-dots"><i></i><i></i><i></i><i></i></div>
        <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '✕', 0, '⌫'].map((k) => `<button data-k="${k}">${k}</button>`).join('')}</div>
        <button class="link forgot">PIN dimenticato?</button>`);
      const sheet = m.querySelector('.sheet');
      const close = (ok) => { m.remove(); resolve(ok); };
      const paint = () => m.querySelectorAll('.pin-dots i').forEach((d, i) => d.classList.toggle('on', i < v.length));
      m.addEventListener('click', (e) => {
        if (e.target === m) return close(false);
        const b = e.target.closest('button');
        if (!b) return;
        if (b.classList.contains('forgot')) return forgotPin(sheet, close);
        const k = b.dataset.k;
        if (k === undefined) return;
        if (k === '✕') return close(false);
        if (k === '⌫') v = v.slice(0, -1); else if (v.length < 4) v += k;
        paint();
        if (v.length === 4) {
          if (v === data().pin) setTimeout(() => close(true), 120);
          else {
            sheet.classList.add('shake');
            setTimeout(() => { v = ''; paint(); sheet.classList.remove('shake'); }, 500);
          }
        }
      });
    });
  }
  function forgotPin(sheet, close) {
    const a = T.rnd(13, 29), b = T.rnd(13, 29);
    sheet.innerHTML = `<h3>Reimposta il PIN</h3><p class="muted">Domanda per adulti: quanto fa <b>${a} × ${b}</b>?</p>
      <input class="input" id="fp-ans" inputmode="numeric" autocomplete="off" placeholder="Risultato">
      <input class="input" id="fp-pin" inputmode="numeric" maxlength="4" placeholder="Nuovo PIN (4 cifre)" type="password">
      <div class="row"><button class="btn ghost" id="fp-no">Annulla</button><button class="btn" id="fp-ok">Salva</button></div><p class="err" id="fp-err"></p>`;
    sheet.querySelector('#fp-no').onclick = () => close(false);
    sheet.querySelector('#fp-ok').onclick = () => {
      const ans = +sheet.querySelector('#fp-ans').value, pin = sheet.querySelector('#fp-pin').value;
      if (ans !== a * b) { sheet.querySelector('#fp-err').textContent = 'Risultato non corretto.'; return; }
      if (!/^\d{4}$/.test(pin)) { sheet.querySelector('#fp-err').textContent = 'Il PIN deve avere 4 cifre.'; return; }
      data().pin = pin; save(); toast('PIN aggiornato'); close(true);
    };
  }

  // ------------------------------------------------------------ TEMPO SCHERMO
  function energyHTML(p, mini) {
    const total = p.limit * 60 + T.bonusMin(p) * 60;
    const left = Math.max(0, T.secondsLeft(p));
    const pct = T.clamp((left / total) * 100, 0, 100);
    return `<div class="energy ${mini ? 'mini' : ''}" title="Tempo rimasto oggi"><span class="e-ico">🔋</span><div class="bar"><i id="energy" style="width:${pct}%" class="${pct < 20 ? 'low' : ''}"></i></div>${mini ? '' : `<span id="energy-min">${minutes(left)} min</span>`}</div>`;
  }
  function updateEnergy() {
    const e = $('#energy');
    if (!e || !cur) return;
    const total = cur.limit * 60 + T.bonusMin(cur) * 60, left = Math.max(0, T.secondsLeft(cur));
    const pct = T.clamp((left / total) * 100, 0, 100);
    e.style.width = pct + '%';
    e.classList.toggle('low', pct < 20);
    const m = $('#energy-min');
    if (m) m.textContent = minutes(left) + ' min';
  }
  function checkLimits() {
    if (!cur) return false;
    if (T.secondsLeft(cur) <= 0) { go('timeup'); return true; }
    if (sess >= cur.breakEvery * 60) { go('brk'); return true; }
    return false;
  }
  setInterval(() => {
    if (!cur || !CHILD.has(screen) || document.hidden) return;
    const now = Date.now();
    if (now - lastCount > 5 * 60 * 1000) sess = 0; // pausa naturale lunga: si riparte
    lastCount = now;
    const d = T.day(cur);
    d.sec++; sess++;
    if (d.sec % 10 === 0) save();
    updateEnergy();
    if (screen === 'home' || screen === 'world' || screen === 'pet') checkLimits();
  }, 1000);

  function missionFor(p) {
    const list = T.DATA.missions.filter((m) => m[0] <= p.age);
    let h = 0;
    for (const ch of p.id + T.today()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return list[h % list.length];
  }
  const missionDone = (p) => p.mission && p.mission.date === T.today() && p.mission.done;

  // ============================================================ SCHERMATE
  SCR.welcome = {
    html: () => `<div class="center-screen welcome">
      <div class="hero-pet">${T.petSVG('bibo', 'happy')}</div>
      <h1 class="logo">Testolina</h1>
      <p class="tagline">Giochi che fanno crescere.<br>Con il tempo giusto.</p>
      <ul class="welcome-list">
        <li>🎯 Percorsi su misura per età e obiettivi</li>
        <li>⏱️ Tempo-schermo e pause decisi da te</li>
        <li>🌳 Premia anche le attività lontano dallo schermo</li>
        <li>🔒 Niente pubblicità, niente dati raccolti</li>
      </ul>
      <button class="btn big" data-act="startSetup">Inizia la configurazione</button>
      <p class="muted small">Ci vogliono 2 minuti. Questa parte è per il genitore.</p>
    </div>`,
  };

  SCR.setupPin = {
    html: () => `<div class="form-screen">
      <h1>Crea il PIN genitore</h1>
      <p class="muted">Il PIN protegge l’area genitori, le impostazioni del tempo-schermo e le conferme delle missioni. Il bambino non deve conoscerlo.</p>
      <label>PIN (4 cifre)<input class="input" id="pin1" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label>
      <label>Ripeti il PIN<input class="input" id="pin2" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label>
      <p class="err" id="pin-err"></p>
      <button class="btn big" data-act="savePin">Continua</button>
    </div>`,
  };

  SCR.profileForm = {
    html: (p) => {
      const pr = p.id ? data().profiles.find((x) => x.id === p.id) : null;
      const age = pr ? pr.age : 6;
      const goals = pr ? pr.goals : T.WORLDS.map((w) => w.id);
      const av = pr ? pr.avatar : T.AVATARS[0];
      const limit = pr ? pr.limit : 30, brk = pr ? pr.breakEvery : 15;
      return `<div class="form-screen">
        <h1>${pr ? 'Modifica profilo' : 'Il profilo del bambino'}</h1>
        <label>Nome<input class="input" id="f-name" maxlength="14" value="${esc(pr ? pr.name : '')}" placeholder="Es. Sofia" autocomplete="off"></label>
        <div class="field"><span>Età</span><div class="chips" id="f-age">${[4, 5, 6, 7, 8, 9, 10, 11, 12].map((a) => `<label class="chip"><input type="radio" name="age" value="${a}" ${a === age ? 'checked' : ''}><span>${a === 12 ? '12+' : a}</span></label>`).join('')}</div></div>
        <div class="field"><span>Personaggio</span><div class="chips avatars">${T.AVATARS.map((a) => `<label class="chip"><input type="radio" name="av" value="${a}" ${a === av ? 'checked' : ''}><span>${a}</span></label>`).join('')}</div></div>
        <div class="field"><span>Cosa vuoi far migliorare?</span><div class="goal-grid">${T.WORLDS.map((w) => `<label class="goal"><input type="checkbox" name="goal" value="${w.id}" ${goals.includes(w.id) ? 'checked' : ''}><span><b>${w.icon}</b>${w.goal}</span></label>`).join('')}</div></div>
        <div class="two">
          <label>Tempo massimo al giorno<select class="input" id="f-limit">${[15, 20, 30, 45, 60, 90].map((m) => `<option value="${m}" ${m === limit ? 'selected' : ''}>${m} minuti</option>`).join('')}</select></label>
          <label>Pausa obbligatoria ogni<select class="input" id="f-break">${[10, 15, 20, 30].map((m) => `<option value="${m}" ${m === brk ? 'selected' : ''}>${m} minuti</option>`).join('')}</select></label>
        </div>
        <p class="muted small">Consiglio: per i bambini fino a 5 anni stai sotto l’ora al giorno, e fai pause frequenti. Puoi cambiare tutto quando vuoi.</p>
        <p class="err" id="f-err"></p>
        <div class="row">${p.first ? '' : '<button class="btn ghost" data-act="cancelProfile">Annulla</button>'}<button class="btn big" data-act="saveProfile">${pr ? 'Salva' : 'Crea profilo'}</button></div>
      </div>`;
    },
  };

  SCR.profiles = {
    html: () => `<div class="center-screen">
      <h1 class="logo small-logo">Testolina</h1>
      <h2>Chi gioca oggi?</h2>
      <div class="profile-list">${data().profiles.map((p) => `<button class="profile" data-act="pickProfile" data-id="${p.id}"><span class="p-av">${p.avatar}</span><b>${esc(p.name)}</b><small>${p.age >= 12 ? '12+' : p.age} anni</small></button>`).join('')}</div>
      <button class="parent-link" data-act="parent">🔒 Area genitori</button>
    </div>`,
  };

  function worldCard(p, id) {
    const w = world(id), wp = WP(p, id);
    const pct = Math.round((wp.level / 6) * 100);
    return `<button class="world-card" style="--c:${w.color}" data-act="openWorld" data-w="${id}">
      <span class="w-icon">${w.icon}</span><span class="w-name">${w.name}</span>
      <span class="w-prog">Grado ${T.GRADES[Math.min(wp.grade, 4)]} · ${wp.level < 5 ? `livello ${wp.level + 1}` : 'Sfida finale!'}</span>
      <span class="w-bar"><i style="width:${pct}%"></i></span></button>`;
  }

  SCR.home = {
    html: () => {
      const p = cur;
      T.pet.decay(p);
      const pt = T.pet.active(p);
      const left = T.secondsLeft(p);
      const m = missionFor(p);
      const done = missionDone(p);
      return `<header class="topbar">
          <button class="avatar-btn" data-act="profiles" aria-label="Cambia giocatore">${p.avatar}</button>
          <div class="hello">Ciao, <b>${esc(p.name)}</b>!</div>
          <div class="stars-pill">⭐ <b>${p.stars}</b></div>
        </header>
        ${energyHTML(p)}
        <button class="pet-card" data-act="openPet">
          ${T.petHTML(pt, pt ? T.pet.mood(pt) : null, 'small')}
          <div class="bubble">${pt ? esc(T.pet.line(pt, false, Math.ceil(left / 60))) : 'Dentro questo uovo c’è un amico! Completa il tuo primo livello per farlo nascere 🥚'}</div>
        </button>
        <div class="mission ${done ? 'done' : ''}">
          <span class="m-emo">${m[1]}</span>
          <div><small>Missione nel mondo reale</small><b>${esc(m[2])}</b></div>
          ${done ? '<span class="m-ok">✅ +10⭐</span>' : '<button class="btn small" data-act="missionDone">Fatto!</button>'}
        </div>
        <h2 class="section-title">I tuoi mondi</h2>
        <div class="worlds">${p.goals.map((id) => worldCard(p, id)).join('')}</div>
        <button class="parent-link" data-act="parent">🔒 Area genitori</button>`;
    },
  };

  function levelState(p, w, i) {
    const wp = WP(p, w);
    if (!T.store.licensed() && (wp.grade > 0 || i >= T.CONFIG.demoLevels)) return 'demo';
    if (i < wp.level) return 'done';
    if (i === wp.level) return 'current';
    return 'locked';
  }
  SCR.world = {
    html: ({ w }) => {
      const p = cur, W = world(w), wp = WP(p, w);
      const nodes = [0, 1, 2, 3, 4, 5].map((i) => {
        const s = levelState(p, w, i);
        const st = wp.stars[i] || 0;
        const label = i === 5 ? '🏆' : s === 'demo' ? '🔒' : i + 1;
        return `<div class="node-wrap n${i}"><button class="node ${s} ${i === 5 ? 'boss' : ''}" data-act="startLevel" data-l="${i}" aria-label="Livello ${i + 1}">${label}</button>
          <div class="node-stars">${i < 5 && s === 'done' ? '★'.repeat(st) + '☆'.repeat(3 - st) : i === 5 ? 'Sfida' : ''}</div></div>`;
      }).join('');
      return `<header class="topbar"><button class="back" data-act="home" aria-label="Indietro">‹</button><h1 class="w-title">${W.icon} ${W.name}</h1><div class="stars-pill">⭐ <b>${p.stars}</b></div></header>
        ${energyHTML(p, true)}
        <p class="grade-line" style="--c:${W.color}">Grado <b>${T.GRADES[Math.min(wp.grade, 4)]}</b> · ${W.goal}</p>
        <div class="path" style="--c:${W.color}">${nodes}</div>
        ${!T.store.licensed() ? '<p class="demo-note">🔒 Gli altri livelli si sbloccano con la versione completa.<br>Chiedi a mamma o papà!</p>' : '<p class="muted center small">Supera la Sfida finale per salire di grado e conquistare un nuovo amico!</p>'}`;
    },
  };

  // ============================================================ GIOCO
  function startLevel(w, i) {
    const p = cur, wp = WP(p, w);
    const band = bandOf(p, w);
    G = { world: w, level: i, boss: i >= 5, band, rounds: T.buildLevel(w, band, i, { mic: T.mic.available() }), i: 0, results: [], earnedRounds: 0, grade: wp.grade };
    go('play');
  }
  SCR.play = {
    html: () => `<div class="play-top">
        <button class="x" data-act="quit" aria-label="Esci">✕</button>
        <div class="dots" id="dots"></div>
        ${G.boss ? '<span class="boss-tag">🏆 Sfida</span>' : `<span class="stars-pill sm">⭐ <b id="starcount">${cur.stars}</b></span>`}
      </div>
      ${energyHTML(cur, true)}
      <div id="stage" class="stage"></div>
      <div id="fb" class="fb"></div>`,
    mount: () => renderRound(),
  };
  function paintDots() {
    const d = $('#dots');
    if (d) d.innerHTML = G.rounds.map((_, i) => `<i class="${i < G.i ? (G.results[i] ? 'ok' : 'ko') : i === G.i ? 'cur' : ''}"></i>`).join('');
  }
  function renderRound() {
    clearTimers();
    T.voice.stop();
    G.miss = 0; G.locked = false;
    G.round = G.rounds[G.i];
    G.token = {};
    paintDots();
    $('#fb').innerHTML = '';
    const r = G.round;
    ({ quiz: renderQuiz, tiles: renderTiles, hangman: renderHangman, memory: renderMemory, simon: renderSimon, speak: renderSpeak })[r.kind](r);
  }
  const promptHTML = (r) => `<div class="prompt"><button class="say" data-act="sayPrompt" aria-label="Leggi la consegna">🔊</button><span>${esc(r.prompt)}</span></div>`;
  function introSpeak(r) {
    T.voice.stop();
    if (G.band <= 1) T.voice.speak(r.prompt, 'it');
    if (r.autoSpeak && r.speak) T.voice.speak(r.speak.text, r.speak.lang, { rate: 0.85 });
    if (r.autoSpeak && r.kind === 'speak') T.voice.speak(r.text, r.lang, { rate: 0.85 });
  }
  const GOOD = ['Bravissimo!', 'Fantastico!', 'Grande!', 'Perfetto!', 'Che campione!', 'Super!', 'Esatto!'];
  const MEH = ['Ci sei quasi! La prossima andrà meglio 💪', 'Ottimo tentativo!', 'Sbagliando si impara!', 'Non mollare, stai migliorando!'];

  function record(r, ok) {
    const p = cur;
    const s = (p.stats.subj[r.subj] = p.stats.subj[r.subj] || { ok: 0, ko: 0 });
    const d = T.day(p);
    if (ok) { s.ok++; d.ok++; } else { s.ko++; d.ko++; }
    if (!ok) {
      p.stats.mistakes.unshift({ l: r.label, s: r.subj, d: T.today() });
      p.stats.mistakes = p.stats.mistakes.slice(0, 40);
    }
    save();
  }
  function finishRound(ok, msg) {
    if (G.results[G.i] !== undefined) return;
    G.results[G.i] = ok;
    G.locked = true;
    record(G.round, ok);
    if (ok) {
      cur.stars++; G.earnedRounds++;
      const sc = $('#starcount'); if (sc) sc.textContent = cur.stars;
      T.sfx.good();
    }
    const text = msg || (ok ? T.pick(GOOD) : T.pick(MEH));
    $('#fb').innerHTML = `<div class="fb-in ${ok ? 'good' : 'meh'}"><span>${ok ? '⭐ ' : ''}${esc(text)}</span><button class="btn big" data-act="next">Avanti ▶</button></div>`;
    if (G.band <= 1) T.voice.speak(text.replace(/[💪⭐]/g, ''), 'it');
    paintDots();
  }
  A.next = () => {
    if (G.results[G.i] === undefined) return;
    G.i++;
    if (G.i >= G.rounds.length) endLevel(); else renderRound();
  };
  A.quit = async () => {
    if (await confirmBox('Vuoi uscire dal livello? I progressi di questo livello non verranno salvati.', 'Esci', 'Continua a giocare')) go('world', { w: G.world });
  };
  A.sayPrompt = () => T.voice.speak(G.round.prompt, 'it');
  A.sayTarget = () => {
    const r = G.round;
    T.voice.stop();
    if (r.kind === 'speak') T.voice.speak(r.text, r.lang, { rate: 0.85 });
    else if (r.speak) T.voice.speak(r.speak.text, r.speak.lang, { rate: 0.85 });
  };

  // ---------- QUIZ ----------
  function optHTML(r, o) {
    switch (r.optType) {
      case 'emoji': return `<span class="o-emo">${o}</span>`;
      case 'color': return `<span class="o-swatch" style="background:${o}"></span>`;
      case 'svg': return o;
      case 'group': return `<span class="o-group">${o}</span>`;
      case 'num': return `<span class="o-num">${esc(o)}${r.suffix || ''}</span>`;
      case 'letter': return `<span class="o-letter">${esc(o)}</span>`;
      default: return `<span class="o-text">${esc(o)}</span>`;
    }
  }
  function renderQuiz(r) {
    const stage = $('#stage');
    const body = `${promptHTML(r)}
      ${r.text ? `<div class="story">${esc(r.text)}</div>` : ''}
      ${r.bigHtml ? `<div class="big">${r.bigHtml}</div>` : ''}
      ${r.speak ? `<button class="btn listen" data-act="sayTarget">${r.listenLabel || '🔊 Ascolta'}</button>` : ''}
      <div class="opts t-${r.optType} n${r.options.length}">${r.options.map((o, i) => `<button class="opt" data-act="answer" data-i="${i}">${optHTML(r, o)}</button>`).join('')}</div>`;
    if (r.flash) {
      const tok = G.token;
      stage.innerHTML = `<div class="prompt"><span>Guarda bene e ricorda! 👀</span></div><div class="flash">${r.flash.items.map((e) => `<span>${e}</span>`).join('')}</div><div class="flash-bar"><i style="animation-duration:${r.flash.ms}ms"></i></div>`;
      if (G.band <= 1) T.voice.speak('Guarda bene e ricorda!', 'it');
      later(() => { if (G.token !== tok) return; stage.innerHTML = body; introSpeak(r); }, r.flash.ms);
      return;
    }
    stage.innerHTML = body;
    introSpeak(r);
  }
  A.answer = (el) => {
    if (G.locked) return;
    const r = G.round, i = +el.dataset.i;
    if (i === r.answer) {
      el.classList.add('ok');
      if (r.sayOnCorrect) T.voice.speak(r.sayOnCorrect.text, r.sayOnCorrect.lang);
      finishRound(G.miss === 0);
    } else {
      el.classList.add('ko');
      el.disabled = true;
      G.miss++;
      T.sfx.bad();
      if (G.miss >= 2 || r.options.length <= 2) {
        const okEl = document.querySelector(`.opt[data-i="${r.answer}"]`);
        if (okEl) okEl.classList.add('ok', 'reveal');
        finishRound(false, 'Ecco la risposta giusta! La prossima volta la saprai 💪');
      }
    }
  };

  // ---------- TESSERE (riordina) ----------
  function renderTiles(r) {
    G.t = { slots: Array(r.answer.length).fill(null), used: r.pieces.map(() => false), miss: 0, bad: null, reveal: false, win: false };
    drawTiles();
    introSpeak(r);
  }
  function drawTiles() {
    const r = G.round, st = G.t;
    $('#stage').innerHTML = `${promptHTML(r)}
      ${r.bigHtml ? `<div class="big">${r.bigHtml}</div>` : ''}
      ${r.speak ? '<button class="btn listen" data-act="sayTarget">🔊 Ascolta</button>' : ''}
      <div class="slots ${r.words ? 'words' : ''} ${r.small ? 'small' : ''}">${st.slots.map((pi, s) => {
        const txt = st.reveal ? r.answer[s] : pi == null ? '' : r.pieces[pi];
        const cls = st.reveal || st.win ? 'ok' : st.bad && st.bad.includes(s) ? 'ko' : pi == null ? 'empty' : '';
        return `<button class="slot ${cls}" data-act="slot" data-s="${s}">${esc(txt)}</button>`;
      }).join('')}</div>
      <div class="pool ${r.words ? 'words' : ''}">${r.pieces.map((p, i) => `<button class="tile ${st.used[i] ? 'used' : ''}" data-act="tile" data-i="${i}" ${st.used[i] ? 'disabled' : ''}>${esc(p)}</button>`).join('')}</div>`;
  }
  A.tile = (el) => {
    const st = G.t, r = G.round, i = +el.dataset.i;
    if (G.locked || st.bad || st.used[i]) return;
    const s = st.slots.indexOf(null);
    if (s < 0) return;
    st.slots[s] = i; st.used[i] = true;
    T.sfx.tap();
    if (st.slots.indexOf(null) < 0) {
      const bad = st.slots.map((pi, k) => (r.pieces[pi] !== r.answer[k] ? k : -1)).filter((k) => k >= 0);
      if (!bad.length) { st.win = true; drawTiles(); finishRound(st.miss === 0); return; }
      st.miss++; st.bad = bad; T.sfx.bad(); drawTiles();
      const tok = G.token;
      later(() => {
        if (G.token !== tok) return;
        bad.forEach((k) => { st.used[st.slots[k]] = false; st.slots[k] = null; });
        st.bad = null;
        if (st.miss >= 3) { st.reveal = true; drawTiles(); finishRound(false, 'Ecco la soluzione! La prossima volta ce la fai 💪'); } else drawTiles();
      }, 850);
      return;
    }
    drawTiles();
  };
  A.slot = (el) => {
    const st = G.t, s = +el.dataset.s;
    if (G.locked || st.bad || st.slots[s] == null) return;
    st.used[st.slots[s]] = false; st.slots[s] = null;
    drawTiles();
  };

  // ---------- INDOVINA LA PAROLA (palloncini) ----------
  function renderHangman(r) {
    G.h = { g: new Set(), lives: 6, miss: 0, over: false };
    if (G.band <= 2) G.h.g.add(r.word[0]);
    drawHang();
    if (G.band <= 1) T.voice.speak(r.prompt, 'it');
  }
  function drawHang() {
    const r = G.round, h = G.h;
    const keys = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    $('#stage').innerHTML = `${promptHTML(r)}
      <div class="big"><span class="emo-big">${r.hint}</span></div>
      <div class="balloons">${'<span>🎈</span>'.repeat(h.lives)}${'<span class="pop">💨</span>'.repeat(6 - h.lives)}</div>
      <div class="hang-word">${[...r.word].map((ch) => `<span class="hl ${h.g.has(ch) ? 'on' : ''} ${h.over && !h.g.has(ch) ? 'miss' : ''}">${h.g.has(ch) || h.over ? ch : ''}</span>`).join('')}</div>
      <div class="keys">${keys.map((k) => `<button class="key ${h.g.has(k) ? (r.word.includes(k) ? 'k-ok' : 'k-ko') : ''}" data-act="key" data-k="${k}" ${h.g.has(k) || h.over ? 'disabled' : ''}>${k}</button>`).join('')}</div>`;
  }
  A.key = (el) => {
    const r = G.round, h = G.h, k = el.dataset.k;
    if (G.locked || h.g.has(k)) return;
    h.g.add(k);
    if (r.word.includes(k)) {
      T.sfx.tap();
      if ([...r.word].every((ch) => h.g.has(ch))) {
        drawHang();
        T.voice.speak(r.word.toLowerCase(), r.lang);
        finishRound(h.miss <= 2, h.miss <= 2 ? 'Parola indovinata! 🎉' : 'Indovinata! Prova a sbagliare meno lettere 😉');
        return;
      }
    } else {
      h.lives--; h.miss++; T.sfx.bad();
      if (h.lives <= 0) { h.over = true; drawHang(); finishRound(false, `La parola era ${r.word}. Ritenta!`); return; }
    }
    drawHang();
  };

  // ---------- MEMORY ----------
  function renderMemory(r) {
    G.m = { cards: T.shuffle([...r.pairs, ...r.pairs]).map((e) => ({ e, open: false, done: false })), sel: [], miss: 0, busy: false };
    drawMemory();
    if (G.band <= 1) T.voice.speak(r.prompt, 'it');
  }
  function drawMemory() {
    const m = G.m, n = m.cards.length;
    const cols = n <= 6 ? 3 : n <= 8 ? 4 : n <= 12 ? 4 : 4;
    $('#stage').innerHTML = `${promptHTML(G.round)}<div class="mem-grid c${cols}">${m.cards.map((c, i) => `<button class="mcard ${c.open || c.done ? 'open' : ''} ${c.done ? 'done' : ''}" data-act="card" data-i="${i}"><span>${c.open || c.done ? c.e : ''}</span></button>`).join('')}</div><p class="muted center">Errori: ${m.miss}</p>`;
  }
  A.card = (el) => {
    const m = G.m, i = +el.dataset.i, c = m.cards[i];
    if (G.locked || m.busy || c.open || c.done) return;
    c.open = true; m.sel.push(i); T.sfx.tap();
    if (m.sel.length === 2) {
      const [a, b] = m.sel.map((k) => m.cards[k]);
      if (a.e === b.e) {
        a.done = b.done = true; m.sel = [];
        if (m.cards.every((x) => x.done)) { drawMemory(); finishRound(m.miss <= G.round.pairs.length, 'Tutte le coppie trovate! 🧠'); return; }
      } else {
        m.busy = true; m.miss++;
        const tok = G.token;
        later(() => { if (G.token !== tok) return; a.open = b.open = false; m.sel = []; m.busy = false; drawMemory(); }, 850);
      }
    }
    drawMemory();
  };

  // ---------- SEQUENZA DI COLORI ----------
  function renderSimon(r) {
    G.s = { seq: Array.from({ length: r.length }, () => T.rnd(0, 3)), pos: 0, attempt: 1, phase: 'watch' };
    $('#stage').innerHTML = `${promptHTML(r)}<p class="simon-status" id="sstat"></p><div class="simon">${[0, 1, 2, 3].map((i) => `<button class="spad p${i}" data-act="pad" data-i="${i}" aria-label="Colore ${i + 1}"></button>`).join('')}</div>`;
    if (G.band <= 1) T.voice.speak(r.prompt, 'it');
    later(playSimon, 1200);
  }
  function lightPad(i) {
    const el = document.querySelector(`.spad.p${i}`);
    if (!el) return;
    el.classList.add('lit'); T.sfx.pad(i);
    setTimeout(() => el.classList.remove('lit'), 380);
  }
  function playSimon() {
    const s = G.s, tok = G.token, gap = G.band === 0 ? 850 : 700;
    s.phase = 'watch'; s.pos = 0;
    $('#sstat').textContent = 'Guarda bene… 👀';
    s.seq.forEach((p, k) => later(() => { if (G.token === tok) lightPad(p); }, k * gap));
    later(() => { if (G.token !== tok) return; s.phase = 'input'; $('#sstat').textContent = 'Tocca tu! 👆'; }, s.seq.length * gap);
  }
  A.pad = (el) => {
    const s = G.s, i = +el.dataset.i;
    if (G.locked || s.phase !== 'input') return;
    lightPad(i);
    if (i === s.seq[s.pos]) {
      s.pos++;
      if (s.pos === s.seq.length) { s.phase = 'done'; finishRound(s.attempt === 1, s.attempt === 1 ? 'Memoria di ferro! 🧠' : 'Ce l’hai fatta al secondo tentativo!'); }
    } else {
      T.sfx.bad();
      if (s.attempt === 1) {
        s.attempt = 2; s.phase = 'watch';
        $('#sstat').textContent = 'Ops! Riguardiamola insieme…';
        later(playSimon, 1100);
      } else { s.phase = 'done'; finishRound(false); }
    }
  };

  // ---------- LETTURA AD ALTA VOCE ----------
  function renderSpeak(r) {
    G.sp = { tries: 0, listening: false };
    $('#stage').innerHTML = `${promptHTML(r)}
      <div class="big">${r.display}</div>
      <div class="speak-row"><button class="btn ghost" data-act="sayTarget">🔊 Ascolta</button><button class="btn mic" id="micbtn" data-act="mic">🎤 ${r.autoSpeak ? 'Ripeti tu' : 'Leggi tu'}</button></div>
      <p class="heard" id="heard"></p>
      <button class="link" data-act="skipSpeak">Il microfono non funziona? Gioca senza</button>`;
    introSpeak(r);
  }
  A.mic = () => {
    const r = G.round, sp = G.sp;
    if (G.locked || sp.listening) return;
    T.voice.stop();
    sp.listening = true;
    const btn = $('#micbtn');
    btn.classList.add('listening'); btn.textContent = '👂 Ti ascolto…';
    const tok = G.token;
    const reset = () => { sp.listening = false; const b = $('#micbtn'); if (b) { b.classList.remove('listening'); b.textContent = '🎤 Riprova'; } };
    T.mic.listen(r.lang, (alts) => {
      if (G.token !== tok) return;
      reset();
      const best = Math.max(...alts.map((a) => T.similar(a, r.text)));
      const thr = r.text.split(' ').length > 2 ? 0.55 : 0.6;
      $('#heard').textContent = `Ho sentito: «${alts[0]}»`;
      if (best >= thr) { finishRound(sp.tries <= 1, sp.tries === 0 ? 'Letto benissimo! 🗣️' : 'Bravo, ce l’hai fatta!'); return; }
      sp.tries++;
      T.sfx.bad();
      if (sp.tries >= 3) finishRound(false, 'Bravissimo per averci provato! Ascolta ancora e la prossima volta andrà meglio.');
      else $('#heard').textContent += ' — Quasi! Ascolta e riprova 💪';
    }, (err) => {
      if (G.token !== tok) return;
      reset();
      if (err === 'not-allowed' || err === 'service-not-allowed' || err === 'start') {
        T.mic.blocked = true;
        toast('Microfono non disponibile: passo alla versione senza voce');
        G.rounds[G.i] = r.fallback; renderRound();
      } else if (err === 'no-speech') $('#heard').textContent = 'Non ho sentito niente: parla un po’ più forte e vicino al telefono.';
      else $('#heard').textContent = 'Non ho capito bene, riprova!';
    });
  };
  A.skipSpeak = () => { T.mic.blocked = true; G.rounds[G.i] = G.round.fallback; renderRound(); };

  // ---------- FINE LIVELLO ----------
  function endLevel() {
    const p = cur, n = G.rounds.length, ok = G.results.filter(Boolean).length, wp = WP(p, G.world);
    const res = { ok, n, boss: G.boss, w: G.world, level: G.level, roundStars: G.earnedRounds };
    T.day(p).levels++;
    if (!G.boss) {
      res.stars = ok === n ? 3 : ok >= n - 2 ? 2 : 1;
      wp.stars[G.level] = Math.max(wp.stars[G.level] || 0, res.stars);
      if (G.level === wp.level) wp.level = Math.min(5, wp.level + 1);
      res.earned = res.stars * 2;
    } else {
      res.pass = ok >= Math.ceil(n * 0.75);
      if (res.pass) {
        res.earned = 15;
        p.bosses.push({ w: G.world, g: wp.grade, d: T.today() });
        res.grade = wp.grade;
        wp.grade++; wp.level = 0; wp.stars = [];
        res.newPet = T.pet.unlockNext(p);
        if (!res.newPet) res.earned += 15;
      } else res.earned = 3;
    }
    p.stars += res.earned;
    res.hatched = T.pet.hatchIfNeeded(p);
    const pt = T.pet.active(p);
    if (pt) pt.joy = Math.min(100, pt.joy + 10);
    save();
    go('result', res);
  }
  SCR.result = {
    html: (r) => {
      const W = world(r.w);
      let head;
      if (r.boss) head = r.pass ? '<div class="trophy">🏆</div><h1>Sfida superata!</h1>' : '<div class="trophy">💪</div><h1>Quasi!</h1>';
      else head = `<div class="big-stars">${'<span class="on">★</span>'.repeat(r.stars)}${'<span>★</span>'.repeat(3 - r.stars)}</div><h1>${r.stars === 3 ? 'Perfetto!' : r.stars === 2 ? 'Molto bene!' : 'Livello completato!'}</h1>`;
      const pet = (sp, title, sub) => `<div class="reward">${T.petHTML({ sp: sp.id }, 'happy', 'big')}<h2>${title}</h2><p>${sub}</p></div>`;
      return `<div class="center-screen result">
        ${head}
        <p class="score">${r.ok} risposte giuste su ${r.n}</p>
        <div class="earned">+${r.earned + r.roundStars} ⭐</div>
        ${r.boss && !r.pass ? `<p class="muted">Per superare la Sfida servono ${Math.ceil(r.n * 0.75)} risposte giuste su ${r.n}. Ripassa i livelli e riprova: ce la puoi fare!</p>` : ''}
        ${r.boss && r.pass ? `<p>Ora sei al grado <b>${T.GRADES[Math.min(r.grade + 1, 4)]}</b> nel ${W.name}! 🎖️<br><small class="muted">Il genitore può stampare il tuo diploma.</small></p>` : ''}
        ${r.hatched ? pet(r.hatched, `Il tuo uovo si è schiuso! È nato ${r.hatched.name}!`, 'Prenditene cura: usa le stelle per dargli da mangiare.') : ''}
        ${r.newPet ? pet(r.newPet, `Nuovo amico: ${r.newPet.name}!`, 'Lo trovi nella tua collezione di cuccioli.') : ''}
        <div class="row">
          ${!(r.boss && r.pass) ? '<button class="btn ghost" data-act="replay">↻ Rigioca</button>' : ''}
          <button class="btn big" data-act="afterResult">Continua ▶</button>
        </div>
      </div>`;
    },
    mount: (r) => { if (!r.boss || r.pass) T.sfx.win(); if (G.band <= 1) T.voice.speak(r.boss ? (r.pass ? 'Sfida superata!' : 'Quasi! Riprova!') : 'Livello completato!', 'it'); },
  };
  A.afterResult = () => { if (!checkLimits()) go('world', { w: P.w }); };
  A.replay = () => { if (!checkLimits()) startLevel(P.w, P.level); };

  // ============================================================ CUCCIOLO
  SCR.pet = {
    html: (o) => {
      const p = cur;
      T.pet.decay(p);
      const pt = T.pet.active(p);
      if (!pt) {
        return `<header class="topbar"><button class="back" data-act="home">‹</button><h1>Il mio cucciolo</h1><div class="stars-pill">⭐ <b>${p.stars}</b></div></header>
          <div class="pet-stage">${T.petHTML(null, null, 'big wobble')}<div class="bubble">Completa il tuo primo livello e l’uovo si schiuderà! 🥚</div></div>
          <button class="btn big block" data-act="home">Vai ai mondi</button>`;
      }
      const sp = T.PETS.find((s) => s.id === pt.sp);
      const mood = T.pet.mood(pt);
      const owned = new Set(p.pets.map((x) => x.sp));
      return `<header class="topbar"><button class="back" data-act="home">‹</button><h1>${sp.name}</h1><div class="stars-pill">⭐ <b>${p.stars}</b></div></header>
        <div class="pet-stage">${T.petHTML(pt, mood, 'big ' + (o.anim || ''))}<div class="bubble">${esc(o.say || T.pet.line(pt, false))}</div></div>
        <div class="meters">
          <div class="meter"><span>🍎 Pancia</span><div class="bar"><i style="width:${Math.round(pt.food)}%"></i></div></div>
          <div class="meter"><span>😊 Allegria</span><div class="bar joy"><i style="width:${Math.round(pt.joy)}%"></i></div></div>
        </div>
        <div class="pet-actions"><button class="btn ghost" data-act="cuddle">🤗 Coccole</button><button class="btn ghost" data-act="playPet">🎾 Gioca</button></div>
        <h3 class="shop-title">Pappa</h3>
        <div class="shop">${T.SHOP.food.map((f) => `<button class="shop-item" data-act="feed" data-id="${f.id}"><span>${f.e}</span><small>${f.cost} ⭐</small></button>`).join('')}</div>
        <h3 class="shop-title">Accessori</h3>
        <div class="shop">${T.SHOP.acc.map((a) => { const has = p.owned.includes(a.id); const on = pt.acc === a.id; return `<button class="shop-item ${on ? 'on' : ''}" data-act="acc" data-id="${a.id}"><span>${a.e}</span><small>${on ? 'Togli' : has ? 'Metti' : a.cost + ' ⭐'}</small></button>`; }).join('')}</div>
        <h3 class="shop-title">La tua collezione (${owned.size}/${T.PETS.length})</h3>
        <div class="collection">${T.PETS.map((s) => {
          const idx = p.pets.findIndex((x) => x.sp === s.id);
          return idx >= 0 ? `<button class="coll ${idx === p.activePet ? 'on' : ''}" data-act="choosePet" data-i="${idx}">${T.petSVG(s.id, 'normal')}<small>${s.name}</small></button>` : '<div class="coll locked"><span>?</span><small>???</small></div>';
        }).join('')}</div>
        <p class="muted center small">Supera la Sfida finale di un mondo per conquistare un nuovo amico!</p>`;
    },
  };
  const petAct = (anim, say) => go('pet', { anim, say });
  A.openPet = () => go('pet');
  A.feed = (el) => {
    const f = T.SHOP.food.find((x) => x.id === el.dataset.id), pt = T.pet.active(cur);
    if (pt.food >= 98) return petAct('wiggle', 'Sono pieno! Grazie 😋');
    if (cur.stars < f.cost) return petAct('', `Ti servono ${f.cost} stelle. Gioca un livello per guadagnarle!`);
    cur.stars -= f.cost;
    pt.food = Math.min(100, pt.food + f.food); pt.joy = Math.min(100, pt.joy + f.joy);
    save(); T.sfx.good();
    petAct('bounce', T.pick(['Gnam gnam! Buonissimo!', 'Grazie! Che bontà!', 'Mmm, che buono! 😋']));
  };
  A.cuddle = () => { const pt = T.pet.active(cur); pt.joy = Math.min(100, pt.joy + 5); save(); T.sfx.tap(); petAct('wiggle', T.pick(['Che belle coccole! 🥰', 'Ti voglio bene!', 'Hihi, mi fai il solletico!'])); };
  A.playPet = () => { const pt = T.pet.active(cur); pt.joy = Math.min(100, pt.joy + 10); pt.food = Math.max(10, pt.food - 3); save(); T.sfx.tap(); petAct('jump', T.pick(['Evviva! Che divertimento!', 'Ancora, ancora!', 'Giocare insieme è bellissimo!'])); };
  A.acc = (el) => {
    const a = T.SHOP.acc.find((x) => x.id === el.dataset.id), pt = T.pet.active(cur);
    if (pt.acc === a.id) { pt.acc = null; save(); return petAct('', 'Come sto senza?'); }
    if (!cur.owned.includes(a.id)) {
      if (cur.stars < a.cost) return petAct('', `Ti servono ${a.cost} stelle per questo accessorio.`);
      cur.stars -= a.cost; cur.owned.push(a.id);
    }
    pt.acc = a.id; save(); T.sfx.good();
    petAct('bounce', 'Come sto? Sono bellissimo! ✨');
  };
  A.choosePet = (el) => { cur.activePet = +el.dataset.i; save(); petAct('bounce', 'Eccomi! Giochiamo insieme?'); };

  // ============================================================ PAUSA E FINE TEMPO
  SCR.brk = {
    html: () => {
      const b = T.pick(T.DATA.breaks);
      return `<div class="center-screen break">
        <div class="break-emo">${b[0]}</div>
        <h1>Pausa ricarica!</h1>
        <p class="task">${esc(b[1])}</p>
        <div class="countdown" id="cd">60</div>
        <p class="tip">💡 Lo sapevi? ${esc(T.pick(T.DATA.tips))}</p>
        <button class="btn big hidden" id="resume" data-act="endBreak">Riprendi a giocare ▶</button>
        <button class="link" data-act="skipBreak">Salta la pausa (genitore)</button>
      </div>`;
    },
    mount: () => {
      const task = $('.task').textContent;
      T.voice.speak('Pausa ricarica! ' + task, 'it');
      let n = 60;
      const tick = () => {
        n--;
        const cd = $('#cd'); if (!cd) return;
        cd.textContent = n;
        if (n <= 0) { cd.textContent = '✓'; $('#resume').classList.remove('hidden'); T.sfx.win(); sess = 0; return; }
        later(tick, 1000);
      };
      later(tick, 1000);
    },
  };
  A.endBreak = () => { sess = 0; go('home'); };
  A.skipBreak = async () => { if (await askPin('Saltare la pausa?')) { sess = 0; go('home'); } };

  SCR.timeup = {
    html: () => {
      const p = cur, pt = T.pet.active(p), m = missionFor(p);
      return `<div class="center-screen timeup">
        ${T.petHTML(pt, 'sleep', 'big')}
        <h1>Energia finita per oggi!</h1>
        <p>Hai giocato e imparato tantissimo. ${pt ? 'Il tuo cucciolo va a dormire…' : ''} Ora è il momento di staccare gli occhi dallo schermo!</p>
        ${missionDone(p) ? '' : `<div class="mission-box">${m[1]} <b>Missione di oggi:</b> ${esc(m[2])}</div>`}
        <button class="btn big" data-act="bye">Ho capito 👍</button>
        <button class="link" data-act="addTime">Genitore: aggiungi 10 minuti</button>
      </div>`;
    },
    mount: () => T.voice.speak('Energia finita per oggi! Ora è il momento di giocare lontano dallo schermo.', 'it'),
  };
  A.bye = () => { cur = null; go('profiles'); };
  A.addTime = async () => {
    if (!(await askPin('Aggiungere 10 minuti?'))) return;
    addBonus(cur, 10);
    go('home');
  };
  function addBonus(p, min) {
    if (!p.bonus || p.bonus.date !== T.today()) p.bonus = { date: T.today(), min: 0 };
    p.bonus.min += min;
    save();
  }

  // ============================================================ AZIONI BAMBINO
  A.home = () => { if (!checkLimits()) go('home'); };
  A.profiles = () => { cur = null; go('profiles'); };
  A.pickProfile = (el) => {
    cur = data().profiles.find((p) => p.id === el.dataset.id);
    if (!checkLimits()) go('home');
  };
  A.openWorld = (el) => { if (!checkLimits()) go('world', { w: el.dataset.w }); };
  A.startLevel = (el) => {
    const i = +el.dataset.l, s = levelState(cur, P.w, i);
    if (s === 'demo') return toast('Questo livello fa parte della versione completa. Chiedi a un genitore!');
    if (s === 'locked') return toast(i === 5 ? 'Completa prima tutti i livelli per affrontare la Sfida!' : 'Completa prima il livello precedente!');
    if (!checkLimits()) startLevel(P.w, i);
  };
  A.missionDone = async () => {
    if (!(await askPin('Un genitore conferma la missione?'))) return;
    confirmMission(cur);
    go('home');
    toast('Missione compiuta! +10 ⭐');
  };
  function confirmMission(p) {
    p.mission = { date: T.today(), done: true };
    p.stars += 10;
    const pt = T.pet.active(p);
    if (pt) pt.joy = Math.min(100, pt.joy + 15);
    save();
  }

  // ============================================================ SETUP
  A.startSetup = () => go('setupPin');
  A.savePin = () => {
    const a = $('#pin1').value, b = $('#pin2').value;
    if (!/^\d{4}$/.test(a)) { $('#pin-err').textContent = 'Il PIN deve avere 4 cifre.'; return; }
    if (a !== b) { $('#pin-err').textContent = 'I due PIN non coincidono.'; return; }
    data().pin = a; save();
    go('profileForm', { first: true });
  };
  A.saveProfile = () => {
    const name = $('#f-name').value.trim();
    const age = +(document.querySelector('input[name=age]:checked') || {}).value;
    const avatar = (document.querySelector('input[name=av]:checked') || {}).value || T.AVATARS[0];
    const goals = [...document.querySelectorAll('input[name=goal]:checked')].map((x) => x.value);
    const limit = +$('#f-limit').value, breakEvery = +$('#f-break').value;
    const err = (m) => { $('#f-err').textContent = m; };
    if (!name) return err('Scrivi il nome del bambino.');
    if (!age) return err('Scegli l’età.');
    if (!goals.length) return err('Scegli almeno un obiettivo.');
    if (P.id) {
      Object.assign(data().profiles.find((x) => x.id === P.id), { name, age, avatar, goals, limit, breakEvery });
    } else {
      data().profiles.push(T.newProfile({ name, age, avatar, goals, limit, breakEvery }));
    }
    save();
    if (P.first) { toast('Tutto pronto! Passa il dispositivo al bambino 🙂'); go('profiles'); } else go('parent', { tab: 'profili' });
  };
  A.cancelProfile = () => go('parent', { tab: 'profili' });

  // ============================================================ AREA GENITORI
  A.parent = async () => {
    if (await askPin('Area genitori')) { cur = null; go('parent', { tab: 'riepilogo' }); }
  };
  A.exitParent = () => go(data().profiles.length ? 'profiles' : 'profileForm', { first: !data().profiles.length });
  A.tab = (el) => go('parent', { tab: el.dataset.tab, pid: P.pid });
  A.pickChild = (el) => go('parent', { tab: 'riepilogo', pid: el.dataset.id });

  const SUBJ = { lettura: '📖 Lettura', italiano: '✏️ Italiano', inglese: '🌍 Inglese', matematica: '🔢 Matematica', logica: '🧩 Logica', memoria: '🧠 Memoria' };
  function suggestions(p) {
    const out = [];
    Object.entries(p.stats.subj).forEach(([s, v]) => {
      const tot = v.ok + v.ko, acc = tot ? v.ok / tot : 0;
      if (tot >= 6 && acc < 0.65) out.push(`In <b>${SUBJ[s]}</b> le risposte giuste sono il ${Math.round(acc * 100)}%. Fategli rigiocare i livelli già superati: ripetere consolida. Guardate insieme la lista “Da ripassare”.`);
      if (tot >= 15 && acc >= 0.9) out.push(`<b>${esc(p.name)}</b> va fortissimo in <b>${SUBJ[s]}</b> (${Math.round(acc * 100)}%)! Incoraggiatelo/a ad affrontare la Sfida finale.`);
    });
    const days = Object.keys(p.stats.days).sort();
    const last = days[days.length - 1];
    if (last && (Date.now() - new Date(last).getTime()) / 864e5 > 3) out.push('Nessuna attività negli ultimi giorni. Bastano 15 minuti al giorno per vedere progressi.');
    const unused = T.WORLDS.filter((w) => p.goals.includes(w.id) && !p.stats.subj[w.id]);
    if (unused.length && days.length) out.push(`Non ha ancora provato: ${unused.map((w) => w.icon + ' ' + w.goal).join(', ')}. Suggeriteglielo!`);
    if (!out.length) out.push('Tutto procede bene! Continuate così e ricordate di confermare le missioni nel mondo reale: sono il ponte tra schermo e vita vera.');
    return out;
  }
  function tabRiepilogo() {
    const ps = data().profiles;
    if (!ps.length) return '<p>Nessun profilo. Crea il primo dalla scheda “Bambini”.</p>';
    const p = ps.find((x) => x.id === P.pid) || ps[0];
    const d = T.day(p);
    const days = [...Array(7)].map((_, i) => { const dt = new Date(); dt.setDate(dt.getDate() - (6 - i)); const k = T.dateKey(dt); return { k, sec: (p.stats.days[k] || {}).sec || 0, lab: ['D', 'L', 'M', 'M', 'G', 'V', 'S'][dt.getDay()] }; });
    const maxSec = Math.max(p.limit * 75, ...days.map((x) => x.sec));
    const m = missionFor(p);
    const accToday = d.ok + d.ko ? Math.round((d.ok / (d.ok + d.ko)) * 100) + '%' : '—';
    return `${ps.length > 1 ? `<div class="chips child-chips">${ps.map((x) => `<button class="chip-btn ${x.id === p.id ? 'on' : ''}" data-act="pickChild" data-id="${x.id}">${x.avatar} ${esc(x.name)}</button>`).join('')}</div>` : ''}
      <div class="card">
        <h3>Oggi — ${esc(p.name)}</h3>
        <div class="kpis"><div><b>${minutes(d.sec)}</b><small>min su ${p.limit + T.bonusMin(p)}</small></div><div><b>${d.levels}</b><small>livelli</small></div><div><b>${accToday}</b><small>risposte giuste</small></div><div><b>${p.stars}</b><small>stelle</small></div></div>
        <div class="row wrap"><button class="btn small ghost" data-act="parentBonus" data-id="${p.id}">+10 minuti oggi</button>
        ${missionDone(p) ? '<span class="pill ok">✅ Missione di oggi completata</span>' : `<button class="btn small ghost" data-act="parentMission" data-id="${p.id}">Conferma missione: ${m[1]} ${esc(m[2])}</button>`}</div>
      </div>
      <div class="card"><h3>Tempo di gioco — ultimi 7 giorni</h3>
        <div class="chart"><div class="plot">${days.map((x) => `<div class="colbar" style="height:${Math.round((x.sec / maxSec) * 100)}%" title="${minutes(x.sec)} min"></div>`).join('')}<div class="limit-line" style="bottom:${Math.round(((p.limit * 60) / maxSec) * 100)}%"></div></div>
        <div class="labels">${days.map((x) => `<div><small>${x.lab}</small><small class="v">${minutes(x.sec)}′</small></div>`).join('')}</div></div>
        <p class="muted small">La linea tratteggiata è il limite giornaliero impostato (${p.limit} min).</p></div>
      <div class="card"><h3>Precisione per materia</h3>
        ${Object.keys(SUBJ).filter((s) => p.goals.includes(s) || p.stats.subj[s]).map((s) => { const v = p.stats.subj[s] || { ok: 0, ko: 0 }, t = v.ok + v.ko, a = t ? Math.round((v.ok / t) * 100) : 0; return `<div class="hbar"><span>${SUBJ[s]}</span><div class="bar"><i style="width:${a}%" class="${a < 65 ? 'low' : ''}"></i></div><b>${t ? a + '%' : '—'}</b></div>`; }).join('')}
      </div>
      <div class="card"><h3>Percorso nei mondi</h3>
        ${p.goals.map((w) => { const W = world(w), wp = WP(p, w); return `<div class="hbar"><span>${W.icon} ${W.name}</span><div class="bar"><i style="width:${Math.round((wp.level / 6) * 100)}%;background:${W.color}"></i></div><b>${T.GRADES[Math.min(wp.grade, 4)]} ${wp.level}/6</b></div>`; }).join('')}
      </div>
      <div class="card"><h3>💡 Consigli per te</h3><ul class="tips">${suggestions(p).map((s) => `<li>${s}</li>`).join('')}</ul></div>
      <div class="card"><h3>Da ripassare insieme</h3>${p.stats.mistakes.length ? `<ul class="mistakes">${p.stats.mistakes.slice(0, 10).map((x) => `<li><span>${SUBJ[x.s] || ''}</span> ${esc(x.l)} <small>${fmtDate(x.d)}</small></li>`).join('')}</ul>` : '<p class="muted">Ancora nessun errore registrato.</p>'}</div>
      <div class="card"><h3>🎖️ Diplomi</h3>${p.bosses.length ? p.bosses.map((b, i) => `<div class="row between"><span>${world(b.w).icon} ${world(b.w).name} — ${T.GRADES[Math.min(b.g, 4)]} <small class="muted">${fmtDate(b.d)}</small></span><button class="btn small ghost" data-act="diploma" data-id="${p.id}" data-i="${i}">🖨️ Stampa</button></div>`).join('') : '<p class="muted">Quando supererà una Sfida finale potrai stampare il diploma da appendere in cameretta.</p>'}</div>`;
  }
  function tabProfili() {
    const ps = data().profiles, lic = T.store.licensed();
    const canAdd = lic ? ps.length < T.CONFIG.maxProfiles : ps.length < 1;
    return `<div class="card">${ps.map((p) => `<div class="row between prof-row"><span class="p-av">${p.avatar}</span><div class="grow"><b>${esc(p.name)}</b><br><small class="muted">${p.age >= 12 ? '12+' : p.age} anni · ${p.limit} min/giorno · pausa ogni ${p.breakEvery} min</small></div><button class="btn small ghost" data-act="editProfile" data-id="${p.id}">Modifica</button><button class="btn small ghost danger" data-act="delProfile" data-id="${p.id}">Elimina</button></div>`).join('')}</div>
      ${canAdd ? '<button class="btn big block" data-act="newProfile">+ Aggiungi un bambino</button>' : `<p class="muted center">${lic ? `Hai raggiunto il massimo di ${T.CONFIG.maxProfiles} profili.` : 'Con la versione completa puoi aggiungere fino a 4 bambini.'}</p>`}`;
  }
  function tabImpostazioni() {
    const s = data().settings;
    const tg = (k, label, sub) => `<label class="toggle"><input type="checkbox" data-set="${k}" ${s[k] ? 'checked' : ''}><span><b>${label}</b><small>${sub}</small></span></label>`;
    return `<div class="card">
        ${tg('voice', 'Voce narrante', 'Legge le consegne ai più piccoli e pronuncia le parole')}
        ${tg('sound', 'Effetti sonori', 'Suoni per risposte giuste e sbagliate')}
        ${tg('mic', 'Microfono per la lettura', T.mic.Rec ? 'Il bambino legge ad alta voce e l’app lo ascolta (l’audio non viene salvato)' : 'Non supportato da questo browser: verranno usati giochi alternativi')}
      </div>
      <div class="card"><h3>PIN genitore</h3><div class="row"><input class="input" id="newpin" type="password" inputmode="numeric" maxlength="4" placeholder="Nuovo PIN"><button class="btn small" data-act="changePin">Cambia</button></div></div>
      <div class="card"><h3>Backup dei progressi</h3><p class="muted small">I dati restano solo su questo dispositivo. Salva un backup per trasferirli su un altro tablet o telefono.</p>
        <div class="row wrap"><button class="btn small ghost" data-act="exportData">⬇️ Scarica backup</button><label class="btn small ghost">⬆️ Ripristina<input type="file" id="importFile" accept="application/json" hidden></label></div></div>
      <div class="card"><h3>Zona pericolosa</h3><button class="btn small ghost danger" data-act="resetAll">Cancella tutti i dati</button></div>
      <p class="muted center small">Testolina v1.0 · Assistenza: ${esc(T.CONFIG.supportEmail)}</p>`;
  }
  function tabLicenza() {
    const lic = T.store.licensed();
    return lic ? `<div class="card center"><div class="trophy">✅</div><h3>Versione completa attiva</h3><p>Codice: <code>${esc(T.license.format(data().license))}</code></p><p class="muted small">Tutti i livelli, tutti i gradi, fino a ${T.CONFIG.maxProfiles} bambini. Per sempre, senza abbonamento.</p></div>`
      : `<div class="card"><h3>Stai usando la prova gratuita</h3>
        <ul class="check"><li>✔️ ${T.CONFIG.demoLevels} livelli in ogni mondo</li><li>✔️ 1 profilo bambino</li><li>✔️ Tempo-schermo, pause e missioni</li></ul>
        <h3>Versione completa — pagamento unico</h3>
        <ul class="check"><li>⭐ Tutti i livelli e le Sfide finali di 6 mondi</li><li>⭐ 5 gradi di difficoltà che crescono con il bambino</li><li>⭐ Fino a ${T.CONFIG.maxProfiles} bambini</li><li>⭐ Diplomi stampabili e report completi</li><li>⭐ Nessun abbonamento, aggiornamenti inclusi</li></ul>
        <p class="price"><s>${T.CONFIG.listPrice}</s> <b>${T.CONFIG.price}</b> <small>una volta sola</small></p>
        <a class="btn big block" href="${esc(T.CONFIG.buyUrl)}" target="_blank" rel="noopener">Acquista la versione completa</a></div>
      <div class="card"><h3>Hai già un codice?</h3><div class="row"><input class="input" id="lic" placeholder="TSTL-XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters"><button class="btn" data-act="activate">Attiva</button></div><p class="err" id="lic-err"></p></div>`;
  }
  SCR.parent = {
    html: (p) => {
      const tabs = [['riepilogo', '📊 Progressi'], ['profili', '👧 Bambini'], ['impostazioni', '⚙️ Impostazioni'], ['licenza', '🔑 Licenza']];
      const body = { riepilogo: tabRiepilogo, profili: tabProfili, impostazioni: tabImpostazioni, licenza: tabLicenza }[p.tab]();
      return `<header class="topbar parent-top"><button class="back" data-act="exitParent" aria-label="Esci">‹</button><h1>Area genitori</h1><span></span></header>
        <nav class="tabs">${tabs.map(([k, l]) => `<button class="${k === p.tab ? 'on' : ''}" data-act="tab" data-tab="${k}">${l}</button>`).join('')}</nav>
        <div class="parent-body">${body}</div>`;
    },
    mount: () => {
      document.querySelectorAll('[data-set]').forEach((el) => el.addEventListener('change', () => { data().settings[el.dataset.set] = el.checked; save(); toast('Impostazione salvata'); }));
      const f = $('#importFile');
      if (f) f.addEventListener('change', importData);
    },
  };
  A.parentBonus = (el) => { addBonus(data().profiles.find((x) => x.id === el.dataset.id), 10); toast('+10 minuti per oggi'); rerender(); };
  A.parentMission = (el) => { confirmMission(data().profiles.find((x) => x.id === el.dataset.id)); toast('Missione confermata: +10 ⭐'); rerender(); };
  A.editProfile = (el) => go('profileForm', { id: el.dataset.id });
  A.newProfile = () => go('profileForm', {});
  A.delProfile = async (el) => {
    const p = data().profiles.find((x) => x.id === el.dataset.id);
    if (!(await confirmBox(`Eliminare il profilo di ${p.name}? Progressi e cuccioli andranno persi.`, 'Elimina'))) return;
    data().profiles = data().profiles.filter((x) => x.id !== p.id);
    save(); rerender();
  };
  A.changePin = () => {
    const v = $('#newpin').value;
    if (!/^\d{4}$/.test(v)) return toast('Il PIN deve avere 4 cifre');
    data().pin = v; save(); toast('PIN aggiornato'); rerender();
  };
  A.activate = () => {
    const v = $('#lic').value;
    if (!T.license.check(v)) { $('#lic-err').textContent = 'Codice non valido. Controlla di averlo scritto correttamente.'; return; }
    data().license = T.license.format(v); save();
    T.sfx.win(); toast('Versione completa attivata! Grazie 💛'); rerender();
  };
  A.diploma = (el) => {
    const p = data().profiles.find((x) => x.id === el.dataset.id), b = p.bosses[+el.dataset.i], W = world(b.w);
    $('#print').innerHTML = `<div class="diploma"><div class="d-pet">${T.petSVG(T.PETS[+el.dataset.i % T.PETS.length].id, 'happy')}</div><div class="d-brand">Testolina</div><h1>Diploma</h1><p>conferito a</p><h2>${esc(p.name)}</h2><p>per aver superato la Sfida finale del</p><h3>${W.icon} ${W.name}</h3><p class="d-grade">Grado ${T.GRADES[Math.min(b.g, 4)]}</p><div class="d-foot"><span>${fmtDate(b.d)}</span><span>Firma ____________________</span></div></div>`;
    setTimeout(() => window.print(), 100);
  };
  A.exportData = () => {
    const blob = new Blob([JSON.stringify(data(), null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `testolina-backup-${T.today()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  function importData(e) {
    const file = e.target.files[0];
    if (!file) return;
    const rd = new FileReader();
    rd.onload = async () => {
      try {
        const obj = JSON.parse(rd.result);
        if (!obj || !Array.isArray(obj.profiles)) throw new Error('formato');
        if (!(await confirmBox('Ripristinare il backup? I dati attuali su questo dispositivo verranno sostituiti.', 'Ripristina'))) return;
        T.store.data = obj; save(); T.store.load(); cur = null; toast('Backup ripristinato'); go('parent', { tab: 'riepilogo' });
      } catch (err) { toast('File di backup non valido'); }
    };
    rd.readAsText(file);
  }
  A.resetAll = async () => {
    if (!(await confirmBox('Cancellare TUTTI i dati (profili, progressi, licenza)? L’operazione non si può annullare.', 'Cancella tutto'))) return;
    try { localStorage.removeItem(T.store.KEY); } catch (e) { /* ignore */ }
    T.store.load(); cur = null; go('welcome');
  };

  // ============================================================ AVVIO
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const fn = A[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el, e); }
  });

  T.store.load();
  if (!data().pin) go('welcome');
  else if (!data().profiles.length) go('profileForm', { first: true });
  else go('profiles');

  // aggancio per i test automatici
  window.TESTOLINA = { get G() { return G; }, get screen() { return screen; }, get cur() { return cur; }, go, A };
})(globalThis.T = globalThis.T || {});
