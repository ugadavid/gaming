# Gaming

[**Ouvrir la salle d’arcade**](https://ugadavid.github.io/gaming/)

Une collection de mini-jeux à lancer dans son navigateur. Depuis l’accueil, choisis un plateau avec les flèches et clique sur **Jouer** pour commencer immédiatement. Le **Menu du jeu** donne accès aux profils, aux campagnes, aux sauvegardes et aux réglages.

| Jeu | Genre | Version | Accès |
| --- | --- | --- | --- |
| [Rift Arcade](flipper/) | Flipper · 10 plateaux officiels · Créations personnelles · Duel local | [24.0](docs/aetheris.md) | [Jouer en ligne](https://ugadavid.github.io/gaming/flipper/) · [Mes plateaux](https://ugadavid.github.io/gaming/flipper/?plateaux) · [Workshop](https://ugadavid.github.io/gaming/flipper/?atelier) |

[**Jouer à Aetheris**](https://ugadavid.github.io/gaming/flipper/?plateau=aetheris) · Deuxième escale de la série II. Traverse les îles suspendues, commande les rafales et réunis les quatre sceaux du plateau géant.

[**Jouer à Blackwake**](https://ugadavid.github.io/gaming/flipper/?plateau=blackwake) · Première escale de la série II. Ouvre le coffre en traversant les deux crânes, repousse les pirates et affronte le Kraken.

Le jeu reste accessible en invité. **Compte Gaming** permet de retrouver sa salle sur un autre ordinateur. Le compte est commun aux jeux, chaque jeu dispose de sa propre sauvegarde. La galerie et les classements publics restent sur publication volontaire. Voir le [guide de mise en service PHP/MySQL](api/V21.md). Les parties du site et celles du fichier HTML ouvert sur ton ordinateur sont indépendantes.

## Gaming Arena

[Entrer dans l’Arena](https://ugadavid.github.io/gaming/?arena) pour comparer les meilleurs scores, ajouter un ami par son pseudo et le défier sur une des huit machines de la série I. Choisis entre **Classique**, **Survie** et **Chrono**. Les invités peuvent consulter le classement mondial. Chaque joueur connecté décide à la fin de sa partie de publier ou de garder son score privé.

[Guide de l’Arena et rapport de tests](docs/arena.md) · [Installation sur OVH](api/V21.md)

## Gaming Passport

Ouvre ton [passeport](https://ugadavid.github.io/gaming/?passeport) depuis l’accueil ou le menu du flipper. Retrouve tes records, choisis une machine et lance une partie. Les douze tampons tiennent compte de ta progression existante. Personnalise ta carte et télécharge-la en PNG pour la partager toi-même.

[Découvrir les règles et le fonctionnement du passeport](docs/passport.md) · [Voir un exemple](docs/passport.png)

## Ajouter un jeu

1. Crée un dossier à la racine, avec son propre `index.html`, ses ressources et son README.
2. Ajoute une section à la suite des autres jeux dans [index.html](index.html), avec un lien relatif vers le dossier du jeu. Prévois un retour vers `../` depuis son menu.
3. Si le jeu utilise les comptes, définir son [adaptateur de sauvegarde](api/V19.md#ajouter-un-jeu).
4. Déclare son [bilan pour le passeport](docs/passport.md#intégrer-un-jeu).
5. Complète le sommaire ci-dessus et vérifie le lancement sous le chemin `/gaming/`.

GitHub Pages publie la racine de `main`. Les polices Barlow et Barlow Condensed sont distribuées avec leurs licences dans [assets](assets/).
