// REAL DEAL FINDER — app logic. Plain script, no framework, no network.
// Routes (hash): #/ board · #/deal/<id> detail · #/category/<name> ·
// #/verdict/<real|good|think>. Filters live in the controls above the board.
(function () {
  "use strict";

  var ICONS = {
    "TVs": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6d675e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="13" rx="1.5"/><path d="M8 21h8M12 17v4"/></svg>',
    "Audio": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6d675e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2" y="13" width="4" height="7" rx="1.5"/><rect x="18" y="13" width="4" height="7" rx="1.5"/></svg>',
    "Laptops": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6d675e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="11" rx="1"/><path d="M2 19h20"/></svg>',
    "Phones & Gaming": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6d675e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>',
    "Home & Cleaning": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6d675e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>',
    "Wearables": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6d675e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="6"/><path d="M12 9v3l2 1.5M9 3h6M9 21h6"/></svg>',
    "Toys & Reading": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6d675e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.5 5.3 5.5.7-4 4 1 5.7-5-2.8-5 2.8 1-5.7-4-4 5.5-.7z"/></svg>',
  };

  var VERDICT_ORDER = { real: 0, good: 1, think: 2 };

  var app = document.getElementById("app");
  var qEl = document.getElementById("q");
  var sortEl = document.getElementById("sort");
  var storeEl = document.getElementById("store");
  var mindiscEl = document.getElementById("mindisc");
  var verdictEl = document.getElementById("verdict");
  var clearBtn = document.getElementById("clear");
  var catRow = document.getElementById("categories");

  var state = { q: "", cat: "", store: "", mindisc: 0, verdict: "", sort: "best" };

  function money(n) {
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function verdictPill(v) {
    return '<span class="pill ' + v + '">' + esc(VERDICTS[v].label) + "</span>";
  }

  function renderStats() {
    var real = DEALS.filter(function (d) { return d.verdict === "real"; }).length;
    var total = DEALS.reduce(function (s, d) { return s + d.save; }, 0);
    var avg = Math.round(DEALS.reduce(function (s, d) { return s + d.pct; }, 0) / DEALS.length);
    document.getElementById("stats").innerHTML =
      '<div><b>' + DEALS.length + '</b><span>verified deals</span></div>' +
      '<div><b>' + real + '</b><span>real deals</span></div>' +
      '<div><b>' + avg + '%</b><span>average discount</span></div>' +
      '<div><b>' + money(total) + '</b><span>total real savings</span></div>' +
      '<div><b>' + esc(META.checked) + '</b><span>prices checked</span></div>';
  }

  function renderCategories() {
    var html = '<button type="button" class="chip" data-cat="" aria-pressed="' + (state.cat === "") + '">All categories</button>';
    CATEGORIES.forEach(function (c) {
      html += '<button type="button" class="chip" data-cat="' + esc(c) + '" aria-pressed="' + (state.cat === c) + '">' + esc(c) + "</button>";
    });
    catRow.innerHTML = html;
    Array.prototype.forEach.call(catRow.querySelectorAll(".chip"), function (btn) {
      btn.addEventListener("click", function () {
        state.cat = btn.getAttribute("data-cat");
        renderCategories();
        renderBoard();
      });
    });
  }

  function renderStores() {
    STORES.forEach(function (s) {
      var opt = document.createElement("option");
      opt.value = s;
      opt.textContent = s;
      storeEl.appendChild(opt);
    });
  }

  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = DEALS.filter(function (d) {
      if (state.cat && d.category !== state.cat) return false;
      if (state.store && d.store !== state.store) return false;
      if (state.verdict && d.verdict !== state.verdict) return false;
      if (d.pct < state.mindisc) return false;
      if (q) {
        var hay = (d.name + " " + d.category + " " + d.store + " " + d.reason).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    var sort = state.sort;
    list.sort(function (a, b) {
      if (sort === "pct") return b.pct - a.pct;
      if (sort === "save") return b.save - a.save;
      if (sort === "price") return a.sale - b.sale;
      if (sort === "az") return a.name.localeCompare(b.name);
      // best: verdict first, then biggest % off, then biggest $ saving
      if (VERDICT_ORDER[a.verdict] !== VERDICT_ORDER[b.verdict]) return VERDICT_ORDER[a.verdict] - VERDICT_ORDER[b.verdict];
      if (b.pct !== a.pct) return b.pct - a.pct;
      return b.save - a.save;
    });
    return list;
  }

  function cardHtml(d) {
    var also = "";
    if (d.alsoAt && d.alsoAt.length) {
      also = '<div class="alsoat"><b>Also at:</b> ' + d.alsoAt.map(function (a) {
        return esc(a.store) + " " + money(a.price);
      }).join(" &middot; ") + "</div>";
    }
    var claimed = d.saveClaimed ? ' <span title="Store claims ' + money(d.saveClaimed) + ' off — corrected on this card">(' + money(d.saveClaimed) + ' claimed)</span>' : "";
    return '<article class="card">' +
      '<div class="eyebrow">' + (ICONS[d.category] || "") + esc(d.category) + '<span class="storebadge">' + esc(d.store) + "</span></div>" +
      "<h3>" + esc(d.name) + "</h3>" +
      '<div class="pricerow"><span class="sale">' + money(d.sale) + '</span>' +
      '<span class="usual">' + money(d.usual) + '</span>' +
      '<span class="pct">−' + d.pct + "%</span></div>" +
      '<div class="save">Save <b>' + money(d.save) + "</b>" + claimed + "</div>" +
      verdictPill(d.verdict) +
      '<p class="reason">' + esc(d.reason) + "</p>" +
      also +
      '<div class="meta">Checked <b>' + esc(d.checked) + '</b><br>Source: ' + esc(d.source) + "</div>" +
      '<a class="viewlink" href="#/deal/' + d.id + '">Why this verdict &rarr;</a>' +
      "</article>";
  }

  function renderBoard() {
    var list = filtered();
    var line = "<b>" + list.length + "</b> of " + DEALS.length + " deals";
    if (state.verdict) line += " — " + esc(VERDICTS[state.verdict].title);
    if (state.cat) line += " in " + esc(state.cat);
    if (state.q.trim()) line += ' matching &ldquo;' + esc(state.q.trim()) + "&rdquo;";
    var html = '<p class="resultline">' + line + "</p>";
    if (!list.length) {
      html += '<div class="empty"><b>No deals match those filters.</b>Try a different search, or clear the filters.</div>';
    } else {
      html += '<div class="grid">' + list.map(cardHtml).join("") + "</div>";
    }
    app.innerHTML = html;
  }

  function renderDetail(id) {
    var d = null;
    DEALS.forEach(function (x) { if (x.id === id) d = x; });
    if (!d) {
      app.innerHTML = '<div class="empty"><b>Deal not found.</b><a href="#/">Back to all deals</a></div>';
      return;
    }
    var rows = '<tr class="best"><td>' + esc(d.store) + ' (this deal)</td><td>' + money(d.sale) + "</td></tr>";
    if (d.alsoAt) {
      d.alsoAt.forEach(function (a) {
        var cls = a.price < d.sale ? ' class="best"' : "";
        rows += "<tr" + cls + "><td>" + esc(a.store) + "</td><td>" + money(a.price) + "</td></tr>";
      });
    }
    var claimed = d.saveClaimed
      ? "<p class=\"notebox\"><b>Price check:</b> the store's headline saving is " + money(d.saveClaimed) + ", but the \"was\" price belongs to the newer 2026 model. This 2024 model launched at $159.99, so the real saving is <b>" + money(d.save) + "</b>. We show the honest number.</p>"
      : "";
    app.innerHTML =
      '<a class="back" href="#/">&larr; Back to all deals</a>' +
      '<article class="detail">' +
      '<div class="eyebrow">' + (ICONS[d.category] || "") + esc(d.category) + '<span class="storebadge">' + esc(d.store) + "</span></div>" +
      "<h2>" + esc(d.name) + "</h2>" +
      '<div class="pricerow"><span class="sale">' + money(d.sale) + '</span>' +
      '<span class="usual">' + money(d.usual) + '</span>' +
      '<span class="pct">−' + d.pct + "%</span></div>" +
      '<div class="save">Save <b>' + money(d.save) + "</b></div>" +
      verdictPill(d.verdict) +
      '<p class="reason">' + esc(d.reason) + "</p>" +
      (d.note ? '<p class="notebox"><b>Note:</b> ' + esc(d.note) + "</p>" : "") +
      claimed +
      '<h3 style="margin:18px 0 6px;font-size:15px;">Same product, other stores</h3>' +
      '<table class="compare"><thead><tr><th>Store</th><th>Price</th></tr></thead><tbody>' + rows + "</tbody></table>" +
      '<div class="meta" style="margin-top:14px;">Checked <b>' + esc(d.checked) + '</b><br>Source: ' + esc(d.source) + "</div>" +
      '<p style="margin:16px 0 0;"><a class="viewlink" href="' + esc(d.url) + '" target="_blank" rel="noopener">View at ' + esc(d.store) + " &nearr;</a></p>" +
      "</article>";
  }

  function route() {
    var hash = (location.hash || "#/").replace(/^#/, "");
    var parts = hash.split("/").filter(function (p) { return p !== ""; });
    if (parts[0] === "deal" && parts[1]) { renderDetail(decodeURIComponent(parts[1])); return; }
    if (parts[0] === "category" && parts[1]) {
      var cat = decodeURIComponent(parts[1]);
      if (CATEGORIES.indexOf(cat) !== -1) state.cat = cat;
      renderCategories();
      renderBoard();
      return;
    }
    if (parts[0] === "verdict" && parts[1] && VERDICTS[parts[1]]) {
      state.verdict = parts[1];
      verdictEl.value = parts[1];
      renderBoard();
      return;
    }
    state.cat = "";
    renderCategories();
    renderBoard();
  }

  qEl.addEventListener("input", function () { state.q = qEl.value; renderBoard(); });
  sortEl.addEventListener("change", function () { state.sort = sortEl.value; renderBoard(); });
  storeEl.addEventListener("change", function () { state.store = storeEl.value; renderBoard(); });
  mindiscEl.addEventListener("change", function () { state.mindisc = parseInt(mindiscEl.value, 10) || 0; renderBoard(); });
  verdictEl.addEventListener("change", function () {
    state.verdict = verdictEl.value;
    renderBoard();
  });
  clearBtn.addEventListener("click", function () {
    state = { q: "", cat: "", store: "", mindisc: 0, verdict: "", sort: "best" };
    qEl.value = ""; sortEl.value = "best"; storeEl.value = ""; mindiscEl.value = "0"; verdictEl.value = "";
    renderCategories();
    renderBoard();
  });
  window.addEventListener("hashchange", route);

  renderStats();
  renderStores();
  renderCategories();
  route();
})();
