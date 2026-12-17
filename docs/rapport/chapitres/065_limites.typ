= Limites et perspectives

Notre application veut convaincre, mais elle s'adresse à un public qui doit pouvoir la vérifier. Ce chapitre rassemble ses limites connues, pour que le lecteur sache jusqu'où il peut s'appuyer sur nos chiffres.

== Le simulateur est un modèle illustratif

Le simulateur de l'acte IV n'est pas une prévision. Il prolonge les tendances observées avec un modèle volontairement simple :

$ "taux"_"net" (t) = "taux"_"net" (2023) times "SAU"(t) / "SAU"(2023) times (1 + r_"tendance" + r_"techno" + r_"climat")^(t - 2023) times "Pop"(2023) / "Pop"(t) times "intrants" $

La surface agricole utile (SAU) recule de 1 307 ha par an, comme en moyenne ces dernières années, et les rendements progressent de 0,1 % par an. Les effets de l'investissement technologique, du climat et d'une rupture des intrants importés (de −15 % à 0 %) sont des hypothèses, et l'application le dit sous le graphique. Le modèle ignore aussi deux réponses qu'un pays mettrait en place en cas de crise : la réorganisation des cultures et les réserves obligatoires. Il sert à comparer des scénarios entre eux, pas à annoncer une valeur pour 2055.

== Des scénarios sans réorganisation de la production

Le même choix se retrouve dans l'assiette de l'acte II. Avec les frontières fermées, notre scénario garde la production actuelle et arrive à environ 1 570 kcal par personne et par jour, sous le seuil humanitaire de 2 100 kcal. Agroscope, avec une production réorganisée (beaucoup moins de viande, plus de cultures pour l'alimentation humaine), arrive à environ 2 300 kcal (chapitre 3). Les deux chiffres ne se contredisent pas, mais ils ne répondent pas à la même question. Notre texte le précise, et c'est justement le message de l'acte III : il faut se préparer.

== Les données

- Les séries s'arrêtent entre 2023 et 2025 selon les sources (FAOSTAT, ISTAT, OFS). L'été 2026 n'est pas couvert.
- Les rendements régionaux de l'ISTAT sont en partie estimés et peuvent sous-estimer les pertes locales en Sicile.
- La Sicile sert de miroir : elle montre ce qu'une sécheresse peut provoquer, pas ce qui arrivera en Suisse.
- Les cultures de demain ne tiennent compte que de la température (plages optimales FAO EcoCrop). Les précipitations, les sols et les ravageurs comptent aussi.

== Pas de test avec notre vrai public

Nous n'avons pas pu tester l'application avec des parlementaires ou des membres de l'OFAG. Nos personas sont des hypothèses construites à partir de nos lectures, et nous ne savons pas avec certitude si Damien et Hans réagiraient comme prévu. Avec plus de temps, nous aurions organisé quelques tests courts (cinq personnes proches du profil, des tâches précises comme « trouvez la part de légumes produite en Suisse », et une réflexion à voix haute) avant de finaliser l'application.

== Le rôle de l'IA

Les prototypes ont été générés par Claude. Cela nous a fait gagner beaucoup de temps et a permis le pivot de sujet très tôt (chapitre 4). En contrepartie, on risque de garder un choix simplement parce qu'il était déjà là. Les tours de critique servaient à éviter ce piège : chaque élément devait être justifié par un concept du cours ou par un persona, sinon il était retiré.

== Perspectives

- Mettre à jour les données automatiquement à partir des scripts de préparation, à chaque nouvelle publication de l'OFS ou de l'OFAG.
- Traduire l'application en allemand et en italien : le Parlement fédéral est multilingue.
- Ajouter une vue par canton, pour que chaque parlementaire voie la situation de sa région.
- Faire les tests utilisateurs décrits plus haut.
