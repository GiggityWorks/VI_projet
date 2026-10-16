/* Chapitre 2 : tailles, prix, écart producteur/consommateur, revenus, subventions, reprise, âges. */
/* global d3 */
import {
  el, fmtInt, fmt1, fmt2, fmtPct, fmtSigned, fmtCompact, showTip, hideTip, legend, dataTable, lineChart, responsive,
  yAxisGrid, xAxisYears, segmented, mapChart, swissTopo, featureId, sequentialScale, rampLegend,
} from "./lib.js";

const isDark = () => document.documentElement.dataset.theme === "dark"
  || (document.documentElement.dataset.theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);

/* ---------------- 2.1 classes de taille : aires empilées ---------------- */
export function tailles(t) {
  const node = document.getElementById("tailles");
  const ctl = document.getElementById("tailles-controls");
  const state = { canton: "Suisse", mode: "fermes" };
  const CLASSES = ["< 1 ha", "1–3 ha", "3–5 ha", "5–10 ha", "10–20 ha", "20–30 ha", "30–50 ha", "≥ 50 ha"];
  // rampe ordinale (bleu), du clair (petites fermes) au foncé (grandes fermes)
  const colors = isDark()
    ? ["#184f95", "#1c5cab", "#256abf", "#2a78d6", "#3987e5", "#6da7ec", "#9ec5f4", "#cde2fb"]
    : ["#86b6ef", "#6da7ec", "#5598e7", "#3987e5", "#2a78d6", "#256abf", "#1c5cab", "#0d366b"];

  const sel = el("select", { "aria-label": "Canton" }, Object.keys(t.cantons).map((c) => el("option", { value: c, text: c })));
  sel.addEventListener("change", () => { state.canton = sel.value; rerender(); });
  ctl.append(el("label", {}, [document.createTextNode("Canton"), sel]));
  segmented(ctl, [["fermes", "Nombre de fermes"], ["sau", "Part de la surface"]], state.mode, (v) => { state.mode = v; rerender(); });

  const holder = el("div");
  const leg = el("div");
  node.append(holder, leg);
  legend(leg, CLASSES.map((k, i) => ({ label: k, color: colors[i] })));

  const data = () => {
    const c = t.cantons[state.canton][state.mode];
    return t.annees.map((y, i) => {
      const row = { x: y };
      const tot = d3.sum(c, (s) => s[i] ?? 0);
      CLASSES.forEach((k, j) => { row[k] = state.mode === "sau" ? (tot ? (100 * (c[j][i] ?? 0)) / tot : 0) : (c[j][i] ?? 0); });
      return row;
    });
  };

  const takeaway = () => {
    const c = t.cantons[state.canton].fermes, a = t.annees;
    const i0 = a.indexOf(1975), i1 = a.length - 1;
    const small = (i) => d3.sum(c.slice(0, 4), (s) => s[i] ?? 0);
    document.getElementById("tailles-takeaway").textContent =
      `${state.canton} : les fermes de moins de 10 ha sont passées de ${fmtInt(small(i0))} en 1975 à ${fmtInt(small(i1))} en ${a[i1]}` +
      (small(i0) ? ` (${fmtSigned((100 * (small(i1) - small(i0))) / small(i0))} %)` : "") +
      `, celles de 50 ha et plus de ${fmtInt(c[7][i0] ?? 0)} à ${fmtInt(c[7][i1] ?? 0)}.`;
  };

  const rerender = responsive(holder, (W) => {
    holder.replaceChildren();
    const rows = data();
    const H = 340, m = { top: 12, right: W < 560 ? 12 : 84, bottom: 28, left: 56 };
    const w = W - m.left - m.right, h = H - m.top - m.bottom;
    const stack = d3.stack().keys(CLASSES)(rows);
    const x = d3.scaleLinear().domain(d3.extent(rows, (r) => r.x)).range([0, w]);
    const y = d3.scaleLinear().domain([0, state.mode === "sau" ? 100 : d3.max(stack.at(-1), (d) => d[1])]).nice().range([h, 0]);
    const svg = d3.select(holder).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img")
      .attr("aria-label", `Fermes par classe de taille, ${state.canton}`);
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    g.append("g").call(yAxisGrid, y, w, state.mode === "sau" ? (v) => `${v} %` : fmtCompact);
    g.append("g").call(xAxisYears, x, h, Math.floor(w / 80));
    g.append("g").selectAll("path").data(stack).join("path")
      .attr("d", d3.area().x((d) => x(d.data.x)).y0((d) => y(d[0])).y1((d) => y(d[1])))
      .style("fill", (d, i) => colors[i]).style("stroke", "var(--surface)").style("stroke-width", 1.5);
    if (W >= 560) {
      const lastI = rows.length - 1;
      g.append("g").selectAll("text").data(stack.filter((s) => y(s[lastI][0]) - y(s[lastI][1]) > 12)).join("text")
        .attr("x", w + 6).attr("y", (s) => (y(s[lastI][0]) + y(s[lastI][1])) / 2 + 4).attr("class", "label-2").text((s) => s.key);
    }
    const cross = g.append("line").attr("class", "crosshair").attr("y1", 0).attr("y2", h).style("opacity", 0);
    g.append("rect").attr("width", w).attr("height", h).style("fill", "transparent")
      .on("pointermove", (ev) => {
        const [mx] = d3.pointer(ev);
        const r = rows[d3.minIndex(rows, (d) => Math.abs(x(d.x) - mx))];
        cross.attr("x1", x(r.x)).attr("x2", x(r.x)).style("opacity", 1);
        showTip(ev, `${state.canton}, ${r.x}`, [...CLASSES].reverse().map((k) => ({
          label: k, value: state.mode === "sau" ? fmtPct(r[k], 1) : fmtInt(r[k]), color: colors[CLASSES.indexOf(k)],
        })));
      })
      .on("pointerleave", () => { cross.style("opacity", 0); hideTip(); });
    takeaway();
    dataTable(node, ["Année", ...CLASSES], rows.map((r) => [r.x, ...CLASSES.map((k) => (state.mode === "sau" ? fmt1(r[k]) : fmtInt(r[k])))]),
      `Voir les données (${state.canton})`);
  });
}

