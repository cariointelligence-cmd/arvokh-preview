(function () {
  const header = document.querySelector(".site-header");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 12);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const toggle = document.querySelector(".menu-toggle");
  const drawer = document.querySelector(".mobile-drawer");
  if (toggle && drawer) {
    const setOpen = (open) => {
      drawer.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    };
    toggle.addEventListener("click", () => setOpen(!drawer.classList.contains("open")));
    drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") setOpen(false); });
  }

  const pills = document.querySelectorAll(".topic-pill");
  const topicInput = document.getElementById("f-topic");
  pills.forEach((p) => {
    p.addEventListener("click", () => {
      pills.forEach((x) => { x.classList.remove("active"); x.setAttribute("aria-pressed", "false"); });
      p.classList.add("active");
      p.setAttribute("aria-pressed", "true");
      if (topicInput) topicInput.value = p.dataset.topic || p.textContent.trim();
    });
  });

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy || "";
      try {
        await navigator.clipboard.writeText(val);
        const span = btn.querySelector("span");
        if (span) {
          span.textContent = "Kopioitu";
          setTimeout(() => { span.textContent = "Kopioi"; }, 2000);
        }
      } catch (_) {}
    });
  });

  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  if (form && status) {
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const name = (form.querySelector("#f-name")?.value || "").trim();
      const email = (form.querySelector("#f-email")?.value || "").trim();
      const msg = (form.querySelector("#f-msg")?.value || "").trim();
      const consent = form.querySelector("#f-consent")?.checked;
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!name || !validEmail || msg.length < 4 || !consent) {
        status.className = "form-status err";
        status.textContent = "Tarkista pakolliset kent\u00e4t (nimi, s\u00e4hk\u00f6posti, viesti ja tietosuoja).";
        return;
      }
      status.className = "form-status ok";
      status.textContent = "Kiitos viestist\u00e4si! Esikatseluversiossa lomakkeen tiedot on tarkistettu; julkaisun yhteydess\u00e4 lomake kytket\u00e4\u00e4n suoraan osoitteeseen info@arvokh.fi.";
      form.reset();
    });
  }

  const els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    els.forEach((el) => io.observe(el));
  } else {
    els.forEach((el) => el.classList.add("in"));
  }
})();
