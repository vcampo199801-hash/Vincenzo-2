# Testolina — Strategia di prodotto, prezzo e lancio

> Documento di lavoro, versione 1 (novembre 2026). Da rileggere prima del lancio.

---

## 1. In sintesi: si può fare? Vale?

- **Si può fare: sì.** La v1 è già funzionante (vedi `README.md`): 6 mondi, 4 fasce d'età, 5 gradi, cucciolo virtuale, tempo-schermo, area genitori, licenza a codice. Gira nel browser, offline, senza server.
- **Vale: sì, a una condizione.** Il mercato delle app educative è affollato e ci sono alternative **gratuite e ben fatte** (es. Khan Academy Kids). Non vinci sul "giochi educativi": vinci sul **tempo-schermo educato** e sull'**italiano**.
- **Il tuo vero prodotto non è "giochi formativi".** È questo:
  - *"Se deve usare il tablet, che almeno impari. E che lo spenga quando lo dici tu."*
  - Il genitore non compra giochi: compra **meno senso di colpa** e **controllo**.

---

## 2. Concorrenza: la verità

| Tipo | Esempi (indicativi) | Punto debole che sfrutti |
|---|---|---|
| App gratuite di grandi organizzazioni | Khan Academy Kids | Pensate in inglese, curriculum americano, poco italiano |
| App in abbonamento | Lingokids e simili | Abbonamento mensile, spesso focalizzate su una sola materia |
| Giochini gratis | Store pieni | Pubblicità, acquisti in-app, nessun limite di tempo |
| YouTube Kids | — | Contenuto passivo, nessun obiettivo, nessun limite reale |

**Cosa ti distingue davvero (usalo in tutta la comunicazione):**

- **Italiano prima di tutto**: sillabe, articoli, doppie, "c'è/ce", "qual è": i problemi veri dei bambini italiani.
- **Tempo-schermo integrato nel gioco**: limite, pause obbligatorie, il cucciolo che va a dormire. Le altre app vogliono tenerli incollati; Testolina li fa staccare.
- **Missioni nel mondo reale** confermate dal genitore: premia le attività offline. Nessuno lo fa.
- **Pagamento unico**: i genitori italiani odiano gli abbonamenti per le app dei figli.
- **Zero dati, zero pubblicità**: nessun account per il bambino. Argomento fortissimo e anche un vantaggio legale (GDPR).

---

## 3. Cosa c'è nella v1