/* ---------------- 2.3a prix producteurs ---------------- */
export function prix(p) {
  const node = document.getElementById("prix");
  const ctl = document.getElementById("prix-controls");
  const state = { id: "vache" };
  const sel = el("select", { "aria-label": "Produit" }, p.produits.map((x) => el("option", { value: x.id, text: x.libelle })));
  sel.value = state.id;
  sel.addEventListener("change", () => { state.id = sel.value; draw(); });
  ctl.append(el("label", {}, [document.createTextNode("Produit"), sel]));

  const draw = () => {
    const x = p.produits.find((d) => d.id === state.id);
    // « 1991 » = moyenne 1990/92, puis série annuelle : on coupe la ligne pour ne pas inventer les années manquantes
    const pts = (o) => Object.entries(o).flatMap(([y, v]) => (+y === 1991 ? [{ x: 1991, y: v }, { x: 1992, y: null }] : [{ x: +y, y: v }]));
    const f = x.unite.includes("100 kg") ? fmt1 : fmt2;
    lineChart(node, [
      { id: "reel", label: `Prix réel (CHF ${p.ipc_reference})`, color: "var(--s1)", points: pts(x.reel), markers: true },
      { id: "nominal", label: "Prix nominal", color: "var(--neutral)", dash: true, points: pts(x.nominal) },
    ], { height: 320, yZero: true, valueFormat: (v) => `${f(v)} ${x.unite}`, yFormat: f, yLabel: x.unite,
      title: (y) => `${x.libelle}, ${y}${y === 1991 ? " (moy. 1990/92)" : ""}` });
    const ys = Object.keys(x.reel).map(Number);
    const y0 = ys[0], y1 = ys.at(-1);
    const chg = (100 * x.reel[y1]) / x.reel[y0] - 100;
    document.getElementById("prix-takeaway").textContent =
      `${x.libelle} : ${f(x.nominal[y0])} ${x.unite} en ${y0 === 1991 ? "1990/92" : y0}, ${f(x.nominal[y1])} en ${y1}. ` +
      `Corrigé de l'inflation, le prix a ${chg < 0 ? "baissé" : "augmenté"} de ${fmt1(Math.abs(chg))} %.`;
    dataTable(document.getElementById("card-prix"), ["Année", `Nominal (${x.unite})`, `Réel CHF ${p.ipc_reference}`],
      ys.map((y) => [y === 1991 ? "1990/92" : y, f(x.nominal[y]), f(x.reel[y])]));
  };
  draw();
}

