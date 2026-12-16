= Analyse

Dans ce chapitre, nous allons prendre 3 graphiques de notre web app finale et les comparer avec leur version générée dans notre deuxième prototype (le premier prototype de notre projet final), afin d'illustrer notre démarche et de justifier nos modifications en utilisant les concepts vus en cours.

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


== Deuxième

Situer cette partie et la raison de son existence

vite fait présenter le graphique de base (après le premier prompt (4d0e6f8)), a quoi il servait avec capture d'ecran

le critiquer par rapport aux conceptes du cours(UX, accessibilité, data ink ration,...))
argumenter nos choix de représentation, d'interaction et d'utilisabilté, et aussi par rapport au message qu'on voulait faire

capture d'ecran du résultat une fois les modifs appliquées et vite fait un petit paragraphe de conclusion par rapport à la représentation, l'interaction et l'utilisabilité


== Troisième

Situer cette partie et la raison de son existence

vite fait présenter le graphique de base (après le premier prompt (4d0e6f8)), a quoi il servait avec capture d'ecran

le critiquer par rapport aux conceptes du cours(UX, accessibilité, data ink ration,...))
argumenter nos choix de représentation, d'interaction et d'utilisabilté, et aussi par rapport au message qu'on voulait faire

capture d'ecran du résultat une fois les modifs appliquées et vite fait un petit paragraphe de conclusion par rapport à la représentation, l'interaction et l'utilisabilité






TODO: là on parle de nos choix (du coup 3 sous-chapitres qui donnent chacun un exemple des choix qu'on a fait par rapport aux conceptes du cours(UX, accessibilité, data ink ration,...))
argumente vos choix de représentation, d'interaction et d'utilisabilté 