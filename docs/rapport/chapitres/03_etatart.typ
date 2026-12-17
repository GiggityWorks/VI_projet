// Figure « eux / nous » : exemple du domaine à gauche, notre visualisation à droite
#let comparaison(gauche, legende-g, droite, legende-d, legende, ratio: (1fr, 1fr)) = figure(
  grid(
    columns: ratio,
    column-gutter: 1em,
    row-gutter: 0.5em,
    align: (center + horizon),
    image(gauche, width: 100%), image(droite, width: 100%),
    text(size: 9pt)[#legende-g], text(size: 9pt)[#legende-d],
  ),
  caption: legende,
)

= État de l'art

Notre projet ne part pas de rien : l'autosuffisance alimentaire, le climat ou la démographie agricole sont déjà visualisés par des offices fédéraux, des médias et des sites spécialisés. Pour situer nos choix, nous avons suivi la même démarche pour chaque visualisation de notre application :

+ extraire le *sens* du graphique, c'est-à-dire ce que nous voulons que le lecteur retienne ;
+ chercher comment ce message est transmis ailleurs dans le domaine (sites, outils, médias, rapports) ;
+ en déduire les choix que nous aurions pu faire, et expliquer celui que nous avons retenu.

Les sections suivantes suivent l'ordre de l'application, de l'acte I à l'acte IV.

== Une population qui grandit plus vite que la production

*Ce que nous voulons montrer :* depuis 1985, la population suisse a fortement augmenté alors que la surface agricole et la production sont restées à peu près stables. L'écart entre les deux courbes est le point de départ de tout notre récit.

*Ce qui se fait :* les publications officielles (Rapport agricole de l'OFAG, Agristat) présentent ces grandeurs séparément, chacune dans son graphique et dans son unité (habitants, hectares, tonnes ou calories). Pour comparer des séries d'unités différentes, deux solutions reviennent souvent : le graphique à double axe, déconseillé parce que l'échelle choisie pour chaque axe décide de l'impression donnée#footnote[Stephen Few, « Dual-Scaled Axes in Graphs: Are They Ever the Best Solution? », _Visual Business Intelligence Newsletter_, 2008.], et la normalisation sur une année de référence (indice 100 ou variation en %), que propose par exemple l'option « changement relatif » des graphiques d'Our World in Data#footnote[#link("https://ourworldindata.org")[ourworldindata.org]].

*Notre choix :* trois courbes sur un même axe, exprimées en écart depuis 1985 (+40 % pour la population). Nous avions d'abord un indice 1985 = 100, mais « +40 % » se lit directement, sans devoir soustraire 100. Cette forme en « ciseaux » montre l'écart d'un coup d'œil, ce dont Damien a besoin.

== Où partent les terres agricoles

*Ce que nous voulons montrer :* la surface agricole ne peut pas augmenter, et elle recule surtout au profit des surfaces d'habitat (9,5 ha par jour).

*Ce qui se fait :* la statistique de la superficie de l'OFS (relevés de 1985, 1997, 2009 et 2018) est diffusée sous forme de cartes, de tableaux et de brochures#footnote[OFS, statistique de la superficie : #link("https://www.bfs.admin.ch")[bfs.admin.ch]]. Les cartes montrent bien _où_ le sol change, mais pas _de quoi vers quoi_. Our World in Data, dans « Half of the world's habitable land is used for agriculture », découpe les terres du globe en blocs proportionnels emboîtés (terres habitables, agriculture, élevage, cultures)#footnote[#link("https://ourworldindata.org/global-land-for-agriculture")[ourworldindata.org/global-land-for-agriculture]] : très lisible pour une répartition, mais figé dans le temps.

*Notre choix :* un diagramme de Sankey entre 1985 et 2018. C'est la forme adaptée pour un _transfert_ entre catégories : la largeur des flux montre que l'habitat grandit en prenant aux terres agricoles. Une carte aurait été plus précise géographiquement, mais notre public n'a pas besoin de savoir quelle commune est touchée.

#comparaison(
  "../images/etatart/ext_owid.png", [Our World in Data : répartition mondiale des terres (CC BY)],
  "../images/etatart/nous_sankey.png", [Notre Sankey : utilisation du sol en Suisse, 1985 → 2018],
  [Une répartition figée face à des transferts entre catégories dans le temps],
)

== La dépendance aux importations, produit par produit

*Ce que nous voulons montrer :* près de la moitié de nos calories viennent de l'étranger, et la situation varie beaucoup selon les produits.

