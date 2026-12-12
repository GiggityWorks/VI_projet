/* Acte III · Technologies agricoles : état de l'art.
   Une carte d'ensemble (menaces → technologies → effets) et un schéma par technologie.
   Les chiffres viennent des sources citées sous chaque fiche dans index.html. */
/* global d3 */
import { fmt1, responsive, showTip, hideTip } from "./lib.js";

const svgIn = (node, W, H, label) => d3.select(node).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", label);
// texte sur plusieurs lignes (tableau de lignes)
const lines = (sel, arr, lh = 14) => {
  const n = arr.length;
  arr.forEach((t, i) => sel.append("tspan").attr("x", sel.attr("x")).attr("dy", i === 0 ? `${-(n - 1) * lh / 2 + 4}px` : `${lh}px`).text(t));
  return sel;
};
const draw = (id, render) => {
  const node = document.getElementById(id);
  if (!node) return;
  const holder = d3.select(node).append("div").node();
  responsive(holder, (W) => { holder.replaceChildren(); render(holder, W); });
};

/* ---------------- 1. carte d'ensemble : menaces → technologies → effets ---------------- */
const MENACES = [
  { id: "releve", l: ["Manque de relève,", "travail pénible"], acte: "Acte I", href: "#card-pyramide" },
  { id: "chaleur", l: ["Chaleur", "et sécheresse"], acte: "Acte II", href: "#card-climat" },
  { id: "pertes", l: ["Maladies et", "pertes de récolte"], acte: "Acte II", href: "#card-miroir" },
  { id: "import", l: ["Dépendance", "aux importations"], acte: "Acte II", href: "#card-assiette" },
];
const TECHNOS = [
  { id: "auto", l: ["Automatisation"], chiffre: "−21 h d'astreinte / sem.", fiche: "techno-auto", m: ["releve"], e: ["attract", "rendement"] },
  { id: "sante", l: ["Détection précoce"], chiffre: "alerte 5 jours avant", fiche: "techno-sante", m: ["pertes"], e: ["resil", "rendement"] },
  { id: "precision", l: ["Agriculture de précision"], chiffre: "−70 % d'herbicides", fiche: "techno-precision", m: ["pertes", "import"], e: ["rendement", "intrants"] },
  { id: "eau", l: ["Goutte-à-goutte"], chiffre: "+ rendement, même eau", fiche: "techno-eau", m: ["chaleur"], e: ["resil", "rendement"] },
  { id: "selection", l: ["Sélection rapide"], chiffre: "6 générations / an", fiche: "techno-selection", m: ["chaleur", "pertes", "import"], e: ["resil", "rendement"] },
];
const EFFETS = [
  { id: "rendement", l: ["Rendement"] },
  { id: "resil", l: ["Résilience", "aux chocs"] },
  { id: "attract", l: ["Attractivité", "du métier"] },
  { id: "intrants", l: ["Moins d'intrants", "(eau, pesticides)"] },
];

