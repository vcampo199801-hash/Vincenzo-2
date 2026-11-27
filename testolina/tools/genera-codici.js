/* Genera codici di attivazione per la versione completa.
 * Uso:  node testolina/tools/genera-codici.js 100 > codici.csv
 * Carica il file su Lemon Squeezy / Gumroad / Payhip come "license keys" da consegnare
 * automaticamente dopo il pagamento, oppure inviali a mano via email.
 * NON committare i codici generati nel repository.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', 'app', 'js', 'license.js'), 'utf8'));
const n = Math.max(1, parseInt(process.argv[2] || '10', 10));
const out = new Set();
while (out.size < n) out.add(globalThis.T.license.generate());
console.log([...out].join('\n'));
