= Méthodologie

Au niveau de la méthodologie utilisée pour le projet, nous avons opté pour une méthode un peu différente de la norme. Nous avions de la peine à réfléchir à des graphiques pertinents et nous nous sommes dit que de commencer par un prototype généré par Claude pourrait nous aider à démarrer et à nous inspirer.

Le but principal de ce prototype est de pouvoir l'analyser et l'adapter par rapport aux concepts vus dans le cours. Cela nous a paru être une bonne idée comme le code n'était pas forcément le point crucial du projet.

Nous avons donc décidé de travailler en itérations :
  - On commence par générer le prototype
  - On analyse ce qui est bien, ce qui est à supprimer, ce qui est à adapter et ce qui est à ajouter. 
  - On recrée un prompt, et ainsi de suite

Nous avons procédé ainsi jusqu'à avoir notre web app finale qui nous convenait à tous et qui était adaptée par rapport aux concepts vus dans le cours.

#figure(
  image("../images/methodologie/cycle.svg", width: 100%),
  caption: [Notre méthode : idéation, puis plusieurs tours entre prototype et critique, jusqu'à l'application],
)

Avant le premier prototype, nous avons fixé par écrit le message, les personas et la structure en quatre actes : ces documents ont servi de premier prompt. Chaque critique était ensuite rédigée comme une liste de modifications, graphique par graphique, justifiées par les concepts du cours et nos personas, et devenait le prompt suivant (exemple de l'assiette au chapitre 6).

Par souci de transparence, tous les prompts utilisés se trouvent dans notre dépôt GitHub. L'annexe en donne la liste, dans l'ordre dans lequel nous les avons exécutés.

#pagebreak()
== Pivot
Nous avions comme première idée de projet d'alerter sur le déclin du nombre de fermes en Suisse.

Après avoir généré notre premier prototype et l'avoir analysé, nous nous sommes rendu compte que les données étaient contre nous, il y avait certes moins de fermes, mais la surface agricole restait plus ou moins la même, car elles étaient pour la plupart rachetées par d'autres fermes.

Nous n'avions donc plus vraiment de message pertinent, car le rachat de fermes ne pose pas vraiment de problème (mis à part un potentiel monopole, mais ça sortait du sujet qui nous intéressait). Ce prototype nous a cependant permis d'identifier un réel problème : la surface agricole ainsi que la production stagnent, mais la population augmente.

Nous avons donc décidé, grâce à ce premier prototype, de pivoter vers notre sujet actuel que nous trouvons plus concret, percutant et ciblé.

== Choix des données

Nous n'avons utilisé que des données publiques et officielles. C'était une condition pour Hans, qui doit pouvoir retrouver chaque chiffre. Nous avons pris les sources suisses en premier, et des sources internationales pour le reste : les calories, l'Italie et les exigences des cultures.

#figure(
  table(
    columns: (auto, 1fr, 1fr),
    table.header([Source], [Données], [Utilisées pour]),
    [OFS], [Structures agricoles, statistique de la superficie, population et scénarios démographiques, formation professionnelle], [Production et population, Sankey du sol, âge des chef·fes, apprentis, simulateur],
    [Agristat, OFAG, Agroscope], [Rapport agricole 2025 : taux d'auto-approvisionnement ; revenu du travail], [Dépendance par produit, attractivité du métier],
    [MétéoSuisse], [Séries de température homogènes (NBCN)], [Bandes de réchauffement, cultures de demain],
    [FAO], [FAOSTAT (bilans alimentaires), EcoCrop (températures optimales des cultures)], [Assiette, cultures de demain],
    [ISTAT], [Surfaces et production des cultures par région], [Rendements en Sicile],
    [Copernicus], [Images Sentinel-2], [Sicile avant et après la sécheresse],
  ),
  caption: [Nos sources de données],
)

Les données brutes sont préparées par des scripts Python (dossier `scripts/` du dépôt), qui produisent les petits fichiers JSON lus par l'application. Les données brutes pèsent plus de 400 Mo et ne sont pas dans le dépôt : leur provenance est décrite dans `data/README.md` et dans les scripts.

Deux sources n'ont pas été gardées. Eurostat devait servir à comparer l'âge des agriculteurs avec nos voisins, mais ses derniers chiffres complets pour la Suisse datent de 2016 : nous avons pris ceux de l'OFS (2025). La Banque mondiale devait montrer un lien entre le retard technologique et la vulnérabilité d'un pays : sur 17 pays, nous n'avons trouvé aucune corrélation, et le graphique a été retiré.