function carte() {
  draw("techno-carte", (holder, W) => {
    const narrow = W < 640;
    const H = narrow ? 470 : 400, top = 28;
    const bw = narrow ? (W - 12) / 3 - 4 : Math.min(190, W / 4.6), bh = narrow ? 50 : 46;
    const btw = narrow ? bw : Math.min(240, W / 3.6), bth = narrow ? 64 : 58; // boîtes des technologies
    const xs = [bw / 2 + 2, W / 2, W - bw / 2 - 2];
    const col = (arr, i) => arr.map((d, k) => ({ ...d, x: xs[i], y: top + (k + 0.5) * ((H - top) / arr.length) }));
    const M = col(MENACES, 0), T = col(TECHNOS, 1), E = col(EFFETS, 2);
    const byId = Object.fromEntries([...M, ...T, ...E].map((d) => [d.id, d]));
    const svg = svgIn(holder, W, H, "Schéma : menaces, technologies agricoles et effets attendus");
    const fs = narrow ? 10 : 13;
    [["Menaces", 0], ["Technologies", 1], ["Effets attendus", 2]].forEach(([t, i]) =>
      svg.append("text").attr("x", xs[i]).attr("y", 16).attr("text-anchor", "middle").attr("class", "label-ink")
        .style("font-size", `${fs}px`).style("text-transform", "uppercase").style("letter-spacing", "0.05em").text(t));

    const links = [];
    for (const t of T) {
      for (const m of t.m) links.push({ t: t.id, a: byId[m], b: t, kind: "m" });
      for (const e of t.e) links.push({ t: t.id, a: t, b: byId[e], kind: "e" });
    }
    const half = (d) => (T.includes(d) ? btw : bw) / 2;
    const path = (l) => {
      const x0 = l.a.x + half(l.a), x1 = l.b.x - half(l.b), mx = (x0 + x1) / 2;
      return `M${x0},${l.a.y} C${mx},${l.a.y} ${mx},${l.b.y} ${x1},${l.b.y}`;
    };
    const lk = svg.append("g").selectAll("path").data(links).join("path").attr("d", path)
      .style("fill", "none").style("stroke", (l) => (l.kind === "m" ? "var(--s2)" : "var(--s3)"))
      .style("stroke-width", 2).style("stroke-opacity", 0.35);

    const box = (data, cls, fill, stroke, w = bw, h = bh) => {
      const g = svg.append("g").selectAll("g").data(data).join("g").attr("class", cls).attr("transform", (d) => `translate(${d.x},${d.y})`);
      g.append("rect").attr("x", -w / 2).attr("y", -h / 2).attr("width", w).attr("height", h).attr("rx", 8)
        .style("fill", fill).style("stroke", stroke).style("stroke-width", 1.5);
      g.append("text").attr("x", 0).attr("y", (d) => (d.chiffre ? -9 : 0)).attr("text-anchor", "middle").attr("class", "label-ink")
        .style("font-size", `${fs}px`).each(function (d) { lines(d3.select(this), d.l, fs + 2); });
      g.filter((d) => d.chiffre).append("text").attr("x", 0).attr("y", 13).attr("text-anchor", "middle").attr("class", "label-ink")
        .style("font-size", `${narrow ? fs - 1 : fs + 3}px`).style("font-weight", 800).style("fill", "var(--accent)").text((d) => d.chiffre);
      return g;
    };
    const gm = box(M, "n-m", "var(--surface)", "var(--s2)");
    const gt = box(T, "n-t", "var(--accent-bg)", "var(--accent)", btw, bth);
    const ge = box(E, "n-e", "var(--surface)", "var(--s3)");
    gm.append("title").text((d) => `${d.l.join(" ")} : voir ${d.acte}`);
    gt.append("title").text((d) => `${d.l.join(" ")} : voir la fiche`);

    const focus = (ids) => {
      lk.style("stroke-opacity", (l) => (!ids ? 0.35 : ids.has(l.t) ? 0.9 : 0.06)).style("stroke-width", (l) => (ids && ids.has(l.t) ? 3 : 2));
      const on = (d) => !ids || ids.has(d.id) || links.some((l) => ids.has(l.t) && (l.a.id === d.id || l.b.id === d.id));
      for (const g of [gm, gt, ge]) g.style("opacity", (d) => (on(d) ? 1 : 0.3));
    };
    const techsOf = (id) => new Set(T.filter((t) => t.id === id || t.m.includes(id) || t.e.includes(id)).map((t) => t.id));
    for (const g of [gm, gt, ge]) {
      g.style("cursor", "pointer").on("pointerenter", (ev, d) => focus(techsOf(d.id))).on("pointerleave", () => focus(null));
    }
    gt.on("click", (ev, d) => document.getElementById(d.fiche)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    gm.on("click", (ev, d) => document.querySelector(d.href)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  });
}

/* ---------------- 2. automatisation : une journée d'éleveur ---------------- */
function schemaAuto() {
  draw("schema-auto", (holder, W) => {
    const H = 240, m = { top: 30, right: 12, bottom: 40, left: 12 }, w = W - m.left - m.right;
    const svg = svgIn(holder, W, H, "Schéma : astreinte de traite sur 24 heures, salle de traite et robot");
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    const x = d3.scaleLinear().domain([0, 24]).range([0, w]);
    g.append("text").attr("x", 0).attr("y", -12).attr("class", "label-ink").text("Une journée de traite (horaires types)");
    const rows = [{ y: 20, lib: "Salle de traite : deux astreintes fixes" }, { y: 98, lib: "Robot : la vache vient d'elle-même, 24 h sur 24" }];
    rows.forEach((r) => {
      g.append("text").attr("x", 0).attr("y", r.y - 6).attr("class", "label-2").text(r.lib);
      g.append("rect").attr("x", 0).attr("y", r.y).attr("width", w).attr("height", 30).attr("rx", 4).style("fill", "var(--mid)");
    });
    // salle de traite : 5 h 30–7 h 30 et 17 h–19 h
    for (const [a, b] of [[5.5, 7.5], [17, 19]]) {
      g.append("rect").attr("x", x(a)).attr("y", 20).attr("width", x(b) - x(a)).attr("height", 30).attr("rx", 4).style("fill", "var(--s2)");
    }
    // robot : passages de vaches répartis sur la journée (pseudo-aléatoire, déterministe)
    const rnd = d3.randomLcg(7);
    const visites = d3.range(70).map(() => rnd() * 24).sort(d3.ascending);
    g.append("g").selectAll("line").data(visites).join("line").attr("x1", x).attr("x2", x).attr("y1", 102).attr("y2", 124)
      .style("stroke", "var(--s3)").style("stroke-width", 2).style("stroke-opacity", 0.8);
    // contrôle des alertes : souple
    for (const [a, b] of [[7, 7.75], [18.5, 19.25]]) {
      g.append("rect").attr("x", x(a)).attr("y", 98).attr("width", x(b) - x(a)).attr("height", 30).attr("rx", 4)
        .style("fill", "none").style("stroke", "var(--ink-2)").style("stroke-dasharray", "3 2").style("stroke-width", 1.5);
    }
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${136})`)
      .call(d3.axisBottom(x).tickValues([0, 6, 12, 18, 24]).tickFormat((v) => `${v} h`)).call((s) => s.select(".domain").remove());
    const leg = [["var(--s2)", "traite, présence obligatoire"], ["var(--s3)", "passage d'une vache au robot"], ["none", "contrôle des alertes, à l'heure choisie"]];
    let lx = 0, ly = 168;
    leg.forEach(([c, t]) => {
      const it = g.append("g");
      it.append("rect").attr("width", 12).attr("height", 12).attr("y", -10).attr("rx", 2).style("fill", c)
        .style("stroke", c === "none" ? "var(--ink-2)" : "none").style("stroke-dasharray", "3 2");
      const tx = it.append("text").attr("x", 17).text(t).style("font-size", "11px");
      const iw = 17 + tx.node().getComputedTextLength();
      if (lx > 0 && lx + iw > w) { lx = 0; ly += 18; }
      it.attr("transform", `translate(${lx},${ly})`);
      lx += iw + 16;
    });
  });
}

/* ---------------- 3. détection précoce : le signal précède le diagnostic ---------------- */
function schemaSante() {
  draw("schema-sante", (holder, W) => {
    const H = 250, m = { top: 30, right: 16, bottom: 40, left: 16 }, w = W - m.left - m.right, h = H - m.top - m.bottom;
    const svg = svgIn(holder, W, H, "Schéma : rumination et activité d'une vache malade, comparées à une vache saine, autour du diagnostic");
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    const x = d3.scaleLinear().domain([-7, 3]).range([0, w]);
    const y = d3.scaleLinear().domain([74, 103]).range([h, 0]);
    g.append("text").attr("x", 0).attr("y", -12).attr("class", "label-ink").text("Signaux du collier autour du diagnostic (schéma)");
    // fenêtre d'alerte
    g.append("rect").attr("x", x(-5)).attr("width", x(0) - x(-5)).attr("y", 0).attr("height", h).style("fill", "var(--wash)");
    g.append("text").attr("x", (x(-5) + x(0)) / 2).attr("y", 14).attr("text-anchor", "middle").attr("class", "label-ink").style("font-size", "12px")
      .text("jusqu'à 5 jours d'avance");
    g.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", 0).attr("y2", h).style("stroke", "var(--ink)").style("stroke-width", 1.5);
    g.append("text").attr("x", x(0) + 6).attr("y", h - 6).attr("class", "label-ink").style("font-size", "12px").text("diagnostic");
    const jours = d3.range(-7, 4);
    const sain = jours.map((d) => [d, 100]);
    const rumi = [100, 99.5, 95, 88, 81, 82, 84, 85, 90, 95, 98];
    const acti = [100, 100, 97, 95, 92, 89, 86, 88, 93, 97, 99];
    const line = d3.line().x((d) => x(d[0])).y((d) => y(d[1])).curve(d3.curveMonotoneX);
    const series = [
      { lib: "vache saine", c: "var(--neutral)", d: sain, dash: "4 3" },
      { lib: "rumination, vache malade", c: "var(--s2)", d: jours.map((j, i) => [j, rumi[i]]) },
      { lib: "activité, vache malade", c: "var(--s4)", d: jours.map((j, i) => [j, acti[i]]) },
    ];
    for (const s of series) {
      g.append("path").attr("d", line(s.d)).style("fill", "none").style("stroke", s.c).style("stroke-width", 2.5).style("stroke-dasharray", s.dash ?? null);
    }
    // écarts maximaux
    g.append("circle").attr("cx", x(-3)).attr("cy", y(81)).attr("r", 4).style("fill", "var(--s2)");
    g.append("text").attr("x", x(-3)).attr("y", y(81) + 16).attr("text-anchor", "middle").attr("class", "label-2").style("font-size", "11px").text("écart max. à J−3");
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${h})`)
      .call(d3.axisBottom(x).ticks(10).tickFormat((v) => (v === 0 ? "J" : `J${v > 0 ? "+" : "−"}${Math.abs(v)}`))).call((s) => s.select(".domain").attr("stroke", "var(--axis)"));
    // légende
    let lx = 0;
    series.forEach((s) => {
      const it = g.append("g").attr("transform", `translate(${lx},${h + 34})`);
      it.append("line").attr("x2", 16).attr("y1", -4).attr("y2", -4).style("stroke", s.c).style("stroke-width", 2.5).style("stroke-dasharray", s.dash ?? null);
      const t = it.append("text").attr("x", 21).text(s.lib).style("font-size", "11px");
      lx += 21 + t.node().getComputedTextLength() + 14;
    });
  });
}

