= Représentation

Ce chapitre présente les choix qui valent pour toute l'application : la structure du récit, les règles de design tirées de nos personas, l'identité visuelle et les principes communs à tous les graphiques. L'application est une seule page web (HTML, CSS, JavaScript et D3.js) qui se lit en faisant défiler l'écran. Les choix propres à certains graphiques sont détaillés au chapitre 6.

== Un récit en quatre actes

L'application suit la structure définie au chapitre 2 : *constater*, *alerter*, *agir*, *décider*. Elle s'ouvre sur une accroche qui pose la thèse, quatre chiffres clés et le plan des quatre actes, et se termine sur l'appel à l'action et les quatre piliers du message.

#figure(
  table(
    columns: (auto, 1fr, 1fr),
    align: left,
    table.header([*Acte*], [*Question posée au lecteur*], [*Visualisations*]),
    [I. Constater], [Où en sommes-nous ?], [Population et production depuis 1985, Sankey de l'utilisation du sol, auto-approvisionnement par produit, âge des chef·fes d'exploitation, attractivité du métier],
    [II. Alerter], [Qu'est-ce qui menace notre situation ?], [Bandes de réchauffement, cultures de demain, la Sicile avant et après la sécheresse, l'assiette sans importations],
    [III. Agir], [Quels leviers existent ?], [Schéma menaces → technologies → effets, avec une fiche par technologie],
    [IV. Décider], [Que faire d'ici 2055 ?], [Simulateur de l'auto-approvisionnement net, puis appel à l'action],
  ),
  caption: [Les quatre actes de l'application],
)

#import "../style.typ": gris, gris-clair, rouge

=== Le fil du raisonnement

L'ordre des actes n'est pas un simple classement par thème. Chaque acte répond à la question que le précédent laisse ouverte : c'est ce qui transforme une suite de graphiques en argument. Les trois premiers actes forment un récit guidé, que le lecteur suit en faisant défiler la page. Le quatrième lui laisse la main, avec un outil à explorer librement. Segel et Heer appellent cette forme le « verre à martini » : un passage étroit où l'auteur guide, puis une ouverture où le lecteur explore.

Pour chaque acte, nous avons choisi un graphique central qui porte la réponse. Chaque bloc ci-dessous montre ce graphique, ce qu'il apprend au lecteur et, en gris, la question qu'il ouvre pour l'acte suivant.

#let etape(img, acte, question, montre, suite) = block(breakable: false, above: 0.9em, below: 0.9em, {
  line(length: 100%, stroke: 0.5pt + gris-clair)
  v(0.4em)
  grid(
    columns: (7.2cm, 1fr),
    column-gutter: 1.2em,
    image(img, width: 100%, height: 5.4cm, fit: "contain"),
    {
      set par(justify: false)
      text(size: 8.5pt, weight: "bold", fill: rouge, upper(acte))
      v(-0.4em)
      text(weight: "bold", question)
      v(-0.2em)
      montre
      v(-0.2em)
      text(fill: gris)[→ #suite]
    },
  )
})

