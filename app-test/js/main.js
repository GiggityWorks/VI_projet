/* Point d'entrée de la v2 : charge les données et dessine chaque visualisation (une erreur n'empêche pas les autres). */
/* global d3 */
import { loadJSON, el, fmtInt, fmt1, fmtPct } from "./lib.js";
import { ciseaux, sol, taa, pyramide, attractivite, argumentaire } from "./acte1.js";
import { climat, cultures, miroir, assiette } from "./acte2.js";
import { rendements, comparaison, normes } from "./acte3.js";
import { technos } from "./technos.js";
import { simulateur } from "./acte4.js";

/* ---------- styles graphiques à tester (voir css/themes/) ---------- */
const STYLES = [
  ["actuel", "Actuel", "La version précédente : cartes, tuiles, accent bleu. Clair ou sombre."],
  ["journal", "Journal", "Mise en page de quotidien : titres à empattements, filets fins, aucune carte."],
  ["rapport", "Rapport", "Sobre et institutionnel : chapitres numérotés, sommaire latéral, rouge discret."],
  ["affiche", "Affiche suisse", "Style typographique international : très grands caractères, aplats rouge et noir."],
  ["champs", "Champs", "Couleurs du paysage agricole : vert des prés, jaune colza, parcelles vues d'avion."],
];
const STYLE = document.documentElement.dataset.style ?? "actuel";
const goStyle = (id) => {
  // garde la section affichée pour y revenir après le rechargement
  const vis = [...document.querySelectorAll("header.hero, section.chapter, [id^=card-]")]
    .filter((n) => n.getBoundingClientRect().top <= 120).pop();
  try { localStorage.setItem("style", id); sessionStorage.setItem("style-anchor", vis?.id ?? ""); } catch { /* ignoré */ }
  const u = new URL(location.href); u.searchParams.set("style", id); u.hash = "";
  location.href = u.toString();
};
function styleSwitcher() {
  const i = STYLES.findIndex((x) => x[0] === STYLE);
  const sel = el("select", { id: "style-select", "aria-label": "Style graphique" }, STYLES.map(([id, nom]) => el("option", { value: id, text: nom })));
  sel.value = STYLE;
  sel.addEventListener("change", () => goStyle(sel.value));
  const step = (d) => goStyle(STYLES[(i + d + STYLES.length) % STYLES.length][0]);
  const box = el("aside", { class: "style-switcher", "aria-label": "Changer de style graphique" }, [
    el("div", { class: "ss-row" }, [
      el("button", { type: "button", class: "ss-btn", "aria-label": "Style précédent", text: "‹", onclick: () => step(-1) }),
      el("label", {}, [el("span", { text: "Style" }), sel]),
      el("button", { type: "button", class: "ss-btn", "aria-label": "Style suivant", text: "›", onclick: () => step(1) }),
    ]),
    el("p", { class: "ss-desc", text: `${STYLES[i][2]} Touches [ et ] pour changer.` }),
  ]);
  // repliable (il cache du contenu sur téléphone) ; l'état est gardé pendant la session
  const tog = el("button", { type: "button", class: "ss-btn ss-toggle", "aria-label": "Replier ou ouvrir le choix du style" });
  const setClosed = (c) => {
    box.classList.toggle("closed", c);
    tog.textContent = c ? `Style : ${STYLES[i][1]}` : "×";
    try { sessionStorage.setItem("style-closed", c ? "1" : ""); } catch { /* ignoré */ }
  };
  tog.addEventListener("click", () => setClosed(!box.classList.contains("closed")));
  box.querySelector(".ss-row").append(tog);
  let closed = false;
  try { closed = sessionStorage.getItem("style-closed") === "1"; } catch { /* ignoré */ }
  setClosed(closed);
  document.body.append(box);
  addEventListener("keydown", (e) => {
    if (e.target.closest("input, select, textarea") || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "]") step(1);
    if (e.key === "[") step(-1);
  });
}
styleSwitcher();

/* ---------- style « Champs » : bande de parcelles vues d'avion sous l'accroche ---------- */
if (STYLE === "champs") {
  const COUL = ["#3d7a32", "#4f8f3a", "#6aa84f", "#86b25a", "#d9b56b", "#e3c77e", "#f2cf2a", "#8b6a43", "#a07c4f", "#5f8f3e"];
  let seed = 42;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const bande = el("div", { class: "parcelles", "aria-hidden": "true" });
  for (let r = 0; r < 3; r++) {
    const rang = el("div", { class: "rang" });
    for (let k = 0; k < 22; k++) {
      const c = COUL[Math.floor(rnd() * COUL.length)];
      rang.append(el("span", { class: rnd() < 0.35 ? "sillons" : "", style: `--g:${(1 + rnd() * 5).toFixed(2)};background-color:${c}` }));
    }
    bande.append(rang);
  }
  document.querySelector("header.hero").append(bande);
}

/* ---------- thème (clair / sombre / auto), seulement pour le style « Actuel » ---------- */
const THEMES = ["auto", "light", "dark"];
const LABELS = { auto: "Thème : auto", light: "Thème : clair", dark: "Thème : sombre" };
let theme = "auto";
try { theme = localStorage.getItem("theme") ?? "auto"; } catch { /* stockage indisponible */ }
if (STYLE !== "actuel") { theme = "light"; document.getElementById("theme-toggle").hidden = true; }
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
    ["Production agricole", `+${fmtPct((100 * (vol[yV] - vol[1985])) / vol[1985])}`, "en volume depuis 1985 : elle stagne"],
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

const NOMS = ["structure_suisse", "taa", "sol", "reprise", "revenus", "simulateur", "pyramide", "apprentissage", "climat", "rendements", "assiette", "comparaison"];
const D = {};
(await Promise.all(NOMS.map(loadJSON))).forEach((d, i) => { D[NOMS[i]] = d; });

await safe("kpis", () => kpis(D.structure_suisse, D.taa, D.climat));
// acte I · constater
await safe("ciseaux", () => ciseaux(D.structure_suisse));
await safe("sol", () => sol(D.sol));
await safe("taa", () => taa(D.taa));
await safe("pyramide", () => pyramide(D.pyramide));
await safe("attractivite", () => attractivite(D.structure_suisse, D.revenus, D.reprise, D.apprentissage));
await safe("argumentaire", () => argumentaire(D.structure_suisse, D.sol, D.pyramide));
// acte II · alerter
await safe("climat", () => climat(D.climat));
await safe("cultures", () => cultures(D.climat));
await safe("miroir", () => miroir(D.comparaison));
await safe("assiette", () => assiette(D.assiette));
// acte III · agir
await safe("rendements", () => rendements(D.rendements));
await safe("comparaison", () => comparaison(D.comparaison));
await safe("technos", () => technos());
let ecart = 0;
await safe("normes", () => { ecart = normes(D.rendements); });
// acte IV · décider
await safe("sim", () => simulateur(D.simulateur, D.structure_suisse, D.assiette, D.sol, ecart));

/* ---------- après un changement de style : revenir à la section qui était affichée ---------- */
try {
  const anchor = sessionStorage.getItem("style-anchor");
  sessionStorage.removeItem("style-anchor");
  if (anchor) {
    // les polices et les graphiques changent encore la hauteur de la page juste après le chargement : on recale deux fois
    const go = () => document.getElementById(anchor)?.scrollIntoView({ block: "start", behavior: "instant" });
    await document.fonts?.ready;
    go(); setTimeout(go, 400); setTimeout(go, 1200);
  }
} catch { /* ignoré */ }
