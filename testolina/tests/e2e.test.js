/* Test end-to-end nel browser (Playwright + Chromium).
 * Esegui: node testolina/tests/e2e.test.js   (avvia da solo un server locale)
 * Opzione: SHOTS=cartella per salvare gli screenshot.
 */
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.join(__dirname, '..');
const SHOTS = process.env.SHOTS;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };

// genera un codice licenza valido con lo stesso algoritmo dell'app
vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'app/js/license.js'), 'utf8'));
const CODE = globalThis.T.license.generate();

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

async function shot(page, name) { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function pin(page, digits) {
  await page.waitForSelector('.modal .pad');
  for (const d of digits) await page.click(`.modal .pad button[data-k="${d}"]`);
  await page.waitForSelector('.modal', { state: 'detached' });
}

// Risolve il round corrente come farebbe un bambino bravissimo
async function solveRound(page) {
  const r = await page.evaluate(() => { const G = window.TESTOLINA.G; return JSON.parse(JSON.stringify({ r: G.round, i: G.i })); });
  const round = r.r;
  if (round.kind === 'quiz') {
    if (round.flash) await page.waitForSelector('.opt', { timeout: round.flash.ms + 3000 });
    await page.click(`.opt[data-i="${round.answer}"]`);
  } else if (round.kind === 'tiles') {
    const used = new Set();
    for (const piece of round.answer) {
      const idx = round.pieces.findIndex((p, i) => p === piece && !used.has(i));
      used.add(idx);
      await page.click(`.tile[data-i="${idx}"]`);
    }
  } else if (round.kind === 'hangman') {
    for (const ch of [...new Set(round.word)]) {
      const dis = await page.$eval(`.key[data-k="${ch}"]`, (b) => b.disabled);
      if (!dis) await page.click(`.key[data-k="${ch}"]`);
    }
  } else if (round.kind === 'memory') {
    const cards = await page.evaluate(() => window.TESTOLINA.G.m.cards.map((c) => c.e));
    const seen = {};
    cards.forEach((e, i) => { (seen[e] = seen[e] || []).push(i); });
    for (const pair of Object.values(seen)) { await page.click(`.mcard[data-i="${pair[0]}"]`); await page.click(`.mcard[data-i="${pair[1]}"]`); }
  } else if (round.kind === 'simon') {
    await page.waitForFunction(() => window.TESTOLINA.G.s.phase === 'input', null, { timeout: 15000 });
    const seq = await page.evaluate(() => window.TESTOLINA.G.s.seq);
    for (const p of seq) await page.click(`.spad.p${p}`);
  } else if (round.kind === 'speak') {
    await page.click('[data-act="skipSpeak"]'); // in un browser senza microfono si passa al gioco alternativo
    return solveRound(page);
  }
  await page.waitForSelector('.fb-in [data-act="next"]', { timeout: 5000 });
  const ok = await page.evaluate((i) => window.TESTOLINA.G.results[i], r.i);
  return ok;
}

async function playLevel(page) {
  await page.waitForSelector('#stage');
  const n = await page.evaluate(() => window.TESTOLINA.G.rounds.length);
  let okCount = 0;
  for (let k = 0; k < n; k++) {
    if (await solveRound(page)) okCount++;
    if (k === 0) await shot(page, `round-${await page.evaluate(() => window.TESTOLINA.G.world)}`);
    await page.click('.fb-in [data-act="next"]');
  }
  await page.waitForSelector('.result');
  return { n, okCount };
}

(async () => {
  await new Promise((r) => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}/app/?nosw`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1, hasTouch: true, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errors.push(m.text()); });

  // --- 1. primo avvio e configurazione ---
  await page.goto(base);
  await page.waitForSelector('.welcome');
  await shot(page, '01-benvenuto');
  await page.click('[data-act="startSetup"]');
  await page.fill('#pin1', '1234');
  await page.fill('#pin2', '9999');
  await page.click('[data-act="savePin"]');
  assert.match(await page.textContent('#pin-err'), /non coincidono/);
  await page.fill('#pin2', '1234');
  await page.click('[data-act="savePin"]');
  await page.waitForSelector('#f-name');
  await page.click('[data-act="saveProfile"]');
  assert.match(await page.textContent('#f-err'), /nome/);
  await page.fill('#f-name', 'Sofia');
  await page.click('#f-age .chip:has(input[value="6"])');
  await shot(page, '02-profilo');
  await page.click('[data-act="saveProfile"]');
  await page.waitForSelector('.profile');
  await page.click('.profile');
  await page.waitForSelector('.worlds');
  assert.strictEqual(await page.locator('.world-card').count(), 6);
  await shot(page, '03-home');
  console.log('✓ configurazione iniziale e home');

  // --- 2. primo livello: si schiude l'uovo ---
  await page.click('.world-card[data-w="italiano"]');
  await page.waitForSelector('.path');
  await shot(page, '04-mappa');
  await page.click('.node[data-l="0"]');
  const r1 = await playLevel(page);
  assert.strictEqual(r1.okCount, r1.n, 'tutte le risposte giuste devono essere riconosciute');
  assert.ok(await page.isVisible('.reward'), "l'uovo deve schiudersi al primo livello");
  assert.match(await page.textContent('.result'), /È nato Bibo/);
  await shot(page, '05-risultato');
  const stars = await page.evaluate(() => window.TESTOLINA.cur.stars);
  assert.ok(stars >= 12, `stelle attese >= 12, trovate ${stars}`);
  console.log(`✓ livello completato (${r1.okCount}/${r1.n}), uovo schiuso, ${stars} stelle`);

  // risposta sbagliata: deve mostrare la soluzione e non contare come giusta
  await page.click('[data-act="afterResult"]');
  await page.click('.node[data-l="1"]');
  await page.waitForSelector('#stage');
  await page.evaluate(() => { const G = window.TESTOLINA.G; G.rounds[0] = Object.assign(G.rounds[0], { kind: 'quiz', options: ['A', 'B', 'C'], answer: 0, flash: null }); window.TESTOLINA.go('play'); });
  await page.click('.opt[data-i="1"]');
  await page.click('.opt[data-i="2"]');
  await page.waitForSelector('.opt.reveal');
  assert.strictEqual(await page.evaluate(() => window.TESTOLINA.G.results[0]), false);
  console.log('✓ risposte sbagliate gestite (soluzione mostrata)');
  await page.click('[data-act="quit"]');
  await page.click('.modal [data-r="1"]');
  await page.waitForSelector('.path');

  // --- 3. blocco della versione di prova ---
  await page.click('.node[data-l="2"]');
  await page.waitForSelector('.toast');
  assert.match(await page.textContent('.toast'), /versione completa/);
  console.log('✓ livelli oltre la prova bloccati (con messaggio per il genitore)');

  // --- 4. cucciolo ---
  await page.click('[data-act="home"]');
  await page.click('[data-act="openPet"]');
  await page.waitForSelector('.meters');
  const before = await page.evaluate(() => window.TESTOLINA.cur.stars);
  await page.click('[data-act="feed"][data-id="mela"]');
  await page.click('[data-act="acc"][data-id="fiocco"]');
  const after = await page.evaluate(() => window.TESTOLINA.cur.stars);
  assert.ok(after < before, 'nutrire/accessori devono costare stelle');
  await shot(page, '06-cucciolo');
  console.log('✓ cucciolo: pappa e accessori');

  // --- 5. missione nel mondo reale (conferma con PIN) ---
  await page.click('[data-act="home"]');
  await page.click('[data-act="missionDone"]');
  await pin(page, '1234');
  await page.waitForSelector('.mission.done');
  console.log('✓ missione offline confermata dal genitore');

  // --- 6. area genitori + licenza ---
  await page.click('.parent-link');
  await page.waitForSelector('.modal .pad');
  await shot(page, '07a-pin');
  await pin(page, '1234');
  await page.waitForSelector('.kpis');
  await shot(page, '07-genitori');
  await page.click('[data-tab="licenza"]');
  await page.fill('#lic', 'TSTL-AAAA-BBBB-CCCC');
  await page.click('[data-act="activate"]');
  assert.match(await page.textContent('#lic-err'), /non valido/);
  await page.fill('#lic', CODE.toLowerCase());
  await page.click('[data-act="activate"]');
  await page.waitForSelector('text=Versione completa attiva');
  console.log(`✓ licenza: codice falso rifiutato, codice valido ${CODE} accettato`);
  await page.click('[data-tab="profili"]');
  await page.click('[data-act="newProfile"]');
  await page.fill('#f-name', 'Leo');
  await page.click('#f-age .chip:has(input[value="10"])');
  await page.click('[data-act="saveProfile"]');
  await page.waitForSelector('.prof-row >> nth=1');
  console.log('✓ secondo profilo creato con licenza attiva');
  await page.click('[data-tab="impostazioni"]');
  await page.click('[data-act="exitParent"]');

  // --- 7. tutti i mondi, tutte le età: livelli completi senza errori ---
  const ages = [4, 6, 8, 10];
  for (const age of ages) {
    await page.evaluate((a) => { const p = window.T.store.data.profiles[0]; p.age = a; p.worlds = {}; window.T.store.save(); }, age);
    await page.click('.profile >> nth=0');
    await page.waitForSelector('.worlds');
    for (const w of ['lettura', 'italiano', 'inglese', 'matematica', 'logica', 'memoria']) {
      await page.click(`.world-card[data-w="${w}"]`);
      await page.click('.node[data-l="0"]');
      const r = await playLevel(page);
      assert.strictEqual(r.okCount, r.n, `${w} età ${age}: ${r.okCount}/${r.n}`);
      await page.click('[data-act="afterResult"]');
      await page.waitForSelector('.path');
      await page.click('[data-act="home"]');
    }
    await page.click('[data-act="profiles"]');
    console.log(`✓ età ${age}: 6 mondi giocati senza errori`);
  }

  // --- 8. Sfida finale: sblocca grado e nuovo cucciolo ---
  await page.evaluate(() => { const p = window.T.store.data.profiles[0]; p.worlds.logica = { grade: 0, level: 5, stars: [3, 3, 3, 3, 3] }; window.T.store.save(); });
  await page.click('.profile >> nth=0');
  await page.click('.world-card[data-w="logica"]');
  await page.click('.node[data-l="5"]');
  const rb = await playLevel(page);
  assert.strictEqual(rb.n, 8);
  assert.match(await page.textContent('.result'), /Sfida superata/);
  assert.match(await page.textContent('.result'), /Nuovo amico: Lalla/);
  await shot(page, '08-sfida');
  console.log('✓ Sfida finale superata: grado Argento + nuovo cucciolo');
  await page.click('[data-act="afterResult"]');
  assert.match(await page.textContent('.grade-line'), /Argento/);

  // --- 9. pausa obbligatoria e fine del tempo ---
  await page.evaluate(() => { window.TESTOLINA.cur.breakEvery = 0; });
  await page.click('[data-act="home"]');
  await page.waitForSelector('.break');
  await shot(page, '09-pausa');
  await page.click('[data-act="skipBreak"]');
  await pin(page, '1234');
  await page.evaluate(() => { const c = window.TESTOLINA.cur; c.breakEvery = 15; window.T.day(c).sec = c.limit * 60 + 600; });
  await page.waitForSelector('.timeup', { timeout: 3000 }); // scatta da sola entro 1 secondo
  await shot(page, '10-fine-tempo');
  await page.click('[data-act="addTime"]');
  await pin(page, '1234');
  await page.waitForSelector('.worlds');
  console.log('✓ pausa ricarica e fine tempo-schermo (con +10 minuti dal genitore)');

  // --- 10. persistenza dopo ricarica ---
  await page.reload();
  await page.waitForSelector('.profile');
  const saved = await page.evaluate(() => ({ n: window.T.store.data.profiles.length, lic: window.T.store.licensed(), pets: window.T.store.data.profiles[0].pets.length }));
  assert.deepStrictEqual(saved, { n: 2, lic: true, pets: 2 });
  console.log('✓ dati salvati dopo la ricarica');

  // --- 11. tablet ---
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.click('.profile >> nth=1');
  await page.waitForSelector('.worlds');
  await shot(page, '11-tablet');

  assert.deepStrictEqual(errors, [], 'errori JavaScript nella pagina:\n' + errors.join('\n'));
  console.log('\nTUTTI I TEST E2E SUPERATI ✅ (nessun errore JavaScript)');
  await browser.close();
  server.close();
})().catch(async (e) => { console.error('❌', e); process.exit(1); });
