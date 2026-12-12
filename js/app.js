// ================= Abacus Convention Center =================
// Notun package add korte: PACKAGES array-te ekta object jog korun.
const PACKAGES = [
  {
    id: "business", name: "Business Fair", price: 300, unit: "per day", icon: "fa-store",
    desc: "For book fairs, craft fairs and small exhibitions.",
    features: ["Hall access up to 500 guests", "Security & cleaning", "Event support staff", "Basic stall decoration", "Billed per day"],
  },
  {
    id: "wedding-basic", name: "Wedding Basic", price: 500, unit: "per shift", icon: "fa-ring",
    desc: "A complete wedding with the essentials covered.",
    features: ["Full hall access", "Food arrangement", "Management support", "Stage & décor design", "Billed per shift"],
  },
  {
    id: "wedding-plus", name: "Wedding Plus", price: 800, unit: "per shift", icon: "fa-heart", popular: true,
    desc: "Our premium plan for an unforgettable wedding.",
    features: ["Full hall access", "Dedicated event team", "Buffet food service", "Premium décor & lighting", "Photo booth corner"],
  },
  {
    id: "corporate", name: "Corporate Event", price: 1200, unit: "per day", icon: "fa-briefcase",
    desc: "Conferences, seminars and product launches.",
    features: ["Full hall access", "Dedicated event team", "Sound, projector & Wi-Fi", "Buffet lunch & tea breaks", "Registration desk"],
  },
];

const CATERING_PER_GUEST = 8;
const $ = (s) => document.querySelector(s);
const money = (n) => "$" + n.toLocaleString("en-US");
const byId = (id) => PACKAGES.find((p) => p.id === id);

// ---------- Packages ----------
function renderPackages() {
  $("#packageList").innerHTML = PACKAGES.map((p) => `
    <div class="col-md-6 col-xl-3 reveal">
      <div class="plan${p.popular ? " popular" : ""}">
        ${p.popular ? `<span class="plan-tag">Most Popular</span>` : ""}
        <div class="plan-icon"><i class="fa-solid ${p.icon}"></i></div>
        <h3>${p.name}</h3>
        <p class="plan-desc">${p.desc}</p>
        <div class="price">${money(p.price)} <small>/ ${p.unit}</small></div>
        <ul>${p.features.map((f) => `<li><i class="fa-solid fa-check"></i>${f}</li>`).join("")}</ul>
        <button class="choose" data-plan="${p.id}">Choose Plan</button>
      </div>
    </div>`).join("");

  $("#pkg").innerHTML = PACKAGES.map((p) =>
    `<option value="${p.id}"${p.popular ? " selected" : ""}>${p.name} – ${money(p.price)}</option>`).join("");
}

// ---------- Live estimate ----------
function getEstimate() {
  const p = byId($("#pkg").value);
  const days = +$("#days").value;
  const guests = +$("#guests").value;
  const catering = $("#catering").checked ? guests * CATERING_PER_GUEST * days : 0;
  return { p, days, guests, base: p.price, venue: p.price * days, catering, total: p.price * days + catering };
}

function updateEstimate() {
  const e = getEstimate();
  $("#guestsOut").textContent = e.guests.toLocaleString("en-US");
  $("#estPkg").textContent = e.p.name;
  $("#estBase").textContent = money(e.base);
  $("#estDaysLbl").textContent = `Venue × ${e.days} day${e.days > 1 ? "s" : ""}`;
  $("#estDays").textContent = money(e.venue);
  $("#estCatLbl").textContent = $("#catering").checked ? `Catering (${e.guests.toLocaleString("en-US")} guests)` : "Catering (not added)";
  $("#estCat").textContent = money(e.catering);
  const t = $("#estTotal");
  t.textContent = money(e.total);
  t.classList.add("flash");
  setTimeout(() => t.classList.remove("flash"), 200);
}

