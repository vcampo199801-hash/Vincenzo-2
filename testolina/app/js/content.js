/* Testolina — contenuti didattici.
 * Tutti i testi sono originali o tradizionali (filastrocche e scioglilingua popolari).
 * Per aggiungere contenuti basta allungare le liste: i giochi li usano in automatico.
 */
(function (T) {
  'use strict';

  T.WORLDS = [
    { id: 'lettura', name: 'Bosco delle Parole', icon: '📖', goal: 'Lettura e pronuncia', color: '#4CAF7D' },
    { id: 'italiano', name: "Villaggio dell'Italiano", icon: '✏️', goal: 'Italiano e scrittura', color: '#F29E38' },
    { id: 'inglese', name: 'Isola Inglese', icon: '🌍', goal: 'Inglese', color: '#3D8FD6' },
    { id: 'matematica', name: 'Montagna dei Numeri', icon: '🔢', goal: 'Matematica', color: '#E05A5A' },
    { id: 'logica', name: 'Castello dei Rompicapo', icon: '🧩', goal: 'Logica e forme', color: '#8E6CD1' },
    { id: 'memoria', name: 'Grotta della Memoria', icon: '🧠', goal: 'Memoria e attenzione', color: '#2BA8A0' },
  ];
  T.GRADES = ['Bronzo', 'Argento', 'Oro', 'Diamante', 'Leggenda'];

  const D = (T.DATA = {});

  // ---------- PAROLE ITALIANE (sillabe separate da "-") ----------
  D.it = [
    'CA-NE 🐶', 'GAT-TO 🐱', 'SO-LE ☀️', 'ME-LA 🍎', 'CA-SA 🏠', 'PA-NE 🍞', 'LU-NA 🌙', 'FIO-RE 🌸',
    'MA-RE 🌊', 'TO-PO 🐭', 'PE-RA 🍐', 'NA-VE 🚢', 'RA-NA 🐸', 'UO-VO 🥚', 'LAT-TE 🥛', 'PAL-LA ⚽',
    'TRE-NO 🚂', 'PE-SCE 🐟', 'LE-O-NE 🦁', 'OR-SO 🐻', 'A-PE 🐝', 'U-VA 🍇', 'AU-TO 🚗', 'LI-BRO 📖',
    'STEL-LA ⭐', 'AL-BE-RO 🌳', 'BA-NA-NA 🍌', 'FRA-GO-LA 🍓', 'MUC-CA 🐮', 'PE-CO-RA 🐑', 'MA-IA-LE 🐷',
    'CA-VAL-LO 🐴', 'GAL-LI-NA 🐔', 'ZE-BRA 🦓', 'E-LE-FAN-TE 🐘', 'FAR-FAL-LA 🦋', 'TAR-TA-RU-GA 🐢',
    'GE-LA-TO 🍦', 'TOR-TA 🎂', 'CHIA-VE 🔑', 'OM-BREL-LO ☂️', 'SCAR-PA 👟', 'CAP-PEL-LO 🎩', 'MA-TI-TA ✏️',
    'LI-MO-NE 🍋', 'CA-RO-TA 🥕', 'FUN-GO 🍄', 'NU-VO-LA ☁️', 'NE-VE ❄️', 'FUO-CO 🔥', 'BAR-CA ⛵',
    'RAZ-ZO 🚀', 'CHI-TAR-RA 🎸', 'TAM-BU-RO 🥁', 'RE-GA-LO 🎁', 'CAN-DE-LA 🕯️', 'CUO-RE ❤️', 'DEN-TE 🦷',
    'GI-RAF-FA 🦒', 'SCIM-MIA 🐒', 'CO-NI-GLIO 🐰', 'VOL-PE 🦊', 'LU-PO 🐺', 'GU-FO 🦉', 'POL-PO 🐙',
    'BA-LE-NA 🐳', 'DEL-FI-NO 🐬', 'PIN-GUI-NO 🐧', 'PUL-CI-NO 🐤', 'CI-LIE-GIA 🍒', 'PIZ-ZA 🍕',
    'A-E-RE-O ✈️', 'CA-STEL-LO 🏰', 'CO-RO-NA 👑', 'MON-TA-GNA ⛰️', 'NA-SO 👃', 'MA-NO ✋', 'PIE-DE 🦶',
    'CE-TRI-O-LO 🥒', 'PO-MO-DO-RO 🍅', 'CA-RA-MEL-LA 🍬', 'RO-BOT 🤖',
    'DRA-GO 🐉', 'SER-PEN-TE 🐍', 'FOR-MI-CA 🐜', 'COC-CI-NEL-LA 🐞',
  ].map((s) => {
    const [syl, e] = s.split(' ');
    const parts = syl.split('-');
    return { word: parts.join(''), syl: parts, e };
  });

  // ---------- FRASI DA COMPLETARE (8-9 anni) ----------
  // formato: frase|giusta|sbagliata1,sbagliata2
  D.itComplete = [
    'Il gatto beve il ___.|latte|sasso,chiodo',
    'Di notte in cielo brilla la ___.|luna|scarpa,mela',
    'Metto le scarpe ai ___.|piedi|capelli,orecchie',
    'Quando piove uso l’___.|ombrello|elefante,arancia',
    'Mi lavo i denti con lo ___.|spazzolino|scoiattolo,spaghetto',
    'Il ghiaccio è molto ___.|freddo|caldo,morbido',
    'Gli uccelli volano nel ___.|cielo|forno,cassetto',
    'La neve è ___.|bianca|verde,arancione',
    'Scrivo con la ___.|matita|forchetta,sedia',
    'Il pesce nuota nell’___.|acqua|erba,armadio',
    'Io ___ a scuola ogni mattina.|vado|vai,vanno',
    'Noi ___ al parco con gli amici.|giochiamo|gioco,giocano',
    'Tu ___ molto bene!|canti|canto,cantano',
    'Loro ___ la pizza.|mangiano|mangia,mangio',
    'In autunno le foglie ___.|cadono|cade,cado',
    'Il cane ___ in giardino.|corre|corrono,corri',
    'La nonna ___ una torta.|prepara|prepari,preparano',
    'Una settimana ha sette ___.|giorni|mesi,anni',
    'Il contrario di alto è ___.|basso|grande,lungo',
    'Il contrario di felice è ___.|triste|allegro,contento',
    'Il plurale di uovo è ___.|uova|uovi,uove',
    'Il plurale di libro è ___.|libri|libre,librii',
    'Il femminile di attore è ___.|attrice|attora,attoressa',
    'Un anno ha dodici ___.|mesi|giorni,settimane',
    'La mucca ci dà il ___.|latte|miele,pane',
    'Il contrario di vicino è ___.|lontano|piccolo,veloce',
  ].map((s) => { const [f, ok, ko] = s.split('|'); return { f, ok, ko: ko.split(',') }; });

  // ---------- ARTICOLI ----------
  D.itArticles = [
    ['il', 'cane'], ['il', 'libro'], ['il', 'gatto'], ['il', 'sole'], ['il', 'treno'], ['il', 'fiore'],
    ['lo', 'zaino'], ['lo', 'scoiattolo'], ['lo', 'specchio'], ['lo', 'zio'], ['lo', 'gnomo'], ['lo', 'yogurt'], ['lo', 'stivale'],
    ['la', 'mela'], ['la', 'casa'], ['la', 'luna'], ['la', 'scuola'], ['la', 'nave'],
    ['l’', 'albero'], ['l’', 'ape'], ['l’', 'orso'], ['l’', 'isola'], ['l’', 'elefante'], ['l’', 'uovo'], ['l’', 'amica'],
    ['i', 'cani'], ['i', 'libri'], ['i', 'fiori'], ['i', 'treni'],
    ['gli', 'zaini'], ['gli', 'alberi'], ['gli', 'gnomi'], ['gli', 'specchi'], ['gli', 'orsi'], ['gli', 'amici'], ['gli', 'stivali'],
    ['le', 'mele'], ['le', 'case'], ['le', 'stelle'], ['le', 'api'], ['le', 'isole'],
  ];

  // ---------- GRAMMATICA "TRAPPOLA" (10+ anni) ----------
  D.itGrammar = [
    'Io ___ fame.|ho|o,ò',
    'Marco ___ un cane.|ha|a,à',
    'Vado ___ casa.|a|ha,à',
    'Oggi ___ il sole.|c’è|ce,cè',
    'Non ___ niente da fare.|c’è|ce,cé',
    '___ ne andiamo a casa.|Ce|C’è,Cie',
    'Il caffè ___ caldo.|è|e,é',
    'Pane ___ marmellata.|e|è,é',
    'Loro ___ due gatti.|hanno|anno,ano',
    'Il mio compleanno arriva tra un ___.|anno|hanno,ano',
    'Ieri noi ___ al mare.|siamo andati|abbiamo andati,siamo andato',
    'Se io ___ ricco, comprerei una barca.|fossi|ero,sarei',
    'Penso che lui ___ ragione.|abbia|ha,avrebbe',
    '___ il tuo colore preferito?|Qual è|Qual’è,Quale’è',
    'Aspetta un ___!|po’|pò,po',
    'Ho incontrato ___ amica.|un’|un,uno',
    'Ho incontrato ___ amico.|un|un’,uno',
    'Dammi ___ libro, per favore.|quel|quello,quell’',
    'Speriamo che domani ___ bel tempo.|faccia|fa,farà',
    'I bambini ___ in cortile.|giocano|gioca,giochiamo',
    'Se piove, ___ a casa.|resteremo|resterebbe,restassimo',
    'Lei ___ sempre gentile con tutti.|è|e,ha',
  ].map((s) => { const [f, ok, ko] = s.split('|'); return { f, ok, ko: ko.split(',') }; });

  // ---------- ORTOGRAFIA: quale parola è scritta giusta ----------
  D.itSpelling = [
    'acqua|aqua,acua', 'quaderno|cuaderno,qaderno', 'cuore|quore,cuorre', 'scuola|squola,scuolla',
    'ciliegia|ciliegja,cilieggia', 'gnomo|gnommo,niomo', 'famiglia|familia,famiglja', 'coniglio|conilio,conigglio',
    'zucchero|zuchero,zuccero', 'mattina|matina,mattinna', 'ombrello|ombrelo,onbrello', 'campo|canpo,cammpo',
    'bambino|banbino,bambinno', 'proprio|propio,propprio', 'sciarpa|siarpa,sciarppa', 'scienza|sienza,scenza',
    'cuoco|quoco,cuocco', 'soqquadro|soquadro,socquadro', 'eccezione|eccezzione,ecezione', 'aereo|areo,aerio',
    'regalo|reggalo,regallo', 'pazienza|pazenza,pazzienza', 'compagno|compagnio,conpagno', 'squadra|scuadra,sqadra',
  ].map((s) => { const [ok, ko] = s.split('|'); return { ok, ko: ko.split(',') }; });

  // ---------- FRASI DA RIORDINARE (10+ anni) ----------
  D.itSentences = [
    'Il gatto dorme sul divano rosso',
    'Domani andiamo al mare con i nonni',
    'La maestra legge una storia bellissima',
    'Ogni mattina faccio colazione con il latte',
    'I bambini giocano a pallone nel parco',
    'Mia sorella suona il pianoforte',
    'In autunno cadono le foglie gialle',
    'Il treno per Roma parte alle otto',
    'Dopo i compiti esco in bicicletta',
    'La luna illumina il bosco di notte',
  ];

  // ---------- LETTURA: frasi da leggere ad alta voce ----------
  D.readSentences = [
    'Il cane gioca con la palla', 'Oggi c’è il sole', 'La mela è rossa e dolce', 'Mi piace leggere i libri',
    'Il treno parte alle otto', 'La farfalla vola sui fiori', 'Il gatto dorme sul tappeto', 'Domani vado al parco',
    'La nonna fa una torta', 'Il pesce nuota nel mare',
  ];
  D.twisters = [
    'Trentatré trentini entrarono a Trento tutti e trentatré trotterellando',
    'Sopra la panca la capra campa, sotto la panca la capra crepa',
    'Apelle figlio di Apollo fece una palla di pelle di pollo',
    'Sotto le frasche del capanno quattro gatti grassi stanno',
    'Tigre contro tigre',
    'Il cuoco cuoce in cucina e dice che la cuoca giace',
  ];

  // ---------- LETTURA: comprensione del testo ----------
  // formato: { t: testo, q: [[domanda, giusta, sbagliata1, sbagliata2], ...] }
  D.stories = [
    [ // 8-9 anni
      { t: 'Lia ha un gattino nero di nome Pepe. Ogni mattina Pepe beve il latte e poi dorme al sole.',
        q: [['Di che colore è Pepe?', 'nero', 'bianco', 'rosso'], ['Cosa fa Pepe dopo il latte?', 'dorme al sole', 'va a scuola', 'mangia la pizza']] },
      { t: 'Tommaso va al mare con il papà. Costruiscono un castello di sabbia, ma un’onda lo porta via.',
        q: [['Cosa porta via il castello?', 'un’onda', 'il vento', 'un cane'], ['Con chi va al mare Tommaso?', 'con il papà', 'con la nonna', 'da solo']] },
      { t: 'Oggi piove. Giulia prende l’ombrello giallo e gli stivali verdi e salta nelle pozzanghere.',
        q: [['Di che colore è l’ombrello?', 'giallo', 'verde', 'blu'], ['Dove salta Giulia?', 'nelle pozzanghere', 'sul letto', 'sul divano']] },
      { t: 'Il nonno di Luca ha un orto. Ci sono pomodori, carote e zucchine. Luca lo aiuta ad annaffiare.',
        q: [['Cosa fa Luca nell’orto?', 'annaffia', 'dorme', 'legge'], ['Quale verdura NON è nell’orto?', 'patate', 'carote', 'zucchine']] },
      { t: 'Sara ha perso il cappello. Lo cerca in camera e in cucina, e alla fine lo trova sotto il letto.',
        q: [['Dove trova il cappello Sara?', 'sotto il letto', 'in cucina', 'in giardino']] },
      { t: 'Marco compie otto anni. Alla festa ci sono dieci amici e una torta al cioccolato.',
        q: [['Quanti anni compie Marco?', 'otto', 'dieci', 'sette'], ['Com’è la torta?', 'al cioccolato', 'alla fragola', 'al limone']] },
      { t: 'Il piccolo riccio Spino ha paura del buio. La sua amica lucciola, ogni notte, gli fa un po’ di luce.',
        q: [['Chi aiuta Spino?', 'la lucciola', 'il gufo', 'la volpe'], ['Di cosa ha paura Spino?', 'del buio', 'dell’acqua', 'dei cani']] },
      { t: 'Anna e Leo vanno in biblioteca. Anna sceglie un libro sui dinosauri, Leo uno sullo spazio.',
        q: [['Che libro sceglie Leo?', 'sullo spazio', 'sui dinosauri', 'sul mare']] },
    ],
    [ // 10+ anni
      { t: 'Ogni sabato Elena va in piscina. Oggi però ha la febbre, così resta a casa a leggere sotto le coperte. Spera di guarire presto per tornare a nuotare con le amiche.',
        q: [['Perché Elena resta a casa?', 'ha la febbre', 'piove', 'la piscina è chiusa'], ['Cosa fa Elena di solito il sabato?', 'nuota', 'cucina', 'va al cinema']] },
      { t: 'Le api sono piccole ma importantissime: volando di fiore in fiore trasportano il polline e aiutano le piante a produrre i frutti. Senza le api avremmo meno mele, pere e ciliegie.',
        q: [['Perché le api sono importanti?', 'aiutano le piante a fare i frutti', 'producono il latte', 'mangiano le zanzare']] },
      { t: 'Davide voleva usare il tablet tutto il pomeriggio. Dopo un’ora gli bruciavano gli occhi e aveva mal di testa. Allora è uscito in bici con il papà ed è tornato a casa felice e affamato.',
        q: [['Come si sentiva Davide dopo un’ora di tablet?', 'gli bruciavano gli occhi', 'era riposato', 'era più forte'], ['Cosa lo ha fatto stare meglio?', 'uscire in bici', 'guardare la TV', 'giocare al telefono']] },
      { t: 'Il Sole è una stella. Ci sembra più grande delle altre perché è molto più vicino a noi. La sua luce impiega circa otto minuti per arrivare sulla Terra.',
        q: [['Perché il Sole sembra più grande delle altre stelle?', 'è più vicino', 'è più caldo', 'è giallo'], ['Quanto impiega la sua luce ad arrivare a noi?', 'circa otto minuti', 'un’ora', 'un secondo']] },
      { t: 'Martina ha risparmiato per tre mesi per comprare un pallone. Al negozio incontra Paolo, triste perché ha rotto gli occhiali e non ha i soldi per ripararli. Martina decide di aiutarlo e rimanda l’acquisto.',
        q: [['Che tipo di persona è Martina?', 'generosa', 'egoista', 'pigra'], ['Cosa voleva comprare Martina?', 'un pallone', 'degli occhiali', 'un libro']] },
      { t: 'In Italia ci sono venti regioni. La più grande è la Sicilia, mentre la più piccola è la Valle d’Aosta. La capitale, Roma, si trova nel Lazio.',
        q: [['Qual è la regione più piccola?', 'Valle d’Aosta', 'Sicilia', 'Lazio'], ['In quale regione si trova Roma?', 'Lazio', 'Toscana', 'Sicilia']] },
      { t: 'Il camaleonte è un rettile capace di cambiare colore. Lo fa soprattutto per comunicare con gli altri camaleonti e per regolare la temperatura del corpo, non solo per nascondersi.',
        q: [['Che animale è il camaleonte?', 'un rettile', 'un mammifero', 'un uccello']] },
    ],
  ];

  // ---------- INGLESE ----------
  D.en = [
    'dog|cane|🐶', 'cat|gatto|🐱', 'sun|sole|☀️', 'apple|mela|🍎', 'house|casa|🏠', 'bread|pane|🍞', 'moon|luna|🌙',
    'flower|fiore|🌸', 'mouse|topo|🐭', 'ship|nave|🚢', 'frog|rana|🐸', 'egg|uovo|🥚', 'milk|latte|🥛', 'ball|palla|⚽',
    'train|treno|🚂', 'fish|pesce|🐟', 'lion|leone|🦁', 'bear|orso|🐻', 'bee|ape|🐝', 'car|macchina|🚗', 'book|libro|📖',
    'star|stella|⭐', 'tree|albero|🌳', 'banana|banana|🍌', 'cow|mucca|🐮', 'sheep|pecora|🐑', 'pig|maiale|🐷',
    'horse|cavallo|🐴', 'chicken|gallina|🐔', 'elephant|elefante|🐘', 'butterfly|farfalla|🦋', 'turtle|tartaruga|🐢',
    'cake|torta|🎂', 'key|chiave|🔑', 'umbrella|ombrello|☂️', 'shoe|scarpa|👟', 'hat|cappello|🎩', 'pencil|matita|✏️',
    'lemon|limone|🍋', 'carrot|carota|🥕', 'cloud|nuvola|☁️', 'snow|neve|❄️', 'fire|fuoco|🔥', 'boat|barca|⛵',
    'rocket|razzo|🚀', 'guitar|chitarra|🎸', 'drum|tamburo|🥁', 'balloon|palloncino|🎈', 'gift|regalo|🎁',
    'heart|cuore|❤️', 'hand|mano|✋', 'nose|naso|👃', 'tooth|dente|🦷', 'giraffe|giraffa|🦒', 'monkey|scimmia|🐒',
    'rabbit|coniglio|🐰', 'fox|volpe|🦊', 'wolf|lupo|🐺', 'owl|gufo|🦉', 'whale|balena|🐳', 'dolphin|delfino|🐬',
    'snake|serpente|🐍', 'penguin|pinguino|🐧', 'cherry|ciliegia|🍒', 'pizza|pizza|🍕', 'bike|bicicletta|🚲',
    'plane|aereo|✈️', 'castle|castello|🏰', 'crown|corona|👑', 'rainbow|arcobaleno|🌈', 'tomato|pomodoro|🍅',
    'robot|robot|🤖', 'dragon|drago|🐉', 'ant|formica|🐜', 'strawberry|fragola|🍓', 'grapes|uva|🍇',
  ].map((s) => { const [en, it, e] = s.split('|'); return { en, it, e }; });

  D.colors = [
    ['red', 'rosso', '#E53935'], ['blue', 'blu', '#1E5BD8'], ['green', 'verde', '#2E9E44'], ['yellow', 'giallo', '#FFD21F'],
    ['orange', 'arancione', '#FF8A1F'], ['purple', 'viola', '#8E44C9'], ['pink', 'rosa', '#FF8FC1'], ['black', 'nero', '#222222'],
    ['white', 'bianco', '#FFFFFF'], ['brown', 'marrone', '#8B5A2B'],
  ].map(([en, it, hex]) => ({ en, it, hex }));

  D.enNumbers = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
    'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];

  D.enPhrases = [
    'I ___ a dog.|have|has,am', 'She ___ a cat.|has|have,is', 'I ___ happy.|am|is,are', 'They ___ my friends.|are|is,am',
    'It ___ a red apple.|is|are,am', 'We ___ to school.|go|goes,going', 'He ___ football.|plays|play,playing',
    'My name ___ Luca.|is|are,am', 'The sky is ___.|blue|dog,run', 'I like ___.|apples|appless,apple’s',
    'Good ___! (buongiorno)|morning|night,evening', 'Thank ___!|you|me,your',
  ].map((s) => { const [f, ok, ko] = s.split('|'); return { f, ok, ko: ko.split(',') }; });

  D.enTranslate = [
    ['Io ho un fratello.', 'I have a brother.', 'I has a brother.', 'I am a brother.'],
    ['Lei è la mia migliore amica.', 'She is my best friend.', 'She are my best friend.', 'Her is my best friend.'],
    ['Che ore sono?', 'What time is it?', 'What hour are?', 'How time is it?'],
    ['Mi piace giocare a calcio.', 'I like playing football.', 'I likes play football.', 'Me like football playing.'],
    ['Dove abiti?', 'Where do you live?', 'Where you live?', 'Where does you live?'],
    ['Ho dieci anni.', 'I am ten years old.', 'I have ten years.', 'I has ten years old.'],
    ['Non mi piace il latte.', 'I don’t like milk.', 'I not like milk.', 'I doesn’t like milk.'],
    ['Il gatto è sotto il tavolo.', 'The cat is under the table.', 'The cat is on the table.', 'The cat are under the table.'],
    ['Ci sono tre mele.', 'There are three apples.', 'There is three apples.', 'They are three apple.'],
    ['Puoi aiutarmi?', 'Can you help me?', 'Can you helps me?', 'Do you can help me?'],
    ['Domani andrò al mare.', 'Tomorrow I will go to the sea.', 'Tomorrow I went to the sea.', 'Tomorrow I go will to the sea.'],
    ['Ieri ho giocato al parco.', 'Yesterday I played in the park.', 'Yesterday I play in the park.', 'Yesterday I will play in the park.'],
  ];
  D.enGrammar = [
    'There ___ a cat in the garden.|is|are,am', '___ you like pizza?|Do|Does,Are', 'She ___ like milk.|doesn’t|don’t,isn’t',
    'Yesterday I ___ to the cinema.|went|go,goes', 'How ___ are you? I am ten.|old|years,age', 'I can ___ very fast.|swim|swims,swimming',
    'There ___ two dogs.|are|is,am', 'He ___ his homework every day.|does|do,doing', 'Look! The baby ___ sleeping.|is|are,am',
    'This is ___ book. (mio)|my|me,I',
  ].map((s) => { const [f, ok, ko] = s.split('|'); return { f, ok, ko: ko.split(',') }; });
  D.enSpeak = ['Good morning, how are you?', 'My favourite colour is blue', 'I have a little brother', 'Can I have some water, please?',
    'The cat is sleeping on the sofa', 'I like apples and bananas', 'Thank you very much'];

  // ---------- LOGICA ----------
  D.categories = {
    frutta: ['🍎', '🍐', '🍌', '🍇', '🍓', '🍒', '🍉', '🍋', '🍑'],
    animali: ['🐶', '🐱', '🐭', '🐰', '🦊', '🐻', '🐮', '🐷', '🐸', '🐵'],
    veicoli: ['🚗', '🚌', '🚂', '🚲', '✈️', '🚀', '⛵', '🚜', '🚑'],
    cielo: ['☀️', '🌙', '⭐', '☁️', '🌈', '❄️', '⚡'],
    vestiti: ['👕', '👖', '👗', '👟', '🎩', '🧦', '🧤', '🧣'],
    musica: ['🎸', '🥁', '🎺', '🎻', '🎹', '🎷'],
    sport: ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐'],
    verdura: ['🥕', '🥦', '🌽', '🍆', '🥔', '🧅', '🥒'],
    mare: ['🐳', '🐬', '🐙', '🐟', '🦀', '🐠', '🦈'],
    insetti: ['🐝', '🦋', '🐞', '🐜', '🐛'],
  };
  D.names = ['Luca', 'Sara', 'Marco', 'Giulia', 'Leo', 'Anna', 'Tommaso', 'Sofia', 'Matteo', 'Emma', 'Pietro', 'Alice'];

  // forme semplici (coordinate in un riquadro 100x100)
  D.shapes = {
    cerchio: '<circle cx="50" cy="50" r="38"/>',
    quadrato: '<rect x="14" y="14" width="72" height="72" rx="4"/>',
    triangolo: '<polygon points="50,10 90,86 10,86"/>',
    stella: '<polygon points="50,6 61,38 95,38 67,58 78,92 50,71 22,92 33,58 5,38 39,38"/>',
    cuore: '<path d="M50 88 C20 66 6 48 6 32 C6 18 17 8 30 8 C40 8 46 14 50 22 C54 14 60 8 70 8 C83 8 94 18 94 32 C94 48 80 66 50 88Z"/>',
    esagono: '<polygon points="50,8 87,29 87,71 50,92 13,71 13,29"/>',
    pentagono: '<polygon points="50,8 92,39 76,90 24,90 8,39"/>',
    rombo: '<polygon points="50,6 90,50 50,94 10,50"/>',
    luna: '<path d="M62 10 A40 40 0 1 0 90 66 A32 32 0 1 1 62 10Z"/>',
    croce: '<polygon points="36,8 64,8 64,36 92,36 92,64 64,64 64,92 36,92 36,64 8,64 8,36 36,36"/>',
    ovale: '<ellipse cx="50" cy="50" rx="42" ry="28"/>',
    rettangolo: '<rect x="8" y="28" width="84" height="44" rx="4"/>',
  };
  // forme asimmetriche per la rotazione mentale (la versione specchiata NON entra)
  D.asym = [
    '<polygon points="22,8 46,8 46,64 82,64 82,90 22,90"/>', // L
    '<polygon points="24,8 82,8 82,30 46,30 46,44 72,44 72,64 46,64 46,92 24,92"/>', // F
    '<polygon points="24,8 78,8 78,52 46,52 46,92 24,92"/>', // bandierina
    '<polygon points="8,56 34,56 34,30 92,30 92,56 66,56 66,82 8,82"/>', // S
    '<polygon points="30,8 54,8 54,60 90,60 90,90 10,90 10,66 30,66"/>', // stivale
  ];

  // ---------- SCHERMO E BENESSERE ----------
  D.breaks = [
    ['👀', 'Guarda fuori dalla finestra, lontano lontano!'],
    ['🦘', 'Fai 10 saltelli come un canguro!'],
    ['🐱', 'Stiracchiati come un gatto: braccia in alto!'],
    ['💧', 'Vai a bere un bel bicchiere d’acqua.'],
    ['🌬️', 'Chiudi gli occhi e respira piano: dentro… e fuori…'],
    ['🔄', 'Fai girare le spalle avanti e indietro 5 volte.'],
    ['🦶', 'Cammina in punta di piedi fino alla porta e ritorna.'],
    ['🌳', 'Fai finta di essere un albero: in piedi su un piede solo!'],
  ];
  D.tips = [
    'I tuoi occhi si riposano quando guardi lontano.',
    'Il cervello impara meglio se ogni tanto fai una pausa.',
    'Giocare all’aria aperta rende più forti muscoli e ossa.',
    'Prima di dormire è meglio spegnere gli schermi: il sonno arriva prima.',
    'Anche il tuo cucciolo ha bisogno di riposare!',
    'Muoversi ogni giorno ti fa venire più idee.',
    'Le cose più belle si imparano anche giocando con gli altri.',
  ];
  // missioni nel mondo reale: [età minima, emoji, testo]
  D.missions = [
    [4, '🍽️', 'Aiuta ad apparecchiare la tavola'], [4, '🔴', 'Trova in casa 5 oggetti rossi'],
    [4, '🖍️', 'Disegna il tuo cucciolo su un foglio di carta'], [4, '🦘', 'Fai 20 saltelli insieme a un adulto'],
    [4, '📚', 'Sfoglia un libro di carta per 10 minuti'], [4, '💬', 'Racconta a mamma o papà la cosa più bella di oggi'],
    [4, '🪴', 'Annaffia una pianta'], [4, '🧸', 'Metti in ordine i tuoi giochi'], [4, '🗼', 'Costruisci una torre con 10 oggetti'],
    [4, '🌳', 'Fai una passeggiata e conta gli alberi che vedi'], [4, '🙈', 'Gioca a nascondino per 10 minuti'],
    [5, '🍎', 'Aiuta a preparare la merenda'], [5, '🎲', 'Fai un gioco da tavolo in famiglia'],
    [5, '🎶', 'Impara a memoria una filastrocca'], [6, '✉️', 'Scrivi un biglietto gentile per qualcuno'],
    [6, '🎒', 'Prepara da solo lo zaino per domani'], [6, '👣', 'Conta i passi dalla tua camera alla cucina'],
    [7, '📖', 'Inventa una storia e raccontala a cena'], [7, '☁️', 'Osserva il cielo e descrivi le nuvole'],
    [8, '🧺', 'Aiuta a piegare il bucato'], [8, '🗺️', 'Disegna la mappa della tua casa'],
  ];

  // ---------- CUCCIOLI ----------
  T.PETS = [
    { id: 'bibo', name: 'Bibo', color: '#7CC6FE', ears: 'round' },
    { id: 'lalla', name: 'Lalla', color: '#FFB0C4', ears: 'bunny' },
    { id: 'ciuffo', name: 'Ciuffo', color: '#FFD166', ears: 'tuft' },
    { id: 'zuzu', name: 'Zuzù', color: '#9BE07A', ears: 'antenna' },
    { id: 'nocciola', name: 'Nocciola', color: '#D2A679', ears: 'cat' },
    { id: 'spillo', name: 'Spillo', color: '#B79CED', ears: 'horns' },
    { id: 'perla', name: 'Perla', color: '#7FDCCF', ears: 'fin' },
    { id: 'brace', name: 'Brace', color: '#FF9F68', ears: 'flame' },
  ];
  T.SHOP = {
    food: [
      { id: 'mela', e: '🍎', name: 'Mela', cost: 3, food: 20, joy: 2 },
      { id: 'carota', e: '🥕', name: 'Carota', cost: 3, food: 20, joy: 2 },
      { id: 'biscotto', e: '🍪', name: 'Biscotto', cost: 6, food: 30, joy: 8 },
      { id: 'cupcake', e: '🧁', name: 'Dolcetto', cost: 10, food: 35, joy: 15 },
    ],
    acc: [
      { id: 'fiore', e: '🌼', name: 'Fiorellino', cost: 10 },
      { id: 'fiocco', e: '🎀', name: 'Fiocco', cost: 12 },
      { id: 'sciarpa', e: '🧣', name: 'Sciarpa', cost: 15 },
      { id: 'cappello', e: '🎩', name: 'Cappello', cost: 18 },
      { id: 'occhiali', e: '🕶️', name: 'Occhiali', cost: 20 },
      { id: 'corona', e: '👑', name: 'Corona', cost: 40 },
    ],
  };
  T.AVATARS = ['🦊', '🐼', '🐯', '🐸', '🦄', '🐙', '🦁', '🐨', '🐵', '🐲'];
})(globalThis.T = globalThis.T || {});
