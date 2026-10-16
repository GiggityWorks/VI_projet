/* Chapitre 4 : simulateur d'auto-approvisionnement + contexte climatique. */
/* global d3 */
import { el, fmtInt, fmt1, fmt2, fmtPct, fmtSigned, dataTable, lineChart, divergingScale, showTip, hideTip } from "./lib.js";

/**
 * Modèle illustratif (pas une prévision) :
 *   TAA(t) = TAA(2023) × [SAU(t) / SAU(2023)] × (1 + g)^(t−2023) × [Pop(2023) / Pop(t)] / [1 + régime(t)] × [1 − choc si mauvaise année]
 */
export function simulateur(sim, structure) {
  const ctl = document.getElementById("sim-controls");
  const result = document.getElementById("sim-result");
  const chart = document.getElementById("sim-chart");
  const assumptions = document.getElementById("sim-assumptions");
  const Y0 = sim.annee_base, Y1 = 2055;
  const pop0 = structure.population[Y0];
  const DEFAULTS = { scenario: "A — référence", perte: sim.sau_tendance_ha_an, rendement: 0, regime: 0, choc: 0 };
  const state = { ...DEFAULTS };

  const inputs = {};
  const slider = (key, label, min, max, step, format, hint) => {
    const out = el("output", { text: format(state[key]) });
    const input = el("input", { type: "range", min, max, step, value: state[key], "aria-label": label });
    input.addEventListener("input", () => { state[key] = +input.value; out.textContent = format(state[key]); update(); });
    inputs[key] = { input, out, format };
    ctl.append(el("div", { class: "ctl" }, [el("label", {}, [document.createTextNode(label), out]), input, el("div", { class: "hint", text: hint })]));
  };
  const scen = el("select", { "aria-label": "Scénario démographique" },
    Object.keys(sim.scenarios_population).map((k) => el("option", { value: k, text: k })));
  scen.value = state.scenario;
  scen.addEventListener("change", () => { state.scenario = scen.value; update(); });
  const pop2055 = (k) => sim.scenarios_population[k][Y1];
  ctl.append(el("div", { class: "ctl" }, [el("label", { text: "Population (scénarios OFS)" }), scen,
    el("div", { class: "hint", text: `2055 : ${Object.keys(sim.scenarios_population).map((k) => `${k.split(" ")[0]} ${fmt1(pop2055(k) / 1e6)} M`).join(" · ")}` })]));
  slider("perte", "Perte de surface agricole", 0, 5000, 100, (v) => `${fmtInt(v)} ha/an`,
    `Tendance 2000–2025 : ${fmtInt(sim.sau_tendance_ha_an)} ha/an (urbanisation, forêt).`);
  slider("rendement", "Évolution des rendements", -1, 1, 0.1, (v) => `${fmtSigned(v, 1)} %/an`,
    "Progrès technique (+) ou effet du climat et de pratiques plus extensives (−).");
  slider("regime", "Consommation par habitant", -20, 10, 1, (v) => `${fmtSigned(v)} %`,
    "Moins de viande ou de gaspillage (−), plus de consommation (+). Atteint en 2035.");
  slider("choc", "Mauvaises récoltes", 0, 5, 1, (v) => (v === 0 ? "aucune" : `1 année sur ${[0, 10, 7, 5, 4, 3][v]}`),
    "Météo extrême (−6 % de production l'année touchée, comme en 2016 ou 2021).");
  const reset = el("button", { class: "reset", type: "button", text: "Réinitialiser" });
  reset.addEventListener("click", () => {
    Object.assign(state, DEFAULTS);
    scen.value = state.scenario;
    for (const [k, { input, out, format }] of Object.entries(inputs)) { input.value = state[k]; out.textContent = format(state[k]); }
    update();
  });
  ctl.append(reset);

  const project = () => {
    const pops = sim.scenarios_population[state.scenario];
    const every = [0, 10, 7, 5, 4, 3][state.choc];
    const rows = [];
    for (let t = Y0; t <= Y1; t++) {
      const sau = Math.max(0, sim.sau_base - state.perte * (t - Y0));
      const pop = t === Y0 ? pop0 : pops[t];
      const regime = 1 + (state.regime / 100) * Math.min(1, (t - Y0) / (2035 - Y0));
      const choc = every && t > Y0 && (t - Y0) % every === 0 ? 0.94 : 1;
      const f = (sau / sim.sau_base) * (1 + state.rendement / 100) ** (t - Y0) * (pop0 / pop) / regime * choc;
      rows.push({ t, brut: sim.taa_brut * f, net: sim.taa_net * f, pop, sau });
    }
    return rows;
  };

  const update = () => {
    const rows = project();
    const last = rows.at(-1);
    const fed = (last.brut / 100) * last.pop;
    result.replaceChildren(
      el("div", {}, [el("div", { class: "hero-num", text: fmtPct(last.brut) }),
        el("div", { class: "hero-label", text: `Taux brut en ${Y1} (${fmtSigned(last.brut - sim.taa_brut, 1)} pts par rapport à ${Y0})` })]),
      el("div", {}, [el("div", { style: "font-size:28px;font-weight:650", text: `${fmt1(fed / 1e6)} M` }),
        el("div", { class: "hero-label", text: `personnes nourries par la production suisse, sur ${fmt1(last.pop / 1e6)} M d'habitants` })]),
    );
    const hist = (k) => Object.entries(sim.taa_historique[k]).map(([y, v]) => ({ x: +y, y: v }));
    lineChart(chart, [
      { id: "hb", label: "Brut (observé)", color: "var(--s1)", points: hist("brut") },
      { id: "pb", label: "Brut (simulé)", color: "var(--s1)", dash: true, points: rows.map((r) => ({ x: r.t, y: r.brut })) },
      { id: "hn", label: "Net (observé)", color: "var(--s2)", points: hist("net") },
      { id: "pn", label: "Net (simulé)", color: "var(--s2)", dash: true, points: rows.map((r) => ({ x: r.t, y: r.net })) },
    ], { height: 320, yDomain: [0, 80], yFormat: (v) => `${v} %`, valueFormat: (v) => fmtPct(v, 1), endLabels: false,
      bands: [{ x0: Y0, x1: Y1, label: "Projection" }], title: (x) => `${x}`,
      ariaLabel: "Taux d'auto-approvisionnement observé et simulé" });
    assumptions.replaceChildren(
      el("p", { text: "Modèle illustratif, pas une prévision. Il suppose que la production évolue comme la surface agricole et les rendements, et que la consommation totale suit la population et le régime alimentaire :" }),
      el("p", {}, el("code", { text: "TAA(t) = TAA(2023) × SAU(t)/SAU(2023) × (1+rendement)^(t−2023) × Pop(2023)/Pop(t) ÷ (1+régime)" })),
      el("p", { text: `Valeurs de départ (${Y0}) : taux brut ${fmtPct(sim.taa_brut, 1)}, net ${fmtPct(sim.taa_net, 1)} (Agristat), surface agricole utile ${fmtInt(sim.sau_base)} ha (OFS), population ${fmt1(pop0 / 1e6)} M. ` +
        "Non modélisés : importations d'aliments pour animaux, changements de cultures, prix et politiques agricoles." }),
    );
    dataTable(document.getElementById("card-sim"), ["Année", "Taux brut", "Taux net", "Population", "SAU (ha)"],
      rows.filter((r) => r.t % 5 === 0 || r.t === Y0).map((r) => [r.t, fmtPct(r.brut, 1), fmtPct(r.net, 1), fmtInt(r.pop), fmtInt(r.sau)]),
      "Voir les données simulées");
  };
  update();
}

