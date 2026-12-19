<?php
// Copier sous le nom config.php, hors du dossier public et hors Git.
return [
    'dsn' => 'mysql:host=HOTE_OVH;dbname=BASE_DEDIEE;charset=utf8mb4',
    'user' => 'UTILISATEUR',
    'password' => '',
    'origins' => ['https://ugadavid.github.io'],
    'limitSecret' => '', // 32 octets aléatoires en hexadécimal
    'moderate' => true,
    'games' => ['flipper'],
    'founders' => [], // Tampon honorifique du passeport, aucun droit supplémentaire
    'admins' => [], // Identifiants Gaming vérifiés, jamais les pseudos
    'writable' => false,
    'hourly' => ['publish' => 6, 'remove' => 30, 'score' => 120],
];
