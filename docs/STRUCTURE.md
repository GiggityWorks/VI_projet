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
| Dépendance à l'importation | [graphique] | Taux par produit + évolution du produit choisi (liste ou clic sur une barre), taux global en gris dessous |
| Pyramide des âges | [graphique?] | Histogramme par classe d'âge, hommes et femmes ensemble, 2016 (contour 2010) |
| Perte d'attractivité, jeunes vs autres filières | [chiffres] | « Un métier toujours pas attractif » : 3 chiffres (emplois, revenu, reprise) + barres des entrées en apprentissage par métier |
| Argumentaire concret (4 points) | texte | Conclusion courte en deux phrases, sans chiffres |
| **II. Menaces potentielles : l'urgence d'agir** | surtout des images | Un seul vrai graphique (les importations), le reste en article, chiffres et images |
| Réchauffement climatique | [article] | Article court + bandes de réchauffement avec échelle (écart à 1871–1900) ; comparaison au monde citée de MétéoSuisse |
| Planter d'autres légumes, image de la Suisse | idée | « Demain, des tomates et des olives sur le Plateau ? » (FAO EcoCrop), été seulement, un curseur, plages optimales seules |
| Effet miroir, sud de l'Italie | [avant-après?] | Avant / après satellite de la Sicile (2023 / 2024), comparateur à poignée |
| Rendements en Italie | — | Rendements 2023 et 2024 de 6 cultures (FAOSTAT, toute l'Italie) |
| Risques géopolitiques, scénario actuel vs imports amoindris | [graphique] | Assiette (disque partagé selon l'origine des calories), kcal traduites en repas (1 repas = 700 kcal) ; photos retirées |
| Vos fils et vos filles | texte | Introduction de l'acte |
| **III. Solutions : innovation et rendement** | | |
| Rendements qui stagnent sans outillage | texte | Retiré (critique du 12.12) |
| Analyse comparative retard technologique / vulnérabilité | [graphique] | Retirée (critique du 12.12) |
| Technologies agricoles | [État de l'art] | Carte menaces → technologies → effets, avec le chiffre clé de chaque technologie, puis une fiche texte par technologie (schémas retirés) |
| Assouplir les normes, garder les appellations | texte | Retiré (critique du 12.12) |
| **IV. Projection : scénarios et décision** | | |
| Simulateur (tendances actuelles + leviers d'investissement) | [graphique] | 4 scénarios préréglés ; 3 curseurs (effet du climat, aliments pour bétail importables, investissement technologique) + population de référence |
| Question de fermeture | texte | Retirée (critique du 12.12) |

## Ce que disent les données (montré tel quel, à assumer à l'oral)

1. **Apprentis** : +13 % d'entrants en agriculture depuis 2010, contre +2 % toutes filières. L'argument « métier pas
   attrayant » reste, porté par les emplois (−57 % depuis 1975), le revenu (70 % du salaire médian) et la reprise
   familiale (1 sur 5 improbable).
2. **Âge** : 37,8 % de chef·fes de 55 ans et plus en 2016 (33,4 % en 2010), un niveau proche de nos voisins.
3. **Italie** : en 2024, le rendement baisse pour 5 cultures sur 6, mais de −7 % au plus sur toute l'Italie (la Sicile
   seule n'est pas dans FAOSTAT) ; le raisin monte de +14 %.
4. **Été 2026** : les séries (FAOSTAT) s'arrêtent en 2024. L'effet miroir utilise la sécheresse sicilienne de 2023–2024.

## Modèle du simulateur

Surface agricole : −1 307 ha/an (tendance). Rendement : tendance +0,1 %/an + technologie + climat. La consommation suit
la population (scénario OFS choisi). L'effet de l'investissement technologique est une hypothèse, affichée comme telle.

## À faire par le groupe

- Vérifier les liens des sources (ils mènent aux pages générales de l'OFS, de l'OFAG, de FAOSTAT, etc.).
- Rapport : décrire le passage v1 → v2, les prompts et la critique de la maquette (étapes 3 et 4 de la démarche).
