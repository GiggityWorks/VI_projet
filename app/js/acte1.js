/* Acte I · Constater (démographie et topologie) : surface, production et population, pression foncière, dépendance, crise de la relève. */
/* global d3 */
import {
  el, fmtInt, fmt1, fmtPct, fmtSigned, showTip, hideTip, legend, dataTable, lineChart, responsive, sankeyChart,
} from "./lib.js";

const pct = (a, b) => (100 * (b - a)) / a;

/* ---------------- 1. surface, production et population sur un seul graphique ---------------- */
export function ciseaux(s) {
  const yrs = s.annees, B = 1985;
  const vol = s.production_volume, pop = s.population;
  const idxArr = (arr) => yrs.map((y, i) => ({ x: y, y: y < B || arr[i] == null ? null : (100 * arr[i]) / arr[yrs.indexOf(B)] }));
  const idxObj = (o) => Object.keys(o).map(Number).filter((y) => y >= B).map((y) => ({ x: y, y: (100 * o[y]) / o[B] }));
  const yL = yrs.at(-1);
  // les séries restent des indices (1985 = 100), mais on affiche l'écart depuis 1985 : 140 → « +40 % »
  const ecart = (d) => (v) => (Math.abs(v - 100) < 0.05 ? "0 %" : `${fmtSigned(v - 100, d)} %`);
  lineChart(document.getElementById("ciseaux"), [
    { id: "sau", label: "Surface agricole", color: "var(--s3)", points: idxArr(s.sau) },
    { id: "prod", label: "Production", color: "var(--s1)", points: idxObj(vol) },
    { id: "pop", label: "Population", color: "var(--s2)", width: 3, points: idxObj(pop) },
  ], {
    height: 380, yDomain: [80, 150], yFormat: ecart(0), valueFormat: ecart(1), endValue: true, endLabels: true,
    ref: { y: 100 }, xDomain: [B, yL], title: String, yTicks: 4,
    ariaLabel: "Évolution depuis 1985 de la surface agricole, de la production et de la population, en pour cent",
  });
  document.getElementById("ciseaux-takeaway").textContent =
    `En quarante ans, la population a augmenté de ${fmt1(pct(pop[B], pop[yL]))} % et la production de ${fmt1(pct(vol[B], vol[yL]))} % seulement. ` +
    "L'écart se comble par les importations.";
  dataTable(document.getElementById("card-ciseaux"), ["Année", "Surface (ha)", "Production (Mio CHF 2010)", "Population"],
    yrs.filter((y) => y >= B).map((y) => { const i = yrs.indexOf(y); return [y, fmtInt(s.sau[i]), vol[y] ? fmtInt(vol[y]) : "–", pop[y] ? fmtInt(pop[y]) : "–"]; }));
}

