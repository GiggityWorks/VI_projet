/* Acte III · Technologies agricoles : état de l'art.
   Approche « Overview first, details on demand » :
   1. Schéma 3 colonnes épuré (Menaces → Technologies → Effets) : seuls les liens actifs s'illuminent.
   2. Zone détail sous le schéma : carte informative concise (avec lien officiel suisse « En savoir plus »)
      et photographie illustrative du sujet sélectionné. */
/* global d3 */
import { responsive, el } from "./lib.js";

const svgIn = (node, W, H, label) =>
  d3.select(node).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", label);

const lines = (sel, arr, lh = 15) => {
  const n = arr.length;
  arr.forEach((t, i) =>
    sel.append("tspan")
      .attr("x", sel.attr("x"))
      .attr("dy", i === 0 ? `${-(n - 1) * lh / 2 + 4}px` : `${lh}px`)
      .text(t)
  );
  return sel;
};

export function technos(data) {
  const carteNode = document.getElementById("techno-carte");
  const detailNode = document.getElementById("techno-detail");
  if (!carteNode || !detailNode || !data) return;

  const { menaces: MENACES, technologies: TECHNOS, effets: EFFETS } = data;
  const technoById = Object.fromEntries(TECHNOS.map((t) => [t.id, t]));
  const menaceById = Object.fromEntries(MENACES.map((m) => [m.id, m]));
  const effetById = Object.fromEntries(EFFETS.map((e) => [e.id, e]));

  // État interactif partagé entre le schéma et la carte détail
  const state = {
    selectedTechId: TECHNOS[0].id, // une piste sélectionnée par défaut au chargement
    filterNode: null,              // { kind: "m" | "e", id } si l'utilisateur clique une menace ou un effet
    hoverNode: null,               // { kind: "m" | "t" | "e", id } au survol
  };

  const techsForNode = (node) => {
    if (!node) return new Set([state.selectedTechId]);
    if (node.kind === "t") return new Set([node.id]);
    if (node.kind === "m") return new Set(TECHNOS.filter((t) => t.menaces.includes(node.id)).map((t) => t.id));
    if (node.kind === "e") return new Set(TECHNOS.filter((t) => t.effets.includes(node.id)).map((t) => t.id));
    return new Set([state.selectedTechId]);
  };

  const renderDetail = () => {
    detailNode.replaceChildren();
    const tech = technoById[state.selectedTechId] || TECHNOS[0];

    // Si une menace ou un effet est sélectionné et concerne plusieurs technologies, barre de bascule discrète
    if (state.filterNode) {
      const matching = [...techsForNode(state.filterNode)].map((id) => technoById[id]);
      if (matching.length > 1) {
        const src = state.filterNode.kind === "m" ? menaceById[state.filterNode.id] : effetById[state.filterNode.id];
        const prefix = state.filterNode.kind === "m" ? "Pistes face à" : "Pistes pour";
        const bar = el("div", { class: "techno-filter-bar" }, [
          el("span", { class: "techno-filter-label", text: `${prefix} « ${src.l.join(" ")} » :` }),
          el("div", { class: "seg wrap-seg", role: "group", "aria-label": "Technologies liées" },
            matching.map((t) => {
              const btn = el("button", {
                type: "button",
                text: t.l.join(" "),
                "aria-pressed": String(t.id === tech.id),
              });
              btn.addEventListener("click", () => {
                state.selectedTechId = t.id;
                syncDiagram();
                renderDetail();
              });
              return btn;
            })
          ),
        ]);
        detailNode.append(bar);
      }
    }

    // Carte informative (gauche)
    const infoCard = el("article", { class: "techno-info-card" }, [
      el("div", { class: "techno-info-head" }, [
        el("span", { class: "tag", text: tech.tag }),
        el("h4", { text: tech.titre }),
      ]),
      el("div", { class: "techno-kpi" }, [
        el("span", { class: "techno-kpi-val", text: tech.chiffre }),
        el("span", { class: "techno-kpi-lbl", text: tech.chiffre_label }),
      ]),
      el("p", { class: "techno-resume", text: tech.resume }),
      el("p", { class: "techno-limite", text: `Point d'attention : ${tech.limite}` }),
      el("div", { class: "techno-card-foot" }, [
        el("span", { class: "techno-source-org", text: tech.source.org }),
        el("a", {
          class: "techno-more",
          href: tech.source.url,
          target: "_blank",
          rel: "noopener",
          title: `${tech.source.label} (${tech.source.org})`,
          text: "En savoir plus →",
        }),
      ]),
    ]);

    // Illustration photographique (droite)
    const visual = el("figure", { class: "techno-visual" }, [
      el("img", {
        src: tech.illustration.src,
        alt: tech.illustration.alt,
        loading: "lazy",
      }),
      el("figcaption", {}, [
        document.createTextNode(tech.illustration.caption),
        el("span", { class: "credit", text: tech.illustration.credit }),
      ]),
    ]);

    detailNode.append(el("div", { class: "techno-detail-grid" }, [infoCard, visual]));
  };

  let syncDiagram = () => {};

  const holder = d3.select(carteNode).append("div").node();
  responsive(holder, (W) => {
    holder.replaceChildren();
    const narrow = W < 640;
    const H = narrow ? 370 : 320;
    const top = 30;
    const bw = narrow ? (W - 16) / 3 - 4 : Math.min(205, W / 4.2);
    const btw = narrow ? bw : Math.min(220, W / 3.8);
    const bh = narrow ? 46 : 44;
    const xs = [bw / 2 + 2, W / 2, W - bw / 2 - 2];

    const col = (arr, i) =>
      arr.map((d, k) => ({ ...d, x: xs[i], y: top + (k + 0.5) * ((H - top) / arr.length) }));

    const M = col(MENACES, 0);
    const T = col(TECHNOS, 1);
    const E = col(EFFETS, 2);
    const byId = Object.fromEntries([...M, ...T, ...E].map((d) => [d.id, d]));

    const svg = svgIn(holder, W, H, "Schéma interactif : menaces, technologies agricoles et effets attendus");
    const fs = narrow ? 10.5 : 13;

    [["Menaces", 0, "var(--s2)"], ["Technologies", 1, "var(--ink)"], ["Effets attendus", 2, "var(--s3)"]].forEach(([t, i, color]) =>
      svg.append("text")
        .attr("x", xs[i])
        .attr("y", 16)
        .attr("text-anchor", "middle")
        .attr("class", "label-ink")
        .style("font-size", `${narrow ? 10 : 12}px`)
        .style("text-transform", "uppercase")
        .style("letter-spacing", "0.06em")
        .style("fill", color)
        .text(t)
    );

    const links = [];
    for (const t of T) {
      for (const m of t.menaces) links.push({ t: t.id, a: byId[m], b: t, kind: "m" });
      for (const e of t.effets) links.push({ t: t.id, a: t, b: byId[e], kind: "e" });
    }
    const half = (d) => (T.includes(d) ? btw : bw) / 2;
    const curve = (l) => {
      const x0 = l.a.x + half(l.a);
      const x1 = l.b.x - half(l.b);
      const mx = (x0 + x1) / 2;
      return `M${x0},${l.a.y} C${mx},${l.a.y} ${mx},${l.b.y} ${x1},${l.b.y}`;
    };

    const lk = svg.append("g")
      .attr("class", "techno-links")
      .selectAll("path")
      .data(links)
      .join("path")
      .attr("d", curve)
      .style("fill", "none")
      .style("stroke", (l) => (l.kind === "m" ? "var(--s2)" : "var(--s3)"));

    const makeBoxes = (items, kind, cls, stroke, w = bw) => {
      const g = svg.append("g")
        .selectAll("g")
        .data(items)
        .join("g")
        .attr("class", `techno-node ${cls}`)
        .attr("transform", (d) => `translate(${d.x},${d.y})`)
        .attr("role", "button")
        .attr("tabindex", "0")
        .attr("aria-label", (d) => d.l.join(" "));

      g.append("rect")
        .attr("x", -w / 2)
        .attr("y", -bh / 2)
        .attr("width", w)
        .attr("height", bh)
        .attr("rx", 4)
        .style("fill", "var(--surface)")
        .style("stroke", stroke);

      g.append("text")
        .attr("x", 0)
        .attr("y", 0)
        .attr("text-anchor", "middle")
        .attr("class", "label-ink")
        .style("font-size", `${fs}px`)
        .each(function (d) { lines(d3.select(this), d.l, fs + 3); });

      const activate = (d) => {
        if (kind === "t") {
          state.selectedTechId = d.id;
          state.filterNode = null;
        } else {
          state.filterNode = { kind, id: d.id };
          const matching = [...techsForNode(state.filterNode)];
          if (matching.length && !matching.includes(state.selectedTechId)) {
            state.selectedTechId = matching[0];
          }
        }
        syncDiagram();
        renderDetail();
      };

      g.on("pointerenter", (ev, d) => {
        state.hoverNode = { kind, id: d.id };
        syncDiagram();
      })
        .on("pointerleave", () => {
          state.hoverNode = null;
          syncDiagram();
        })
        .on("click", (ev, d) => activate(d))
        .on("keydown", (ev, d) => {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            activate(d);
          }
        });

      return g;
    };

    const gm = makeBoxes(M, "m", "n-m", "var(--s2)");
    const gt = makeBoxes(T, "t", "n-t", "var(--neutral)", btw);
    const ge = makeBoxes(E, "e", "n-e", "var(--s3)");

    syncDiagram = () => {
      const activeNode = state.hoverNode || state.filterNode || { kind: "t", id: state.selectedTechId };
      const activeTechIds = techsForNode(activeNode);

      // Liens : ultra-discrets au repos, nets uniquement pour la sélection ou le survol
      lk.style("stroke-opacity", (l) => {
        if (!activeTechIds.has(l.t)) return 0.08;
        if (activeNode.kind === "m" && l.kind === "m" && l.a.id !== activeNode.id) return 0.14;
        if (activeNode.kind === "e" && l.kind === "e" && l.b.id !== activeNode.id) return 0.14;
        return 0.88;
      }).style("stroke-width", (l) => (activeTechIds.has(l.t) ? 2.6 : 1.2));

      const isLit = (d, kind) => {
        if (activeNode.kind === kind && activeNode.id === d.id) return true;
        if (kind === "t") return activeTechIds.has(d.id);
        return links.some((l) => activeTechIds.has(l.t) && (l.a.id === d.id || l.b.id === d.id));
      };

      gm.style("opacity", (d) => (isLit(d, "m") ? 1 : 0.35))
        .attr("aria-pressed", (d) => String(state.filterNode?.kind === "m" && state.filterNode.id === d.id))
        .select("rect")
        .style("stroke-width", (d) => (state.filterNode?.kind === "m" && state.filterNode.id === d.id ? 3 : 1.8))
        .style("fill", (d) => (state.filterNode?.kind === "m" && state.filterNode.id === d.id ? "color-mix(in srgb, var(--s2) 10%, var(--surface))" : "var(--surface)"));

      gt.style("opacity", (d) => (isLit(d, "t") ? 1 : 0.38))
        .attr("aria-pressed", (d) => String(d.id === state.selectedTechId))
        .select("rect")
        .style("stroke", (d) => (d.id === state.selectedTechId ? "var(--ink)" : activeTechIds.has(d.id) ? "var(--ink-2)" : "var(--neutral)"))
        .style("stroke-width", (d) => (d.id === state.selectedTechId ? 2.8 : 1.5))
        .style("fill", (d) => (d.id === state.selectedTechId ? "var(--wash)" : "var(--surface)"));

      ge.style("opacity", (d) => (isLit(d, "e") ? 1 : 0.35))
        .attr("aria-pressed", (d) => String(state.filterNode?.kind === "e" && state.filterNode.id === d.id))
        .select("rect")
        .style("stroke-width", (d) => (state.filterNode?.kind === "e" && state.filterNode.id === d.id ? 3 : 1.8))
        .style("fill", (d) => (state.filterNode?.kind === "e" && state.filterNode.id === d.id ? "color-mix(in srgb, var(--s3) 10%, var(--surface))" : "var(--surface)"));
    };

    syncDiagram();
  });

  renderDetail();
}
