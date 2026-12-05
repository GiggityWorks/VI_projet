# Données — « Moins de fermes en Suisse »

Téléchargé le 9 octobre 2026 et complété le 16 octobre 2026. La structure de l'application et le lien entre chaque visualisation et ses données sont décrits dans `../docs/STRUCTURE.md`. Tous les fichiers sont dans `../scripts/data/raw/` (non suivi par git, notés `raw/` ci-dessous). Les scripts de téléchargement sont dans `../scripts/`.

## 1. Inventaire

### `raw/ofs/` : Office fédéral de la statistique (STAT-TAB / PXWeb), CSV en format long (`…, Année, valeur`)

| Fichier | Contenu | Période | Niveau |
|---|---|---|---|
| `fermes_canton_taille_1975-2025.csv` | Exploitations, emplois (temps plein/partiel, H/F, famille, étrangers), SAU (terres ouvertes, herbages…), cheptel (bovins, chevaux, moutons, chèvres, porcs, volailles) × **classe de taille** × bio/total | 1975–2025 | Suisse + 26 cantons |
| `fermes_canton_zone_1975-2025.csv` | Mêmes variables × **zone** (plaine, collines, montagne 1–4) | 1975–2025 | cantons |
| `fermes_canton_detail_animaux_cultures.csv` | 86 variables détaillées (vaches laitières, veaux, poules, abeilles, céréales, vignes…), bio/conv., principal/accessoire | 1975–2025 | cantons |
| `fermes_commune_1975-2025.csv` | Exploitations, emplois, SAU, exploitations avec bovins/chevaux… **par commune** (pour les cartes) | 1975–2025 | ~2 200 communes |
| `comptes_economiques_agriculture_CEA_1985-2025.csv` | Valeur de production (prix courants **et prix constants 2010 = volume**), consommation intermédiaire, revenu net d'entreprise, subventions… | 1985–2025 | Suisse |
| `comptes_regionaux_agriculture_CRA_canton_1999-2025.csv` | Même chose par canton | 1999–2025 | cantons |
| `population_canton_1971-2025.csv` | Bilan démographique (effectif, naissances, migrations…) | 1971–2025 | cantons |
| `population_commune_1981-2025.csv` | Population au 1er janvier | 1981–2025 | communes |
| `salaire_mensuel_brut_suisse_2008-2024.csv` | Salaire brut médian + P10–P90, tous secteurs | 2008–2024 | Suisse |
| `reprise_formation_propriete_canton_2010-2020.csv` | Reprise de la ferme par la famille (chefs > 50 ans : vraisemblable / pas vraisemblable / incertaine), formation, fermage/propriété, mode de direction. ⚠️ 2020 : reprise = `...` (non publiée), utiliser 2010–2016 | 2010, 2013, 2016, 2020 | cantons |
| `membres_famille_exploitation.csv` | Membres de la famille sur l'exploitation : direction, activité hors ferme, couverture sociale (AVS, 2e pilier), par sexe | relevé ponctuel | Suisse |
| `scenarios_population_2025-2055.csv` | Scénarios démographiques OFS (A référence, B haut, C bas + variantes), population au 1er janvier | 2024–2063 | Suisse |
| `superficie/superficie_commune_4classes.csv`, `…_17classes.csv` | **Statistique de la superficie** agrégée par commune (1 point = 1 ha) : habitat, agriculture, forêt, improductif, pour les périodes 85 (1979/85), 97, 09, 18, 25 | 1985–2025 | communes (n° OFS) |
| `superficie/superficie_transitions_suisse.csv` | Transitions du sol entre périodes (par ex. agriculture → habitat), pour un Sankey | 1985–2025 | Suisse |

⚠️ Superficie : la période **25 ne couvre encore qu'environ 27 % du pays** (relevé en cours). Pour toute la Suisse, utiliser **1985 → 2018**. Résultat sur cette période : surfaces agricoles −114 000 ha (−7,3 %), dont 78 000 ha devenus surfaces d'habitat et d'infrastructure. Ces « surfaces agricoles » incluent les alpages, ce n'est donc pas la même chose que la SAU. Généré par `scripts/aggregate_arealstatistik.py` à partir de https://data.geo.admin.ch/ch.bfs.arealstatistik/ (fichier brut de 750 Mo, non conservé).

### `raw/eurostat/` : enquête européenne sur la structure des exploitations (Suisse incluse), CSV long, filtré CH/FR/DE/AT/IT/UE27

