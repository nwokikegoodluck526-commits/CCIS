// Mobile menu
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");
toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});
links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// US states dropdown
const STATES = [
  "Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut","Delaware",
  "District of Columbia","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas",
  "Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan","Minnesota","Mississippi",
  "Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey","New Mexico","New York",
  "North Carolina","North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island",
  "South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont","Virginia","Washington",
  "West Virginia","Wisconsin","Wyoming",
];
const stateSelect = document.querySelector('select[name="state"]');
STATES.forEach((s) => stateSelect.add(new Option(s, s)));

// Case form
const form = document.getElementById("case-form");
const status = form.querySelector(".form-status");

// Block obviously sensitive data from being submitted (seed phrases, SSNs, card numbers)
const SENSITIVE = [
  { re: /\b\d{3}-\d{2}-\d{4}\b/, msg: "a Social Security number" },
  { re: /\b(?:\d[ -]?){13,19}\b/, msg: "a card or account number" },
  { re: /\b(seed phrase|recovery phrase|private key|password)\s*[:=]/i, msg: "a password or wallet key" },
];

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  status.className = "form-status";
  status.textContent = "";

  let valid = true;
  form.querySelectorAll("[required]").forEach((el) => {
    const ok = el.type === "checkbox" ? el.checked : el.value.trim() !== "" && el.checkValidity();
    el.classList.toggle("invalid", !ok);
    if (!ok) valid = false;
  });
  if (!valid) {
    status.classList.add("err");
    status.textContent = "Please complete the highlighted fields.";
    return;
  }

  const details = form.details.value;
  const hit = SENSITIVE.find((s) => s.re.test(details));
  if (hit) {
    status.classList.add("err");
    status.textContent = `It looks like your message includes ${hit.msg}. Please remove it — we never need this information.`;
    form.details.classList.add("invalid");
    return;
  }

  const data = Object.fromEntries(new FormData(form).entries());

  // TODO: send `data` to your backend or form service, e.g.:
  // await fetch("/api/cases", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  console.log("Case submission:", data);

  form.reset();
  status.classList.add("ok");
  status.textContent = "Thank you. Your case has been received — a case specialist will contact you within 1–2 business days.";
});
