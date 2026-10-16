/* Chapitre 1 : carte des communes / cantons et graphique « ciseaux ». */
/* global d3 */
import {
  el, fmtInt, fmt1, fmtPct, fmtSigned, showTip, dataTable, lineChart, mapChart, swissTopo,
  divergingScale, rampLegend, segmented, featureId,
} from "./lib.js";

const CANTON_NOMS = ["Zurich", "Berne", "Lucerne", "Uri", "Schwytz", "Obwald", "Nidwald", "Glaris", "Zoug", "Fribourg",
  "Soleure", "Bâle-Ville", "Bâle-Campagne", "Schaffhouse", "Appenzell Rh.-Ext.", "Appenzell Rh.-Int.", "Saint-Gall",
  "Grisons", "Argovie", "Thurgovie", "Tessin", "Vaud", "Valais", "Neuchâtel", "Genève", "Jura"];

const nearestYear = (ys, y) => ys.reduce((p, c) => (Math.abs(c - y) < Math.abs(p - y) ? c : p));

export async function carte(communes) {
  const topo = await swissTopo();
  const root = document.getElementById("carte");
  const side = document.getElementById("carte-side");
  const ctl = document.getElementById("carte-controls");
  const years = communes.annees;
  const cYears = communes.cantons.annees;
  const state = { niveau: "communes", year: years.at(-1), selected: null };
  const color = divergingScale(80);

  const serie = (id) => {
    if (state.niveau === "communes") {
      const c = communes.communes[id];
      return c ? { nom: c.n, years, f: c.f } : null;
    }
    const f = communes.cantons.fermes[id];
    return f ? { nom: CANTON_NOMS[id - 1], years: cYears, f } : null;
  };
  const at = (s, y) => s.f[s.years.indexOf(y)];
  const variation = (id) => {
    const s = serie(id);
    if (!s) return null;
    const a = at(s, 1975), b = at(s, nearestYear(s.years, state.year));
    return a ? (100 * (b - a)) / a : null;
  };

  // contrôles
  segmented(ctl, [["communes", "Communes"], ["cantons", "Cantons"]], state.niveau, (v) => {
    state.niveau = v; state.selected = null; draw();
  });
  const yearLbl = el("span", { class: "yearbadge", text: state.year });
  const slider = el("input", { type: "range", min: 0, max: years.length - 1, step: 1, value: years.length - 1, "aria-label": "Année" });
  slider.addEventListener("input", () => { state.year = years[+slider.value]; yearLbl.textContent = state.year; api.recolor(); updateSide(); });
  let timer = null;
  const play = el("button", { class: "play", type: "button", text: "▶ Animer" });
  play.addEventListener("click", () => {
    if (timer) { clearInterval(timer); timer = null; play.textContent = "▶ Animer"; return; }
    let i = +slider.value >= years.length - 1 ? 0 : +slider.value;
    play.textContent = "❚❚ Pause";
    timer = setInterval(() => {
      slider.value = i; slider.dispatchEvent(new Event("input"));
      if (++i >= years.length) { clearInterval(timer); timer = null; play.textContent = "▶ Animer"; }
    }, 450);
  });
  ctl.append(el("label", {}, [document.createTextNode("1975 →"), slider, yearLbl]), play);

  rampLegend(document.getElementById("carte-legend"), {
    colors: [-80, -40, 0, 40, 80].map(color), left: "−80 % et moins", right: "+80 %",
  });

  let api;
  const draw = () => {
    const holder = el("div");
    root.replaceChildren(holder);
    api = mapChart(holder, topo, {
      layer: state.niveau === "communes" ? "municipalities" : "cantons",
      ariaLabel: "Carte de la variation du nombre de fermes depuis 1975",
      fill: (id) => { const v = variation(id); return v == null ? null : color(v); },
      onHover: (ev, f) => {
        const id = featureId(f), s = serie(id);
        if (!s) return showTip(ev, "Commune", [{ label: "Pas de données", value: "–" }]);
        const y = nearestYear(s.years, state.year);
        showTip(ev, s.nom, [
          { label: "Fermes en 1975", value: fmtInt(at(s, 1975) ?? 0) },
          { label: `Fermes en ${y}`, value: fmtInt(at(s, y) ?? 0) },
          { label: "Variation", value: fmtPct(variation(id)) },
        ]);
      },
      onClick: (f) => { state.selected = featureId(f); updateSide(); },
    });
    updateSide();
    table();
  };

  const updateSide = () => {
    side.replaceChildren();
    const s = state.selected != null ? serie(state.selected) : null;
    if (!s) {
      const ch = communes.cantons;
      const tot = (y) => d3.sum(Object.values(ch.fermes), (f) => f[ch.annees.indexOf(nearestYear(ch.annees, y))]);
      const a = tot(1975), b = tot(state.year);
      side.append(
        el("h4", { text: "Suisse" }),
        el("div", { class: "big", text: fmtSigned((100 * (b - a)) / a) + " %" }),
        el("p", { text: `${fmtInt(a)} fermes en 1975, ${fmtInt(b)} en ${nearestYear(ch.annees, state.year)}.` }),
        el("p", { text: "Cliquez sur une commune ou un canton pour voir son évolution." }),
      );
      return;
    }
    const y = nearestYear(s.years, state.year);
    side.append(
      el("h4", { text: s.nom }),
      el("div", { class: "big", text: variation(state.selected) == null ? "–" : fmtSigned(variation(state.selected)) + " %" }),
      el("p", { text: `${fmtInt(at(s, 1975) ?? 0)} fermes en 1975, ${fmtInt(at(s, y) ?? 0)} en ${y}.` }),
    );
    const spark = el("div", { class: "chart" });
    side.append(spark);
    lineChart(spark, [{ id: "f", label: "Fermes", color: "var(--s1)", area: true,
      points: s.years.map((yy, i) => ({ x: yy, y: s.f[i] })) }],
    { height: 150, endLabels: false, legend: false, yFormat: fmtInt, marginLeft: 40, title: (x) => `${s.nom}, ${x}` });
  };

  const table = () => {
    const ch = communes.cantons;
    const rows = Object.entries(ch.fermes).map(([id, f]) => {
      const a = f[ch.annees.indexOf(1975)], b = f.at(-1);
      return [CANTON_NOMS[id - 1], fmtInt(a), fmtInt(b), fmtPct((100 * (b - a)) / a)];
    });
    dataTable(document.getElementById("carte-table"), ["Canton", "Fermes 1975", `Fermes ${ch.annees.at(-1)}`, "Variation"], rows,
      "Voir les données par canton");
  };
  draw();
}

