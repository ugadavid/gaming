# Gaming

[**Ouvrir la salle d’arcade**](https://ugadavid.github.io/gaming/)

Une collection de mini-jeux à lancer dans son navigateur. Depuis l’accueil, choisis un plateau avec les flèches et clique sur **Jouer** pour commencer immédiatement. Le **Menu du jeu** donne accès aux profils, aux campagnes, aux sauvegardes et aux réglages.

| Jeu | Genre | Version | Accès |
| --- | --- | --- | --- |
| [Rift Arcade](flipper/) | Flipper · 8 plateaux officiels · Créations personnelles · Duel local | 18.0 | [Jouer en ligne](https://ugadavid.github.io/gaming/flipper/) · [Mes plateaux](https://ugadavid.github.io/gaming/flipper/?plateaux) · [Workshop](https://ugadavid.github.io/gaming/flipper/?atelier) |

Les données de jeu restent dans le navigateur par défaut. La V18 ajoute une galerie et des classements partagés sur publication volontaire. Voir le [guide de mise en service PHP/MySQL](api/README.md). Les parties du site et celles du fichier HTML ouvert sur ton ordinateur sont indépendantes.

## Ajouter un jeu

1. Crée un dossier à la racine, avec son propre `index.html`, ses ressources et son README.
2. Ajoute une section à la suite des autres jeux dans [index.html](index.html), avec un lien relatif vers le dossier du jeu. Prévois un retour vers `../` depuis son menu.
3. Complète le sommaire ci-dessus et vérifie le lancement sous le chemin `/gaming/`.

GitHub Pages publie la racine de `main`. Les polices Barlow et Barlow Condensed sont distribuées avec leurs licences dans [assets](assets/).