// ---------- Booking form ----------
function setupBooking() {
  const form = $("#bookingForm");
  const date = $("#date");
  const tomorrow = new Date(Date.now() + 864e5);
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  date.min = iso(tomorrow);

  ["#pkg", "#days", "#guests", "#catering"].forEach((s) => $(s).addEventListener("input", updateEstimate));
  form.querySelectorAll("input, select").forEach((el) =>
    el.addEventListener("input", () => form.classList.contains("was-validated") && el.checkValidity()));

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    form.classList.add("was-validated");
    if (!form.checkValidity()) {
      form.querySelector(":invalid")?.focus();
      return;
    }
    const e = getEstimate();
    const ref = "ABC-" + Math.random().toString(36).slice(2, 7).toUpperCase();
    const when = new Date(date.value + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    $("#sName").textContent = $("#name").value.trim();
    $("#sSummary").innerHTML = [
      ["Booking ref", ref], ["Package", e.p.name], ["Date", `${when} (${e.days} day${e.days > 1 ? "s" : ""})`],
      ["Guests", e.guests.toLocaleString("en-US")], ["Estimated total", money(e.total)],
    ].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join("");

    try {
      const list = JSON.parse(localStorage.getItem("abacus-bookings") || "[]");
      list.push({ ref, name: $("#name").value.trim(), pkg: e.p.id, date: date.value, guests: e.guests, total: e.total });
      localStorage.setItem("abacus-bookings", JSON.stringify(list));
    } catch {}

    bootstrap.Modal.getOrCreateInstance($("#successModal")).show();
    form.reset();
    form.classList.remove("was-validated");
    $("#pkg").value = "wedding-plus";
    updateEstimate();
  });
}

// ---------- "Choose plan" -> booking ----------
document.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-plan]");
  if (!btn) return;
  $("#pkg").value = btn.dataset.plan;
  updateEstimate();
  $("#booking").scrollIntoView({ behavior: "smooth" });
  setTimeout(() => $("#name").focus({ preventScroll: true }), 700);
});

// ---------- Subscribe ----------
$("#subscribeForm").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const f = ev.currentTarget, msg = $("#subMsg"), email = $("#subEmail").value.trim();
  f.classList.remove("error");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    void f.offsetWidth;
    f.classList.add("error");
    msg.innerHTML = `<i class="fa-solid fa-triangle-exclamation me-1"></i> ${email ? "Please enter a valid email address." : "Email is required."}`;
    return;
  }
  msg.innerHTML = `<i class="fa-solid fa-circle-check me-1"></i> Subscribed! We'll send offers to ${email}.`;
  f.reset();
});

// ---------- Navbar, back-to-top, mobile menu ----------
function onScroll() {
  $("#mainNav").classList.toggle("scrolled", scrollY > 40);
  $("#toTop").classList.toggle("show", scrollY > 600);
}
addEventListener("scroll", onScroll, { passive: true });
$("#toTop").addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
document.querySelectorAll("#navMenu a").forEach((a) =>
  a.addEventListener("click", () => {
    const menu = $("#navMenu");
    if (menu.classList.contains("show")) bootstrap.Collapse.getOrCreateInstance(menu).hide();
  }));

// ---------- Count-up stats ----------
function countUp(el) {
  const end = +el.dataset.count, suffix = el.dataset.suffix || "", t0 = performance.now(), dur = 1600;
  const step = (t) => {
    const k = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
    el.textContent = v.toLocaleString("en-US") + suffix;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- Init ----------
renderPackages();
updateEstimate();
setupBooking();
onScroll();

const io = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("visible");
      if (en.target.dataset.count) countUp(en.target);
      io.unobserve(en.target);
    }), { threshold: 0.15 })
  : null;
document.querySelectorAll(".reveal, [data-count]").forEach((el) => {
  if (io) io.observe(el);
  else { el.classList.add("visible"); if (el.dataset.count) el.textContent = (+el.dataset.count).toLocaleString("en-US") + (el.dataset.suffix || ""); }
});