/* ---------------- 2. le sol ---------------- */
const SOL = {
  "Surfaces d'habitat et d'infrastructure": ["Habitat et infrastructures", "var(--s2)"],
  "Surfaces agricoles": ["Agriculture", "var(--s3)"],
  "Surfaces boisées": ["Forêt", "var(--neutral)"],
  "Surfaces improductives": ["Improductif", "var(--neutral-2)"],
};
export function sol(s) {
  const SOL_LAB = {
    "Surfaces d'habitat et d'infrastructure": ["Habitat, infrastructures", "var(--s2)"],
    "Surfaces agricoles": ["Agriculture", "var(--s3)"],
    "Surfaces boisées": ["Forêt", "var(--neutral)"],
    "Surfaces improductives": ["Improductif", "var(--neutral-2)"],
  };
  const nodes = [" 1985", " 2018"].flatMap((suf) => Object.values(SOL_LAB).map(([n, c]) => ({ name: n + suf, label: n, color: c })));
  const links = s.transitions.map((t) => ({ source: SOL_LAB[t.de][0] + " 1985", target: SOL_LAB[t.vers][0] + " 2018", value: t.ha, color: SOL_LAB[t.de][1] }));
  sankeyChart(document.getElementById("sol-sankey"), nodes, links, { height: 360, unit: "hectares", format: (v) => `${fmtInt(v)} ha`,
    marginLeft: 215, marginRight: 225, columns: ["1985", "2018"], ariaLabel: "Transitions d'utilisation du sol entre 1985 et 2018" });
  const ag = (vers) => s.transitions.find((t) => t.de === "Surfaces agricoles" && t.vers === vers)?.ha ?? 0;
  const ag85 = d3.sum(s.transitions.filter((t) => t.de === "Surfaces agricoles"), (t) => t.ha);
  const ag18 = d3.sum(s.transitions.filter((t) => t.vers === "Surfaces agricoles"), (t) => t.ha);
  const ANS = 33; // 1979/85 → 2013/18 : environ 33 ans entre les milieux des deux relevés
  const parJour = (ag85 - ag18) / ANS / 365;
  const stats = document.getElementById("sol-stats");
  for (const [big, lbl] of [[`${fmt1(parJour)} ha`, "de surfaces agricoles perdues chaque jour, en moyenne"],
    [fmtInt(ag("Surfaces d'habitat et d'infrastructure")) + " ha", "de terres agricoles devenues habitat ou infrastructures"]]) {
    stats.append(el("div", {}, [el("div", { class: "big", text: big }), el("div", { class: "lbl", text: lbl })]));
  }
  const forHab = s.transitions.find((t) => t.de === "Surfaces boisées" && t.vers === "Surfaces d'habitat et d'infrastructure")?.ha ?? 0;
  // le bilan sur sa propre ligne, pour le mettre en avant
  document.getElementById("sol-takeaway").replaceChildren(
    document.createTextNode(`Il faut de la place pour loger une population qui grandit : l'habitat et les infrastructures ont pris ${fmtInt(ag("Surfaces d'habitat et d'infrastructure"))} ha aux terres agricoles et ${fmtInt(forHab)} ha aux forêts.`),
    el("br"),
    el("strong", { text: `Bilan : ${fmtPct(pct(ag85, ag18), 1)} de surfaces agricoles en une génération, et la croissance démographique continue.` }),
  );
  dataTable(document.getElementById("card-sol"), ["De (1985)", "Vers (2018)", "Hectares"],
    s.transitions.map((t) => [SOL[t.de][0], SOL[t.vers][0], fmtInt(t.ha)]));
}

