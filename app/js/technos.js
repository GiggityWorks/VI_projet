/* Acte III · Technologies agricoles : état de l'art.
   Une carte d'ensemble (menaces → technologies → effets, avec le chiffre clé de chaque technologie).
   Les fiches (texte seul) et leurs sources sont dans index.html. */
/* global d3 */
import { responsive } from "./lib.js";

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

export function technos() {
  carte();
}
