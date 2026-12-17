#import "style.typ": *

#show: rapport.with(titre: "Nourrir la Suisse de demain")

#page-de-titre(
  titre: [Nourrir la Suisse \ de demain],
  sous-titre: [Autosuffisance alimentaire en Suisse et avenir des métiers de l'agriculture],
  auteurs: [Alan Sottile · Ilan Springenfeld · Nathan Wulliamoz],
  enseignant: [David Grunenwald],
  date: [18 décembre 2026],
)

// Table des matières
#outline(title: [Table des matières], depth: 2)

// Corps du rapport
#include "chapitres/01_introduction.typ"
#saut-de-page.update(false)
#include "chapitres/02_context.typ"
#saut-de-page.update(true)
#include "chapitres/03_etatart.typ"
#include "chapitres/04_methodologie.typ"
#include "chapitres/05_representation.typ"
#include "chapitres/06_analyse.typ"
#include "chapitres/065_limites.typ"
#include "chapitres/07_conclusion.typ"
#include "chapitres/075_references.typ"

// Annexes, numérotées A, A.1, ...
#set heading(numbering: "A.1")
#counter(heading).update(0)
#saut-de-page.update(false)
#include "chapitres/08_annexes.typ"