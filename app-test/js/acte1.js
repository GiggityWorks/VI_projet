/* Acte I · Constater (démographie et topologie) : production vs population, pression foncière, dépendance, crise de la relève. */
/* global d3 */
import {
  el, fmtInt, fmt1, fmtPct, fmtSigned, showTip, hideTip, legend, dataTable, lineChart, responsive, sankeyChart, scrollySteps,
} from "./lib.js";

const pct = (a, b) => (100 * (b - a)) / a;

/* ---------------- 1. « ciseaux » + population, révélés au défilement ---------------- */
export function ciseaux(s) {
  const yrs = s.annees, B = 1985;
  const vol = s.production_volume, pop = s.population;
  const idxArr = (arr) => yrs.map((y, i) => ({ x: y, y: y < B || arr[i] == null ? null : (100 * arr[i]) / arr[yrs.indexOf(B)] }));
  const idxObj = (o) => Object.keys(o).map(Number).filter((y) => y >= B).map((y) => ({ x: y, y: (100 * o[y]) / o[B] }));
  const L = yrs.length - 1, yL = yrs[L];
  const series = [
    { id: "fermes", label: "Fermes", color: "var(--s4)", points: idxArr(s.fermes) },
    { id: "sau", label: "Surface agricole", color: "var(--s3)", points: idxArr(s.sau) },
    { id: "prod", label: "Production", color: "var(--s1)", points: idxObj(vol) },
    { id: "pop", label: "Population", color: "var(--s2)", width: 3, points: idxObj(pop) },
  ];
  const f0 = s.fermes[yrs.indexOf(B)], fL = s.fermes[L];
  const pcB = vol[B] / pop[B], pcL = vol[yL] / pop[yL];
  const steps = [
    ["var(--s4)", `Les fermes : ${fmtSigned(pct(f0, fL))} %.`, `En ${B}, la Suisse comptait ${fmtInt(f0)} fermes ; il en reste ${fmtInt(fL)} en ${yL}.`],
    ["var(--s3)", `La surface agricole : ${fmtSigned(pct(s.sau[yrs.indexOf(B)], s.sau[L]), 1)} %.`, "Les terres n'ont pas été abandonnées : elles ont été reprises par des fermes plus grandes."],
    ["var(--s1)", `La production : ${fmtSigned(pct(vol[B], vol[yL]), 1)} %.`, "En volume, la production agricole n'a presque pas bougé en quarante ans."],
    ["var(--s2)", `La population : ${fmtSigned(pct(pop[B], pop[yL]))} %.`, `Pendant ce temps, la Suisse a gagné ${fmt1((pop[yL] - pop[B]) / 1e6)} millions d'habitants. La production par habitant a reculé de ${fmt1(-pct(pcB, pcL))} %.`],
  ];
  const box = document.getElementById("ciseaux-steps");
  for (const [c, t, d] of steps) {
    box.append(el("div", { class: "step" }, [el("p", { style: "margin:0" }, [el("span", { class: "sw", style: `border-top-color:${c}` }),
      el("strong", { text: t }), document.createTextNode(` ${d}`)])]));
  }
  const node = document.getElementById("ciseaux");
  let shown = -1;
  const draw = (n) => {
    if (n === shown) return;
    shown = n;
    lineChart(node, series.slice(0, n + 1), {
      height: 380, yDomain: [40, 150], yFormat: d3.format("d"), valueFormat: fmt1, endValue: true, endLabels: true,
      ref: { y: 100 }, xDomain: [B, yL], title: (x) => `${x} (indice ${B} = 100)`,
      ariaLabel: "Indice des fermes, de la surface agricole, de la production et de la population depuis 1985",
    });
  };
  draw(0);
  scrollySteps(document.getElementById("scrolly-ciseaux"), (i) => draw(i));
  document.getElementById("ciseaux-takeaway").textContent =
    `Depuis ${B}, la population a augmenté de ${fmt1(pct(pop[B], pop[yL]))} % et la production de ${fmt1(pct(vol[B], vol[yL]))} % seulement. ` +
    "L'écart se comble par les importations.";
  dataTable(document.getElementById("card-ciseaux"), ["Année", "Fermes", "Surface (ha)", "Production (Mio CHF 2010)", "Population"],
    yrs.filter((y) => y >= B).map((y) => { const i = yrs.indexOf(y); return [y, fmtInt(s.fermes[i]), fmtInt(s.sau[i]), vol[y] ? fmtInt(vol[y]) : "–", pop[y] ? fmtInt(pop[y]) : "–"]; }));
}

