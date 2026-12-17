// Mise en page du rapport : même identité que l'application et la présentation (« affiche suisse »).
// Archivo extra-gras pour les titres, Inter pour le texte, noir + rouge suisse, filets noirs.
// Les polices sont dans fonts/ : compiler avec --font-path fonts (voir README.md).

#let rouge = rgb("#e30613")
#let bleu = rgb("#0057b8")
#let gris = rgb("#666666")
#let gris-clair = rgb("#e2e2e2")
#let titres = ("Archivo", "Inter")
#let texte = ("Inter",)

// Mettre à false avant un chapitre pour qu'il suive le précédent sur la même page.
#let saut-de-page = state("saut-de-page", true)

#let rapport(titre: "", body) = {
  set document(title: titre, author: ("Alan Sottile", "Ilan Springenfeld", "Nathan Wulliamoz"), date: auto)

  set page(
    paper: "a4",
    margin: (x: 2.3cm, top: 2.5cm, bottom: 2.3cm),
    header: context {
      if counter(page).get().first() > 1 {
        set text(font: texte, size: 8pt, fill: gris)
        grid(columns: (1fr, 1fr), align: (left, right), [#box(width: 5pt, height: 5pt, fill: rouge) #h(4pt) #titre], [Visualisation de l'information · SA26])
        v(-4pt)
        line(length: 100%, stroke: 0.6pt + black)
      }
    },
    footer: context {
      if counter(page).get().first() > 1 {
        set text(font: texte, size: 8pt, fill: gris)
        align(right, counter(page).display("1"))
      }
    },
  )

  set text(font: texte, size: 10pt, lang: "fr", fill: rgb("#111111"))
  set par(justify: true, leading: 0.68em, spacing: 1.15em)
  set list(indent: 0.6em, marker: text(fill: rouge)[▪])
  set enum(indent: 0.6em, numbering: n => text(fill: rouge, weight: "bold")[#n.])

  // titres
  set heading(numbering: "1.1")
  show heading: set text(font: titres, weight: "bold", fill: black)
  show heading: set par(justify: false)
  show heading.where(level: 1): it => {
    context if saut-de-page.get() { pagebreak(weak: true) } else { v(2.2em, weak: true) }
    set text(size: 24pt, weight: "extrabold", tracking: -0.02em)
    block(above: 0em, below: 1.4em, {
      line(length: 100%, stroke: 3pt + black)
      v(0.3em)
      if it.numbering != none { text(fill: rouge)[#counter(heading).display(it.numbering)] + h(0.4em) }
      it.body
    })
  }
  show heading.where(level: 2): set text(size: 14pt, weight: "extrabold", tracking: -0.01em)
  show heading.where(level: 2): set block(above: 1.9em, below: 0.9em)
  show heading.where(level: 3): set text(size: 11pt, font: texte, weight: "bold")
  show heading.where(level: 3): set block(above: 1.5em, below: 0.7em)
  show heading.where(level: 4): set text(size: 10pt, font: texte, weight: "semibold", fill: gris)

  // table des matières
  show outline.entry.where(level: 1): it => {
    v(0.6em)
    strong(it)
  }

  // figures et tableaux
  set figure(gap: 0.8em)
  show figure: set block(above: 1.6em, below: 1.6em)
  show figure.caption: set text(size: 8.5pt, fill: gris)
  set figure.caption(separator: [ · ])
  show figure.where(kind: table): set figure.caption(position: top)
  set table(
    inset: (x: 6pt, y: 5pt),
    stroke: (x, y) => (
      top: if y == 0 { 0pt } else { 0.5pt + gris-clair },
      bottom: if y == 0 { 2pt + black } else { 0pt },
    ),
  )
  show table.cell: set text(size: 9pt)
  show table.cell.where(y: 0): set text(weight: "bold")
  show table: set par(justify: false)

  // citations, liens, notes
  show quote.where(block: true): it => block(
    inset: (left: 1em, y: 0.3em),
    stroke: (left: 4pt + rouge),
    text(font: titres, weight: "extrabold", size: 13pt, it.body),
  )
  show link: it => underline(stroke: 0.8pt + rouge, offset: 2pt, it)
  show footnote.entry: set text(size: 8pt)
  set footnote.entry(separator: line(length: 25%, stroke: 0.5pt))
  show raw: set text(size: 8.5pt)

  body
}

// Page de titre
#let page-de-titre(titre: "", sous-titre: "", auteurs: "", enseignant: "", date: "") = {
  set page(header: none, footer: none)
  v(5cm)
  text(font: titres, weight: "bold", size: 10pt)[#box(width: 8pt, height: 8pt, fill: rouge) #h(6pt) Visualisation de l'information · SA26]
  v(0.8em)
  text(font: titres, weight: "extrabold", size: 44pt, tracking: -0.03em, hyphenate: false)[#par(leading: 0.15em, justify: false, titre)]
  v(0.8em)
  text(size: 13pt, sous-titre)
  v(1.4em)
  line(length: 100%, stroke: 3pt + black)
  v(0.4em)
  text(weight: "bold", size: 11pt, auteurs)
  linebreak()
  text(size: 9pt, fill: gris)[Enseignant : #enseignant · HES-SO Master · #date]
  pagebreak()
}

// Figure « eux / nous » : l'exemple du domaine en haut, notre visualisation en dessous, chacun en pleine
// largeur pour rester lisible. Une comparaison occupe environ une page.
// Chemins des images relatifs à ce fichier (ex. "images/etatart/ext_csh.png").
#let comparaison(haut, legende-h, bas, legende-b, legende, hauteur: 7.6cm) = {
  let etiquette(t, c) = text(font: titres, weight: "extrabold", size: 8.5pt, fill: c, upper(t))
  figure(
    block(width: 100%, {
      set align(left)
      etiquette([Ailleurs], gris)
      v(0.2em)
      align(center, image(haut, width: 100%, height: hauteur, fit: "contain"))
      v(0.1em)
      text(size: 8.5pt, fill: gris, legende-h)
      v(0.9em)
      etiquette([Chez nous], rouge)
      v(0.2em)
      align(center, image(bas, width: 100%, height: hauteur, fit: "contain"))
      v(0.1em)
      text(size: 8.5pt, fill: gris, legende-b)
    }),
    caption: legende,
  )
}

// Fiche persona : portrait à gauche, texte à droite, environ une demi-page.
#let persona(portrait, corps) = block(
  width: 100%,
  breakable: false,
  above: 1.6em,
  below: 1.6em,
  stroke: (top: 3pt + black),
  inset: (top: 0.9em),
  grid(
    columns: (4.6cm, 1fr),
    column-gutter: 1.2em,
    image(portrait, width: 100%),
    {
      show heading.where(level: 3): set block(above: 0em, below: 0.7em)
      show heading.where(level: 3): set text(font: titres, weight: "extrabold", size: 14pt)
      show heading.where(level: 4): set block(above: 0.9em, below: 0.4em)
      corps
    },
  ),
)
