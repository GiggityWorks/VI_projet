/* Briques communes : formats, infobulle, légende, tableau de données, graphique linéaire, carte, Sankey, récit défilant.
   Reprise de la v1, avec en plus : séries de contexte (grises) dans lineChart, et scrollySteps(). */
/* global d3, topojson */

export const loc = d3.formatLocale({ decimal: ",", thousands: " ", grouping: [3], currency: ["", " CHF"] });
export const fmtInt = loc.format(",.0f");
export const fmt1 = loc.format(",.1f");
export const fmt2 = loc.format(",.2f");
export const fmtPct = (v, d = 0) => (v == null ? "–" : loc.format(`,.${d}f`)(v) + " %");
export const fmtSigned = (v, d = 0) => (v == null ? "–" : (v > 0 ? "+" : v < 0 ? "−" : "") + loc.format(`,.${d}f`)(Math.abs(v)));
export const fmtCompact = (v) => {
  const a = Math.abs(v);
  if (a >= 1e6) return loc.format(",.1f")(v / 1e6).replace(/,0$/, "") + " M";
  if (a >= 1e3) return loc.format(",.0f")(v / 1e3) + " k";
  return loc.format(",.0f")(v);
};

export const css = (name) => `var(--${name})`;

export async function loadJSON(name) {
  const r = await fetch(`data/${name}.json`);
  if (!r.ok) throw new Error(`data/${name}.json : ${r.status}`);
  return r.json();
}

/* ---------- DOM ---------- */
export function el(tag, attrs = {}, children = []) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "text") n.textContent = v;
    else if (k === "class") n.className = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) n.setAttribute(k, v);
  }
  for (const c of [].concat(children)) if (c != null) n.append(c);
  return n;
}

/* ---------- infobulle (contenu toujours inséré via textContent) ---------- */
const tip = el("div", { class: "tooltip", role: "status" });
document.body.append(tip);

export function showTip(event, title, rows = [], note, noteStrong = false) {
  tip.replaceChildren();
  if (title) tip.append(el("div", { class: "tt-title", text: title }));
  for (const r of rows) {
    const key = el("span", { class: "k" }, [
      r.color ? el("i", { style: `border-top-color:${r.color};${r.dash ? "border-top-style:dashed" : ""}` }) : null,
      document.createTextNode(r.label),
    ]);
    tip.append(el("div", { class: "tt-row" }, [key, el("strong", { text: r.value })]));
  }
  if (note) tip.append(el("div", { class: "tt-title", style: `margin:6px 0 0${noteStrong ? ";font-weight:700;color:var(--ink)" : ""}`, text: note }));
  tip.classList.add("show");
  moveTip(event);
}
export function moveTip(event) {
  const pad = 14, w = tip.offsetWidth, h = tip.offsetHeight;
  let x = event.clientX + pad, y = event.clientY + pad;
  if (x + w > window.innerWidth - 8) x = event.clientX - w - pad;
  if (y + h > window.innerHeight - 8) y = event.clientY - h - pad;
  tip.style.left = `${Math.max(8, x)}px`;
  tip.style.top = `${Math.max(8, y)}px`;
}
export const hideTip = () => tip.classList.remove("show");

/* ---------- légende ---------- */
export function legend(container, items) {
  const box = el("div", { class: "legend" });
  for (const it of items) {
    const sw = it.type === "line" || it.type === "dash"
      ? el("span", { class: `ln${it.type === "dash" ? " dash" : ""}`, style: `border-top-color:${it.color}` })
      : el("span", { class: "sw", style: `background:${it.color}` });
    box.append(el("span", { class: "key" }, [sw, document.createTextNode(it.label)]));
  }
  container.append(box);
  return box;
}

export function rampLegend(container, { colors, left, right }) {
  const box = el("div", { class: "legend" }, [
    el("span", { class: "ramp" }, [
      document.createTextNode(left),
      el("span", { class: "bar", style: `background:linear-gradient(90deg,${colors.join(",")})` }),
      document.createTextNode(right),
    ]),
  ]);
  container.append(box);
  return box;
}

