# Structure narrative de l'application

Public : OFAG et responsables politiques.
Message central : **la Suisse n'a pas perdu sa production, elle a perdu ses fermes et elle doit nourrir plus de monde avec la même surface (ou moins). Le revenu des exploitants, la reprise des fermes et le sol sont les leviers.**

Format : un récit que l'utilisateur fait défiler (« scrollytelling »), avec un titre-message par étape, puis un simulateur à la fin. Les fichiers cités sont dans `data/raw/` (voir `data/README.md`).

```
┌──────────────────────────────────────────────────────────────────────────┐
│ 1. LE CONSTAT : « La moitié des fermes a disparu… »                       │
│    1.1 Carte des communes 1975→2025 + curseur temporel (variation en %)   │
│    1.2 Graphique « ciseaux » base 100 : fermes ↓, surface →, taille ↑,    │
│        production →  ⇒ « …mais pas la production »                        │
├──────────────────────────────────────────────────────────────────────────┤
│ 2. POURQUOI : « Moins de fermes, mais plus grandes »                     │
│    2.1 Répartition des fermes par classe de taille (regroupement)        │
│    2.2 Plaine vs montagne (petits graphiques identiques côte à côte)     │
│    2.3 L'économie de la ferme : prix producteurs réels, écart producteur  │
│        / magasin, revenu du travail vs salaire médian                    │
│    2.4 Qui reprendra ? Reprise par la famille, âge, cheffes              │
│        d'exploitation, comparaison avec les voisins                      │
├──────────────────────────────────────────────────────────────────────────┤
│ 3. LA DÉPENDANCE : « La moitié de notre assiette vient d'ailleurs »      │
│    3.1 Sankey du bilan alimentaire (production + importations → usages)  │
│    3.2 Taux d'auto-approvisionnement par filière                         │
│    3.3 Production par habitant vs population (+42 % depuis 1975)        │
│    3.4 Le sol : où partent les terres agricoles ? (Sankey de la surface) │
├──────────────────────────────────────────────────────────────────────────┤
│ 4. ET DEMAIN ? Simulateur « What-if »                                     │
│    Surface, rendement, population, consommation → taux                   │
│    d'auto-approvisionnement en 2035–2055                                 │
└──────────────────────────────────────────────────────────────────────────┘
```

## Détail par visualisation

### 1. Le constat
| # | Visualisation | Interaction | Données |
|---|---|---|---|
| 1.1 | Carte choroplèthe des communes : variation du nombre de fermes en % (pas le nombre brut, sinon Berne domine toujours). Agrégation par canton possible en vue simplifiée. | Curseur 1975–2025, survol = détail de la commune, clic = courbe de la commune | `ofs/fermes_commune_1975-2025.csv`, `geo/carte_suisse_2025.topojson` |
| 1.2 | Graphique « ciseaux » base 100 : exploitations, surface agricole utile, ha/ferme, volume de production (CEA, prix constants 2010) | Survol synchronisé, révélation progressive des courbes au défilement | `ofs/fermes_canton_taille…`, `ofs/comptes_economiques_agriculture_CEA…` |

### 2. Pourquoi
| # | Visualisation | Interaction | Données |
|---|---|---|---|
| 2.1 | Aires empilées 100 % ou barres par classe de taille (< 1 ha … ≥ 50 ha) | Choix du canton | `ofs/fermes_canton_taille…` |
| 2.2 | Petits multiples : plaine, collines, montagne 1–4 (fermes, taille moyenne) | — | `ofs/fermes_canton_zone…` |
| 2.3a | Prix producteurs (vache, veau, porc, lait, blé) en CHF nominaux et réels | Bascule nominal / réel, choix du produit | OFAG `produzentenpreise_konv`, FAOSTAT `fao_prix_producteurs` + `fao_indice_prix_consommation` |
| 2.3b | Graphique en haltère : prix producteur vs prix en magasin (lait, beurre, viande…) | Choix de l'année | OFAG `produzentenpreise_konv` + `konsumentenpreise_konv` |
| 2.3c | Revenu du travail par unité de main-d'œuvre familiale vs salaire médian suisse, par région | Choix de la région (plaine, colline, montagne) | OFAG `wirtschaftliche_lage_tab21-24`, `ofs/salaire_mensuel_brut…` |
| 2.3d | (option) Part des subventions dans le revenu sectoriel | — | `ofs/comptes_economiques_agriculture_CEA…`, OFAG `ausgaben_bund` |
| 2.4a | Reprise par la famille (chefs > 50 ans) : vraisemblable / pas vraisemblable / incertaine, 2010–2016, par canton | Choix du canton ou mini-carte | `ofs/reprise_formation_propriete_canton_2010-2020.csv` |
| 2.4b | Pyramide des âges des chefs d'exploitation, CH vs FR/DE/AT/IT | Choix du pays | `eurostat/eurostat_chefs_exploitation_age_sexe…` |
| 2.4c | Cheffes d'exploitation (féminisation), 1975–2025 | — | `ofs/fermes_canton_taille…` (unité « Emploi femmes, cheffes d'exploitation ») |
| 2.4d | Nombre et taille des fermes : Suisse vs pays voisins | — | `eurostat/eurostat_exploitations_statut_juridique…`, `eurostat_exploitations_indicateurs_2005-2013.csv` |