*Ce qui se fait :* Agristat et le Rapport agricole publient le taux d'auto-approvisionnement brut et net sous forme de courbes dans le temps et de barres par produit, dans des documents statiques. L'Union suisse des paysans (USP) traduit ce taux en une date : le « jour de l'auto-approvisionnement », à partir duquel la Suisse ne se nourrirait plus que d'importations (le 2 juillet en 2022, le 17 juillet en 2025)#footnote[USP, communiqués du 1#super[er] juillet 2022 et du 16 juillet 2025, #link("https://www.agirinfo.com/fileadmin/agir/Medias/Communique_de_presse/2025/07/16072025_CP_USP_Approvisionnement.pdf")[agirinfo.com]]. Cette métaphore du calendrier est très efficace dans les médias, mais elle réduit tout à un seul chiffre.

*Notre choix :* des barres par produit avec le seuil de 100 %, liées à la courbe d'évolution du produit choisi. Le lecteur voit à la fois l'ensemble et le détail d'un produit, ce qu'aucune des publications consultées ne permet sans changer de page. Ce graphique est analysé en détail au chapitre 6.

== Le vieillissement des chef·fes d'exploitation

*Ce que nous voulons montrer :* les chef·fes d'exploitation sont âgés et vieillissent (56 % ont 50 ans ou plus en 2025, contre 44 % en 2000), et la relève ne compense pas.

*Ce qui se fait :* la forme classique est la pyramide des âges, que l'OFS utilise pour la population générale, en version statique ou dans le tableau de bord interactif de ses scénarios démographiques 2025-2055#footnote[OFS, scénarios de l'évolution de la population 2025-2055 (tableau de bord et _scrollytelling_), #link("https://www.bfs.admin.ch")[bfs.admin.ch]]. Pour comparer deux années, on superpose souvent le contour de l'ancienne pyramide sur la nouvelle.

*Notre choix :* nous n'avons pas de séparation par sexe, ce qui enlève l'intérêt de la pyramide. Nous avons utilisé un histogramme par tranches de 10 ans, avec 2000 et 2025 côte à côte. Nous avions d'abord essayé le contour en traitillés pour 2000, mais deux barres côte à côte se comparent plus facilement qu'une barre et un contour. Un seul chiffre accompagne le graphique (56 %), pour que Damien retienne l'essentiel.

== Le réchauffement climatique

*Ce que nous voulons montrer :* la Suisse se réchauffe, environ deux fois plus vite que la moyenne mondiale.

*Ce qui se fait :* MétéoSuisse publie des histogrammes d'écart à la norme et des courbes de température. La visualisation la plus connue du domaine reste cependant les bandes de réchauffement (_warming stripes_) du climatologue Ed Hawkins : une bande colorée par année, du bleu au rouge, sans axe ni chiffre#footnote[Ed Hawkins, _#link("https://showyourstripes.info")[Show Your Stripes]_, université de Reading, 2018.]. Elles sont devenues un symbole et sont reconnues presque partout.

*Notre choix :* nous avons repris les bandes, calculées pour la Suisse depuis 1871 à partir des séries homogènes de MétéoSuisse. Elles ont deux avantages pour notre public : elles sont comprises sans lecture d'axe, et beaucoup de lecteurs les ont déjà vues. Comme les bandes seules ne donnent aucune valeur, nous avons ajouté une légende qui explique les couleurs (écart à la moyenne de 1871-1900), l'écart exact de chaque année au survol, et un court article avec les chiffres, pour Hans.

#comparaison(
  "../images/etatart/ext_stripes.png", [_Show Your Stripes_ : le globe, 1850-2025 (Ed Hawkins, CC BY)],
  "../images/etatart/nous_bandes.png", [Nos bandes : la Suisse, 1871-2025, avec titre et légende],
  [Une forme reconnue, reprise et adaptée à la Suisse],
)

== Les cultures de demain

*Ce que nous voulons montrer :* avec le réchauffement, certaines cultures actuelles souffriront, et des cultures du Sud pourraient pousser sur le Plateau.

*Ce qui se fait :* Agroscope travaille sur des cartes d'aptitude climatique, aujourd'hui surtout pour le blé d'automne et le maïs grain#footnote[Agroscope, « Climatic suitability for plant production in Switzerland », #link("https://www.agroscope.admin.ch/en/climatic-suitability-for-plant-production-in-switzerland")[agroscope.admin.ch]]. Ces cartes sont précises mais demandent de choisir une culture et un scénario, et elles s'adressent plutôt aux spécialistes.

*Notre choix :* pour chaque culture, une barre montre sa plage de température optimale (données FAO EcoCrop), et deux lignes verticales montrent la température de l'été à la station choisie, aujourd'hui et « demain ». Un curseur règle le réchauffement, et chaque barre se colore selon que la culture est dans sa plage, trop au frais ou trop au chaud. Le lecteur voit directement quelles cultures sortent de leur plage et lesquelles y entrent. Nous perdons la dimension géographique, mais nous comparons 18 cultures sur un seul graphique.

