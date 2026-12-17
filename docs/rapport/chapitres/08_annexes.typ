#import "@preview/cmarker:0.1.8"
#import "../style.typ": gris, gris-clair

= Annexe : documents de cadrage et prompts

Ces documents ont servi de prompts pour générer et faire évoluer l'application (chapitre 4). Ils sont reproduits tels quels, dans l'ordre où nous les avons utilisés : les trois documents de cadrage ont produit le prototype, puis la critique a produit la version finale. Ils se trouvent aussi dans le dossier `prompt/` du dépôt.

#let document-prompt(titre, fichier, saut: true) = {
  if saut { pagebreak() }
  heading(level: 2, titre)
  set heading(outlined: false, numbering: none)
  show quote: it => block(width: 100%, fill: rgb("#f3f3f3"), inset: (x: 0.9em, y: 0.6em), radius: 2pt, it.body)
  show heading.where(level: 3): set text(size: 11pt, fill: gris)
  show heading.where(level: 3): set block(above: 1em, below: 0.8em)
  show heading.where(level: 4): set text(size: 10pt)
  show heading.where(level: 4): set block(above: 1.4em, below: 0.6em)
  show heading.where(level: 5): set text(size: 9pt, font: "Inter", weight: "bold")
  show line: set line(stroke: 0.4pt + gris-clair)
  text(size: 9pt, cmarker.render(read(fichier).replace(regex("^# [^\n]*\n+(---\n)?"), ""), h1-level: 3))
}

#document-prompt([Message clé et objectifs], "/prompt/message_et_objectif.md", saut: false)
#document-prompt([Public cible et personas], "/prompt/public_et_persona.md")
#document-prompt([Démarche et structure narrative], "/prompt/demarche_et_structure.md")
#document-prompt([Critique de la maquette (12 décembre)], "/prompt/critique.md")
