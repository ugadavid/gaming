# Gaming Passport · V20

Le [passeport](https://ugadavid.github.io/gaming/?passeport) est accessible depuis l’accueil Gaming et le menu de [Rift Arcade](https://ugadavid.github.io/gaming/flipper/?passeport). Il se recalcule à chaque ouverture à partir du profil actif de chaque jeu. Changer de profil dans le flipper change le bilan.

![Onglet Tampons du passeport avec un profil fictif](passport.png)

## Retrouver sa progression

- **Mes jeux** présente les statistiques de chaque jeu. Dans Rift Arcade, choisis une des huit machines ou l’un de tes plateaux personnels pour lancer une nouvelle partie. Pour reprendre une sauvegarde, utilise la commande habituelle de la salle.
- **Tampons** affiche les objectifs et leur progression. Quatre tampons récompensent le nombre de parties et le temps de jeu. Huit autres suivent l’exploration, les records, les boss, les missions et les succès de Rift Arcade.
- **Journal** réunit les 30 dernières parties d’arcade conservées par le profil, les premières victoires des missions et les résultats des modes spéciaux disponibles pour ce profil.
- **Personnaliser** propose trois pilotes et quatre ambiances. Le navigateur conserve ce choix séparément pour chaque compte ou profil invité.
- **Carte PNG** télécharge une image de 1 280 × 760 pixels. Elle affiche le pseudo, le pilote, le rang, le niveau et les nombres de jeux joués et de tampons. Le code-barres est décoratif. Le partage reste à ton initiative.

Les compteurs de parties et de temps de Rift Arcade couvrent les parties d’arcade terminées, y compris les machines personnelles. Le journal des missions et des modes spéciaux est indépendant. Les scores restent propres à chaque plateau. Le niveau du passeport est distinct du niveau de flipper.

| Tampons obtenus | Niveau | Rang |
| --- | --- | --- |
| 0 à 2 | 1 | Recrue |
| 3 à 5 | 2 | Pilote |
| 6 à 8 | 3 | Explorateur |
| 9 à 11 | 4 | Virtuose |
| 12 | 5 | Légende |

## Mise en ligne et vérification

La V20 utilise les sauvegardes de la [V19](../api/V19.md) en lecture seule. La mise en ligne du site statique suffit si cette API est déjà opérationnelle. Conserver les fichiers PHP, la configuration, les tables et les comptes existants. L’indicateur de version de l’API reste à 19.

1. En invité, ouvrir le passeport. Vérifier les records et le nom du profil actif.
2. Se connecter avec son compte existant et ouvrir le passeport depuis chaque menu. Vérifier le pseudo Gaming et le nom du profil de flipper.
3. Après synchronisation, se connecter dans une fenêtre privée sur le même site. Vérifier les compteurs et les tampons. Les choix graphiques sont locaux.
4. Essayer une machine officielle et une création personnelle, puis vérifier le retour à la salle et le profil invité après déconnexion.

## Intégrer un jeu

Déclarer le jeu dans le [service de comptes](../api/V19.md#ajouter-un-jeu) pour accéder à sa sauvegarde distante. Charger les styles et les scripts communs dans le même ordre que le [menu de Rift Arcade](../flipper/index.html) et prévoir un bouton `gpOpen`.

Dans [passport-games.js](../assets/passport-games.js), ajouter un lecteur synchrone avant la collecte. Le paramètre `get` renvoie une chaîne ou `null`. Exemple fictif pour un jeu dont les compteurs sont déjà conservés dans sa sauvegarde.

```js
register('course','Course',get=>{
 const stats=JSON.parse(get('course.stats')||'{}');
 const finished=count(stats.finished);
 return {
  profile:stats.nickname, profileId:stats.profileId,
  played:finished>0, finished, seconds:count(stats.seconds),
  summary:[['Victoires',count(stats.wins)]],
  stamps:[['cup','Premier podium','Gagner une course',count(stats.wins),1]]
 };
});
```

Utiliser le seul profil actif. Les entrées facultatives de `journal` contiennent `date` en millisecondes Unix, `kind`, `label`, `score` et éventuellement `duration` en secondes. Les liens de machines utilisent des chemins relatifs à la racine Gaming.

La collecte lit le stockage du jeu courant, y compris ses modifications en attente. Pour chaque autre jeu, elle lit la dernière version envoyée au serveur pour un compte connecté, ou le stockage local en invité. Un jeu inaccessible entraîne un bilan partiel. Les totaux ne cumulent jamais les points de jeux différents.

Lancer les tests depuis la racine avec `node --test tests/passport.test.cjs`. Ils simulent aussi un second jeu et une sauvegarde indisponible.
