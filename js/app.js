(function () {
  "use strict";

  const logic = window.ContableLogic;
  const original = JSON.parse(JSON.stringify(window.DEMO_DATA));

  function prepareCompany(company) {
    const copy = JSON.parse(JSON.stringify(company));
    copy.entries = logic.buildEntries(copy.documents);
    copy.entries.forEach((entry, index) => {
      const doc = copy.documents[index];
      if (doc.kind === "venta") entry.status = "aprobado";
    });
    return copy;
  }

  const state = {
    companies: original.companies.map(prepareCompany),
    selectedId: original.companies[0].id,
    docFilter: "todos"
  };

  const $ = (selector) => document.querySelector(selector);
  const money = logic.formatCLP;

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function selectedCompany() {
    return state.companies.find((company) => company.id === state.selectedId);
  }

  function companyProgress(company) {
    const approved = company.entries.filter((entry) => entry.status === "aprobado").length;
    const tasksDone = company.tasks.filter((task) => task.done).length;
    const total = company.entries.length + company.tasks.length;
    return total ? Math.round(((approved + tasksDone) / total) * 100) : 0;
  }

  function companyStatus(company) {
    const progress = companyProgress(company);
    if (progress === 100) return { label: "Listo para revisar F29", className: "ready" };
    const missingCartola = company.tasks.some(
      (task) => /cartola/i.test(task.label) && !task.done
    );
    if (missingCartola) return { label: "Faltan documentos", className: "pending" };
    return { label: "Cierre en revisión", className: "review" };
  }

  function renderCompanies() {
    $("#period-label").textContent = original.periodo + " · datos ficticios";
    $("#company-list").innerHTML = state.companies.map((company) => {
      const status = companyStatus(company);
      const progress = companyProgress(company);
      const approved = company.entries.filter((entry) => entry.status === "aprobado").length;
      return `
        <button type="button" class="company-card ${company.id === state.selectedId ? "active" : ""}" data-company="${escapeHtml(company.id)}">
          <strong>${escapeHtml(company.name)}</strong>
          <span class="meta">${escapeHtml(company.rut)} · ${escapeHtml(company.giro)}</span>
          <span class="status ${status.className}">${status.label}</span>
          <span class="progress" aria-hidden="true"><span style="width:${progress}%"></span></span>
          <span class="progress-label">${progress}% del cierre · ${approved} de ${company.entries.length} asientos aprobados</span>
        </button>`;
    }).join("");

    document.querySelectorAll("[data-company]").forEach((button) => {
      button.addEventListener("click", () => {
        state.selectedId = button.dataset.company;
        state.docFilter = "todos";
        setMessage("");
        render();
      });
    });
  }

  function renderHeader(company) {
    $("#company-name").textContent = company.name;
    $("#company-meta").textContent =
      company.rut + " · " + company.giro + " · " + company.regimen + " · " + original.periodo;
    $("#remanente-input").value = company.remanenteAnterior;
    $("#ppm-input").value = company.ppmRate;
  }

  function renderSummary(company, f29) {
    const approved = company.entries.filter((entry) => entry.status === "aprobado").length;
    $("#summary-cards").innerHTML = `
      <article class="summary-card">
        <span>Ventas netas</span>
        <strong>${money(f29.ventasNetas)}</strong>
        <small>IVA débito ${money(f29.ivaDebito)}</small>
      </article>
      <article class="summary-card">
        <span>Compras netas y exentas</span>
        <strong>${money(f29.comprasNetas + f29.comprasExentas)}</strong>
        <small>IVA crédito ${money(f29.ivaCredito)}</small>
      </article>
      <article class="summary-card">
        <span>Asientos aprobados</span>
        <strong>${approved} de ${company.entries.length}</strong>
        <small>El resto sigue en borrador</small>
      </article>
      <article class="summary-card highlight">
        <span>Propuesta F29 a pagar</span>
        <strong>${money(f29.totalAPagar)}</strong>
        <small>IVA ${money(f29.ivaAPagar)} + PPM ${money(f29.ppm)}</small>
      </article>`;
  }

  function renderDocuments(company) {
    document.querySelectorAll("[data-doc-filter]").forEach((button) => {
      button.classList.toggle("active", button.dataset.docFilter === state.docFilter);
    });
    const docs = company.documents.filter(
      (doc) => state.docFilter === "todos" || doc.kind === state.docFilter
    );
    $("#documents-body").innerHTML = docs.map((doc) => `
      <tr>
        <td>
          <strong>${escapeHtml(doc.docType)} ${escapeHtml(doc.folio)}</strong>
          <span class="doc-kind">${doc.kind === "venta" ? "Venta" : "Compra"} · ${escapeHtml(doc.date)}</span>
        </td>
        <td>${escapeHtml(doc.partner)}</td>
        <td>
          ${escapeHtml(doc.account)}
          <span class="doc-kind">${escapeHtml(doc.rule || "Regla general")}</span>
        </td>
        <td class="num">${money(doc.net + doc.exempt)}${doc.exempt ? '<span class="doc-kind">exento</span>' : ""}</td>
        <td class="num">${money(doc.iva)}</td>
        <td class="num"><strong>${money(doc.total)}</strong></td>
      </tr>`).join("") || '<tr><td colspan="6">No hay documentos para este filtro.</td></tr>';
  }

  function renderEntries(company) {
    $("#entries-list").innerHTML = company.entries.map((entry) => {
      const approved = entry.status === "aprobado";
      return `
        <article class="entry ${approved ? "approved" : ""}">
          <div class="entry-head">
            <div>
              <h3>${escapeHtml(entry.title)}</h3>
              <span class="rule">${escapeHtml(entry.date)} · Regla: ${escapeHtml(entry.rule)} · Estado: ${approved ? "aprobado" : "borrador"}</span>
            </div>
            <button type="button" class="approve-button" data-approve="${escapeHtml(entry.id)}" ${approved ? "disabled" : ""}>
              ${approved ? "Aprobado" : "Aprobar asiento"}
            </button>
          </div>
          <table class="entry-lines">
            <tbody>
              ${entry.lines.map((line) => `
                <tr>
                  <td>${escapeHtml(line.account)}</td>
                  <td class="num">${line.debit ? money(line.debit) : ""}</td>
                  <td class="num">${line.credit ? money(line.credit) : ""}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </article>`;
    }).join("");

    document.querySelectorAll("[data-approve]").forEach((button) => {
      button.addEventListener("click", () => {
        const entry = company.entries.find((item) => item.id === button.dataset.approve);
        if (entry) entry.status = "aprobado";
        syncApprovalTask(company);
        render();
      });
    });
  }

  function syncApprovalTask(company) {
    const allApproved = company.entries.every((entry) => entry.status === "aprobado");
    company.tasks.forEach((task) => {
      if (/aprobar asientos/i.test(task.label)) task.done = allApproved;
    });
  }

  function renderJournal(company) {
    const approved = company.entries.filter((entry) => entry.status === "aprobado");
    $("#journal-count").textContent = approved.length + " asientos aprobados";
    $("#journal").innerHTML = approved.length ? approved.map((entry) => {
      const debit = entry.lines.reduce((total, line) => total + line.debit, 0);
      const accounts = entry.lines.map((line) => line.account).join(" · ");
      return `
        <article class="journal-item">
          <strong>${escapeHtml(entry.date)} · ${escapeHtml(entry.title)}</strong>
          <span>${escapeHtml(accounts)} · Debe y haber ${money(debit)}</span>
        </article>`;
    }).join("") : '<div class="empty">Aprueba un asiento en borrador para verlo en el libro diario.</div>';
  }

  function renderBalance(company) {
    const rows = logic.accountBalances(company.entries);
    const fields = ["debit", "credit", "debtorBalance", "creditorBalance", "activo", "pasivo", "perdida", "ganancia"];
    $("#balance-body").innerHTML = rows.length ? rows.map((row) => `
      <tr>
        <td><strong>${escapeHtml(row.account)}</strong></td>
        ${fields.map((field) => `<td class="num">${row[field] ? money(row[field]) : ""}</td>`).join("")}
      </tr>`).join("") : '<tr><td colspan="9">Todavía no hay asientos aprobados.</td></tr>';

    const totals = fields.map((field) => rows.reduce((total, row) => total + row[field], 0));
    $("#balance-foot").innerHTML = rows.length ? `
      <tr>
        <td>Totales</td>
        ${totals.map((total) => `<td class="num">${money(total)}</td>`).join("")}
      </tr>` : "";
  }

  function renderF29(f29) {
    const rows = [
      ["Ventas netas", f29.ventasNetas],
      ["IVA débito fiscal", f29.ivaDebito],
      ["Compras netas", f29.comprasNetas],
      ["Compras exentas", f29.comprasExentas],
      ["IVA crédito fiscal", f29.ivaCredito],
      ["IVA determinado", f29.ivaDeterminado],
      ["Remanente anterior", f29.remanenteAnterior],
      ["IVA a pagar", f29.ivaAPagar],
      ["Remanente siguiente", f29.remanenteSiguiente],
      ["PPM", f29.ppm]
    ];
    $("#f29-rows").innerHTML = rows.map(([label, value]) => `
      <div class="f29-row"><span>${label}</span><strong>${money(value)}</strong></div>
    `).join("") + `
      <div class="f29-row total"><span>Total propuesta F29</span><strong>${money(f29.totalAPagar)}</strong></div>`;
  }

  function renderTasks(company) {
    $("#task-list").innerHTML = company.tasks.map((task) => `
      <label class="task ${task.done ? "done" : ""}">
        <input type="checkbox" data-task="${escapeHtml(task.id)}" ${task.done ? "checked" : ""}>
        <span>${escapeHtml(task.label)}</span>
      </label>`).join("");
    document.querySelectorAll("[data-task]").forEach((input) => {
      input.addEventListener("change", () => {
        const task = company.tasks.find((item) => item.id === input.dataset.task);
        if (task) task.done = input.checked;
        render();
      });
    });
  }

  function setMessage(text, isError) {
    const element = $("#import-message");
    element.textContent = text || "";
    element.classList.toggle("error", Boolean(isError));
  }

  function render() {
    const company = selectedCompany();
    const f29 = logic.computeF29(company.documents, company.remanenteAnterior, company.ppmRate);
    renderCompanies();
    renderHeader(company);
    renderSummary(company, f29);
    renderDocuments(company);
    renderEntries(company);
    renderJournal(company);
    renderBalance(company);
    renderF29(f29);
    renderTasks(company);
  }

  document.querySelectorAll("[data-doc-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      state.docFilter = button.dataset.docFilter;
      renderDocuments(selectedCompany());
    });
  });

  $("#approve-all").addEventListener("click", () => {
    const company = selectedCompany();
    company.entries.forEach((entry) => { entry.status = "aprobado"; });
    syncApprovalTask(company);
    setMessage("Todos los asientos de " + company.name + " quedaron aprobados en la demo.");
    render();
  });

  $("#load-example").addEventListener("click", () => {
    const index = state.companies.findIndex((company) => company.id === state.selectedId);
    const source = original.companies.find((company) => company.id === state.selectedId);
    state.companies[index] = prepareCompany(source);
    setMessage("Ejemplo ficticio cargado para " + source.name + ".");
    render();
  });

  $("#csv-input").addEventListener("change", async (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const documents = logic.parseCsv(text);
      const company = selectedCompany();
      company.documents = documents;
      company.entries = logic.buildEntries(documents);
      syncApprovalTask(company);
      setMessage("CSV cargado: " + documents.length + " documentos. Los asientos quedaron en borrador para revisión.");
      render();
    } catch (error) {
      setMessage(error.message || "No se pudo leer el CSV.", true);
    } finally {
      event.target.value = "";
    }
  });

  $("#download-template").addEventListener("click", () => {
    const csv = [
      "tipo;documento;folio;fecha;contraparte;neto;exento;iva;total;cuenta",
      "venta;Factura 33;2001;05-11-2026;Cliente Ejemplo SpA;500000;0;95000;595000;Ventas",
      "compra;Factura 33;900;07-11-2026;Proveedor Ejemplo Ltda.;200000;0;38000;238000;Mercaderías"
    ].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "plantilla-rcv-demo.csv";
    link.click();
    URL.revokeObjectURL(url);
  });

  $("#remanente-input").addEventListener("change", (event) => {
    selectedCompany().remanenteAnterior = Math.max(0, Number(event.target.value) || 0);
    render();
  });

  $("#ppm-input").addEventListener("change", (event) => {
    selectedCompany().ppmRate = Math.max(0, Number(event.target.value) || 0);
    render();
  });

  render();
})();
