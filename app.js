(function () {
  /* 1. Live Europe/Helsinki Office & Phone Status */
  function updateHelsinkiStatus() {
    const el = document.getElementById("live-hours-text");
    const dot = document.getElementById("live-hours-dot");
    if (!el || !dot) return;
    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Helsinki", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false
      }).formatToParts(now);
      const get = (t) => (parts.find((p) => p.type === t) || {}).value || "";
      const wd = get("weekday");
      const h = parseInt(get("hour"), 10);
      const m = parseInt(get("minute"), 10);
      const mins = h * 60 + m;
      const isWeekday = !["Sat", "Sun"].includes(wd);
      if (isWeekday && mins >= 540 && mins < 720) {
        dot.classList.add("open");
        el.textContent = "Puhelinpalvelu ja toimisto auki nyt (klo 9-12 / 9-15)";
      } else if (isWeekday && mins >= 720 && mins < 900) {
        dot.classList.add("open");
        el.textContent = "Toimisto auki nyt klo 15 asti · Sähköiset lomakkeet 24/7";
      } else {
        dot.classList.remove("open");
        el.textContent = "Sähköiset lomakkeet 24/7 · Puhelinpalvelu arkisin klo 9-12";
      }
    } catch (_) {
      el.textContent = "Puhelinpalvelu arkisin klo 9-12 · Toimisto arkisin klo 9-15";
    }
  }
  updateHelsinkiStatus();

  /* Mobile menu drawer */
  const menuBtn = document.querySelector(".menu-btn");
  const drawer = document.getElementById("mobile-drawer");
  if (menuBtn && drawer) {
    const setOpen = (o) => {
      drawer.classList.toggle("open", o);
      menuBtn.setAttribute("aria-expanded", o ? "true" : "false");
    };
    menuBtn.addEventListener("click", () => setOpen(!drawer.classList.contains("open")));
    drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") setOpen(false); });
  }

  /* Toast helper */
  const toast = document.getElementById("toast");
  let toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  /* 2. Interactive Editorial Split Service Switcher */
  const sTabs = document.querySelectorAll(".service-tab");
  const sPanels = document.querySelectorAll(".service-panel");
  sTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const id = tab.dataset.service;
      sTabs.forEach((t) => { t.classList.toggle("active", t === tab); t.setAttribute("aria-selected", t === tab ? "true" : "false"); });
      sPanels.forEach((p) => p.classList.toggle("active", p.dataset.panel === id));
    });
  });

  /* 3. Instant Resident E-Service Finder */
  const fTabs = document.querySelectorAll(".filter-tab");
  const fSearch = document.getElementById("finder-search");
  const fItems = document.querySelectorAll(".finder-item");
  const fEmpty = document.getElementById("finder-empty");
  let activeCat = "Kaikki";
  function applyFinder() {
    const q = (fSearch?.value || "").trim().toLowerCase();
    let shown = 0;
    fItems.forEach((item) => {
      const cat = item.dataset.cat || "";
      const hay = (item.dataset.search || "").toLowerCase();
      const ok = (activeCat === "Kaikki" || cat === activeCat) && (!q || hay.includes(q));
      item.classList.toggle("hidden", !ok);
      if (ok) shown++;
    });
    if (fEmpty) fEmpty.style.display = shown === 0 ? "block" : "none";
  }
  fTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCat = btn.dataset.cat || "Kaikki";
      fTabs.forEach((b) => b.classList.toggle("active", b === btn));
      applyFinder();
    });
  });
  if (fSearch) fSearch.addEventListener("input", applyFinder);

  /* 4. Interactive Board Quote Scoper */
  const typeBtns = document.querySelectorAll(".choice-btn[data-btype]");
  const unitsRange = document.getElementById("scoper-units");
  const unitsVal = document.getElementById("scoper-units-val");
  const needBoxes = document.querySelectorAll(".need-check");
  const previewEl = document.getElementById("scoper-preview");
  const fillBtn = document.getElementById("scoper-fill");
  const copyBriefBtn = document.getElementById("scoper-copy");
  let btype = "Kerrostalo";

  function buildBrief() {
    const units = unitsRange ? unitsRange.value : "24";
    if (unitsVal) unitsVal.textContent = units + " huoneistoa";
    const needs = [...needBoxes].filter((c) => c.checked).map((c) => c.value);
    const lines = [
      "TARJOUSKARTOITUS / TALOYHTIÖ",
      "Talotyyppi: " + btype,
      "Huoneistojen määrä: " + units + " kpl",
      "Keskeiset tarpeet: " + (needs.length ? needs.join(", ") : "Kokonaisvaltainen isännöinti"),
      "",
      "Toiveena selkeä, ennustettava isännöintitarjous ja tutustumiskeskustelu hallituksen kanssa."
    ];
    const txt = lines.join("\n");
    if (previewEl) previewEl.textContent = txt;
    return txt;
  }
  typeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      btype = btn.dataset.btype || "Kerrostalo";
      typeBtns.forEach((b) => b.classList.toggle("active", b === btn));
      buildBrief();
    });
  });
  if (unitsRange) unitsRange.addEventListener("input", buildBrief);
  needBoxes.forEach((c) => c.addEventListener("change", buildBrief));
  buildBrief();

  if (fillBtn) {
    fillBtn.addEventListener("click", () => {
      const txt = buildBrief();
      const topic = document.getElementById("f-topic");
      const msg = document.getElementById("f-msg");
      if (topic) topic.value = "Tarjouspyyntö taloyhtiölle";
      if (msg) msg.value = txt;
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => document.getElementById("f-name")?.focus(), 450);
      showToast("Kartoitus täytetty tarjouslomakkeelle");
    });
  }
  if (copyBriefBtn) {
    copyBriefBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(buildBrief());
        showToast("Yhteenveto kopioitu leikepöydälle");
      } catch (_) {}
    });
  }

  /* 5. Click-to-copy contact chips */
  document.querySelectorAll(".copy-chip").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy || "";
      try {
        await navigator.clipboard.writeText(val);
        showToast("Kopioitu leikepöydälle: " + val);
      } catch (_) {}
    });
  });

  /* Contact Form Validation */
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-msg");
  if (form && status) {
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const name = (document.getElementById("f-name")?.value || "").trim();
      const em = (document.getElementById("f-email")?.value || "").trim();
      const msg = (document.getElementById("f-msg")?.value || "").trim();
      const okConsent = document.getElementById("f-consent")?.checked;
      const validEmail = em.includes("@") && em.includes(".") && !em.includes(" ");
      if (!name || !validEmail || msg.length < 4 || !okConsent) {
        status.className = "form-msg err";
        status.textContent = "Tarkista pakolliset kentät (nimi, sähköposti, viesti ja tietosuojaselosteen hyväksyntä).";
        return;
      }
      status.className = "form-msg ok";
      status.textContent = "Kiitos yhteydenotostasi! Lomake on vahvistettu. Julkaisun yhteydessä viesti ohjataan suoraan osoitteeseen " + "info@arvokh.fi" + ".";
      form.reset();
    });
  }
})();
