# Gaming

[**Ouvrir la salle d’arcade**](https://ugadavid.github.io/gaming/)

Une collection de mini-jeux à lancer dans son navigateur. Depuis l’accueil, choisis un plateau avec les flèches et clique sur **Jouer** pour commencer immédiatement. Le **Menu du jeu** donne accès aux profils, aux campagnes, aux sauvegardes et aux réglages.

| Jeu | Genre | Version | Accès |
| --- | --- | --- | --- |
| [Rift Arcade](flipper/) | Flipper · 8 plateaux officiels · Créations personnelles · Duel local | 19.0 | [Jouer en ligne](https://ugadavid.github.io/gaming/flipper/) · [Mes plateaux](https://ugadavid.github.io/gaming/flipper/?plateaux) · [Workshop](https://ugadavid.github.io/gaming/flipper/?atelier) |

Le jeu reste accessible en invité. **Compte Gaming** permet de retrouver sa salle sur un autre ordinateur. Le compte est commun aux jeux, chaque jeu dispose de sa propre sauvegarde. La galerie et les classements publics restent sur publication volontaire. Voir le [guide de mise en service PHP/MySQL](api/V19.md). Les parties du site et celles du fichier HTML ouvert sur ton ordinateur sont indépendantes.

## Ajouter un jeu

1. Crée un dossier à la racine, avec son propre `index.html`, ses ressources et son README.
2. Ajoute une section à la suite des autres jeux dans [index.html](index.html), avec un lien relatif vers le dossier du jeu. Prévois un retour vers `../` depuis son menu.
3. Si le jeu utilise les comptes, définir son [adaptateur de sauvegarde](api/V19.md#ajouter-un-jeu).
4. Complète le sommaire ci-dessus et vérifie le lancement sous le chemin `/gaming/`.

GitHub Pages publie la racine de `main`. Les polices Barlow et Barlow Condensed sont distribuées avec leurs licences dans [assets](assets/).
