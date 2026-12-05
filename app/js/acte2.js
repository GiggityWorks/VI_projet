/* Acte II · Alerter (menaces potentielles) : réchauffement (article), cultures de demain, effet miroir (Sud), assiette sans importations. */
/* global d3 */
import { el, fmtInt, fmt1, fmtPct, fmtSigned, showTip, hideTip, legend, dataTable, responsive, segmented, divergingScale } from "./lib.js";

const pct = (a, b) => (100 * (b - a)) / a;
export const COULEUR_PAYS = { Suisse: "var(--s1)", Italie: "var(--s2)", Allemagne: "var(--s3)", France: "var(--s4)", Autriche: "var(--s5)" };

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
  document.getElementById("stripes-caption").textContent = `Une bande par année, de ${ys[0]} à ${ys.at(-1)} : du bleu (plus froid) au rouge (plus chaud).`;
  const recent = d3.mean(ys.filter((y) => y >= 2015), (y) => an[y]);
  const record = ys.reduce((a, b) => (an[b] > an[a] ? b : a));
  document.getElementById("climat-article").append(
    el("p", { class: "lede", text: `+${fmt1(recent)} °C : c'est l'écart moyen entre les années 2015–${ys.at(-1)} et la fin du XIXe siècle (1871–1900), mesuré sur les 21 stations de MétéoSuisse qui relèvent la température depuis cette époque.` }),
    el("p", { text: "Selon MétéoSuisse, la Suisse se réchauffe environ deux fois plus vite que la moyenne mondiale. Comme toutes les terres émergées, elle se réchauffe plus que les océans, qui pèsent dans la moyenne du globe." }),
    el("p", { text: `L'année la plus chaude de la série est ${record} (${fmtSigned(an[record], 1)} °C). Les étés chauds et secs, comme 2003, 2018 ou 2022, deviennent la norme : pour l'agriculture, c'est moins d'eau, plus de stress pour les cultures et le bétail, et des récoltes plus irrégulières.` }),
  );
  dataTable(document.getElementById("card-climat"), ["Année", `Écart à ${c.reference} (°C)`], ys.slice().reverse().map((y) => [y, fmtSigned(an[y], 2)]));
}

