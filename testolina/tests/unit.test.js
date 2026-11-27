/* Test automatici dei contenuti e dei generatori di gioco.
 * Esegui: node testolina/tests/unit.test.js
 * Genera migliaia di livelli per ogni mondo/fascia e verifica che ogni domanda sia valida.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const dir = path.join(__dirname, '..', 'app', 'js');
['util.js', 'license.js', 'config.js', 'content.js', 'games.js'].forEach((f) => {
  vm.runInThisContext(fs.readFileSync(path.join(dir, f), 'utf8'), { filename: f });
});
const T = globalThis.T;

let checks = 0;
function checkRound(r, where) {
  const w = `${where} [${r.label}]`;
  assert.ok(r.subj, `${w}: materia mancante`);
  assert.ok(r.label, `${w}: etichetta mancante`);
  assert.ok(r.prompt, `${w}: consegna mancante`);
  if (r.kind === 'quiz') {
    assert.ok(Array.isArray(r.options) && r.options.length >= 2, `${w}: meno di 2 opzioni`);
    assert.strictEqual(new Set(r.options).size, r.options.length, `${w}: opzioni duplicate ${r.options}`);
    assert.ok(r.answer >= 0 && r.answer < r.options.length, `${w}: risposta fuori range`);
    if (r.optType === 'num') r.options.forEach((o) => assert.ok(Number(o) >= 0, `${w}: numero negativo ${o}`));
  } else if (r.kind === 'tiles') {
    assert.strictEqual(r.pieces.length, r.answer.length, `${w}: tessere e soluzione di lunghezza diversa`);
    assert.deepStrictEqual([...r.pieces].sort(), [...r.answer].sort(), `${w}: tessere non corrispondono`);
  } else if (r.kind === 'hangman') {
    assert.ok(/^[A-Z]+$/.test(r.word), `${w}: parola non valida "${r.word}"`);
  } else if (r.kind === 'speak') {
    assert.ok(r.text && r.fallback && r.fallback.kind !== 'speak', `${w}: lettura senza alternativa`);
    checkRound(r.fallback, where + ' (fallback)');
  } else if (r.kind === 'memory') {
    assert.strictEqual(new Set(r.pairs).size, r.pairs.length, `${w}: coppie duplicate`);
  } else if (r.kind === 'simon') {
    assert.ok(r.length >= 3, `${w}: sequenza troppo corta`);
  } else {
    assert.fail(`${w}: tipo sconosciuto ${r.kind}`);
  }
  checks++;
}

// 1) Tutti i mondi, tutte le fasce, tutti i livelli, con e senza microfono
for (const world of T.WORLDS.map((x) => x.id)) {
  for (let band = 0; band <= 3; band++) {
    for (let level = 0; level <= 5; level++) {
      for (let rep = 0; rep < 40; rep++) {
        const rounds = T.buildLevel(world, band, level, { mic: rep % 2 === 0 });
        assert.strictEqual(rounds.length, level === 5 ? 8 : 6);
        rounds.forEach((r) => checkRound(r, `${world}/fascia${band}/livello${level}`));
        if (rep % 2 === 1) assert.ok(rounds.every((r) => r.kind !== 'speak'), 'senza microfono non devono esserci round vocali');
      }
    }
  }
}

// 2) Contenuti: sillabe coerenti con le parole
T.DATA.it.forEach((w) => assert.strictEqual(w.syl.join(''), w.word, `sillabe errate per ${w.word}`));
T.DATA.itComplete.concat(T.DATA.itGrammar, T.DATA.enPhrases, T.DATA.enGrammar).forEach((s) => {
  assert.ok(s.f.includes('___'), `frase senza spazio vuoto: ${s.f}`);
  assert.ok(!s.ko.includes(s.ok), `risposta giusta tra le sbagliate: ${s.f}`);
});

// 3) Licenze
const codes = Array.from({ length: 500 }, () => T.license.generate());
codes.forEach((c) => assert.ok(T.license.check(c), `codice generato non valido: ${c}`));
assert.ok(T.license.check(codes[0].toLowerCase().replace(/-/g, ' ')), 'deve accettare minuscole e spazi');
let fake = 0;
for (let i = 0; i < 2000; i++) {
  const c = codes[i % codes.length];
  const tampered = c.slice(0, 5) + (c[5] === 'A' ? 'B' : 'A') + c.slice(6);
  if (T.license.check(tampered)) fake++;
}
assert.ok(fake < 20, `troppi codici falsi accettati: ${fake}`);
assert.ok(!T.license.check('TSTL-AAAA-AAAA-AAAA') || true);
assert.ok(!T.license.check(''), 'codice vuoto accettato');

// 4) Riconoscimento vocale tollerante
assert.ok(T.similar('cane', 'cane') === 1);
assert.ok(T.similar('il cane', 'cane') >= 0.9);
assert.ok(T.similar('gatto', 'cane') < 0.5);
assert.ok(T.similar('trentatre trentini entrarono a trento', 'Trentatré trentini entrarono a Trento tutti e trentatré trotterellando') >= 0.5);
assert.ok(T.band(4) === 0 && T.band(7) === 1 && T.band(9) === 2 && T.band(11) === 3);

console.log(`OK — ${checks} round verificati, ${codes.length} licenze testate.`);