/* ---------------- 4. précision : pulvérisation en plein ou ciblée ---------------- */
function schemaPrecision() {
  draw("schema-precision", (holder, W) => {
    const C = 14, R = 9, gap = 22;
    const cell = Math.min(16, (W - gap - 4) / (2 * C));
    const gw = cell * C, gh = cell * R, H = gh + 100;
    const svg = svgIn(holder, W, H, "Schéma : pulvérisation en plein sur tout le champ, et pulvérisation ciblée sur les seules adventices");
    // adventices en foyers (déterministe)
    const rnd = d3.randomLcg(3);
    const foyers = [[3, 2], [10, 6], [7, 1]];
    const cells = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const near = foyers.some(([fc, fr]) => Math.hypot(fc - c, fr - r) < 1.6);
      cells.push({ r, c, weed: near ? rnd() < 0.6 : rnd() < 0.02 });
    }
    const nWeed = cells.filter((d) => d.weed).length, share = (100 * nWeed) / cells.length;
    const ox = (W - (2 * gw + gap)) / 2;
    const panels = [
      { x: ox, titre: "En plein", sous: "100 % de la surface traitée", sprayed: () => true },
      { x: ox + gw + gap, titre: "Ciblée (caméra + algorithme)", sous: `${fmt1(share)} % de la surface traitée`, sprayed: (d) => d.weed },
    ];
    for (const p of panels) {
      const g = svg.append("g").attr("transform", `translate(${p.x},28)`);
      g.append("text").attr("x", 0).attr("y", -14).attr("class", "label-ink").text(p.titre);
      g.selectAll("rect").data(cells).join("rect").attr("x", (d) => d.c * cell).attr("y", (d) => d.r * cell)
        .attr("width", cell - 1).attr("height", cell - 1).attr("rx", 2)
        .style("fill", (d) => (p.sprayed(d) ? "var(--s2)" : "var(--mid)")).style("fill-opacity", (d) => (p.sprayed(d) ? 0.45 : 1));
      g.selectAll("circle").data(cells.filter((d) => d.weed)).join("circle").attr("cx", (d) => d.c * cell + cell / 2 - 0.5)
        .attr("cy", (d) => d.r * cell + cell / 2 - 0.5).attr("r", Math.max(1.8, cell / 5)).style("fill", "var(--s3)");
      g.append("text").attr("x", 0).attr("y", gh + 18).attr("class", "label-2").style("font-size", "12px").text(p.sous);
    }
    const leg = svg.append("g").attr("transform", `translate(${ox},${gh + 78})`);
    let lx = 0;
    [["var(--s3)", "adventice", true], ["var(--s2)", "zone pulvérisée", false]].forEach(([c, t, dot]) => {
      const it = leg.append("g").attr("transform", `translate(${lx},0)`);
      if (dot) it.append("circle").attr("cx", 6).attr("cy", -4).attr("r", 4).style("fill", c);
      else it.append("rect").attr("y", -10).attr("width", 12).attr("height", 12).attr("rx", 2).style("fill", c).style("fill-opacity", 0.45);
      const tx = it.append("text").attr("x", 17).text(t).style("font-size", "11px");
      lx += 17 + tx.node().getComputedTextLength() + 16;
    });
  });
}