export function ciseaux(s) {
  const yrs = s.annees;
  const base = (arr) => arr[yrs.indexOf(1985)];
  const idx = (arr) => yrs.map((y, i) => ({ x: y, y: arr[i] == null ? null : (100 * arr[i]) / base(arr) }));
  const vol = s.production_volume;
  const series = [
    { id: "prod", label: "Production (volume)", color: "var(--s1)",
      points: Object.entries(vol).map(([y, v]) => ({ x: +y, y: (100 * v) / vol[1985] })) },
    { id: "sau", label: "Surface agricole", color: "var(--s3)", points: idx(s.sau) },
    { id: "taille", label: "Taille moyenne", color: "var(--s4)", points: idx(s.ha_par_ferme) },
    { id: "fermes", label: "Fermes", color: "var(--s2)", points: idx(s.fermes) },
  ];
  const fmtI = (v) => fmt1(v);
  lineChart(document.getElementById("ciseaux"), series, {
    height: 360, yZero: true, yFormat: d3.format("d"), valueFormat: fmtI, endValue: false,
    ref: { y: 100 }, title: (x) => `${x} (indice 1985 = 100)`,
    ariaLabel: "Indice du nombre de fermes, de la surface, de la taille moyenne et de la production",
  });
  const last = yrs.length - 1;
  const vLast = Object.keys(vol).at(-1);
  document.getElementById("ciseaux-takeaway").textContent =
    `Depuis 1985, le nombre de fermes a baissé de ${fmt1(100 - (100 * s.fermes[last]) / base(s.fermes))} %, alors que la surface agricole n'a reculé que de ${fmt1(100 - (100 * s.sau[last]) / base(s.sau))} % et que la production en volume a progressé de ${fmt1((100 * vol[vLast]) / vol[1985] - 100)} %. ` +
    `Une ferme moyenne cultive aujourd'hui ${fmt1(s.ha_par_ferme[last])} ha, contre ${fmt1(s.ha_par_ferme[0])} ha en 1975.`;
  dataTable(document.getElementById("card-ciseaux"), ["Année", "Fermes", "Surface (ha)", "ha/ferme", "Production (Mio CHF 2010)"],
    yrs.map((y, i) => [y, fmtInt(s.fermes[i]), fmtInt(s.sau[i]), fmt1(s.ha_par_ferme[i]), vol[y] ? fmtInt(vol[y]) : "–"]));
}