/* ---------- tableau de données (accessibilité) ---------- */
export function dataTable(container, columns, rows, summary = "Voir les données") {
  let d = container.querySelector(":scope > details.data-table");
  if (!d) {
    d = el("details", { class: "data-table" }, [el("summary", { text: summary })]);
    container.append(d);
  }
  d.querySelector("summary").textContent = summary;
  d.querySelector(".tbl-wrap")?.remove();
  const thead = el("thead", {}, el("tr", {}, columns.map((c) => el("th", { text: c }))));
  const tbody = el("tbody", {}, rows.map((r) => el("tr", {}, r.map((v) => el("td", { text: v ?? "–" })))));
  d.append(el("div", { class: "tbl-wrap" }, el("table", {}, [thead, tbody])));
}

/* ---------- rendu responsive ---------- */
export function responsive(node, render) {
  let w = 0;
  const ro = new ResizeObserver(() => {
    const nw = Math.round(node.clientWidth);
    if (nw && Math.abs(nw - w) > 4) { w = nw; render(w); }
  });
  ro.observe(node);
  return () => render(Math.round(node.clientWidth));
}

/* ---------- axes ---------- */
export function yAxisGrid(g, y, width, format, ticks = 5) {
  g.attr("class", "axis")
    .call(d3.axisLeft(y).ticks(ticks).tickFormat(format).tickSize(-width).tickPadding(8))
    .call((s) => s.select(".domain").remove())
    .call((s) => s.selectAll(".tick line").attr("class", "grid"));
}
export function xAxisYears(g, x, height, ticks) {
  g.attr("class", "axis").attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x).ticks(ticks).tickFormat(d3.format("d")).tickSizeOuter(0).tickPadding(6));
}

/* ---------- graphique linéaire générique ---------- */
/**
 * series: [{ id, label, color, dash?, width?, context?, points: [{x, y}] }]
 *   context: série d'arrière-plan (fine, grise, sans étiquette ni infobulle ni légende)
 * opts: { height, yFormat, yDomain, yZero, ref: {y, label}, xDomain, endLabels, title(x), bands: [{x0,x1,label}], valueFormat }
 */
