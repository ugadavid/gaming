# Rift Arcade · V15.0

Huit plateaux de flipper, une campagne, des défis quotidiens, des modes spéciaux et un atelier pour créer ses propres machines.

## Jouer en ligne

[Ouvrir le menu de Rift Arcade](https://ugadavid.github.io/gaming/flipper/) ou [choisir un plateau dans Gaming](https://ugadavid.github.io/gaming/). Le lien **Retour à Gaming** se trouve en haut du menu du jeu.

La version en ligne et le fichier local ont des sauvegardes distinctes. Sur le site, rouvre le menu depuis le même profil de navigateur pour retrouver ta partie.

## [Workshop 2.0](https://ugadavid.github.io/gaming/flipper/?atelier) · Personnaliser un plateau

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