### 3. La dépendance
| # | Visualisation | Interaction | Données |
|---|---|---|---|
| 3.1 | Sankey : production + importations − exportations − variation des stocks → alimentation humaine / alimentation animale / pertes / transformation | Curseur 2010–2023, choix de la filière (céréales, viande, lait…) | FAOSTAT `fao_bilans_alimentaires_2010-.csv` (et `1961-2013` pour remonter plus loin) |
| 3.2 | Taux d'auto-approvisionnement par produit (barres horizontales triées, ligne 100 %) + évolution | Survol, choix de l'année | OFAG `selbstversorgungsgrad_tab14` (2011–2023). Avant 2011 : à recalculer avec FAOSTAT (production / disponibilité intérieure). |
| 3.3 | Population vs production (kcal) indigène : l'écart à combler par les importations | — | `ofs/population_canton…`, FAOSTAT `fao_bilans_alimentaires…` |
| 3.4 | Sankey du sol 1985→2018 : agriculture → habitat / forêt / improductif + carte des communes qui perdent le plus de terres agricoles | Choix de la période | `ofs/superficie/superficie_transitions_suisse.csv`, `superficie_commune_4classes.csv` |
| 3.x | (option) Importations en tonnes par produit, 1990→2024 | Choix du produit | OFAG `aussenhandel`, FAOSTAT `fao_commerce_import_export` |

### 4. Simulateur « What-if »
Il ne simule **pas** directement « moins de fermes », car les données montrent que la production a suivi la surface et les rendements, pas le nombre de fermes. Il simule les vrais leviers :

```
TAA(année) = Σ_filières  surface_f × rendement_f × kcal_f
             ──────────────────────────────────────────────
             population(année) × kcal consommées par habitant
```

| Curseur | Valeur de départ (calibrage) | Source |
|---|---|---|
| Perte de surface agricole (ha/an) | ≈ 3 400 ha/an (tendance 1985–2018) | `ofs/superficie/…` |
| Évolution des rendements (%, effet du climat) | Tendance + années sèches (2003, 2018) comme scénario « stress » | FAOSTAT `fao_production_cultures_elevage` (Yield), MeteoSwiss |
| Population | Scénarios OFS A (référence), B (haut), C (bas) 2025–2055 | `ofs/scenarios_population_2025-2055.csv` |
| Consommation par habitant (régime : moins de viande, moins de gaspillage) | ≈ 3 400 kcal/hab/jour (2023) | FAOSTAT `fao_bilans_alimentaires_2010-` |
| (option) Part de la surface pour l'alimentation animale vs humaine | Bilan alimentaire | FAOSTAT |

Résultat : courbe du taux d'auto-approvisionnement jusqu'en 2055, avec une zone de référence (taux actuel ≈ 52 % brut, 45 % net). **Afficher les hypothèses** à côté du graphique, car c'est un modèle illustratif et non une prévision.

## Priorités (si le temps manque)
1. **Indispensable** : 1.1, 1.2, 2.1, 2.3a, 2.3c, 3.1, 3.2.
2. **Important** : 2.2, 2.4a, 3.3, 3.4, simulateur en version simple (population + surface).
3. **Bonus** : 2.3b, 2.3d, 2.4b–d, simulateur complet.