export function climat(sim) {
  const an = sim.temperature_berne.anomalies;
  const ys = Object.keys(an).map(Number).sort((a, b) => a - b);
  const color = divergingScale(2.5);
  const stripes = document.getElementById("stripes");
  // divergent : bleu = plus froid, rouge = plus chaud → on inverse le signe (le rouge porte les valeurs négatives dans l'échelle)
  for (const y of ys) {
    const d = el("div", { style: `background:${color(-an[y])}` });
    d.addEventListener("pointermove", (ev) => showTip(ev, String(y), [{ label: "Écart à 1961–1990", value: `${fmtSigned(an[y], 2)} °C` }]));
    d.addEventListener("pointerleave", hideTip);
    stripes.append(d);
  }
  const ma = ys.map((y, i) => {
    const w = ys.slice(Math.max(0, i - 9), i + 1).map((k) => an[k]);
    return { x: y, y: i >= 9 ? d3.mean(w) : null };
  });
  lineChart(document.getElementById("climat"), [
    { id: "a", label: "Écart annuel", color: "var(--neutral)", width: 1, points: ys.map((y) => ({ x: y, y: an[y] })) },
    { id: "m", label: "Moyenne sur 10 ans", color: "var(--s2)", points: ma },
  ], { height: 220, yZero: false, yFormat: (v) => `${fmtSigned(v)} °C`, valueFormat: (v) => `${fmtSigned(v, 2)} °C`, ref: { y: 0 }, endLabels: false });
  const recent = d3.mean(ys.filter((y) => y >= 2015), (y) => an[y]);
  document.getElementById("climat").after(el("p", { class: "takeaway",
    text: `Depuis 2015, il fait en moyenne ${fmt1(recent)} °C de plus à Berne qu'en 1961–1990 (normale : ${fmt1(sim.temperature_berne.normale_1961_1990)} °C).` }));

  const r = sim.rendement_ble;
  const pts = Object.entries(r).map(([y, v]) => ({ x: +y, y: v }));
  lineChart(document.getElementById("rendement"), [{ id: "b", label: "Rendement du blé", color: "var(--s1)", points: pts, markers: true }], {
    height: 260, yZero: true, yFormat: (v) => fmt1(v), valueFormat: (v) => `${fmt2(v)} t/ha`, endLabels: false, legend: false,
    yLabel: "t/ha", annotations: [{ x: 2003, label: "2003" }, { x: 2016, label: "2016" }, { x: 2021, label: "2021" }, { x: 2024, label: "2024" }],
  });
  dataTable(document.getElementById("card-rendement"), ["Année", "t/ha"], pts.slice().reverse().map((p) => [p.x, fmt2(p.y)]));
}
