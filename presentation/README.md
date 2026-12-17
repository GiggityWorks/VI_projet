# Présentation (20 min, présentation + démo)

Diapos Quarto (reveal.js), même style que l'app (affiche suisse, polices Archivo et Inter dans `fonts/`).
Texte et notes de l'orateur dans `presentation.qmd`, style dans `theme.scss`,
images dans `img/`.

## Déroulé : présentation · démo · présentation

Même fil que l'app et le rapport : la phrase du message est celle de l'accroche de l'app, et l'exemple de méthode
(l'assiette) est celui du rapport (chapitres 3 et 6).

| Temps | Diapos | Contenu | Durée |
|---|---|---|---|
| Avant la démo | 1 à 6 | Titre, programme, contexte en cinq mots, message, Damien, Hans | 3 min 30 |
| Démo | 7 | Les quatre actes en direct (script dans les notes) | 9 min |
| Après la démo | 8 à 11 | Nos choix : règles de design de Damien, puis de Hans, une couleur = un sens, nos données | 2 min 30 |
| | 12 à 17 | Notre méthode : cycle prototype / critique, le pivot, l'assiette en 4 temps (ce qui existe, notre prototype, notre critique, la version finale) | 3 min 30 |
| | 18 à 19 | Conclusion (appel à l'action, questions), sources | 30 s |

Le script de la démo est dans les notes de la diapo 7.

Portraits des personas : `img/damien.svg` (costume, Palais fédéral) et `img/hans.svg` (chemise edelweiss, Alpes),
illustrations originales au style de l'affiche. Captures de l'assiette : `img/assiette_*.png` (mêmes images que le rapport).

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
