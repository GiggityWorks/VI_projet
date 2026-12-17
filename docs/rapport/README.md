# Rapport (Typst)

Il faut **Typst 0.12 ou plus récent**. Ouvrir un terminal dans ce dossier et lancer :

```sh
typst compile --root ../.. --font-path fonts main.typ rapport.pdf
```

Pour reconstruire le PDF à chaque sauvegarde :

```sh
typst watch --root ../.. --font-path fonts main.typ rapport.pdf
```

- `--root ../..` : racine du dépôt (l'annexe renvoie au dossier `prompt/` sur GitHub, sans le recopier).
- `--font-path fonts` : polices Archivo et Inter (licence OFL, dans `fonts/`), les mêmes que l'app et la présentation.

## Organisation

- `main.typ` : page de titre, table des matières, ordre des chapitres.
- `style.typ` : toute la mise en page (polices, couleurs, titres, tableaux) et la figure `comparaison(...)`.
- `chapitres/` : un fichier par chapitre, plus `08_annexes.typ`.
- `images/` : captures, rangées par chapitre (`etatart/`, `representation/`, `methodologie/`).

Éviter de commiter `rapport.pdf` à chaque modification : c'est un fichier binaire, il crée des conflits.