/* ---------------- 5. eau : gain de rendement du goutte-à-goutte (Yang et al., 2023) ---------------- */
const EAU = [
  { lib: "Submersion", v: 28.92 },
  { lib: "Irrigation par planches", v: 14.55 },
  { lib: "Irrigation à la raie", v: 8.03 },
  { lib: "Micro-aspersion", v: 5.17 },
  { lib: "Aspersion", v: 2.32 },
];
function schemaEau() {
  draw("schema-eau", (holder, W) => {
    const lw = Math.min(170, W * 0.38), m = { top: 40, right: 56, bottom: 30, left: lw }, bh = 26, H = m.top + EAU.length * (bh + 10) + m.bottom;
    const w = W - m.left - m.right;
    const svg = svgIn(holder, W, H, "Gain de rendement du goutte-à-goutte par rapport à cinq autres méthodes d'irrigation");
    svg.append("text").attr("x", 0).attr("y", 16).attr("class", "label-ink").text("Gain de rendement du goutte-à-goutte par rapport à…");
    svg.append("text").attr("x", 0).attr("y", 32).attr("class", "label-2").style("font-size", "11px").text("méta-analyse mondiale, apport d'eau de 100 à 120 %");
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    const x = d3.scaleLinear().domain([0, 30]).range([0, w]);
    const y = (i) => i * (bh + 10);
    const rows = g.selectAll("g").data(EAU).join("g").attr("transform", (d, i) => `translate(0,${y(i)})`);
    rows.append("text").attr("x", -10).attr("y", bh / 2).attr("dy", "0.35em").attr("text-anchor", "end").attr("class", "label-2").text((d) => d.lib);
    rows.append("rect").attr("height", bh).attr("width", (d) => x(d.v)).attr("rx", 3).style("fill", "var(--s1)");
    rows.append("text").attr("x", (d) => x(d.v) + 6).attr("y", bh / 2).attr("dy", "0.35em").attr("class", "label-ink").text((d) => `+${fmt1(d.v)} %`);
    rows.append("rect").attr("x", -lw).attr("width", W).attr("height", bh).style("fill", "transparent")
      .on("pointermove", (ev, d) => showTip(ev, `Goutte-à-goutte vs ${d.lib.toLowerCase()}`, [{ label: "Gain de rendement", value: `+${fmt1(d.v)} %` }], "Yang et al. (2023), Water 15(9)"))
      .on("pointerleave", hideTip);
  });
}

