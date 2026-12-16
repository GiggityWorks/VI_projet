# Structure narrative, version 2 (révisée après la critique du 12.12)

Suit les trois documents de cadrage à la racine de `VI/` : `message_et_objectif.md`, `public_et_persona.md`,
`demarche_et_structure.md`. Application : `app/` (style unique « Affiche suisse »). La v1 (thèse « elle a perdu ses fermes ») est dans l'historique git (commit `88befa5`).
Le 12.12, `app-test/` (carte des technologies) a remplacé `app/`, puis la page a été modifiée selon `critique.md`.

## Message (d'après `message_et_objectif.md`)

- **Accroche** : la thèse centrale, mot pour mot, et 5 chiffres (population, production, auto-approvisionnement,
  emplois agricoles = déclin des vocations, réchauffement).
- **Fin** : l'appel à l'action (inscrire la relève et la modernisation à l'agenda politique) avec les **4 piliers**
  du message, chacun relié aux graphiques qui le prouvent. La question de fermeture a été retirée (critique du 12.12).

## Structure (d'après `demarche_et_structure.md`), point par point

| Acte, point du document | Forme demandée | Dans `app` |
|---|---|---|
| **I. Contexte : démographie et topologie** | | |
| Tension production / population | [graphique] | Un seul graphique : surface, production et population (indice 1985 = 100), sans les fermes |
| Pression foncière | [graphique] | Sankey du sol (années 1985 et 2018 en tête de colonne) + 9,5 ha perdus par jour ; l'habitat prend aux terres agricoles et aux forêts |
| Dépendance à l'importation | [graphique] | Taux net uniquement : par produit + évolution du produit choisi (liste ou clic sur une barre), point sur l'année choisie, taux global net en gris dessous |
| Pyramide des âges | [graphique?] | Histogramme par tranche de 10 ans, 2000 et 2025 côte à côte, OFS (`scripts/prepare_age_ofs.py`), un seul chiffre dessous (56 % ont 50 ans ou plus) |
| Perte d'attractivité, jeunes vs autres filières | [chiffres] | « Un métier toujours pas attractif » : 2 chiffres (emplois, revenu) + barres des entrées en apprentissage par métier |
| Argumentaire concret (4 points) | texte | Conclusion courte en deux phrases, sans chiffres |
| **II. Menaces potentielles : l'urgence d'agir** | surtout des images | Un seul vrai graphique (les importations), le reste en article, chiffres et images |
| Réchauffement climatique | [article] | Article court + bandes de réchauffement avec échelle (écart à 1871–1900) ; comparaison au monde citée de MétéoSuisse |
| Planter d'autres légumes, image de la Suisse | idée | « Demain, des tomates et des olives sur le Plateau ? » (FAO EcoCrop), été seulement, réchauffement par rapport à 1871–1900 (6 stations, Payerne retirée faute de mesures anciennes) |
| Effet miroir, sud de l'Italie | [avant-après?] | Avant / après satellite de la Sicile (2023 / 2024), comparateur à poignée |
| Rendements en Sicile | — | Évolution 2023 → 2024 des rendements de 7 cultures en Sicile (ISTAT, `scripts/prepare_istat_sicile.py`) |
| Risques géopolitiques, scénario actuel vs imports amoindris | [graphique] | Assiette (disque partagé selon l'origine des calories), kcal traduites en repas (1 repas = 700 kcal) ; photos abondance / faim retirées, Zurich 1942 (plan Wahlen) gardée |
| Vos fils et vos filles | texte | Introduction de l'acte |
| **III. Solutions : innovation et rendement** | | |
| Rendements qui stagnent sans outillage | texte | Retiré (critique du 12.12) |
| Analyse comparative retard technologique / vulnérabilité | [graphique] | Retirée (critique du 12.12) |
| Technologies agricoles | [État de l'art] | Schéma 3 colonnes épuré (menaces → technologies → effets, liens actifs uniquement) pilotant une carte informative concise (chiffre clé, résumé court et lien officiel suisse « En savoir plus »), données dans `app/data/technos.json` |
| Assouplir les normes, garder les appellations | texte | Retiré (critique du 12.12) |
| **IV. Projection : scénarios et décision** | | |
| Simulateur (tendances actuelles + leviers d'investissement) | [graphique] | Projection à 2055 (30 ans) en taux **net uniquement** : 4 scénarios préréglés, 3 curseurs (climat, intrants importés, investissement technologique), population OFS à 3 états (Bas / Réf. / Haut), graphique mis en avant et bandeau de chiffres secondaire stable |
| Question de fermeture | texte | Retirée (critique du 12.12) |

## Ce que disent les données (montré tel quel, à assumer à l'oral)

1. **Apprentis** : +13 % d'entrants en agriculture depuis 2010, contre +2 % toutes filières. L'argument « métier pas
   attrayant » reste, porté par les emplois (−57 % depuis 1975) et le revenu (70 % du salaire médian).
2. **Âge** : 56 % des chef·fes ont 50 ans ou plus en 2025 (44 % en 2000), 25 % ont 60 ans ou plus (OFS).
3. **Sicile** : en 2024, la Sicile fait moins bien que l'Italie entière sur 7 cultures sur 7 (olives −14 %, primeurs
   −13 %, blé dur −6 % alors qu'il progresse de +2 % au niveau national). Les baisses restent modérées : les chiffres
   régionaux de l'ISTAT sont en partie estimés et peuvent sous-estimer les pertes locales.
4. **Été 2026** : les séries (FAOSTAT, ISTAT) s'arrêtent en 2024–2025. L'effet miroir utilise la sécheresse sicilienne de 2023–2024.

## Modèle du simulateur

Surface agricole : −1 307 ha/an (tendance). Rendement : tendance +0,1 %/an + technologie + climat. La consommation suit
la population (scénario OFS choisi). L'effet de l'investissement technologique est une hypothèse, affichée comme telle.

## À faire par le groupe

- Vérifier les liens des sources (ils mènent aux pages générales de l'OFS, de l'OFAG, de FAOSTAT, etc.).
- Rapport : décrire le passage v1 → v2, les prompts et la critique de la maquette (étapes 3 et 4 de la démarche).