/* ---------------- 2. cultures de demain ---------------- */
export function cultures(c) {
  const node = document.getElementById("cultures");
  const side = document.getElementById("cultures-side");
  const ctl = document.getElementById("cultures-controls");
  const REF = "1981-2010", NOW = "2015-2025";
  // été par défaut : les valeurs CH2018 citées (+2,5 à +4,5 °C) sont estivales
  const state = { station: "Berne", saison: "jun_aou", delta: 2.5 };
  const sel = el("select", { "aria-label": "Station" }, Object.keys(c.saisons).map((s) => el("option", { value: s, text: s })));
  sel.addEventListener("change", () => { state.station = sel.value; update(); });
  ctl.append(el("label", {}, [document.createTextNode("Station"), sel]));
  segmented(ctl, [["jun_aou", "Été (juin–août)"], ["avr_sep", "Avril–septembre"]], state.saison, (v) => { state.saison = v; update(); });
  const out = el("span", { class: "yearbadge", style: "min-width:4.6em" });
  const slider = el("input", { type: "range", min: 0, max: 5, step: 0.1, value: state.delta, "aria-label": `Réchauffement par rapport à ${REF}` });
  slider.addEventListener("input", () => { state.delta = +slider.value; update(); });
  ctl.append(el("label", {}, [document.createTextNode(`Réchauffement vs ${REF.replace("-", "–")}`), slider, out]));
  const quick = el("span", { class: "seg" });
  for (const [v, l] of [[null, "Aujourd'hui"], [2.5, "+2,5 °C"], [4.5, "+4,5 °C"]]) {
    quick.append(el("button", { type: "button", text: l, onclick: () => {
      state.delta = v ?? +(T(NOW) - T(REF)).toFixed(1); slider.value = state.delta; update();
    } }));
  }
  ctl.append(quick);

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
  legend(node.parentElement, [{ label: "Trop frais", color: COL.froid }, { label: "Plage optimale", color: COL.ok }, { label: "Trop chaud", color: COL.chaud },
    { label: "Plage tolérée", color: "var(--neutral)", type: "line" }]);

  const holder = el("div");
  node.append(holder);
  const render = responsive(holder, (W) => {
    holder.replaceChildren();
    const tNow = T(NOW), tFut = T(REF) + state.delta;
    const narrow = W < 520;
    const rowH = 22, gap = 30, m = { top: 30, right: narrow ? 10 : 90, bottom: 26, left: narrow ? 118 : 160 };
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
        g.append("line").attr("x1", x(cr.abs[0])).attr("x2", x(cr.abs[1])).attr("y1", cy).attr("y2", cy).style("stroke", "var(--neutral)").style("stroke-width", 1.5);
        g.append("rect").attr("x", x(cr.opt[0])).attr("y", cy - 6).attr("width", x(cr.opt[1]) - x(cr.opt[0])).attr("height", 12).attr("rx", 4)
          .style("fill", COL[s]).style("stroke", "var(--surface)").style("stroke-width", 1);
        g.append("text").attr("x", -8).attr("y", cy).attr("dy", "0.35em").attr("text-anchor", "end").attr("class", "label-2").style("font-size", "12px").text(cr.nom);
        if (!narrow) g.append("text").attr("x", w + 8).attr("y", cy).attr("dy", "0.35em").attr("class", "label-2").style("font-size", "12px").text(LIB[s]);
        g.append("rect").attr("x", -m.left).attr("y", yy).attr("width", W).attr("height", rowH).style("fill", "transparent")
          .on("pointermove", (ev) => showTip(ev, `${cr.nom} (${cr.latin})`, [
            { label: "Plage optimale", value: `${cr.opt[0]}–${cr.opt[1]} °C` }, { label: "Plage tolérée", value: `${cr.abs[0]}–${cr.abs[1]} °C` },
            { label: `Aujourd'hui (${fmt1(tNow)} °C)`, value: LIB[statut(cr, tNow)] }, { label: `Demain (${fmt1(tFut)} °C)`, value: LIB[s] }]))
          .on("pointerleave", hideTip);
        yy += rowH;
      }
    }
    for (const [t, lab, dash, anchor] of [[tNow, `Aujourd'hui ${fmt1(tNow)} °C`, null, "end"], [tFut, `Demain ${fmt1(tFut)} °C`, "5 4", "start"]]) {
      g.append("line").attr("x1", x(t)).attr("x2", x(t)).attr("y1", -6).attr("y2", plotH).style("stroke", "var(--ink)").style("stroke-width", 1.5).style("stroke-dasharray", dash);
      g.append("text").attr("x", x(t) + (anchor === "end" ? -4 : 4)).attr("y", -12).attr("text-anchor", anchor).attr("class", "label-ink").style("font-size", "12px").text(lab);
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
      el("h4", { text: `${state.station}, ${state.saison === "avr_sep" ? "avril–septembre" : "juin–août"}` }),
      el("p", { text: `${REF.replace("-", "–")} : ${fmt1(T(REF))} °C · aujourd'hui (${NOW.replace("-", "–")}) : ${fmt1(tNow)} °C, soit déjà ${fmtSigned(tNow - T(REF), 1)} °C.` }),
      el("div", { class: "big", text: `${fmt1(tFut)} °C` }),
      el("p", { text: `avec +${fmt1(state.delta)} °C par rapport à ${REF.replace("-", "–")}.` +
        (analog.d <= 0.6 ? ` C'est le climat de ${analog.s} aujourd'hui (${fmt1(T(NOW, analog.s))} °C).` : "") }),
      el("div", { class: "status" }, [
        bilan(sortent, "culture actuelle", "cultures actuelles", "sort de son optimum", "sortent de leur optimum"),
        bilan(entrent, "culture du Sud", "cultures du Sud", "y entre", "y entrent"),
      ]),
      el("p", { class: "source", text: "Indicatif : EcoCrop donne des plages larges ; sol, eau, gel et variétés comptent aussi. Les céréales d'hiver poussent en partie hors de la période affichée." +
        (state.saison === "avr_sep" ? " Hausse estivale CH2018 appliquée ici à toute la saison : approximation." : "") }),
    );
  };
  update();
  dataTable(document.getElementById("card-cultures"), ["Culture", "Nom latin", "Optimum (°C)", "Toléré (°C)", "Cultivée en Suisse"],
    c.cultures.map((cr) => [cr.nom, cr.latin, `${cr.opt[0]}–${cr.opt[1]}`, `${cr.abs[0]}–${cr.abs[1]}`, cr.suisse ? "oui" : "non"]));
}

