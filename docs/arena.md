# Gaming Arena · V21

[Ouvrir l’Arena](https://ugadavid.github.io/gaming/?arena) · [Mise en service de l’API](../api/V21.md)

## Une première partie

Depuis l’accueil Gaming ou le menu du flipper, ouvre **Arena**. En invité, consulte les podiums. Une fois connecté, choisis un plateau et une règle, puis **Jouer**. Les huit plateaux officiels proposent chacun trois épreuves distinctes.

| Règle | Objectif |
| --- | --- |
| Classique | Faire le meilleur score avec trois billes au départ |
| Survie | Tenir le plus longtemps possible avec une seule bille et marquer le plus de points |
| Chrono | Marquer le plus de points en 180 secondes de jeu, relances illimitées |

À la fin, **Publier** envoie ton pseudo de compte et ton score au classement mondial. **Retour au flipper** permet de conserver la partie pour toi. Le bouton **Résultat Arena** rouvre la décision avant de quitter la partie ou de rejouer. En classique, l’inscription dans le classement local du flipper est indépendante. L’Arena ne reprend aucun ancien score et ne publie aucune sauvegarde. Les scores sont déclarés par le navigateur et peuvent être modérés.

## Ton premier duel

1. Dans **Amis**, indique le pseudo Gaming exact de ton adversaire. Il reçoit ton invitation dans l’Arena et peut l’accepter ou la refuser.
2. Dans **Duels**, clique sur **Nouveau duel**. Choisis ton ami, le plateau et la règle. Tu peux aussi partir de ton propre score dans **Classement** et choisir **Défier un ami**.
3. Une fois le défi envoyé, ton ami a sept jours pour cliquer sur **Relever le défi** et publier sa réponse. La partie peut être interrompue et reprise depuis le menu habituel. Le délai du défi continue pendant la pause.
4. Vous pouvez rejouer avant d’envoyer une réponse. Une seule réponse publiée est retenue. Les deux joueurs retrouvent la victoire, la défaite ou l’égalité dans **Duels**, avec un bouton **Revanche**. Annuler, décliner ou retirer un ami ferme les duels concernés encore en attente.

Seuls les deux participants voient le duel. Les scores publiés restent publics, même lorsqu’on utilise le filtre **Mes amis**. Les alertes intégrées à la salle signalent les invitations, les réponses et le dépassement de ton record absolu par un ami ou la perte de la première place mondiale. L’indicateur se rafraîchit à l’ouverture puis environ une fois par minute dans la salle visible. Pas de courriel.

## Classements et médailles

Le classement retient un score par compte, plateau, règle et période. Il montre les 50 premiers et ton rang, même au-delà de la cinquantième place. En cas d’égalité, le score publié le premier prend la meilleure place. Dans un duel, des scores identiques donnent une égalité.

Semaine du lundi au dimanche, mois en cours, mois précédent ou records depuis le lancement de l’Arena. L’horloge du serveur en UTC fixe la période au moment de la publication. Les trois premiers mondiaux de chaque épreuve remportent une médaille de saison une fois le mois terminé. Les médailles reflètent les scores visibles après modération.

Le passeport conserve ses douze tampons et ses cinq rangs. Le tampon honorifique **Bâtisseur d’univers** apparaît en supplément pour les fondateurs désignés. Il ne donne aucun privilège.

## Données et limites

Les invitations et alertes utilisent les comptes Gaming. Les épreuves de cette version concernent Rift Arcade. Les créations du Workshop gardent leur classement de galerie. L’historique présente jusqu’à 100 duels, les 50 dernières alertes et les 100 dernières médailles. La suppression d’un compte entraîne celle de ses relations, alertes, résultats Arena et duels associés. Les tableaux de scores historiques de la galerie suivent toujours leurs propres règles.

## Rapport de vérification du 19 décembre 2026

Version testée sur une instance PHP 8.4 et MySQL 8.4 locale, avec des comptes fictifs et deux contextes Chromium indépendants. Le parcours de duel fait appel au vrai serveur local. Un outil de test extérieur au dépôt fixe les scores et provoque la fin des parties pour rendre les résultats reproductibles.

| Contrôle | Résultat |
| --- | --- |
| Installation des quatre tables, seconde exécution du script et chargement des modules dans les deux arborescences | Réussi |
| Invitation, acceptation, suppression de la relation, refus des accès d’un tiers, annulation et refus d’une réponse au mauvais format | Réussi |
| Solar Temple en survie, suspension et reprise, défi envoyé, réponse, verdict opposé sur chaque compte et alertes | Réussi |
| Lancement depuis Gaming, résultat classique et chrono, publication répétée sans doublon | Réussi |
| Classements par période et entre amis, podium du mois précédent avec dates de test, affichage de la médaille | Réussi |
| Masquage et rétablissement par un administrateur, refus pour un joueur, tampon de fondateur optionnel | Réussi |
| Présentation et navigation dans des fenêtres Chromium de 320 à 1 440 pixels de large | Réussi |
| Comptes, copie invitée, synchronisation, conflits, passeport, galerie, scores, atelier et reprise des huit plateaux | Réussi |

Les tests d’API réutilisables se trouvent dans [api/tests](../api/tests/), notamment [arena.py](../api/tests/arena.py). Restent à vérifier sur l’hébergement réel la configuration OVH, la diffusion GitHub Pages et le ressenti en jouant. Les essais ne couvrent ni la charge d’un grand nombre de joueurs ni la certification des scores.
