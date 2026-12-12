// Configuration du document
#set document(
title: "Nourrir la Suisse de demain",
author: ("Alan Sottile", "Ilan Springenfeld", "Nathan Wulliamoz"),
date: auto,
)

// Notes de bas de page
#show footnote.entry: set text(size: 9pt)
#set footnote.entry(separator: line(length: 30%, stroke: 0.5pt))

// Mise en page
#set page(
  paper: "a4",
  margin: (x: 2.5cm, y: 2.5cm),
  numbering: "1",
  header: context {
    if counter(page).get().first() > 1 [
      #set text(size: 9pt, fill: black)
      #grid(
        columns: (1fr, 1fr),
        align: (left, right),
        [Nourrir la Suisse de demain],
        [Visualisation de l'Information - SA26],
      )
      #line(length: 100%, stroke: 0.5pt + black)
    ]
  },
  footer: context {
    if counter(page).get().first() > 1 [
      #set text(size: 9pt, fill: black)
      #line(length: 100%, stroke: 0.5pt + black)
      #align(center, counter(page).display("1"))
    ]
  },
)

// Typographie
#set text(font: "New Computer Modern", size: 11pt, lang: "fr")
#set par(justify: true, leading: 0.65em, spacing: 1.1em)

// Titres : numérotation et espacement
#set heading(numbering: "1.1")
#show heading: set block(above: 1.8em, below: 1em)
#show heading.where(level: 1): set block(above: 0em, below: 1.4em)
#show heading.where(level: 1): set text(size: 18pt)
#show heading.where(level: 2): set block(above: 2em, below: 1.1em)

// Chaque chapitre commence sur une nouvelle page
#show heading.where(level: 1): it => {
pagebreak(weak: true)
it
}

// Page de titre
#align(center)[
  #v(2em)
  #text(size: 11pt, fill: black)[Visualisation de l'Information - SA26]

  #v(1em)
  #text(size: 28pt, weight: "bold")[Nourrir la Suisse de demain]

  #v(2.5em)
  #text(size: 10pt, fill: gray)[Étudiants] \
  Alan Sottile, Ilan Springenfeld et Nathan Wulliamoz

  #v(1.2em)
  #text(size: 10pt, fill: gray)[Enseignant] \
  David Grunenwald

  #v(2em)
  #text(size: 11pt)[18 décembre 2026]
]

#pagebreak()

// Table des matières
#outline(title: [Table des matières], depth: 3)

// Corps du rapport
#include "chapitres/01_introduction.typ"
#include "chapitres/02_context.typ"
#include "chapitres/03_etatart.typ"
#include "chapitres/04_methodologie.typ"
#include "chapitres/05_representation.typ"
#include "chapitres/06_analyse.typ"
#include "chapitres/07_conclusion.typ"