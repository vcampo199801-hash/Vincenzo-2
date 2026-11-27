/* Testolina — il cucciolo virtuale (disegno SVG originale + logica di cura).
 * Scelta educativa: il cucciolo non muore e non "punisce" mai. Si annoia o ha fame
 * se non lo curi, e va a dormire quando finisce il tempo-schermo: dà il buon esempio.
 */
(function (T) {
  'use strict';

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = T.clamp((n >> 16) + amt, 0, 255), g = T.clamp(((n >> 8) & 255) + amt, 0, 255), b = T.clamp((n & 255) + amt, 0, 255);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }

  function ears(type, c, l, dk) {
    switch (type) {
      case 'round': return `<circle cx="58" cy="62" r="22" fill="${c}"/><circle cx="142" cy="62" r="22" fill="${c}"/><circle cx="58" cy="62" r="11" fill="${l}"/><circle cx="142" cy="62" r="11" fill="${l}"/>`;
      case 'bunny': return `<ellipse cx="70" cy="42" rx="14" ry="38" fill="${c}" transform="rotate(-14 70 42)"/><ellipse cx="130" cy="42" rx="14" ry="38" fill="${c}" transform="rotate(14 130 42)"/><ellipse cx="70" cy="46" rx="6" ry="26" fill="${l}" transform="rotate(-14 70 46)"/><ellipse cx="130" cy="46" rx="6" ry="26" fill="${l}" transform="rotate(14 130 46)"/>`;
      case 'cat': return `<polygon points="44,88 54,26 96,58" fill="${c}"/><polygon points="156,88 146,26 104,58" fill="${c}"/><polygon points="56,74 60,42 82,60" fill="${l}"/><polygon points="144,74 140,42 118,60" fill="${l}"/>`;
      case 'tuft': return `<path d="M88 52 C80 30 92 20 100 14 C100 28 112 30 108 52 Z" fill="${dk}"/><path d="M100 50 C104 30 120 26 126 22 C120 36 122 44 112 54 Z" fill="${dk}"/>`;
      case 'antenna': return `<line x1="80" y1="52" x2="66" y2="18" stroke="${dk}" stroke-width="5" stroke-linecap="round"/><line x1="120" y1="52" x2="134" y2="18" stroke="${dk}" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="16" r="9" fill="#FFD166"/><circle cx="134" cy="16" r="9" fill="#FFD166"/>`;
      case 'horns': return `<path d="M64 62 C58 40 64 26 76 22 C72 36 80 48 84 56 Z" fill="#FFF3D6" stroke="${dk}" stroke-width="2"/><path d="M136 62 C142 40 136 26 124 22 C128 36 120 48 116 56 Z" fill="#FFF3D6" stroke="${dk}" stroke-width="2"/>`;
      case 'fin': return `<path d="M76 52 C86 18 112 10 128 18 C114 26 116 40 122 52 Z" fill="${dk}"/>`;
      case 'flame': return `<path d="M84 54 C76 36 90 30 88 12 C102 22 104 34 102 42 C108 34 112 28 112 20 C124 34 124 46 116 56 Z" fill="#FFD166"/><path d="M92 54 C90 44 96 40 96 32 C104 40 104 48 104 54 Z" fill="#FF6B3D"/>`;
      default: return '';
    }
  }

  function eyes(mood) {
    const ink = '#2B2840';
    if (mood === 'happy') return `<path d="M64 106 Q76 92 88 106" stroke="${ink}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M112 106 Q124 92 136 106" stroke="${ink}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    if (mood === 'sleep') return `<path d="M64 104 Q76 114 88 104" stroke="${ink}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M112 104 Q124 114 136 104" stroke="${ink}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    const blink = '<animate attributeName="ry" values="13;13;1;13;13" keyTimes="0;0.92;0.95;0.98;1" dur="4s" repeatCount="indefinite"/>';
    return `<ellipse cx="76" cy="104" rx="11" ry="13" fill="${ink}">${blink}</ellipse><ellipse cx="124" cy="104" rx="11" ry="13" fill="${ink}">${blink}</ellipse><circle cx="80" cy="99" r="4" fill="#fff"/><circle cx="128" cy="99" r="4" fill="#fff"/>`;
  }

  function mouth(mood) {
    if (mood === 'happy') return '<path d="M86 126 Q100 142 114 126 Z" fill="#E2566E"/>';
    if (mood === 'hungry') return '<ellipse cx="100" cy="132" rx="9" ry="11" fill="#E2566E"/>';
    if (mood === 'sad') return '<path d="M88 136 Q100 128 112 136" stroke="#2B2840" stroke-width="5" fill="none" stroke-linecap="round"/>';
    if (mood === 'sleep') return '<ellipse cx="100" cy="132" rx="5" ry="4" fill="#E2566E"/>';
    return '<path d="M88 128 Q100 138 112 128" stroke="#2B2840" stroke-width="5" fill="none" stroke-linecap="round"/>';
  }

  T.petSVG = (spId, mood) => {
    const sp = T.PETS.find((p) => p.id === spId) || T.PETS[0];
    const c = sp.color, l = shade(c, 40), dk = shade(c, -45);
    return `<svg viewBox="0 0 200 200" class="pet-svg mood-${mood}" aria-label="${sp.name}">
      <ellipse cx="100" cy="190" rx="58" ry="7" fill="rgba(0,0,0,.10)"/>
      ${ears(sp.ears, c, l, dk)}
      <path d="M100 44 C152 44 178 84 178 124 C178 166 146 186 100 186 C54 186 22 166 22 124 C22 84 48 44 100 44Z" fill="${c}"/>
      <ellipse cx="100" cy="146" rx="46" ry="34" fill="${l}"/>
      <ellipse cx="64" cy="182" rx="18" ry="9" fill="${dk}"/><ellipse cx="136" cy="182" rx="18" ry="9" fill="${dk}"/>
      <ellipse cx="58" cy="124" rx="11" ry="7" fill="#FF8FA3" opacity=".55"/><ellipse cx="142" cy="124" rx="11" ry="7" fill="#FF8FA3" opacity=".55"/>
      ${eyes(mood)}${mouth(mood)}
    </svg>`;
  };

  T.eggSVG = () => `<svg viewBox="0 0 200 200" class="pet-svg egg">
      <ellipse cx="100" cy="188" rx="50" ry="7" fill="rgba(0,0,0,.10)"/>
      <path d="M100 22 C146 22 168 100 168 128 C168 166 138 186 100 186 C62 186 32 166 32 128 C32 100 54 22 100 22Z" fill="#FFF6E5" stroke="#F2D9A8" stroke-width="4"/>
      <circle cx="78" cy="80" r="10" fill="#FFB0C4"/><circle cx="124" cy="110" r="14" fill="#7CC6FE"/><circle cx="84" cy="146" r="12" fill="#FFD166"/><circle cx="134" cy="62" r="7" fill="#9BE07A"/>
    </svg>`;

  // ---------- logica di cura ----------
  T.pet = {
    active(p) { return p.pets[p.activePet] || p.pets[0] || null; },
    decay(p) {
      const now = Date.now();
      p.pets.forEach((pt) => {
        const h = Math.max(0, (now - (pt.t || now)) / 3.6e6);
        pt.food = Math.max(10, pt.food - 4 * h);
        pt.joy = Math.max(10, pt.joy - 3 * h);
        pt.t = now;
      });
    },
    mood(pt, sleeping) {
      if (sleeping) return 'sleep';
      if (pt.food < 35) return 'hungry';
      if (pt.joy < 35) return 'sad';
      return pt.food > 70 && pt.joy > 70 ? 'happy' : 'normal';
    },
    line(pt, sleeping, minutesLeft) {
      const name = (T.PETS.find((s) => s.id === pt.sp) || {}).name;
      if (sleeping) return 'Zzz… Per oggi basta schermo. Ci vediamo domani! Ora vai a giocare fuori 🌳';
      if (minutesLeft != null && minutesLeft <= 3) return 'Mi sta venendo sonno… ancora un gioco e poi riposiamo gli occhi?';
      if (pt.food < 35) return 'Ho un po’ di fame… mi dai una mela? 🍎';
      if (pt.joy < 35) return 'Mi annoio… giochiamo insieme?';
      return T.pick([
        `Ciao! Sono ${name}. Impariamo qualcosa di nuovo?`,
        'Ogni stella che vinci mi fa diventare più felice! ⭐',
        'Dopo giochiamo anche con i giochi veri?',
        'Lo sai? Fare una pausa aiuta il cervello a ricordare!',
        'Sei bravissimo/a, continua così!',
      ]);
    },
    hatchIfNeeded(p) {
      if (p.pets.length) return null;
      p.pets.push({ sp: T.PETS[0].id, food: 80, joy: 90, acc: null, t: Date.now() });
      p.activePet = 0;
      return T.PETS[0];
    },
    unlockNext(p) {
      const owned = new Set(p.pets.map((x) => x.sp));
      const next = T.PETS.find((s) => !owned.has(s.id));
      if (!next) return null;
      p.pets.push({ sp: next.id, food: 80, joy: 90, acc: null, t: Date.now() });
      return next;
    },
  };

  // HTML del cucciolo con accessorio sovrapposto
  T.petHTML = (pt, mood, cls) => {
    if (!pt) return `<div class="pet ${cls || ''}">${T.eggSVG()}</div>`;
    const acc = pt.acc ? T.SHOP.acc.find((a) => a.id === pt.acc) : null;
    return `<div class="pet ${cls || ''}">${T.petSVG(pt.sp, mood)}${acc ? `<span class="acc acc-${acc.id}">${acc.e}</span>` : ''}${mood === 'sleep' ? '<span class="zzz">z<i>z</i><b>z</b></span>' : ''}</div>`;
  };
})(globalThis.T = globalThis.T || {});
