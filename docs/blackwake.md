# Blackwake · Le pacte du Kraken

**Rift Arcade V23.0** · Plateau 09 · Première escale de la série II

[Embarquer](https://ugadavid.github.io/gaming/flipper/?plateau=blackwake)

<img src="../flipper/previews/blackwake.webp" alt="Le galion entre les doublons, les deux crânes et le canon à tribord" width="360">

## Journal de bord

Maintiens la touche de lancement pour armer le canon, puis relâche-la. Au clavier, le réglage initial est **Espace**. Sur écran tactile, utilise **Feu !**.

- **Les deux crânes** fonctionnent dans le sens de la montée. Entre par celui de gauche pour ressortir à droite, puis vise celui de droite depuis les flips. Tu peux aussi commencer par la droite. La coche dorée indique quelle entrée tu as déjà franchie. Le coffre rapporte 7 500 points de base et réarme le kickback gauche.
- **L’abordage** démarre au troisième impact de chaque cycle de charge du boss. Chasse les deux pirates en huit secondes. S’il en reste un sur le pont, il éteint une cible PORT allumée. Les corbeaux passent derrière la bille.
- **Le Kraken** émerge au douzième impact. La simulation et le chronomètre s’arrêtent pendant son apparition. En partie classique, touche sa tête six fois en quarante secondes de jeu. Les tentacules laissent passer la bille.
- **Les doublons** chargent le multibille. Allume les quatre lettres de PORT pour gagner une prime.

Le journal sur le côté indique la priorité du moment. Le réglage de mouvement réduit enlève notamment la fumée, les corbeaux et la pause d’apparition. Le combat reste jouable. La pause permet de sauvegarder la traversée, y compris au milieu d’un abordage.

## Compatibilité

Le plateau a son propre record, apparaît dans le Gaming Passport et accepte les modes à plateau libre, dont le duel local. Le compte Gaming synchronise la sauvegarde et le profil comme sur les autres plateaux. Le classement de Blackwake est local. La campagne des huit fragments, les modèles Workshop, les classements publics et les duels Arena conservent le catalogue de la première série. Le tournoi conserve son circuit fixe.

La livraison modifie la partie statique uniquement. Aucune intervention sur OVH, PHP ou MySQL. Les illustrations du plateau et de l’équipage sont intégrées au HTML.

## Contrôles locaux

Depuis la racine du dépôt avec Playwright pour Python et Chromium installés, exécuter `python tests/plateaux.py`. La variable d’environnement `CHROMIUM` permet d’indiquer un exécutable. Pour les données du Passport, exécuter `node --test tests/passport.test.cjs`. Ces deux commandes travaillent hors ligne.
