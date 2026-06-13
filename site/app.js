/* Interactive companion app. Vanilla JS, no build step. */
(function () {
  "use strict";

  const COURSE = window.COURSE || [];
  const LANG_KEY = "lg_lang";
  const PROG_KEY = "lg_progress";

  // ----- persisted state -----
  let lang = localStorage.getItem(LANG_KEY) || "python";
  let done = new Set(JSON.parse(localStorage.getItem(PROG_KEY) || "[]"));

  function saveProgress() {
    localStorage.setItem(PROG_KEY, JSON.stringify([...done]));
  }
  function setLang(l) {
    lang = l;
    localStorage.setItem(LANG_KEY, l);
  }

  // ----- mermaid init (defensive) -----
  let mermaidReady = false;
  if (window.mermaid) {
    try {
      window.mermaid.initialize({ startOnLoad: false, theme: "dark", securityLevel: "loose" });
      mermaidReady = true;
    } catch (e) {
      mermaidReady = false;
    }
  }
  let diagramCounter = 0;

  // ----- helpers -----
  const $ = (sel) => document.querySelector(sel);
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function highlight(root) {
    if (window.Prism) {
      try {
        window.Prism.highlightAllUnder(root);
      } catch (e) {
        /* ignore */
      }
    }
  }

  async function renderDiagram(el, code) {
    if (!code) {
      el.style.display = "none";
      return;
    }
    if (!mermaidReady) {
      el.innerHTML =
        '<div class="mermaid-fallback">Diagram (enable internet to render):<pre>' +
        esc(code) +
        "</pre></div>";
      return;
    }
    const id = "mmd-" + diagramCounter++;
    try {
      const { svg } = await window.mermaid.render(id, code);
      el.innerHTML = svg;
    } catch (e) {
      el.innerHTML = '<div class="mermaid-fallback"><pre>' + esc(code) + "</pre></div>";
    }
  }

  // ----- sidebar -----
  function buildNav() {
    const nav = $("#nav");
    nav.innerHTML = "";

    const home = document.createElement("div");
    home.className = "nav-item";
    home.dataset.route = "home";
    home.innerHTML = '<span class="nav-num">★</span><span class="nav-label">Home</span>';
    home.addEventListener("click", () => (location.hash = "home"));
    nav.appendChild(home);

    COURSE.forEach((m) => {
      const item = document.createElement("div");
      item.className = "nav-item";
      item.dataset.route = m.num;
      item.innerHTML =
        '<span class="nav-num">' +
        m.num +
        '</span><span class="nav-label">' +
        esc(m.title) +
        '</span><span class="nav-check ' +
        (done.has(m.num) ? "done" : "") +
        '">✓</span>';
      item.addEventListener("click", () => (location.hash = m.num));
      nav.appendChild(item);
    });
    updateProgress();
  }

  function updateProgress() {
    const total = COURSE.length;
    const n = COURSE.filter((m) => done.has(m.num)).length;
    $("#progressFill").style.width = (total ? (n / total) * 100 : 0) + "%";
    $("#progressText").textContent = n + " / " + total + " modules done";
    document.querySelectorAll(".nav-item").forEach((el) => {
      const r = el.dataset.route;
      const chk = el.querySelector(".nav-check");
      if (chk) chk.classList.toggle("done", done.has(r));
    });
  }

  function setActiveNav(route) {
    document.querySelectorAll(".nav-item").forEach((el) => {
      el.classList.toggle("active", el.dataset.route === route);
    });
  }

  // ----- home -----
  function renderHome() {
    setActiveNav("home");
    const c = $("#content");
    c.innerHTML =
      '<div class="home-hero">' +
      "<h1>LangGraph: Beginner → Mastery 🧠</h1>" +
      "<p>The 80/20 path to building stateful, tool-using AI agents — in Python and TypeScript. " +
      "Read a module, study the diagram and code, then take the quiz.</p>" +
      '<div class="legend">' +
      '<span class="tag CORE">CORE</span> the essential 20% &nbsp;·&nbsp; ' +
      '<span class="tag ADVANCED">ADVANCED</span> powerful, used less &nbsp;·&nbsp; ' +
      '<span class="tag PROJECT">PROJECT</span> capstone' +
      "</div></div>" +
      '<div class="home-grid">' +
      COURSE.map(
        (m) =>
          '<div class="home-card" data-go="' +
          m.num +
          '"><div class="hc-num">Module ' +
          m.num +
          " · <span class=\"tag " +
          m.tag +
          '">' +
          m.tag +
          '</span></div><div class="hc-title">' +
          esc(m.title) +
          '</div><div class="hc-blurb">' +
          esc(m.blurb) +
          "</div></div>"
      ).join("") +
      "</div>";

    c.querySelectorAll(".home-card").forEach((card) => {
      card.addEventListener("click", () => (location.hash = card.dataset.go));
    });
    $("#prevBtn").disabled = true;
    $("#nextBtn").disabled = COURSE.length === 0;
    $("#nextBtn").textContent = "Start: Module 00 →";
    window.scrollTo(0, 0);
  }

  // ----- module -----
  function renderModule(idx) {
    const m = COURSE[idx];
    if (!m) return renderHome();
    setActiveNav(m.num);

    const c = $("#content");
    c.innerHTML =
      '<div class="mod-header">' +
      '<span class="mod-num">Module ' +
      m.num +
      '</span><span class="tag ' +
      m.tag +
      '">' +
      m.tag +
      "</span></div>" +
      '<h1 class="mod-title">' +
      esc(m.title) +
      "</h1>" +
      '<p class="mod-blurb">' +
      esc(m.blurb) +
      "</p>" +
      '<h2 class="section">Diagram</h2>' +
      '<div class="diagram" id="diagram"></div>' +
      '<h2 class="section">Key ideas</h2>' +
      '<ul class="ideas">' +
      m.ideas.map((i) => "<li>" + i + "</li>").join("") +
      "</ul>" +
      '<h2 class="section">Code</h2>' +
      '<div class="tabs">' +
      '<div class="tab" data-lang="python">Python</div>' +
      '<div class="tab" data-lang="ts">TypeScript</div>' +
      "</div>" +
      '<div class="code-wrap"><pre><code id="codeBlock"></code></pre></div>' +
      '<h2 class="section">Quiz</h2>' +
      '<div class="quiz" id="quiz"></div>';

    renderDiagram($("#diagram"), m.mermaid);
    setupCodeTabs(m);
    renderQuiz(m);

    // pager
    $("#prevBtn").disabled = false;
    $("#prevBtn").textContent = idx === 0 ? "← Home" : "← Previous";
    $("#nextBtn").disabled = idx >= COURSE.length - 1;
    $("#nextBtn").textContent = idx >= COURSE.length - 1 ? "Done 🎓" : "Next →";
    window.scrollTo(0, 0);
  }

  function setupCodeTabs(m) {
    const tabs = document.querySelectorAll(".tab");
    function show(l) {
      setLang(l);
      tabs.forEach((t) => t.classList.toggle("active", t.dataset.lang === l));
      const code = l === "ts" ? m.ts : m.python;
      const block = $("#codeBlock");
      block.className = "language-" + (l === "ts" ? "typescript" : "python");
      block.textContent = code;
      highlight($(".code-wrap"));
    }
    tabs.forEach((t) => t.addEventListener("click", () => show(t.dataset.lang)));
    show(lang);
  }

  function renderQuiz(m) {
    const wrap = $("#quiz");
    wrap.innerHTML = "";
    let answered = 0;
    let correct = 0;

    m.quiz.forEach((q, qi) => {
      const qEl = document.createElement("div");
      qEl.className = "q";
      qEl.innerHTML =
        '<div class="q-text"><span class="qn">Q' +
        (qi + 1) +
        ".</span>" +
        esc(q.q) +
        "</div>";
      const opts = document.createElement("div");
      opts.className = "options";

      q.options.forEach((opt, oi) => {
        const b = document.createElement("button");
        b.className = "opt";
        b.textContent = opt;
        b.addEventListener("click", function () {
          // lock this question
          opts.querySelectorAll(".opt").forEach((o) => (o.disabled = true));
          const isRight = oi === q.answer;
          b.classList.add(isRight ? "correct" : "incorrect");
          if (!isRight) opts.children[q.answer].classList.add("correct");
          expl.classList.add("show");
          answered++;
          if (isRight) correct++;
          if (answered === m.quiz.length) finishQuiz(m, correct, wrap);
        });
        opts.appendChild(b);
      });

      const expl = document.createElement("div");
      expl.className = "explain";
      expl.innerHTML = "<b>Why:</b> " + esc(q.explain);

      qEl.appendChild(opts);
      qEl.appendChild(expl);
      wrap.appendChild(qEl);
    });
  }

  function finishQuiz(m, correct, wrap) {
    done.add(m.num);
    saveProgress();
    updateProgress();
    const res = document.createElement("div");
    const pass = correct === m.quiz.length;
    res.className = "quiz-result" + (pass ? " pass" : "");
    res.textContent =
      "You scored " +
      correct +
      " / " +
      m.quiz.length +
      (pass ? " — perfect! ✅ Module complete." : " — module marked complete. Review the misses above.");
    wrap.appendChild(res);
  }

  // ----- routing -----
  function currentIdx() {
    const h = (location.hash || "").replace("#", "");
    return COURSE.findIndex((m) => m.num === h);
  }

  function route() {
    const h = (location.hash || "").replace("#", "");
    if (!h || h === "home") return renderHome();
    const idx = COURSE.findIndex((m) => m.num === h);
    if (idx === -1) return renderHome();
    renderModule(idx);
  }

  function go(delta) {
    const h = (location.hash || "").replace("#", "");
    if (!h || h === "home") {
      if (delta > 0) location.hash = COURSE[0].num;
      return;
    }
    const idx = currentIdx();
    const next = idx + delta;
    if (next < 0) location.hash = "home";
    else if (next < COURSE.length) location.hash = COURSE[next].num;
  }

  // ----- wire up -----
  $("#prevBtn").addEventListener("click", () => go(-1));
  $("#nextBtn").addEventListener("click", () => go(1));
  $("#resetBtn").addEventListener("click", () => {
    if (confirm("Reset all quiz progress?")) {
      done = new Set();
      saveProgress();
      updateProgress();
    }
  });
  $("#menuToggle").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
  document.querySelectorAll(".nav-item, .home-card").forEach(() => {});
  window.addEventListener("hashchange", () => {
    $("#sidebar").classList.remove("open");
    route();
  });

  buildNav();
  route();
})();
