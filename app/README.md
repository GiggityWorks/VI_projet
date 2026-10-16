# Application web — Fermes & autonomie alimentaire

Site statique (HTML + D3.js v7, d3-sankey, topojson-client via CDN). Aucune étape de build.

## Lancer

Les modules ES et `fetch()` exigent un serveur HTTP (ouvrir `index.html` directement ne marche pas) :

```bash
cd app
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

## Régénérer les données

Les fichiers de `app/data/*.json` sont produits à partir de `data/raw/` par :

```bash
python3 scripts/prepare_data.py      # nécessite pandas et openpyxl
```

## Organisation

| Fichier | Contenu |
|---|---|
| `index.html` | Récit en 4 chapitres et emplacement des graphiques |
| `css/style.css` | Jetons de couleur (clair/sombre), mise en page |
| `js/lib.js` | Briques communes : formats fr-CH, infobulle, légende, tableau de données, graphique linéaire, carte, Sankey |
| `js/constat.js` | 1. Carte des communes/cantons, graphique « ciseaux » |
| `js/pourquoi.js` | 2. Tailles, zones, prix, écart producteur/magasin, revenus, subventions, reprise, âges, cheffes |
| `js/dependance.js` | 3. Sankey du bilan alimentaire, auto-approvisionnement, population, sol |
| `js/demain.js` | 4. Simulateur, climat, rendements |
| `js/main.js` | Chargement des données, chiffres clés, thème, navigation |

Chaque graphique a une infobulle au survol et un tableau « Voir les données » (accessibilité).
Le thème suit le système ; le bouton en haut à droite force clair ou sombre.
