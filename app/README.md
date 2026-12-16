# Nourrir la Suisse demain

Récit en 4 actes (Constater, Alerter, Agir, Décider) pour les parlementaires fédéraux et l'OFAG.
Structure et choix : `../docs/STRUCTURE.md`. La v1 est dans l'historique git (commit `88befa5`).

Site statique (HTML + D3.js v7, d3-sankey, topojson-client via CDN). Aucune étape de build.

## Lancer

Voir [« Lancer l'application »](../README.md#lancer-lapplication) dans le README du dépôt.

## Style graphique

Un seul style, « Affiche suisse » (`css/themes/affiche.css`, polices Archivo + Inter chargées depuis jsDelivr), posé
par-dessus `css/style.css`. Chaque couleur de données garde le même sens partout : `--s1` bleu = production suisse,
produits animaux ; `--s2` rouge = population, importations ; `--s3` vert = agriculture, végétal, optimal ; `--s4` jaune.

## Régénérer les données

```bash
python3 scripts/prepare_data_v2.py   # nécessite pandas ; copie aussi les fichiers réutilisés de app/data/
```

## Organisation

| Fichier | Contenu |
|---|---|
| `index.html` | Textes du récit (thèse, 4 actes, appel à l'action) et emplacement des graphiques |
| `css/style.css` | Mise en page et jetons de couleur de base ; `css/themes/affiche.css` les redéfinit |
| `img/` | Avant / après de la Sicile (Copernicus, Wikimedia Commons), crédits dans `img/CREDITS.md` |
| `js/lib.js` | Briques communes (graphique en lignes, légendes, tableaux, Sankey, infobulles) |
| `js/acte1.js` | Constater : surface / production / population, sol, dépendance (produit au choix), âge des chef·fes, attractivité |
| `js/acte2.js` | Alerter : réchauffement (article), cultures de demain, avant / après Sicile + rendements italiens, assiette |
| `js/technos.js` | Agir, état de l'art : schéma épuré menaces → technologies → effets + carte informative interactive (chiffre clé et lien officiel suisse « En savoir plus ») chargée depuis `data/technos.json` |
| `js/acte4.js` | Décider : simulateur à 2055 en taux net uniquement (climat, intrants importés, investissement technologique, population OFS à 3 états) |
| `js/main.js` | Chargement des données, chiffres clés, navigation, barre de progression |

Chaque graphique a une infobulle et un tableau « Voir les données ».