- **Configurazione genitore**: PIN, età, obiettivi (scegli i mondi), minuti al giorno, pausa ogni N minuti.
- **6 mondi**: Lettura, Italiano, Inglese, Matematica, Logica, Memoria.
- **14 tipi di gioco**: quiz con figure, ascolta e trova, lettura ad alta voce con microfono, riordina sillabe/lettere/frasi, indovina la parola (palloncini, non l'impiccato), memory, sequenze di colori, incastri di forme, rotazione mentale, problemi, comprensione del testo, scioglilingua, ecc.
- **Contenuti adattivi**: 4 fasce d'età × 5 gradi. La matematica è generata all'infinito, mai uguale.
- **Percorso**: 5 livelli + Sfida finale per mondo. Superata la Sfida → grado successivo + nuovo cucciolo + diploma stampabile.
- **Cucciolo virtuale** (8 da collezionare): pappa e accessori si comprano con le stelle. Non muore mai, non colpevolizza.
- **Benessere**: pausa ricarica con esercizi (60 s), fine tempo con il cucciolo che dorme, missione offline del giorno.
- **Area genitori**: minuti ultimi 7 giorni, precisione per materia, errori da ripassare, consigli automatici, +10 minuti, conferma missioni, backup, licenza.
- **Prova gratuita**: 2 livelli per mondo, 1 profilo. La richiesta di acquisto **non viene mai mostrata al bambino** ("chiedi a mamma o papà"), solo nell'area genitori.
- **Testata**: 38.000+ domande generate e verificate automaticamente; test nel browser che gioca livelli completi in tutti i mondi e in tutte le fasce d'età.

---

## 4. Prima di vendere: checklist obbligatoria

**Tecnica (1-2 giorni)**
- [ ] Cambia `SECRET` in `app/js/license.js` e genera i codici: `node testolina/tools/genera-codici.js 500`
- [ ] Imposta `buyUrl` e `supportEmail` in `app/js/config.js` e il link del bottone "Acquista" in `index.html`
- [ ] Pubblica su un dominio tuo (es. `testolina.it`, se libero) — vedi README
- [ ] Prova su: iPhone (Safari), Android (Chrome), iPad, PC

**Prodotto (1-2 settimane)**
- [ ] **Test con 5-10 famiglie vere** (amici, parenti) per 1 settimana. Osserva: cosa annoia, cosa non capiscono, quanto dura il cucciolo come motivazione.
- [ ] **Revisione dei contenuti da una maestra di primaria** (anche a pagamento, 1-2 ore). Ti dà credibilità: "contenuti revisionati da insegnanti" in pagina vendita.
- [ ] Ascolta la voce sintetica sui dispositivi più comuni: su alcuni Android economici è robotica. Se serve, nella v2 registra gli audio con una voce vera.

**Legale e fiscale (da verificare con il tuo commercialista/avvocato)**
- [ ] **Nome e marchio**: verifica che "Testolina" sia libero (banche dati UIBM ed EUIPO) e il dominio. Se occupato, cambialo ora: costa zero.
- [ ] **Privacy policy e termini**: anche se non raccogli dati dei bambini, servono. Specifica: dati solo sul dispositivo, microfono usato solo dal browser, nessun tracciamento.
- [ ] **Diritto di recesso** sui contenuti digitali (Codice del Consumo): serve il consenso esplicito del cliente all'esecuzione immediata per escludere i 14 giorni. Consiglio: offri comunque "soddisfatti o rimborsati 14 giorni" — aumenta le vendite più di quanto costi.
- [ ] **IVA sui servizi digitali B2C in UE**: usa una piattaforma "Merchant of Record" (es. Lemon Squeezy, Paddle, Gumroad) che incassa e versa l'IVA per te. Verifica tariffe aggiornate.
- [ ] Tieni separato questo brand da Sorrisi in Regola (pubblico diverso, pagine social diverse).
- [ ] Non usare in pubblicità frasi tipo "brucia il cervello" o affermazioni mediche. Se citi raccomandazioni (es. Società Italiana di Pediatria sui limiti di schermo per età), cita il documento ufficiale.

---

## 5. Prezzo

**Raccomandazione: pagamento unico, licenza famiglia.**

| | Prezzo | Note |
|---|---|---|
| Lancio (primi 30-60 giorni) | **29,90 €** | Barrato 49,90 €. Crea urgenza e prime recensioni |
| Prezzo pieno | **39,90-49,90 €** | Testa con i dati reali |
| Pacchetti aggiuntivi (v2) | **9,90 €** l'uno | Es. "Compiti delle vacanze", "Inglese Plus", "Pronti per la prima" |

**Perché una tantum funziona qui:**
- I costi sono quasi zero: hosting statico gratuito o quasi, nessun server, nessun dato da gestire.
- Il genitore confronta con: un libro di esercizi (10-15 €), un'ora di ripetizioni (15-25 €), un giocattolo (30 €). 29,90 € "per sempre, fino a 4 figli" è facile da giustificare.
- **Ricavi ricorrenti senza abbonamento**: pacchetti stagionali + nuovi bambini che crescono + passaparola tra genitori.

**Quanto puoi guadagnare (ipotesi, non previsioni):**
- 1.000 visite/mese alla pagina × 2-3% conversione = 20-30 vendite × ~27 € netti ≈ **550-800 €/mese**.
- Con 10.000 visite/mese (ads + social ben fatti): **5.500-8.000 €/mese**.
- La leva è il traffico: il prodotto c'è, il lavoro vero è il marketing.

---

## 6. Marketing su Instagram e Facebook

**Messaggio principale**
- *"Se deve usare il tablet, che almeno impari. E che lo spenga quando lo dici tu."*

**Pilastri dei contenuti (ruota tra questi 4)**
1. **Il problema** (empatia, senza giudicare): "Al ristorante ti arrendi e gli dai il telefono? Non sei un cattivo genitore."
2. **La dimostrazione** (reel di schermo): bambino che legge ad alta voce e l'app lo riconosce; il cucciolo che va a dormire a fine tempo; la missione "apparecchia la tavola".
3. **Consigli pratici** (valore gratis): "3 regole per il tempo-schermo che funzionano davvero", "Le 5 trappole di grammatica di quinta elementare".
4. **Prova sociale**: video dei genitori tester, diplomi stampati appesi in cameretta, prima/dopo sulle tabelline.

**Idee di reel (15-30 secondi)**
- "Cosa succede quando finisce il tempo su Testolina" → il cucciolo sbadiglia e dorme.
- "Mio figlio di 6 anni legge ad alta voce al telefono… e il telefono gli risponde 'Letto benissimo!'"
- "Questa app premia mio figlio quando NON usa il telefono" → missioni offline.
- "Qual è o qual'è? Il 70% degli adulti sbaglia" → quiz dal gioco (aggancio forte per genitori).

**Canali a costo zero**
- Gruppi Facebook di mamme e papà (per città, per anno di nascita): partecipa con valore, non con spam.
- Micro-influencer genitori (5-50k follower): codice gratis in cambio di una storia onesta.
- Logopedisti, pedagogisti, maestre: licenza omaggio + codice sconto per i loro genitori.

**Ads (quando la pagina converte)**
- Budget test: 10-15 €/giorno su Meta, pubblico genitori 28-45 anni, interessi infanzia/scuola primaria.
- 3 creatività in test (problema / dimostrazione / prezzo). Tieni quella con costo per acquisto più basso.
- Retargeting di chi ha provato la demo.

**Piano di lancio — 30 giorni**
- Settimana 1: test con famiglie, raccolta 5-10 testimonianze.
- Settimana 2: pagina social, 6-8 contenuti pubblicati prima di vendere.
- Settimana 3: lancio a prezzo 29,90 € con lista d'attesa e email.
- Settimana 4: ads su chi ha visitato e provato; prime collaborazioni.

**Numeri da guardare ogni settimana**
- Visite pagina → % che prova la demo → % che compra.
- Costo per acquisto (ads) < 15 € = profitto.
- Rimborsi < 5%.

---

## 7. Roadmap v2 (dopo le prime 100 vendite)

- **Verifica licenza online** (chiavi Lemon Squeezy/Paddle) al posto del controllo sul dispositivo.
- **Account genitore + sincronizzazione** tra dispositivi (opzionale, solo dati del genitore).
- **Report settimanale via email al genitore** ("Questa settimana Sofia ha giocato 1h 40m, migliorata nelle doppie").
- **Pubblicazione su App Store e Google Play** (stesso codice, impacchettato). Commissioni store 15% sotto 1 M$ di ricavi: valuta il prezzo.
- **Più contenuti** + illustrazioni professionali al posto delle emoji.
- **Voci registrate** da speaker veri per le consegne.
- **Licenza classe** per insegnanti (25 bambini, 79-99 €/anno).

---

## 8. Rischi e come gestirli

| Rischio | Contromossa |
|---|---|
| "Ci sono app gratis" | Comunica il tempo-schermo controllato e lo zero pubblicità, non "giochi educativi" |
| Codici condivisi | Accettabile all'inizio (1 codice = 1 famiglia). V2: verifica online |
| Contenuti finiti presto per i più grandi | Pacchetti aggiuntivi a 9,90 €, aggiornamenti regolari |
| Voce sintetica scadente su alcuni dispositivi | V2 con audio registrati |
| Dati persi (cambio telefono) | Backup già presente; v2 sincronizzazione |