#etape("../images/representation/ciseaux.png", [Acte I · constater], [Où en sommes-nous ?],
  [Depuis 1985, la population a augmenté de 40 % et la production de 2,6 % seulement. Les deux courbes partent du même point, ce qui rend l'écart visible sans calcul. Le lecteur comprend que le problème est structurel : l'écart se comble par les importations.],
  [Si nous dépendons déjà de l'étranger, que se passe-t-il quand quelque chose se dérègle ?])

#etape("../images/representation/miroir.png", [Acte II · alerter], [Qu'est-ce qui menace cette situation ?],
  [La Sicile avant et après la sécheresse de 2023-2024 : les images satellite, puis la baisse des rendements. Nous montrons ce qui est déjà arrivé ailleurs, sous un climat que la Suisse pourrait connaître, plutôt qu'une prévision. Le risque devient concret et vérifiable.],
  [Le risque est réel : sur quoi pouvons-nous agir ?])

#etape("../images/etatart/nous_technos.png", [Acte III · agir], [Quels leviers existent ?],
  [Chaque menace est reliée aux technologies qui y répondent et à leurs effets. Le schéma montre qu'il existe des réponses concrètes, mais aussi qu'aucune ne suffit seule : l'automatisation aide la relève, pas le climat.],
  [Lesquelles soutenir, et avec quel effet d'ici 2055 ?])

#etape("../images/etatart/nous_simulateur.png", [Acte IV · décider], [Que faire d'ici 2055 ?],
  [Le lecteur choisit ses hypothèses (climat, intrants, technologie, population) et voit la projection changer. Avec les tendances actuelles, le taux tombe à 39 % ; en investissant dans la technologie, il remonte à 45 %. La conclusion ne lui est pas imposée : il la tire lui-même, ce qui convient à Damien.],
  [L'appel à l'action : inscrire la relève et la modernisation à l'agenda politique.])

== Des règles de design tirées des personas

Nos deux personas ne servaient pas seulement à décrire le public : nous avons transformé chacun de leurs traits en règle de design, appliquée à toute l'application.

#figure(
  table(
    columns: (auto, 1fr, 1.4fr),
    align: left,
    table.header([*Persona*], [*Trait*], [*Règle de design*]),
    table.cell(rowspan: 3)[Damien \ veut aller vite], [Peu de temps], [Un message par graphique, écrit dans son titre],
    [Veut du concret], [Quatre chiffres clés dès l'accroche, des équivalents parlants (kcal traduites en repas)],
    [Se braque si on lui impose], [Un simulateur où il choisit lui-même ses hypothèses],
    table.cell(rowspan: 3)[Hans \ veut pouvoir vérifier], [Vérifie tout], [Une source cliquable et les données consultables sous chaque graphique],
    [Se méfie des données biaisées], [Les hypothèses du simulateur affichées, les chiffres qui nous contredisent montrés tels quels],
    [Le fond avant la forme], [Peu de couleurs, pas de décor ni de photo choc],
  ),
  caption: [Les traits des personas traduits en règles de design],
)

La règle « les chiffres qui nous contredisent restent » mérite un exemple : les entrées en apprentissage agricole ont augmenté de 13 % depuis 2010, ce qui va contre l'idée d'un métier qui n'attire plus. Nous l'affichons quand même, et notre argument s'appuie sur d'autres chiffres (emplois agricoles −57 % depuis 1975, revenu à 70 % du salaire médian). Hans perdrait confiance s'il découvrait que nous avons caché ce chiffre.

== Identité visuelle : l'affiche suisse

L'application reprend le style des affiches suisses des années 1950-1960 : fond blanc, grands titres très gras, aplats et filets noirs. Il est sobre, ce qui convient à Hans, et évoque la Suisse sans clichés.

*Une couleur, un sens.* Quatre couleurs seulement, chacune avec le même sens dans tous les graphiques : le lecteur n'a pas à relire la légende.

#figure(
  table(
    columns: (auto, auto, 1fr),
    align: (center, left, left),
    table.header([], [*Couleur*], [*Sens*]),
    box(width: 1.2em, height: 1em, fill: rgb("#e30613")), [Rouge], [Ce qui alerte : la dépendance, la population qui grandit, un seuil franchi],
    box(width: 1.2em, height: 1em, fill: rgb("#0057b8")), [Bleu], [Ce que nous produisons nous-mêmes],
    box(width: 1.2em, height: 1em, fill: rgb("#009a6e")), [Vert], [La terre, les surfaces agricoles],
    box(width: 1.2em, height: 1em, fill: rgb("#9e9e9e")), [Gris], [La référence, ce qui est perdu ou passé],
  ),
  caption: [La palette de l'application],
)

Le rouge et le bleu restent bien distincts pour les personnes daltoniennes, contrairement au couple rouge-vert, que nous avons évité. Une exception assumée : dans le graphique des cultures de demain, le bleu signifie « trop frais » et le rouge « trop chaud », parce que cette convention de température est plus forte que notre propre code.

*Typographie et format.* Archivo extra-gras pour les titres et les chiffres, Inter pour le texte. Une seule page sur une colonne, avec une barre fixe qui indique l'acte en cours et la progression de la lecture. La page s'adapte aux écrans étroits.

== Principes communs à tous les graphiques

Chaque graphique suit la même structure, ce qui rend l'application prévisible. La figure ci-dessous découpe un graphique de l'acte I (l'âge des chef·fes d'exploitation) en ses cinq éléments.

#let zone(img, texte) = (
  table.cell(inset: (x: 0pt, y: 6pt), image(img, width: 100%)),
  table.cell(inset: (left: 1.2em, y: 6pt), align: horizon, texte),
)

#figure(
  table(
    columns: (7.4cm, 1fr),
    stroke: (x, y) => (top: if y > 0 { 0.5pt + gris } else { 0pt }),
    align: left,
    ..zone("../images/representation/structure/1_titre.png", [*1. Un titre qui donne le message*, et pas seulement le sujet : « des fermiers déjà âgés, et qui vieillissent » plutôt que « Âge des chef·fes d'exploitation ».]),
    ..zone("../images/representation/structure/2_graphique.png", [*2. Le graphique*, avec le moins d'encre possible : pas de cadre, des graduations discrètes, les valeurs écrites au bout des courbes plutôt que dans une légende éloignée.]),
    ..zone("../images/representation/structure/3_chiffre.png", [*3. Un chiffre clé ou une phrase à retenir*, pour le lecteur pressé. Ailleurs dans l'application, la phrase est soulignée d'un filet rouge.]),
    ..zone("../images/representation/structure/4_source.png", [*4. La source*, avec un lien vers la page d'origine.]),
    ..zone("../images/representation/structure/5_donnees.png", [*5. « Voir les données »* : un tableau dépliable avec les valeurs exactes du graphique (déplié ici).]),
  ),
  kind: image,
  caption: [Les cinq éléments communs à tous les graphiques],
)

*Interactions.* Nous suivons le principe de Shneiderman : d'abord une vue d'ensemble, puis le détail à la demande. Les interactions restent simples et toujours facultatives : le message se lit sans rien toucher. Le survol affiche les valeurs exactes. Le clic sélectionne un élément et met à jour un autre graphique (catégories _select_ et _connect_ de Yi et al.), par exemple un produit dans le graphique de l'auto-approvisionnement, ou une technologie dans le schéma de l'acte III. Les curseurs servent aux scénarios « et si » : réchauffement, baisse des importations, hypothèses du simulateur. Chaque changement donne un retour immédiat.

*Accessibilité.* Chaque graphique porte une description textuelle (attribut `aria-label`) lue par les lecteurs d'écran, et le tableau « Voir les données » donne accès aux valeurs sans passer par le visuel.
