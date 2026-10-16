/* Chapitre 3 : Sankey du bilan alimentaire, taux d'auto-approvisionnement, population, sol. */
/* global d3 */
import {
  el, fmtInt, fmt1, fmtPct, fmtSigned, showTip, hideTip, legend, dataTable, lineChart, responsive, sankeyChart,
  mapChart, swissTopo, featureId, divergingScale, rampLegend, yAxisGrid,
} from "./lib.js";

/* ---------------- 3.1 Sankey alimentaire ---------------- */
export function sankey(b) {
  const node = document.getElementById("sankey");
  const ctl = document.getElementById("sankey-controls");
  const years = Object.keys(b.donnees["Céréales"]).map(Number).sort((a, c) => a - c);
  const state = { filiere: "Céréales", year: years.at(-1) };

  const sel = el("select", { "aria-label": "Filière" }, b.filieres.map((f) => el("option", { value: f, text: f })));
  sel.addEventListener("change", () => { state.filiere = sel.value; draw(); });
  const lbl = el("span", { class: "yearbadge", text: state.year });
  const slider = el("input", { type: "range", min: years[0], max: years.at(-1), step: 1, value: state.year, "aria-label": "Année" });
  slider.addEventListener("input", () => { state.year = +slider.value; lbl.textContent = state.year; draw(false); });
  ctl.append(el("label", {}, [document.createTextNode("Filière"), sel]), el("label", {}, [document.createTextNode("Année"), slider, lbl]));

  const sk = el("div");
  const trend = el("div", { class: "chart" });
  node.append(sk);
  const take = document.getElementById("sankey-takeaway");
  take.after(el("h3", { style: "margin-top:20px;font-size:16px", text: "Part importée de la disponibilité, 1961–2023" }), trend);

  const flows = (d) => {
    const P = d.production ?? 0, I = d.importations ?? 0, S = d.stock ?? 0;
    const inputs = [["Production suisse", P, "var(--s1)"], ["Importations", I, "var(--s2)"]];
    if (S < 0) inputs.push(["Déstockage", -S, "var(--neutral)"]);
    const totIn = d3.sum(inputs, (x) => x[1]);
    const outs = [["Alimentation humaine", d.alimentation_humaine], ["Alimentation animale", d.alimentation_animale],
      ["Transformation", d.transformation], ["Exportations", d.exportations], ["Mise en stock", S > 0 ? S : 0],
      ["Pertes", d.pertes], ["Semences", d.semences]].map(([n, v]) => [n, Math.max(0, v ?? 0)]);
    const autres = totIn - d3.sum(outs, (x) => x[1]);
    if (autres > 0.5) outs.push(["Autres usages", autres]);
    return { inputs, outs, totIn };
  };

  const draw = (withTrend = true) => {
    const d = b.donnees[state.filiere][state.year];
    sk.replaceChildren();
    if (!d) { sk.append(el("p", { text: "Pas de données pour cette année." })); return; }
    const { inputs, outs, totIn } = flows(d);
    const nodes = [...inputs.map(([n, , c]) => ({ name: n, color: c })), { name: "Disponible", color: "var(--ink-2)" },
      ...outs.filter(([, v]) => v > 0).map(([n]) => ({ name: n, color: n === "Exportations" ? "var(--s3)" : "var(--neutral)" }))];
    const links = [...inputs.map(([n, v, c]) => ({ source: n, target: "Disponible", value: v, color: c })),
      ...outs.filter(([, v]) => v > 0).map(([n, v]) => ({ source: "Disponible", target: n, value: v, color: "var(--neutral)" }))];
    sankeyChart(sk, nodes, links, { height: 360, unit: "milliers de tonnes", format: (v) => `${fmtInt(v)} kt`, total: totIn,
      ariaLabel: `Bilan ${state.filiere} ${state.year}` });
    const imp = (100 * (d.importations ?? 0)) / ((d.production ?? 0) + (d.importations ?? 0));
    const feed = (100 * (d.alimentation_animale ?? 0)) / totIn;
    take.textContent = `${state.filiere}, ${state.year} : ${fmtPct(imp)} de ce qui entre dans le pays provient de l'importation` +
      (feed > 5 ? `, et ${fmtPct(feed)} sert à nourrir les animaux.` : ".") +
      (state.year < b.rupture_methode ? " (Ancienne méthode FAO : pas directement comparable aux années dès 2010.)" : "");
    if (withTrend) drawTrend();
  };

  const drawTrend = () => {
    const D = b.donnees[state.filiere];
    const pts = years.map((y) => {
      const d = D[y];
      return { x: y, y: d && (d.production + d.importations) ? (100 * d.importations) / (d.production + d.importations) : null };
    });
    lineChart(trend, [{ id: "imp", label: "Part importée", color: "var(--s2)", points: pts, area: true }], {
      height: 200, yDomain: [0, 100], yFormat: (v) => `${v} %`, valueFormat: (v) => fmtPct(v, 1), endLabels: false, legend: false,
      annotations: [{ x: b.rupture_methode, label: "Nouvelle méthode FAO" }], title: (x) => `${state.filiere}, ${x}`,
    });
    dataTable(document.getElementById("card-sankey"), ["Année", "Production (kt)", "Importations (kt)", "Exportations (kt)", "Alim. humaine", "Alim. animale"],
      years.filter((y) => D[y]).reverse().map((y) => [y, fmtInt(D[y].production), fmtInt(D[y].importations), fmtInt(D[y].exportations),
        fmtInt(D[y].alimentation_humaine), fmtInt(D[y].alimentation_animale)]));
  };
  draw();
}

