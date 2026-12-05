# Structure narrative, version 2

Suit les trois documents de cadrage à la racine de `VI/` : `message_et_objectif.md`, `public_et_persona.md`,
`demarche_et_structure.md`. Application : `app/`. La v1 (thèse « elle a perdu ses fermes ») est dans l'historique git (commit `88befa5`).

## Message (d'après `message_et_objectif.md`)

- **Accroche** : la thèse centrale, mot pour mot, et 5 chiffres (population, production, auto-approvisionnement,
  emplois agricoles = déclin des vocations, réchauffement).
- **Fin** : la question de fermeture, puis l'appel à l'action (inscrire la relève et la modernisation à l'agenda
  politique) avec les **4 piliers** du message, chacun relié aux graphiques qui le prouvent.
- **Gestion des objections** : le dilemme production / qualité est « pilotable » dans le simulateur (curseur
  « Normes : qualité ↔ volume » et indicateur « image de qualité suisse »).

## Structure (d'après `demarche_et_structure.md`), point par point

| Acte, point du document | Forme demandée | Dans `app` |
|---|---|---|
| **I. Contexte : démographie et topologie** | | |
| Tension production / population | [graphique] | Récit défilant : fermes, surface, production, puis population superposée |
| Pression foncière | [graphique] | Sankey du sol 1985–2018 + 9,5 ha perdus par jour ; l'habitat prend aux terres agricoles et aux forêts |
| Dépendance à l'importation | [graphique] | Taux d'auto-approvisionnement par produit + évolution brut / net |
| Pyramide des âges | [graphique?] | Pyramide 2016 (contour 2010) |
| Perte d'attractivité, jeunes vs autres filières | [chiffres] | 4 chiffres (emplois, revenu, reprise, apprentis) + classement des filières |
| Argumentaire concret (4 points) | texte | Encadré « Notre argumentaire concret », chaque point chiffré |
| **II. Menaces potentielles : l'urgence d'agir** | surtout des images | Un seul vrai graphique (les importations), le reste en article, chiffres et images |
| Réchauffement climatique | [article] | Article + bandes de réchauffement (+2,8 °C) ; « deux fois plus vite » cité de MétéoSuisse |
| Planter d'autres légumes, image de la Suisse | idée | « Demain, des tomates et des olives sur le Plateau ? » (FAO EcoCrop) |
| Effet miroir, sud de l'Italie | [avant-après?] | Avant / après satellite de la Sicile (2023 / 2024), comparateur à poignée |
| Écarts de résilience entre pays du Sud | — | Pire chute du rendement céréalier de 13 pays du Sud, en chiffres |
| Risques géopolitiques, scénario actuel vs imports amoindris | [graphique][image] | Assiette de 100 carrés + photos abondance / faim qui suivent le curseur + Zurich 1942 (plan Wahlen) |
| Vos fils et vos filles | texte | Introduction de l'acte |
| **III. Solutions : innovation et rendement** | | |
| Rendements qui stagnent sans outillage | texte | Rendements Suisse vs voisins (6 productions) |
| Analyse comparative retard technologique / vulnérabilité | [graphique] | Nuage de points, 17 pays, 3 indicateurs au choix, coefficient r affiché |
| Technologies agricoles | [État de l'art] | Automatisation, détection précoce des maladies animales, agriculture de précision, eau, sélection |
| Assouplir les normes, garder les appellations | texte | Encadré + écart de rendement avec nos voisins (marge maximale) |
| **IV. Projection : scénarios et décision** | | |
| Simulateur (tendances actuelles + leviers d'investissement) | [graphique] | 5 scénarios préréglés ; leviers relève, technologie, protection des terres ; choix qualité / volume |
| Question de fermeture | texte | Reliée aux cultures de demain, comme prévu |

## Ce que disent les données (montré tel quel, à assumer à l'oral)

1. **Apprentis** : +13 % d'entrants en agriculture depuis 2010, contre +2 % toutes filières. L'argument « métier pas
   attrayant » reste, porté par les emplois (−57 % depuis 1975), le revenu (70 % du salaire médian) et la reprise
   familiale (1 sur 5 improbable).
2. **Âge** : 37,8 % de chef·fes de 55 ans et plus en 2016 (33,4 % en 2010), un niveau proche de nos voisins.
3. **Analyse comparative** : sur 17 pays, aucun indicateur (productivité par travailleur, irrigation, engrais) n'est
   corrélé à la vulnérabilité (|r| < 0,3). Conclusion présentée : la technologie seule ne protège pas, l'innovation
   doit viser la résilience autant que le rendement.
4. **Normes** : nos voisins font en moyenne +9 % de rendement (blé +24 %, orge −1 %). C'est la marge maximale du
   curseur qualité / volume : l'effet existe, mais il est limité.
5. **Été 2026** : les séries (FAOSTAT, Banque mondiale) s'arrêtent en 2024. L'effet miroir utilise la sécheresse
   sicilienne de 2023–2024.

## Modèle du simulateur

Les terres perdues (tendance 1 307 ha/an) vont à 52 % à l'habitat (levier « protection des terres ») et à 48 % à la
forêt ou en friche (levier « relève » : des repreneurs évitent l'abandon). Parts tirées de la statistique de la
superficie 1985–2018. Rendement : tendance +0,1 %/an + technologie + climat, × normes (jusqu'à l'écart avec nos
voisins, atteint en 2035). Les effets des investissements et l'indicateur d'image de qualité sont des hypothèses,
affichées comme telles.

## À faire par le groupe

- Valider les photos (crédits dans `app/img/CREDITS.md`).
- Chiffrer avec l'OFAG l'exemple de norme (« surface par vache ») si vous voulez le citer : il n'est pas dans nos données.
- Rapport : décrire le passage v1 → v2, les prompts et la critique de la maquette (étapes 3 et 4 de la démarche).
