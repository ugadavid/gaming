# Rift Arcade V22 · Les passages secrets

Sur les huit plateaux officiels, les ampoules suivent les contours du jeu. Les petites figurines au-dessus des flips s’allument en fonction des cibles et du multiplicateur. Observe les poissons d’Abyssal Station ou les petits aliens de Neon Rift. L’éclairage change aussi pendant les boss et le multibille.

| Neon Rift | Solar Temple | Abyssal Station |
| --- | --- | --- |
| ![Mini-flipper sur rails](neon-22.webp) | ![Lune noire avec son astre mobile](solar-22.webp) | ![Fosse 09 avec sa méduse](abyss-22.webp) |
| Rampe dorée | Porte LUNE à gauche | Sas FOSSE à droite |

## Neon Rift · Le mini-flipper

Remonte la rampe dorée à droite du réacteur. Le petit plateau se déploie sur ses rails, au-dessus du grand. Allume les cinq cibles et frappe trois fois les bumpers pour gagner **10 000 points de base**. La barre rose dévie la bille. Passe sur chacune des deux pastilles bleues pour ajouter quatre secondes aux 35 secondes de départ.

## Solar Temple et Abyssal Station · Deux salles voisines

Envoie la bille vers les chevrons de la porte latérale. La caméra suit le passage jusqu’à une deuxième table équipée de trois flips. Les commandes habituelles actionnent aussi le flip supérieur.

- Dans **Lune noire**, allume les cinq sceaux, puis frappe la lune en orbite.
- Dans **Fosse 09**, allume les cinq balises, puis vise la méduse qui traverse le sonar.

Le jackpot de chaque salle vaut **15 000 points de base**. Le score reste celui du plateau principal. Les cibles déjà activées le restent entre deux visites pendant la même partie, jusqu’au jackpot. La porte se rouvre cinq secondes après le retour.

## Revenir et reprendre

Les accès nécessitent une seule bille en jeu. La bille ne peut donc pas disparaître hors champ pendant un multibille. La sortie du bas, le jackpot ou la commande de lancement devenue **Retour** ramènent la bille en haut du plateau principal. Les salles latérales offrent aussi une porte de retour sur le mur opposé. Le mini-flipper se replie à la fin de son compte à rebours.

Le retour ne coûte aucune vie et protège la bille pendant au moins dix secondes. Les animations de transition suspendent la physique et le chrono. En mode Chrono, le temps de jeu dans les salles compte. Les délais des boss et événements du plateau principal attendent le retour de la bille.

La pause et la sauvegarde conservent la salle, la bille et les cibles. Les réglages de mouvement permettent de supprimer les transitions et les défilements lumineux. Les éléments mobiles nécessaires au jeu restent actifs.

## Installation et vérification

Cette version modifie uniquement le site statique. Elle conserve l’API V21, les huit identifiants de plateaux et les classements existants. Les portes latérales sont propres aux deux machines officielles. Les rampes de mini-flipper des créations du Workshop utilisent le nouveau mécanisme.

Pour vérifier la version en local avec Python, Playwright et Chromium, lancer `python tests/plateaux.py` depuis la racine du dépôt. La variable facultative `CHROMIUM` permet de choisir un exécutable. Le test utilise une copie en mémoire de la page et intercepte les requêtes. Il place la bille devant chaque entrée, vérifie les transitions, les flips, les ambiances, la sauvegarde après rechargement, les jackpots et les sorties. Il contrôle aussi le rendu des cinq autres machines. Ces essais ne mesurent pas la difficulté pour un joueur.