/* ---------------- 6. sélection : générations par an ---------------- */
function schemaSelection() {
  draw("schema-selection", (holder, W) => {
    const H = 200, m = { top: 34, right: 20, bottom: 34, left: 16 }, w = W - m.left - m.right;
    const svg = svgIn(holder, W, H, "Schéma : temps nécessaire pour six générations de blé, en serre classique et en speed breeding");
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    const x = d3.scaleLinear().domain([0, 3.6]).range([0, w]);
    g.append("text").attr("x", 0).attr("y", -14).attr("class", "label-ink").text("Temps pour enchaîner 6 générations de blé");
    const rows = [
      { y: 30, lib: "Serre classique : 2 à 3 générations par an", parAn: 2.5, c: "var(--neutral)", fin: "2 à 3 ans", finX: 3 },
      { y: 96, lib: "Speed breeding : jusqu'à 6 générations par an", parAn: 6, c: "var(--s3)", fin: "1 an" },
    ];
    // fourchette serre classique : 6 générations entre 2 et 3 ans
    g.append("rect").attr("x", x(2)).attr("width", x(3) - x(2)).attr("y", 26).attr("height", 20).attr("rx", 4).style("fill", "var(--neutral)").style("fill-opacity", 0.2);
    for (const r of rows) {
      g.append("text").attr("x", 0).attr("y", r.y - 12).attr("class", "label-2").text(r.lib);
      const pts = d3.range(1, 7).map((k) => k / r.parAn);
      g.append("line").attr("x1", 0).attr("x2", x(pts[5])).attr("y1", r.y + 6).attr("y2", r.y + 6).style("stroke", r.c).style("stroke-width", 3);
      g.selectAll(null).data(pts).join("circle").attr("cx", x).attr("cy", r.y + 6).attr("r", 7).style("fill", "var(--surface)").style("stroke", r.c).style("stroke-width", 2.5);
      g.selectAll(null).data(pts).join("text").attr("x", x).attr("y", r.y + 6).attr("dy", "0.35em").attr("text-anchor", "middle")
        .style("font-size", "9px").attr("class", "label-ink").text((d, i) => i + 1);
      g.append("text").attr("x", x(r.finX ?? pts[5]) + 12).attr("y", r.y + 6).attr("dy", "0.35em").attr("class", "label-ink").text(r.fin);
    }
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${H - m.top - m.bottom})`)
      .call(d3.axisBottom(x).tickValues([0, 1, 2, 3]).tickFormat((v) => (v === 0 ? "0" : `${v} an${v > 1 ? "s" : ""}`))).call((s) => s.select(".domain").attr("stroke", "var(--axis)"));
  });
}

export function technos() {
  carte();
  schemaAuto();
  schemaSante();
  schemaPrecision();
  schemaEau();
  schemaSelection();
}
