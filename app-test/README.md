# VERSION DE TEST : Nourrir la Suisse demain

Copie de `../app/` avec la nouvelle carte « Technologies agricoles : état de l'art » (acte III) : schéma
menaces → technologies → effets, un schéma par technologie (`js/technos.js`), limites et références.
Aucune incidence sur `../app/`. Lancer : `cd app-test && python3 -m http.server 8001` puis http://localhost:8001/#card-techno
Si la version est retenue : recopier `index.html`, `css/style.css`, `js/main.js` et `js/technos.js` dans `../app/`.


Récit en 4 actes (Constater, Alerter, Agir, Décider) pour les parlementaires fédéraux et l'OFAG.
Structure et choix : `../docs/STRUCTURE.md`. La v1 est dans l'historique git (commit `88befa5`).

Site statique (HTML + D3.js v7, d3-sankey, topojson-client via CDN). Aucune étape de build.

## Lancer

```bash
cd app
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

## Styles graphiques (à tester avant d'en choisir un)

Un panneau en bas à gauche change le style (ou les touches `[` et `]`, ou l'adresse `?style=journal`). Le choix est
mémorisé et la page revient à la section affichée. Le bouton × replie le panneau.

| Style | Fichier | Idée |
|---|---|---|
| Actuel | (aucun) | La version précédente : cartes, tuiles, accent bleu ; seul style avec clair / sombre |
| Journal | `css/themes/journal.css` | Long format de quotidien : Source Serif 4 + Source Sans 3, filets fins, aucune carte |
| Rapport | `css/themes/rapport.css` | Rapport institutionnel : Noto Sans, sommaire latéral, chapitres et figures numérotés, encadrés « En bref » |
| Affiche suisse | `css/themes/affiche.css` | Style typographique international : Archivo + Inter, très grands titres, acte II en aplat rouge, acte IV en noir |
| Champs | `css/themes/champs.css` | Paysage agricole : Schibsted Grotesk + Source Sans 3, accroche vert des prés, chiffres jaune colza, parcelles vues d'avion |

Deux règles communes à tous les styles :
- **Les aplats de couleur** (rouge, noir, vert) ne couvrent que l'accroche et l'ouverture de chaque acte
  (`<header class="act-head">`) ; tous les graphiques sont posés sur fond blanc.
- **Chaque couleur de données garde le même sens partout** : `--s1` bleu = production suisse, produits animaux, trop frais ;
  `--s2` rouge-orange = population, importations, trop chaud ; `--s3` vert = agriculture, végétal, optimal ;
  `--s4` jaune = fermes ; `--s5` violet. Un style change la nuance, jamais le rôle.

Chaque fichier commence par un court plan (voix, idée, couleurs, typographies, mise en page) et redéfinit les variables
de `style.css` (`--font-*`, `--accent`, `--s1`…`--s5`, `--cool` / `--ok` / `--warm` pour les cultures). Les palettes de
séries ont été validées (daltonisme, contraste) avec le validateur du skill dataviz. Polices chargées depuis jsDelivr
(paquets `@fontsource-variable`, versions figées). Une fois le style choisi, on peut supprimer les autres fichiers et
le panneau (`styleSwitcher()` dans `js/main.js`).

## Régénérer les données

```bash
python3 scripts/prepare_data_v2.py   # nécessite pandas ; copie aussi les fichiers réutilisés de app/data/
```

## Organisation

| Fichier | Contenu |
|---|---|
| `index.html` | Textes du récit (thèse, 4 actes, appel à l'action) et emplacement des graphiques |
| `css/style.css` | Jetons de couleur de la v1 (+ une 5e couleur), récit défilant, article, avant / après, photos, assiette |
| `img/` | Photos de l'acte II (Wikimedia Commons), crédits dans `img/CREDITS.md` |
| `js/lib.js` | Briques de la v1 + séries de contexte grises, `scrollySteps()` |
| `js/acte1.js` | Constater : production / population (défilement), sol, dépendance, pyramide, attractivité (chiffres), argumentaire |
| `js/acte2.js` | Alerter : réchauffement (article), cultures de demain, avant / après Sicile + pays du Sud, assiette et photos |
| `js/acte3.js` | Agir : rendements comparés, analyse comparative technologie / vulnérabilité, normes |
| `js/technos.js` | Agir, état de l'art : schéma menaces → technologies → effets, un schéma par technologie (références dans `index.html`) |
| `js/acte4.js` | Décider : simulateur (tendances, leviers d'investissement, qualité ↔ volume) |
| `js/main.js` | Chargement des données, chiffres clés, thème, navigation, barre de progression |

Chaque graphique a une infobulle et un tableau « Voir les données ». Le thème suit le système ; le bouton en haut à
droite force clair ou sombre.
