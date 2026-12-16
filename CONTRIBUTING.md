# Contribuer

## Branches

- `master` est la version stable : on n'y pousse pas directement, tout passe par une pull request.
- Une branche par sujet, créée depuis `master` à jour :

  | Préfixe | Usage | Exemple |
  |---|---|---|
  | `feat/` | nouvelle visualisation ou fonctionnalité | `feat/acte4-simulateur` |
  | `fix/` | correction | `fix/sankey-marges` |
  | `data/` | nouvelles données ou scripts de préparation | `data/ofs-2025` |
  | `docs/` | README, rapport, documentation | `docs/rapport-chapitre-5` |

- Garder les branches courtes ; supprimer la branche une fois la PR fusionnée.

```bash
git switch master && git pull
git switch -c feat/ma-modif
# ... commits ...
git push -u origin feat/ma-modif
gh pr create --base master
```

## Commits

- En français, à l'impératif ou au nominatif, avec le périmètre en tête comme dans l'historique :
  `Acte II : retrait de l'infobulle au survol des rendements`, `Docs : mise à jour de STRUCTURE.md`.
- Un commit = un changement cohérent. Éviter les commits « wip » ou « fix » sans contexte.
- Avant de pousser sur une branche partagée, préférer `git pull --rebase` aux commits de merge automatiques
  (`git config pull.rebase true`).

## Pull requests

- Une PR par sujet, avec une description courte : quoi, pourquoi, captures d'écran si visuel.
- Au moins une relecture par un autre membre avant la fusion.
- Vérifier localement (`cd app && python3 -m http.server 8000`) que la page s'affiche sans erreur dans la console.

## Données

- Ne jamais versionner les données brutes (`data/raw/`, `scripts/data/raw/`) : certains fichiers dépassent la limite
  de 100 Mo de GitHub. Documenter leur provenance dans `data/README.md` et le script qui les télécharge.
- Les fichiers de `app/data/` sont générés par `scripts/` : modifier le script plutôt que le JSON à la main.
- Citer la source de chaque graphique dans la page et, pour une image, dans `app/img/CREDITS.md`.
