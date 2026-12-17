= Analyse

Dans ce chapitre, nous allons prendre 3 graphiques de notre web app finale et les comparer avec leur version générée dans notre deuxième prototype (le premier prototype de notre projet final), afin d'illustrer notre démarche et de justifier nos modifications en utilisant les concepts vus en cours.

#pagebreak()
== Taux d'autosuffisance par produit

Le premier exemple est tiré de notre partie présentant la dépendance de la Suisse par rapport à l'importation. Nous y montrons l'évolution, par année, de la production de différents produits ainsi que le seuil d'autosuffisance atteint ou non.

#figure(
  image("../images/ex1_original.png", width: 100%),
  caption: [Taux d'autosuffisance par produit, version du prototype],
)

=== Critique du prototype

*Interaction incohérente :* Le sélecteur d'année ne modifiait que le graphique de gauche car le graphique de droite était fixe. En tant qu'utilisateur, on s'attendrait à voir les deux réagir puisqu'ils sont côte à côte. Comme on a vu en cours, cela va contre la règle "Least surprise" des règles de l'utilisabilité.

*Couleurs choisies :* Le bleu et le vert désignaient les produits animaux et végétaux à gauche mais les taux brut et végétal à droite, ce qui faisait que la même couleur avait deux sens sur le même écran. On s'est aussi rendu compte, en utilisant le simulateur de daltonisme, que le rouge couplé au vert posait problème.

*Data ink ratio :* Il y avait aussi des améliorations à faire au niveau du data ink ratio, comme la répétition du pourcentage à la droite de chaque ligne, et la longueur continue des barres sans enlever de l'encre à l'endroit des seuils.

#pagebreak()
=== Choix de la version finale

#figure(
  image("../images/ex1_final.png", width: 100%),
  caption: [Taux d'autosuffisance par produit, version finale],
)

Nous avons décidé de lier les deux graphiques. Le graphique de gauche reste le même, et celui de droite affiche maintenant l'évolution globale ou celle d'un produit spécifique au fil des années. Nous n'avons gardé que la valeur nette car nous ne voulions pas compliquer la vue, l'importance du graphe étant de montrer qu'on est en dessous du seuil d'autosuffisance pour beaucoup de produits. 

Cliquer sur une barre du graphique de gauche ou choisir un produit dans la liste déroulante met à jour le graphique de droite. Ce choix utilise les catégories *select* et *connect* de Stasko. Nous avons aussi mis la barre sélectionnée en surbrillance (*focus* et *context*) afin de rappeler à l'utilisateur ce qu'il est en train d'observer. 

Pour améliorer le data-ink ratio, nous avons retiré les pourcentages à droite des barres et dessiné les lignes de graduation en blanc, comme vu en cours.

Au niveau des couleurs pour les daltoniens, nous avons totalement supprimé le rouge comme nous ne gardons que les valeurs nettes. Notre graphe est donc bleu, vert, gris et noir, ce qui ne pose pas de problème d'accessibilité.

Nous avions vu en cours qu'idéalement, le graphe de gauche devrait être répliqué à droite afin de pouvoir comparer deux années différentes. Cependant, avec la solution des détails globaux ou d'un produit à droite, la comparaison est quand même possible sans avoir besoin de répéter un graphe.


#pagebreak()
== L'assiette sans importations

Le deuxième exemple se trouve dans l'acte II (_Alerter_), qui présente les menaces pesant sur notre approvisionnement. Après le climat, nous voulions rendre concret un risque géopolitique : que mangerait-on en Suisse si les importations diminuaient, voire s'arrêtaient (conflit, fermeture des frontières) ? Il fallait que le lecteur comprenne d'un coup d'œil qu'environ la moitié de ce que nous mangeons dépend de l'étranger, et ce que cela représente concrètement dans son assiette.

#figure(
  image("../images/ex2_original.png", width: 100%, height: 6.3cm, fit: "contain"),
  caption: [L'assiette sans importations, version du prototype],
)

Dans le prototype, l'assiette était un diagramme en gaufre de 100 carrés (un carré = 1 % des calories consommées), séparé en trois catégories : produit en Suisse avec des ressources suisses, produit en Suisse avec des aliments importés pour le bétail, et importé. Un curseur et trois préréglages permettaient de réduire les importations, ce qui vidait les carrés concernés et faisait baisser le nombre de kilocalories et la jauge comparée au seuil humanitaire. Deux photos encadraient le graphique : un étal de marché (« l'abondance ») et des enfants pendant la famine néerlandaise de 1944-1945 (« la faim »), dont l'opacité suivait le curseur.

=== Critique du prototype

*Photos et message :* Les deux photos prenaient plus de place que la visualisation elle-même et détournaient l'attention des données. Celle de la famine, surtout, jouait sur l'émotion avec une situation qui n'a rien à voir avec la Suisse d'aujourd'hui. C'est exactement ce que Hans rejette (des discours biaisés, déconnectés de la réalité), et cela risquait de paraître idéologique à Damien, qui se braque devant des propositions trop radicales. Le graphique perdait donc en crédibilité auprès de nos deux personas.

