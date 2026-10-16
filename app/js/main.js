/* Point d'entrée : charge les données et dessine chaque visualisation (une erreur n'empêche pas les autres). */
import { loadJSON, el, fmtInt, fmt1, fmtPct } from "./lib.js";
import { carte, ciseaux } from "./constat.js";
import { tailles, prix, ecart, revenus, subventions, reprise, ages } from "./pourquoi.js";
import { sankey, taa, population, sol } from "./dependance.js";
import { simulateur, climat } from "./demain.js";

/* ---------- thème (clair / sombre / auto) ---------- */
const THEMES = ["auto", "light", "dark"];
const LABELS = { auto: "Thème : auto", light: "Thème : clair", dark: "Thème : sombre" };
let theme = "auto";
try { theme = localStorage.getItem("theme") ?? "auto"; } catch { /* stockage indisponible */ }
const applyTheme = () => {
  if (theme === "auto") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
  document.getElementById("theme-toggle").textContent = LABELS[theme];
};
applyTheme();
document.getElementById("theme-toggle").addEventListener("click", () => {
  theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
  try { localStorage.setItem("theme", theme); } catch { /* ignoré */ }
  location.reload(); // certaines échelles (cartes, rampes) sont calculées en JS selon le thème
});

/* ---------- navigation active ---------- */
const links = [...document.querySelectorAll(".topnav a")];
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${e.target.id}`));
  }
}, { rootMargin: "-40% 0px -55% 0px" });
document.querySelectorAll("section.chapter").forEach((s) => io.observe(s));

/* ---------- chiffres clés ---------- */
function kpis(s, t) {
  const box = document.getElementById("kpis");
  const i0 = 0, i1 = s.annees.length - 1, y0 = s.annees[i0], y1 = s.annees[i1];
  const pop = s.population;
  const taaTot = t.produits.find((p) => p.libelle === "Total (brut)").valeurs;
  const taaY = Math.max(...Object.keys(taaTot).map(Number));
  const items = [
    ["Fermes", fmtInt(s.fermes[i1]), `${fmtPct((100 * (s.fermes[i1] - s.fermes[i0])) / s.fermes[i0])} depuis ${y0} (${fmtInt(s.fermes[i0])})`],
    ["Surface agricole utile", `${fmt1(s.sau[i1] / 1e6)} M ha`, `${fmtPct((100 * (s.sau[i1] - s.sau[i0])) / s.sau[i0], 1)} depuis ${y0}`],
    ["Taille moyenne d'une ferme", `${fmt1(s.ha_par_ferme[i1])} ha`, `${fmt1(s.ha_par_ferme[i0])} ha en ${y0}`],
    ["Population", `${fmt1(pop[y1] / 1e6)} M`, `+${fmtPct((100 * (pop[y1] - pop[y0])) / pop[y0])} depuis ${y0}`],
    ["Auto-approvisionnement (brut)", fmtPct(taaTot[taaY]), `en ${taaY}, ${fmtPct(taaTot[2011])} en 2011`],
  ];
  for (const [label, value, delta] of items) {
    box.append(el("div", { class: "kpi" }, [el("div", { class: "label", text: label }), el("div", { class: "value", text: value }),
      el("div", { class: "delta", text: delta })]));
  }
}

async function safe(name, fn) {
  try { await fn(); } catch (e) {
    console.error(`[${name}]`, e);
    const card = document.getElementById(`card-${name}`);
    card?.append(el("p", { class: "source", text: `Erreur lors du dessin de cette visualisation : ${e.message}` }));
  }
}

const [structure, communes, taillesD, prixD, revenusD, subvD, repriseD, agesD, bilans, taaD, solD, simD] = await Promise.all(
  ["structure_suisse", "communes", "tailles", "prix", "revenus", "subventions", "reprise", "ages", "bilans", "taa", "sol", "simulateur"].map(loadJSON),
);
const noms = Object.fromEntries(Object.entries(communes.communes).map(([id, c]) => [id, c.n]));

await safe("kpis", () => kpis(structure, taaD));
await safe("carte", () => carte(communes));
await safe("tailles", () => tailles(taillesD));
await safe("ciseaux", () => ciseaux(structure));
await safe("prix", () => prix(prixD));
await safe("ecart", () => ecart(prixD));
await safe("revenus", () => revenus(revenusD));
await safe("subventions", () => subventions(subvD));
await safe("reprise", () => reprise(repriseD));
await safe("ages", () => ages(agesD));
await safe("sankey", () => sankey(bilans));
await safe("taa", () => taa(taaD));
await safe("population", () => population(structure));
await safe("sol", () => sol(solD, noms));
await safe("sim", () => simulateur(simD, structure));
await safe("climat", () => climat(simD));
