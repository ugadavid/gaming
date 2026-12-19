# Aetheris · Les îles suspendues

Deuxième escale de la série II, plateau 10 de Rift Arcade V24.0.

[Décoller](https://ugadavid.github.io/gaming/flipper/?plateau=aetheris)

<img src="../flipper/previews/aetheris.webp" alt="Le port céleste, son lanceur et les deux paires de flips du bas du plateau" width="360">

## Premier vol

Maintiens la touche de lancement ou le bouton **Décoller**. Relâche quand la destination voulue s’allume.

| Puissance | Destination | Sceau |
| --- | --- | --- |
| Moins de 34 % | Forge à l’ouest | Flamme |
| De 34 % à moins de 69 % | Citadelle à l’est | Cristal |
| À partir de 69 % | Observatoire au sommet | Soleil |

Le quatrième sceau, la feuille, se trouve aux **Jardins** au-dessus du dirigeable. Touche un bumper marqué du symbole de chaque île. Le quatrième sceau rapporte 25 000 points de base et protège la bille pendant 12 secondes. Les sceaux repartent alors à zéro pour un nouveau tour.

## Reprendre de la hauteur

Les mêmes commandes actionnent les cinq paires de flips. Si tu rates une reprise en altitude, la bille continue sa course vers les niveaux inférieurs. Seul le passage entre les flips du port céleste, tout en bas, fait perdre une bille.

- Remonte dans un anneau à chevrons. Les anneaux latéraux traversent le plateau, celui du port mène à l’Observatoire.
- Lorsque **Rafale prête** apparaît, appuie sur la touche de lancement pour rallier un sceau manquant. Maintiens le flip gauche ou droit en même temps pour choisir la Forge ou la Citadelle. La rafale se recharge en huit secondes après le départ.
- À 100 % d’énergie, tu récupères la rafale, 5 000 points de base et douze secondes de protection. Une seule bille reste en jeu.
- Après douze impacts, le boss de ton univers te poursuit d’île en île. Dans l’univers Néon, vise le corps de la Sentinelle ailée.

La caméra cadre une fenêtre de 600 × 900 sur un terrain continu de 1 680 × 2 100. Elle anticipe la trajectoire puis se recentre à l’approche des flips. La carte des vents situe la bille et les quatre sceaux. La pause permet de sauvegarder même en cours de traversée.

## Compatibilité

Le plateau est accessible en invité, depuis la salle Gaming, dans le Passport et dans les sept modes à plateau libre. Il possède son propre record. Le profil et les sauvegardes utilisent le mécanisme de synchronisation existant. Comme pour Blackwake, les scores de cette série restent locaux. L’Arena en ligne, la campagne et les modèles du Workshop conservent les huit machines de la première série. Le tournoi garde son circuit.

Aucune modification de l’API ou de la base MySQL. Pour la recette hors ligne, lancer `python tests/plateaux.py` avec Playwright et Chromium, puis `node --test tests/passport.test.cjs`. La variable `CHROMIUM` permet d’indiquer un exécutable.
