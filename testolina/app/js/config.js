/* Testolina — configurazione commerciale. Modifica qui prima della pubblicazione. */
(function (T) {
  T.CONFIG = {
    brand: 'Testolina',
    price: '29,90 €',             // prezzo di lancio, una tantum
    listPrice: '49,90 €',         // prezzo pieno barrato
    buyUrl: '../#prezzo',         // sostituisci con il link di pagamento (Stripe Payment Link / Lemon Squeezy)
    supportEmail: 'supporto@esempio.it', // sostituisci con la tua email di assistenza
    demoLevels: 2,                // livelli giocabili per mondo nella prova gratuita
    maxProfiles: 4,               // licenza famiglia: fino a 4 bambini
  };
})(globalThis.T = globalThis.T || {});