/* ---------------- 2.3b écart producteur / consommateur : haltères ---------------- */
export function ecart(p) {
  const node = document.getElementById("ecart");
  const ctl = document.getElementById("ecart-controls");
  const years = Array.from(new Set(p.ecarts.flatMap((e) => Object.keys(e.annees).map(Number)))).sort();
  const state = { year: years.at(-1) };
  const sel = el("select", { "aria-label": "Année" }, years.slice().reverse().map((y) => el("option", { value: y, text: y })));
  sel.addEventListener("change", () => { state.year = +sel.value; rerender(); });
  ctl.append(el("label", {}, [document.createTextNode("Année"), sel]));
  const holder = el("div");
  node.append(holder);
  legend(node, [{ label: "Prix producteur", color: "var(--s1)" }, { label: "Prix en magasin", color: "var(--s2)" }]);

  const rerender = responsive(holder, (W) => {
    holder.replaceChildren();
    const rows = p.ecarts.map((e) => ({ ...e, v: e.annees[state.year] })).filter((e) => e.v)
      .sort((a, b) => a.v[0] / a.v[1] - b.v[0] / b.v[1]);
    const narrow = W < 560;
    const m = { top: 8, right: narrow ? 44 : 120, bottom: 28, left: narrow ? 8 : 190 };
    const rowH = narrow ? 48 : 34, H = m.top + m.bottom + rows.length * rowH;
    const w = W - m.left - m.right;
    const x = d3.scaleLinear().domain([0, d3.max(rows, (r) => r.v[1]) * 1.05]).nice().range([0, w]);
    const y = d3.scaleBand().domain(rows.map((r) => r.libelle)).range([0, rows.length * rowH]).padding(narrow ? 0 : 0.4);
    const svg = d3.select(holder).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img")
      .attr("aria-label", "Prix producteur et prix en magasin");
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${rows.length * rowH})`)
      .call(d3.axisBottom(x).ticks(5).tickFormat(fmt2).tickSize(-rows.length * rowH))
      .call((s) => s.select(".domain").remove()).call((s) => s.selectAll(".tick line").attr("class", "grid"));
    const r = g.selectAll("g.row").data(rows).join("g").attr("class", "row")
      .attr("transform", (d) => `translate(0,${y(d.libelle) + y.bandwidth() / 2})`);
    r.append("text").attr("x", narrow ? 0 : -10).attr("dy", narrow ? "-0.9em" : "0.35em").attr("text-anchor", narrow ? "start" : "end")
      .attr("class", "label-ink").style("font-weight", 500).text((d) => d.libelle);
    r.append("line").attr("x1", (d) => x(d.v[0])).attr("x2", (d) => x(d.v[1])).style("stroke", "var(--axis)").style("stroke-width", 2);
    r.append("circle").attr("cx", (d) => x(d.v[0])).attr("r", 6).style("fill", "var(--s1)").style("stroke", "var(--surface)").style("stroke-width", 2);
    r.append("circle").attr("cx", (d) => x(d.v[1])).attr("r", 6).style("fill", "var(--s2)").style("stroke", "var(--surface)").style("stroke-width", 2);
    r.append("text").attr("x", w + 10).attr("dy", "0.35em").attr("class", "label-2")
      .text((d) => (narrow ? fmtPct((100 * d.v[0]) / d.v[1]) : `${fmtPct((100 * d.v[0]) / d.v[1])} au producteur`));
    r.append("rect").attr("x", -m.left).attr("y", -rowH / 2).attr("width", W).attr("height", rowH).style("fill", "transparent")
      .on("pointermove", (ev, d) => showTip(ev, `${d.libelle}, ${state.year}`, [
        { label: "Prix producteur", value: `${fmt2(d.v[0])} ${d.unite}`, color: "var(--s1)" },
        { label: "Prix en magasin", value: `${fmt2(d.v[1])} ${d.unite}`, color: "var(--s2)" },
        { label: "Part du producteur", value: fmtPct((100 * d.v[0]) / d.v[1]) },
      ]))
      .on("pointerleave", hideTip);
    dataTable(node, ["Produit", "Prix producteur", "Prix magasin", "Unité", "Part producteur"],
      rows.map((d) => [d.libelle, fmt2(d.v[0]), fmt2(d.v[1]), d.unite, fmtPct((100 * d.v[0]) / d.v[1])]));
  });
}

/* ---------------- 2.3c revenus ---------------- */
export function revenus(r) {
  const R = r.regions;
  const pts = (o) => Object.entries(o).map(([y, v]) => ({ x: +y, y: v }));
  const sal = pts(r.salaire_median_annuel).filter((p) => p.x >= 2014);
  lineChart(document.getElementById("revenus"), [
    { id: "sal", label: "Salaire médian suisse", color: "var(--ink-2)", dash: true, points: sal, markers: true },
    { id: "plaine", label: "Plaine", color: "var(--s1)", points: pts(R["Région de plaine"].travail_par_uta) },
    { id: "collines", label: "Collines", color: "var(--s2)", points: pts(R["Région des collines"].travail_par_uta) },
    { id: "montagne", label: "Montagne", color: "var(--s3)", points: pts(R["Région de montagne"].travail_par_uta) },
  ], { height: 300, yZero: true, yFormat: fmtCompact, valueFormat: (v) => `${fmtInt(v)} CHF`, endLabels: true,
    title: (x) => `${x}`, ariaLabel: "Revenu du travail agricole par région comparé au salaire médian" });
  dataTable(document.getElementById("card-revenus"), ["Année", "Plaine", "Collines", "Montagne", "Toutes", "Salaire médian"],
    Object.keys(R["Toutes les régions"].travail_par_uta).map((y) => [y,
      ...["Région de plaine", "Région des collines", "Région de montagne", "Toutes les régions"].map((k) => fmtInt(R[k].travail_par_uta[y])),
      r.salaire_median_annuel[y] ? fmtInt(r.salaire_median_annuel[y]) : "–"]));

  // quartiles
  const node = document.getElementById("quartiles");
  const ctl = document.getElementById("quartiles-controls");
  const state = { region: "Toutes les régions" };
  const sel = el("select", { "aria-label": "Région" }, Object.keys(R).map((k) => el("option", { value: k, text: k })));
  sel.addEventListener("change", () => { state.region = sel.value; rerender(); });
  ctl.append(el("label", {}, [document.createTextNode("Région"), sel]));
  const median = r.salaire_median_annuel[2024] ?? Object.values(r.salaire_median_annuel)[0];
  const holder = el("div");
  node.append(holder);
  const Q = ["25 % les plus faibles", "2e quart", "3e quart", "25 % les plus élevés"];
  const rerender = responsive(holder, (W) => {
    holder.replaceChildren();
    const vals = R[state.region].quartiles.valeurs;
    const m = { top: 20, right: 70, bottom: 28, left: 140 }, rowH = 44;
    const H = m.top + m.bottom + rowH * 4, w = W - m.left - m.right;
    const x = d3.scaleLinear().domain([0, Math.max(d3.max(vals), median) * 1.05]).nice().range([0, w]);
    const y = d3.scaleBand().domain(Q).range([0, rowH * 4]).padding(0.45);
    const svg = d3.select(holder).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", "Revenu par quartile");
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${rowH * 4})`)
      .call(d3.axisBottom(x).ticks(4).tickFormat(fmtCompact).tickSize(-rowH * 4))
      .call((s) => s.select(".domain").remove()).call((s) => s.selectAll(".tick line").attr("class", "grid"));
    const bw = Math.min(24, y.bandwidth());
    g.selectAll("path.bar").data(vals).join("path").attr("class", "bar")
      .attr("d", (v, i) => roundedBarH(0, y(Q[i]) + (y.bandwidth() - bw) / 2, x(v), bw, 4))
      .style("fill", "var(--s1)")
      .on("pointermove", (ev, v) => showTip(ev, `${state.region}, ${Q[vals.indexOf(v)]}`, [{ label: "Revenu du travail / UTA familiale", value: `${fmtInt(v)} CHF` },
        { label: "En % du salaire médian", value: fmtPct((100 * v) / median) }]))
      .on("pointerleave", hideTip);
    g.selectAll("text.q").data(Q).join("text").attr("class", "label-2 q").attr("x", -10).attr("y", (q) => y(q) + y.bandwidth() / 2)
      .attr("dy", "0.35em").attr("text-anchor", "end").text((q) => q);
    g.selectAll("text.v").data(vals).join("text").attr("class", "label-ink v").attr("x", (v) => x(v) + 6)
      .attr("y", (v, i) => y(Q[i]) + y.bandwidth() / 2).attr("dy", "0.35em").text((v) => fmtCompact(v));
    g.append("line").attr("x1", x(median)).attr("x2", x(median)).attr("y1", -8).attr("y2", rowH * 4)
      .style("stroke", "var(--ink-2)").style("stroke-dasharray", "5 4");
    g.append("text").attr("x", x(median)).attr("y", -10).attr("text-anchor", "middle").attr("class", "label-2")
      .text(`Salaire médian ${fmtCompact(median)}`);
  });
}

