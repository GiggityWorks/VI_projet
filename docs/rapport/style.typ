// Les réglages de mise en page sont regroupés ici.
#let accent = rgb("#4B2A70")
#let texte_secondaire = rgb("#515463")
#let filet = rgb("#DCD9E3")
#let police_titres = ("Noto Sans", "Libertinus Serif")

#let mise_en_page(body) = {
  set document(title: "RunTracker", author: ("Arlind Baftiju", "Alan Sottile"))
  set page(
    paper: "a4",
    margin: (x: 24mm, top: 20mm, bottom: 22mm),
    footer: context [
      #line(length: 100%, stroke: 0.45pt + filet)
      #v(3pt)
      #text(font: police_titres, size: 8.5pt, fill: texte_secondaire)[
        RunTracker #h(1fr) #counter(page).display("1")
      ]
    ],
  )
  set text(font: "Libertinus Serif", size: 12pt, lang: "fr", hyphenate: false, fill: rgb("#252630"))
  set par(leading: 0.7em, spacing: 0.9em)
  set heading(numbering: "1.1")
  show heading: set text(font: police_titres, weight: "regular")
  show heading.where(level: 1): set text(size: 16pt, fill: accent)
  show heading.where(level: 1): set block(above: 16pt, below: 7pt)
  show heading.where(level: 2): set text(size: 12.5pt, fill: rgb("#393145"))
  show heading.where(level: 2): set block(above: 12pt, below: 5pt)
  show heading.where(level: 3): set text(size: 11.5pt, fill: texte_secondaire)
  show heading.where(level: 3): set block(above: 9pt, below: 4pt)
  show outline.entry: set text(size: 10.5pt)
  show link: set text(fill: accent)
  show regex("\\bTODO\\b"): set text(fill: accent)
  set figure.caption(separator: [#h(0.55em)])
  show figure.caption: set text(size: 10pt, fill: texte_secondaire)
  set table(
    inset: (x: 6pt, y: 6pt),
    stroke: none,
    fill: (_, row) => if row == 0 { rgb("#F0EDF4") } else if calc.odd(row) { rgb("#FAF9FB") },
  )
  show table.cell: set text(size: 10.5pt)
  body
}