/* ---------------- 2. le sol ---------------- */
const SOL = {
  "Surfaces d'habitat et d'infrastructure": ["Habitat et infrastructures", "var(--s2)"],
  "Surfaces agricoles": ["Agriculture", "var(--s3)"],
  "Surfaces boisées": ["Forêt", "var(--neutral)"],
  "Surfaces improductives": ["Improductif", "var(--neutral-2)"],
};
export function sol(s) {
  const nodes = [" 1985", " 2018"].flatMap((suf) => Object.values(SOL).map(([n, c]) => ({ name: n + suf, color: c })));
  const links = s.transitions.map((t) => ({ source: SOL[t.de][0] + " 1985", target: SOL[t.vers][0] + " 2018", value: t.ha, color: SOL[t.de][1] }));
  sankeyChart(document.getElementById("sol-sankey"), nodes, links, { height: 360, unit: "hectares", format: (v) => `${fmtInt(v)} ha`,
    marginLeft: 280, marginRight: 290, ariaLabel: "Transitions d'utilisation du sol entre 1985 et 2018" });
  const ag = (vers) => s.transitions.find((t) => t.de === "Surfaces agricoles" && t.vers === vers)?.ha ?? 0;
  const ag85 = d3.sum(s.transitions.filter((t) => t.de === "Surfaces agricoles"), (t) => t.ha);
  const ag18 = d3.sum(s.transitions.filter((t) => t.vers === "Surfaces agricoles"), (t) => t.ha);
  const ANS = 33; // 1979/85 → 2013/18 : environ 33 ans entre les milieux des deux relevés
  const parJour = (ag85 - ag18) / ANS / 365;
  const stats = document.getElementById("sol-stats");
  for (const [big, lbl] of [[`${fmt1(parJour)} ha`, "de surfaces agricoles perdues chaque jour, en moyenne"],
    [`${fmtInt(parJour / 0.714)}`, "terrains de football par jour (0,714 ha chacun)"],
    [fmtInt(ag("Surfaces d'habitat et d'infrastructure")) + " ha", "de terres agricoles devenues habitat ou infrastructures"]]) {
    stats.append(el("div", {}, [el("div", { class: "big", text: big }), el("div", { class: "lbl", text: lbl })]));
  }
  const forHab = s.transitions.find((t) => t.de === "Surfaces boisées" && t.vers === "Surfaces d'habitat et d'infrastructure")?.ha ?? 0;
  document.getElementById("sol-takeaway").textContent =
    `Il faut de la place pour loger une population qui grandit : l'habitat et les infrastructures ont pris ${fmtInt(ag("Surfaces d'habitat et d'infrastructure"))} ha aux terres agricoles et ${fmtInt(forHab)} ha aux forêts. ` +
    `Bilan : ${fmtPct(pct(ag85, ag18), 1)} de surfaces agricoles en une génération, et la croissance démographique continue.`;
  dataTable(document.getElementById("card-sol"), ["De (1979/85)", "Vers (2013/18)", "Hectares"],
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
  sel.addEventListener("change", () => { state.year = +sel.value; rerender(); drawKpis(); });
  document.getElementById("taa-controls").append(el("label", {}, [document.createTextNode("Année"), sel]));
  const holder = el("div");
  node.append(holder);
  legend(node, [{ label: "Produits végétaux", color: "var(--s3)" }, { label: "Produits animaux", color: "var(--s1)" }]);
  const pick = (lib) => t.produits.find((x) => x.libelle === lib);

  const drawKpis = () => {
    const box = document.getElementById("taa-kpis");
    box.replaceChildren();
    for (const [lib, label] of [["Total (brut)", "Global (brut)"], ["Total (net)", "Global (net)"], ["Aliments végétaux", "Produits végétaux"], ["Aliments animaux (net)", "Produits animaux (net)"]]) {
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
    const m = { top: 20, right: 40, bottom: 24, left: narrow ? 8 : 150 }, rowH = narrow ? 36 : 24;
    const H = m.top + m.bottom + rowH * rows.length, w = W - m.left - m.right;
    const x = d3.scaleLinear().domain([0, Math.max(120, d3.max(rows, (r) => r.v))]).range([0, w]);
    const y = d3.scaleBand().domain(rows.map((r) => r.lib)).range([0, rowH * rows.length]).padding(narrow ? 0.05 : 0.28);
    const svg = d3.select(holder).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", "Taux d'auto-approvisionnement par produit");
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${rowH * rows.length})`)
      .call(d3.axisBottom(x).ticks(4).tickFormat((v) => `${v} %`).tickSize(-rowH * rows.length))
      .call((sl) => sl.select(".domain").remove()).call((sl) => sl.selectAll(".tick line").attr("class", "grid"));
    g.append("line").attr("x1", x(100)).attr("x2", x(100)).attr("y1", -8).attr("y2", rowH * rows.length).style("stroke", "var(--ink-2)").style("stroke-width", 1.5);
    g.append("text").attr("x", x(100)).attr("y", -10).attr("text-anchor", "middle").attr("class", "label-2").text("100 % = autosuffisance");
    const bw = Math.min(16, y.bandwidth() * (narrow ? 0.45 : 1));
    const by = (r) => y(r.lib) + (narrow ? y.bandwidth() - bw - 4 : (y.bandwidth() - bw) / 2);
    g.selectAll("rect.bar").data(rows).join("rect").attr("class", "bar").attr("x", 0).attr("y", by).attr("height", bw)
      .attr("width", (r) => x(r.v)).attr("rx", 3).style("fill", (r) => (VEGETAL.has(r.lib) ? "var(--s3)" : "var(--s1)"))
      .on("pointermove", (ev, r) => showTip(ev, `${r.lib}, ${state.year}`, [{ label: "Auto-approvisionnement", value: fmtPct(r.v, 1) },
        { label: `Évolution depuis ${years[0]}`, value: `${fmtSigned(r.v - r.v0, 1)} pts` }]))
      .on("pointerleave", hideTip);
    g.selectAll("text.lib").data(rows).join("text").attr("class", "label-ink lib").style("font-weight", 500).style("font-size", "12px")
      .attr("x", narrow ? 0 : -8).attr("y", (r) => (narrow ? by(r) - 5 : y(r.lib) + y.bandwidth() / 2))
      .attr("dy", narrow ? 0 : "0.35em").attr("text-anchor", narrow ? "start" : "end").text((r) => r.lib);
    g.selectAll("text.val").data(rows).join("text").attr("class", "label-2 val").attr("x", (r) => x(r.v) + 5)
      .attr("y", (r) => by(r) + bw / 2).attr("dy", "0.35em").text((r) => fmtPct(r.v));
  });
  dataTable(document.getElementById("card-taa"), ["Produit", ...years.map(String)], t.produits.map((p) => [p.libelle, ...years.map((yy) => fmt1(p.valeurs[yy]))]));

  const pts = (p) => Object.entries(p.valeurs).map(([yy, v]) => ({ x: +yy, y: v }));
  lineChart(document.getElementById("taa-evol"), [
    { id: "brut", label: "Brut", color: "var(--s1)", points: pts(pick("Total (brut)")) },
    { id: "net", label: "Net", color: "var(--s2)", points: pts(pick("Total (net)")) },
    { id: "veg", label: "Végétaux", color: "var(--s3)", points: pts(pick("Aliments végétaux")) },
  ], { height: 300, yDomain: [0, 70], yFormat: (v) => `${v} %`, valueFormat: (v) => fmtPct(v, 1), endValue: true });
}

/* ---------------- 4a. pyramide des âges ---------------- */
export function pyramide(p) {
  const node = document.getElementById("pyramide");
  const holder = el("div");
  node.append(holder);
  legend(node, [{ label: "Hommes 2016", color: "var(--s1)" }, { label: "Femmes 2016", color: "var(--s2)" }, { label: "2010 (contour)", color: "var(--ink-2)", type: "line" }]);
  const A = p.annees, C = p.classes, rev = [...C].reverse();
  responsive(holder, (W) => {
    holder.replaceChildren();
    const H = 250, m = { top: 8, right: 12, bottom: 28, left: 12 }, mid = 46;
    const w = W - m.left - m.right, half = (w - mid) / 2, h = H - m.top - m.bottom;
    const max = d3.max([...A[2010].M, ...A[2016].M]);
    const xm = d3.scaleLinear().domain([0, max]).nice().range([0, half]);
    const y = d3.scaleBand().domain(rev).range([0, h]).padding(0.18);
    const svg = d3.select(holder).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", "Pyramide des âges des chefs d'exploitation, 2010 et 2016");
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    const left = (v) => half - xm(v), right = (v) => half + mid + xm(v);
    // grille
    for (const t of xm.ticks(3)) {
      for (const xx of [left(t), right(t)]) g.append("line").attr("x1", xx).attr("x2", xx).attr("y1", 0).attr("y2", h).style("stroke", "var(--grid)");
      if (t) { g.append("text").attr("x", left(t)).attr("y", h + 16).attr("text-anchor", "middle").text(fmtInt(t));
        g.append("text").attr("x", right(t)).attr("y", h + 16).attr("text-anchor", "middle").text(fmtInt(t)); }
    }
    C.forEach((c, i) => {
      const yy = y(c), bh = y.bandwidth();
      const tip = (ev) => showTip(ev, `${c} ans`, [
        { label: "Hommes 2016", value: fmtInt(A[2016].M[i]), color: "var(--s1)" }, { label: "Femmes 2016", value: fmtInt(A[2016].F[i]), color: "var(--s2)" },
        { label: "Hommes 2010", value: fmtInt(A[2010].M[i]) }, { label: "Femmes 2010", value: fmtInt(A[2010].F[i]) },
        { label: "Part 2016", value: fmtPct((100 * (A[2016].M[i] + A[2016].F[i])) / A[2016].total, 1) }]);
      g.append("rect").attr("x", left(A[2016].M[i])).attr("y", yy).attr("width", xm(A[2016].M[i])).attr("height", bh).attr("rx", 3).style("fill", "var(--s1)");
      g.append("rect").attr("x", right(0)).attr("y", yy).attr("width", Math.max(1, xm(A[2016].F[i]))).attr("height", bh).attr("rx", 3).style("fill", "var(--s2)");
      for (const [x0, ww] of [[left(A[2010].M[i]), xm(A[2010].M[i])], [right(0), xm(A[2010].F[i])]]) {
        g.append("rect").attr("x", x0).attr("y", yy).attr("width", Math.max(1, ww)).attr("height", bh).style("fill", "none")
          .style("stroke", "var(--ink-2)").style("stroke-width", 1.5).style("stroke-dasharray", "4 3");
      }
      g.append("text").attr("x", half + mid / 2).attr("y", yy + bh / 2).attr("dy", "0.35em").attr("text-anchor", "middle").attr("class", "label-ink").style("font-size", "12px").text(c);
      g.append("rect").attr("x", 0).attr("y", yy).attr("width", w).attr("height", bh).style("fill", "transparent").on("pointermove", tip).on("pointerleave", hideTip);
    });
  });
  const share = (a, from) => (100 * C.slice(from).reduce((s, _, k) => s + A[a].M[from + k] + A[a].F[from + k], 0)) / A[a].total;
  const v = p.voisins_2016;
  document.getElementById("pyramide-takeaway").textContent =
    `En 2016, ${fmtPct(share(2016, 3), 1)} des chef·fes avaient 55 ans ou plus (${fmtPct(share(2010, 3), 1)} en 2010) : ils atteignent 65 ans d'ici 2026. ` +
    `Moins d'un sur dix (${fmtPct((100 * (A[2016].M[0] + A[2016].F[0])) / A[2016].total, 1)}) a moins de 35 ans. ` +
    `Un vieillissement comparable à nos voisins (Allemagne ${fmtPct(v.Allemagne.plus55, 1)}, France ${fmtPct(v.France.plus55, 1)}, Italie ${fmtPct(v.Italie.plus55, 1)} de 55 ans et plus).`;
  node.after(el("p", { class: "note", text: "Peu de 65 ans et plus en Suisse : les paiements directs ne sont plus versés aux exploitant·es qui ont atteint l'âge de référence AVS, ce qui pousse à remettre la ferme." }));
  dataTable(document.getElementById("card-pyramide"), ["Âge", "Hommes 2010", "Femmes 2010", "Hommes 2016", "Femmes 2016"],
    C.map((c, i) => [c, fmtInt(A[2010].M[i]), fmtInt(A[2010].F[i]), fmtInt(A[2016].M[i]), fmtInt(A[2016].F[i])]));
}

/* ---------------- 4b. perte d'attractivité du métier : des chiffres (pas un graphique) ---------------- */
export function attractivite(s, rev, rp, ap) {
  const i75 = s.annees.indexOf(1975), iL = s.annees.length - 1;
  const e75 = s.emplois[i75], eL = s.emplois[iL];
  const T = rev.regions["Toutes les régions"].travail_par_uta, M = rev.regions["Région de montagne"].travail_par_uta;
  const yR = Math.max(...Object.keys(T).map(Number).filter((k) => rev.salaire_median_annuel[k]));
  const med = rev.salaire_median_annuel[yR];
  const r16 = rp.cantons.Suisse[2016], totR = r16.vraisemblable + r16.incertaine + r16.pas_vraisemblable;
  const ya = ap.annees, B = 2010, iB = ya.indexOf(B), L = ya.length - 1;
  const ag = ap.domaines[ap.agriculture], tot = ap.domaines[ap.total];
  const tiles = [
    ["Emplois agricoles", fmtInt(eL), `en ${s.annees[iL]}, ${fmtSigned(pct(e75, eL))} % depuis 1975 (${fmtInt(e75)})`],
    ["Revenu du travail agricole", fmtPct((100 * T[yR]) / med), `du salaire médian suisse en ${yR} ; ${fmtPct((100 * M[yR]) / med)} en montagne`],
    ["Reprise familiale improbable", `1 sur ${Math.round(totR / r16.pas_vraisemblable)}`, `exploitations dont le ou la cheffe a plus de 50 ans (2016, ${fmtPct((100 * r16.pas_vraisemblable) / totR)})`],
    ["Apprentis en agriculture", fmtInt(ag[L]), `en ${ya[L]} : ${fmtSigned(pct(ag[iB], ag[L]))} % depuis ${B}, contre ${fmtSigned(pct(tot[iB], tot[L]))} % pour toutes les filières`],
  ];
  const box = document.getElementById("attractivite-tiles");
  for (const [l, v, d] of tiles) box.append(el("div", { class: "kpi" }, [el("div", { class: "label", text: l }), el("div", { class: "value", text: v }), el("div", { class: "delta", text: d })]));

  // comparaison avec les autres filières, en chiffres : quelques grandes filières + l'ensemble
  document.getElementById("appr-last").textContent = ya[L];
  const FIL = [ap.agriculture, "Soins infirmiers et formation de sages-femmes", "Développement et analyse de logiciels et d'applications",
    "Construction et génie civil", "Mécanique et techniques apparentées", "Hôtellerie et services de restauration", "Vente en gros et au détail", ap.total];
  const COURT = { [ap.agriculture]: "Agriculture (culture et élevage)", [ap.total]: "Toutes les filières", "Soins infirmiers et formation de sages-femmes": "Soins infirmiers",
    "Développement et analyse de logiciels et d'applications": "Informatique", "Construction et génie civil": "Construction", "Mécanique et techniques apparentées": "Mécanique",
    "Hôtellerie et services de restauration": "Hôtellerie-restauration", "Vente en gros et au détail": "Vente" };
  const rows = FIL.filter((d) => ap.domaines[d]).map((d) => ({ d, v: pct(ap.domaines[d][iB], ap.domaines[d][L]), n: ap.domaines[d][L] })).sort((a, b) => b.v - a.v);
  const list = document.getElementById("attractivite-filieres");
  for (const r of rows) {
    list.append(el("li", { class: r.d === ap.agriculture ? "hl" : r.d === ap.total ? "ref" : "" }, [
      el("span", { class: "name", text: COURT[r.d] }), el("span", { class: "val", text: `${fmtSigned(r.v)} %` }), el("span", { class: "n", text: `${fmtInt(r.n)} entrants` })]));
  }
  document.getElementById("attractivite-takeaway").textContent =
    `Les entrées en apprentissage agricole se maintiennent, mieux que la moyenne des filières. Mais le métier perd ses actifs : plus de la moitié des emplois ont disparu depuis 1975, ` +
    `le revenu reste à ${fmtPct((100 * T[yR]) / med)} du salaire médian et une reprise familiale sur ${Math.round(totR / r16.pas_vraisemblable)} est improbable. Former ne suffit pas : il faut que le métier fasse vivre.`;
  dataTable(document.getElementById("card-attractivite"), ["Filière", ...ya.map(String)],
    Object.keys(ap.domaines).map((d) => [d, ...ap.domaines[d].map(fmtInt)]), "Voir les données (entrants par filière)");
}

/* ---------------- 5. notre argumentaire concret (les 4 points de la démarche, chiffrés) ---------------- */
export function argumentaire(s, sol, p) {
  const B = 1985, yL = s.annees.at(-1), vol = s.production_volume, pop = s.population;
  const hab = (de) => sol.transitions.find((t) => t.de === de && t.vers === "Surfaces d'habitat et d'infrastructure")?.ha ?? 0;
  const A = p.annees, part55 = (a) => (100 * (A[a].M[3] + A[a].F[3] + A[a].M[4] + A[a].F[4])) / A[a].total;
  const i75 = s.annees.indexOf(1975), iL = s.annees.length - 1;
  const items = [
    ["Notre population grandit mais la production stagne.", `Depuis ${B} : population ${fmtSigned(pct(pop[B], pop[yL]))} %, production ${fmtSigned(pct(vol[B], vol[yL]), 1)} %.`, "#card-ciseaux"],
    ["Il nous faudra trouver de la place pour une population qui grandit.", `L'habitat a déjà pris ${fmtInt(hab("Surfaces agricoles"))} ha aux terres agricoles et ${fmtInt(hab("Surfaces boisées"))} ha aux forêts (1985–2018).`, "#card-sol"],
    ["Les fermiers actuels sont déjà âgés, et ils vieillissent.", `${fmtPct(part55(2016), 1)} des chef·fes avaient 55 ans ou plus en 2016, contre ${fmtPct(part55(2010), 1)} en 2010.`, "#card-pyramide"],
    ["Les métiers liés à l'agriculture ne sont pas attrayants.", `${fmtSigned(pct(s.emplois[i75], s.emplois[iL]))} % d'emplois agricoles depuis 1975, un revenu sous le salaire médian.`, "#card-attractivite"],
  ];
  const ol = document.getElementById("args");
  for (const [t, d, href] of items) ol.append(el("li", {}, [el("strong", { text: t }), el("span", { text: ` ${d} ` }), el("a", { href, text: "Voir" })]));
}