/* ---------------- 3. auto-approvisionnement ---------------- */
const VEGETAL = new Set(["Céréales panifiables", "Pommes de terre", "Sucre", "Huiles et graisses végétales", "Fruits à pépins et à noyau", "Légumes"]);
export function taa(t) {
  const node = document.getElementById("taa");
  const prods = t.produits.filter((p) => !p.agrege);
  const years = Object.keys(prods[0].valeurs).map(Number);
  const state = { year: years.at(-1) };
  const sel = el("select", { "aria-label": "Année" }, years.slice().reverse().map((y) => el("option", { value: y, text: y })));
  sel.addEventListener("change", () => { state.year = +sel.value; rerender(); drawKpis(); drawEvol(); });
  const pick0 = (lib) => t.produits.find((x) => x.libelle === lib);
  // produit montré à droite : choisi dans la liste ou en cliquant sur une barre
  state.prod = "Total (net)";
  const PRODS = [pick0("Total (net)"), ...prods];
  const selP = el("select", { "aria-label": "Produit" }, PRODS.map((p) => el("option", { value: p.libelle, text: p.libelle })));
  selP.addEventListener("change", () => { state.prod = selP.value; rerender(); drawEvol(); });
  document.getElementById("taa-evol-controls").append(el("label", {}, [document.createTextNode("Produit"), selP]));
  document.getElementById("taa-controls").append(el("label", {}, [document.createTextNode("Année"), sel]));
  const holder = el("div");
  node.append(holder);
  legend(node, [{ label: "Produits végétaux", color: "var(--s3)" }, { label: "Produits animaux", color: "var(--s1)" }]);
  const pick = (lib) => t.produits.find((x) => x.libelle === lib);

  const drawKpis = () => {
    const box = document.getElementById("taa-kpis");
    box.replaceChildren();
    for (const [lib, label] of [["Total (net)", "Global"], ["Aliments végétaux", "Produits végétaux"], ["Aliments animaux (net)", "Produits animaux"]]) {
      const p = pick(lib), v = p.valeurs[state.year], v0 = p.valeurs[years[0]];
      box.append(el("div", { class: "kpi" }, [el("div", { class: "label", text: label }), el("div", { class: "value", text: fmtPct(v) }),
        el("div", { class: "delta", text: `${fmtSigned(v - v0)} pts depuis ${years[0]}` })]));
    }
  };
  drawKpis();

  const rerender = responsive(holder, (W) => {
    holder.replaceChildren();
    const rows = prods.map((p) => ({ lib: p.libelle, v: p.valeurs[state.year], v0: p.valeurs[years[0]] })).filter((r) => r.v != null).sort((a, b) => b.v - a.v);
    const narrow = W < 420;
    const m = { top: 20, right: 40, bottom: 24, left: narrow ? 8 : 180 }, rowH = narrow ? 36 : 24;
    const H = m.top + m.bottom + rowH * rows.length, w = W - m.left - m.right;
    const x = d3.scaleLinear().domain([0, Math.max(120, d3.max(rows, (r) => r.v))]).range([0, w]);
    const y = d3.scaleBand().domain(rows.map((r) => r.lib)).range([0, rowH * rows.length]).padding(narrow ? 0.05 : 0.28);
    const svg = d3.select(holder).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", "Taux d'auto-approvisionnement par produit");
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    const axe = g.append("g").attr("class", "axis").attr("transform", `translate(0,${rowH * rows.length})`)
      .call(d3.axisBottom(x).ticks(4).tickFormat((v) => `${v} %`).tickSize(-rowH * rows.length))
      .call((sl) => sl.select(".domain").remove()).call((sl) => sl.selectAll(".tick line").attr("class", "grid"));
    const ligne100 = g.append("line").attr("x1", x(100)).attr("x2", x(100)).attr("y1", -8).attr("y2", rowH * rows.length).style("stroke", "var(--ink-2)").style("stroke-width", 1.5);
    g.append("text").attr("x", x(100)).attr("y", -10).attr("text-anchor", "middle").attr("class", "label-2").text("100 % = autosuffisance");
    const bw = Math.min(16, y.bandwidth() * (narrow ? 0.45 : 1));
    const by = (r) => y(r.lib) + (narrow ? y.bandwidth() - bw - 4 : (y.bandwidth() - bw) / 2);
    const hasProd = rows.some((r) => r.lib === state.prod);
    const barOp = (r) => (!hasProd || r.lib === state.prod ? 1 : 0.3);
    g.selectAll("rect.bar").data(rows).join("rect").attr("class", "bar").attr("x", 0).attr("y", by).attr("height", bw)
      .attr("width", (r) => x(r.v)).attr("rx", 3).style("fill", (r) => (VEGETAL.has(r.lib) ? "var(--s3)" : "var(--s1)"))
      .style("cursor", "pointer")
      .style("opacity", barOp)
      .on("click", (ev, r) => { state.prod = r.lib; selP.value = r.lib; rerender(); drawEvol(); })
      .on("pointerenter", function (ev, r) { if (hasProd && r.lib !== state.prod) d3.select(this).style("opacity", 0.72); })
      .on("pointermove", (ev, r) => showTip(ev, `${r.lib}, ${state.year}`, [{ label: "Auto-approvisionnement", value: fmtPct(r.v, 1) },
        { label: `Évolution depuis ${years[0]}`, value: `${fmtSigned(r.v - r.v0, 1)} pts` }]))
      .on("pointerleave", function (ev, r) { hideTip(); d3.select(this).style("opacity", barOp(r)); });
    g.selectAll("text.lib").data(rows).join("text").attr("class", "label-ink lib")
      .style("font-weight", (r) => (r.lib === state.prod ? 800 : 500))
      .style("opacity", (r) => (!hasProd || r.lib === state.prod ? 1 : 0.75))
      .style("font-size", "12px")
      .attr("x", narrow ? 0 : -8).attr("y", (r) => (narrow ? by(r) - 5 : y(r.lib) + y.bandwidth() / 2))
      .attr("dy", narrow ? 0 : "0.35em").attr("text-anchor", narrow ? "start" : "end").text((r) => r.lib);
    // repères des pourcentages (grille et ligne des 100 %) dessinés par-dessus les barres
    axe.raise().style("pointer-events", "none");
    ligne100.raise().style("pointer-events", "none");
  });
  dataTable(document.getElementById("card-taa"), ["Produit", ...years.map(String)], t.produits.map((p) => [p.libelle, ...years.map((yy) => fmt1(p.valeurs[yy]))]));

  const pts = (p) => Object.entries(p.valeurs).map(([yy, v]) => ({ x: +yy, y: v }));
  const evol = document.getElementById("taa-evol");
  const drawEvol = () => {
    const p = pick(state.prod);
    const coul = VEGETAL.has(p.libelle) ? "var(--s3)" : p.libelle.startsWith("Total") ? "var(--ink)" : "var(--s1)";
    const ser = [{ id: "p", label: p.libelle, color: coul, width: 2.5, points: pts(p) }];
    // repère gris : le taux global (net), dessiné sous la courbe du produit
    if (p.libelle !== "Total (net)") ser.unshift({ id: "tot", label: "Global (net)", context: true, color: "var(--neutral)", width: 1.5, points: pts(pick("Total (net)")) });
    const vmax = d3.max(Object.values(p.valeurs).filter((v) => v != null));
    lineChart(evol, ser, { height: 300, yDomain: [0, Math.max(110, vmax * 1.05)], yFormat: (v) => `${v} %`, valueFormat: (v) => fmtPct(v, 1),
      endLabels: false, legend: false, highlightX: state.year, ref: { y: 100, label: "100 % = autosuffisance" }, ariaLabel: `Taux d'auto-approvisionnement : ${p.libelle}` });
    if (p.libelle !== "Total (net)") legend(evol, [{ label: p.libelle, color: coul, type: "line" }, { label: "Global (net)", color: "var(--neutral)", type: "line" }]);
  };
  drawEvol();
}

