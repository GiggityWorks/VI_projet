/* Acte IV · Décider (projection à 2055) : simulateur en taux net uniquement,
   scénarios préréglés, trois leviers (climat, intrants importés, technologie) et population OFS à 3 états. */
/* global d3 */
import { el, fmtInt, fmt1, fmtPct, fmtSigned, dataTable, lineChart } from "./lib.js";

/**
 * Modèle illustratif (pas une prévision), année de base t0 = 2023, taux net uniquement :
 *   SAU(t)     = SAU(t0) − tendance de perte × (t − t0)
 *   rendement  = (1 + tendance + technologie + climat)^(t−t0)
 *   intrants   = 1 − 0,15 × (1 − part_intrants_importés / 100)   (pour t > t0)
 *   net(t)     = net(t0) × SAU(t)/SAU(t0) × rendement × Pop(t0)/Pop(t) × intrants
 *   kcal(t)    = net(t) × consommation actuelle / 100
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
  const INTRANTS_CHOC = 0.15; // hypothèse illustrative : −15 % de production nette en cas de rupture totale d'intrants importés

  const BASE = { scenario: "A — référence", climat: 0, intrants: 100, tech: 0 };
  const PRESETS = [
    ["tendances", "Tendances actuelles", {}, `Rien ne change : −${fmtInt(sim.sau_tendance_ha_an)} ha/an de terres agricoles, rendements +${fmt1(tendance)} %/an.`],
    ["climat", "Choc climatique", { climat: -0.5 }, "Chaleur et sécheresse font reculer les rendements de 0,5 % par an."],
    ["imports", "Rupture des importations", { intrants: 0 }, "Un conflit coupe les intrants importés (engrais, carburant, semences) : −15 % sur la production nette."],
    ["investir", "Investir dans la technologie", { tech: 0.5 }, "La modernisation ajoute +0,5 % de rendement par an (hypothèse à discuter)."],
  ];
  const POP_OPTIONS = [
    { key: "C — bas", label: "Bas", pop: sim.scenarios_population["C — bas"][Y1] },
    { key: "A — référence", label: "Réf.", pop: sim.scenarios_population["A — référence"][Y1] },
    { key: "B — haut", label: "Haut", pop: sim.scenarios_population["B — haut"][Y1] },
  ];

  const state = { ...BASE };
  const inputs = {};

  // Scénarios préréglés
  const desc = el("p", { class: "sim-preset-desc" });
  const pbtns = el("div", { class: "seg wrap-seg", role: "group", "aria-label": "Scénarios préréglés" });
  const setPreset = (id) => {
    const p = PRESETS.find((x) => x[0] === id);
    Object.assign(state, BASE, p[2]);
    for (const b of pbtns.children) b.setAttribute("aria-pressed", String(b.dataset.id === id));
    desc.textContent = p[3];
    syncInputs();
    update();
  };
  for (const [id, label] of PRESETS) {
    pbtns.append(el("button", { type: "button", "data-id": id, text: label, onclick: () => setPreset(id) }));
  }
  presetBox.append(el("label", { text: "Scénario" }), pbtns);
  presetBox.after(desc);

  const custom = () => {
    for (const b of pbtns.children) b.setAttribute("aria-pressed", "false");
    desc.textContent = "Scénario personnalisé selon vos réglages ci-dessous.";
  };

  // Trois sliders
  const slider = (key, label, min, max, step, format, hint) => {
    const out = el("output", { text: format(state[key]) });
    const input = el("input", { type: "range", min, max, step, value: state[key], "aria-label": label });
    input.addEventListener("input", () => {
      state[key] = +input.value;
      out.textContent = format(state[key]);
      custom();
      update();
    });
    inputs[key] = { input, out, format };
    ctl.append(el("div", { class: "ctl" }, [
      el("label", {}, [document.createTextNode(label), out]),
      input,
      el("div", { class: "hint", text: hint }),
    ]));
  };
  slider("climat", "Effet du climat", -1, 0, 0.1, (v) => (v === 0 ? "aucun" : `${fmtSigned(v, 1)} %/an`), "Chaleur, sécheresse, ravageurs.");
  slider("intrants", "Intrants importés", 0, 100, 10, (v) => `${v} %`, "Engrais, carburant, semences (0 % = rupture).");
  slider("tech", "Investissement technologique", 0, 1, 0.1, (v) => (v === 0 ? "aucun" : `+${fmt1(v)} %/an`), `En plus de la tendance (+${fmt1(tendance)} %/an).`);

  // Population de référence : sélecteur à 3 états (scénarios OFS)
  const popSeg = el("div", { class: "seg sim-pop-seg", role: "group", "aria-label": "Population en 2055 (scénarios OFS)" });
  const popOut = el("output", { text: `${fmt1(sim.scenarios_population[state.scenario][Y1] / 1e6)} M` });
  for (const opt of POP_OPTIONS) {
    const btn = el("button", {
      type: "button",
      "data-key": opt.key,
      "aria-pressed": String(opt.key === state.scenario),
    }, [
      el("span", { class: "pop-lbl", text: opt.label }),
      el("span", { class: "pop-val", text: `${fmt1(opt.pop / 1e6)} M` }),
    ]);
    btn.addEventListener("click", () => {
      state.scenario = opt.key;
      syncInputs();
      custom();
      update();
    });
    popSeg.append(btn);
  }
  ctl.append(el("div", { class: "ctl" }, [
    el("label", {}, [document.createTextNode(`Population en ${Y1} (OFS)`), popOut]),
    popSeg,
    el("div", { class: "hint", text: "Scénarios démographiques OFS : bas (C), référence (A), haut (B)." }),
  ]));

  const syncInputs = () => {
    for (const [k, { input, out, format }] of Object.entries(inputs)) {
      input.value = state[k];
      out.textContent = format(state[k]);
    }
    popOut.textContent = `${fmt1(sim.scenarios_population[state.scenario][Y1] / 1e6)} M`;
    for (const b of popSeg.children) {
      b.setAttribute("aria-pressed", String(b.dataset.key === state.scenario));
    }
  };

  const project = (st) => {
    const pops = sim.scenarios_population[st.scenario];
    const perte = sim.sau_tendance_ha_an;
    const rows = [];
    for (let t = Y0; t <= Y1; t++) {
      const sau = Math.max(0, sim.sau_base - perte * (t - Y0));
      const pop = t === Y0 ? pop0 : pops[t];
      const fIntrants = t === Y0 ? 1 : 1 - INTRANTS_CHOC * (1 - st.intrants / 100);
      const f = (sau / sim.sau_base) * (1 + (tendance + st.tech + st.climat) / 100) ** (t - Y0) * (pop0 / pop) * fIntrants;
      const net = sim.taa_net * f;
      rows.push({ t, net, pop, sau, autarcie: (K0 * net) / 100 });
    }
    return { rows, perte };
  };

  const update = () => {
    const { rows, perte } = project(state);
    const ref = project(BASE).rows;
    const last = rows.at(-1);
    const sameAsBase = state.scenario === BASE.scenario && state.climat === BASE.climat && state.intrants === BASE.intrants && state.tech === BASE.tech;

    // Graphique en premier (élément central)
    const hist = Object.entries(sim.taa_historique.net).map(([y, v]) => ({ x: +y, y: v }));
    const series = [
      { id: "obs", label: "Observé (net)", color: "var(--s1)", points: hist },
      { id: "ref", label: "Tendances actuelles", color: "var(--neutral)", dash: true, points: ref.map((r) => ({ x: r.t, y: r.net })) },
    ];
    if (!sameAsBase) {
      series.push({ id: "sc", label: "Votre scénario", color: "var(--s2)", dash: true, width: 2.5, points: rows.map((r) => ({ x: r.t, y: r.net })) });
    } else {
      series[1].color = "var(--s2)";
      series[1].width = 2.5;
    }

    lineChart(chart, series, {
      height: 330,
      yDomain: [0, 80],
      yFormat: (v) => `${v} %`,
      valueFormat: (v) => fmtPct(v, 1),
      endLabels: true,
      bands: [{ x0: Y0, x1: Y1, label: `Projection (${Y1 - Y0} ans)` }],
      title: (x) => `${x}`,
      ariaLabel: "Taux d'auto-approvisionnement net observé et projeté jusqu'en 2055",
    });

    // Bandeau de chiffres secondaire, compact et de hauteur fixe (zéro saut de ligne)
    const kcalAlert = last.autarcie < SEUIL;
    result.replaceChildren(
      el("div", { class: "sim-stat" }, [
        el("div", { class: "sim-stat-val", text: fmtPct(last.net) }),
        el("div", { class: "sim-stat-lbl", text: `Auto-approvisionnement net (${Y1})` }),
        el("div", { class: "sim-stat-sub", text: `${fmtSigned(last.net - sim.taa_net, 1)} pts vs ${Y0}` }),
      ]),
      el("div", { class: "sim-stat" }, [
        el("div", { class: "sim-stat-val", text: `${fmt1((last.net / 100) * last.pop / 1e6)} M` }),
        el("div", { class: "sim-stat-lbl", text: "Habitants nourris (prod. suisse)" }),
        el("div", { class: "sim-stat-sub", text: `sur ${fmt1(last.pop / 1e6)} M d'habitants` }),
      ]),
      el("div", { class: `sim-stat${kcalAlert ? " is-low" : ""}` }, [
        el("div", { class: "sim-stat-val", text: `${fmtInt(last.autarcie)} kcal` }),
        el("div", { class: "sim-stat-lbl", text: "Par pers. / jour en autarcie" }),
        el("div", { class: "sim-stat-sub", text: `seuil humanitaire : ${fmtInt(SEUIL)} kcal` }),
      ]),
    );

    // Disclaimer et formule (taux net uniquement)
    assumptions.replaceChildren(
      el("p", { text: `Modèle illustratif, pas une prévision. La production nette suit la surface agricole (−${fmtInt(perte)} ha/an), les rendements et la disponibilité en intrants importés ; la consommation suit la population.` }),
      el("p", {}, el("code", { text: `taux_net(t) = taux_net(${Y0}) × SAU(t)/SAU(${Y0}) × (1 + tendance + technologie + climat)^(t−${Y0}) × Pop(${Y0})/Pop(t) × intrants` })),
      el("p", { text: `Valeurs de départ (${Y0}) : taux net ${fmtPct(sim.taa_net, 1)} (Agristat), surface agricole utile ${fmtInt(sim.sau_base)} ha (OFS), population ${fmt1(pop0 / 1e6)} M, ${fmtInt(K0)} kcal par personne et par jour (FAOSTAT). ` +
        "L'effet de la technologie et d'une rupture d'intrants (−15 % à 0 %) sont des hypothèses illustratives. Non modélisés : réorganisation des cultures en cas de crise, réserves obligatoires, prix et commerce." }),
    );

    dataTable(
      document.getElementById("card-sim"),
      ["Année", "Taux net (scénario)", "Population", "SAU (ha)", "kcal en autarcie"],
      rows.filter((r) => r.t % 5 === 0 || r.t === Y0).map((r) => [r.t, fmtPct(r.net, 1), fmtInt(r.pop), fmtInt(r.sau), fmtInt(r.autarcie)]),
      "Voir les données simulées"
    );
  };

  setPreset("tendances");
}