/* ---------------- 3.2 taux d'auto-approvisionnement ---------------- */
const VEGETAL = new Set(["Céréales panifiables", "Pommes de terre", "Sucre", "Huiles et graisses végétales", "Fruits à pépins et à noyau", "Légumes"]);

export function taa(t) {
  const node = document.getElementById("taa");
  const ctl = document.getElementById("taa-controls");
  const kpis = document.getElementById("taa-kpis");
  const prods = t.produits.filter((p) => !p.agrege);
  const years = Object.keys(prods[0].valeurs).map(Number);
  const state = { year: years.at(-1) };
  const sel = el("select", { "aria-label": "Année" }, years.slice().reverse().map((y) => el("option", { value: y, text: y })));
  sel.addEventListener("change", () => { state.year = +sel.value; rerender(); drawKpis(); });
  ctl.append(el("label", {}, [document.createTextNode("Année"), sel]));
  const holder = el("div");
  node.append(holder);
  legend(node, [{ label: "Produits végétaux", color: "var(--s3)" }, { label: "Produits animaux", color: "var(--s1)" }]);

  const drawKpis = () => {
    kpis.replaceChildren();
    for (const lib of ["Total (brut)", "Total (net)", "Aliments végétaux", "Aliments animaux (brut)"]) {
      const p = t.produits.find((x) => x.libelle === lib);
      const v = p.valeurs[state.year], v0 = p.valeurs[years[0]];
      kpis.append(el("div", { class: "kpi" }, [el("div", { class: "label", text: lib }), el("div", { class: "value", text: fmtPct(v) }),
        el("div", { class: "delta", text: `${fmtSigned(v - v0)} pts depuis ${years[0]}` })]));
    }
  };
  drawKpis();

  const rerender = responsive(holder, (W) => {
    holder.replaceChildren();
    const rows = prods.map((p) => ({ lib: p.libelle, v: p.valeurs[state.year], v0: p.valeurs[years[0]] }))
      .filter((r) => r.v != null).sort((a, b) => b.v - a.v);
    const narrow = W < 560;
    const m = { top: 20, right: 44, bottom: 24, left: narrow ? 8 : 200 }, rowH = narrow ? 40 : 28;
    const H = m.top + m.bottom + rowH * rows.length, w = W - m.left - m.right;
    const x = d3.scaleLinear().domain([0, Math.max(120, d3.max(rows, (r) => r.v))]).range([0, w]);
    const y = d3.scaleBand().domain(rows.map((r) => r.lib)).range([0, rowH * rows.length]).padding(narrow ? 0.05 : 0.3);
    const svg = d3.select(holder).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", "Taux d'auto-approvisionnement par produit");
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${rowH * rows.length})`)
      .call(d3.axisBottom(x).ticks(narrow ? 3 : 6).tickFormat((v) => `${v} %`).tickSize(-rowH * rows.length))
      .call((s) => s.select(".domain").remove()).call((s) => s.selectAll(".tick line").attr("class", "grid"));
    g.append("line").attr("x1", x(100)).attr("x2", x(100)).attr("y1", -8).attr("y2", rowH * rows.length)
      .style("stroke", "var(--ink-2)").style("stroke-width", 1.5);
    g.append("text").attr("x", x(100)).attr("y", -10).attr("text-anchor", "middle").attr("class", "label-2").text("100 % = autosuffisance");
    const bw = Math.min(18, y.bandwidth() * (narrow ? 0.45 : 1));
    const by = (r) => y(r.lib) + (narrow ? y.bandwidth() - bw - 4 : (y.bandwidth() - bw) / 2);
    g.selectAll("rect.bar").data(rows).join("rect").attr("class", "bar").attr("x", 0)
      .attr("y", by).attr("height", bw).attr("width", (r) => x(r.v)).attr("rx", 3)
      .style("fill", (r) => (VEGETAL.has(r.lib) ? "var(--s3)" : "var(--s1)"))
      .on("pointermove", (ev, r) => showTip(ev, `${r.lib}, ${state.year}`, [{ label: "Auto-approvisionnement", value: fmtPct(r.v, 1) },
        { label: `Évolution depuis ${years[0]}`, value: `${fmtSigned(r.v - r.v0, 1)} pts` }]))
      .on("pointerleave", hideTip);
    g.selectAll("text.lib").data(rows).join("text").attr("class", "label-ink lib").style("font-weight", 500)
      .attr("x", narrow ? 0 : -8).attr("y", (r) => (narrow ? by(r) - 5 : y(r.lib) + y.bandwidth() / 2))
      .attr("dy", narrow ? 0 : "0.35em").attr("text-anchor", narrow ? "start" : "end").text((r) => r.lib);
    g.selectAll("text.val").data(rows).join("text").attr("class", "label-2 val").attr("x", (r) => x(r.v) + 6)
      .attr("y", (r) => by(r) + bw / 2).attr("dy", "0.35em").text((r) => fmtPct(r.v));
    dataTable(document.getElementById("card-taa"), ["Produit", ...years.map(String)],
      t.produits.map((p) => [p.libelle, ...years.map((yy) => fmt1(p.valeurs[yy]))]));
  });

  // évolution globale
  const pick = (lib) => t.produits.find((x) => x.libelle === lib);
  const pts = (p) => Object.entries(p.valeurs).map(([yy, v]) => ({ x: +yy, y: v }));
  lineChart(document.getElementById("taa-evol"), [
    { id: "brut", label: "Total brut", color: "var(--s1)", points: pts(pick("Total (brut)")) },
    { id: "net", label: "Total net", color: "var(--s2)", points: pts(pick("Total (net)")) },
    { id: "veg", label: "Aliments végétaux", color: "var(--s3)", points: pts(pick("Aliments végétaux")) },
  ], { height: 280, yDomain: [0, 70], yFormat: (v) => `${v} %`, valueFormat: (v) => fmtPct(v, 1), endValue: true });
}

/* ---------------- 3.3 population vs production ---------------- */
export function population(s) {
  const vol = s.production_volume, pop = s.population;
  const ys = Object.keys(vol).map(Number).filter((y) => pop[y]);
  const pts = (f) => ys.map((y) => ({ x: y, y: f(y) }));
  const pc = (y) => vol[y] / pop[y];
  lineChart(document.getElementById("population"), [
    { id: "pop", label: "Population", color: "var(--s2)", points: pts((y) => (100 * pop[y]) / pop[1985]) },
    { id: "vol", label: "Production", color: "var(--s1)", points: pts((y) => (100 * vol[y]) / vol[1985]) },
    { id: "pc", label: "Production / hab.", color: "var(--s3)", points: pts((y) => (100 * pc(y)) / pc(1985)) },
  ], { height: 280, yZero: false, yDomain: [60, 150], yFormat: d3.format("d"), valueFormat: fmt1, ref: { y: 100 }, endValue: true });
  const l = ys.at(-1);
  document.getElementById("population").after(el("p", { class: "takeaway",
    text: `Depuis 1985, la population a augmenté de ${fmt1((100 * pop[l]) / pop[1985] - 100)} %, la production agricole de ${fmt1((100 * vol[l]) / vol[1985] - 100)} % seulement : la production par habitant a reculé de ${fmt1(100 - (100 * pc(l)) / pc(1985))} %.` }));
}

/* ---------------- 3.4 sol ---------------- */
const SOL = {
  "Surfaces d'habitat et d'infrastructure": ["Habitat et infrastructures", "var(--s2)"],
  "Surfaces agricoles": ["Agriculture", "var(--s3)"],
  "Surfaces boisées": ["Forêt", "var(--neutral)"],
  "Surfaces improductives": ["Improductif", "var(--neutral-2)"],
};
export async function sol(s, noms = {}) {
  const nodes = [" 1985", " 2018"].flatMap((suf) => Object.values(SOL).map(([n, c]) => ({ name: n + suf, color: c })));
  const links = s.transitions.map((t) => ({ source: SOL[t.de][0] + " 1985", target: SOL[t.vers][0] + " 2018", value: t.ha,
    color: SOL[t.de][1] }));
  sankeyChart(document.getElementById("sol-sankey"), nodes, links, { height: 380, unit: "hectares", format: (v) => `${fmtInt(v)} ha`, marginLeft: 280, marginRight: 290,
    ariaLabel: "Transitions d'utilisation du sol 1985-2018" });
  const ag = (vers) => s.transitions.find((t) => t.de === "Surfaces agricoles" && t.vers === vers)?.ha ?? 0;
  const ag85 = d3.sum(s.transitions.filter((t) => t.de === "Surfaces agricoles"), (t) => t.ha);
  const ag18 = d3.sum(s.transitions.filter((t) => t.vers === "Surfaces agricoles"), (t) => t.ha);
  document.getElementById("sol-takeaway").textContent =
    `Entre 1979/85 et 2013/18, ${fmtInt(ag("Surfaces d'habitat et d'infrastructure"))} ha de terres agricoles ont été recouverts par l'habitat et les infrastructures, ` +
    `et ${fmtInt(ag("Surfaces boisées"))} ha ont été gagnés par la forêt (surtout en montagne, où des alpages sont abandonnés). Au total, les surfaces agricoles ont reculé de ${fmtInt(ag85 - ag18)} ha ` +
    `(${fmtPct((100 * (ag18 - ag85)) / ag85, 1)}), soit environ ${fmtInt((ag85 - ag18) / 33)} ha par an, l'équivalent de ${fmtInt((ag85 - ag18) / 33 / 0.714)} terrains de football.`;

  const topo = await swissTopo();
  const color = divergingScale(30);
  const chg = (id) => { const v = s.communes[id]; return v && v[0] > 20 ? (100 * (v[1] - v[0])) / v[0] : null; };
  mapChart(document.getElementById("sol-carte"), topo, {
    layer: "municipalities", ariaLabel: "Variation des surfaces agricoles par commune",
    fill: (id) => { const v = chg(id); return v == null ? null : color(v); },
    onHover: (ev, f) => {
      const v = s.communes[featureId(f)];
      if (v) showTip(ev, noms[featureId(f)] ?? `Commune ${featureId(f)}`, [{ label: "Surface agricole 1979/85", value: `${fmtInt(v[0])} ha` },
        { label: "Surface agricole 2013/18", value: `${fmtInt(v[1])} ha` }, { label: "Variation", value: chg(featureId(f)) == null ? "–" : fmtPct(chg(featureId(f)), 1) }]);
    },
  });
  rampLegend(document.getElementById("sol-legend"), { colors: [-30, -15, 0, 15, 30].map(color), left: "−30 % et moins", right: "+30 %" });
  dataTable(document.getElementById("card-sol"), ["De (1979/85)", "Vers (2013/18)", "Hectares"],
    s.transitions.map((t) => [SOL[t.de][0], SOL[t.vers][0], fmtInt(t.ha)]));
}
