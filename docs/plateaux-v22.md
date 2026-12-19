# Rift Arcade V22.1 · Les lumières du plateau

Les motifs lumineux sont incrustés sous la bille et les flips. Au lancement, une vague remonte les deux côtés avec un léger décalage. Un choc réveille le côté touché. Les impacts très rapprochés laissent la première vague finir sa course. Sans nouvelle action, les lumières s’immobilisent.

| Plateau | Motif | Objectif de la deuxième mission |
| --- | --- | --- |
| Neon Rift | Éclairs sur des pistes de circuit imprimé | Charger le réacteur et déclencher le multibille |
| Solar Temple | Chevrons ambre et rubis, couronne solaire | Utiliser les deux flips supérieurs |
| Abyssal Station | Deux courants de vagues | Emprunter le Pont et le Courant |
| Chrono Nexus | Cadran, graduations et sabliers | Traverser les deux rampes et le tunnel secret |
| Infinity Spire | Cristaux qui suivent les étages | Atteindre le quinzième étage |
| Wonderland Park | Étoiles autour des manèges et losanges | Visiter les quatre attractions |
| Portal Labyrinth | Deux labyrinthes lumineux en miroir | Ouvrir puis traverser Oméga |
| Gravity Zero | Comètes en orbite | Valider les quatre étapes de la mission orbitale |

Dans **Premier contact**, la lumière se propage depuis le milieu des rangées et la partie éclairée indique ta progression vers le score demandé. Dans la **deuxième mission**, elle suit les objectifs propres à la machine. Dans **Le gardien du fragment**, les deux extrémités se rapprochent à chaque impact qui réveille le boss.

- **Combo** — Le passage à un multiplicateur supérieur envoie plusieurs vagues alternées. Leur vitesse augmente avec le multiplicateur.
- **Boss** — Les motifs passent au rouge. La longueur encore éclairée suit ses points de vie. Un coup direct renvoie la lumière vers les extrémités. La victoire déclenche une séquence dorée.
- **Salles bonus** — Cherche les éclairs du mini-flipper, les croissants de Lune noire et les vagues de Fosse 09. La progression suit les cinq cibles de la salle.

Les cinq témoins près des flips restent fixes entre les changements de cibles ou de multiplicateur. La pause fige les séquences en cours. Les réglages de mouvement du jeu et la préférence système de réduction des animations permettent de garder les indications fixes. Les créations du Workshop gardent leur propre décor.

## Les passages secrets de la V22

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

Pour vérifier la version en local avec Python, Playwright et Chromium, lancer `python tests/plateaux.py` depuis la racine du dépôt. La variable facultative `CHROMIUM` permet de choisir un exécutable. Le test utilise une copie en mémoire de la page et intercepte les requêtes. Il place la bille devant chaque entrée, vérifie les transitions, les flips, les ambiances, la sauvegarde après rechargement, les jackpots et les sorties. Sur les huit machines, il compare les incrustations au repos et en mouvement, vérifie les trois types de mission, le combo, le combat et la victoire, puis désactive les mouvements et parcourt les ambiances lumineuses. Ces essais ne mesurent pas la difficulté pour un joueur.