| Fichier | Contenu | Années |
|---|---|---|
| `eurostat_chefs_exploitation_age_sexe_2010-2023.csv` (ef_m_farmang) | Chefs d'exploitation par **âge** et sexe, par classe de surface et dimension économique. Codes : `statinfo=TOTAL`, `unit=HLD` (exploitations), `sex=T/M/F`, `age=Y_LT25…Y_GE65` | 2010, 2013, 2016, 2020, 2023 |
| `eurostat_exploitations_statut_juridique_2010-2023.csv` (ef_m_farmleg) | Nombre d'exploitations, SAU, UGB et main-d'œuvre par statut juridique et type de ferme, pour **comparer avec les voisins** | 2010–2023 |
| `eurostat_exploitations_indicateurs_2005-2013.csv` (ef_kvaareg) | Indicateurs clés par classe de surface | 2005–2013 |

⚠️ Pour la Suisse, Eurostat n'a l'âge des chefs d'exploitation que pour **2010 et 2016** : 2020 est incomplet (19 730 exploitations seulement) et 2013/2023 manquent. Les autres pays sont complets.

### `raw/ofag_rapport_agricole/` : Rapport agricole 2025 de l'OFAG (agrarbericht.ch), xlsx en allemand

- **Prix producteurs** conv. et bio (`…produzentenpreise_konv…`, `…_bio…`) : vaches, veaux, taureaux, porcs, agneaux (Fr./kg PM), lait, blé, pommes de terre…, de 1990/92 à 2024. C'est la source pour le **« prix d'une vache »**.
- **Prix à la consommation** conv. et bio (`…konsumentenpreise…`) : à comparer aux prix producteurs pour voir l'écart producteur → magasin.
- **Taux d'auto-approvisionnement** par produit (`…selbstversorgungsgrad_tab14…`), 2011–2023.
- **Commerce extérieur** (`ab25_6_aussenhandel…`) : importations et exportations en tonnes par produit, de 1990/92 à 2024.
- **Situation économique des exploitations** (`…wirtschaftliche_lage_tab21-24…`) : revenu agricole, revenu du travail par unité de main-d'œuvre familiale, par quartile, par région (plaine, colline, montagne), 2015–2024.
- Production, consommation par habitant, SAU par culture, cheptel, emplois 2000–2024, dépenses de la Confédération, indicateurs agro-environnementaux, sécurité d'approvisionnement.

### `raw/faostat/` : FAOSTAT, Suisse + FR, DE, AT, IT, LI (comparaison internationale)

