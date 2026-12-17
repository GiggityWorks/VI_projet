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

L'ordre n'est pas neutre : on ne propose des solutions (acte III) et un outil de décision (acte IV) qu'une fois le constat posé et les risques montrés. Les quatre figures suivantes montrent un graphique de chaque acte.

#let acte(img, legende) = figure(image(img, width: 100%, height: 10.4cm, fit: "contain"), caption: legende)

#acte("../images/representation/ciseaux.png")[Acte I, constater : la population a augmenté de 40 % depuis 1985, la production de 2,6 % seulement]
#acte("../images/representation/miroir.png")[Acte II, alerter : la Sicile avant et après la sécheresse de 2023-2024, et la baisse des rendements]
#acte("../images/etatart/nous_technos.png")[Acte III, agir : chaque menace reliée aux technologies qui y répondent et à leurs effets]
#acte("../images/etatart/nous_simulateur.png")[Acte IV, décider : le simulateur de l'auto-approvisionnement jusqu'en 2055]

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

#grid(
  columns: (1fr, 8.4cm),
  column-gutter: 1.4em,
  [
Chaque graphique suit la même structure, ce qui rend l'application prévisible :

+ *un titre qui donne le message*, et pas seulement le sujet (« Autant de terres, autant de production… et beaucoup plus d'habitants » plutôt que « Population et production ») ;
+ *le graphique*, avec le moins d'encre possible : pas de cadre, des graduations discrètes, les valeurs écrites au bout des courbes plutôt que dans une légende éloignée ;
+ *une phrase à retenir*, soulignée d'un filet rouge, pour le lecteur pressé ;
+ *la source*, avec un lien vers la page d'origine ;
+ *« Voir les données »* : un tableau dépliable avec les valeurs exactes du graphique.
  ],
  figure(
    image("../images/representation/pyramide.png", width: 100%),
    caption: [Structure commune : titre-message, graphique, chiffre clé, source et « Voir les données » déplié],
  ),
)

*Interactions.* Nous suivons le principe de Shneiderman : d'abord une vue d'ensemble, puis le détail à la demande. Les interactions restent simples et toujours facultatives : le message se lit sans rien toucher. Le survol affiche les valeurs exactes. Le clic sélectionne un élément et met à jour un autre graphique (catégories _select_ et _connect_ de Yi et al.), par exemple un produit dans le graphique de l'auto-approvisionnement, ou une technologie dans le schéma de l'acte III. Les curseurs servent aux scénarios « et si » : réchauffement, baisse des importations, hypothèses du simulateur. Chaque changement donne un retour immédiat.

*Accessibilité.* Chaque graphique porte une description textuelle (attribut `aria-label`) lue par les lecteurs d'écran, et le tableau « Voir les données » donne accès aux valeurs sans passer par le visuel.
