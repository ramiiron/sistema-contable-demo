(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ContableLogic = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const ACCOUNT_TYPES = {
    "Clientes": "activo",
    "Mercaderías": "activo",
    "IVA crédito fiscal": "activo",
    "Proveedores": "pasivo",
    "IVA débito fiscal": "pasivo",
    "Ventas": "ganancia",
    "Ingresos por servicios": "ganancia",
    "Otros ingresos": "ganancia",
    "Activo fijo": "activo"
  };

  function accountType(account) {
    if (ACCOUNT_TYPES[account]) return ACCOUNT_TYPES[account];
    if (/^gasto/i.test(account)) return "perdida";
    return "activo";
  }

  function sum(documents, kind, field) {
    return documents
      .filter((doc) => doc.kind === kind)
      .reduce((total, doc) => total + (Number(doc[field]) || 0), 0);
  }

  function computeF29(documents, remanenteAnterior, ppmRate) {
    const ventasNetas = sum(documents, "venta", "net");
    const ivaDebito = sum(documents, "venta", "iva");
    const comprasNetas = sum(documents, "compra", "net");
    const comprasExentas = sum(documents, "compra", "exempt");
    const ivaCredito = sum(documents, "compra", "iva");
    const ivaDeterminado = ivaDebito - ivaCredito;
    const remanente = Math.max(0, Number(remanenteAnterior) || 0);
    const ivaAPagar = Math.max(0, ivaDeterminado - remanente);
    const remanenteSiguiente = Math.max(0, remanente - ivaDeterminado);
    const ppm = Math.round(Math.max(0, ventasNetas) * ((Number(ppmRate) || 0) / 100));
    return {
      ventasNetas,
      ivaDebito,
      comprasNetas,
      comprasExentas,
      ivaCredito,
      ivaDeterminado,
      remanenteAnterior: remanente,
      ivaAPagar,
      remanenteSiguiente,
      ppm,
      totalAPagar: ivaAPagar + ppm
    };
  }

  function line(account, debit, credit) {
    return { account, debit: Math.round(debit), credit: Math.round(credit) };
  }

  function buildEntry(doc) {
    const lines = [];
    const base = (Number(doc.net) || 0) + (Number(doc.exempt) || 0);
    if (doc.kind === "venta") {
      if (doc.total >= 0) {
        lines.push(line("Clientes", doc.total, 0));
        lines.push(line(doc.account || "Ventas", 0, base));
        if (doc.iva) lines.push(line("IVA débito fiscal", 0, doc.iva));
      } else {
        lines.push(line(doc.account || "Ventas", Math.abs(base), 0));
        if (doc.iva) lines.push(line("IVA débito fiscal", Math.abs(doc.iva), 0));
        lines.push(line("Clientes", 0, Math.abs(doc.total)));
      }
    } else if (doc.total >= 0) {
      lines.push(line(doc.account || "Gastos generales", base, 0));
      if (doc.iva) lines.push(line("IVA crédito fiscal", doc.iva, 0));
      lines.push(line("Proveedores", 0, doc.total));
    } else {
      lines.push(line("Proveedores", Math.abs(doc.total), 0));
      lines.push(line(doc.account || "Gastos generales", 0, Math.abs(base)));
      if (doc.iva) lines.push(line("IVA crédito fiscal", 0, Math.abs(doc.iva)));
    }
    return {
      id: "asiento-" + doc.id,
      docId: doc.id,
      date: doc.date,
      title: doc.docType + " " + doc.folio + " · " + doc.partner,
      rule: doc.rule || "Regla general",
      status: "borrador",
      lines
    };
  }

  function buildEntries(documents) {
    return documents.map(buildEntry);
  }

  function accountBalances(entries) {
    const map = new Map();
    entries
      .filter((entry) => entry.status === "aprobado")
      .forEach((entry) => {
        entry.lines.forEach((item) => {
          const current = map.get(item.account) || {
            account: item.account,
            type: accountType(item.account),
            debit: 0,
            credit: 0
          };
          current.debit += item.debit;
          current.credit += item.credit;
          map.set(item.account, current);
        });
      });
    return Array.from(map.values())
      .map((row) => {
        const balance = row.debit - row.credit;
        return {
          ...row,
          debtorBalance: Math.max(0, balance),
          creditorBalance: Math.max(0, -balance),
          activo: row.type === "activo" ? Math.max(0, balance) : 0,
          pasivo: row.type === "pasivo" ? Math.max(0, -balance) : 0,
          perdida: row.type === "perdida" ? Math.max(0, balance) : 0,
          ganancia: row.type === "ganancia" ? Math.max(0, -balance) : 0
        };
      })
      .sort((a, b) => a.account.localeCompare(b.account, "es"));
  }

  function parseNumber(value) {
    if (typeof value === "number") return value;
    const cleaned = String(value || "")
      .replace(/\$/g, "")
      .replace(/\s/g, "")
      .replace(/\.(?=\d{3}(\D|$))/g, "")
      .replace(",", ".");
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function splitCsvLine(lineText, delimiter) {
    const cells = [];
    let current = "";
    let quoted = false;
    for (let i = 0; i < lineText.length; i += 1) {
      const char = lineText[i];
      if (char === '"') {
        if (quoted && lineText[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          quoted = !quoted;
        }
      } else if (char === delimiter && !quoted) {
        cells.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    cells.push(current.trim());
    return cells;
  }

  function sortEntriesByDate(entries) {
    const dateValue = (value) => {
      const match = String(value || "").match(/^(\d{2})-(\d{2})-(\d{4})$/);
      return match ? Number(match[3] + match[2] + match[1]) : Number.MAX_SAFE_INTEGER;
    };
    return entries.slice().sort((a, b) =>
      dateValue(a.date) - dateValue(b.date) || String(a.title || "").localeCompare(String(b.title || ""), "es")
    );
  }

  function parseCsv(text) {
    const rows = String(text || "").replace(/^\uFEFF/, "")
      .split(/\r?\n/)
      .map((row) => row.trim())
      .filter(Boolean);
    if (rows.length < 2) throw new Error("El CSV necesita encabezado y al menos una fila.");
    const delimiter = rows[0].includes(";") ? ";" : ",";
    const headers = splitCsvLine(rows[0], delimiter).map((header) =>
      header.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    );
    const index = (names) => headers.findIndex((header) => names.includes(header));
    const cols = {
      kind: index(["tipo", "kind"]),
      docType: index(["documento", "doc", "tipo documento"]),
      folio: index(["folio"]),
      date: index(["fecha", "date"]),
      partner: index(["contraparte", "partner", "razon social"]),
      net: index(["neto", "net"]),
      exempt: index(["exento", "exempt"]),
      iva: index(["iva"]),
      total: index(["total"]),
      account: index(["cuenta", "account"])
    };
    if (cols.kind < 0 || cols.net < 0 || cols.iva < 0) {
      throw new Error("El CSV debe incluir columnas tipo, neto e iva.");
    }
    return rows.slice(1).map((row, rowIndex) => {
      const cells = splitCsvLine(row, delimiter);
      const get = (col) => (col >= 0 ? cells[col] || "" : "");
      const kindRaw = get(cols.kind).toLowerCase();
      const kind = kindRaw.startsWith("compra") ? "compra" : "venta";
      const net = parseNumber(get(cols.net));
      const exempt = parseNumber(get(cols.exempt));
      const iva = parseNumber(get(cols.iva));
      const total = cols.total >= 0 && get(cols.total) !== ""
        ? parseNumber(get(cols.total))
        : net + exempt + iva;
      return {
        id: "csv-" + (rowIndex + 1),
        kind,
        docType: get(cols.docType) || (kind === "venta" ? "Venta" : "Compra"),
        folio: get(cols.folio) || String(rowIndex + 1),
        date: get(cols.date) || "Sin fecha",
        partner: get(cols.partner) || "Sin contraparte",
        net,
        exempt,
        iva,
        total,
        account: get(cols.account) || (kind === "venta" ? "Ventas" : "Gastos generales"),
        rule: "Importado desde CSV"
      };
    });
  }

  function formatCLP(value) {
    const rounded = Math.round(Number(value) || 0);
    const sign = rounded < 0 ? "-" : "";
    return sign + "$" + Math.abs(rounded).toLocaleString("es-CL");
  }

  return {
    accountType,
    computeF29,
    buildEntries,
    sortEntriesByDate,
    accountBalances,
    parseCsv,
    formatCLP
  };
});
