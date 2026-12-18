document.addEventListener("DOMContentLoaded", () => {
  /* ===== Footer year ===== */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ===== Mobile menu ===== */
  const toggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");

  const closeMenu = () => {
    navLinks.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    toggle.textContent = "☰";
  };

  if (toggle && navLinks) {
    toggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      toggle.textContent = open ? "✕" : "☰";
    });
    navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
  }

  /* ===== Header shadow + back-to-top button ===== */
  const header = document.querySelector(".site-header");
  const backToTop = document.createElement("button");
  backToTop.className = "back-to-top";
  backToTop.setAttribute("aria-label", "Back to top");
  backToTop.textContent = "↑";
  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  document.body.appendChild(backToTop);

  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle("scrolled", y > 10);
    backToTop.classList.toggle("show", y > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ===== Highlight active nav link ===== */
  const sectionLinks = [...document.querySelectorAll('.nav-links a[href^="#"]:not(.btn)')];
  const sections = sectionLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          sectionLinks.forEach((a) =>
            a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id)
          );
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => navObserver.observe(s));

    /* ===== Reveal on scroll ===== */
    const revealEls = document.querySelectorAll(
      ".step-card, .service, .tl-item, .commit-grid > div, .resource, .warning-box, details"
    );
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el, i) => {
      el.classList.add("reveal");
      el.style.transitionDelay = `${(i % 3) * 80}ms`;
      revealObserver.observe(el);
    });
  }

  /* ===== FAQ: only one open at a time ===== */
  const faqItems = document.querySelectorAll("#faq details");
  faqItems.forEach((d) =>
    d.addEventListener("toggle", () => {
      if (d.open) faqItems.forEach((other) => other !== d && (other.open = false));
    })
  );

  /* ===== Populate state dropdown ===== */
  const states = [
    "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
    "Delaware", "District of Columbia", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois",
    "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts",
    "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada",
    "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota",
    "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina",
    "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington",
    "West Virginia", "Wisconsin", "Wyoming", "Outside the United States",
  ];
  const stateSelect = document.querySelector('select[name="state"]');
  if (stateSelect) {
    states.forEach((s) => stateSelect.add(new Option(s, s)));
  }

  /* ===== Case form validation ===== */
  const form = document.getElementById("case-form");
  if (!form) return;

  const status = form.querySelector(".form-status");
  const dateInput = form.querySelector('input[name="date"]');
  if (dateInput) dateInput.max = new Date().toISOString().split("T")[0];

  // Patterns for sensitive data the form asks people NOT to include
  const sensitivePatterns = [
    { re: /\b\d{3}-\d{2}-\d{4}\b/, label: "a Social Security number" },
    { re: /\b(?:\d[ -]?){13,19}\b/, label: "a card or account number" },
    { re: /\bpassword\s*[:=]/i, label: "a password" },
  ];

  const clearError = (field) => {
    field.classList.remove("invalid");
    const label = field.closest("label");
    label?.classList.remove("invalid");
    label?.querySelector(".error-msg")?.remove();
  };

  const showError = (field, msg) => {
    clearError(field);
    const label = field.closest("label");
    if (field.type === "checkbox") {
      label?.classList.add("invalid");
    } else {
      field.classList.add("invalid");
    }
    const err = document.createElement("span");
    err.className = "error-msg";
    err.textContent = msg;
    label?.appendChild(err);
  };

  const validateField = (field) => {
    clearError(field);
    const value = field.value.trim();

    if (field.type === "checkbox") {
      if (field.required && !field.checked) {
        showError(field, "Please confirm to continue.");
        return false;
      }
      return true;
    }
    if (field.required && !value) {
      showError(field, "This field is required.");
      return false;
    }
    if (field.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      showError(field, "Please enter a valid email address.");
      return false;
    }
    if (field.type === "tel" && value && value.replace(/\D/g, "").length < 7) {
      showError(field, "Please enter a valid phone number.");
      return false;
    }
    if (field.name === "details" && value) {
      if (value.length < 20) {
        showError(field, "Please give a little more detail (at least 20 characters).");
        return false;
      }
      const hit = sensitivePatterns.find((p) => p.re.test(value));
      if (hit) {
        showError(field, `This looks like it may contain ${hit.label}. Please remove it for your safety.`);
        return false;
      }
    }
    return true;
  };

  const fields = form.querySelectorAll("input, select, textarea");
  fields.forEach((f) => {
    f.addEventListener("blur", () => validateField(f));
    f.addEventListener("input", () => f.classList.contains("invalid") && validateField(f));
    f.addEventListener("change", () => validateField(f));
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    status.textContent = "";
    status.className = "form-status";

    let firstInvalid = null;
    fields.forEach((f) => {
      if (!validateField(f) && !firstInvalid) firstInvalid = f;
    });

    if (firstInvalid) {
      status.textContent = "Please fix the highlighted fields.";
      status.classList.add("error");
      firstInvalid.focus();
      return;
    }

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = "Submitting…";

    // TODO: replace this simulated delay with a real request to your backend, e.g.
    // fetch("/api/cases", { method: "POST", body: new FormData(form) })
    setTimeout(() => {
      form.reset();
      button.disabled = false;
      button.textContent = "Submit Case for Review";
      status.textContent = "Thank you. Your case has been received — a case specialist will contact you within 1–2 business days.";
      status.classList.add("success");
    }, 1000);
  });
});
