(() => {
  "use strict";

  const DEFAULT_CONFIG = {
    drawDate: "2026-08-30T20:00:00-04:00",
    price: 10,
    currency: "Bs",
    totalNumbers: 5000,
    soldNumbers: 2875,
    prizeTitle: "Premio sorpresa Utopía",
    prizeDescription: "Un gran premio para ti y nuevas oportunidades para muchas personas."
  };

  const qs = (selector) => document.querySelector(selector);
  const qsa = (selector) => [...document.querySelectorAll(selector)];

  const loadEntries = () => {
    try { return JSON.parse(localStorage.getItem("utopiaEntries") || "[]"); }
    catch { return []; }
  };

  const saveEntries = (entries) =>
    localStorage.setItem("utopiaEntries", JSON.stringify(entries));

  const loadConfig = () => {
    try { return { ...DEFAULT_CONFIG, ...JSON.parse(localStorage.getItem("utopiaConfig") || "{}") }; }
    catch { return { ...DEFAULT_CONFIG }; }
  };

  const formatNumber = (value) =>
    new Intl.NumberFormat("es-BO").format(Number(value || 0));

  function switchViews() {
    qsa(".admin-nav").forEach((button) => {
      button.addEventListener("click", () => {
        qsa(".admin-nav").forEach((item) => item.classList.remove("active"));
        qsa(".admin-view").forEach((view) => view.classList.remove("active"));
        button.classList.add("active");
        qs(`#view-${button.dataset.view}`).classList.add("active");
        refresh();
      });
    });
  }

  function updateStats() {
    const entries = loadEntries();
    const approved = entries.filter((entry) => entry.status === "Aprobado");
    const pending = entries.filter((entry) => entry.status === "Pendiente");
    const revenue = approved.reduce((sum, entry) => sum + Number(entry.amount || 0), 0);
    const currency = loadConfig().currency;

    qs("#adminEntryCount").textContent = entries.length;
    qs("#adminPendingCount").textContent = pending.length;
    qs("#adminApprovedCount").textContent = approved.length;
    qs("#adminRevenue").textContent = `${formatNumber(revenue)} ${currency}`;
  }

  function setupConfig() {
    const config = loadConfig();
    qs("#configPrizeTitle").value = config.prizeTitle;
    qs("#configDrawDate").value = config.drawDate.slice(0, 16);
    qs("#configPrice").value = config.price;
    qs("#configCurrency").value = config.currency;
    qs("#configTotalNumbers").value = config.totalNumbers;
    qs("#configSoldNumbers").value = config.soldNumbers;
    qs("#configPrizeDescription").value = config.prizeDescription;

    qs("#saveConfig").addEventListener("click", () => {
      const updated = {
        prizeTitle: qs("#configPrizeTitle").value.trim(),
        drawDate: new Date(qs("#configDrawDate").value).toISOString(),
        price: Number(qs("#configPrice").value),
        currency: qs("#configCurrency").value.trim() || "Bs",
        totalNumbers: Math.max(1, Number(qs("#configTotalNumbers").value)),
        soldNumbers: Math.max(0, Number(qs("#configSoldNumbers").value)),
        prizeDescription: qs("#configPrizeDescription").value.trim()
      };

      updated.soldNumbers = Math.min(updated.totalNumbers, updated.soldNumbers);
      localStorage.setItem("utopiaConfig", JSON.stringify(updated));
      qs("#configMessage").style.color = "#087a3e";
      qs("#configMessage").textContent = "Configuración guardada. Recarga la página pública para ver los cambios.";
      updateStats();
    });
  }

  function renderEntries() {
    const tbody = qs("#entriesTable");
    const entries = loadEntries();
    tbody.innerHTML = "";

    if (!entries.length) {
      tbody.innerHTML = '<tr><td colspan="7">Todavía no existen participaciones registradas.</td></tr>';
      return;
    }

    entries
      .slice()
      .reverse()
      .forEach((entry) => {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td><strong>${escapeHtml(entry.code)}</strong><br><small>${new Date(entry.createdAt).toLocaleString("es-BO")}</small></td>
          <td>${escapeHtml(entry.name)}<br><small>${escapeHtml(entry.phone)} · ${escapeHtml(entry.city)}</small></td>
          <td>${entry.numbers.map((n) => String(n).padStart(4, "0")).join(", ")}</td>
          <td>${formatNumber(entry.amount)} ${escapeHtml(entry.currency)}</td>
          <td>${escapeHtml(entry.paymentMethod)}</td>
          <td><strong>${escapeHtml(entry.status)}</strong></td>
          <td>
            <div class="table-actions">
              <button class="action-approve" data-id="${entry.id}" data-status="Aprobado">Aprobar</button>
              <button class="action-pending" data-id="${entry.id}" data-status="Pendiente">Pendiente</button>
              <button class="action-reject" data-id="${entry.id}" data-status="Rechazado">Rechazar</button>
            </div>
          </td>
        `;
        tbody.appendChild(row);
      });

    qsa("[data-status]").forEach((button) => {
      button.addEventListener("click", () => {
        const updated = loadEntries().map((entry) =>
          entry.id === button.dataset.id
            ? { ...entry, status: button.dataset.status, updatedAt: new Date().toISOString() }
            : entry
        );
        saveEntries(updated);
        refresh();
      });
    });
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function exportCsv() {
    const entries = loadEntries();
    const header = ["Código", "Nombre", "WhatsApp", "Ciudad", "Números", "Total", "Moneda", "Método", "Estado", "Fecha"];
    const rows = entries.map((entry) => [
      entry.code,
      entry.name,
      entry.phone,
      entry.city,
      entry.numbers.join(" "),
      entry.amount,
      entry.currency,
      entry.paymentMethod,
      entry.status,
      entry.createdAt
    ]);

    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(","))
      .join("\n");

    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "participantes-sorteos-utopia.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function runDraw() {
    const approved = loadEntries().filter((entry) => entry.status === "Aprobado");
    const tickets = approved.flatMap((entry) =>
      entry.numbers.map((number) => ({ number, entry }))
    );

    const message = qs("#drawMessage");
    if (!tickets.length) {
      message.style.color = "#b42318";
      message.textContent = "No existen participaciones aprobadas.";
      return;
    }

    const numberDisplay = qs("#drawNumber");
    const winnerDisplay = qs("#drawWinner");
    const codeDisplay = qs("#drawWinnerCode");
    const numberLength = Math.max(4, String(loadConfig().totalNumbers - 1).length);
    let spins = 0;

    message.textContent = "Seleccionando entre los números aprobados...";
    qs("#runDraw").disabled = true;

    const interval = window.setInterval(() => {
      numberDisplay.textContent = String(
        tickets[Math.floor(Math.random() * tickets.length)].number
      ).padStart(numberLength, "0");
      spins += 1;

      if (spins >= 28) {
        window.clearInterval(interval);
        const winner = tickets[Math.floor(Math.random() * tickets.length)];
        numberDisplay.textContent = String(winner.number).padStart(numberLength, "0");
        winnerDisplay.textContent = winner.entry.name;
        codeDisplay.textContent = winner.entry.code;

        const drawRecord = {
          number: winner.number,
          entryId: winner.entry.id,
          code: winner.entry.code,
          name: winner.entry.name,
          performedAt: new Date().toISOString()
        };
        localStorage.setItem("utopiaLastDraw", JSON.stringify(drawRecord));

        message.style.color = "#087a3e";
        message.textContent = `Resultado registrado el ${new Date(drawRecord.performedAt).toLocaleString("es-BO")}.`;
        qs("#runDraw").disabled = false;
      }
    }, 95);
  }

  function restoreDraw() {
    try {
      const draw = JSON.parse(localStorage.getItem("utopiaLastDraw") || "null");
      if (!draw) return;
      const numberLength = Math.max(4, String(loadConfig().totalNumbers - 1).length);
      qs("#drawNumber").textContent = String(draw.number).padStart(numberLength, "0");
      qs("#drawWinner").textContent = draw.name;
      qs("#drawWinnerCode").textContent = draw.code;
      qs("#drawMessage").textContent =
        `Último resultado: ${new Date(draw.performedAt).toLocaleString("es-BO")}.`;
    } catch {}
  }

  function refresh() {
    updateStats();
    renderEntries();
    restoreDraw();
  }

  switchViews();
  setupConfig();
  qs("#exportEntries").addEventListener("click", exportCsv);
  qs("#runDraw").addEventListener("click", runDraw);
  qs("#resetLocalData").addEventListener("click", () => {
    if (!confirm("¿Borrar participaciones, configuración y resultado local de prueba?")) return;
    localStorage.removeItem("utopiaEntries");
    localStorage.removeItem("utopiaConfig");
    localStorage.removeItem("utopiaLastDraw");
    location.reload();
  });
  refresh();
})();
