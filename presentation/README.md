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

## Version 2 (`presentation_v2.qmd`) : présentation · démo · présentation

Version à présenter. Même fil que l'app et le rapport : la phrase du message est celle de l'accroche de l'app, et
l'exemple de méthode (l'assiette) est celui du rapport (chapitres 3 et 6). Style commun dans `theme.scss`, compléments
dans `theme_v2.scss` (la version 1 n'est pas touchée). PDF de secours : `presentation_v2.pdf`.

| Temps | Diapos | Contenu | Durée |
|---|---|---|---|
| Avant la démo | 1 à 6 | Titre, programme, contexte en cinq mots, message, Damien, Hans | 3 min 30 |
| Démo | 7 | Les quatre actes en direct (script dans les notes) | 9 min |
| Après la démo | 8 à 11 | Nos choix : règles de design de Damien, puis de Hans, une couleur = un sens, nos données | 2 min 30 |
| | 12 à 17 | Notre méthode : cycle prototype / critique, le pivot, l'assiette en 4 temps (ce qui existe, notre prototype, notre critique, la version finale) | 3 min 30 |
| | 18 à 19 | Conclusion (appel à l'action, questions), sources | 30 s |

Une idée par diapo : les tableaux « Nos graphiques » de la première v2 ont été retirés, la démo les montre.

Portraits des personas : `img/damien.svg` (costume, Palais fédéral) et `img/hans.svg` (chemise edelweiss, Alpes),
illustrations originales au style de l'affiche. Captures de l'assiette : `img/assiette_*.png` (mêmes images que le rapport).

```sh
quarto render presentation_v2.qmd
```
