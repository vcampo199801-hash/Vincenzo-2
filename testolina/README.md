# Testolina — giochi che fanno crescere

Web app (PWA) di giochi educativi per bambini 4-12 anni con tempo-schermo controllato dal genitore.
Venduta con **pagamento unico** e codice di attivazione. Strategia completa in [`docs/STRATEGIA.md`](docs/STRATEGIA.md).

Progetto indipendente dall'app "Scadenze in Regola" presente nella radice del repository: nessuna dipendenza in comune.

## Struttura

```
testolina/
├── index.html            pagina di vendita (landing)
├── app/                  l'app vera e propria (HTML/CSS/JS puri, nessuna build)
│   ├── index.html
│   ├── css/style.css
│   ├── js/
│   │   ├── config.js     prezzo, link di acquisto, email di supporto  ← DA MODIFICARE
│   │   ├── license.js    verifica codici di attivazione              ← CAMBIA SECRET
│   │   ├── content.js    parole, frasi, storie, missioni (aggiungi qui i contenuti)
│   │   ├── games.js      generatori dei giochi e composizione dei livelli
│   │   ├── pet.js        cucciolo virtuale (SVG originali)
│   │   ├── core.js       salvataggio, voce, microfono, suoni
│   │   └── ui.js         schermate, motori di gioco, area genitori
│   ├── sw.js             funzionamento offline
│   └── manifest.webmanifest
├── tools/genera-codici.js
├── tests/                test automatici
└── docs/STRATEGIA.md
```

## Provarla in locale

```bash
cd testolina
python3 -m http.server 8080
# apri http://localhost:8080 (landing) oppure http://localhost:8080/app/
```

Funziona anche aprendo direttamente `app/index.html` (senza modalità offline).

## Test

```bash
node testolina/tests/unit.test.js   # 38.000+ domande generate e verificate, licenze, riconoscimento vocale
node testolina/tests/e2e.test.js    # browser reale: setup, livelli in tutti i mondi e fasce d'età, pausa, fine tempo, licenza
```

## Pubblicazione (gratis)

È un sito statico: basta caricare la cartella `testolina/`.

- **Netlify**: trascina la cartella `testolina` su app.netlify.com/drop.
- **Vercel**: nuovo progetto dallo stesso repository, *Root Directory* = `testolina`, framework "Other", nessun comando di build.
- **Cloudflare Pages / GitHub Pages**: stessa cosa, cartella `testolina`.

Serve HTTPS (tutti i servizi sopra lo danno) per microfono e modalità offline.

## Vendere

1. Cambia `SECRET` in `app/js/license.js`.
2. Genera i codici: `node testolina/tools/genera-codici.js 500 > codici.txt` (non committare il file).
3. Crea il prodotto su una piattaforma *Merchant of Record* (Lemon Squeezy, Paddle, Gumroad) che gestisce IVA UE e consegna automatica dei codici.
4. Inserisci il link di pagamento in `app/js/config.js` (`buyUrl`) e nel bottone `#buy` di `index.html`.

## Note tecniche

- Nessun dato lascia il dispositivo: tutto in `localStorage` (chiave `testolina.v1`). Backup/ripristino JSON dall'area genitori.
- Voce: Web Speech API (sintesi). Lettura ad alta voce: riconoscimento vocale del browser (Chrome, Edge, Safari recenti); se manca o viene negato il permesso, i giochi vocali vengono sostituiti automaticamente da versioni senza voce.
- La verifica della licenza è locale (protezione "da onesti"). Per la v2 è prevista la verifica online.
