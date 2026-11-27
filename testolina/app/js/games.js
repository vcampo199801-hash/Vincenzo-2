/* Testolina — generatori dei giochi (logica pura, nessun DOM: testabile in Node).
 * Ogni generatore restituisce un "round". Tipi di round:
 *   quiz    { prompt, bigHtml?, text?, speak?, autoSpeak?, options[], optType, answer, flash? }
 *   tiles   { prompt, pieces[], answer[], bigHtml?, speak? }   (riordina sillabe/lettere/parole)
 *   hangman { prompt, word, hint, lang }                        (indovina la parola, con palloncini)
 *   speak   { prompt, text, display?, lang, fallback }          (leggi/ripeti ad alta voce)
 *   memory  { prompt, pairs[] }                                 (coppie di carte)
 *   simon   { prompt, length }                                  (ripeti la sequenza)
 */
(function (T) {
  'use strict';
  const D = () => T.DATA;
  const G = (T.GEN = {});

  // ---------- helper ----------
  function fresh(ctx, list, key) {
    ctx.used = ctx.used || new Set();
    let pool = list.filter((x) => !ctx.used.has(key(x)));
    if (!pool.length) { list.forEach((x) => ctx.used.delete(key(x))); pool = list; }
    const x = T.pick(pool);
    ctx.used.add(key(x));
    return x;
  }
  function choices(correct, pool, n) {
    const c = String(correct);
    const ds = T.shuffle([...new Set(pool.map(String))].filter((x) => x !== c)).slice(0, n - 1);
    const options = T.shuffle([c, ...ds]);
    return { options, answer: options.indexOf(c) };
  }
  function numChoices(ans, n, spread) {
    const set = new Set([ans]);
    const cands = T.shuffle([ans + 1, ans - 1, ans + 2, ans - 2, ans + (spread || 10), ans - (spread || 10), ans + 3, ans - 3]).filter((x) => x >= 0);
    for (const c of cands) { if (set.size >= n) break; set.add(c); }
    let k = 4;
    while (set.size < n) set.add(ans + k++);
    return choices(ans, [...set], n);
  }
  const quiz = (o) => Object.assign({ kind: 'quiz', optType: 'text' }, o);
  const emo = (e) => `<span class="emo-big">${e}</span>`;
  const nOpt = (b) => (b === 0 ? 3 : b === 1 ? 3 : 4);
  const shuffledDiff = (arr) => {
    if (new Set(arr).size < 2) return arr.slice();
    let s;
    do { s = T.shuffle(arr); } while (s.join('|') === arr.join('|'));
    return s;
  };
  const words = (min, max) => D().it.filter((w) => w.word.length >= min && w.word.length <= max);

  // =====================================================================
  // ITALIANO
  // =====================================================================
  G.firstLetter = (b, d, ctx) => {
    const w = fresh(ctx, words(3, 7), (x) => x.word);
    const c = choices(w.word[0], 'ABCDEFGILMNOPRSTUVZ'.split(''), nOpt(b));
    return quiz({ subj: 'italiano', prompt: 'Con che lettera inizia?', bigHtml: emo(w.e), speak: { text: w.word.toLowerCase(), lang: 'it' }, autoSpeak: true, ...c, optType: 'letter', label: `Lettera iniziale di ${w.word}` });
  };
  G.syllableCount = (b, d, ctx) => {
    const w = fresh(ctx, D().it.filter((x) => x.syl.length >= 2 && x.syl.length <= 4), (x) => x.word);
    const c = choices(w.syl.length, ['2', '3', '4'], 3);
    return quiz({ subj: 'italiano', prompt: 'Batti le mani: quante sillabe ha?', bigHtml: `${emo(w.e)}<div class="word">${w.word}</div>`, speak: { text: w.syl.join(' - ').toLowerCase(), lang: 'it' }, autoSpeak: true, ...c, label: `Sillabe di ${w.word}` });
  };
  G.missingSyllable = (b, d, ctx) => {
    const w = fresh(ctx, D().it.filter((x) => x.syl.length >= 2), (x) => x.word);
    const k = T.rnd(0, w.syl.length - 1);
    const shown = w.syl.map((s, i) => (i === k ? '<span class="blank">?</span>' : s)).join('');
    const pool = D().it.flatMap((x) => x.syl).filter((s) => s !== w.syl[k] && Math.abs(s.length - w.syl[k].length) <= 1);
    const c = choices(w.syl[k], pool, nOpt(b));
    return quiz({ subj: 'italiano', prompt: 'Quale sillaba manca?', bigHtml: `${emo(w.e)}<div class="word">${shown}</div>`, speak: { text: w.word.toLowerCase(), lang: 'it' }, ...c, label: `Sillaba mancante in ${w.word}` });
  };
  G.sylTiles = (b, d, ctx) => {
    const w = fresh(ctx, D().it.filter((x) => x.syl.length >= 2 && x.syl.length <= 4 && new Set(x.syl).size === x.syl.length), (x) => x.word);
    return { kind: 'tiles', subj: 'italiano', prompt: 'Metti in ordine le sillabe', bigHtml: emo(w.e), speak: { text: w.word.toLowerCase(), lang: 'it' }, pieces: shuffledDiff(w.syl), answer: w.syl, label: `Sillabe di ${w.word}` };
  };
  G.letterTiles = (b, d, ctx) => {
    const w = fresh(ctx, words(4, b >= 3 ? 9 : 7), (x) => x.word);
    const letters = w.word.split('');
    return { kind: 'tiles', subj: 'italiano', prompt: 'Riordina le lettere', bigHtml: emo(w.e), pieces: shuffledDiff(letters), answer: letters, small: true, label: `Ortografia di ${w.word}` };
  };
  G.sentenceTiles = (b, d, ctx) => {
    const s = fresh(ctx, D().itSentences, (x) => x);
    const ws = s.split(' ');
    return { kind: 'tiles', subj: 'italiano', prompt: 'Riordina le parole e forma la frase', pieces: shuffledDiff(ws), answer: ws, words: true, label: `Frase: ${s}` };
  };
  G.hangman = (b, d, ctx) => {
    const list = b <= 1 ? words(3, 5) : b === 2 ? words(5, 8) : words(7, 12);
    const w = fresh(ctx, list, (x) => x.word);
    return { kind: 'hangman', subj: 'italiano', prompt: 'Indovina la parola!', word: w.word, hint: w.e, lang: 'it', label: `Parola: ${w.word}` };
  };
  G.completeSentence = (b, d, ctx) => {
    const s = fresh(ctx, D().itComplete, (x) => x.f);
    const c = choices(s.ok, s.ko, 3);
    return quiz({ subj: 'italiano', prompt: 'Completa la frase', bigHtml: `<div class="sentence">${T.esc(s.f).replace('___', '<span class="blank">___</span>')}</div>`, ...c, label: `Completa: ${s.f.replace('___', s.ok)}` });
  };
  G.article = (b, d, ctx) => {
    const a = fresh(ctx, D().itArticles, (x) => x[1]);
    const plural = ['i', 'gli', 'le'].includes(a[0]);
    const c = choices(a[0], plural ? ['i', 'gli', 'le'] : ['il', 'lo', 'la', 'l’'], plural ? 3 : 4);
    return quiz({ subj: 'italiano', prompt: 'Scegli l’articolo giusto', bigHtml: `<div class="sentence"><span class="blank">___</span> ${a[1]}</div>`, ...c, label: `Articolo: ${a[0]} ${a[1]}`.replace('’ ', '’') });
  };
  G.grammar = (b, d, ctx) => {
    const s = fresh(ctx, D().itGrammar, (x) => x.f);
    const c = choices(s.ok, s.ko, 3);
    return quiz({ subj: 'italiano', prompt: 'Attenzione alla trappola! Qual è giusta?', bigHtml: `<div class="sentence">${T.esc(s.f).replace('___', '<span class="blank">___</span>')}</div>`, ...c, label: `Grammatica: ${s.f.replace('___', s.ok)}` });
  };
  G.spelling = (b, d, ctx) => {
    const s = fresh(ctx, D().itSpelling, (x) => x.ok);
    const c = choices(s.ok, s.ko, 3);
    return quiz({ subj: 'italiano', prompt: 'Quale parola è scritta giusta?', ...c, optType: 'word', label: `Ortografia: ${s.ok}` });
  };

  // =====================================================================
  // LETTURA
  // =====================================================================
  G.listenPick = (b, d, ctx) => {
    const w = fresh(ctx, D().it, (x) => x.word);
    const c = choices(w.e, D().it.map((x) => x.e), 3);
    return quiz({ subj: 'lettura', prompt: 'Ascolta e tocca la figura giusta', speak: { text: w.word.toLowerCase(), lang: 'it' }, autoSpeak: true, bigHtml: '<span class="emo-big">👂</span>', ...c, optType: 'emoji', label: `Ascolto: ${w.word}` });
  };
  G.listenChooseWord = (b, d, ctx) => {
    const w = fresh(ctx, words(3, 8), (x) => x.word);
    const similar = D().it.filter((x) => x.word !== w.word && (x.word[0] === w.word[0] || x.word.slice(-2) === w.word.slice(-2))).map((x) => x.word);
    const pool = similar.length >= 2 ? similar : D().it.map((x) => x.word);
    const c = choices(w.word, pool, 3);
    return quiz({ subj: 'lettura', prompt: 'Ascolta e trova la parola scritta', speak: { text: w.word.toLowerCase(), lang: 'it' }, autoSpeak: true, bigHtml: '<span class="emo-big">👂</span>', ...c, optType: 'word', label: `Leggi: ${w.word}` });
  };
  G.repeatWord = (b, d, ctx) => {
    const w = fresh(ctx, words(3, 7), (x) => x.word);
    return { kind: 'speak', subj: 'lettura', prompt: 'Ascolta e ripeti la parola', text: w.word.toLowerCase(), display: `${emo(w.e)}<div class="word">${w.word}</div>`, lang: 'it', autoSpeak: true, fallback: G.listenPick(b, d, ctx), label: `Pronuncia: ${w.word}` };
  };
  G.readWord = (b, d, ctx) => {
    const w = fresh(ctx, D().it.filter((x) => x.syl.length >= 2), (x) => x.word);
    return { kind: 'speak', subj: 'lettura', prompt: 'Leggi la parola ad alta voce', text: w.word.toLowerCase(), display: `<div class="word syl">${w.syl.join('<i>·</i>')}</div>`, lang: 'it', fallback: G.listenChooseWord(b, d, ctx), label: `Lettura: ${w.word}` };
  };
  G.readSentence = (b, d, ctx) => {
    const s = fresh(ctx, D().readSentences, (x) => x);
    return { kind: 'speak', subj: 'lettura', prompt: 'Leggi la frase ad alta voce', text: s, display: `<div class="sentence">${T.esc(s)}.</div>`, lang: 'it', fallback: G.comprehension(b, d, ctx), label: `Lettura: ${s}` };
  };
  G.tongueTwister = (b, d, ctx) => {
    const s = fresh(ctx, D().twisters, (x) => x);
    return { kind: 'speak', subj: 'lettura', prompt: 'Scioglilingua! Leggilo senza inciampare', text: s, display: `<div class="sentence">${T.esc(s)}!</div>`, lang: 'it', fallback: G.comprehension(b, d, ctx), label: `Scioglilingua: ${s.slice(0, 30)}…` };
  };
  G.comprehension = (b, d, ctx) => {
    const set = D().stories[b >= 3 ? 1 : 0];
    const pairs = set.flatMap((s, si) => s.q.map((q, qi) => ({ s, q, k: `${b >= 3 ? 1 : 0}-${si}-${qi}` })));
    const p = fresh(ctx, pairs, (x) => x.k);
    const c = choices(p.q[1], p.q.slice(2), 3);
    return quiz({ subj: 'lettura', prompt: p.q[0], text: p.s.t, speak: { text: p.s.t, lang: 'it' }, listenLabel: '🔊 Ascolta la storia', ...c, label: `Comprensione: ${p.q[0]}` });
  };

  // =====================================================================
  // INGLESE
  // =====================================================================
  const enSingle = () => D().en.filter((x) => !x.en.includes(' '));
  G.enListenPick = (b, d, ctx) => {
    const w = fresh(ctx, D().en, (x) => x.en);
    const c = choices(w.e, D().en.map((x) => x.e), 3);
    return quiz({ subj: 'inglese', prompt: 'Ascolta in inglese e tocca la figura', speak: { text: w.en, lang: 'en' }, autoSpeak: true, bigHtml: '<span class="emo-big">👂</span>', ...c, optType: 'emoji', label: `Inglese ascolto: ${w.en}` });
  };
  G.enColorListen = (b, d, ctx) => {
    const col = fresh(ctx, D().colors, (x) => x.en);
    const c = choices(col.hex, D().colors.map((x) => x.hex), b === 0 ? 3 : 4);
    return quiz({ subj: 'inglese', prompt: 'Ascolta il colore in inglese e toccalo', speak: { text: col.en, lang: 'en' }, autoSpeak: true, bigHtml: '<span class="emo-big">🎨</span>', ...c, optType: 'color', label: `Colore: ${col.en}` });
  };
  G.enPicToWord = (b, d, ctx) => {
    const w = fresh(ctx, D().en, (x) => x.en);
    const c = choices(w.en, D().en.map((x) => x.en), nOpt(b));
    return quiz({ subj: 'inglese', prompt: 'Come si dice in inglese?', bigHtml: emo(w.e), ...c, optType: 'word', sayOnCorrect: { text: w.en, lang: 'en' }, label: `Inglese: ${w.it} = ${w.en}` });
  };
  G.enNumber = (b, d, ctx) => {
    const n = T.rnd(1, b <= 1 ? 10 : 20);
    if (Math.random() < 0.5) {
      const c = choices(D().enNumbers[n], D().enNumbers.slice(1, b <= 1 ? 13 : 21), nOpt(b));
      return quiz({ subj: 'inglese', prompt: 'Come si scrive questo numero in inglese?', bigHtml: `<div class="num">${n}</div>`, ...c, optType: 'word', sayOnCorrect: { text: D().enNumbers[n], lang: 'en' }, label: `Numero ${n} = ${D().enNumbers[n]}` });
    }
    const c = numChoices(n, nOpt(b), 3);
    return quiz({ subj: 'inglese', prompt: 'Ascolta il numero in inglese', speak: { text: D().enNumbers[n], lang: 'en' }, autoSpeak: true, bigHtml: '<span class="emo-big">👂</span>', ...c, optType: 'num', label: `Ascolto numero ${D().enNumbers[n]}` });
  };
  G.enColorRead = (b, d, ctx) => {
    const col = fresh(ctx, D().colors, (x) => x.en);
    const c = choices(col.en, D().colors.map((x) => x.en), nOpt(b));
    return quiz({ subj: 'inglese', prompt: 'Che colore è in inglese?', bigHtml: `<span class="swatch-big" style="background:${col.hex}"></span>`, ...c, optType: 'word', sayOnCorrect: { text: col.en, lang: 'en' }, label: `Colore ${col.it} = ${col.en}` });
  };
  G.enSpeakWord = (b, d, ctx) => {
    const w = fresh(ctx, enSingle(), (x) => x.en);
    return { kind: 'speak', subj: 'inglese', prompt: 'Ascolta e ripeti in inglese', text: w.en, display: `${emo(w.e)}<div class="word">${w.en}</div>`, lang: 'en', autoSpeak: true, fallback: G.enPicToWord(b, d, ctx), label: `Pronuncia inglese: ${w.en}` };
  };
  G.enHangman = (b, d, ctx) => {
    const list = enSingle().filter((x) => (b <= 2 ? x.en.length >= 3 && x.en.length <= 6 : x.en.length >= 5));
    const w = fresh(ctx, list, (x) => x.en);
    return { kind: 'hangman', subj: 'inglese', prompt: `Scrivi in inglese: “${w.it}”`, word: w.en.toUpperCase(), hint: w.e, lang: 'en', label: `Spelling inglese: ${w.en}` };
  };
  G.enItToEn = (b, d, ctx) => {
    const w = fresh(ctx, D().en, (x) => x.en);
    const c = choices(w.en, D().en.map((x) => x.en), 4);
    return quiz({ subj: 'inglese', prompt: 'Traduci in inglese', bigHtml: `<div class="word">${w.it}</div>`, ...c, optType: 'word', sayOnCorrect: { text: w.en, lang: 'en' }, label: `Traduzione: ${w.it} = ${w.en}` });
  };
  G.enPhrase = (b, d, ctx) => {
    const s = fresh(ctx, D().enPhrases, (x) => x.f);
    const c = choices(s.ok, s.ko, 3);
    return quiz({ subj: 'inglese', prompt: 'Completa la frase in inglese', bigHtml: `<div class="sentence">${T.esc(s.f).replace('___', '<span class="blank">___</span>')}</div>`, ...c, sayOnCorrect: { text: s.f.replace('___', s.ok).replace(/\(.*\)/, ''), lang: 'en' }, label: `Inglese: ${s.f.replace('___', s.ok)}` });
  };
  G.enTranslate = (b, d, ctx) => {
    const s = fresh(ctx, D().enTranslate, (x) => x[0]);
    const c = choices(s[1], s.slice(2), 3);
    return quiz({ subj: 'inglese', prompt: 'Qual è la traduzione giusta?', bigHtml: `<div class="sentence">“${T.esc(s[0])}”</div>`, ...c, sayOnCorrect: { text: s[1], lang: 'en' }, label: `Traduzione: ${s[0]}` });
  };
  G.enGrammar = (b, d, ctx) => {
    const s = fresh(ctx, D().enGrammar, (x) => x.f);
    const c = choices(s.ok, s.ko, 3);
    return quiz({ subj: 'inglese', prompt: 'Scegli la parola giusta', bigHtml: `<div class="sentence">${T.esc(s.f).replace('___', '<span class="blank">___</span>')}</div>`, ...c, sayOnCorrect: { text: s.f.replace('___', s.ok).replace(/\(.*\)/, ''), lang: 'en' }, label: `Grammatica inglese: ${s.f.replace('___', s.ok)}` });
  };
  G.enSpeakSentence = (b, d, ctx) => {
    const s = fresh(ctx, D().enSpeak, (x) => x);
    return { kind: 'speak', subj: 'inglese', prompt: 'Leggi la frase in inglese ad alta voce', text: s, display: `<div class="sentence">${T.esc(s)}</div>`, lang: 'en', fallback: G.enTranslate(b, d, ctx), label: `Pronuncia inglese: ${s}` };
  };

  // =====================================================================
  // MATEMATICA
  // =====================================================================
  const OBJ = ['🍎', '⭐', '🐟', '🎈', '🍪', '🌸', '🐞', '⚽'];
  G.mCount = (b, d) => {
    const n = T.rnd(1, 5 + Math.round(d * 5));
    const o = T.pick(OBJ);
    return quiz({ subj: 'matematica', prompt: 'Quanti sono? Contali!', bigHtml: `<div class="count">${o.repeat(n)}</div>`, ...numChoices(n, 3, 2), optType: 'num', label: `Contare fino a ${n}` });
  };
  G.mCompareGroups = (b, d) => {
    const o = T.pick(OBJ);
    let a = T.rnd(1, 7), c;
    do { c = T.rnd(1, 7); } while (c === a);
    const opts = [o.repeat(a), o.repeat(c)];
    return quiz({ subj: 'matematica', prompt: 'Dove ce ne sono di più?', options: opts, answer: a > c ? 0 : 1, optType: 'group', label: `Più/meno: ${a} e ${c}` });
  };
  G.mAddPics = (b, d) => {
    const a = T.rnd(1, 3 + Math.round(d * 2)), c = T.rnd(1, 3);
    const o = T.pick(OBJ);
    return quiz({ subj: 'matematica', prompt: 'Quanti sono tutti insieme?', bigHtml: `<div class="count">${o.repeat(a)} <b>+</b> ${o.repeat(c)}</div>`, ...numChoices(a + c, 3, 2), optType: 'num', label: `${a} + ${c}` });
  };
  G.mAdd20 = (b, d) => {
    const max = 10 + Math.round(d * 10);
    const a = T.rnd(1, max - 1), c = T.rnd(1, max - a);
    return quiz({ subj: 'matematica', prompt: 'Quanto fa?', bigHtml: `<div class="num">${a} + ${c} = ?</div>`, ...numChoices(a + c, 3, 10), optType: 'num', label: `${a} + ${c}` });
  };
  G.mSub20 = (b, d) => {
    const max = 10 + Math.round(d * 10);
    const a = T.rnd(2, max), c = T.rnd(1, a - 1);
    return quiz({ subj: 'matematica', prompt: 'Quanto fa?', bigHtml: `<div class="num">${a} − ${c} = ?</div>`, ...numChoices(a - c, 3, 10), optType: 'num', label: `${a} − ${c}` });
  };
  G.mNext = (b, d) => {
    const n = T.rnd(2, 30 + Math.round(d * 60));
    const after = Math.random() < 0.6;
    return quiz({ subj: 'matematica', prompt: after ? `Che numero viene DOPO il ${n}?` : `Che numero viene PRIMA del ${n}?`, bigHtml: `<div class="num">${after ? `${n} → ?` : `? → ${n}`}</div>`, ...numChoices(after ? n + 1 : n - 1, 3, 10), optType: 'num', label: after ? `Dopo il ${n}` : `Prima del ${n}` });
  };
  G.mBigger = (b, d) => {
    const max = 20 + Math.round(d * 80);
    const nums = new Set();
    while (nums.size < 3) nums.add(T.rnd(1, max));
    const arr = [...nums];
    const m = Math.max(...arr);
    return quiz({ subj: 'matematica', prompt: 'Qual è il numero più grande?', ...choices(m, arr, 3), optType: 'num', label: `Più grande tra ${arr.join(', ')}` });
  };
  G.mTimes = (b, d) => {
    const a = T.rnd(2, b >= 3 ? 10 : 5 + Math.round(d * 5)), c = T.rnd(1, 10);
    return quiz({ subj: 'matematica', prompt: 'Tabelline! Quanto fa?', bigHtml: `<div class="num">${a} × ${c} = ?</div>`, ...numChoices(a * c, 4, a), optType: 'num', label: `Tabellina ${a} × ${c}` });
  };
  G.mAddSub100 = (b, d) => {
    if (Math.random() < 0.5) {
      const a = T.rnd(10, 60), c = T.rnd(5, 39);
      return quiz({ subj: 'matematica', prompt: 'Quanto fa?', bigHtml: `<div class="num">${a} + ${c} = ?</div>`, ...numChoices(a + c, 4, 10), optType: 'num', label: `${a} + ${c}` });
    }
    const a = T.rnd(30, 99), c = T.rnd(5, a - 5);
    return quiz({ subj: 'matematica', prompt: 'Quanto fa?', bigHtml: `<div class="num">${a} − ${c} = ?</div>`, ...numChoices(a - c, 4, 10), optType: 'num', label: `${a} − ${c}` });
  };
  G.mDouble = (b, d) => {
    const dbl = Math.random() < 0.5;
    const n = dbl ? T.rnd(2, 25 + Math.round(d * 25)) : T.rnd(1, 25 + Math.round(d * 25)) * 2;
    const ans = dbl ? n * 2 : n / 2;
    return quiz({ subj: 'matematica', prompt: dbl ? `Qual è il doppio di ${n}?` : `Qual è la metà di ${n}?`, bigHtml: `<div class="num">${dbl ? `${n} × 2` : `${n} : 2`}</div>`, ...numChoices(ans, 4, 5), optType: 'num', label: dbl ? `Doppio di ${n}` : `Metà di ${n}` });
  };
  function problem(b) {
    const nm = T.pick(D().names), nm2 = T.pick(D().names.filter((x) => x !== nm));
    const it = T.pick([['figurine', 'figurina'], ['biglie', 'biglia'], ['caramelle', 'caramella'], ['matite', 'matita'], ['conchiglie', 'conchiglia']]);
    if (b <= 2) {
      const t = T.rnd(0, 2);
      if (t === 0) { const a = T.rnd(8, 30), c = T.rnd(2, a - 2); return [`${nm} ha ${a} ${it[0]} e ne regala ${c} a ${nm2}. Quante gliene restano?`, a - c, `${a} − ${c}`]; }
      if (t === 1) { const a = T.rnd(5, 30), c = T.rnd(3, 20); return [`${nm} ha ${a} ${it[0]}. ${nm2} gliene regala altre ${c}. Quante ne ha ora?`, a + c, `${a} + ${c}`]; }
      const a = T.rnd(2, 6), c = T.rnd(2, 6); return [`Ci sono ${a} scatole con ${c} ${it[0]} ciascuna. Quante ${it[0]} ci sono in tutto?`, a * c, `${a} × ${c}`];
    }
    const t = T.rnd(0, 2);
    if (t === 0) { const per = T.rnd(2, 9), n = T.rnd(3, 9); return [`${nm} divide ${per * n} ${it[0]} tra ${n} amici in parti uguali. Quante ne riceve ognuno?`, per, `${per * n} : ${n}`]; }
    if (t === 1) { const p = T.rnd(2, 6), q = T.rnd(3, 8), r = T.rnd(2, 15); return [`${nm} compra ${p} quaderni da ${q} euro e un astuccio da ${r} euro. Quanto spende in tutto?`, p * q + r, `${p} × ${q} + ${r}`]; }
    const a = T.rnd(20, 60), c = T.rnd(3, 9), e = T.rnd(2, 6); return [`Una scuola ha ${a} sedie. Ne arrivano ${c} scatole da ${e} sedie. Quante sedie ci sono ora?`, a + c * e, `${a} + ${c} × ${e}`];
  }
  G.mProblem = (b) => {
    const [txt, ans, lab] = problem(b);
    return quiz({ subj: 'matematica', prompt: 'Risolvi il problema', text: txt, speak: { text: txt, lang: 'it' }, listenLabel: '🔊 Ascolta', ...numChoices(ans, 4, 10), optType: 'num', label: `Problema: ${lab}` });
  };
  G.mDiv = (b, d) => {
    const c = T.rnd(2, 10), ans = T.rnd(2, 10);
    return quiz({ subj: 'matematica', prompt: 'Quanto fa?', bigHtml: `<div class="num">${c * ans} : ${c} = ?</div>`, ...numChoices(ans, 4, 2), optType: 'num', label: `${c * ans} : ${c}` });
  };
  G.mMixed = (b, d) => {
    const a = T.rnd(2, 9), c = T.rnd(2, 9), e = T.rnd(1, 20);
    const plus = Math.random() < 0.5;
    const ans = plus ? a * c + e : a * c - Math.min(e, a * c - 1);
    const ee = plus ? e : Math.min(e, a * c - 1);
    return quiz({ subj: 'matematica', prompt: 'Attenzione: prima la moltiplicazione!', bigHtml: `<div class="num">${a} × ${c} ${plus ? '+' : '−'} ${ee} = ?</div>`, ...numChoices(ans, 4, 10), optType: 'num', label: `${a} × ${c} ${plus ? '+' : '−'} ${ee}` });
  };
  G.mFraction = (b, d) => {
    const den = T.pick([2, 3, 4, 5, 10]), num = den === 2 ? 1 : T.rnd(1, den - 1), k = T.rnd(2, 10);
    const tot = den * k, ans = num * k;
    return quiz({ subj: 'matematica', prompt: `Quanto è ${num}/${den} di ${tot}?`, bigHtml: `<div class="num"><sup>${num}</sup>⁄<sub>${den}</sub> di ${tot}</div>`, ...numChoices(ans, 4, k), optType: 'num', label: `${num}/${den} di ${tot}` });
  };
  G.mPerimeter = (b, d) => {
    if (Math.random() < 0.5) {
      const l = T.rnd(2, 15);
      return quiz({ subj: 'matematica', prompt: `Un quadrato ha il lato di ${l} cm. Quanto misura il perimetro?`, bigHtml: '<span class="emo-big">⬛</span>', ...numChoices(4 * l, 4, l), optType: 'num', suffix: ' cm', label: `Perimetro quadrato lato ${l}` });
    }
    const a = T.rnd(3, 12), c = T.rnd(2, 9);
    return quiz({ subj: 'matematica', prompt: `Un rettangolo è lungo ${a} cm e largo ${c} cm. Quanto misura l’area?`, bigHtml: '<span class="emo-big">▭</span>', ...numChoices(a * c, 4, a), optType: 'num', suffix: ' cm²', label: `Area rettangolo ${a}×${c}` });
  };

  // =====================================================================
  // LOGICA
  // =====================================================================
  G.seqEmoji = (b, d) => {
    const sym = T.sample(['🔴', '🔵', '🟡', '🟢', '⭐', '🌙', '❤️', '🔺'], 3);
    const pats = b === 0 ? [[0, 1]] : [[0, 1, 2], [0, 0, 1], [0, 1, 1], [0, 1]];
    const p = T.pick(pats);
    const len = p.length * 2 + T.rnd(0, p.length - 1);
    const seq = Array.from({ length: len + 1 }, (_, i) => sym[p[i % p.length]]);
    const ans = seq.pop();
    const c = choices(ans, sym.slice(0, Math.max(...p) + 2), 3);
    return quiz({ subj: 'logica', prompt: 'Cosa viene dopo?', bigHtml: `<div class="seq">${seq.join(' ')} <span class="blank">?</span></div>`, ...c, optType: 'emoji', label: `Sequenza ${p.join('')}` });
  };
  G.seqNum = (b, d) => {
    let seq, lab;
    const t = b <= 2 ? T.rnd(0, 1) : T.rnd(0, 4);
    if (t === 0) { const k = T.rnd(2, b <= 2 ? 5 : 12), s = T.rnd(0, 20); seq = [0, 1, 2, 3, 4].map((i) => s + i * k); lab = `+${k}`; }
    else if (t === 1) { const k = T.rnd(2, 5), s = T.rnd(25, 60); seq = [0, 1, 2, 3, 4].map((i) => s - i * k); lab = `−${k}`; }
    else if (t === 2) { const s = T.rnd(1, 4); seq = [0, 1, 2, 3, 4].map((i) => s * 2 ** i); lab = '×2'; }
    else if (t === 3) { const s = T.rnd(1, 5); seq = [0, 1, 2, 3, 4].map((i) => (s + i) ** 2); lab = 'quadrati'; }
    else { const s = T.rnd(1, 10); seq = [s]; for (let i = 1; i < 5; i++) seq.push(seq[i - 1] + i); lab = '+1 +2 +3…'; }
    const ans = seq.pop();
    return quiz({ subj: 'logica', prompt: 'Scopri la regola: che numero viene dopo?', bigHtml: `<div class="seq num">${seq.join(', ')}, <span class="blank">?</span></div>`, ...numChoices(ans, 4, 5), optType: 'num', label: `Sequenza numerica ${lab}` });
  };
  G.oddOne = (b, d) => {
    const cats = Object.keys(D().categories);
    let main = T.pick(cats), other;
    if (b >= 2 && main === 'frutta') other = 'verdura';
    else if (b >= 2 && main === 'animali') other = T.pick(['mare', 'insetti']);
    else other = T.pick(cats.filter((c) => c !== main));
    const n = b === 0 ? 3 : b === 1 ? 4 : 4;
    const items = T.sample(D().categories[main], n - 1);
    const odd = T.pick(D().categories[other]);
    const options = T.shuffle([...items, odd]);
    return quiz({ subj: 'logica', prompt: 'Quale non c’entra con gli altri?', options, answer: options.indexOf(odd), optType: 'emoji', label: `Intruso: ${other} tra ${main}` });
  };
  G.oddNumber = (b, d) => {
    const k = T.pick([2, 3, 5, 10]);
    const set = new Set();
    while (set.size < 3) set.add(k * T.rnd(1, 12));
    let odd;
    do { odd = T.rnd(3, k * 12); } while (odd % k === 0);
    const options = T.shuffle([...set, odd].map(String));
    const desc = k === 2 ? 'pari' : `nella tabellina del ${k}`;
    return quiz({ subj: 'logica', prompt: `Tutti i numeri sono ${desc}, tranne uno. Quale?`, options, answer: options.indexOf(String(odd)), optType: 'num', label: `Intruso numerico (${desc})` });
  };
  const svg = (inner, color, tf) => `<svg viewBox="0 0 100 100" class="shape"><g fill="${color}" transform="${tf || ''}">${inner}</g></svg>`;
  G.shapeMatch = (b, d) => {
    const names = Object.keys(D().shapes);
    const pool = b === 0 ? ['cerchio', 'quadrato', 'triangolo', 'stella', 'cuore', 'luna', 'croce'] : names;
    const target = T.pick(pool);
    const others = T.sample(pool.filter((n) => n !== target), (b === 0 ? 3 : 4) - 1);
    const all = T.shuffle([target, ...others]);
    const colors = ['#FF8A3D', '#4CAF7D', '#3D8FD6', '#E05A5A', '#8E6CD1'];
    return quiz({ subj: 'logica', prompt: 'Quale pezzo entra nel buco?', bigHtml: `<div class="hole">${svg(D().shapes[target], '#3a3350')}</div>`, options: all.map((n, i) => svg(D().shapes[n], colors[i % colors.length])), answer: all.indexOf(target), optType: 'svg', label: `Incastro: ${target}` });
  };
  G.rotation = (b, d) => {
    const sh = T.pick(D().asym);
    const rots = T.shuffle([0, 90, 180, 270]);
    const hole = svg(sh, '#3a3350', `rotate(${rots[0]} 50 50)`);
    const ok = svg(sh, '#FF8A3D', `rotate(${rots[1]} 50 50)`);
    const mir = (r) => `rotate(${r} 50 50) translate(100 0) scale(-1 1)`;
    const wrong = [svg(sh, '#3D8FD6', mir(rots[2])), svg(sh, '#4CAF7D', mir(rots[0]))];
    if (b >= 3) {
      const other = T.pick(D().asym.filter((x) => x !== sh));
      wrong.push(svg(other, '#8E6CD1', `rotate(${rots[3]} 50 50)`));
    }
    const options = T.shuffle([ok, ...wrong]);
    return quiz({ subj: 'logica', prompt: 'Quale pezzo, girandolo, entra nel buco? (Attento agli specchi!)', bigHtml: `<div class="hole">${hole}</div>`, options, answer: options.indexOf(ok), optType: 'svg', label: 'Rotazione mentale' });
  };
  G.deduction = (b, d) => {
    const [x, y, z] = T.sample(D().names, 3);
    const prop = T.pick([['più alto', 'il più basso', 'il più alto'], ['più veloce', 'il più lento', 'il più veloce'], ['più grande', 'il più piccolo', 'il più grande']]);
    if (b <= 2) {
      const askMax = Math.random() < 0.5;
      return quiz({ subj: 'logica', prompt: `Chi è ${askMax ? prop[2] : prop[1]}?`, text: `${x} è ${prop[0]} di ${y}.`, ...choices(askMax ? x : y, [x, y], 2), label: 'Ragionamento (2 persone)' });
    }
    const askMax = Math.random() < 0.5;
    const lines = T.shuffle([`${x} è ${prop[0]} di ${y}.`, `${y} è ${prop[0]} di ${z}.`]).join(' ');
    return quiz({ subj: 'logica', prompt: `Chi è ${askMax ? prop[2] : prop[1]}?`, text: lines, ...choices(askMax ? x : z, [x, y, z], 3), label: 'Ragionamento (3 persone)' });
  };

  // =====================================================================
  // MEMORIA
  // =====================================================================
  const MEM = ['🐶', '🐱', '🦊', '🐸', '🐵', '🦁', '🐼', '🐙', '🦋', '🐢', '🍎', '🍌', '🍓', '⚽', '🚗', '🚀', '⭐', '🌈', '🎈', '🎸'];
  G.memory = (b) => ({ kind: 'memory', subj: 'memoria', prompt: 'Trova tutte le coppie!', pairs: T.sample(MEM, [3, 4, 6, 8][b]), label: 'Memory' });
  G.simon = (b) => ({ kind: 'simon', subj: 'memoria', prompt: 'Guarda la sequenza e ripetila!', length: [3, 4, 5, 6][b], label: 'Sequenza di colori' });
  G.flash = (b, d) => {
    const n = [3, 4, 5, 6][b];
    const items = T.sample(MEM, n);
    const notShown = MEM.filter((x) => !items.includes(x));
    if (b >= 2 && Math.random() < 0.6) {
      const absent = T.pick(notShown);
      const options = T.shuffle([...T.sample(items, 3), absent]);
      return quiz({ subj: 'memoria', prompt: 'Quale di questi NON c’era?', flash: { items, ms: 3500 }, options, answer: options.indexOf(absent), optType: 'emoji', label: 'Ricorda gli oggetti (assente)' });
    }
    const present = T.pick(items);
    const c = choices(present, notShown, b === 0 ? 3 : 4);
    return quiz({ subj: 'memoria', prompt: 'Quale di questi hai visto?', flash: { items, ms: b === 0 ? 3500 : 3000 }, ...c, optType: 'emoji', label: 'Ricorda gli oggetti' });
  };

  // =====================================================================
  // COMPOSIZIONE DEI LIVELLI
  // =====================================================================
  T.MIX = {
    lettura: [['listenPick', 'repeatWord', 'listenPick'], ['readWord', 'listenChooseWord', 'sylTiles'], ['readSentence', 'comprehension', 'comprehension'], ['tongueTwister', 'comprehension', 'readSentence']],
    italiano: [['firstLetter', 'syllableCount', 'firstLetter'], ['missingSyllable', 'sylTiles', 'hangman', 'firstLetter'], ['completeSentence', 'article', 'letterTiles', 'hangman'], ['grammar', 'spelling', 'sentenceTiles', 'hangman']],
    inglese: [['enListenPick', 'enColorListen', 'enListenPick'], ['enPicToWord', 'enNumber', 'enColorRead', 'enSpeakWord'], ['enHangman', 'enItToEn', 'enPhrase', 'enSpeakWord'], ['enTranslate', 'enGrammar', 'enSpeakSentence', 'enHangman']],
    matematica: [['mCount', 'mCompareGroups', 'mAddPics'], ['mAdd20', 'mSub20', 'mNext', 'mBigger'], ['mTimes', 'mAddSub100', 'mProblem', 'mDouble'], ['mDiv', 'mMixed', 'mFraction', 'mProblem', 'mPerimeter']],
    logica: [['seqEmoji', 'oddOne', 'shapeMatch'], ['seqEmoji', 'oddOne', 'shapeMatch'], ['seqNum', 'oddOne', 'rotation', 'deduction'], ['seqNum', 'rotation', 'deduction', 'oddNumber']],
    memoria: [['memory', 'flash', 'simon'], ['memory', 'flash', 'simon'], ['flash', 'memory', 'simon'], ['flash', 'simon', 'memory']],
  };

  // Crea i round di un livello. level: 0..4 normale, 5 = Sfida finale.
  T.buildLevel = (world, band, level, opts) => {
    opts = opts || {};
    const boss = level >= 5;
    const n = boss ? 8 : 6;
    const d = boss ? 1 : level / 5;
    const mix = T.shuffle(T.MIX[world][band]);
    const ctx = { used: new Set() };
    const rounds = [];
    for (let i = 0; i < n; i++) {
      let r = G[mix[i % mix.length]](band, d, ctx);
      if (r.kind === 'speak' && !opts.mic) r = r.fallback;
      if (r.kind === 'speak') r.fallback = Object.assign({}, r.fallback, { fallback: undefined });
      r.world = world;
      rounds.push(r);
    }
    return rounds;
  };
})(globalThis.T = globalThis.T || {});