export function lineChart(node, series, opts = {}) {
  const main = series.filter((s) => !s.context);
  const o = { height: 320, yFormat: fmtCompact, valueFormat: fmtInt, endLabels: main.length <= 4, ...opts };
  node.replaceChildren();
  const holder = el("div");
  node.append(holder);

  const allX = Array.from(new Set(series.flatMap((s) => s.points.map((p) => p.x)))).sort((a, b) => a - b);
  const render = (W) => {
    holder.replaceChildren();
    const longest = o.endLabels ? d3.max(main, (s) => s.label.length + (o.endValue ? 6 : 0)) : 0;
    const m = { top: 16, right: o.endLabels ? Math.min(160, 12 + longest * 6.6) : 16, bottom: 28, left: o.marginLeft ?? 52 };
    if (W < 560 && o.endLabels) m.right = 16;
    const w = W - m.left - m.right, h = o.height - m.top - m.bottom;
    const x = d3.scaleLinear().domain(o.xDomain ?? d3.extent(allX)).range([0, w]);
    const vals = series.flatMap((s) => s.points.map((p) => p.y)).filter((v) => v != null);
    if (o.ref) vals.push(o.ref.y);
    const y = d3.scaleLinear().domain(o.yDomain ?? [o.yZero === false ? d3.min(vals) : Math.min(0, d3.min(vals)), d3.max(vals)]).nice().range([h, 0]);

    const svg = d3.select(holder).append("svg").attr("viewBox", `0 0 ${W} ${o.height}`).attr("role", "img")
      .attr("aria-label", o.ariaLabel ?? series.map((s) => s.label).join(", "));
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    for (const b of o.bands ?? []) {
      g.append("rect").attr("x", x(b.x0)).attr("width", Math.max(1, x(b.x1) - x(b.x0))).attr("y", 0).attr("height", h)
        .style("fill", "var(--grid)").style("opacity", 0.5);
      if (b.label) g.append("text").attr("x", x(b.x0) + 4).attr("y", 12).text(b.label);
    }
    g.append("g").call(yAxisGrid, y, w, o.yFormat, o.yTicks ?? 5);
    g.append("g").call(xAxisYears, x, h, Math.max(2, Math.floor(w / 80)));
    if (o.yLabel) g.append("text").attr("x", -m.left).attr("y", -4).text(o.yLabel);
    if (o.ref) {
      g.append("line").attr("x1", 0).attr("x2", w).attr("y1", y(o.ref.y)).attr("y2", y(o.ref.y))
        .style("stroke", "var(--ink-2)").style("stroke-width", 1);
      if (o.ref.label) g.append("text").attr("x", 4).attr("y", y(o.ref.y) - 5).attr("class", "label-2").text(o.ref.label);
    }
    (o.annotations ?? []).forEach((a, i) => {
      g.append("line").attr("x1", x(a.x)).attr("x2", x(a.x)).attr("y1", 0).attr("y2", h)
        .style("stroke", "var(--axis)").style("stroke-width", 1);
      // étiquettes en quinconce pour éviter les chevauchements entre annotations proches
      const right = x(a.x) > w - 40;
      g.append("text").attr("x", x(a.x) + (right ? -4 : 4)).attr("y", 12 + (i % 2) * 14)
        .attr("text-anchor", right ? "end" : "start").text(a.label);
    });
    const line = d3.line().defined((p) => p.y != null).x((p) => x(p.x)).y((p) => y(p.y)).curve(d3.curveMonotoneX);
    for (const s of series.filter((c) => c.context)) {
      g.append("path").datum(s.points).attr("d", line).style("fill", "none").style("stroke", s.color ?? "var(--neutral-2)")
        .style("stroke-width", s.width ?? 1).style("stroke-linejoin", "round");
    }
    for (const s of main) {
      if (s.area) {
        g.append("path").datum(s.points).attr("d", d3.area().defined((p) => p.y != null).x((p) => x(p.x)).y0(h).y1((p) => y(p.y)).curve(d3.curveMonotoneX))
          .style("fill", s.color).style("opacity", 0.1);
      }
      g.append("path").datum(s.points).attr("d", line).style("fill", "none").style("stroke", s.color)
        .style("stroke-width", s.width ?? 2).style("stroke-linejoin", "round").style("stroke-linecap", "round")
        .style("stroke-dasharray", s.dash ? "5 4" : null);
      if (s.markers) {
        g.selectAll(null).data(s.points.filter((p) => p.y != null)).join("circle").attr("cx", (p) => x(p.x)).attr("cy", (p) => y(p.y))
          .attr("r", 4).style("fill", s.color).style("stroke", "var(--surface)").style("stroke-width", 2);
      }
      // un point sans voisin défini n'est pas tracé par d3.line : on le marque d'un point
      const iso = s.points.filter((p, i, a) => p.y != null && a[i - 1]?.y == null && a[i + 1]?.y == null);
      if (!s.markers) {
        g.selectAll(null).data(iso).join("circle").attr("cx", (p) => x(p.x)).attr("cy", (p) => y(p.y)).attr("r", 3.5)
          .style("fill", s.color);
      }
      // point sur l'année choisie ailleurs (ex. liste « Année »)
      const hp = o.highlightX != null ? s.points.find((p) => p.x === o.highlightX && p.y != null) : null;
      if (hp) {
        g.append("circle").attr("cx", x(hp.x)).attr("cy", y(hp.y)).attr("r", 6).style("fill", s.color).style("stroke", "var(--surface)").style("stroke-width", 2);
        g.append("text").attr("x", x(hp.x)).attr("y", y(hp.y) - 12).attr("text-anchor", "middle").attr("class", "label-ink").text(`${hp.x} : ${o.valueFormat(hp.y)}`);
      }
      const last = [...s.points].reverse().find((p) => p.y != null);
      if (last) {
        g.append("circle").attr("cx", x(last.x)).attr("cy", y(last.y)).attr("r", 4).style("fill", s.color)
          .style("stroke", "var(--surface)").style("stroke-width", 2);
        if (o.endLabels && W >= 560) {
          g.append("text").attr("x", x(last.x) + 8).attr("y", y(last.y) + 4).attr("class", "label-ink")
            .text(s.label + (o.endValue ? ` ${o.valueFormat(last.y)}` : ""));
        }
      }
    }
    if (o.endLabels && W >= 560) avoidLabelCollisions(g.selectAll("text.label-ink"));

    // calque d'interaction : réticule + infobulle listant toutes les séries
    const cross = g.append("line").attr("class", "crosshair").attr("y1", 0).attr("y2", h).style("opacity", 0);
    const dots = g.append("g");
    g.append("rect").attr("width", w).attr("height", h).style("fill", "transparent")
      .on("pointermove", (ev) => {
        const [mx] = d3.pointer(ev);
        const xv = allX[d3.minIndex(allX, (v) => Math.abs(x(v) - mx))];
        cross.attr("x1", x(xv)).attr("x2", x(xv)).style("opacity", 1);
        const rows = main.map((s) => ({ s, p: s.points.find((p) => p.x === xv) })).filter((r) => r.p && r.p.y != null);
        dots.selectAll("circle").data(rows).join("circle").attr("cx", (r) => x(xv)).attr("cy", (r) => y(r.p.y)).attr("r", 4)
          .style("fill", (r) => r.s.color).style("stroke", "var(--surface)").style("stroke-width", 2);
        showTip(ev, o.title ? o.title(xv) : String(xv),
          rows.sort((a, b) => b.p.y - a.p.y).map((r) => ({ label: r.s.label, value: (r.s.valueFormat ?? o.valueFormat)(r.p.y), color: r.s.color, dash: r.s.dash })),
          o.note ? o.note(xv) : undefined);
      })
      .on("pointerleave", () => { cross.style("opacity", 0); dots.selectAll("circle").remove(); hideTip(); });
  };
  responsive(holder, render);
  if (o.legend !== false && main.length > 1) {
    legend(node, main.map((s) => ({ label: s.label, color: s.color, type: s.dash ? "dash" : "line" })));
  }
}

