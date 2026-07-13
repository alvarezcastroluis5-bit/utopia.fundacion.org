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

  const formatNumber = (value) =>
    new Intl.NumberFormat("es-BO").format(Number(value || 0));

  const loadConfig = () => {
    try {
      return { ...DEFAULT_CONFIG, ...JSON.parse(localStorage.getItem("utopiaConfig") || "{}") };
    } catch {
      return { ...DEFAULT_CONFIG };
    }
  };

  const config = loadConfig();

  const qs = (selector) => document.querySelector(selector);
  const qsa = (selector) => [...document.querySelectorAll(selector)];

  function applyConfig() {
    const date = new Date(config.drawDate);
    const dateFormatter = new Intl.DateTimeFormat("es-BO", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });

    qs("#drawDateLabel").textContent = dateFormatter.format(date).toUpperCase().replace(".", "");
    qs("#drawTimeLabel").textContent =
      date.toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" }) + " HRS";
    qs("#priceLabel").textContent = `${formatNumber(config.price)} ${config.currency}`;
    qs("#prizeTitle").textContent = config.prizeTitle;
    qs("#prizeDescription").textContent = config.prizeDescription;

    const sold = Math.min(config.totalNumbers, Math.max(0, config.soldNumbers));
    const available = Math.max(0, config.totalNumbers - sold);
    const percent = config.totalNumbers ? Math.round((sold / config.totalNumbers) * 100) : 0;

    qs("#totalNumbers").textContent = formatNumber(config.totalNumbers);
    qs("#soldNumbers").textContent = formatNumber(sold);
    qs("#availableNumbers").textContent = formatNumber(available);
    qs("#soldPercent").textContent = `${percent}%`;
    qs("#soldProgress").style.width = `${percent}%`;
  }

  function startCountdown() {
    const target = new Date(config.drawDate).getTime();

    const update = () => {
      const difference = Math.max(0, target - Date.now());
      const days = Math.floor(difference / 86400000);
      const hours = Math.floor((difference % 86400000) / 3600000);
      const minutes = Math.floor((difference % 3600000) / 60000);
      const seconds = Math.floor((difference % 60000) / 1000);

      qs("#days").textContent = String(days).padStart(2, "0");
      qs("#hours").textContent = String(hours).padStart(2, "0");
      qs("#minutes").textContent = String(minutes).padStart(2, "0");
      qs("#seconds").textContent = String(seconds).padStart(2, "0");
    };

    update();
    window.setInterval(update, 1000);
  }

  function createTicker() {
    const track = qs("#tickerTrack");
    const quantity = 42;

    for (let i = 0; i < quantity; i += 1) {
      const digit = document.createElement("span");
      digit.className = "ticker-digit";
      digit.textContent = Math.floor(Math.random() * 10);
      track.appendChild(digit);

      const speed = 140 + Math.floor(Math.random() * 360);
      window.setInterval(() => {
        digit.classList.remove("flipping");
        void digit.offsetWidth;
        digit.classList.add("flipping");
        window.setTimeout(() => {
          digit.textContent = Math.floor(Math.random() * 10);
        }, 80);
      }, speed);
    }
  }

  function setupMenu() {
    const button = qs("#menuToggle");
    const nav = qs("#mainNav");

    button.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      button.setAttribute("aria-expanded", String(open));
    });

    qsa("#mainNav a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        button.setAttribute("aria-expanded", "false");
      });
    });
  }

  function loadEntries() {
    try {
      return JSON.parse(localStorage.getItem("utopiaEntries") || "[]");
    } catch {
      return [];
    }
  }

  function saveEntries(entries) {
    localStorage.setItem("utopiaEntries", JSON.stringify(entries));
  }

  function createSoldSet() {
    const sold = new Set();

    // Deterministic visual demo of sold numbers.
    for (let i = 0; i < config.soldNumbers; i += 1) {
      sold.add((i * 37 + 19) % config.totalNumbers);
    }

    loadEntries()
      .filter((entry) => entry.status === "Aprobado")
      .flatMap((entry) => entry.numbers)
      .forEach((number) => sold.add(Number(number)));

    return sold;
  }

  function setupParticipation() {
    const modal = qs("#participationModal");
    const openButton = qs("#openParticipation");
    const closeButton = qs("#closeParticipation");
    const grid = qs("#numberGrid");
    const selectedChips = qs("#selectedChips");
    const totalLabel = qs("#selectionTotal");
    const pageLabel = qs("#pageLabel");
    const soldSet = createSoldSet();

    const state = {
      page: 0,
      pageSize: 100,
      selected: new Set()
    };

    const maxPage = Math.max(0, Math.ceil(config.totalNumbers / state.pageSize) - 1);
    const numberLength = Math.max(4, String(config.totalNumbers - 1).length);
    const formatTicket = (value) => String(value).padStart(numberLength, "0");

    function renderSelected() {
      selectedChips.innerHTML = "";
      const numbers = [...state.selected].sort((a, b) => a - b);

      if (!numbers.length) {
        selectedChips.innerHTML = '<span class="empty-selection">Ninguno todavía</span>';
      } else {
        numbers.forEach((number) => {
          const chip = document.createElement("span");
          chip.textContent = formatTicket(number);
          selectedChips.appendChild(chip);
        });
      }

      totalLabel.textContent = `${formatNumber(numbers.length * config.price)} ${config.currency}`;
    }

    function renderPage() {
      grid.innerHTML = "";
      const start = state.page * state.pageSize;
      const end = Math.min(config.totalNumbers, start + state.pageSize);
      pageLabel.textContent = `Números ${formatTicket(start)}–${formatTicket(Math.max(start, end - 1))}`;

      for (let number = start; number < end; number += 1) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "number-button";
        button.textContent = formatTicket(number);

        if (soldSet.has(number)) {
          button.classList.add("sold");
          button.disabled = true;
          button.title = "Número vendido";
        }

        if (state.selected.has(number)) {
          button.classList.add("selected");
        }

        button.addEventListener("click", () => {
          if (state.selected.has(number)) state.selected.delete(number);
          else state.selected.add(number);
          renderPage();
          renderSelected();
        });

        grid.appendChild(button);
      }
    }

    openButton.addEventListener("click", () => {
      if (typeof modal.showModal === "function") modal.showModal();
      else modal.setAttribute("open", "");
      renderPage();
      renderSelected();
    });

    closeButton.addEventListener("click", () => modal.close());

    qs("#previousPage").addEventListener("click", () => {
      state.page = Math.max(0, state.page - 1);
      renderPage();
    });

    qs("#nextPage").addEventListener("click", () => {
      state.page = Math.min(maxPage, state.page + 1);
      renderPage();
    });

    qs("#searchNumber").addEventListener("click", () => {
      const value = Number(qs("#numberSearch").value);
      if (!Number.isInteger(value) || value < 0 || value >= config.totalNumbers) {
        alert(`Ingresa un número entre 0 y ${config.totalNumbers - 1}.`);
        return;
      }

      state.page = Math.floor(value / state.pageSize);
      renderPage();
      const target = [...grid.children].find((button) => button.textContent === formatTicket(value));
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
      target?.focus();
    });

    qs("#randomNumbers").addEventListener("click", () => {
      let attempts = 0;
      while (state.selected.size < 5 && attempts < config.totalNumbers * 2) {
        const random = Math.floor(Math.random() * config.totalNumbers);
        if (!soldSet.has(random)) state.selected.add(random);
        attempts += 1;
      }
      renderPage();
      renderSelected();
    });

    qs("#participationForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const message = qs("#formMessage");
      message.textContent = "";

      if (!state.selected.size) {
        message.style.color = "#b42318";
        message.textContent = "Selecciona al menos un número.";
        return;
      }

      const name = qs("#participantName").value.trim();
      const phone = qs("#participantPhone").value.trim();
      const city = qs("#participantCity").value.trim();
      const paymentMethod = qs("#paymentMethod").value;
      const acceptTerms = qs("#acceptTerms").checked;

      if (!name || !phone || !city || !paymentMethod || !acceptTerms) {
        message.style.color = "#b42318";
        message.textContent = "Completa todos los campos y acepta los términos.";
        return;
      }

      const entries = loadEntries();
      const code = `UTP-${new Date().getFullYear()}-${String(entries.length + 1).padStart(6, "0")}`;
      const entry = {
        id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
        code,
        name,
        phone,
        city,
        paymentMethod,
        numbers: [...state.selected].sort((a, b) => a - b),
        amount: state.selected.size * config.price,
        currency: config.currency,
        status: "Pendiente",
        createdAt: new Date().toISOString()
      };

      entries.push(entry);
      saveEntries(entries);

      message.style.color = "#0b8c45";
      message.innerHTML = `Participación registrada. Tu código es <strong>${code}</strong>. El pago debe ser validado por Fundación Utopía.`;

      state.selected.clear();
      renderSelected();
      renderPage();

      window.setTimeout(() => {
        event.target.reset();
      }, 1500);
    });
  }

  applyConfig();
  startCountdown();
  createTicker();
  setupMenu();
  setupParticipation();
})();