*Métaphore incohérente :* Le titre parlait d'assiette, mais le graphique était une grille de carrés posée sur un disque gris à peine visible. La métaphore ne servait à rien, et l'œil devait compter des carrés pour estimer une proportion.

*Trop de catégories :* La catégorie intermédiaire (produit en Suisse grâce à du fourrage importé) est juste, mais elle demande une explication que le lecteur n'a pas le temps de lire. Elle obligeait aussi à utiliser trois couleurs, dont un vert et un orange, une paire que les personnes atteintes de deutéranopie distinguent mal.

*Contrôles redondants :* Les trois préréglages (« Scénario actuel », « Importations −50 % », « Frontières fermées ») faisaient la même chose que le curseur. Deux contrôles pour une seule variable ajoutent de la charge sans apporter d'information.

*Chiffre abstrait :* « 1 568 kcal » ne parle pas à grand monde. Pour Damien, qui veut du concret, il manquait un équivalent plus parlant.

#pagebreak()
=== Choix de la version finale

#figure(
  grid(
    columns: (1fr, 1fr),
    column-gutter: 0.8em,
    row-gutter: 0.4em,
    image("../images/ex2_final.png", width: 100%),
    image("../images/ex2_final_fermees.png", width: 100%),
    text(size: 8pt)[Situation actuelle],
    text(size: 8pt)[Importations réduites de 100 % : la part perdue reste visible en gris],
  ),
  caption: [L'assiette sans importations, version finale],
)

Nous avons transformé la gaufre en une vraie assiette : un disque avec un bord, partagé en deux parts. Avec seulement deux catégories, un diagramme circulaire reste lisible, et il montre bien une relation partie-tout, ici la part de l'assiette qui vient de l'étranger. La métaphore porte maintenant le message au lieu de le décorer.

Comme pour le premier exemple, nous ne gardons que le taux d'auto-approvisionnement *net* : la production suisse nette (46,1 %, en bleu) et tout ce qui dépend des importations, aliments et fourrages (53,9 %, en rouge). Le bleu et le rouge restent distincts pour les daltoniens. Le rouge est aussi la couleur d'alerte de toute l'application : il désigne ici ce qui nous rend vulnérables, et la jauge l'utilise de la même façon.

Quand on déplace le curseur, la part importée ne disparaît pas : elle devient grise et reste à sa place dans l'assiette. Le lecteur voit en même temps ce qu'il reste et ce qu'il a perdu, comme le principe _focus + context_ vu en cours, et le changement s'explique de lui-même (règle de la moindre surprise). Nous avons retiré les préréglages et gardé le curseur seul, qui suffit et donne un retour immédiat.

Le chiffre principal est maintenant accompagné d'un équivalent en repas (un repas = 700 kcal, un tiers du seuil humanitaire) : « 1 568 kcal, soit environ 2,2 repas » parle plus que les kilocalories seules. Le seuil humanitaire reste toutefois affiché en kilocalories, car c'est la valeur de référence des normes Sphere et du PAM, et Hans doit pouvoir la vérifier. La jauge passe au rouge et affiche « Sous le seuil humanitaire » quand on descend sous les 2 100 kcal : la couleur suffit à repérer l'alerte, sans lire les chiffres.

Enfin, nous avons supprimé les photos d'abondance et de famine pour ne garder que celle de la Sechseläutenplatz de Zurich plantée de pommes de terre en 1942 (plan Wahlen), placée sous le graphique. Elle montre que le scénario n'est pas théorique : il est déjà arrivé en Suisse. C'est un fait historique et vérifiable, qui convient mieux à notre public qu'une image choc.

Le graphique final est plus sobre, mais son message est plus direct : la moitié de l'assiette dépend de l'étranger, et sans elle, on passe sous le seuil humanitaire. Moins de catégories, une seule commande et une métaphore cohérente le rendent plus rapide à lire pour Damien et plus crédible pour Hans.


#pagebreak()
== Troisième

Situer cette partie et la raison de son existence

vite fait présenter le graphique de base (après le premier prompt (4d0e6f8)), a quoi il servait avec capture d'ecran

le critiquer par rapport aux conceptes du cours(UX, accessibilité, data ink ration,...))
argumenter nos choix de représentation, d'interaction et d'utilisabilté, et aussi par rapport au message qu'on voulait faire

capture d'ecran du résultat une fois les modifs appliquées et vite fait un petit paragraphe de conclusion par rapport à la représentation, l'interaction et l'utilisabilité






TODO: là on parle de nos choix (du coup 3 sous-chapitres qui donnent chacun un exemple des choix qu'on a fait par rapport aux conceptes du cours(UX, accessibilité, data ink ration,...))
argumente vos choix de représentation, d'interaction et d'utilisabilté 