function roundedBarH(x0, y0, len, h, r) {
  r = Math.min(r, len, h / 2);
  return `M${x0},${y0}H${x0 + len - r}Q${x0 + len},${y0} ${x0 + len},${y0 + r}V${y0 + h - r}Q${x0 + len},${y0 + h} ${x0 + len - r},${y0 + h}H${x0}Z`;
}

/* ---------------- 2.3d subventions ---------------- */
export function subventions(s) {
  const pts = (arr) => s.annees.map((y, i) => ({ x: y, y: arr[i] / 1000 }));
  lineChart(document.getElementById("subventions"), [
    { id: "rn", label: "Revenu net du secteur", color: "var(--s1)", points: pts(s.revenu_net) },
    { id: "sub", label: "Subventions", color: "var(--s2)", points: pts(s.subventions) },
  ], { height: 300, yZero: true, yFormat: (v) => fmt1(v), valueFormat: (v) => `${fmt2(v)} Mrd CHF`, yLabel: "Mrd CHF",
    ariaLabel: "Subventions et revenu net du secteur agricole" });
  const i = s.annees.length - 1;
  const recent = s.annees.map((y, k) => ({ y, r: s.subventions[k] / s.revenu_net[k] })).filter((d) => d.y >= 2010);
  const nb = recent.filter((d) => d.r >= 1).length;
  document.getElementById("subventions-takeaway").textContent =
    `En ${s.annees[0]}, les subventions représentaient ${fmtPct((100 * s.subventions[0]) / s.revenu_net[0])} du revenu net du secteur ; en ${s.annees[i]}, ${fmtPct((100 * s.subventions[i]) / s.revenu_net[i])}. ` +
    `Depuis 2010, elles ont dépassé le revenu net ${nb} années sur ${recent.length} : sans elles, l'agriculture suisse ne dégagerait presque aucun revenu.`;
  dataTable(document.getElementById("card-subventions"), ["Année", "Subventions (Mio CHF)", "Revenu net (Mio CHF)", "Ratio"],
    s.annees.map((y, k) => [y, fmtInt(s.subventions[k]), fmtInt(s.revenu_net[k]), fmtPct((100 * s.subventions[k]) / s.revenu_net[k])]));
}