/* ---------------- 4a. âge des chef·fes d'exploitation : tranches de 10 ans, 2000 et 2025 côte à côte, OFS ---------------- */
const TRANCHES = [
  ["< 25", ["< 25"]],
  ["25–34", ["25–29", "30–34"]],
  ["35–44", ["35–39", "40–44"]],
  ["45–54", ["45–49", "50–54"]],
  ["55–64", ["55–59", "60–64"]],
  ["65 +", ["65 +"]],
];
export function pyramide(p) {
  const node = document.getElementById("pyramide");
  const holder = el("div");
  node.append(holder);
  const [A0, A1] = Object.keys(p.parts).sort(); // ex. 2000, 2025
  const regroupe = (P) => TRANCHES.map(([, cl]) => d3.sum(cl, (c) => P[p.classes.indexOf(c)]));
  const P0 = regroupe(p.parts[A0]), P1 = regroupe(p.parts[A1]), C = TRANCHES.map(([t]) => t);
  legend(node, [{ label: A0, color: "var(--neutral)" }, { label: A1, color: "var(--s1)" }]);
  responsive(holder, (W) => {
    holder.replaceChildren();
    const H = 260, m = { top: 18, right: 8, bottom: 30, left: 40 };
    const w = W - m.left - m.right, h = H - m.top - m.bottom;
    const x = d3.scaleBand().domain(C).range([0, w]).padding(0.2);
    const xi = d3.scaleBand().domain([A0, A1]).range([0, x.bandwidth()]).padding(0.08);
    const y = d3.scaleLinear().domain([0, d3.max([...P0, ...P1])]).nice().range([h, 0]);
    const svg = d3.select(holder).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img")
      .attr("aria-label", `Part des chef·fes d'exploitation par tranche d'âge de 10 ans, ${A0} et ${A1}`);
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    g.append("g").attr("class", "axis").call(d3.axisLeft(y).ticks(4).tickFormat((v) => `${v} %`).tickSize(-w))
      .call((sl) => sl.select(".domain").remove()).call((sl) => sl.selectAll(".tick line").attr("class", "grid"));
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${h})`).call(d3.axisBottom(x).tickSize(0).tickPadding(8))
      .call((sl) => sl.select(".domain").remove()).call((sl) => sl.selectAll("text").attr("class", "label-ink").style("font-size", "12px"));
    C.forEach((c, i) => {
      for (const [an, v, col] of [[A0, P0[i], "var(--neutral)"], [A1, P1[i], "var(--s1)"]]) {
        g.append("rect").attr("x", x(c) + xi(an)).attr("y", y(v)).attr("width", xi.bandwidth()).attr("height", h - y(v)).style("fill", col);
      }
      g.append("rect").attr("x", x(c) - (x.step() * x.paddingInner()) / 2).attr("y", 0).attr("width", x.step()).attr("height", h).style("fill", "transparent")
        .on("pointermove", (ev) => showTip(ev, `${c} ans`, [{ label: A1, value: fmtPct(P1[i], 1), color: "var(--s1)" }, { label: A0, value: fmtPct(P0[i], 1), color: "var(--neutral)" }]))
        .on("pointerleave", hideTip);
    });
  });
  // un seul chiffre sous le graphique (calculé sur les tranches 5 ans brutes : 50 ans et plus)
  const idx50 = ["50–54", "55–59", "60–64", "65 +"].map((c) => p.classes.indexOf(c));
  const plus50 = (P) => d3.sum(idx50, (i) => P[i]);
  document.getElementById("pyramide-stat").append(el("div", {}, [el("div", { class: "big", text: fmtPct(plus50(p.parts[A1])) }),
    el("div", { class: "lbl" }, ["des chef·fes d'exploitation ont ", el("strong", { text: "50 ans ou plus" }), " en ",
      el("strong", { text: String(A1) }), ` (${fmtPct(plus50(p.parts[A0]))} en ${A0})`])]));
  dataTable(document.getElementById("card-pyramide"), ["Âge", `${A0} (%)`, `${A1} (%)`], C.map((c, i) => [c, fmt1(P0[i]), fmt1(P1[i])]));
}

/* ---------------- 4b. un métier toujours pas attractif : emplois, revenu + entrées en apprentissage par métier ---------------- */
export function attractivite(s, rev, ap) {
  const i75 = s.annees.indexOf(1975), iL = s.annees.length - 1;
  const e75 = s.emplois[i75], eL = s.emplois[iL];
  const T = rev.regions["Toutes les régions"].travail_par_uta, M = rev.regions["Région de montagne"].travail_par_uta;
  const yR = Math.max(...Object.keys(T).map(Number).filter((k) => rev.salaire_median_annuel[k]));
  const med = rev.salaire_median_annuel[yR];
  const ya = ap.annees, B = 2010, iB = ya.indexOf(B), L = ya.length - 1;
  const ag = ap.domaines[ap.agriculture], tot = ap.domaines[ap.total];
  const tiles = [
    ["Emplois agricoles", fmtInt(eL), `en ${s.annees[iL]}, ${fmtSigned(pct(e75, eL))} % depuis 1975 (${fmtInt(e75)})`],
    ["Revenu du travail agricole", fmtPct((100 * T[yR]) / med), `du salaire médian suisse en ${yR} ; ${fmtPct((100 * M[yR]) / med)} en montagne`],
  ];
  const box = document.getElementById("attractivite-tiles");
  for (const [l, v, d] of tiles) box.append(el("div", { class: "kpi" }, [el("div", { class: "label", text: l }), el("div", { class: "value", text: v }), el("div", { class: "delta", text: d })]));

  // entrées en apprentissage : l'agriculture parmi les autres métiers (barres)
  document.getElementById("appr-last").textContent = ya[L];
  const COURT = { [ap.agriculture]: "Agriculture", "Travail de secrétariat et de bureau": "Commerce, bureau", "Construction et génie civil": "Construction",
    "Travail social et orientation": "Social", "Soins infirmiers et formation de sages-femmes": "Soins infirmiers", "Vente en gros et au détail": "Vente",
    "Véhicules à moteur, bateaux et aéronefs": "Automobile", "Mécanique et techniques apparentées": "Mécanique", "Électricité et énergie": "Électricité",
    "Hôtellerie et services de restauration": "Hôtellerie-restauration", "Services de transport": "Transport",
    "Développement et analyse de logiciels et d'applications": "Informatique" };
  const rows = Object.keys(COURT).filter((d) => ap.domaines[d]).map((d) => ({ d, lib: COURT[d], n: ap.domaines[d][L], v: pct(ap.domaines[d][iB], ap.domaines[d][L]) }))
    .sort((a, b) => b.n - a.n);
  const node = document.getElementById("attractivite-filieres");
  const holder = el("div");
  node.append(holder);
  responsive(holder, (W) => {
    holder.replaceChildren();
    const rowH = 22, m = { top: 4, right: 52, bottom: 4, left: 150 };
    const H = m.top + m.bottom + rowH * rows.length, w = W - m.left - m.right;
    const x = d3.scaleLinear().domain([0, d3.max(rows, (r) => r.n)]).range([0, w]);
    const y = d3.scaleBand().domain(rows.map((r) => r.lib)).range([0, rowH * rows.length]).padding(0.25);
    const svg = d3.select(holder).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", "Entrées en apprentissage par métier");
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    const isAgri = (r) => r.d === ap.agriculture;
    g.selectAll("rect").data(rows).join("rect").attr("x", 0).attr("y", (r) => y(r.lib)).attr("height", y.bandwidth()).attr("width", (r) => x(r.n))
      .style("fill", (r) => (isAgri(r) ? "var(--accent)" : "var(--s1)"));
    g.selectAll("text.lib").data(rows).join("text").attr("class", "label-ink lib").attr("x", -8)
      .attr("y", (r) => y(r.lib) + y.bandwidth() / 2).attr("dy", "0.35em").attr("text-anchor", "end")
      .style("font-size", "12px")
      .style("font-weight", (r) => (isAgri(r) ? 800 : 500))
      .style("fill", (r) => (isAgri(r) ? "var(--accent)" : null))
      .text((r) => r.lib);
    g.selectAll("text.val").data(rows).join("text").attr("class", "label-2 val").attr("x", (r) => x(r.n) + 5)
      .attr("y", (r) => y(r.lib) + y.bandwidth() / 2).attr("dy", "0.35em")
      .style("font-size", "12px")
      .style("font-weight", (r) => (isAgri(r) ? 800 : 500))
      .style("fill", (r) => (isAgri(r) ? "var(--accent)" : null))
      .text((r) => fmtInt(r.n));
  });
  document.getElementById("attractivite-takeaway").textContent =
    "Peu de jeunes choisissent l'agriculture, bien moins que la plupart des autres métiers. Et le revenu reste bas : " +
    "former ne suffit pas, il faut que le métier fasse vivre.";
  dataTable(document.getElementById("card-attractivite"), ["Filière", ...ya.map(String)],
    Object.keys(ap.domaines).map((d) => [d, ...ap.domaines[d].map(fmtInt)]), "Voir les données (entrants par filière)");
}
