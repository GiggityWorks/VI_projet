#import "../style.typ": comparaison

= État de l'art

L'autosuffisance alimentaire, le climat ou la démographie agricole sont déjà visualisés par des offices fédéraux, des médias et des sites spécialisés. Pour situer nos choix, nous avons suivi la même démarche pour chaque visualisation de notre application :

+ extraire le *sens* du graphique, c'est-à-dire ce que nous voulons que le lecteur retienne ;
+ chercher comment ce message est transmis ailleurs dans le domaine ;
+ en déduire les choix possibles, et justifier le nôtre.

Le tableau ci-dessous résume la comparaison pour toutes nos visualisations. Nous détaillons ensuite trois exemples, chacun sur une page, avec l'exemple du domaine au-dessus et notre version en dessous.

== Synthèse pour toutes nos visualisations

#figure(
  table(
    columns: (auto, 1fr, 1.25fr),
    align: left,
    table.header([*Visualisation*], [*Ce qui se fait dans le domaine*], [*Notre choix, et pourquoi*]),
    [Population et production], [Graphiques séparés (OFAG, Agristat) ; double axe, déconseillé#footnote[Stephen Few, « Dual-Scaled Axes in Graphs: Are They Ever the Best Solution? », 2008.] ; indice 100], [Écart en % depuis 1985 sur un seul axe : « +40 % » se lit sans calcul],
    [Utilisation du sol], [Cartes de l'OFS ; blocs proportionnels d'Our World in Data#footnote[#link("https://ourworldindata.org/global-land-for-agriculture")[ourworldindata.org/global-land-for-agriculture]]], [Sankey 1985 → 2018 : montre des transferts entre catégories],
    [Dépendance par produit], [Barres et courbes statiques ; jour de l'auto-approvisionnement (USP)], [Barres liées à la courbe du produit choisi : l'ensemble et le détail sur un écran],
    [Âge des chef·fes], [Pyramide des âges (OFS), contour superposé], [Histogramme 2000 / 2025 côte à côte : pas de sexe dans nos données, comparaison plus facile],
    [Réchauffement], [Écarts à la norme (MétéoSuisse) ; bandes d'Ed Hawkins#footnote[_Show Your Stripes_, #link("https://showyourstripes.info")[showyourstripes.info]]], [Bandes reprises pour la Suisse, avec légende et valeurs au survol : forme déjà connue],
    [Cultures de demain], [Cartes d'aptitude climatique (Agroscope), pour spécialistes], [Plages de température de 18 cultures et un curseur de réchauffement],
    [Effet miroir], [Comparateur satellite avant/après (NASA Earth Observatory)], [Même comparateur, complété par les rendements ISTAT : une image ne prouve pas une perte],
    [Assiette], [Textes, calendrier USP, carte de scénarios (CSH)], [Assiette interactive à un seul curseur],
    [Technologies], [Technology Radar (Thoughtworks)], [Schéma menaces → technologies → effets],
    [Simulateur], [En-ROADS ; tableau de bord des scénarios de l'OFS], [Projection 2055 à 3 curseurs, hypothèses affichées],
  ),
  caption: [Nos visualisations comparées aux pratiques du domaine],
)

#pagebreak()
== Trois exemples en détail

*L'assiette sans importations.* _Sens :_ environ la moitié de notre assiette dépend de l'étranger ; sans importations, il ne reste pas assez pour se nourrir. _Ce qui se fait :_ le sujet est surtout traité en texte (scénario d'Agroscope repris par swissinfo#footnote[« Would the Swiss starve if all imports were blocked? », swissinfo.ch, 19 juillet 2018, #link("https://www.swissinfo.ch/eng/politics/would-the-swiss-starve-if-all-imports-were-blocked-/44268664")[swissinfo.ch]] et le _Beobachter_#footnote[« Kartoffeln statt Kotelett », _Beobachter_, 14 avril 2022, #link("https://www.beobachter.ch/umwelt/wie-sich-die-schweiz-selbst-ernahren-konnte-367642")[beobachter.ch]]) ou par un seul chiffre, comme le « jour de l'auto-approvisionnement » de l'Union suisse des paysans#footnote[USP, communiqué du 16 juillet 2025, #link("https://www.agirinfo.com/fileadmin/agir/Medias/Communique_de_presse/2025/07/16072025_CP_USP_Approvisionnement.pdf")[agirinfo.com]]. Le _Food Supply Shock Explorer_ du Complexity Science Hub de Vienne propose un scénario interactif, mais mondial et pour experts#footnote[#link("https://vis.csh.ac.at/food-supply-shocks/")[vis.csh.ac.at/food-supply-shocks]]. _Notre choix :_ la métaphore de l'assiette, que tout le monde comprend, et l'interaction « et si » réduite à un seul curseur, pour la Suisse uniquement (chapitre 6).

#comparaison(
  "images/etatart/ext_csh.png", [_Food Supply Shock Explorer_ : un pays, un produit, les pertes sur une carte du monde],
  "images/ex2_final.png", [Notre assiette : un seul curseur, la Suisse uniquement],
  [Deux façons de montrer « et si les importations s'arrêtaient »],
  hauteur: 6.6cm,
)

#pagebreak()
*Les technologies agricoles.* _Sens :_ il existe des technologies concrètes pour répondre à chaque menace. _Ce qui se fait :_ le format le plus connu pour faire l'état d'un ensemble de technologies est le _Technology Radar_ de Thoughtworks, qui classe des points par type (quadrants) et par niveau de recommandation (anneaux)#footnote[#link("https://www.thoughtworks.com/radar")[thoughtworks.com/radar]]. _Notre choix :_ un radar classe par maturité, une information qui sert peu à un parlementaire. Notre message est « menace → solution → effet » : nous avons donc choisi un schéma en trois colonnes qui relie les trois, avec une fiche par technologie.

#comparaison(
  "images/etatart/ext_radar.png", [_Technology Radar_ (Thoughtworks, vol. 25)],
  "images/etatart/nous_technos.png", [Notre schéma menaces → technologies → effets],
  [Classer par maturité ou relier un problème à sa solution],
)

#pagebreak()
*Le simulateur.* _Sens :_ l'autosuffisance de 2055 dépend de choix faits aujourd'hui, et le lecteur doit pouvoir les tester. _Ce qui se fait :_ _En-ROADS_ (Climate Interactive et MIT Sloan) est un simulateur de politiques climatiques utilisé avec des décideurs, y compris des membres du Congrès américain : près de vingt curseurs, une projection jusqu'en 2100 mise à jour immédiatement#footnote[#link("https://www.climateinteractive.org/en-roads/")[climateinteractive.org/en-roads]]. _Notre choix :_ la même intention (donner les moyens de décider sans dicter de plan), avec beaucoup moins de paramètres : 3 curseurs, 3 scénarios de population et 4 scénarios préréglés, pour ne pas perdre Damien.

#comparaison(
  "images/etatart/ext_enroads.png", [_En-ROADS_ : près de 20 curseurs, projection jusqu'en 2100],
  "images/etatart/nous_simulateur.png", [Notre simulateur : 3 curseurs, une courbe jusqu'en 2055],
  [Même intention, beaucoup moins de paramètres],
  hauteur: 6.3cm,
)

En résumé, les visualisations existantes sont soit des chiffres isolés ou des articles, soit des publications statiques, soit des outils puissants mais destinés aux experts. Nous avons repris des formes déjà connues du public (bandes de réchauffement, assiette, comparateur avant/après) et les avons réunies dans un récit en quatre actes, adapté à des parlementaires.
