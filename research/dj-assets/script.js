(() => {
  "use strict";

  const SUPPORTED_LANGS = ["en", "fr", "es"];
  const LANGUAGE_NAMES = {
    en: { en: "English", fr: "French", es: "Spanish" },
    fr: { en: "anglais", fr: "français", es: "espagnol" },
    es: { en: "inglés", fr: "francés", es: "español" }
  };
  const catalog = window.DJ_I18N || {};
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const svgNS = "http://www.w3.org/2000/svg";

  const canonical = {
    nodes: [0, 1, 2, 3],
    edges: [[0, 1], [1, 2], [2, 3]],
    order: [0, 1, 2, 3]
  };

  const states = {
    out: {
      name: "S₁",
      typeKey: "lab.stateTypeOut",
      formula: "{(0,0), (1,2), (1,3)}",
      nodes: [
        { id: 0, x: 92, y: 140, hot: true },
        { id: 1, x: 242, y: 140 },
        { id: 2, x: 340, y: 76 },
        { id: 3, x: 340, y: 204 }
      ],
      edges: [[0, 0], [1, 2], [1, 3]],
      matches: [
        { edge: [1, 2], output: [[0, 1], [2, 0], [1, 3]], order: [2, 0, 1, 3] },
        { edge: [1, 3], output: [[0, 1], [3, 0], [1, 2]], order: [3, 0, 1, 2] }
      ]
    },
    in: {
      name: "S₂",
      typeKey: "lab.stateTypeIn",
      formula: "{(0,0), (1,2), (3,2)}",
      nodes: [
        { id: 0, x: 92, y: 140, hot: true },
        { id: 2, x: 328, y: 140 },
        { id: 1, x: 230, y: 76 },
        { id: 3, x: 230, y: 204 }
      ],
      edges: [[0, 0], [1, 2], [3, 2]],
      matches: [
        { edge: [1, 2], output: [[0, 1], [2, 0], [3, 2]], order: [3, 2, 0, 1] },
        { edge: [3, 2], output: [[0, 3], [2, 0], [1, 2]], order: [1, 2, 0, 3] }
      ]
    }
  };

  const ui = {
    lang: "en",
    state: "out",
    match: 0,
    phase: "ready",
    seen: new Set(),
    copyTimers: new Map()
  };

  function getPath(object, path) {
    return path.split(".").reduce((value, key) => value && value[key], object);
  }

  function t(key, replacements = {}) {
    const value = getPath(catalog[ui.lang], key) ?? getPath(catalog.en, key) ?? key;
    return String(value).replace(/\{(\w+)\}/g, (_, token) => replacements[token] ?? `{${token}}`);
  }

  function preferredLanguage() {
    const query = new URLSearchParams(window.location.search).get("lang");
    if (SUPPORTED_LANGS.includes(query)) return query;
    try {
      const saved = localStorage.getItem("dj-language");
      if (SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (_) {}
    const browser = (navigator.language || "en").slice(0, 2).toLowerCase();
    return SUPPORTED_LANGS.includes(browser) ? browser : "en";
  }

  function applyTranslations() {
    document.documentElement.lang = ui.lang;
    document.querySelectorAll("[data-i18n]").forEach(node => {
      node.textContent = t(node.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-html]").forEach(node => {
      node.innerHTML = t(node.dataset.i18nHtml);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(node => {
      node.setAttribute("aria-label", t(node.dataset.i18nAria));
    });

    document.title = t("meta.title");
    const description = document.querySelector('meta[name="description"]');
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDescription = document.querySelector('meta[property="og:description"]');
    const ogLocale = document.querySelector('meta[property="og:locale"]');
    if (description) description.content = t("meta.description");
    if (ogTitle) ogTitle.content = t("meta.title");
    if (ogDescription) ogDescription.content = t("meta.ogDescription");
    if (ogLocale) ogLocale.content = { en: "en_US", fr: "fr_FR", es: "es_ES" }[ui.lang];

    document.querySelectorAll("[data-lang]").forEach(button => {
      const selected = button.dataset.lang === ui.lang;
      button.setAttribute("aria-pressed", String(selected));
      button.setAttribute("lang", button.dataset.lang);
      button.setAttribute("aria-label", LANGUAGE_NAMES[ui.lang][button.dataset.lang]);
    });
    document.querySelectorAll('a[target="_blank"]').forEach(link => {
      const primary = link.querySelector("h3, [data-i18n]");
      const label = (primary?.textContent || link.textContent)
        .replace(/[↗→]/g, "")
        .replace(/\s+/g, " ")
        .trim();
      link.setAttribute("aria-label", `${label} — ${t("a11y.external")}`);
    });
  }

  function setLanguage(lang, updateURL = true) {
    if (!SUPPORTED_LANGS.includes(lang)) return;
    ui.lang = lang;
    try { localStorage.setItem("dj-language", lang); } catch (_) {}
    if (updateURL) {
      const url = new URL(window.location.href);
      if (lang === "en") url.searchParams.delete("lang");
      else url.searchParams.set("lang", lang);
      history.replaceState({ lang }, "", `${url.pathname}${url.search}${url.hash}`);
    }
    applyTranslations();
    renderLab();
  }

  function svgElement(name, attributes = {}) {
    const node = document.createElementNS(svgNS, name);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  }

  function orderedGraph(edges, order) {
    const positions = [
      { x: 55, y: 195 },
      { x: 158, y: 92 },
      { x: 262, y: 195 },
      { x: 365, y: 92 }
    ];
    return {
      edges,
      nodes: order.map((id, index) => ({ id, ...positions[index] }))
    };
  }

  function drawGraph(svg, data, options = {}) {
    const edgeGroup = svg.querySelector(".edges");
    const nodeGroup = svg.querySelector(".nodes");
    edgeGroup.replaceChildren();
    nodeGroup.replaceChildren();
    const byId = Object.fromEntries(data.nodes.map(node => [node.id, node]));
    const hotEdges = new Set(options.hotEdges || []);

    data.edges.forEach(([from, to], index) => {
      const start = byId[from];
      const end = byId[to];
      let edge;
      if (from === to) {
        edge = svgElement("path", {
          d: `M ${start.x - 9} ${start.y - 10} C ${start.x - 43} ${start.y - 67}, ${start.x + 43} ${start.y - 67}, ${start.x + 9} ${start.y - 10}`,
          fill: "none"
        });
      } else {
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const length = Math.hypot(dx, dy);
        const ux = dx / length;
        const uy = dy / length;
        edge = svgElement("line", {
          x1: start.x + ux * 18,
          y1: start.y + uy * 18,
          x2: end.x - ux * 23,
          y2: end.y - uy * 23
        });
      }
      edge.setAttribute("class", `edge${hotEdges.has(index) ? " hot" : options.dimEdges ? " dim" : ""}`);
      edgeGroup.append(edge);
    });

    data.nodes.forEach(node => {
      const group = svgElement("g", {
        class: `node${node.hot ? " hot" : ""}`,
        transform: `translate(${node.x} ${node.y})`
      });
      group.append(svgElement("circle", { r: 17 }));
      const text = svgElement("text");
      text.textContent = node.id;
      group.append(text);
      nodeGroup.append(group);
    });
  }

  function edgeFormula(edges, wrapped = false) {
    const set = `{${edges.map(([a, b]) => `(${a},${b})`).join(", ")}}`;
    return wrapped ? `[${set}]≅` : set;
  }

  function buildMatchSwitch() {
    const container = document.getElementById("matchSwitch");
    const state = states[ui.state];
    container.replaceChildren();
    state.matches.forEach((match, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.match = String(index);
      button.setAttribute("aria-pressed", String(index === ui.match));
      button.textContent = t("lab.matchOption", { index: index + 1, edge: `(${match.edge.join(",")})` });
      button.addEventListener("click", () => {
        ui.match = index;
        ui.phase = "ready";
        renderLab();
      });
      container.append(button);
    });
  }

  function renderLab() {
    const state = states[ui.state];
    const match = state.matches[ui.match];
    const sourceGraph = document.getElementById("sourceGraph");
    const resultGraph = document.getElementById("resultGraph");
    const resultFormula = document.getElementById("resultFormula");
    const status = document.getElementById("statusText");
    const note = document.getElementById("labNote");
    const noteIndex = document.getElementById("noteIndex");
    const action = document.getElementById("rewriteButton");
    const actionText = action.querySelector("span");
    const actionHint = document.getElementById("actionHint");
    const resultHeading = document.getElementById("resultHeading");
    const resultType = document.getElementById("resultType");

    document.querySelectorAll("[data-state]").forEach(button => {
      const selected = button.dataset.state === ui.state;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    document.getElementById("stateName").textContent = state.name;
    document.getElementById("stateType").textContent = t(state.typeKey);
    document.getElementById("sourceFormula").textContent = state.formula;
    sourceGraph.setAttribute("aria-label", t(ui.state === "out" ? "a11y.sourceGraphOut" : "a11y.sourceGraphIn"));
    drawGraph(sourceGraph, state, { hotEdges: [0, ui.match + 1], dimEdges: true });
    buildMatchSwitch();

    if (ui.phase === "ready") {
      drawGraph(resultGraph, orderedGraph(canonical.edges, canonical.order));
      resultGraph.classList.add("ghost");
      resultGraph.setAttribute("aria-hidden", "true");
      resultFormula.textContent = "—";
      status.textContent = t("lab.ready");
      noteIndex.textContent = "01";
      note.textContent = t(ui.state === "out" ? "lab.noteOut" : "lab.noteIn");
      actionText.textContent = t("lab.apply");
      actionHint.textContent = t("lab.actionHint");
      resultHeading.innerHTML = `<span>${t("lab.output")}</span> / T`;
      resultType.textContent = t("lab.awaiting");
    } else if (ui.phase === "named") {
      const named = orderedGraph(match.output, match.order);
      drawGraph(resultGraph, named);
      resultGraph.classList.remove("ghost");
      resultGraph.setAttribute("aria-hidden", "false");
      resultGraph.setAttribute("aria-label", t("a11y.resultGraphNamed", { name: "T", edges: edgeFormula(match.output) }));
      resultFormula.textContent = edgeFormula(match.output);
      status.textContent = t("lab.named", { name: "T" });
      noteIndex.textContent = "02";
      note.textContent = t("lab.noteApplied", { edge: `(${match.edge.join(",")})`, state: state.name, successor: "T" });
      actionText.textContent = t("lab.canonicalize");
      actionHint.textContent = t("lab.canonicalizeHint");
      resultHeading.innerHTML = `<span>${t("lab.namedSuccessor")}</span> / T`;
      resultType.textContent = t("lab.namedSuccessor");
    } else {
      drawGraph(resultGraph, orderedGraph(canonical.edges, canonical.order));
      resultGraph.classList.remove("ghost");
      resultGraph.setAttribute("aria-hidden", "false");
      resultGraph.setAttribute("aria-label", t("a11y.resultGraphCanonical"));
      resultFormula.textContent = edgeFormula(canonical.edges, true);
      status.textContent = t("lab.canonical");
      noteIndex.textContent = "03";
      note.textContent = t("lab.noteCanonical", { successor: "T" });
      actionText.textContent = t("lab.reset");
      actionHint.textContent = t("lab.resetHint");
      resultHeading.innerHTML = `<span>${t("lab.canonicalClass")}</span>`;
      resultType.textContent = t("lab.canonical");
      ui.seen.add(ui.state);
    }

    action.setAttribute("aria-label", actionText.textContent);
    updateTracker();
  }

  function updateTracker() {
    const out = document.getElementById("trackOut");
    const inState = document.getElementById("trackIn");
    const tracker = document.querySelector(".collision-tracker");
    const result = document.getElementById("trackerResult");
    out.classList.toggle("reached", ui.seen.has("out"));
    inState.classList.toggle("reached", ui.seen.has("in"));
    const complete = ui.seen.size === 2;
    tracker.classList.toggle("complete", complete);
    result.textContent = t(complete ? "lab.trackerBoth" : "lab.testBoth");
  }

  function advanceExperiment() {
    if (ui.phase === "ready") ui.phase = "named";
    else if (ui.phase === "named") ui.phase = "canonical";
    else ui.phase = "ready";
    renderLab();
  }

  function setupExperiment() {
    document.querySelectorAll("[data-state]").forEach(button => {
      button.addEventListener("click", () => {
        ui.state = button.dataset.state;
        ui.match = 0;
        ui.phase = "ready";
        renderLab();
      });
    });
    document.getElementById("rewriteButton").addEventListener("click", advanceExperiment);
  }

  function setupCopy(buttonId, source, successKey) {
    const button = document.getElementById(buttonId);
    if (!button) return;
    const defaultKey = button.dataset.i18n;
    button.addEventListener("click", async () => {
      const text = typeof source === "function" ? source() : document.querySelector(source)?.innerText;
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text.trim());
        button.textContent = t(successKey);
        clearTimeout(ui.copyTimers.get(buttonId));
        ui.copyTimers.set(buttonId, setTimeout(() => { button.textContent = t(defaultKey); }, 1600));
      } catch (_) {
        button.textContent = t("actions.copyFailed");
      }
    });
  }

  function setupReveal() {
    const nodes = document.querySelectorAll(".reveal");
    if (window.location.hash || !("IntersectionObserver" in window) || reducedMotion) {
      nodes.forEach(node => node.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: .1, rootMargin: "0px 0px -30px" });
    nodes.forEach(node => observer.observe(node));
    window.setTimeout(() => nodes.forEach(node => node.classList.add("visible")), 1200);
  }

  function setupProgress() {
    const bar = document.querySelector(".scroll-progress span");
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function setupLanguage() {
    document.querySelectorAll("[data-lang]").forEach(button => {
      button.addEventListener("click", () => setLanguage(button.dataset.lang));
    });
    window.addEventListener("popstate", () => {
      const lang = new URLSearchParams(window.location.search).get("lang") || "en";
      setLanguage(SUPPORTED_LANGS.includes(lang) ? lang : "en", false);
    });
  }

  function init() {
    document.documentElement.classList.remove("js-pending");
    document.documentElement.classList.add("js");
    ui.lang = preferredLanguage();
    setupLanguage();
    setupExperiment();
    setupCopy("copyCommands", () => document.querySelector(".terminal pre").innerText, "actions.copied");
    setupCopy("copyCitation", "#citationText", "actions.copied");
    applyTranslations();
    renderLab();
    setupReveal();
    setupProgress();
  }

  init();
})();