/* ---------------- 3. effet miroir : avant / après en Sicile + écarts de résilience entre pays du Sud ---------------- */
export function miroir(cmp) {
  // comparateur avant / après
  const range = document.getElementById("compare-range"), top = document.getElementById("compare-top"), handle = document.getElementById("compare-handle");
  const set = () => { top.style.clipPath = `inset(0 ${100 - range.value}% 0 0)`; handle.style.left = `${range.value}%`; };
  range.addEventListener("input", set);
  set();

  const sud = cmp.pays.filter((p) => p.groupe === "Sud").sort((a, b) => a.pire_chute - b.pire_chute);
  const list = document.getElementById("miroir-sud");
  const max = Math.max(...sud.map((p) => -p.pire_chute));
  for (const p of sud) {
    list.append(el("li", {}, [el("span", { class: "name", text: p.nom }),
      el("span", { class: "bar" }, el("i", { style: `width:${(100 * -p.pire_chute) / max}%` })),
      el("span", { class: "val", text: `${fmtSigned(p.pire_chute)} %` }),
      el("span", { class: "n", text: `${p.pire_annee}${p.irrigation != null ? ` (${fmtPct(p.irrigation)} irrigué)` : ""}` })]));
  }
  const g = (iso) => cmp.pays.find((p) => p.iso === iso);
  const [egy, mar, esp, ita] = ["EGY", "MAR", "ESP", "ITA"].map(g);
  document.getElementById("miroir-takeaway").textContent =
    `Mêmes chocs, résultats très différents : le Maroc a perdu ${fmtInt(-mar.pire_chute)} % en ${mar.pire_annee}, l'Espagne ${fmtInt(-esp.pire_chute)} % en ${esp.pire_annee}, ` +
    `l'Italie ${fmtInt(-ita.pire_chute)} % en ${ita.pire_annee} ; l'Égypte, irriguée à ${fmtPct(egy.irrigation)}, jamais plus de ${fmtInt(-egy.pire_chute)} %. ` +
    "D'où viennent ces écarts ? L'acte III vérifie si le retard technologique les explique.";
  dataTable(document.getElementById("card-miroir"), ["Pays", "Pire chute (%)", "Année", "Terres irriguées (%)"],
    sud.map((p) => [p.nom, fmt1(p.pire_chute), p.pire_annee, p.irrigation != null ? fmt1(p.irrigation) : "–"]));
}