function avoidLabelCollisions(sel) {
  const nodes = sel.nodes().map((n) => ({ n, y: +n.getAttribute("y") })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < nodes.length; i++) {
    if (nodes[i].y - nodes[i - 1].y < 14) nodes[i].y = nodes[i - 1].y + 14;
  }
  nodes.forEach((d) => d.n.setAttribute("y", d.y));
}

/* ---------- carte (communes ou cantons) ---------- */
let topoCache;
export async function swissTopo() {
  topoCache ??= await loadJSON("carte_suisse_2025");
  return topoCache;
}
export function featureId(f) { return f.id ?? f.properties?.id; }

/**
 * opts: { layer: "municipalities"|"cantons", fill(id) -> couleur, onHover(ev, feature), onLeave, onClick(feature), height }
 * Retourne { recolor(), select(id) }
 */
export function mapChart(node, topo, opts) {
  const layer = topojson.feature(topo, topo.objects[opts.layer]).features;
  const country = topojson.feature(topo, topo.objects.country);
  const cantonMesh = topojson.mesh(topo, topo.objects.cantons, (a, b) => a !== b);
  const lakes = topojson.feature(topo, topo.objects.lakes);
  let paths, selected = null;
  const render = (W) => {
    node.replaceChildren();
    const H = Math.round(W * 0.64);
    const proj = d3.geoMercator().fitSize([W, H], country);
    const path = d3.geoPath(proj);
    const svg = d3.select(node).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", opts.ariaLabel ?? "Carte de la Suisse");
    paths = svg.append("g").selectAll("path").data(layer).join("path").attr("class", "area-shape").attr("d", path)
      .attr("tabindex", -1)
      .on("pointermove", (ev, f) => opts.onHover?.(ev, f))
      .on("pointerleave", () => { hideTip(); opts.onLeave?.(); })
      .on("click", (ev, f) => { selected = featureId(f); api.recolor(); opts.onClick?.(f); });
    if (opts.layer === "municipalities") svg.append("path").datum(cantonMesh).attr("class", "canton-border").attr("d", path);
    svg.append("g").selectAll("path").data(lakes.features).join("path").attr("class", "lake").attr("d", path);
    api.recolor();
  };
  const api = {
    recolor() {
      paths?.style("fill", (f) => opts.fill(featureId(f)) ?? "var(--neutral-2)")
        .classed("selected", (f) => featureId(f) === selected);
      paths?.filter((f) => featureId(f) === selected).raise();
    },
    select(id) { selected = id; api.recolor(); },
  };
  responsive(node, render);
  return api;
}

