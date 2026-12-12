/* Acte IV · Décider (projection : scénarios futurs) : simulateur à trois leviers (climat, aliments pour bétail importables, technologie) + population. */
/* global d3 */
import { el, fmtInt, fmt1, fmtPct, fmtSigned, dataTable, lineChart } from "./lib.js";

/**
 * Modèle illustratif (pas une prévision), année de base t0 = 2023 :
 *   SAU(t)     = SAU(t0) − tendance de perte × (t − t0)
 *   rendement  = (1 + tendance + technologie + climat)^(t−t0)
 *   brut(t)    = brut(t0) × SAU(t)/SAU(t0) × rendement × Pop(t0)/Pop(t) ; idem pour net(t)
 *   taux(t)    = net(t) + [brut(t) − net(t)] × part des aliments pour bétail encore importables
 *   kcal en autarcie(t) = net(t) × consommation actuelle / 100 (production suisse sans intrants importés, par habitant)
 */
export function simulateur(sim, structure, assiette) {
  const ctl = document.getElementById("sim-controls");
  const result = document.getElementById("sim-result");
  const chart = document.getElementById("sim-chart");
  const assumptions = document.getElementById("sim-assumptions");
  const presetBox = document.getElementById("sim-presets");
  const Y0 = sim.annee_base, Y1 = 2055;
  const pop0 = structure.population[Y0];
  const K0 = assiette.kcal_annee, SEUIL = assiette.seuil_humanitaire;
  const vol = structure.production_volume;
  const tendance = +(100 * ((vol[2025] / vol[2000]) ** (1 / 25) - 1)).toFixed(1); // croissance du volume 2000–2025, %/an

  const BASE = { scenario: "A — référence", climat: 0, feed: 100, tech: 0 };
  const PRESETS = [
    ["tendances", "Tendances actuelles", {}, `Rien ne change : ${fmtInt(sim.sau_tendance_ha_an)} ha de surface agricole perdus par an, rendements +${fmt1(tendance)} %/an.`],
    ["climat", "Choc climatique", { climat: -0.5 }, "Comme dans les pays du Sud : chaleur et manque d'eau font reculer les rendements de 0,5 % par an."],
    ["imports", "Rupture des importations", { feed: 0 }, "Un conflit coupe les importations d'aliments pour le bétail : seule compte la production issue de ressources suisses."],
    ["investir", "Investir dans la technologie", { tech: 0.4 }, "La modernisation ajoute +0,4 % de rendement par an. Hypothèse à discuter."],
  ];
  const state = { ...BASE };
  const inputs = {};

  // préréglages
  const desc = el("p", { class: "sub", style: "margin:8px 0 0;max-width:none" });
  const pbtns = el("div", { class: "seg wrap-seg", role: "group", "aria-label": "Scénarios préréglés" });
  const setPreset = (id) => {
    const p = PRESETS.find((x) => x[0] === id);
    Object.assign(state, BASE, p[2]);
    for (const b of pbtns.children) b.setAttribute("aria-pressed", String(b.dataset.id === id));
    desc.textContent = p[3];
    syncInputs();
    update();
  };
  for (const [id, label] of PRESETS) pbtns.append(el("button", { type: "button", "data-id": id, text: label, onclick: () => setPreset(id) }));
  presetBox.append(el("label", {}, [document.createTextNode("Scénario")]), pbtns);
  presetBox.after(desc);
  const custom = () => {
    for (const b of pbtns.children) b.setAttribute("aria-pressed", "false");
    desc.textContent = "Scénario personnalisé.";
  };

  const slider = (key, label, min, max, step, format, hint) => {
    const out = el("output", { text: format(state[key]) });
    const input = el("input", { type: "range", min, max, step, value: state[key], "aria-label": label });
    input.addEventListener("input", () => { state[key] = +input.value; out.textContent = format(state[key]); custom(); update(); });
    inputs[key] = { input, out, format };
    ctl.append(el("div", { class: "ctl" }, [el("label", {}, [document.createTextNode(label), out]), input, el("div", { class: "hint", text: hint })]));
  };
  slider("climat", "Effet du climat sur les rendements", -1, 0, 0.1, (v) => (v === 0 ? "aucun" : `${fmtSigned(v, 1)} %/an`), "Chaleur, sécheresse, nouveaux ravageurs.");
  slider("feed", "Aliments pour bétail importables", 0, 100, 10, (v) => `${v} %`, "0 % : rupture des importations liée à un conflit.");
  slider("tech", "Investissement technologique", 0, 1, 0.1, (v) => (v === 0 ? "aucun" : `+${fmt1(v)} %/an`), `Rendement supplémentaire, en plus de la tendance (+${fmt1(tendance)} %/an).`);
  const scen = el("select", { "aria-label": "Population de référence" }, Object.keys(sim.scenarios_population).sort().map((k) => el("option", { value: k, text: k })));
  scen.addEventListener("change", () => { state.scenario = scen.value; custom(); update(); });
  const p55 = (k) => sim.scenarios_population[k][Y1];
  ctl.append(el("div", { class: "ctl" }, [el("label", { text: "Population de référence (scénarios OFS)" }), scen,
    el("div", { class: "hint", text: `En ${Y1} : ${Object.keys(sim.scenarios_population).sort().map((k) => `${k.split(" ")[0]} ${fmt1(p55(k) / 1e6)} M`).join(" · ")}` })]));
  const syncInputs = () => {
    scen.value = state.scenario;
    for (const [k, { input, out, format }] of Object.entries(inputs)) { input.value = state[k]; out.textContent = format(state[k]); }
  };

  const project = (st) => {
    const pops = sim.scenarios_population[st.scenario];
    const perte = sim.sau_tendance_ha_an;
    const rows = [];
    for (let t = Y0; t <= Y1; t++) {
      const sau = Math.max(0, sim.sau_base - perte * (t - Y0));
      const pop = t === Y0 ? pop0 : pops[t];
      const f = (sau / sim.sau_base) * (1 + (tendance + st.tech + st.climat) / 100) ** (t - Y0) * (pop0 / pop);
      const brut = sim.taa_brut * f, net = sim.taa_net * f;
      rows.push({ t, brut, net, eff: net + (brut - net) * (st.feed / 100), pop, sau, autarcie: (K0 * net) / 100 });
    }
    return { rows, perte };
  };
  const update = () => {
    const { rows, perte } = project(state), ref = project(BASE).rows;
    const last = rows.at(-1), refL = ref.at(-1);
    result.replaceChildren(
      el("div", {}, [el("div", { class: "hero-num", text: fmtPct(last.eff) }),
        el("div", { class: "hero-label", text: `auto-approvisionnement en ${Y1} (${fmtSigned(last.eff - sim.taa_brut, 1)} pts par rapport à ${Y0} ; tendances actuelles : ${fmtPct(refL.eff)})` })]),
      el("div", {}, [el("div", { class: "mid-num", text: `${fmt1((last.eff / 100) * last.pop / 1e6)} M` }),
        el("div", { class: "hero-label", text: `personnes nourries par la production suisse, sur ${fmt1(last.pop / 1e6)} M d'habitants` })]),
      el("div", {}, [el("div", { class: "mid-num", text: `${fmtInt(last.autarcie)} kcal` }),
        el("div", { class: "hero-label", text: `par personne et par jour si les frontières fermaient en ${Y1}${last.autarcie < SEUIL ? ` (⚠ sous le seuil humanitaire de ${fmtInt(SEUIL)})` : ""}` })]),
    );
    const hist = Object.entries(sim.taa_historique.brut).map(([y, v]) => ({ x: +y, y: v }));
    lineChart(chart, [
      { id: "obs", label: "Observé (brut)", color: "var(--s1)", points: hist },
      { id: "ref", label: "Tendances actuelles", color: "var(--neutral)", dash: true, points: ref.map((r) => ({ x: r.t, y: r.eff })) },
      { id: "sc", label: "Votre scénario", color: "var(--s2)", dash: true, width: 2.5, points: rows.map((r) => ({ x: r.t, y: r.eff })) },
    ], { height: 320, yDomain: [0, 90], yFormat: (v) => `${v} %`, valueFormat: (v) => fmtPct(v, 1), endLabels: true,
      bands: [{ x0: Y0, x1: Y1, label: "Projection" }], title: (x) => `${x}`, ariaLabel: "Taux d'auto-approvisionnement observé et simulé" });
    assumptions.replaceChildren(
      el("p", { text: `Modèle illustratif, pas une prévision. La production suit la surface agricole (−${fmtInt(perte)} ha/an) et les rendements ; la consommation suit la population.` }),
      el("p", {}, el("code", { text: `taux(t) = taux(${Y0}) × SAU(t)/SAU(${Y0}) × (1 + tendance + technologie + climat)^(t−${Y0}) × Pop(${Y0})/Pop(t)` })),
      el("p", { text: `Valeurs de départ (${Y0}) : taux brut ${fmtPct(sim.taa_brut, 1)}, net ${fmtPct(sim.taa_net, 1)} (Agristat), surface agricole utile ${fmtInt(sim.sau_base)} ha (OFS), population ${fmt1(pop0 / 1e6)} M, ${fmtInt(K0)} kcal par personne et par jour (FAOSTAT). ` +
        "L'effet de l'investissement technologique est une hypothèse à discuter, pas une mesure. Non modélisés : réorganisation des cultures en cas de crise, réserves obligatoires, prix et commerce." }),
    );
    dataTable(document.getElementById("card-sim"), ["Année", "Taux (scénario)", "Taux brut", "Taux net", "Population", "SAU (ha)", "kcal en autarcie"],
      rows.filter((r) => r.t % 5 === 0 || r.t === Y0).map((r) => [r.t, fmtPct(r.eff, 1), fmtPct(r.brut, 1), fmtPct(r.net, 1), fmtInt(r.pop), fmtInt(r.sau), fmtInt(r.autarcie)]),
      "Voir les données simulées");
  };
  setPreset("tendances");
}
