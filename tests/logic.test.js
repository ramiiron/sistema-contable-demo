const assert = require("node:assert/strict");
global.window = {};
require("../js/data.js");
const logic = require("../js/logic.js");

const companies = window.DEMO_DATA.companies;
const andes = companies.find((company) => company.id === "andes");
const brisa = companies.find((company) => company.id === "brisa");

const f29 = logic.computeF29(andes.documents, andes.remanenteAnterior, andes.ppmRate);
assert.equal(f29.ventasNetas, 2570000);
assert.equal(f29.ivaDebito, 488300);
assert.equal(f29.comprasNetas, 1465000);
assert.equal(f29.comprasExentas, 60000);
assert.equal(f29.ivaCredito, 278350);
assert.equal(f29.ivaDeterminado, 209950);
assert.equal(f29.ivaAPagar, 174950);
assert.equal(f29.ppm, 25700);
assert.equal(f29.totalAPagar, 200650);
assert.equal(f29.remanenteSiguiente, 0);

const brisaF29 = logic.computeF29(brisa.documents, brisa.remanenteAnterior, brisa.ppmRate);
assert.equal(brisaF29.ivaDeterminado, 108300);
assert.equal(brisaF29.ivaAPagar, 0);
assert.equal(brisaF29.remanenteSiguiente, 11700);
assert.equal(brisaF29.ppm, 4900);
assert.equal(brisaF29.totalAPagar, 4900);

const entries = logic.buildEntries(andes.documents);
entries.forEach((entry) => {
  const debit = entry.lines.reduce((total, line) => total + line.debit, 0);
  const credit = entry.lines.reduce((total, line) => total + line.credit, 0);
  assert.equal(debit, credit, entry.title);
  entry.status = "aprobado";
});

const balances = logic.accountBalances(entries);
const total = (field) => balances.reduce((sum, row) => sum + row[field], 0);
assert.equal(total("debit"), total("credit"));
assert.equal(total("debtorBalance"), total("creditorBalance"));
assert.equal(total("activo") + total("perdida"), total("pasivo") + total("ganancia"));

const csv = [
  "tipo;documento;folio;fecha;contraparte;neto;exento;iva;total;cuenta",
  "venta;Factura 33;2001;05-11-2026;Cliente Ejemplo;500.000;0;95.000;595.000;Ventas",
  "compra;Factura 33;900;07-11-2026;Proveedor Ejemplo;200000;0;38000;238000;Mercaderías"
].join("\n");
const parsed = logic.parseCsv(csv);
assert.equal(parsed.length, 2);
assert.equal(parsed[0].net, 500000);
assert.equal(parsed[1].kind, "compra");
assert.equal(logic.computeF29(parsed, 0, 1).totalAPagar, 62000);
assert.equal(logic.parseCsv("\uFEFF" + csv).length, 2);
assert.equal(logic.accountType("Otros ingresos"), "ganancia");
assert.deepEqual(
  logic.sortEntriesByDate([
    { date: "24-11-2026", title: "Venta" },
    { date: "03-11-2026", title: "Compra" },
    { date: "12-11-2026", title: "Venta" }
  ]).map((entry) => entry.date),
  ["03-11-2026", "12-11-2026", "24-11-2026"]
);

console.log("Logic tests passed: F29, remanente, asientos, balance y CSV.");
