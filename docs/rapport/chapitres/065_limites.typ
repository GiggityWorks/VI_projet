= Limites et perspectives

Notre public doit pouvoir vérifier ce que nous montrons. Voici les limites que nous connaissons.

- *Le simulateur est illustratif, pas une prévision.* Il prolonge les tendances : la surface agricole recule de 1 307 ha par an et les rendements progressent de 0,1 % par an ; la consommation suit la population. Les effets de la technologie, du climat et d'une rupture des intrants importés sont des hypothèses, affichées comme telles sous le graphique. Il ne modélise ni la réorganisation des cultures en cas de crise ni les réserves obligatoires. Il sert à comparer des scénarios, pas à annoncer une valeur pour 2055.
- *Nos scénarios gardent la production actuelle.* Frontières fermées, l'assiette tombe à environ 1 570 kcal par personne et par jour. Agroscope, avec une production réorganisée (moins de viande, plus de cultures), arrive à environ 2 300 kcal. Les deux chiffres répondent à des questions différentes, et notre texte le précise.
- *Les données ont leurs limites.* Les séries s'arrêtent entre 2023 et 2025. Les rendements régionaux de l'ISTAT sont en partie estimés. La Sicile montre ce qu'une sécheresse peut provoquer, pas ce qui arrivera en Suisse. Les cultures de demain ne tiennent compte que de la température.
- *Pas de test avec notre vrai public.* Nos personas sont des hypothèses : nous n'avons pas pu tester l'application avec des parlementaires ou des membres de l'OFAG. Avec plus de temps, nous aurions fait quelques tests courts (cinq personnes proches du profil, des tâches précises, une réflexion à voix haute).

*Perspectives :* mettre à jour les données automatiquement avec nos scripts, traduire l'application en allemand et en italien pour un Parlement multilingue, ajouter une vue par canton, et faire les tests utilisateurs décrits plus haut.

== Critique des outils

*D3.js.* Tous les graphiques sont dessinés avec D3, sans bibliothèque de graphiques par-dessus. Cela nous a laissé une liberté totale : l'assiette, le Sankey du sol ou le schéma des technologies n'existent pas dans un outil clé en main comme ceux vus en cours. En contrepartie, tout est à écrire soi-même : les axes, les étiquettes, les infobulles, l'adaptation aux petits écrans. Les étiquettes qui se chevauchent, par exemple, ont dû être corrigées à la main. D3 est aussi chargé depuis internet : sans connexion, les graphiques ne s'affichent pas.

*Claude.* Les prototypes générés nous ont fait gagner beaucoup de temps sur le code et ont permis le pivot très tôt. Mais le premier résultat ressemblait à un modèle par défaut : des blocs partout et trop de texte. Il ajoutait aussi des éléments plausibles mais sans fondement, comme les leviers du premier simulateur (chapitre 6). Le risque est de garder un choix parce qu'il était déjà là. Nous avons donc relu chaque graphique un par un : chaque élément devait être justifié par un concept du cours ou par un persona, sinon il était retiré.

*Python.* Les scripts de préparation rendent les chiffres reproductibles. Une limite : tout n'est pas automatique. Les données de l'OFS sur l'âge des chef·fes, par exemple, sont téléchargées à la main avant de lancer le script.
