# Nourrir la Suisse de demain

> Récit de données interactif (D3.js) sur l'autosuffisance alimentaire de la Suisse, en quatre actes :
> **constater, alerter, agir, décider**.

Projet du cours *Visualisation de l'information* (VI), Master of Science in Engineering (MSE).

**Membres :** Alan Sottile, Ilan Springenfeld, Nathan Wulliamoz

---

## Le projet

**Public cible.** Les parlementaires fédéraux peu informés sur l'autosuffisance alimentaire et l'Office fédéral de
l'agriculture (OFAG). Il leur faut des données faciles à comprendre et à vérifier.

**Intention.** Montrer que la Suisse doit renforcer son autosuffisance alimentaire dans le contexte climatique et
politique actuel : la population grandit alors que la production stagne, les agriculteurs vieillissent et le métier
attire peu. Le but est que le public cible prenne conscience des risques et soutienne la relève et la modernisation
technologique de l'agriculture. L'application donne les moyens de décider, elle ne dicte pas le plan à suivre.

Chaque graphique cite ses sources et propose un tableau « Voir les données ».

| Acte | Thème | Contenu |
|---|---|---|
| **I. Constater** | Démographie et territoire | Population vs production, Sankey de l'utilisation du sol, taux d'auto-approvisionnement par produit, âge des chef·fes d'exploitation, entrées en apprentissage |
| **II. Alerter** | Menaces potentielles | Réchauffement en Suisse, cultures de demain, avant / après satellite de la Sicile (sécheresse 2023) et rendements, assiette si les importations baissent |
| **III. Agir** | Innovation et rendement | État de l'art des technologies agricoles : menaces → technologies → effets, fiches interactives |
| **IV. Décider** | Simulateur | Auto-approvisionnement net à l'horizon 2055 selon le climat, les intrants importés, l'investissement technologique et les scénarios démographiques de l'OFS |

## Lancer l'application

Site statique (HTML + D3.js v7, d3-sankey, topojson-client via CDN), sans étape de build. Les données sont chargées
avec `fetch`, il faut donc un petit serveur local :

```bash
cd app
python3 -m http.server 8000
```

Puis ouvrir <http://localhost:8000>.

## Organisation du dépôt

```
app/        Application web (index.html, js/, css/, data/*.json, img/) — voir app/README.md
data/       Inventaire et description des données brutes — voir data/README.md
docs/       STRUCTURE.md (structure narrative, lien graphique ↔ données) et rapport/ (Typst)
prompt/     Documents de cadrage : message, public, démarche, critiques
scripts/    Téléchargement et préparation des données (Python)
```

## Données et sources

- **OFS** : relevé des structures agricoles 1975–2025 (exploitations, emplois, SAU, cheptel), comptes économiques de
  l'agriculture, population et scénarios démographiques, statistique de la superficie.
- **OFAG**, Rapport agricole 2025 : prix producteurs et consommateurs, revenus, taux d'auto-approvisionnement.
- **FAOSTAT** : bilans alimentaires de la Suisse 1961–2023, production, commerce.
- **Eurostat** : âge des chefs d'exploitation (Suisse et pays voisins).
- **MétéoSuisse** : séries climatiques homogènes NBCN.
- **ISTAT**, **Copernicus Sentinel-2** (Google Earth Engine) : rendements et images de la Sicile.

Les données brutes (plusieurs centaines de Mo) ne sont pas versionnées : elles se re-téléchargent avec les scripts de
`scripts/`, voir [`data/README.md`](data/README.md). L'application n'utilise que les fichiers préparés de `app/data/`.
Crédits des images : [`app/img/CREDITS.md`](app/img/CREDITS.md).

### Régénérer les données

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python3 scripts/prepare_data_v2.py
```

## Rapport

Le rapport est écrit en [Typst](https://typst.app) dans `docs/rapport/` :

```bash
cd docs/rapport
typst compile main.typ rapport.pdf
```

## Contribuer

Conventions de branches, de commits et de pull requests : [`CONTRIBUTING.md`](CONTRIBUTING.md).
