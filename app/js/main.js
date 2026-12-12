/* Point d'entrée (style « Affiche suisse ») : charge les données et dessine chaque visualisation (une erreur n'empêche pas les autres). */
/* global d3 */
import { loadJSON, el, fmtInt, fmt1, fmtPct } from "./lib.js";
import { ciseaux, sol, taa, pyramide, attractivite } from "./acte1.js";
import { climat, cultures, miroir, assiette } from "./acte2.js";
import { technos } from "./technos.js";
import { simulateur } from "./acte4.js";

/* ---------- navigation active + barre de progression ---------- */
const links = [...document.querySelectorAll(".topnav a:not(.brand)")];
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${e.target.id}`));
  }
}, { rootMargin: "-40% 0px -55% 0px" });
document.querySelectorAll("section.chapter").forEach((s) => io.observe(s));
const bar = document.getElementById("progress");
const onScroll = () => {
  const h = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = `${h > 0 ? (100 * scrollY) / h : 0}%`;
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- chiffres clés de l'accroche : les trois menaces de la thèse + le constat ---------- */
function kpis(s, t, c) {
  const box = document.getElementById("kpis");
  const pop = s.population, vol = s.production_volume;
  const yP = Math.max(...Object.keys(pop).map(Number)), yV = Math.max(...Object.keys(vol).map(Number));
  const brut = t.produits.find((x) => x.libelle === "Total (brut)").valeurs;
  const net = t.produits.find((x) => x.libelle === "Total (net)").valeurs;
  const yT = Math.max(...Object.keys(brut).filter((k) => brut[k] != null).map(Number));
  const an = c.anomalie_suisse, recent = d3.mean(Object.keys(an).map(Number).filter((y) => y >= 2015), (y) => an[y]);
  const i75 = s.annees.indexOf(1975), iL = s.annees.length - 1;
  const items = [
    ["Population", `${fmt1(pop[yP] / 1e6)} M`, `+${fmtPct((100 * (pop[yP] - pop[1985])) / pop[1985])} depuis 1985`],
    ["Production agricole", `+${fmtPct((100 * (vol[yV] - vol[1985])) / vol[1985])}`, "en volume, sur la même période : elle stagne"],
    ["Auto-approvisionnement", fmtPct(brut[yT], 1), `brut, en ${yT} ; ${fmtPct(net[yT], 1)} net, sans les aliments importés pour le bétail`],
    ["Emplois agricoles", `${fmtPct((100 * (s.emplois[iL] - s.emplois[i75])) / s.emplois[i75])}`.replace(/^-/, "−"), `depuis 1975 : le déclin des vocations agricoles`],
    ["Réchauffement en Suisse", `+${fmt1(recent)} °C`, "2015–2025 par rapport à 1871–1900"],
  ];
  for (const [label, value, delta] of items) {
    box.append(el("div", { class: "kpi" }, [el("div", { class: "label", text: label }), el("div", { class: "value", text: value }),
      el("div", { class: "delta", text: delta })]));
  }
}

async function safe(name, fn) {
  try { await fn(); } catch (e) {
    console.error(`[${name}]`, e);
    document.getElementById(`card-${name}`)?.append(el("p", { class: "source", text: `Erreur lors du dessin de cette visualisation : ${e.message}` }));
  }
}

const NOMS = ["structure_suisse", "taa", "sol", "reprise", "revenus", "simulateur", "pyramide", "apprentissage", "climat", "rendements", "assiette"];
const D = {};
(await Promise.all(NOMS.map(loadJSON))).forEach((d, i) => { D[NOMS[i]] = d; });

await safe("kpis", () => kpis(D.structure_suisse, D.taa, D.climat));
// acte I · constater
await safe("ciseaux", () => ciseaux(D.structure_suisse));
await safe("sol", () => sol(D.sol));
await safe("taa", () => taa(D.taa));
await safe("pyramide", () => pyramide(D.pyramide));
await safe("attractivite", () => attractivite(D.structure_suisse, D.revenus, D.reprise, D.apprentissage));
// acte II · alerter
await safe("climat", () => climat(D.climat));
await safe("cultures", () => cultures(D.climat));
await safe("miroir", () => miroir(D.rendements));
await safe("assiette", () => assiette(D.assiette));
// acte III · agir
await safe("techno", () => technos());
// acte IV · décider
await safe("sim", () => simulateur(D.simulateur, D.structure_suisse, D.assiette));
