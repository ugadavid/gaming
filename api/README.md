# API Gaming

**Version actuelle** · [Installer Gaming Arena V21 sur OVH](V21.md). Pour une installation complète, suivre ce guide avec les trois scripts SQL et les fichiers privés indiqués. Les sections antérieures documentent les versions précédentes.

**Pour la V19, suivre le [guide des comptes Gaming et de mise à jour OVH](V19.md).** Il décrit la migration additive depuis la V18, les fichiers privés et les tests. Les instructions ci-dessous documentent la livraison V18 historique et son contrat invité.

# Rift Arcade V18 · Mise en service de la galerie

Le sous-domaine `gaming.skys.fr` et la base dédiée existent déjà. L’API utilise PHP 8.2 ou ultérieur avec PDO MySQL, mbstring et GD (PNG, JPEG et WebP), et MySQL 8. Le jeu reste servi par GitHub Pages. Aucun compte de joueur n’est nécessaire.

## 1. Installer le serveur

1. Vérifier la racine web affectée au sous-domaine, son certificat HTTPS et le nom de la base dédiée. Vérifier qu’aucun site existant n’utilise le dossier ou les tables prévus. N’effectuer aucune modification du PHP global de l’hébergement.
2. Sur l’hébergement, choisir un dossier privé pour l’API, par exemple `gaming-api`. Transférer `validate.php` et `models.json` dans ce dossier. Placer `public/index.php` dans son sous-dossier `public`. **Seul le dossier public doit être la racine web du sous-domaine**. Si la racine existe déjà, placer les trois fichiers privés dans son parent privé, comme le prévoit `dirname(__DIR__)`. Ne jamais rendre le dossier parent accessible via un autre site.
3. Dans la base MySQL dédiée, importer [schema.sql](schema.sql). Le script crée trois tables préfixées par `rift_`, sans suppression. L’utilisateur applicatif a besoin de SELECT, INSERT, UPDATE et DELETE sur ces tables.
4. Dupliquer [config.example.php](config.example.php) en `config.php` sur le serveur, à côté de `validate.php`. Renseigner le DSN, l’utilisateur et le mot de passe depuis le gestionnaire de secrets. Générer localement la valeur de `limitSecret` avec `php -r "echo bin2hex(random_bytes(32));"`. Garder ces valeurs hors Git et hors du dossier public. Restreindre les droits de lecture au processus PHP et au propriétaire.
5. Conserver `writable=false` et `moderate=true` pendant la vérification initiale. La liste CORS contient l’origine exacte `https://ugadavid.github.io`, sans chemin. En cas d’intégration dans un cadre, vérifier l’origine effective du jeu. Utiliser un accès HTTPS direct pour la recette. Ne pas autoriser les origines génériques ou `null`.

## 2. Vérifier avant ouverture

Le premier appel vérifie les extensions, la connexion et les trois tables. Le deuxième simule la requête préparatoire du navigateur.

```sh
curl -i 'https://gaming.skys.fr/index.php?action=health'
curl -i -X OPTIONS 'https://gaming.skys.fr/index.php?action=publish' \
  -H 'Origin: https://ugadavid.github.io' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type'
```

Résultats attendus pour ces deux appels

- HTTP 200 avec `{"api":1,"writable":false,"moderated":true}`.
- HTTP 204 avec `Access-Control-Allow-Origin: https://ugadavid.github.io`. Une origine étrangère doit recevoir 403.

Si HTTPS ne répond pas, contrôler le rattachement du sous-domaine et le certificat avant l’API. Une réponse JSON 503 invite à contrôler les extensions, la configuration, les journaux PHP ou la base. Vérifier que les fichiers privés sont inaccessibles par HTTP. Ne jamais activer l’affichage public des erreurs PHP.

## 3. Activer le jeu

