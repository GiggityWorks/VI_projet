/* Acte II · Alerter (menaces potentielles) : réchauffement (article), cultures de demain, effet miroir (Italie), assiette sans importations. */
/* global d3 */
import { el, fmtInt, fmt1, fmtPct, fmtSigned, showTip, hideTip, legend, rampLegend, dataTable, responsive, divergingScale } from "./lib.js";

const pct = (a, b) => (100 * (b - a)) / a;

/* ---------------- 1. réchauffement : un article, illustré par les bandes de réchauffement ---------------- */
export function climat(c) {
  const an = c.anomalie_suisse;
  const ys = Object.keys(an).map(Number).sort((a, b) => a - b);
  const color = divergingScale(3);
  const stripes = document.getElementById("stripes");
  // l'échelle divergente porte le rouge sur les valeurs négatives : on inverse le signe pour que chaud = rouge
  for (const y of ys) {
    const d = el("div", { style: `background:${color(-an[y])}` });
    d.addEventListener("pointermove", (ev) => showTip(ev, String(y), [{ label: `Écart à ${c.reference}`, value: `${fmtSigned(an[y], 1)} °C` }]));
    d.addEventListener("pointerleave", hideTip);
    stripes.append(d);
  }
  rampLegend(document.getElementById("stripes-legend"), { colors: [color(3), color(0), color(-3)], left: "−3 °C", right: "+3 °C" });
  document.getElementById("stripes-caption").textContent =
    `Une bande par année, de ${ys[0]} à ${ys.at(-1)}. La couleur donne l'écart de température de la Suisse à la moyenne de 1871–1900, avant le gros du réchauffement : bleu = plus froid, rouge = plus chaud.`;
  const recent = d3.mean(ys.filter((y) => y >= 2015), (y) => an[y]);
  const record = ys.reduce((a, b) => (an[b] > an[a] ? b : a));
  document.getElementById("climat-article").append(
    el("p", { class: "lede", text: `+${fmt1(recent)} °C en Suisse sur 2015–${ys.at(-1)} par rapport à 1871–1900. Sur la même période, la moyenne mondiale a monté environ deux fois moins (MétéoSuisse) : les terres se réchauffent plus vite que les océans.` }),
    el("p", { text: `Année record : ${record} (${fmtSigned(an[record], 1)} °C). Pour l'agriculture : moins d'eau, plus de stress pour les cultures et le bétail, des récoltes plus irrégulières.` }),
  );
  dataTable(document.getElementById("card-climat"), ["Année", `Écart à ${c.reference} (°C)`], ys.slice().reverse().map((y) => [y, fmtSigned(an[y], 2)]));
}

