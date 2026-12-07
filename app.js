// Student Events Finder — plain JavaScript, no backend.

const STORAGE_KEY = "sef-saved-events";
const app = document.getElementById("app");

// ---------- Data ----------
function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

// Turn "day offset" sample data into real dates.
const EVENTS = SAMPLE_EVENTS.map(e => {
  const date = startOfToday();
  date.setDate(date.getDate() + e.day);
  const [h, m] = e.time.split(":").map(Number);
  date.setHours(h, m);
  return { ...e, date };
});

// Rule: past events are never shown.
function upcomingEvents() {
  const today = startOfToday();
  return EVENTS.filter(e => e.date >= today).sort((a, b) => a.date - b.date);
}

// ---------- Saved events (localStorage) ----------
function loadSaved() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
let saved = loadSaved();

function persistSaved() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); } catch { /* storage unavailable */ }
  document.getElementById("saved-count").textContent = saved.length;
}

function isSaved(id) { return saved.includes(id); }

function toggleSave(id) {
  saved = isSaved(id) ? saved.filter(x => x !== id) : [...saved, id];
  persistSaved();
  render();
}

// ---------- Filters ----------
const filters = { date: "all", type: "all", maxPrice: "", openOnly: false };

function matchesFilters(e) {
  const today = startOfToday();
  const daysAway = Math.floor((e.date - today) / 86400000);

  if (filters.date === "today" && daysAway !== 0) return false;
  if (filters.date === "week" && daysAway > 7) return false;
  if (filters.date === "month" && daysAway > 30) return false;
  if (filters.type !== "all" && e.type !== filters.type) return false;
  if (filters.maxPrice !== "" && e.price > Number(filters.maxPrice)) return false;
  if (filters.openOnly && !e.openToAll) return false;
  return true;
}

// ---------- Helpers ----------
function formatDate(d) {
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) +
    " · " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}
function formatPrice(p) { return p === 0 ? "Free" : p + " €"; }
function isToday(d) { return d.toDateString() === new Date().toDateString(); }
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function cardHtml(e) {
  return `
    <article class="card" data-id="${e.id}">
      <div>
        <span class="tag tag-${e.type}">${e.type}</span>
        ${isToday(e.date) ? '<span class="tag today">Today</span>' : ""}
      </div>
      <h3>${escapeHtml(e.name)}</h3>
      <div class="meta">📅 ${formatDate(e.date)}</div>
      <div class="meta">📍 ${escapeHtml(e.location)}</div>
      <div class="meta">${e.openToAll ? "✅ Open to all students" : "🔒 Members only"}</div>
      <div class="card-bottom">
        <span class="price">${formatPrice(e.price)}</span>
        <button class="save-btn ${isSaved(e.id) ? "saved" : ""}" data-save="${e.id}">
          ${isSaved(e.id) ? "★ Saved" : "☆ Save"}
        </button>
      </div>
    </article>`;
}

function bindCards() {
  app.querySelectorAll(".card").forEach(card => {
    card.addEventListener("click", ev => {
      if (ev.target.closest("[data-save]")) return;
      location.hash = "#/event/" + card.dataset.id;
    });
  });
  app.querySelectorAll("[data-save]").forEach(btn => {
    btn.addEventListener("click", () => toggleSave(Number(btn.dataset.save)));
  });
}

// ---------- Views ----------
function renderList() {
  const results = upcomingEvents().filter(matchesFilters);
  app.innerHTML = `
    <h1>Upcoming student events</h1>
    <section class="filters">
      <label>Date
        <select id="f-date">
          <option value="all">Any time</option>
          <option value="today">Today</option>
          <option value="week">This week</option>
          <option value="month">This month</option>
        </select>
      </label>
      <label>Event type
        <select id="f-type">
          <option value="all">All types</option>
          <option>Party</option><option>Sitsit</option><option>Sports</option>
          <option>Culture</option><option>Other</option>
        </select>
      </label>
      <label>Max price (€)
        <input type="number" id="f-price" min="0" placeholder="Any">
      </label>
      <label class="check"><input type="checkbox" id="f-open"> Open to all students</label>
      <button id="f-reset">Clear filters</button>
    </section>
    <p class="result-count">${results.length} event${results.length === 1 ? "" : "s"} found</p>
    ${results.length
      ? `<div class="grid">${results.map(cardHtml).join("")}</div>`
      : `<div class="empty">No events found, try changing your filters.</div>`}
  `;

  // Restore filter values
  document.getElementById("f-date").value = filters.date;
  document.getElementById("f-type").value = filters.type;
  document.getElementById("f-price").value = filters.maxPrice;
  document.getElementById("f-open").checked = filters.openOnly;

  document.getElementById("f-date").onchange = e => { filters.date = e.target.value; render(); };
  document.getElementById("f-type").onchange = e => { filters.type = e.target.value; render(); };
  document.getElementById("f-price").onchange = e => { filters.maxPrice = e.target.value; render(); };
  document.getElementById("f-open").onchange = e => { filters.openOnly = e.target.checked; render(); };
  document.getElementById("f-reset").onclick = () => {
    Object.assign(filters, { date: "all", type: "all", maxPrice: "", openOnly: false });
    render();
  };
  bindCards();
}

function renderDetail(id) {
  const e = EVENTS.find(x => x.id === id && x.date >= startOfToday());
  if (!e) {
    app.innerHTML = `<a class="back" href="#/">← Back to events</a><div class="empty">Event not found.</div>`;
    return;
  }
  app.innerHTML = `
    <a class="back" href="#/">← Back to events</a>
    <article class="detail">
      <span class="tag tag-${e.type}">${e.type}</span>
      <h1>${escapeHtml(e.name)}</h1>
      <p>${escapeHtml(e.description)}</p>
      <dl>
        <dt>Date & time</dt><dd>${formatDate(e.date)}</dd>
        <dt>Location</dt><dd>${escapeHtml(e.location)}</dd>
        <dt>Price</dt><dd>${formatPrice(e.price)}</dd>
        <dt>Organizer</dt><dd>${escapeHtml(e.organizer)}</dd>
        <dt>Who can join</dt><dd>${e.openToAll ? "All students" : "Members of the organizing association"}</dd>
      </dl>
      <div class="actions">
        <button class="save-btn ${isSaved(e.id) ? "saved" : ""}" data-save="${e.id}">
          ${isSaved(e.id) ? "★ Saved to My events" : "☆ Save to My events"}
        </button>
        <a class="btn-primary" href="#/event/${e.id}" onclick="alert('In the full version this opens the organizer\\'s sign-up page.'); return false;">Sign up / tickets →</a>
      </div>
    </article>`;
  app.querySelector("[data-save]").onclick = () => toggleSave(e.id);
}

function renderSaved() {
  const list = upcomingEvents().filter(e => isSaved(e.id));
  app.innerHTML = `
    <h1>My events</h1>
    ${list.length
      ? `<div class="grid">${list.map(cardHtml).join("")}</div>`
      : `<div class="empty">You haven't saved any events yet. Browse <a href="#/">all events</a> and press ☆ Save.</div>`}
  `;
  bindCards();
}

// ---------- Router ----------
function render() {
  const hash = location.hash || "#/";
  document.getElementById("nav-all").classList.toggle("active", hash === "#/");
  document.getElementById("nav-saved").classList.toggle("active", hash === "#/saved");

  const m = hash.match(/^#\/event\/(\d+)$/);
  if (m) renderDetail(Number(m[1]));
  else if (hash === "#/saved") renderSaved();
  else renderList();
}

window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
persistSaved();
render();
