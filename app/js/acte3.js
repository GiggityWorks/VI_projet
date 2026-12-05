/* Acte III · Agir (solutions : innovation et rendement) : rendements qui stagnent, analyse comparative technologie / vulnérabilité, normes. */
/* global d3 */
import { el, fmt1, fmtInt, fmtPct, fmtSigned, showTip, hideTip, legend, dataTable, lineChart, responsive, segmented } from "./lib.js";
import { COULEUR_PAYS } from "./acte2.js";

const pct = (a, b) => (100 * (b - a)) / a;

/* ---------------- 1. rendements : la Suisse et ses voisins ---------------- */
export function rendements(r) {
  const node = document.getElementById("rendements");
  const ctl = document.getElementById("rendements-controls");
  const PROD = ["ble", "orge", "mais", "pdt", "betterave", "lait"];
  const PAYS = ["Allemagne", "France", "Autriche", "Italie"];
  const state = { prod: "ble", pays: "Allemagne" };
  const sp = el("select", { "aria-label": "Culture" }, PROD.map((p) => el("option", { value: p, text: r.produits[p].libelle })));
  sp.addEventListener("change", () => { state.prod = sp.value; draw(); });
  const sc = el("select", { "aria-label": "Pays de comparaison" }, PAYS.map((p) => el("option", { value: p, text: p })));
  sc.addEventListener("change", () => { state.pays = sc.value; draw(); });
  ctl.append(el("label", {}, [document.createTextNode("Culture"), sp]), el("label", {}, [document.createTextNode("Comparer avec"), sc]));

  const draw = () => {
    const P = r.produits[state.prod];
    const pts = (pays) => Object.entries(P.pays[pays].rendement).map(([y, v]) => ({ x: +y, y: v }));
    const lait = state.prod === "lait";
    const f = lait ? fmtInt : fmt1;
    lineChart(node, [
      ...PAYS.filter((p) => p !== state.pays && P.pays[p]).map((p) => ({ id: p, label: p, context: true, points: pts(p) })),
      { id: "cmp", label: state.pays, color: COULEUR_PAYS[state.pays], points: pts(state.pays) },
      { id: "ch", label: "Suisse", color: COULEUR_PAYS.Suisse, width: 2.5, points: pts("Suisse") },
    ], { height: 340, yZero: true, yLabel: P.unite, valueFormat: (v) => `${f(v)} ${P.unite}`, yFormat: lait ? undefined : (v) => fmt1(v),
      title: (x) => `${P.libelle}, ${x}`, ariaLabel: `Rendement ${P.libelle}, Suisse et ${state.pays}` });
    const avg = (pays, a, b) => d3.mean(Object.entries(P.pays[pays].rendement).filter(([y]) => +y >= a && +y <= b), ([, v]) => v);
    const L = r.derniere_annee;
    const ch90 = avg("Suisse", 1990, 1999), chR = avg("Suisse", L - 9, L), cmpR = avg(state.pays, L - 9, L);
    document.getElementById("rendements-takeaway").textContent =
      `${P.libelle} : en Suisse, ${f(chR)} ${P.unite} en moyenne sur ${L - 9}–${L}, ${fmtSigned(pct(ch90, chR))} % par rapport aux années 1990. ` +
      `${state.pays} : ${f(cmpR)} ${P.unite} (écart : ${fmtSigned(pct(cmpR, chR))} % pour la Suisse). ` +
      (Math.abs(pct(ch90, chR)) < 10 ? "Sans nouvel outillage, le rendement ne suivra pas la croissance démographique." : "");
    const ys = Object.keys(P.pays.Suisse.rendement).map(Number).sort((a, b) => b - a);
    dataTable(document.getElementById("card-rendements"), ["Année", "Suisse", ...PAYS], ys.map((y) => [y,
      ...["Suisse", ...PAYS].map((p) => (P.pays[p]?.rendement[y] != null ? f(P.pays[p].rendement[y]) : "–"))]), `Voir les données (${P.unite})`);
  };
  draw();
}