/* ---------------- 4. risques géopolitiques : l'assiette sans importations, entre abondance et faim ---------------- */
export function assiette(a) {
  const ctl = document.getElementById("assiette-controls");
  const waffle = document.getElementById("waffle");
  const side = document.getElementById("assiette-side");
  const photoA = document.querySelector("#photo-abondance img"), photoF = document.querySelector("#photo-faim img");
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

  // 100 carrés : ressources suisses, puis aliments importés pour le bétail, puis importations
  const nOwn = Math.round(own), nFeed = Math.round(feed), nImp = 100 - nOwn - nFeed;
  const cells = [...Array(nOwn).fill("own"), ...Array(nFeed).fill("feed"), ...Array(nImp).fill("imp")];
  const COL = { own: "var(--s1)", feed: "var(--s3)", imp: "var(--s2)" };
  const nodes = cells.map((k) => { const i = el("i", { style: `background:${COL[k]}` }); waffle.append(i); return i; });
  legend(document.getElementById("assiette-legend"), [
    { label: `Produit en Suisse avec des ressources suisses (${fmtPct(own, 1)})`, color: COL.own },
    { label: `Produit en Suisse avec des aliments importés pour le bétail (${fmtPct(feed, 1)})`, color: COL.feed },
    { label: `Importé (${fmtPct(imp, 1)})`, color: COL.imp },
  ]);

  const gauge = el("div", { class: "gauge" });
  const kcalAt = (r) => (K * (own + (feed + imp) * (1 - r / 100))) / 100;
  const update = () => {
    const keep = 1 - state.r / 100;
    out.textContent = state.r ? `−${state.r} %` : "0 %";
    const keepFeed = Math.round(nFeed * keep), keepImp = Math.round(nImp * keep);
    nodes.forEach((n, i) => {
      const k = cells[i];
      n.classList.toggle("empty", (k === "feed" && i - nOwn >= keepFeed) || (k === "imp" && i - nOwn - nFeed >= keepImp));
    });
    // les photos suivent le curseur : l'abondance s'efface, la faim apparaît
    photoA.style.opacity = String(0.25 + 0.75 * keep);
    photoF.style.opacity = String(0.25 + 0.75 * (1 - keep));
    const kcal = kcalAt(state.r);
    side.replaceChildren(
      el("div", { class: "hero-num", text: fmtInt(kcal) }),
      el("div", { class: "hero-label", text: `kcal par personne et par jour (scénario actuel : ${fmtInt(K)}, en ${a.annee})` }),
      gauge,
    );
    drawGauge(kcal);
  };
  const drawGauge = (kcal) => {
    gauge.replaceChildren();
    const W = Math.max(220, gauge.clientWidth || 320), H = 74;
    const x = d3.scaleLinear().domain([0, 3600]).range([0, W - 10]);
    const svg = d3.select(gauge).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img")
      .attr("aria-label", `${fmtInt(kcal)} kcal comparées au seuil de ${a.seuil_humanitaire} kcal`);
    svg.append("rect").attr("x", 0).attr("y", 22).attr("width", x(3600)).attr("height", 14).attr("rx", 4).style("fill", "var(--grid)");
    svg.append("rect").attr("x", 0).attr("y", 22).attr("width", x(kcal)).attr("height", 14).attr("rx", 4)
      .style("fill", kcal < a.seuil_humanitaire ? "var(--bad)" : "var(--s1)");
    for (const [v, lab, yT, anchor] of [[a.seuil_humanitaire, `Seuil humanitaire ${fmtInt(a.seuil_humanitaire)}`, 10, "middle"], [K, `Actuel ${fmtInt(K)}`, 58, "end"]]) {
      svg.append("line").attr("x1", x(v)).attr("x2", x(v)).attr("y1", 16).attr("y2", 44).style("stroke", "var(--ink)").style("stroke-width", 1.5);
      svg.append("text").attr("x", x(v)).attr("y", yT).attr("text-anchor", anchor).text(lab);
    }
    if (kcal < a.seuil_humanitaire) svg.append("text").attr("x", 0).attr("y", 72).style("fill", "var(--ink)").style("font-weight", 600).text("⚠ Sous le seuil humanitaire");
  };
  update();
  let lastW = 0;
  new ResizeObserver(() => {
    const w = gauge.clientWidth;
    if (w && Math.abs(w - lastW) > 4) { lastW = w; drawGauge(kcalAt(state.r)); }
  }).observe(document.getElementById("card-assiette"));
  document.getElementById("assiette-takeaway").textContent =
    `Frontières fermées, la production actuelle fournirait environ ${fmtInt(kcalAt(100))} kcal par personne et par jour, ${fmtPct(own)} de notre consommation et moins que le seuil humanitaire de ${fmtInt(a.seuil_humanitaire)} kcal. ` +
    "Moins d'importations, c'est moins de nourriture, et donc plus de faim. Il faudrait réorganiser la production (moins de bétail, plus de cultures pour l'alimentation humaine) et puiser dans les réserves obligatoires.";
  dataTable(document.getElementById("card-assiette"), ["Baisse des importations", "kcal / personne / jour", "Part de l'assiette actuelle"],
    [0, 25, 50, 75, 100].map((r) => [`−${r} %`, fmtInt(kcalAt(r)), fmtPct(own + (feed + imp) * (1 - r / 100))]));
}
