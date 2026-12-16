# Présentation (20 min, présentation + démo)

Diapos Quarto (reveal.js), même style que l'app (affiche suisse, polices Archivo et Inter dans `fonts/`).
Texte et notes de l'orateur dans `presentation.qmd`, style dans `theme.scss`,
captures de l'app dans `img/` (prises le 16.12, à refaire si l'app change).

## Déroulé

| Partie | Diapos | Durée |
|---|---|---|
| Titre et programme | 1 à 2 | 30 s |
| 1. Contexte : notre objectif et les 4 piliers | 3 | 1 min |
| 2. Public cible, personas Damien et Hans, ce qu'ils attendent | 4 à 7 | 2 min 20 |
| 3. Présentation de l'application (diapo de transition : on passe à l'app, qui pose le contexte chiffré) | 8 | 10 min |
| 4. Nos choix : récit en 4 actes, identité visuelle, graphiques, interactions, ce qui nous a résisté, évolution du projet | 9 à 14 | 4 min |
| Conclusion et questions | 15 | 20 s |
| Marge | | 2 min |

Après la conclusion : sources et références (16). Pas d'annexes.

Le script de la démo est dans les notes de la diapo 8.

## Présenter

Depuis la racine `VI_projet/` (le lien « Ouvrir l'application » a besoin d'un serveur) :

```sh
python3 -m http.server 8000
```

- Diapos : <http://localhost:8000/presentation/presentation.html> (flèches ou espace pour avancer,
  `S` = notes de l'orateur, `F` = plein écran, `M` = menu des diapos)
- App : <http://localhost:8000/app/>, à ouvrir dans un onglet avant de commencer

`presentation.pdf` : copie de secours, sans les notes.

## Modifier

```sh
quarto render presentation.qmd
```

PDF : ouvrir `presentation.html?print-pdf` dans Chrome, Imprimer, Enregistrer en PDF, marges « Aucune »,
graphiques d'arrière-plan cochés.

## Version 2 (`presentation_v2.qmd`)

Deuxième version après les retours du groupe, l'app toujours au milieu. Style commun dans `theme.scss`, compléments
dans `theme_v2.scss` (la version 1 n'est pas touchée). PDF : `presentation_v2.pdf`.

| Partie | Diapos | Durée |
|---|---|---|
| Titre et sommaire | 1 à 2 | 30 s |
| 1. Contexte en cinq mots, notre message en une phrase | 3 à 4 | 1 min 20 |
| 2. Personas Damien et Hans (mots-clés), notre public en une phrase | 5 à 7 | 1 min 40 |
| 3. Démo (script dans les notes) | 8 | 9 min |
| 4. Nos données | 9 | 1 min |
| 5. Choix graphiques : contraintes des personas, fil rouge, identité visuelle, nos graphiques | 10 à 14 | 3 min 30 |
| 6. Méthodologie en cycle | 15 | 50 s |
| Sources et références | 16 | 10 s |

```sh
quarto render presentation_v2.qmd
```

Photos des personas : les cadres gris attendent une photo fictive. Déposer `img/damien.jpg` et `img/hans.jpg`
(portrait, environ 4:5), elles remplacent le cadre gris, puis `quarto render presentation_v2.qmd`.