== L'effet miroir : la Sicile

*Ce que nous voulons montrer :* ce qui arrive aujourd'hui au sud de l'Europe peut arriver demain en Suisse. La sécheresse de 2023-2024 en Sicile sert de miroir.

*Ce qui se fait :* le comparateur d'images satellites avant/après, avec une poignée à faire glisser, est très utilisé pour montrer des sécheresses ou des inondations. Le NASA Earth Observatory l'utilise par exemple pour la sécheresse californienne (2011-2014) ou pour les réservoirs de São Paulo#footnote[NASA Earth Observatory, « The Golden Brown State », #link("https://science.nasa.gov/earth/earth-observatory/the-golden-brown-state-84032/")[science.nasa.gov]].

*Notre choix :* nous avons repris ce comparateur avec deux images Sentinel-2 de la Sicile (2023 et 2024), parce qu'il ne demande aucune explication. Une image ne prouve pas une perte de récolte : nous l'avons donc complétée par l'évolution des rendements de 7 cultures en Sicile (ISTAT), pour que Hans dispose de chiffres.

== L'assiette sans importations

*Ce que nous voulons montrer :* environ la moitié de notre assiette dépend de l'étranger. Si les importations baissent, il ne reste pas assez pour se nourrir.

*Ce qui se fait :* le sujet est surtout traité en texte. Swissinfo#footnote[« Would the Swiss starve if all imports were blocked? », swissinfo.ch, 19 juillet 2018, #link("https://www.swissinfo.ch/eng/politics/would-the-swiss-starve-if-all-imports-were-blocked-/44268664")[swissinfo.ch]] et le Beobachter#footnote[« Kartoffeln statt Kotelett: Wie sich die Schweiz selbst ernähren könnte », _Beobachter_, 14 avril 2022, #link("https://www.beobachter.ch/umwelt/wie-sich-die-schweiz-selbst-ernahren-konnte-367642")[beobachter.ch]] reprennent un scénario d'Agroscope : sans aucune importation, mais avec une production *réorganisée* (beaucoup moins de viande, plus de cultures pour l'alimentation humaine), il resterait environ 2 300 kcal par personne et par jour. Le « jour de l'auto-approvisionnement » de l'USP (voir plus haut) traduit la même idée avec un calendrier. Hors de Suisse, le _Food Supply Shock Explorer_ du Complexity Science Hub de Vienne propose une carte interactive : on choisit un pays qui arrête de produire un aliment, et on voit les pertes se propager à travers le monde#footnote[Complexity Science Hub, _Food Supply Shock Explorer_, #link("https://vis.csh.ac.at/food-supply-shocks/")[vis.csh.ac.at/food-supply-shocks]]. L'outil est puissant mais destiné à des experts. Enfin, l'assiette est une métaphore courante en nutrition, par exemple l'assiette santé de Harvard#footnote[Harvard T.H. Chan School of Public Health, _Healthy Eating Plate_, #link("https://nutritionsource.hsph.harvard.edu/healthy-eating-plate/")[nutritionsource.hsph.harvard.edu]].

*Notre choix :* nous avons combiné la métaphore de l'assiette, que tout le monde comprend, et l'interaction « et si… » des outils de scénario, réduite à un seul curseur. Un point est important pour la crédibilité : notre scénario « frontières fermées » (environ 1 570 kcal) correspond à la production actuelle *sans réorganisation*, ce qui explique l'écart avec le chiffre d'Agroscope. Notre texte précise donc qu'il faudrait réorganiser la production. L'évolution de ce graphique est analysée au chapitre 6.

#comparaison(
  "../images/etatart/ext_csh.png", [_Food Supply Shock Explorer_ : choix d'un pays et d'un produit, pertes sur une carte du monde (Complexity Science Hub)],
  "../images/ex2_final.png", [Notre assiette : un seul curseur, la Suisse uniquement],
  [Deux façons de montrer un scénario « et si les importations s'arrêtaient »],
)

== Les technologies agricoles

