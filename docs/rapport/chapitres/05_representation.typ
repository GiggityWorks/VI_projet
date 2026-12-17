= Représentation

Ce chapitre présente l'application terminée : comment le récit est construit, quelles règles de design nous avons tirées de nos personas, l'identité visuelle, les principes communs à tous les graphiques, puis une courte visite acte par acte. L'application est une seule page web, écrite en HTML, CSS et JavaScript avec la bibliothèque D3.js, qui se lit en faisant défiler l'écran. Les choix faits pour trois graphiques en particulier sont détaillés au chapitre 6.

== Un récit en quatre actes

L'application suit la structure définie au chapitre 2 : *constater*, *alerter*, *agir*, *décider*. Elle s'ouvre sur une accroche qui pose la thèse en une phrase, la même que dans notre présentation orale : « La résilience future de la Suisse dépend directement de sa capacité à renforcer son autosuffisance alimentaire. » Quatre chiffres clés suivent (population, auto-approvisionnement net, emplois agricoles, réchauffement), puis le plan des quatre actes.

#figure(
  image("../images/representation/accroche.png", width: 85%),
  caption: [L'accroche : la thèse, quatre chiffres clés et le plan des quatre actes],
)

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

L'ordre n'est pas neutre : on ne propose des solutions (acte III) et un outil de décision (acte IV) qu'une fois le constat posé et les risques montrés. L'application se termine sur l'appel à l'action et les quatre piliers de notre message, chacun relié aux graphiques qui le justifient.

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

L'application reprend le style typographique suisse des affiches des années 1950-1960 : fond blanc, grands titres très gras, aplats de couleur et filets noirs. Ce style est sobre, ce qui convient à Hans, et il évoque la Suisse sans recourir à des clichés.

*Une couleur, un sens.* Nous avons réduit la palette à quatre couleurs, et chacune garde le même sens dans tous les graphiques, ce qui évite au lecteur de relire la légende à chaque fois :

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

*Typographie.* Archivo extra-gras pour les titres et les grands chiffres, Inter pour le texte. Ce sont deux polices sans empattement, très lisibles à l'écran.

*Format.* Une seule page, sur une colonne, qu'on fait défiler. Une barre fixe en haut de l'écran indique l'acte en cours et la progression de la lecture, et permet de sauter d'un acte à l'autre. La page s'adapte aux écrans étroits (téléphone, tablette).

#figure(
  image("../images/representation/nav.png", width: 100%),
  caption: [La barre de navigation : l'acte en cours en rouge, la progression de la lecture],
)

== Principes communs à tous les graphiques

Chaque graphique suit la même structure, ce qui rend l'application prévisible :

+ *un titre qui donne le message*, et pas seulement le sujet (« Autant de terres, autant de production… et beaucoup plus d'habitants » plutôt que « Population et production ») ;
+ *le graphique*, avec le moins d'encre possible : pas de cadre, des graduations discrètes, les valeurs écrites au bout des courbes plutôt que dans une légende éloignée ;
+ *une phrase à retenir*, soulignée d'un filet rouge, pour le lecteur pressé ;
+ *la source*, avec un lien vers la page d'origine ;
+ *« Voir les données »* : un tableau dépliable avec les valeurs exactes du graphique.

#figure(
  image("../images/representation/pyramide.png", width: 48%),
  caption: [Structure commune : titre-message, graphique, chiffre clé, source et tableau « Voir les données » déplié],
)

*Interactions.* Nous suivons le principe de Shneiderman : d'abord une vue d'ensemble, puis le détail à la demande. Les interactions restent simples et toujours facultatives : le message se lit sans rien toucher. Le survol affiche les valeurs exactes. Le clic sélectionne un élément et met à jour un autre graphique (catégories _select_ et _connect_ de Yi et al.), par exemple un produit dans le graphique de l'auto-approvisionnement, ou une technologie dans le schéma de l'acte III. Les curseurs servent aux scénarios « et si » : réchauffement, baisse des importations, hypothèses du simulateur. Chaque changement donne un retour immédiat.

*Accessibilité.* Chaque graphique porte une description textuelle (attribut `aria-label`) lue par les lecteurs d'écran, et le tableau « Voir les données » donne accès aux valeurs sans passer par le visuel.

== Visite de l'application

=== Acte I : constater

L'acte s'ouvre sur l'écart qui fonde tout le récit : depuis 1985, la population a augmenté de 40 % alors que la production n'a progressé que de 2,6 % et que la surface agricole a reculé. Les trois séries sont exprimées en écart depuis 1985, sur un seul axe. Suivent le Sankey de l'utilisation du sol (77 760 ha de terres agricoles devenues surfaces d'habitat entre 1985 et 2018), l'auto-approvisionnement par produit, l'âge des chef·fes d'exploitation (56 % ont 50 ans ou plus) et l'attractivité du métier.

#figure(
  image("../images/representation/ciseaux.png", width: 85%),
  caption: [Acte I : population, production et surface agricole depuis 1985],
)

=== Acte II : alerter

L'acte présente les menaces. Les bandes de réchauffement montrent que la Suisse s'est réchauffée de 2,8 °C depuis la fin du XIX#super[e] siècle. Le graphique des cultures de demain permet de choisir une station et un niveau de réchauffement, et montre quelles cultures sortent de leur plage idéale et lesquelles y entrent. La Sicile sert d'effet miroir : un comparateur d'images satellites, avec une poignée à faire glisser, montre l'île avant et après la sécheresse de 2023-2024, et un graphique en barres montre le recul des rendements (jusqu'à −13,6 % pour les olives). L'acte se termine sur l'assiette sans importations (chapitre 6).

#figure(
  image("../images/representation/miroir.png", width: 70%),
  caption: [Acte II : l'effet miroir de la Sicile, comparateur avant/après et rendements],
)

=== Acte III : agir

Un schéma en trois colonnes relie les menaces, les technologies et leurs effets. Une technologie est toujours sélectionnée (l'automatisation au départ) : ses liens sont mis en avant et les autres restent pâles (_focus + context_). Cliquer sur une technologie, une menace ou un effet change la sélection et met à jour une fiche courte : un chiffre clé (par exemple −21 heures d'astreinte par semaine avec un robot de traite), un résumé, un point d'attention et un lien vers une source officielle suisse.

#figure(
  image("../images/etatart/nous_technos.png", width: 85%),
  caption: [Acte III : le schéma menaces → technologies → effets et la fiche de l'automatisation],
)

=== Acte IV : décider

Le simulateur projette le taux d'auto-approvisionnement net jusqu'en 2055. Quatre scénarios préréglés (tendances actuelles, choc climatique, rupture des importations, investissement dans la technologie) donnent un point de départ ; trois curseurs (effet du climat, intrants importés, investissement technologique) et les trois scénarios démographiques de l'OFS permettent d'affiner. Sous le graphique, trois chiffres résument le résultat (taux en 2055, habitants nourris par la production suisse, calories par personne en autarcie), et le modèle est écrit en clair avec ses hypothèses. Avec les tendances actuelles, le taux passe de 46 % à 39 % en 2055.

#figure(
  image("../images/etatart/nous_simulateur.png", width: 85%),
  caption: [Acte IV : le simulateur, ses scénarios, ses curseurs et ses hypothèses affichées],
)

L'application se termine sur l'appel à l'action : inscrire le soutien à la relève agricole et à la modernisation technologique à l'agenda politique, avec les quatre piliers de notre message.

#figure(
  image("../images/representation/appel.png", width: 85%),
  caption: [L'appel à l'action et les quatre piliers du message],
)
