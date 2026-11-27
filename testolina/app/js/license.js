/* Testolina — codici di attivazione della licenza a vita.
 *
 * Formato: TSTL-XXXX-XXXX-FFFF  (FFFF = firma calcolata sui primi due gruppi)
 * La verifica avviene sul dispositivo, senza server: semplice e a costo zero.
 * È una protezione "da onesti": per la v2 è previsto il controllo online
 * (es. chiavi di licenza Lemon Squeezy / Stripe) — vedi docs/STRATEGIA.md.
 *
 * IMPORTANTE: prima di vendere, cambia SECRET e rigenera i codici con
 *   node tools/genera-codici.js 100
 */
(function (T) {
  'use strict';
  const SECRET = 'testolina-cambia-questa-chiave-2026';
  const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // niente 0/O e 1/I per evitare confusione

  function fnv(str, seed) {
    let h = seed >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function sign(body) {
    const h = fnv(SECRET + '|' + body, 2166136261);
    const h2 = fnv(body + '|' + SECRET, h);
    let out = '';
    for (let i = 0; i < 4; i++) out += ALPH[((i < 2 ? h : h2) >>> (i * 5 + 3)) & 31];
    return out;
  }

  function normalize(code) {
    return String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '')
      .replace(/O/g, '0').replace(/I/g, '1');
  }

  T.license = {
    check(code) {
      const c = normalize(code);
      if (c.length !== 16 || !c.startsWith('TSTL')) return false;
      const g1 = c.slice(4, 8), g2 = c.slice(8, 12), sig = c.slice(12, 16);
      if (![...g1 + g2 + sig].every((ch) => ALPH.includes(ch))) return false;
      return sign(g1 + g2) === sig;
    },
    format(code) {
      const c = normalize(code);
      return c.length === 16 ? `${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8, 12)}-${c.slice(12)}` : code;
    },
    generate() {
      let body = '';
      for (let i = 0; i < 8; i++) body += ALPH[Math.floor(Math.random() * ALPH.length)];
      return `TSTL-${body.slice(0, 4)}-${body.slice(4)}-${sign(body)}`;
    },
  };
})(globalThis.T = globalThis.T || {});