*Ce que nous voulons montrer :* il existe des technologies concrètes pour répondre aux menaces, et chacune a des effets précis (rendement, eau, main-d'œuvre).

*Ce qui se fait :* pour faire l'état d'un ensemble de technologies, le format le plus connu est le _Technology Radar_ de Thoughtworks : des points placés dans des quadrants (types de technologies) et des anneaux (niveau de recommandation, du « à adopter » au « à surveiller »)#footnote[Thoughtworks, _Technology Radar_, #link("https://www.thoughtworks.com/radar")[thoughtworks.com/radar]]. Ce format classe les technologies selon leur maturité, mais il ne dit pas à quel problème chacune répond.

*Notre choix :* notre message est « menace → solution → effet ». Nous avons donc choisi un schéma en trois colonnes (menaces, technologies, effets), où seuls les liens actifs sont affichés. Cliquer sur une technologie ouvre une fiche courte avec un chiffre clé et un lien vers une source officielle suisse. Un radar aurait mis en avant la maturité des technologies, une information qui sert peu à un parlementaire.

#comparaison(
  "../images/etatart/ext_radar.png", [_Technology Radar_ : quadrants par type, anneaux par recommandation (Thoughtworks, vol. 25)],
  "../images/etatart/nous_technos.png", [Notre schéma : menaces → technologies → effets, et la fiche de la technologie choisie],
  [Classer par maturité ou relier un problème à sa solution],
  ratio: (2fr, 3fr),
)

== Le simulateur

*Ce que nous voulons montrer :* l'autosuffisance de 2055 dépend de choix faits aujourd'hui. Le lecteur doit pouvoir tester lui-même plusieurs scénarios.

*Ce qui se fait :* l'exemple le plus proche est _En-ROADS_, développé par Climate Interactive et le MIT Sloan : un simulateur de politiques climatiques où l'on bouge des curseurs (énergie, économie, climat) et où la projection jusqu'en 2100 se met à jour immédiatement. Il est utilisé lors de séances avec des décideurs, y compris des membres du Congrès américain#footnote[Climate Interactive, _En-ROADS_, #link("https://www.climateinteractive.org/en-roads/")[climateinteractive.org/en-roads]]. Côté suisse, les scénarios démographiques de l'OFS sont présentés dans un tableau de bord interactif, mais avec des scénarios fixés à l'avance.

*Notre choix :* nous partageons l'intention d'En-ROADS, qui donne les moyens de décider sans dicter de plan, mais avec beaucoup moins de paramètres : 3 curseurs (climat, intrants importés, investissement technologique), les 3 scénarios de population de l'OFS et 4 scénarios préréglés. Le résultat est une seule courbe, le taux d'auto-approvisionnement net jusqu'en 2055. Un simulateur plus complet aurait été plus juste mais aurait perdu Damien, qui veut une synthèse rapide.

#comparaison(
  "../images/etatart/ext_enroads.png", [_En-ROADS_ : près de 20 curseurs et plusieurs graphiques jusqu'en 2100 (Climate Interactive, MIT Sloan)],
  "../images/etatart/nous_simulateur.png", [Notre simulateur : 3 curseurs, 3 scénarios de population, une courbe jusqu'en 2055],
  [Même intention, beaucoup moins de paramètres],
)

== Synthèse

#figure(
  table(
    columns: (auto, 1fr, 1fr),
    align: left,
    stroke: 0.5pt,
    table.header([*Visualisation*], [*Ce qui se fait dans le domaine*], [*Notre choix*]),
    [Population et production], [Graphiques séparés, double axe, indice 100], [Écart en % depuis 1985, un seul axe],
    [Utilisation du sol], [Cartes OFS, blocs proportionnels (OWID)], [Sankey 1985 → 2018],
    [Dépendance par produit], [Barres et courbes statiques, jour de l'auto-approvisionnement], [Barres liées à la courbe du produit choisi],
    [Âge des chef·fes], [Pyramide des âges, contour superposé], [Histogramme, 2000 et 2025 côte à côte],
    [Réchauffement], [Écarts à la norme, bandes d'Ed Hawkins], [Bandes avec légende, survol et article],
    [Cultures de demain], [Cartes d'aptitude climatique (Agroscope)], [Plages de température et curseur],
    [Effet miroir], [Comparateur satellite avant/après (NASA)], [Comparateur et rendements ISTAT],
    [Assiette], [Textes, calendrier USP, carte de scénarios (CSH)], [Assiette interactive à un curseur],
    [Technologies], [Technology Radar], [Schéma menaces → technologies → effets],
    [Simulateur], [En-ROADS, tableau de bord OFS], [Projection 2055 à 3 curseurs],
  ),
  caption: [Nos visualisations comparées aux pratiques du domaine],
)

Dans l'ensemble, les visualisations existantes sont soit des chiffres isolés ou des articles (USP, presse), soit des publications statiques (OFAG, OFS), soit des outils puissants mais destinés aux experts (Agroscope, Complexity Science Hub, En-ROADS). Nous avons repris des formes déjà connues du public (bandes de réchauffement, assiette, comparateur avant/après) et les avons réunies dans un récit en quatre actes, adapté à des parlementaires.