/* ---------- échelles de couleur ---------- */
export function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
}
/** Divergent rouge (perte) – gris – bleu (gain), bras symétriques. */
export function divergingScale(maxAbs) {
  const dark = matchMedia("(prefers-color-scheme: dark)").matches && document.documentElement.dataset.theme !== "light"
    || document.documentElement.dataset.theme === "dark";
  const mid = dark ? "#383835" : "#f0efec";
  const neg = dark ? ["#e66767", "#8f1f1f"] : ["#e34948", "#9f1d1d"];
  const pos = dark ? ["#3987e5", "#86b6ef"] : ["#2a78d6", "#104281"];
  return d3.scaleLinear().domain([-maxAbs, -maxAbs / 2, 0, maxAbs / 2, maxAbs])
    .range([neg[1], neg[0], mid, pos[0], pos[1]]).interpolate(d3.interpolateLab).clamp(true);
}
/** Séquentiel une teinte (bleu par défaut, orange pour un second contexte). */
export function sequentialScale(domain, hue = "blue") {
  const ramps = {
    blue: ["#cde2fb", "#86b6ef", "#3987e5", "#1c5cab", "#0d366b"],
    orange: ["#fde3d6", "#f6b08f", "#eb6834", "#b8461a", "#7a2c0e"],
  };
  const r = ramps[hue];
  return d3.scaleLinear().domain(d3.range(r.length).map((i) => domain[0] + (i / (r.length - 1)) * (domain[1] - domain[0])))
    .range(r).interpolate(d3.interpolateLab).clamp(true);
}

/* ---------- Sankey ---------- */
/**
 * nodes: [{name, color}], links: [{source, target, value, color}]
 */
