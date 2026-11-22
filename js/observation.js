/*
 * Observation Room player — plays a scripted scenario from window.BASTION_SCENARIOS.
 * No network calls, no backend. Swap/add scenarios in js/scenarios/.
 */
(function () {
  "use strict";
  var scenarios = window.BASTION_SCENARIOS || [];
  var cfg = window.BASTION_CONFIG || {};
  var sc = scenarios.filter(function (s) { return s.id === cfg.DEFAULT_SCENARIO; })[0] || scenarios[0];
  if (!sc) return;

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var overlay = $("obs-overlay"), feed = $("room-feed"), boardEl = $("room-board"),
      agentsEl = $("room-agents"), banner = $("scene-banner"), statusEl = $("room-status"),
      progress = $("room-progress"), transcriptEl = $("room-transcript"),
      btnPlay = $("ctl-play"), btnPause = $("ctl-pause"), btnRestart = $("ctl-restart"),
      btnSkip = $("ctl-skip"), btnTranscript = $("ctl-transcript"),
      body = overlay.querySelector(".room-body"), tabDot = overlay.querySelector(".tab-dot"),
      reportOverlay = $("report-overlay");

  var STATUS = {
    standby: "Standby", investigating: "Investigating", reviewing: "Reviewing",
    decision: "Decision Reached", report: "Decision Reached · Report Prepared"
  };
  var byId = {};
  sc.participants.forEach(function (p) { byId[p.id] = p; });

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function avatar(p, size) {
    var a = el("span", "avatar" + (size ? " avatar-" + size : ""));
    a.style.setProperty("--hue", p.hue);
    if (p.avatar) {
      var img = el("img"); img.src = p.avatar; img.alt = ""; img.width = 64; img.height = 64; img.loading = "lazy";
      a.appendChild(img);
    } else {
      a.appendChild(el("span", "mono", p.name.charAt(0)));
    }
    return a;
  }

  /* ---------- Preview panel on main page ---------- */
  var prev = $("preview-agents");
  if (prev) sc.participants.forEach(function (p) {
    var d = el("div", "pv-agent"); d.style.setProperty("--hue", p.hue);
    d.appendChild(avatar(p, "sm")); d.appendChild(el("span", null, p.name));
    prev.appendChild(d);
  });

  /* ---------- State ---------- */
  var st, timer = null, pending = null, playing = false;
  function freshBoard() { return JSON.parse(JSON.stringify(sc.board)); }
  function reset() {
    clearTimeout(timer); timer = null; pending = null; playing = false;
    st = { i: 0, board: freshBoard(), status: "standby", agentStatus: {}, speaking: null, final: false, changed: {} };
    feed.innerHTML = "";
    banner.textContent = sc.premise;
    banner.classList.add("premise");
    renderAgents(); renderBoard(); setStatus("standby"); updateProgress(); syncButtons();
  }

  /* ---------- Rendering ---------- */
  function renderAgents() {
    agentsEl.innerHTML = "";
    sc.participants.forEach(function (p) {
      var card = el("div", "agent" + (st.speaking === p.id ? " speaking" : ""));
      card.style.setProperty("--hue", p.hue);
      card.appendChild(avatar(p));
      var meta = el("div", "agent-meta");
      meta.appendChild(el("p", "agent-name", p.name));
      meta.appendChild(el("p", "agent-role", p.role));
      var s = el("p", "agent-status");
      s.appendChild(el("i", "led"));
      s.appendChild(document.createTextNode(st.speaking === p.id ? "Speaking…" : (st.agentStatus[p.id] || "Standing by")));
      meta.appendChild(s);
      meta.appendChild(el("p", "agent-quirk", p.quirk));
      card.appendChild(meta);
      card.title = p.bio;
      agentsEl.appendChild(card);
    });
  }

  function listBlock(label, key, items) {
    var sec = el("div", "board-sec" + (st.changed[key] ? " flash" : ""));
    sec.appendChild(el("h4", null, label));
    var ul = el("ul");
    (items || []).forEach(function (t) { ul.appendChild(el("li", null, t)); });
    sec.appendChild(ul);
    return sec;
  }
  function textBlock(label, key, text, extra) {
    var sec = el("div", "board-sec" + (st.changed[key] ? " flash" : "") + (extra ? " " + extra : ""));
    sec.appendChild(el("h4", null, label));
    sec.appendChild(el("p", null, text));
    return sec;
  }
  function renderBoard() {
    var b = st.board;
    boardEl.innerHTML = "";
    var head = el("div", "board-head");
    head.appendChild(el("span", "board-kicker", "Investigation Board"));
    head.appendChild(el("h3", "board-title" + (st.changed.title ? " flash" : ""), b.title));
    boardEl.appendChild(head);
    if (!st.final) boardEl.appendChild(textBlock("Current question", "question", b.question));
    boardEl.appendChild(listBlock(st.final ? "Finding" : "Findings", "findings", b.findings));
    boardEl.appendChild(listBlock("Evidence collected", "evidence", b.evidence));
    if (st.final) {
      boardEl.appendChild(textBlock("Impact", "impact", b.impact));
      boardEl.appendChild(textBlock("Confidence", "confidence", b.confidence));
      boardEl.appendChild(textBlock("Review", "review", b.review));
    }
    boardEl.appendChild(listBlock("Outstanding concerns", "concerns", b.concerns));
    boardEl.appendChild(textBlock(st.final ? "Status" : "Final decision", "decision", b.decision, st.final ? "final" : ""));
    if (st.final) {
      boardEl.appendChild(reportPreview());
      requestAnimationFrame(scrollBoardToStatus);
    }
    st.changed = {};
  }
  function scrollBoardToStatus() {
    var fin = boardEl.querySelector(".board-sec.final");
    if (fin) boardEl.scrollTop = Math.max(0, fin.offsetTop - 12);
  }
  function reportPreview() {
    var r = sc.reportPreview;
    var box = el("div", "report-preview");
    box.appendChild(el("span", "rp-tag", "Mock report preview · Fictional"));
    var dl = el("dl");
    [["To", r.to], ["Proposed recipient", r.recipient], ["Subject", r.subject], ["Delivery", "Not sent — awaiting human review"]].forEach(function (row) {
      dl.appendChild(el("dt", null, row[0])); dl.appendChild(el("dd", null, row[1]));
    });
    box.appendChild(dl);
    var btn = el("button", "btn btn-primary btn-sm", "VIEW SAMPLE SECURITY REPORT");
    btn.type = "button";
    btn.addEventListener("click", openReport);
    box.appendChild(btn);
    return box;
  }
  function setStatus(s) {
    st.status = s;
    statusEl.textContent = STATUS[s] || s;
    statusEl.setAttribute("data-state", s);
  }
  function updateProgress() {
    progress.style.width = (100 * st.i / sc.steps.length).toFixed(1) + "%";
  }
  function syncButtons() {
    var done = st.i >= sc.steps.length;
    btnPlay.disabled = playing || done;
    btnPause.disabled = !playing;
    btnSkip.disabled = done;
    btnPlay.querySelector("span").textContent = (st.i > 0 && !done) ? "Resume" : "Play";
  }
  function scrollFeed() {
    var wrap = feed.parentNode;
    wrap.scrollTop = wrap.scrollHeight;
  }
  function applyBoard(upd) {
    if (!upd) return;
    Object.keys(upd).forEach(function (k) { st.board[k] = upd[k]; st.changed[k] = true; });
    if (body.getAttribute("data-view") === "feed" && tabDot) tabDot.hidden = false;
  }

  /* Apply a step's effects. instant=true skips typing animation. */
  function showStep(step) {
    if (step.status) setStatus(step.status);
    if (step.agentStatus) Object.keys(step.agentStatus).forEach(function (k) { st.agentStatus[k] = step.agentStatus[k]; });
    if (step.type === "scene") {
      st.speaking = null;
      var li = el("li", "scene-divider", step.title);
      feed.appendChild(li);
      banner.textContent = step.title;
      banner.classList.remove("premise");
      if (step.final) st.final = true;
      applyBoard(step.board);
      if (step.final) feed.appendChild(el("li", "msg-system", "Investigation board updated. Report prepared for human review — nothing has been sent."));
    } else if (step.type === "line") {
      var p = byId[step.speaker];
      st.speaking = step.speaker;
      var m = el("li", "msg");
      m.style.setProperty("--hue", p.hue);
      m.appendChild(avatar(p, "sm"));
      var bubble = el("div", "bubble");
      var who = el("p", "who"); who.appendChild(el("b", null, p.name.toUpperCase())); who.appendChild(el("span", null, p.role));
      bubble.appendChild(who);
      bubble.appendChild(el("p", "said", "“" + step.text + "”"));
      m.appendChild(bubble);
      feed.appendChild(m);
      applyBoard(step.board);
    } else if (step.type === "note") {
      feed.appendChild(el("li", "msg-system", step.text));
    }
    renderAgents(); renderBoard(); scrollFeed();
  }

  function showTyping(step) {
    var p = byId[step.speaker];
    st.speaking = step.speaker; renderAgents();
    var t = el("li", "msg typing-msg");
    t.style.setProperty("--hue", p.hue);
    t.appendChild(avatar(p, "sm"));
    var b = el("div", "bubble");
    var who = el("p", "who"); who.appendChild(el("b", null, p.name.toUpperCase())); who.appendChild(el("span", null, "is typing"));
    b.appendChild(who);
    var dots = el("span", "dots"); dots.innerHTML = "<i></i><i></i><i></i>";
    b.appendChild(dots);
    t.appendChild(b);
    feed.appendChild(t); scrollFeed();
    return t;
  }

  function schedule(fn, ms) { pending = fn; timer = setTimeout(function () { pending = null; timer = null; fn(); }, ms); }

  function tick() {
    if (!playing) return;
    if (st.i >= sc.steps.length) { finish(); return; }
    var step = sc.steps[st.i];
    if (step.type === "line" && !reduceMotion) {
      var typing = showTyping(step);
      var tms = Math.min(1700, Math.max(700, 400 + step.text.length * 8));
      schedule(function () { typing.remove(); commit(step); }, tms);
    } else {
      commit(step);
    }
  }
  function commit(step) {
    showStep(step); st.i++; updateProgress();
    var len = step.text ? step.text.length : 20;
    var readMs = step.type === "scene" ? 1000 : Math.min(3800, Math.max(1300, len * 26));
    if (st.i >= sc.steps.length) { finish(); return; }
    schedule(tick, readMs);
  }
  function finish() {
    playing = false; st.speaking = null; renderAgents(); syncButtons();
  }

  function play() {
    if (st.i >= sc.steps.length) return;
    playing = true; syncButtons();
    if (pending) { var f = pending; clearTimeout(timer); pending = null; schedule(f, 300); }
    else tick();
  }
  function pause() {
    playing = false;
    if (timer) { clearTimeout(timer); timer = null; }
    syncButtons();
  }
  function skip() {
    pause(); pending = null;
    var typing = feed.querySelector(".typing-msg"); if (typing) typing.remove();
    while (st.i < sc.steps.length) { showStep(sc.steps[st.i]); st.i++; }
    st.changed = {}; finish(); renderBoard(); updateProgress(); scrollFeed();
  }
  function restart() { reset(); playing = true; syncButtons(); schedule(tick, 400); }

  /* ---------- Transcript ---------- */
  function buildTranscript() {
    transcriptEl.innerHTML = "";
    transcriptEl.appendChild(el("p", "tr-flag", sc.label));
    transcriptEl.appendChild(el("h3", null, sc.title));
    transcriptEl.appendChild(el("p", "tr-premise", sc.premise));
    transcriptEl.appendChild(el("p", "tr-disclaimer", sc.disclaimer));
    var roster = el("ul", "tr-roster");
    sc.participants.forEach(function (p) {
      var li = el("li"); li.appendChild(el("b", null, p.name)); li.appendChild(document.createTextNode(" — " + p.role + ". " + p.bio));
      roster.appendChild(li);
    });
    transcriptEl.appendChild(roster);
    sc.steps.forEach(function (s) {
      if (s.type === "scene") transcriptEl.appendChild(el("h4", null, s.title));
      else if (s.type === "line") {
        var p = el("p", "tr-line"); p.appendChild(el("b", null, byId[s.speaker].name.toUpperCase() + ": "));
        p.appendChild(document.createTextNode("“" + s.text + "”")); transcriptEl.appendChild(p);
      } else if (s.type === "note") transcriptEl.appendChild(el("p", "tr-note", s.text));
    });
    var fin = sc.steps.filter(function (s) { return s.final; })[0];
    if (fin && fin.board) {
      var b = fin.board, dl = el("dl", "tr-board");
      [["Case", b.title], ["Finding", b.findings.join(" ")], ["Evidence", b.evidence.join(" ")], ["Impact", b.impact],
       ["Confidence", b.confidence], ["Review", b.review], ["Status", b.decision]].forEach(function (r) {
        dl.appendChild(el("dt", null, r[0])); dl.appendChild(el("dd", null, r[1]));
      });
      transcriptEl.appendChild(dl);
    }
  }
  function toggleTranscript() {
    var show = transcriptEl.hidden;
    if (show) { pause(); buildTranscript(); }
    transcriptEl.hidden = !show; feed.hidden = show; banner.hidden = show;
    btnTranscript.setAttribute("aria-pressed", String(show));
    btnTranscript.querySelector("span").textContent = show ? "Back to room" : "Transcript";
    if (show) { setView("feed"); transcriptEl.parentNode.scrollTop = 0; transcriptEl.focus(); }
  }

  /* ---------- Sample report ---------- */
  function renderReport() {
    var r = sc.report, c = $("report-content");
    c.innerHTML = "";
    c.appendChild(el("p", "rep-flag", "FICTIONAL SAMPLE REPORT — Training scenario. Northbridge Systems, all findings, and all test data are fictional."));
    var hd = el("header", "rep-head");
    var logo = el("img", "rep-logo"); logo.src = "assets/cat-mark-96.webp"; logo.alt = ""; logo.width = 48; logo.height = 48;
    hd.appendChild(logo);
    var ht = el("div");
    ht.appendChild(el("p", "rep-org", "BASTION SECURITY RESEARCH"));
    ht.appendChild(el("p", "rep-class", r.classification));
    hd.appendChild(ht);
    c.appendChild(hd);
    var h = el("h2", null, r.id + ": " + r.title); h.id = "report-title"; c.appendChild(h);
    c.appendChild(el("p", "rep-status", r.status));
    var meta = el("dl", "rep-meta");
    [["Prepared for", r.preparedFor], ["Human reviewer", r.reviewer], ["Date", r.date]].concat(r.details).forEach(function (row) {
      meta.appendChild(el("dt", null, row[0])); meta.appendChild(el("dd", null, row[1]));
    });
    c.appendChild(meta);
    function sec(title) { c.appendChild(el("h3", null, title)); }
    function list(items, ordered) { var l = el(ordered ? "ol" : "ul"); items.forEach(function (t) { l.appendChild(el("li", null, t)); }); c.appendChild(l); }
    sec("1. Summary"); c.appendChild(el("p", null, r.summary));
    sec("2. Scope & authorization"); list(r.scope);
    sec("3. Reproduction (test environment)"); list(r.reproduction, true);
    sec("4. Evidence — controlled runs");
    var tw = el("div", "table-wrap"), t = el("table"), thead = el("thead"), tr = el("tr");
    ["Run", "Approved", "Modified", "Result"].forEach(function (x) { tr.appendChild(el("th", null, x)); });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = el("tbody");
    r.runs.forEach(function (row) { var rr = el("tr"); row.forEach(function (x) { rr.appendChild(el("td", null, x)); }); tb.appendChild(rr); });
    t.appendChild(tb); tw.appendChild(t); c.appendChild(tw);
    sec("5. What is verified — and what is not");
    var v = el("div", "rep-split");
    var a = el("div", "rep-box ok"); a.appendChild(el("h4", null, "Verified")); a.appendChild(el("p", null, r.verified));
    var b = el("div", "rep-box warn"); b.appendChild(el("h4", null, "Not claimed")); b.appendChild(el("p", null, r.notVerified));
    v.appendChild(a); v.appendChild(b); c.appendChild(v);
    sec("6. Recommendations"); list(r.recommendations, true);
    sec("7. Disclosure"); c.appendChild(el("p", null, r.disclosure));
    sec("8. Review & sign-off");
    var so = el("dl", "rep-meta"); r.signoff.forEach(function (row) { so.appendChild(el("dt", null, row[0])); so.appendChild(el("dd", null, row[1])); });
    c.appendChild(so);
    c.appendChild(el("p", "rep-foot", "This is a fictional sample prepared for demonstration on the Bastion Security Research website. It describes no real system, company, or vulnerability, and it was not sent to anyone."));
  }
  var reportReturn = null;
  function openReport() {
    pause();
    reportReturn = document.activeElement;
    renderReport();
    reportOverlay.hidden = false;
    var art = reportOverlay.querySelector(".report");
    art.scrollTop = 0;
    reportOverlay.querySelector(".report-close").focus();
  }
  function closeReport() {
    reportOverlay.hidden = true;
    if (reportReturn) reportReturn.focus();
  }

  /* ---------- Overlay open/close, tabs, keyboard ---------- */
  var lastFocus = null;
  function openRoom() {
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add("no-scroll");
    reset();
    overlay.querySelector(".room-close").focus();
    playing = true; syncButtons();
    schedule(tick, reduceMotion ? 200 : 1200);
  }
  function closeRoom() {
    pause(); reportOverlay.hidden = true;
    if (!transcriptEl.hidden) toggleTranscript();
    overlay.hidden = true;
    document.body.classList.remove("no-scroll");
    if (lastFocus) lastFocus.focus();
  }
  function setView(v) {
    body.setAttribute("data-view", v);
    overlay.querySelectorAll("[role=tab]").forEach(function (t) { t.setAttribute("aria-selected", String(t.getAttribute("data-tab") === v)); });
    if (v === "board" && tabDot) tabDot.hidden = true;
    if (v === "board" && st && st.final) requestAnimationFrame(scrollBoardToStatus);
  }

  document.querySelectorAll("[data-open-obs]").forEach(function (b) { b.addEventListener("click", openRoom); });
  overlay.querySelector("[data-close-obs]").addEventListener("click", closeRoom);
  reportOverlay.querySelector("[data-close-report]").addEventListener("click", closeReport);
  reportOverlay.addEventListener("click", function (e) { if (e.target === reportOverlay) closeReport(); });
  btnPlay.addEventListener("click", play);
  btnPause.addEventListener("click", pause);
  btnRestart.addEventListener("click", function () { if (!transcriptEl.hidden) toggleTranscript(); restart(); });
  btnSkip.addEventListener("click", function () { if (!transcriptEl.hidden) toggleTranscript(); skip(); });
  btnTranscript.addEventListener("click", toggleTranscript);
  overlay.querySelectorAll("[role=tab]").forEach(function (t) {
    t.addEventListener("click", function () { setView(t.getAttribute("data-tab")); });
  });
  document.addEventListener("keydown", function (e) {
    if (overlay.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); if (!reportOverlay.hidden) closeReport(); else closeRoom(); return; }
    if (e.key === "Tab") {
      var scope = reportOverlay.hidden ? overlay.querySelector(".obs-room") : reportOverlay;
      var f = Array.prototype.filter.call(scope.querySelectorAll("button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])"),
        function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // Expose a tiny hook for future scenario pickers / testing.
  window.BastionObservation = { open: openRoom, close: closeRoom, skip: skip, openReport: openReport };
})();