1. Une fois les contrôles validés, passer `writable` à `true` sur le serveur et vérifier à nouveau `health`.
2. Dans la branche `v18-galerie`, modifier uniquement `enabled` à `true` dans [flipper/community.json](../flipper/community.json). Vérifier que l’adresse pointe bien sur `https://gaming.skys.fr/index.php`. Il n’y a aucun secret dans ce fichier.
3. Après validation de la mise en ligne, intégrer la branche à `main`. Vérifier le déploiement GitHub Pages, puis ouvrir [la galerie](https://ugadavid.github.io/gaming/flipper/?galerie&v=18). Ne transférer aucun fichier de configuration privé dans le dépôt.
4. Utiliser une création de démonstration sans photo personnelle. La publier dans un premier navigateur, l’approuver dans la base, puis l’essayer et l’ajouter depuis un deuxième profil de navigateur indépendant. Enregistrer un score local et choisir explicitement de le partager. Contrôler sa présence dans le premier navigateur. Modifier le tracé de la copie et vérifier que son prochain score reste local.
5. Retirer la publication de test depuis le navigateur d’origine dans **Galerie → Mes publications**. Vérifier la disparition du classement partagé et la persistance de la copie du deuxième joueur.

## 4. Valider ou retirer les contenus

La modération des plateaux se fait dans la base. Les descriptions, pseudonymes et images doivent être examinés avant approbation. Pour voir le plateau en privé, enregistrer la valeur du champ `plan` seule dans un fichier JSON, puis l’importer dans le Workshop avec un profil de test. L’identifiant de la publication est public. Remplacer les paramètres d’exemple dans les requêtes avant exécution.

```sql
SELECT id, created, title, author, description
FROM rift_boards WHERE state='pending' ORDER BY seq;

SELECT plan FROM rift_boards WHERE id='ID_DE_LA_PUBLICATION';
UPDATE rift_boards SET state='public'
WHERE id='ID_DE_LA_PUBLICATION' AND state='pending';

-- Masquer une publication et son classement sans effacer les données.
UPDATE rift_boards SET state='hidden' WHERE id='ID_DE_LA_PUBLICATION';

-- Examiner un classement. Pour un plateau officiel, utiliser sa clé, par exemple solar.
SELECT seq, player, points, created FROM rift_scores
WHERE board='ID_DU_PLATEAU' ORDER BY points DESC, seq;
```

Les scores sont affichés immédiatement, sur déclaration du joueur. Un administrateur peut supprimer un score abusif après avoir vérifié sa ligne et son plateau. Les pseudos ne sont pas réservés. La clé de retrait d’un plateau reste dans le navigateur qui l’a publié. Une perte du stockage local nécessite une intervention dans la base. Prévoir un canal de signalement et une politique de conservation avant une ouverture large.

## 5. Exploitation et retour arrière

- `writable=false` interrompt les écritures tout en maintenant la consultation. Cela suspend également les retraits. Pour désactiver tous les appels du jeu vers le serveur, repasser `enabled` à `false` et redéployer le fichier de configuration. Les créations, les parties et les classements locaux restent accessibles.
- Pour revenir à la V17, rétablir les fichiers statiques de la version précédente. Conserver la base et sa sauvegarde. Les copies déjà ajoutées sont des plans Workshop ordinaires.
- Le serveur limite les écritures par adresse et par heure. Seule une empreinte horaire est stockée par l’application dans `rift_limits`. Les compteurs expirés sont purgés au fil des écritures. Les journaux de l’hébergeur sont indépendants. Surveiller l’espace, les requêtes et les erreurs 429/503. CORS ne constitue pas une authentification.
- Une publication est une version figée. L’API ne reçoit ni profil local, ni ancienne partie, ni carnet de scores. Elle stocke les plans et images publiés, leur pseudo, leur description, leur état et la date. Pour les scores, elle conserve le plateau, le pseudo, les points, la date et un identifiant aléatoire de soumission qui évite les doublons.

## Contrat HTTP v1

| Méthode | action | Contenu |
| --- | --- | --- |
| GET | health | Version de l’API et état du service |
| GET | boards | Recherche `q` par titre ou pseudo, `page` à partir de zéro, 6 entrées |
| GET | board | `id` de publication, plan complet validé |
| GET | scores | `id` officiel ou de publication, 50 meilleurs scores |
| POST | publish | JSON avec `author`, `description`, `plan`, `secret` privé aléatoire de 32 octets en hexadécimal |
| POST | remove | JSON avec le même `secret` pour supprimer le plateau et ses scores |
| POST | score | JSON avec `board`, `player`, `points` et `submission` aléatoire de 16 octets en hexadécimal |

## Recette reproductible hors production

Dans une copie de travail, utiliser une base MySQL 8 isolée avec [schema.sql](schema.sql), une configuration privée dédiée, `origins` contenant uniquement `http://127.0.0.1:8760`, `writable=true`, `moderate=false` et des limites de test de 100 par action. Depuis la racine du dépôt, lancer `php -S 127.0.0.1:8761 -t api/public` puis, dans un autre terminal, `python3 api/tests/recette.py`. Le test utilise uniquement la boucle locale et retire sa publication. Pour tester aussi le jeu, servir uniquement une copie de `flipper/` sur le port 8760 avec `community.json` pointant sur `http://127.0.0.1:8761/index.php` et `enabled=true`. Ne pas publier cette configuration de recette.

## Résultat de la recette V18 du 19 décembre 2026

Essais locaux sous PHP 8.4.27 et MySQL Community Server 8.4.13, avec le jeu et l’API servis sur deux origines distinctes. Les parcours interactifs ont été automatisés dans Chromium. Les points et les fins de partie ont été simulés pour vérifier les classements.

- Les huit modèles ont conservé leur géométrie après publication puis relecture. La recherche et la pagination sur deux pages ont fonctionné.
- Deux contextes de navigateur indépendants ont testé la publication, la validation manuelle, l’essai, l’ajout, la suspension, la reprise et le retrait. La machine enregistrée est restée jouable après le retrait.
- Les classements partagés de l’auteur et du visiteur ont été comparés. La modification du tracé a isolé les scores de la copie. Le score officiel de Solar Temple est resté séparé.
- Les contrôles ont couvert les données non conformes, les doublons, les demandes de retrait non autorisées, les restrictions d’origine, le seuil de débit et la consultation en lecture seule.
- Les essais de régression ont couvert les profils, les images importées, les anciens plans et les classements locaux.

La recette de l’hébergement, le certificat, les droits réels et les essais de charge restent à effectuer sur l’infrastructure cible.
