# Critique de la version `app-test/`

**En général :** réduire le texte partout. Ne parler que de l'auto-approvisionnement net.

## Acte I : constater

### Premier graphique (production, fermes, habitants)
- Tout regrouper dans un seul graphique et supprimer le storytelling de cette partie.
- Supprimer le nombre de fermes.
- N'écrire « 1985 » qu'une seule fois.
- Rendre les sources cliquables.
- Supprimer les graduations 90, 110 et 130 (lignes et valeurs).

### Pression foncière
- N'afficher les années (1985 et 2018) qu'une seule fois.
- N'écrire que 1985 et 2018 (pas 1979/85 et 2013/18).
- Supprimer la comparaison en terrains de football.
- Mettre le « Bilan » sur sa propre ligne, pour le mettre en avant.

### Dépendance à l'importation
- Supprimer les pourcentages à droite de chaque barre.
- Ajouter à droite un graphique où l'on choisit un produit pour voir son évolution.
- Dans le graphique de droite, faire passer la courbe par-dessus le trait gris et enlever les % affichés.
- Faire passer les lignes des pourcentages par-dessus les barres des aliments.
- Garder uniquement le net, ne plus mentionner le brut.
- Graphique de droite : afficher le point de l'année choisie à gauche, pas seulement celui de 2023.
- Graphique de droite : montrer le total net (pas le brut) et changer l'étiquette en conséquence.
- Refaire la mise en évidence de la barre choisie : le cadre passe sous la ligne de 0 ; à la place, rendre la barre plus claire.

### Crise de la relève
- Pyramide des âges : fusionner hommes et femmes (la distinction n'apporte rien) et faire un histogramme classique.
- Enlever la phrase : « Peu de 65 ans et plus en Suisse : les paiements directs ne sont plus versés aux exploitant·es qui ont atteint l'âge de référence AVS, ce qui pousse à remettre la ferme. »
- Partie droite : changer le titre en « Un métier toujours pas attractif » et comparer les entrées en apprentissage à celles des autres métiers.
- Supprimer le chiffre « Reprise familiale improbable ».
- Supprimer « Un vieillissement comparable à nos voisins (Allemagne 39,5 %, France 44,4 %, Italie 65,0 % de 55 ans et plus). »
- Utiliser des données plus récentes que 2016, pour la Suisse seulement.
- Graphique « Un métier toujours pas attractif » : pas de mise en évidence d'une barre.
- Remplacer la phrase « 1 875 jeunes ont commencé un apprentissage agricole en 2025… » par la même idée, avec des mots et sans chiffres (ils sont déjà affichés).
- Graphique de l'âge : tranches de 10 ans, et un seul chiffre en dessous, comme le premier graphique.

### Notre argumentaire concret
Remplacer les quatre points (population +40 % / production +2,6 %, terres prises par l'habitat, âge des fermiers, métier peu attrayant) par une conclusion courte de deux phrases, sans trop de chiffres.

## Acte II : alerter

- Introduction : « nos fils et nos filles » à la place de « vos fils et vos filles ».

### La Suisse se réchauffe
- Slider de température : clarifier que l'écart est mesuré par rapport à 1871-1900, et que la comparaison se fait avec la moyenne mondiale.
- Supprimer l'échelle de couleurs de −3 à +3 °C, elle n'est pas pertinente.
- Supprimer « Année record ».
- Infobulle des bandes : supprimer « écart par rapport à 1871-1900 » et mettre en gras, en dessous, la période de comparaison.
- Peut-être ajouter une comparaison.

### Planter d'autres légumes
- Enlever le choix de saison (été / avril-septembre).
- Supprimer les boutons +2,5 °C et +4,5 °C.
- Enlever la « plage tolérée ».
- Enlever une bonne partie du texte à droite.
- Les étiquettes « Aujourd'hui » et « Demain » ne doivent pas se superposer.
- Comparer à 1871-1900, comme au-dessus.
- Enlever à droite les étiquettes « optimal », « trop chaud » de chaque culture.

### Effet miroir : le sud de l'Italie
- Montrer le rendement des deux années.
- Supprimer le graphique avec les autres pays.
- Utiliser Google Earth Engine pour obtenir une image sans nuages.
- Ne pas comparer à l'Italie : montrer seulement l'évolution des rendements en Sicile, sans mise en évidence.

### Risques géopolitiques (assiette)
- Transformer le carré en assiette.
- Supprimer les photos d'abondance et de famine ; garder la photo de Zurich en 1942 (plan Wahlen).
- Proposer des équivalents aux kcal pour que ce soit plus parlant.
- Remettre le seuil humanitaire en kcal, pas en « 3 repas par jour ».
- Enlever les préréglages.

## Acte III : agir

- « Sans évolution de l'outillage » : à enlever.
- « Analyse comparative » : à enlever.
- « Assouplir les normes, garder les appellations ? » : à enlever.

### Technologies agricoles
- Rendre la partie plus parlante au premier coup d'œil, dans la même idée.
- Désencombrer le schéma (liens discrets au repos, pas de chiffres dans les tuiles) et adopter une vue Master–Detail : cliquer une tuile affiche en dessous une carte informative courte sans image, avec chiffre clé et lien « En savoir plus » en bas à droite vers un article officiel suisse (OFAG / Agroscope).

## Acte IV : décider

- Simulateur en taux **net uniquement** (projection à 2055 / 30 ans) : 4 scénarios préréglés, trois sliders (climat, intrants importés, investissement technologique) et population OFS à 3 états ; graphique mis en avant, bandeau de chiffres secondaire de hauteur fixe (sans saut de ligne) et disclaimer/formule conservés.
- Supprimer la question de fermeture.

### Appel à l'action
- Supprimer les « Preuves ».
- Supprimer « Objectif : sécuriser l'approvisionnement du pays à moyen terme. »

## Bas de page
- Supprimer « Public : parlementaires fédéraux (primaire) et membres de l'OFAG (secondaire). »
- Supprimer « Chaque graphique propose un tableau « Voir les données ». »