/* ---------------- 2. cultures de demain ---------------- */
export function cultures(c) {
  const node = document.getElementById("cultures");
  const side = document.getElementById("cultures-side");
  const ctl = document.getElementById("cultures-controls");
  const REF = "1981-2010", NOW = "2015-2025";
  // été (juin–août) : les valeurs CH2018 citées (+2,5 à +4,5 °C) sont estivales
  const state = { station: "Berne", saison: "jun_aou", delta: 2.5 };
  const sel = el("select", { "aria-label": "Station" }, Object.keys(c.saisons).map((s) => el("option", { value: s, text: s })));
  sel.addEventListener("change", () => { state.station = sel.value; update(); });
  ctl.append(el("label", {}, [document.createTextNode("Station"), sel]));
  const out = el("span", { class: "yearbadge", style: "min-width:4.6em" });
  const slider = el("input", { type: "range", min: 0, max: 5, step: 0.1, value: state.delta, "aria-label": `Réchauffement par rapport à ${REF}` });
  slider.addEventListener("input", () => { state.delta = +slider.value; update(); });
  ctl.append(el("label", {}, [document.createTextNode(`Réchauffement de l'été par rapport à ${REF.replace("-", "–")}`), slider, out]));

  const T = (periode, st = state.station) => c.saisons[st][state.saison][periode];
  const bilan = (liste, sg, pl, vSg, vPl) => (liste.length === 0
    ? el("span", { text: `Aucune ${sg} ne ${vSg}`.replace("ne y entre", "n'y entre") + "." })
    : el("span", {}, [el("b", { text: `${liste.length} ${liste.length > 1 ? pl : sg}` }),
      document.createTextNode(` ${liste.length > 1 ? vPl : vSg} : ${liste.map((x) => x.nom.toLowerCase()).join(", ")}.`)]));
  const statut = (cr, t) => (t < cr.opt[0] ? "froid" : t > cr.opt[1] ? "chaud" : "ok");
  const COL = { froid: "var(--cool)", ok: "var(--ok)", chaud: "var(--warm)" };
  const LIB = { froid: "trop frais", ok: "optimal", chaud: "trop chaud" };
  const groups = [["Cultivées en Suisse aujourd'hui", c.cultures.filter((x) => x.suisse)], ["Cultures du Sud", c.cultures.filter((x) => !x.suisse)]]
    .map(([t, l]) => [t, l.slice().sort((a, b) => a.opt[0] + a.opt[1] - b.opt[0] - b.opt[1])]);
  legend(node.parentElement, [{ label: "Trop frais", color: COL.froid }, { label: "Plage optimale", color: COL.ok }, { label: "Trop chaud", color: COL.chaud }]);

  const holder = el("div");
  node.append(holder);
  const render = responsive(holder, (W) => {
    holder.replaceChildren();
    const tNow = T(NOW), tFut = T(REF) + state.delta;
    const narrow = W < 520;
    const rowH = 22, gap = 30, m = { top: 46, right: narrow ? 10 : 90, bottom: 26, left: narrow ? 118 : 160 };
    const n = groups.reduce((s, [, l]) => s + l.length, 0);
    const H = m.top + m.bottom + n * rowH + groups.length * gap, w = W - m.left - m.right;
    const x = d3.scaleLinear().domain([5, 36]).range([0, w]).clamp(true);
    const svg = d3.select(holder).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img")
      .attr("aria-label", "Plages de température optimales des cultures et température de la saison de végétation");
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    const plotH = H - m.top - m.bottom;
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${plotH})`)
      .call(d3.axisBottom(x).tickValues(narrow ? [10, 20, 30] : d3.range(5, 36, 5)).tickFormat((v) => `${v} °C`).tickSize(-plotH))
      .call((s) => s.select(".domain").remove()).call((s) => s.selectAll(".tick line").attr("class", "grid"));
    let yy = 0;
    for (const [titre, liste] of groups) {
      yy += gap;
      g.append("text").attr("x", -m.left).attr("y", yy - 9).attr("class", "label-ink").style("font-size", "13px").text(titre);
      for (const cr of liste) {
        const s = statut(cr, tFut), cy = yy + rowH / 2;
        g.append("rect").attr("x", x(cr.opt[0])).attr("y", cy - 6).attr("width", x(cr.opt[1]) - x(cr.opt[0])).attr("height", 12).attr("rx", 4)
          .style("fill", COL[s]).style("stroke", "var(--surface)").style("stroke-width", 1);
        g.append("text").attr("x", -8).attr("y", cy).attr("dy", "0.35em").attr("text-anchor", "end").attr("class", "label-2").style("font-size", "12px").text(cr.nom);
        if (!narrow) g.append("text").attr("x", w + 8).attr("y", cy).attr("dy", "0.35em").attr("class", "label-2").style("font-size", "12px").text(LIB[s]);
        g.append("rect").attr("x", -m.left).attr("y", yy).attr("width", W).attr("height", rowH).style("fill", "transparent")
          .on("pointermove", (ev) => showTip(ev, `${cr.nom} (${cr.latin})`, [
            { label: "Plage optimale", value: `${cr.opt[0]}–${cr.opt[1]} °C` },
            { label: `Aujourd'hui (${fmt1(tNow)} °C)`, value: LIB[statut(cr, tNow)] }, { label: `Demain (${fmt1(tFut)} °C)`, value: LIB[s] }]))
          .on("pointerleave", hideTip);
        yy += rowH;
      }
    }
    // deux lignes d'étiquettes : elles ne se superposent jamais, même quand les deux températures sont proches
    for (const [t, lab, dash, yT] of [[tNow, `Aujourd'hui ${fmt1(tNow)} °C`, null, -28], [tFut, `Demain ${fmt1(tFut)} °C`, "5 4", -12]]) {
      g.append("line").attr("x1", x(t)).attr("x2", x(t)).attr("y1", yT + 4).attr("y2", plotH).style("stroke", "var(--ink)").style("stroke-width", 1.5).style("stroke-dasharray", dash);
      // texte du côté opposé à l'autre ligne, pour ne pas la croiser
      const other = t === tNow ? tFut : tNow;
      const right = t < other || x(t) > w - 110;
      g.append("text").attr("x", x(t) + (right ? -4 : 4)).attr("y", yT).attr("text-anchor", right ? "end" : "start").attr("class", "label-ink").style("font-size", "12px").text(lab);
    }
  });

  const update = () => {
    out.textContent = `+${fmt1(state.delta)} °C`;
    render();
    const tNow = T(NOW), tFut = T(REF) + state.delta;
    const sortent = c.cultures.filter((cr) => cr.suisse && statut(cr, tNow) === "ok" && statut(cr, tFut) !== "ok");
    const entrent = c.cultures.filter((cr) => !cr.suisse && statut(cr, tNow) !== "ok" && statut(cr, tFut) === "ok");
    const analog = Object.keys(c.saisons).filter((s) => s !== state.station)
      .map((s) => ({ s, d: Math.abs(T(NOW, s) - tFut) })).sort((a, b) => a.d - b.d)[0];
    side.replaceChildren(
      el("h4", { text: `Été à ${state.station}` }),
      el("div", { class: "big", text: `${fmt1(tFut)} °C` }),
      el("p", { text: `aujourd'hui : ${fmt1(tNow)} °C` + (analog.d <= 0.6 ? ` · demain, le climat de ${analog.s}` : "") }),
      el("div", { class: "status" }, [
        bilan(sortent, "culture actuelle", "cultures actuelles", "sort de son optimum", "sortent de leur optimum"),
        bilan(entrent, "culture du Sud", "cultures du Sud", "y entre", "y entrent"),
      ]),
    );
  };
  update();
  dataTable(document.getElementById("card-cultures"), ["Culture", "Nom latin", "Optimum (°C)", "Cultivée en Suisse"],
    c.cultures.map((cr) => [cr.nom, cr.latin, `${cr.opt[0]}–${cr.opt[1]}`, cr.suisse ? "oui" : "non"]));
}

