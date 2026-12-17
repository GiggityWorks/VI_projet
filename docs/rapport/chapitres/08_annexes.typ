#import "@preview/cmarker:0.1.8"
#import "../style.typ": gris

= Annexe : documents de cadrage et prompts

Ces documents ont servi de prompts pour générer et faire évoluer l'application (chapitre 4). Ils sont reproduits tels quels, dans l'ordre où nous les avons utilisés : les trois documents de cadrage ont produit le prototype, puis la critique a produit la version finale. Ils se trouvent aussi dans le dossier `prompt/` du dépôt.

#let document-prompt(titre, fichier) = {
  heading(level: 2, titre)
  set heading(outlined: false, numbering: none)
  show quote: it => block(inset: (left: 0.8em, y: 0.2em), stroke: (left: 2pt + gris), text(style: "italic", it.body))
  columns(2, gutter: 1.4em, text(size: 8.5pt, cmarker.render(read(fichier), h1-level: 3)))
}

#document-prompt([Message clé et objectifs], "/prompt/message_et_objectif.md")
#document-prompt([Public cible et personas], "/prompt/public_et_persona.md")
#document-prompt([Démarche et structure narrative], "/prompt/demarche_et_structure.md")
#document-prompt([Critique de la maquette (12 décembre)], "/prompt/critique.md")