`fao_prix_producteurs.csv` (1991–), `fao_production_cultures_elevage.csv` (1961–), `fao_commerce_import_export.csv` (1961–, quantités et valeurs), `fao_bilans_alimentaires_1961-2013.csv` + `_2010-.csv` (production, importations et disponibilité par habitant), `fao_changement_temperature.csv`, `fao_valeur_production.csv`, `fao_utilisation_sol.csv`, `fao_indice_prix_consommation.csv` (IPC, pour corriger l'inflation).

### `raw/meteosuisse/` : séries climatiques homogènes NBCN (29 stations, par ex. Berne depuis 1864)

`annuel/ogd-nbcn_<station>_y.csv` et `mensuel/…_m.csv`, séparateur `;`. Codes utiles : `ths200y0` = température moyenne annuelle, `rhs150y0` = précipitations annuelles (voir `ogd-nbcn_meta_parameters.csv`). Source à citer : « MeteoSwiss ».

### `raw/geo/carte_suisse_2025.topojson`

Couches `country`, `cantons` (26), `municipalities` (2 124, `id` = n° OFS de la commune) et `lakes`, en WGS84. Source : swiss-maps (Interactive Things) / swisstopo. Se charge directement avec d3 + topojson-client.

## 2. Ce que disent déjà les données (premiers chiffres)

| | 1975 | 2000 | 2025 |
|---|---|---|---|
| Exploitations | 111 302 | 70 537 | **46 270** (−58 %) |
| Emplois | 337 018 | 203 793 | 145 628 (−57 %) |
| Surface agricole utile (ha) | 1 046 855 | 1 072 492 | 1 039 825 (**−0,7 %**) |
| Taille moyenne (ha/ferme) | 9,4 | 15,2 | **22,5** |
| Fermes ≥ 50 ha | 508 | 1 207 | 3 566 (×7) |
| Population | 6,36 M | 7,16 M | 9,05 M (+42 %) |

- **Le volume de production agricole est stable** : 10,1 Mrd CHF en 1990, 10,4 Mrd en 2025, aux prix constants de 2010 (CEA).
- **La valeur nominale a baissé** : 14,4 → 11,5 Mrd CHF, parce que les prix producteurs ont chuté. Le lait est passé de 1,05 à 0,66 CHF/kg entre 1991 et 2023, et le blé de 961 à 557 CHF/t (FAOSTAT).
- **Réponse à votre question de recherche** : les fermes ne disparaissent pas en laissant des terres vides. Elles sont **reprises et regroupées** : la surface reste la même, mais elle est répartie entre 2,4 fois moins de fermes. On ne produit pas moins. En revanche, la **population a augmenté de 42 %** pendant que la production stagnait, donc la **part importée augmente** : l'auto-approvisionnement brut est de 52 % en 2022–2024 et seulement de 31 % pour les produits végétaux en 2024.
- **Climat** : la température moyenne à Berne est passée de 7,4 °C (1860–1889) à 9,9 °C (2010–2025), soit +2,5 °C.

## 3. Idées de visualisations (et le fichier correspondant)

**Partie 1 : le constat**
1. **Carte choroplèthe animée des communes, 1975 → 2025** : nombre de fermes ou variation en %, avec un curseur sur les années. Fichiers : `fermes_commune` + `carte_suisse_2025.topojson`.
2. **« 100 fermes en 1975 → 42 en 2025 »** : une grille d'unités (pictogrammes) qui disparaissent. Très parlant pour le grand public.
3. **Diagramme en barres empilées ou streamgraph par classe de taille** : les petites fermes disparaissent, les grandes (≥ 50 ha) sont multipliées par 7. Fichier : `fermes_canton_taille`.

**Partie 2 : pourquoi ? rachats ou abandon ?**

4. **Graphique « ciseaux »** sur un seul axe indexé (base 100 en 1975) : nombre de fermes ↓, surface agricole utile → stable, taille moyenne ↑, volume de production →. C'est **le graphique central** de l'histoire.
5. **Plaine ou montagne ?** Petits multiples par zone de production : où ferme-t-on le plus ? Fichier : `fermes_canton_zone`.
6. **Pyramide du travail** : temps plein/partiel, famille ou non, femmes cheffes d'exploitation, main-d'œuvre étrangère. Fichier : `fermes_canton_taille`, unités « Emplois… ».
7. **Succession / reprise** (enquêtes 2010 et 2020) : tableau OFS `px-x-0702000000_207`, pas encore téléchargé. Il s'ajoute en une ligne avec `scripts/fetch_ofs.py`.

**Partie 3 : l'argent**

8. **Prix d'une vache, d'un veau, du lait et du blé** depuis 1990, en CHF nominaux **et réels** (corrigés de l'inflation avec l'IPC). Fichiers : OFAG `produzentenpreise` + `fao_indice_prix_consommation`.
9. **Écart prix producteur / prix en magasin** pour le lait, le beurre et la viande (graphique en haltère, « dumbbell »). Fichiers : OFAG `produzentenpreise` et `konsumentenpreise`.
10. **Revenu du travail d'un agriculteur comparé au salaire médian suisse** (≈ 59 100 CHF/an contre ≈ 84 000 CHF/an). Comparaison aussi par région, plaine ou montagne, avec la mention « < 18 CHF/h ». Fichiers : OFAG `wirtschaftliche_lage` + `salaire_mensuel_brut`.
11. **Part des subventions dans le revenu** (paiements directs). Fichiers : CEA, postes « Autres subventions ».

**Partie 4 : on se source ailleurs**

12. **Auto-approvisionnement par produit** : barres horizontales, de 106 % pour les produits laitiers à environ 22 % pour les huiles. Fichier : OFAG `selbstversorgungsgrad`.
13. **Importations en tonnes, 1990 → 2024**, par produit (volaille, blé, fruits…), sous forme de « slope chart ». Fichiers : OFAG `aussenhandel` ou FAOSTAT `commerce`.
14. **Production par habitant ↓ et population ↑**, sur deux courbes. Fichiers : FAOSTAT `bilans_alimentaires` + population.
15. **Comparaison avec les voisins** : fermes, taille et prix en CH, FR, DE, AT et IT. Fichier : FAOSTAT.

**Partie 5 : contexte (changements climatiques et démographiques)**

16. **« Warming stripes » de Berne depuis 1864**, placées à côté de la courbe du nombre de fermes. Attention : c'est une corrélation, pas une causalité.
17. **Années de sécheresse (2003, 2018, 2022) et rendements ou auto-approvisionnement végétal** : 2024 est le plus bas niveau de la série depuis 2007. Fichiers : MeteoSwiss + OFAG.
18. **Carte bivariée par commune** : croissance démographique × perte de fermes (urbanisation du Plateau). Fichiers : `population_commune` + `fermes_commune`.

## 4. Pièges à connaître

- **Fusions de communes** : la table communale de l'OFS est rétropolée sur l'état territorial récent. Elle se joint à la carte par numéro OFS : c'est vérifié, 2 114 communes sur 2 115 ont une correspondance. 10 communes de la carte n'ont pas de données, notamment des communes du Tessin, probablement sans fermes ou fusionnées.
- **Ruptures de série** : la définition d'une exploitation a changé, avec des seuils relevés en 1996 et 1999. Le revenu Agroscope change de méthode en 2015/2016. Il faut l'indiquer sur les graphiques.
- **Prix nominaux** : il faut toujours proposer une version corrigée de l'inflation (IPC).
- **Le volume CEA** correspond aux « prix constants 2010 », pas aux prix courants.
- Les fichiers OFAG sont **en allemand** et leurs en-têtes s'étalent sur plusieurs lignes. Il faudra les nettoyer avec pandas (`header=`, `skiprows=`).
- La colonne `valeur` des CSV de l'OFS contient des symboles comme `...` ou `X` pour les valeurs manquantes ou confidentielles. Utiliser `pd.to_numeric(errors="coerce")`.

## 5. Sources et liens

- OFS STAT-TAB : https://www.pxweb.bfs.admin.ch (tables `px-x-0702000000_101/102/104`, `px-x-0704000000_121/131`, `px-x-0102020000_101/201`, `px-x-0304010000_201`)
- Rapport agricole OFAG, centre de téléchargement : https://www.agrarbericht.ch/de/service/dokumentation/download-center (le site redirige vers data.blw.admin.ch à partir de l'automne 2026)
- Statistique des revenus Agroscope : https://www.agroscope.admin.ch/agroscope/de/home/themen/wirtschaft-technik/betriebswirtschaft/zabh/einkommensstatistik.html
- FAOSTAT, téléchargements groupés : https://www.fao.org/faostat/en/#data
- MeteoSwiss open data (NBCN) : https://opendatadocs.meteoswiss.ch/c-climate-data/c1-climate-stations_homogeneous
- IPC historique de l'OFS depuis 1914 (su-f-05.02.10) : https://www.bfs.admin.ch/asset/fr/15964069
- Cartes : https://swiss-maps.interactivethings.io

## 6. Ajouts pour la version 2 (décembre 2026)

Utilisés par `scripts/prepare_data_v2.py` (application `app/`, voir `../docs/STRUCTURE.md`).

| Fichier | Contenu | Source |
|---|---|---|
| `raw/ofs/formation_entrants_domaine_2005-2025.csv` | Entrants en formation professionnelle initiale par domaine (CITE), Suisse, 2005–2025 | OFS, STAT-TAB `px-x-1502020100_103`, téléchargé avec `python3 scripts/fetch_ofs.py px-x-1502020100_103 <fichier> "Ausbildungsfeld=*"` |
| `raw/ecocrop/EcoCrop_DB.csv` | Exigences climatiques des cultures (plages de température optimale TOPMN–TOPMX et absolue TMIN–TMAX) | FAO EcoCrop, copie publiée par le projet OpenCLIM : https://raw.githubusercontent.com/OpenCLIM/ecocrop/main/EcoCrop_DB.csv |

| `raw/banque_mondiale/wb_*.json` | Indicateurs du développement, 17 pays (Suisse, voisins, pays du Sud), 1995–2024 : valeur ajoutée agricole par travailleur (NV.AGR.EMPL.KD), rendement des céréales (AG.YLD.CREL.KG), terres irriguées (AG.LND.IRIG.AG.ZS), engrais (AG.CON.FERT.ZS) | API de la Banque mondiale (https://api.worldbank.org), téléchargées par le script s'ils manquent |

Images de l'acte II : `../app/img/` (Wikimedia Commons), crédits dans `../app/img/CREDITS.md`.

Le script v2 lit les données brutes dans `data/raw/` ou, à défaut, dans `scripts/data/raw/` (emplacement actuel).