/* ---------------- 3. effet miroir : avant / après en Sicile + rendements de l'Italie en 2023 et 2024 ---------------- */
export function miroir(r) {
  // comparateur avant / après
  const range = document.getElementById("compare-range"), top = document.getElementById("compare-top"), handle = document.getElementById("compare-handle");
  const set = () => { top.style.clipPath = `inset(0 ${100 - range.value}% 0 0)`; handle.style.left = `${range.value}%`; };
  range.addEventListener("input", set);
  set();

  const A0 = "2023", A1 = "2024";
  const rows = ["ble", "orge", "mais", "olives", "tomates", "raisin"].filter((k) => r.produits[k]?.pays.Italie)
    .map((k) => { const P = r.produits[k], it = P.pays.Italie.rendement; return { lib: P.libelle, unite: P.unite, a: it[A0], b: it[A1], d: pct(it[A0], it[A1]) }; })
    .filter((d) => d.a != null && d.b != null);
  const COL = { [A0]: "var(--neutral)", [A1]: "var(--s2)" };
  const node = document.getElementById("miroir-italie");
  const holder = el("div");
  node.append(holder);
  legend(node, [{ label: A0, color: COL[A0] }, { label: A1, color: COL[A1] }]);
  // unités différentes : chaque culture est rapportée à son rendement 2023 (= 100)
  responsive(holder, (W) => {
    holder.replaceChildren();
    const rowH = 40, m = { top: 6, right: 70, bottom: 22, left: 120 };
    const H = m.top + m.bottom + rowH * rows.length, w = W - m.left - m.right;
    const x = d3.scaleLinear().domain([0, d3.max(rows, (d) => Math.max(100, (100 * d.b) / d.a))]).nice().range([0, w]);
    const y = d3.scaleBand().domain(rows.map((d) => d.lib)).range([0, rowH * rows.length]).padding(0.2);
    const bh = y.bandwidth() / 2;
    const svg = d3.select(holder).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", `Rendements en Italie, ${A0} et ${A1}`);
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${rowH * rows.length})`)
      .call(d3.axisBottom(x).ticks(4).tickFormat((v) => (v === 100 ? `${A0} = 100` : v)).tickSize(-rowH * rows.length))
      .call((sl) => sl.select(".domain").remove()).call((sl) => sl.selectAll(".tick line").attr("class", "grid"));
    for (const d of rows) {
      const f = (v) => `${fmt1(v)} ${d.unite}`;
      const tip = (ev) => showTip(ev, `${d.lib}, Italie`, [{ label: A0, value: f(d.a), color: COL[A0] }, { label: A1, value: f(d.b), color: COL[A1] },
        { label: "Évolution", value: `${fmtSigned(d.d, 1)} %` }]);
      g.append("rect").attr("x", 0).attr("y", y(d.lib)).attr("width", x(100)).attr("height", bh).style("fill", COL[A0]);
      g.append("rect").attr("x", 0).attr("y", y(d.lib) + bh).attr("width", x((100 * d.b) / d.a)).attr("height", bh).style("fill", COL[A1]);
      g.append("text").attr("x", -8).attr("y", y(d.lib) + bh).attr("dy", "0.35em").attr("text-anchor", "end").attr("class", "label-ink").style("font-size", "12px").text(d.lib);
      g.append("text").attr("x", Math.max(x(100), x((100 * d.b) / d.a)) + 6).attr("y", y(d.lib) + bh).attr("dy", "0.35em")
        .attr("class", d.d < 0 ? "label-ink" : "label-2").style("font-size", "12px").text(`${fmtSigned(d.d, 1)} %`);
      g.append("rect").attr("x", -m.left).attr("y", y(d.lib)).attr("width", W).attr("height", y.bandwidth()).style("fill", "transparent")
        .on("pointermove", tip).on("pointerleave", hideTip);
    }
  });
  const baisses = rows.filter((d) => d.d < 0);
  const pire = rows.reduce((a, b) => (b.d < a.d ? b : a));
  document.getElementById("miroir-takeaway").textContent =
    `En ${A1}, le rendement a baissé pour ${baisses.length} cultures sur ${rows.length} dans toute l'Italie, jusqu'à ${fmtSigned(pire.d, 1)} % (${pire.lib.toLowerCase()}).`;
  dataTable(document.getElementById("card-miroir"), ["Culture", "Unité", A0, A1, "Évolution (%)"],
    rows.map((d) => [d.lib, d.unite, fmt1(d.a), fmt1(d.b), fmtSigned(d.d, 1)]));
}

/* ---------------- 4. risques géopolitiques : l'assiette sans importations ---------------- */
const REPAS = 700; // kcal : un tiers du seuil humanitaire de 2 100 kcal par jour
export function assiette(a) {
  const ctl = document.getElementById("assiette-controls");
  const plate = document.getElementById("plate");
  const side = document.getElementById("assiette-side");
  const K = a.kcal_annee, own = a.taa_net, feed = a.taa_brut - a.taa_net, imp = 100 - a.taa_brut;
  const state = { r: 0 };
  const out = el("span", { class: "yearbadge", style: "min-width:3.4em" });
  const slider = el("input", { type: "range", min: 0, max: 100, step: 5, value: 0, "aria-label": "Baisse des importations en %" });
  slider.addEventListener("input", () => { state.r = +slider.value; update(); });
  ctl.append(el("label", {}, [document.createTextNode("Baisse des importations"), slider, out]));
  const quick = el("span", { class: "seg" });
  for (const [v, l] of [[0, "Scénario actuel"], [50, "Importations −50 %"], [100, "Frontières fermées"]]) {
    quick.append(el("button", { type: "button", text: l, onclick: () => { state.r = v; slider.value = v; update(); } }));
  }
  ctl.append(quick);

  const COL = { own: "var(--s1)", feed: "var(--s3)", imp: "var(--s2)" };
  legend(document.getElementById("assiette-legend"), [
    { label: `Produit en Suisse avec des ressources suisses (${fmtPct(own, 1)})`, color: COL.own },
    { label: `Produit en Suisse avec des aliments importés pour le bétail (${fmtPct(feed, 1)})`, color: COL.feed },
    { label: `Importé (${fmtPct(imp, 1)})`, color: COL.imp },
    { label: "Part perdue", color: "var(--neutral-2)" },
  ]);

  // l'assiette : un disque partagé selon l'origine des calories ; les parts perdues restent en creux
  const S = 300, R = S / 2, rIn = R * 0.82;
  const svg = d3.select(plate).append("svg").attr("viewBox", `0 0 ${S} ${S}`).attr("role", "img")
    .attr("aria-label", "Assiette suisse : part produite en Suisse et part importée");
  const g = svg.append("g").attr("transform", `translate(${R},${R})`);
  g.append("circle").attr("r", R - 1).style("fill", "var(--surface)").style("stroke", "var(--ink)").style("stroke-width", 2);
  g.append("circle").attr("r", rIn + 4).style("fill", "none").style("stroke", "var(--grid)").style("stroke-width", 1.5);
  const arc = d3.arc().innerRadius(0).outerRadius(rIn);
  const slices = g.append("g");

  const kcalAt = (r) => (K * (own + (feed + imp) * (1 - r / 100))) / 100;
  const gauge = el("div", { class: "gauge" });
  const update = () => {
    const keep = 1 - state.r / 100;
    out.textContent = state.r ? `−${state.r} %` : "0 %";
    const parts = [
      { k: "own", v: own, plein: true }, { k: "feed", v: feed * keep, plein: true }, { k: "feed", v: feed * (1 - keep), plein: false },
      { k: "imp", v: imp * keep, plein: true }, { k: "imp", v: imp * (1 - keep), plein: false },
    ];
    const pie = d3.pie().sort(null).value((d) => d.v)(parts);
    slices.selectAll("path").data(pie).join("path").attr("d", arc)
      .style("fill", (d) => (d.data.plein ? COL[d.data.k] : "var(--neutral-2)")).style("fill-opacity", (d) => (d.data.plein ? 1 : 0.35))
      .style("stroke", "var(--surface)").style("stroke-width", 1.5);
    const kcal = kcalAt(state.r);
    side.replaceChildren(
      el("div", { class: "hero-num", text: fmt1(kcal / REPAS) }),
      el("div", { class: "hero-label", text: `repas par personne et par jour (${fmtInt(kcal)} kcal ; aujourd'hui : ${fmt1(K / REPAS)} repas)` }),
      gauge,
    );
    drawGauge(kcal);
  };
  const drawGauge = (kcal) => {
    gauge.replaceChildren();
    const W = Math.max(220, gauge.clientWidth || 320), H = 74;
    const x = d3.scaleLinear().domain([0, 3600]).range([0, W - 10]);
    const sv = d3.select(gauge).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img")
      .attr("aria-label", `${fmt1(kcal / REPAS)} repas par jour comparés au seuil humanitaire de 3 repas`);
    sv.append("rect").attr("x", 0).attr("y", 22).attr("width", x(3600)).attr("height", 14).style("fill", "var(--grid)");
    sv.append("rect").attr("x", 0).attr("y", 22).attr("width", x(kcal)).attr("height", 14)
      .style("fill", kcal < a.seuil_humanitaire ? "var(--bad)" : "var(--s1)");
    for (const [v, lab, yT, anchor] of [[a.seuil_humanitaire, "Seuil humanitaire : 3 repas", 10, "middle"], [K, `Aujourd'hui : ${fmt1(K / REPAS)}`, 58, "end"]]) {
      sv.append("line").attr("x1", x(v)).attr("x2", x(v)).attr("y1", 16).attr("y2", 44).style("stroke", "var(--ink)").style("stroke-width", 1.5);
      sv.append("text").attr("x", x(v)).attr("y", yT).attr("text-anchor", anchor).text(lab);
    }
    if (kcal < a.seuil_humanitaire) sv.append("text").attr("x", 0).attr("y", 72).style("fill", "var(--ink)").style("font-weight", 600).text("⚠ Sous le seuil humanitaire");
  };
  update();
  let lastW = 0;
  new ResizeObserver(() => {
    const w = gauge.clientWidth;
    if (w && Math.abs(w - lastW) > 4) { lastW = w; drawGauge(kcalAt(state.r)); }
  }).observe(document.getElementById("card-assiette"));
  document.getElementById("assiette-takeaway").textContent =
    `Frontières fermées, la production suisse fournirait environ ${fmt1(kcalAt(100) / REPAS)} repas par personne et par jour, ` +
    `moins que les 3 repas du seuil humanitaire. Il faudrait réorganiser la production (moins de bétail, plus de cultures pour l'alimentation humaine) et puiser dans les réserves obligatoires.`;
  dataTable(document.getElementById("card-assiette"), ["Baisse des importations", "Repas / personne / jour", "kcal / personne / jour", "Part de l'assiette actuelle"],
    [0, 25, 50, 75, 100].map((r) => [`−${r} %`, fmt1(kcalAt(r) / REPAS), fmtInt(kcalAt(r)), fmtPct(own + (feed + imp) * (1 - r / 100))]));
}
