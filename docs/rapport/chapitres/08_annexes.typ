= Annexe : documents de cadrage et prompts

Les documents qui ont servi de prompts pour générer et faire évoluer l'application (chapitre 4) ne sont pas reproduits ici. Ils se trouvent dans le dossier `prompt/` de notre dépôt GitHub : #link("https://github.com/GiggityWorks/VI_projet/tree/master/prompt")[github.com/GiggityWorks/VI_projet/tree/master/prompt].

Dans l'ordre où nous les avons utilisés :

#let doc(nom, texte) = [#link("https://github.com/GiggityWorks/VI_projet/blob/master/prompt/" + nom)[#raw(nom)] : #texte]

+ #doc("message_et_objectif.md", [le message clé et les objectifs.])
+ #doc("public_et_persona.md", [le public cible et les deux personas.])
+ #doc("demarche_et_structure.md", [la démarche et la structure en quatre actes.])
+ #doc("critique.md", [la critique de la maquette du 12 décembre, graphique par graphique.])

Les trois premiers ont produit le prototype, la critique a produit la version finale.