/* ---------------- 2. analyse comparative : retard technologique et vulnérabilité ---------------- */
const pearson = (xs, ys) => {
  const mx = d3.mean(xs), my = d3.mean(ys);
  const num = d3.sum(xs, (x, i) => (x - mx) * (ys[i] - my));
  return num / Math.sqrt(d3.sum(xs, (x) => (x - mx) ** 2) * d3.sum(ys, (y) => (y - my) ** 2));
};
export function comparaison(cmp) {
  const node = document.getElementById("comparaison");
  const ctl = document.getElementById("comparaison-controls");
  const IND = {
    va_travailleur: { lib: "Valeur ajoutée agricole par travailleur", unite: "USD 2015", log: true, fmt: (v) => `${fmtInt(v)} USD`, court: "productivité par travailleur" },
    irrigation: { lib: "Terres agricoles irriguées", unite: "%", log: false, fmt: (v) => fmtPct(v, 1), court: "part des terres irriguées" },
    engrais: { lib: "Engrais par hectare de terre arable", unite: "kg/ha", log: false, fmt: (v) => `${fmtInt(v)} kg/ha`, court: "engrais par hectare" },
  };
  const state = { ind: "va_travailleur", sansChypre: false };
  segmented(ctl, Object.entries(IND).map(([k, v]) => [k, v.lib]), state.ind, (v) => { state.ind = v; rerender(); });
  const cb = el("input", { type: "checkbox" });
  cb.addEventListener("change", () => { state.sansChypre = cb.checked; rerender(); });
  ctl.append(el("label", {}, [cb, document.createTextNode("Exclure Chypre (petite surface céréalière, valeur extrême)")]));
  const COL = (p) => (p.iso === "CHE" ? "var(--s1)" : p.groupe === "Sud" ? "var(--s2)" : "var(--s3)");
  const holder = el("div");
  node.append(holder);
  legend(node, [{ label: "Suisse", color: "var(--s1)" }, { label: "Voisins du nord (France, Allemagne, Autriche)", color: "var(--s3)" }, { label: "Pays du Sud", color: "var(--s2)" }]);

  const rerender = responsive(holder, (W) => {
    holder.replaceChildren();
    const I = IND[state.ind];
    const pts = cmp.pays.filter((p) => p[state.ind] != null && !(state.sansChypre && p.iso === "CYP"));
    const H = 420, m = { top: 16, right: 24, bottom: 44, left: 56 }, w = W - m.left - m.right, h = H - m.top - m.bottom;
    const xv = (p) => p[state.ind];
    const [lo, hi] = d3.extent(pts, xv);
    const x = I.log ? d3.scaleLog().domain([lo / 1.4, hi * 1.4]).range([0, w]) : d3.scaleLinear().domain([0, hi * 1.08]).nice().range([0, w]);
    const y = d3.scaleLinear().domain([Math.min(-10, d3.min(pts, (p) => p.pire_chute) - 5), 0]).nice().range([h, 0]);
    const svg = d3.select(holder).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img")
      .attr("aria-label", `${I.lib} et pire chute du rendement des céréales par pays`);
    const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
    g.append("g").attr("class", "axis").call(d3.axisLeft(y).ticks(6).tickFormat((v) => `${v} %`).tickSize(-w).tickPadding(8))
      .call((s) => s.select(".domain").remove()).call((s) => s.selectAll(".tick line").attr("class", "grid"));
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${h})`)
      .call(I.log ? d3.axisBottom(x).ticks(5, "~s") : d3.axisBottom(x).ticks(6)).call((s) => s.select(".domain").attr("stroke", "var(--axis)"));
    g.append("text").attr("x", w).attr("y", h + 36).attr("text-anchor", "end").text(`${I.lib} (${I.unite}${I.log ? ", échelle logarithmique" : ""}) →`);
    g.append("text").attr("x", 0).attr("y", -4).text("Pire chute du rendement des céréales, 2005–2024");
    // droite de tendance (moindres carrés)
    const tx = (p) => (I.log ? Math.log10(xv(p)) : xv(p));
    const r = pearson(pts.map(tx), pts.map((p) => p.pire_chute));
    const mx = d3.mean(pts, tx), my = d3.mean(pts, (p) => p.pire_chute);
    const b = d3.sum(pts, (p) => (tx(p) - mx) * (p.pire_chute - my)) / d3.sum(pts, (p) => (tx(p) - mx) ** 2);
    const [x0, x1] = x.domain();
    const yAt = (v) => my + b * ((I.log ? Math.log10(v) : v) - mx);
    g.append("line").attr("x1", x(x0)).attr("x2", x(x1)).attr("y1", y(yAt(x0))).attr("y2", y(yAt(x1)))
      .style("stroke", "var(--ink-2)").style("stroke-dasharray", "5 4").style("stroke-width", 1.5);
    g.append("text").attr("x", x(x1)).attr("y", y(yAt(x1)) - 8).attr("text-anchor", "end").attr("class", "label-2")
      .text(`tendance, r = ${fmt1(r).replace(/^-/, "−")}`);
    const dots = g.selectAll("g.pt").data(pts).join("g").attr("class", "pt").attr("transform", (p) => `translate(${x(xv(p))},${y(p.pire_chute)})`);
    dots.append("circle").attr("r", (p) => (p.iso === "CHE" ? 8 : 6)).style("fill", COL).style("stroke", "var(--surface)").style("stroke-width", 2);
    // étiquettes : à droite du point, sinon à gauche, sinon décalées verticalement, pour éviter les chevauchements
    const placed = [];
    const boxOf = (p, dx, dy, anchor) => {
      const wTxt = p.nom.length * 6.2, cx = x(xv(p)) + dx, cy = y(p.pire_chute) + dy;
      return { x0: anchor === "end" ? cx - wTxt : cx, x1: anchor === "end" ? cx : cx + wTxt, y0: cy - 7, y1: cy + 7 };
    };
    const hit = (b) => placed.some((q) => b.x0 < q.x1 && b.x1 > q.x0 && b.y0 < q.y1 && b.y1 > q.y0)
      || pts.some((q) => { const qx = x(xv(q)), qy = y(q.pire_chute); return qx > b.x0 - 4 && qx < b.x1 + 4 && qy > b.y0 && qy < b.y1; });
    const pos = new Map();
    for (const p of pts.slice().sort((a, b) => (a.iso === "CHE" ? -1 : b.iso === "CHE" ? 1 : 0))) {
      const opts = [[10, 0, "start"], [-10, 0, "end"], [10, -13, "start"], [10, 13, "start"], [-10, -13, "end"], [-10, 13, "end"]];
      const o = opts.find(([dx, dy, an]) => !hit(boxOf(p, dx, dy, an))) ?? opts[0];
      placed.push(boxOf(p, ...o));
      pos.set(p.iso, o);
    }
    dots.append("text").attr("x", (p) => pos.get(p.iso)[0]).attr("y", (p) => pos.get(p.iso)[1]).attr("text-anchor", (p) => pos.get(p.iso)[2])
      .attr("dy", "0.35em").attr("class", (p) => (p.iso === "CHE" ? "label-ink" : "label-2")).style("font-size", "11px").text((p) => p.nom);
    dots.append("circle").attr("r", 14).style("fill", "transparent")
      .on("pointermove", (ev, p) => showTip(ev, p.nom, [{ label: I.lib, value: I.fmt(xv(p)) },
        { label: "Pire chute du rendement", value: `${fmtSigned(p.pire_chute)} % (${p.pire_annee})` }, { label: "Volatilité annuelle", value: `${fmt1(p.volatilite)} %` }]))
      .on("pointerleave", hideTip);
    const force = Math.abs(r) < 0.3 ? "pas de lien net" : Math.abs(r) < 0.6 ? "un lien modéré" : "un lien fort";
    const sens = Math.abs(r) < 0.3 ? "" : r > 0 ? " : les pays les mieux dotés ont chuté moins fort" : " : les pays les mieux dotés ont chuté plus fort";
    const rs = Object.keys(IND).map((k) => {
      const q = cmp.pays.filter((p) => p[k] != null && !(state.sansChypre && p.iso === "CYP"));
      return pearson(q.map((p) => (IND[k].log ? Math.log10(p[k]) : p[k])), q.map((p) => p.pire_chute));
    });
    const modernes = cmp.pays.filter((p) => p.va_travailleur >= 40000 && p.pire_chute <= -30).sort((u, v) => u.pire_chute - v.pire_chute);
    document.getElementById("comparaison-takeaway").textContent =
      `Avec la ${I.court}, r = ${fmt1(r).replace(/^-/, "−")} sur ${pts.length} pays : ${force}${sens}. ` +
      (rs.every((v) => Math.abs(v) < 0.3)
        ? "Les trois indicateurs donnent le même verdict : le niveau technologique, à lui seul, ne protège pas d'une mauvaise année" +
          (modernes.length ? ` (${modernes.map((p) => `${p.nom} ${fmtSigned(p.pire_chute)} % en ${p.pire_annee}`).join(", ")}, malgré une agriculture très productive). ` : ". ")
        : "Les indicateurs ne donnent pas tous le même verdict : à lire avec prudence. ") +
      "D'autres facteurs comptent, comme le climat local ou les cultures pratiquées. Pour la Suisse, l'innovation doit donc viser la résilience (eau, variétés, détection précoce) autant que le rendement.";
    dataTable(document.getElementById("card-comparaison"), ["Pays", "Groupe", "VA / travailleur (USD)", "Irrigué (%)", "Engrais (kg/ha)", "Pire chute (%)", "Année"],
      cmp.pays.map((p) => [p.nom, p.groupe, fmtInt(p.va_travailleur), p.irrigation != null ? fmt1(p.irrigation) : "–", fmtInt(p.engrais), fmt1(p.pire_chute), p.pire_annee]));
  });
}

/* ---------------- 3. normes : l'écart de rendement avec nos voisins, marge maximale ---------------- */
export function ecartVoisins(r) {
  const L = r.derniere_annee, VOIS = ["Allemagne", "France", "Autriche"];
  const avg = (P, pays) => d3.mean(Object.entries(P.pays[pays].rendement).filter(([y]) => +y >= L - 9 && +y <= L), ([, v]) => v);
  return ["ble", "orge", "pdt", "lait"].map((k) => {
    const P = r.produits[k], ch = avg(P, "Suisse"), v = d3.mean(VOIS, (p) => avg(P, p));
    return { k, lib: P.libelle, unite: P.unite, ch, v, gap: pct(ch, v) };
  });
}
export function normes(r) {
  const rows = ecartVoisins(r);
  const box = document.getElementById("normes-tiles");
  for (const d of rows) {
    const f = d.k === "lait" ? fmtInt : fmt1;
    box.append(el("div", { class: "kpi" }, [el("div", { class: "label", text: d.lib }), el("div", { class: "value", text: `${fmtSigned(d.gap)} %` }),
      el("div", { class: "delta", text: `chez nos voisins (${f(d.v)} ${d.unite}, Suisse ${f(d.ch)})` })]));
  }
  const moy = d3.mean(rows, (d) => d.gap);
  document.getElementById("normes-takeaway").textContent =
    `Nos voisins (Allemagne, France, Autriche) obtiennent en moyenne ${fmtSigned(moy)} % de rendement en plus sur ces quatre productions (${r.derniere_annee - 9}–${r.derniere_annee}). ` +
    "C'est la marge maximale qu'un assouplissement des normes pourrait viser, pas un objectif : une partie de l'écart tient au relief et au climat, et nos normes protègent aussi l'image de qualité suisse.";
  return moy;
}