export function sankeyChart(node, nodes, links, opts = {}) {
  const render = (W) => {
    node.replaceChildren();
    const H = opts.height ?? 380;
    const narrow = W < 560;
    const m = { top: opts.columns ? 30 : 8, right: narrow ? 8 : (opts.marginRight ?? 210), bottom: 8, left: narrow ? 8 : (opts.marginLeft ?? 200) };
    const lab = (d) => d.label ?? d.name;
    const sk = d3.sankey().nodeId((d) => d.name).nodeWidth(14).nodePadding(narrow ? 10 : 16)
      .nodeSort(null).extent([[m.left, m.top], [W - m.right, H - m.bottom]]);
    const graph = sk({ nodes: nodes.map((d) => ({ ...d })), links: links.filter((l) => l.value > 0).map((d) => ({ ...d })) });
    const svg = d3.select(node).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", opts.ariaLabel ?? "Diagramme de flux");
    const total = opts.total ?? d3.sum(graph.links.filter((l) => l.source.depth === 0), (l) => l.value);
    svg.append("g").selectAll("path").data(graph.links).join("path")
      .attr("d", d3.sankeyLinkHorizontal()).style("fill", "none")
      .style("stroke", (l) => l.color ?? "var(--neutral)").style("stroke-opacity", 0.35)
      .style("stroke-width", (l) => Math.max(1, l.width))
      .on("pointermove", function (ev, l) {
        d3.select(this).style("stroke-opacity", 0.6);
        showTip(ev, `${lab(l.source)} → ${lab(l.target)}`, [{ label: opts.unit ?? "", value: opts.format(l.value) },
          { label: "Part du total", value: fmtPct((100 * l.value) / total, 1) }]);
      })
      .on("pointerleave", function () { d3.select(this).style("stroke-opacity", 0.35); hideTip(); });
    const n = svg.append("g").selectAll("g").data(graph.nodes).join("g");
    n.append("rect").attr("x", (d) => d.x0).attr("y", (d) => d.y0).attr("width", (d) => d.x1 - d.x0)
      .attr("height", (d) => Math.max(1, d.y1 - d.y0)).attr("rx", 2).style("fill", (d) => d.color ?? "var(--neutral)")
      .on("pointermove", (ev, d) => showTip(ev, lab(d), [{ label: opts.unit ?? "", value: opts.format(d.value) },
        { label: "Part du total", value: fmtPct((100 * d.value) / total, 1) }]))
      .on("pointerleave", hideTip);
    if (narrow) {
      const maxDepth = d3.max(graph.nodes, (d) => d.depth);
      n.filter((d) => d.y1 - d.y0 > 6 || d.depth !== maxDepth).append("text")
        .attr("x", (d) => (d.depth === maxDepth ? d.x0 - 6 : d.x1 + 6)).attr("y", (d) => (d.y0 + d.y1) / 2).attr("dy", "0.35em")
        .attr("text-anchor", (d) => (d.depth === maxDepth ? "end" : "start")).attr("class", "label-ink").style("font-size", "11px")
        .text(lab);
    } else {
      n.append("text").attr("x", (d) => (d.depth === 0 ? d.x0 - 8 : d.x1 + 8)).attr("y", (d) => (d.y0 + d.y1) / 2)
        .attr("dy", "0.35em").attr("text-anchor", (d) => (d.depth === 0 ? "end" : "start"))
        .each(function (d) {
          const t = d3.select(this);
          t.append("tspan").attr("class", "label-ink").text(lab(d));
          t.append("tspan").attr("class", "label-2").attr("dx", 6).text(opts.format(d.value));
        });
    }
    // une seule fois l'année de chaque colonne, au-dessus des nœuds
    if (opts.columns) {
      const cols = d3.groups(graph.nodes, (d) => d.depth).sort((a, b) => a[0] - b[0]).map(([, g]) => g[0]);
      const last = cols.length - 1;
      opts.columns.forEach((c, i) => svg.append("text").attr("x", i === 0 ? cols[i].x0 : i === last ? cols[i].x1 : (cols[i].x0 + cols[i].x1) / 2)
        .attr("y", 16).attr("text-anchor", i === 0 ? "start" : i === last ? "end" : "middle")
        .attr("class", "label-ink").style("font-size", "14px").text(c));
    }
  };
  responsive(node, render);
}

/* ---------- contrôle segmenté ---------- */
export function segmented(container, options, value, onChange) {
  const box = el("div", { class: "seg", role: "group" });
  const btns = options.map(([v, label]) => el("button", {
    type: "button", "aria-pressed": String(v === value), text: label,
    onclick: () => { btns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn(v)))); onChange(v); },
  }));
  const btn = (v) => btns[options.findIndex((o) => o[0] === v)];
  box.append(...btns);
  container.append(box);
  return box;
}

/* ---------- récit défilant (scrollytelling) ---------- */
/** Appelle onStep(index) quand une étape (élément .step) passe au milieu de l'écran. */
export function scrollySteps(container, onStep) {
  const steps = [...container.querySelectorAll(".step")];
  let current = -1;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const i = steps.indexOf(e.target);
      if (i !== current) {
        current = i;
        steps.forEach((s, k) => s.classList.toggle("is-active", k === i));
        onStep(i);
      }
    }
  }, { rootMargin: "-45% 0px -45% 0px" });
  steps.forEach((s) => io.observe(s));
  return steps;
}

/** Bouton « i » : bloc dépliable « Méthode et limites » sous un graphique. */
export function note(container, title, paragraphs) {
  const d = el("details", { class: "method" }, [el("summary", { text: title })]);
  for (const p of [].concat(paragraphs)) d.append(el("p", { text: p }));
  container.append(d);
  return d;
}
