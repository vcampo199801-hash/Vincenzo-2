/* Testolina — funzioni di utilità pure (usate anche dai test in Node) */
(function (T) {
  'use strict';
  T.rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  T.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  T.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  T.sample = (arr, n) => T.shuffle(arr).slice(0, n);
  T.clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  T.dateKey = (d) => {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  T.today = () => T.dateKey(new Date());

  // Fascia d'età -> livello di partenza dei contenuti
  // 0 = 4-5 anni (prescolare), 1 = 6-7 (1ª-2ª primaria), 2 = 8-9 (3ª-4ª), 3 = 10+ (5ª e oltre)
  T.band = (age) => (age <= 5 ? 0 : age <= 7 ? 1 : age <= 9 ? 2 : 3);

  T.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Normalizza un testo per il confronto vocale (minuscolo, senza accenti e punteggiatura)
  T.norm = (s) => String(s).toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ').trim();

  T.lev = (a, b) => {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[b.length];
  };

  // Somiglianza 0..1 tra quanto detto dal bambino e il testo atteso.
  // Tollerante: i bambini pronunciano in modo imperfetto e il riconoscimento sbaglia.
  T.similar = (said, target) => {
    const a = T.norm(said), b = T.norm(target);
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (a.includes(b)) return 0.95; // ha detto la parola giusta dentro una frase
    const s1 = 1 - T.lev(a, b) / Math.max(a.length, b.length);
    // per le frasi: percentuale di parole attese riconosciute
    const tw = b.split(' '), aw = new Set(a.split(' '));
    let hit = 0;
    tw.forEach((w) => { if (aw.has(w)) hit++; });
    const s2 = tw.length > 1 ? hit / tw.length : 0;
    return Math.max(s1, s2);
  };

  T.fmtNum = (n) => String(n).replace('.', ',');
})(globalThis.T = globalThis.T || {});
