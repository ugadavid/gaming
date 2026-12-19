# Rift Arcade · V18.0

Huit plateaux de flipper, une campagne, des défis quotidiens, des modes spéciaux et un atelier pour créer ses propres machines.

## Jouer en ligne

[Ouvrir le menu de Rift Arcade](https://ugadavid.github.io/gaming/flipper/) ou [choisir un plateau dans Gaming](https://ugadavid.github.io/gaming/). Le lien **Retour à Gaming** se trouve en haut du menu du jeu.

La version en ligne et le fichier local ont des sauvegardes distinctes. Sur le site, rouvre le menu depuis le même profil de navigateur pour retrouver ta partie.

## Galerie des joueurs

La galerie utilise le [service communautaire](../api/README.md), désactivé jusqu’à sa mise en service. Les huit plateaux et le Workshop restent disponibles indépendamment de ce service.

- Dans **Plateaux**, choisis **Publier dans la galerie** sur ta machine. Vérifie le pseudo, la description et tes droits sur les images. Les autres joueurs pourront conserver et modifier une copie du plateau après validation.
- Dans **Galerie**, recherche un titre ou un auteur. **Essayer** lance une partie libre. **＋ Ma salle** crée une copie locale indépendante avec son propre record. Les modifications de la copie ne remplacent jamais l’original.
- À la fin d’une partie sur un plateau officiel ou une version partagée inchangée, enregistre ton score local. Le bouton **Publier aussi en ligne** envoie uniquement le pseudo, le score, la référence du plateau et un identifiant d’envoi. Les anciens scores ne sont pas transmis. Les classements partagés affichent les 50 meilleurs scores déclarés.
- Dans **Mes publications**, tu peux retirer un plateau depuis ce profil et ce navigateur. Son classement partagé est supprimé. Les copies déjà enregistrées par d’autres joueurs restent disponibles.

## [Mes plateaux](https://ugadavid.github.io/gaming/flipper/?plateaux) · Arcade personnelle

1. Dans le **Workshop**, enregistre une création ou ouvre une machine déjà enregistrée. **Tester mon flipper** reste un essai libre. **Jouer en arcade** lance une partie avec classement.
2. Sur l’accueil de Gaming, les créations du profil actif rejoignent le carrousel après les huit plateaux officiels. Le menu **Mes plateaux** donne un accès direct à chaque machine. Dans Rift Arcade, **Plateaux** affiche aussi les aperçus, les records et les boutons **Jouer**, **Scores** et **Modifier**.
3. Le record personnel progresse pendant la partie. Pour inscrire un score au classement, termine la partie, saisis un pseudo et clique sur **Enregistrer**. Plusieurs joueurs peuvent ainsi se mesurer sur le même profil. Les parties personnelles peuvent être suspendues et reprises.
4. Chaque machine possède son propre classement. La renommer ou modifier son tracé conserve son historique. Pour repartir à zéro sur une variante, exporte le plan en JSON puis importe-le comme nouvelle création. Les scores et les records restent sur le profil d’origine.

Les parties personnelles comptent dans les statistiques du profil. Elles ne donnent ni XP, ni pièces, ni progression dans les défis officiels. Tu peux exporter ou effacer les scores nominatifs d’une machine depuis **Classements**. Le record reste conservé. Après suppression d’un plan, ses scores enregistrés restent consultables sous son ancien nom dans **Classements**.

## [Workshop 3.0](https://ugadavid.github.io/gaming/flipper/?atelier) · Personnaliser un plateau

### Partir d’un plateau existant

1. Clique sur **Partir d’un plateau** ou ouvre directement [la galerie des huit modèles](https://ugadavid.github.io/gaming/flipper/?atelier=modeles).
2. Sélectionne une machine puis clique sur **Créer ma copie**. Donne-lui un nom. Enregistre ton brouillon avant de le remplacer pour conserver tes changements.
3. Sélectionne un élément sur le plan ou dans la liste de l’inspecteur. Fais glisser son centre ou ses points numérotés. Tu peux aussi saisir les coordonnées exactes. **Déplacer** déplace le tracé entier.
4. Utilise **Tester mon flipper** puis **Enregistrer** pour retrouver la copie dans **Mes machines**. Tu peux créer plusieurs variantes du même modèle. Les parties de test sont hors classement et ne rapportent aucune récompense.

Le cadre et les deux flips du bas sont protégés. Dans **Infinity Spire**, tu modifies le premier étage. L’ascenseur et la génération des étages suivants sont conservés. Les manèges de **Wonderland Park** et les champs de **Gravity Zero** restent en place. Tu peux déplacer les entrées et sorties des portails d’origine sans les supprimer.

**Nouveau** ouvre toujours un plateau vierge. Les plans créés avec les versions précédentes restent utilisables. Pour ouvrir une copie de modèle partagée en JSON, utilise la V16 ou une version ultérieure.

### Personnaliser le décor

1. Choisis **Décor du plateau → Personnaliser**. Importe une image ou choisis un fond parmi Horizon, Boréale et Éclipse.
2. Les trois onglets **Motif** accueillent des images supplémentaires. Utilise un PNG ou un WebP transparent pour un écusson ou un logo.
3. Déplace chaque image à la souris ou au doigt. Ajuste son échelle, sa rotation, son opacité et son filtre. Le fond peut remplir le plateau ou apparaître en entier. Les images restent sous les éléments physiques.
4. Clique sur **Appliquer au plan**, puis sur **Tester mon flipper** pour vérifier le rendu avec les éclairages du jeu. Reviens à l’atelier et clique sur **Enregistrer** pour conserver ta création.
5. **Exporter JSON** inclut les images optimisées dans le plan. Les fichiers sources restent sur ton appareil. Partage uniquement les images que tu souhaites transmettre. L’import crée une nouvelle machine.

Formats acceptés : JPG, PNG et WebP, jusqu’à 12 Mo et 50 mégapixels par image. La conversion locale réduit le poids et la résolution. Un plan illustré peut occuper nettement plus de place qu’un plan ordinaire. Si le navigateur manque de stockage, exporte le plan en JSON avant de quitter. Les anciens plans sans décor restent utilisables.

## Jouer hors ligne

Télécharge [index.html](index.html) avec le bouton de téléchargement du fichier GitHub ou récupère le dépôt. Ouvre ensuite le fichier dans ton navigateur. Tout le jeu tient dans ce fichier, y compris les graphismes et le son.

## Suspendre une partie

1. Appuie sur **P** ou **Échap**, puis choisis **Sauvegarder et quitter**.
2. Sur l’accueil, vérifie que le plateau et le score apparaissent dans **Partie en pause**. Tu peux alors fermer l’onglet.
3. Rouvre le même fichier avec le même navigateur et le même profil. Clique sur **Reprendre ma partie**. Le plateau reste figé jusqu’à **Reprendre**.

Chaque profil dispose d’un emplacement. Le jeu demande confirmation avant de remplacer une sauvegarde. La reprise effective libère l’emplacement. Pour t’arrêter de nouveau, sauvegarde à nouveau. Suspendre une partie ne la comptabilise pas comme terminée.

Le navigateur conserve les sauvegardes et les commandes dans son stockage local. Copier le fichier HTML ne transfère pas ces données. Évite la navigation privée et conserve le même chemin. L’export des profils ne contient ni les parties en pause ni les raccourcis.

## Choisir ses touches

Ouvre **Touches** depuis l’accueil ou **Configurer les touches** pendant la pause. Sélectionne une case et appuie sur la touche voulue. Utilise **Retour arrière** pour retirer un raccourci, puis **Enregistrer** pour valider. Chaque commande accepte jusqu’à trois touches. **Par défaut** restaure les réglages d’origine après validation.

| Commande | Touches d’origine |
| --- | --- |
| Flip gauche | A, Q ou ← |
| Flip droit | D ou → |
| Propulseur | Maintenir Espace, puis relâcher |
| Secouer | X |
| Pause et reprise | P ou Échap |
| Son | M |
| Plein écran | F |
| Éclairage | L |

Les raccourcis suivent les positions physiques du clavier. Échap reste toujours disponible. Les deux touches Maj sont indépendantes.

## Vérification rapide de la sauvegarde

Sur Solar Temple, essaie **Maj gauche** et **Maj droite**, lance la bille, puis sauvegarde en cours de jeu. Rouvre le fichier, vérifie le score et les billes avant de reprendre. Une fois la partie relancée, l’ancienne sauvegarde ne doit plus être disponible.