/* ---------------- 2.4a reprise ---------------- */
export async function reprise(rp) {
  const node = document.getElementById("reprise");
  const CATS = [["vraisemblable", "Vraisemblable", "var(--s1)"], ["incertaine", "Incertaine", "var(--neutral)"],
    ["pas_vraisemblable", "Pas vraisemblable", "var(--s2)"]];
  const ch = rp.cantons.Suisse;
  const years = Object.keys(ch);
  const holder = el("div");
  node.append(holder);
  legend(node, CATS.map(([, l, c]) => ({ label: l, color: c })));
  responsive(holder, (W) => {
    holder.replaceChildren();
    const m = { top: 8, right: 8, bottom: 8, left: 44 }, rowH = 46;
    const H = m.top + m.bottom + rowH * years.length, w = W - m.left - m.right;
    const svg = d3.select(holder).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", "Reprise des fermes par la famille");
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    years.forEach((y, i) => {
      const v = ch[y], tot = d3.sum(CATS, ([k]) => v[k]);
      let x0 = 0;
      const yy = i * rowH + 8, bh = 24;
      g.append("text").attr("x", -8).attr("y", yy + bh / 2).attr("dy", "0.35em").attr("text-anchor", "end").attr("class", "label-ink").text(y);
      for (const [k, lab, col] of CATS) {
        const bw = (w * v[k]) / tot;
        g.append("rect").attr("x", x0).attr("y", yy).attr("width", Math.max(0, bw - 2)).attr("height", bh).attr("rx", 3).style("fill", col)
          .on("pointermove", (ev) => showTip(ev, `${y}, reprise ${lab.toLowerCase()}`, [{ label: "Exploitations", value: fmtInt(v[k]) },
            { label: "Part", value: fmtPct((100 * v[k]) / tot, 1) }]))
          .on("pointerleave", hideTip);
        const txt = fmtPct((100 * v[k]) / tot);
        if (bw > 48) {
          g.append("text").attr("x", x0 + 8).attr("y", yy + bh / 2).attr("dy", "0.35em")
            .style("fill", k === "incertaine" ? "var(--ink)" : "#fff").style("font-weight", 600).style("pointer-events", "none").text(txt);
        }
        x0 += bw;
      }
    });
  });
  dataTable(document.getElementById("card-reprise"), ["Année", ...CATS.map((c) => c[1])],
    years.map((y) => [y, ...CATS.map(([k]) => fmtInt(ch[y][k]))]));

  // carte cantonale 2016
  const topo = await swissTopo();
  const share = {};
  for (const [nom, d] of Object.entries(rp.cantons)) {
    const v = d[2016];
    if (nom !== "Suisse" && v && rp.ids[nom]) {
      const tot = (v.vraisemblable ?? 0) + (v.incertaine ?? 0) + (v.pas_vraisemblable ?? 0);
      share[rp.ids[nom]] = { nom, p: tot ? (100 * (v.pas_vraisemblable ?? 0)) / tot : null, v, tot };
    }
  }
  // Bâle-Ville (quelques fermes) écraserait l'échelle : domaine calculé sur les cantons avec ≥ 200 exploitations concernées
  const ext = d3.extent(Object.values(share).filter((d) => d.tot >= 200), (d) => d.p);
  const color = sequentialScale([Math.floor(ext[0] / 5) * 5, Math.ceil(ext[1] / 5) * 5], "orange");
  mapChart(document.getElementById("reprise-carte"), topo, {
    layer: "cantons", ariaLabel: "Part des successions improbables par canton",
    fill: (id) => (share[id]?.p == null ? null : color(share[id].p)),
    onHover: (ev, f) => {
      const d = share[featureId(f)];
      if (d) showTip(ev, d.nom, [{ label: "Reprise pas vraisemblable", value: fmtPct(d.p, 1) },
        { label: "Exploitations concernées", value: fmtInt(d.v.pas_vraisemblable ?? 0) }]);
    },
  });
  rampLegend(document.getElementById("reprise-legend"), { colors: color.range(), left: fmtPct(color.domain()[0]), right: `${fmtPct(color.domain().at(-1))} et plus` });
  dataTable(document.getElementById("card-reprise-carte"), ["Canton", "Pas vraisemblable (%)"],
    Object.values(share).sort((a, b) => b.p - a.p).map((d) => [d.nom, fmtPct(d.p, 1)]));
}

/* ---------------- 2.4b âges ---------------- */
export function ages(a) {
  const node = document.getElementById("ages");
  const ctl = document.getElementById("ages-controls");
  const autres = Object.keys(a.pays).filter((p) => p !== "Suisse");
  const state = { compare: "Autriche" };
  const sel = el("select", { "aria-label": "Pays de comparaison" }, autres.map((p) => el("option", { value: p, text: p })));
  sel.value = state.compare;
  sel.addEventListener("change", () => { state.compare = sel.value; rerender(); });
  ctl.append(el("label", {}, [document.createTextNode("Comparer avec"), sel]));
  const holder = el("div");
  node.append(holder);
  const leg = el("div");
  node.append(leg);
  const rerender = responsive(holder, (W) => {
    holder.replaceChildren();
    const m = { top: 12, right: 12, bottom: 32, left: 40 }, H = 260, w = W - m.left - m.right, h = H - m.top - m.bottom;
    const x = d3.scalePoint().domain(a.classes).range([0, w]).padding(0.3);
    const y = d3.scaleLinear().domain([0, d3.max(Object.values(a.pays).flat())]).nice().range([h, 0]);
    const svg = d3.select(holder).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", "Âge des chefs d'exploitation");
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    g.append("g").call(yAxisGrid, y, w, (v) => `${v} %`);
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${h})`).call(d3.axisBottom(x).tickSizeOuter(0));
    const line = d3.line().x((d, i) => x(a.classes[i])).y((d) => y(d));
    const order = [...autres.filter((p) => p !== state.compare), state.compare, "Suisse"];
    const col = (p) => (p === "Suisse" ? "var(--s1)" : p === state.compare ? "var(--s2)" : "var(--neutral-2)");
    for (const p of order) {
      g.append("path").datum(a.pays[p]).attr("d", line).style("fill", "none").style("stroke", col(p))
        .style("stroke-width", p === "Suisse" || p === state.compare ? 2 : 1.5);
      if (p === "Suisse" || p === state.compare) {
        g.selectAll(null).data(a.pays[p]).join("circle").attr("cx", (d, i) => x(a.classes[i])).attr("cy", (d) => y(d)).attr("r", 4)
          .style("fill", col(p)).style("stroke", "var(--surface)").style("stroke-width", 2);
      }
    }
    const band = x.step();
    g.selectAll("rect.hit").data(a.classes).join("rect").attr("class", "hit").attr("x", (c) => x(c) - band / 2).attr("width", band)
      .attr("height", h).style("fill", "transparent")
      .on("pointermove", (ev, c) => {
        const i = a.classes.indexOf(c);
        showTip(ev, `${c} ans (${a.annee})`, ["Suisse", ...autres].map((p) => ({ label: p, value: fmtPct(a.pays[p][i], 1), color: col(p) })));
      })
      .on("pointerleave", hideTip);
    leg.replaceChildren();
    legend(leg, [{ label: "Suisse", color: "var(--s1)", type: "line" }, { label: state.compare, color: "var(--s2)", type: "line" },
      { label: "Autres voisins", color: "var(--neutral-2)", type: "line" }]);
  });
  const ch = a.pays.Suisse;
  dataTable(document.getElementById("card-ages"), ["Âge", ...Object.keys(a.pays)],
    a.classes.map((c, i) => [c, ...Object.keys(a.pays).map((p) => fmt1(a.pays[p][i]))]));
  const plus55 = (p) => a.pays[p].slice(5).reduce((s, v) => s + v, 0);
  node.after(el("p", { class: "takeaway", text: `En Suisse, ${fmtPct(plus55("Suisse"))} des chef·fes d'exploitation avaient 55 ans ou plus en 2016, et seulement ${fmtPct(ch[0] + ch[1])} moins de 35 ans.` }));
}
