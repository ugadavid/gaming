<?php
declare(strict_types=1);
// Gestion commune de Gaming. Aucun identifiant de compte fourni par le client
// ne détermine les droits d'accès aux sauvegardes.
function sessionDigest(): string {
    $token=$_SERVER['HTTP_X_GAMING_SESSION']??'';
    if (!preg_match('/^[0-9a-f]{64}$/D',$token)) fail(401,'Reconnecte-toi à Gaming.');
    return hash('sha256',$token);
}
function viewer(bool $optional=false): ?array {
    global $cfg;
    if ($optional && empty($_SERVER['HTTP_X_GAMING_SESSION'])) return null;
    $user=sql('SELECT id,handle,bio FROM gaming_sessions s JOIN gaming_users u ON u.id=s.account
               WHERE digest=? AND expires>CURRENT_TIMESTAMP',[sessionDigest()])->fetch();
    if (!$user) fail(401,'Session expirée. Reconnecte-toi à Gaming.');
    $user['admin']=in_array($user['id'],$cfg['admins']??[],true);
    return $user;
}
function gameName(mixed $value): string {
    global $cfg;
    check(is_string($value)&&preg_match('/^[a-z0-9_-]{1,40}$/D',$value)&&in_array($value,$cfg['games']??['flipper'],true),'Jeu inconnu.');
    return $value;
}
function authenticate(array $in,bool $create): never {
    global $db;
    $name=label($in['handle']??null,24);
    check(preg_match('/^[A-Za-z0-9_-]{3,24}$/D',$name)===1,'Pseudo de 3 à 24 caractères, lettres sans accent, chiffres, _ ou -.');
    $password=$in['password']??null;
    check(is_string($password)&&mb_strlen($password)>=12&&strlen($password)<=72&&!str_contains($password,"\0"),'Mot de passe de 12 caractères minimum, 72 octets maximum.');
    if ($create) {
        $id=bin2hex(random_bytes(16));
        $hash=password_hash($password,PASSWORD_DEFAULT);
        $db->beginTransaction();
        try {sql('INSERT INTO gaming_users(id,handle,password_hash) VALUES(?,?,?)',[$id,$name,$hash]);}
        catch (PDOException $e) {
            if (($e->errorInfo[1]??0)===1062) fail(409,'Ce pseudo est déjà pris.');
            throw $e;
        }
    } else {
        $row=sql('SELECT id,password_hash FROM gaming_users WHERE handle=?',[$name])->fetch();
        // Même travail de vérification quand le pseudo est inconnu.
        $fallback='$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.';
        if (!password_verify($password,$row['password_hash']??$fallback)||!$row) fail(401,'Pseudo ou mot de passe incorrect.');
        $id=$row['id'];
        $db->beginTransaction();
    }
    sql('DELETE FROM gaming_sessions WHERE expires<=CURRENT_TIMESTAMP LIMIT 100');
    $token=bin2hex(random_bytes(32));
    sql('INSERT INTO gaming_sessions(digest,account,expires) VALUES(?,?,DATE_ADD(NOW(),INTERVAL 1 DAY))',[hash('sha256',$token),$id]);
    $db->commit();
    $_SERVER['HTTP_X_GAMING_SESSION']=$token;
    respond(['user'=>viewer(),'token'=>$token],$create?201:200);
}
function saveGame(string $id,array $in): never {
    $game=gameName($in['game']??null);
    $rev=$in['revision']??null;
    check(is_int($rev)&&$rev>=0&&$rev<4294967295);
    $payload=$in['payload']??null;
    check(is_string($payload)&&str_starts_with($payload,'{')&&is_array(json_decode($payload,true,40)),'Sauvegarde illisible.');
    if (strlen($payload)>4000000) fail(413,'Sauvegarde supérieure à 4 Mo.');
    if (!$rev) {
        try {sql('INSERT INTO gaming_saves(account,game,revision,payload) VALUES(?,?,1,?)',[$id,$game,$payload]);}
        catch (PDOException $e) {
            if (($e->errorInfo[1]??0)!==1062) throw $e;
            fail(409,'Une sauvegarde existe déjà.');
        }
    } else {
        $update=sql('UPDATE gaming_saves SET payload=?,revision=revision+1 WHERE account=? AND game=? AND revision=?',[$payload,$id,$game,$rev]);
        if (!$update->rowCount()) fail(409,'Une autre session a progressé.');
    }
    respond(['revision'=>$rev+1]);
}
function accountAction(string $action,?array $in): void {
    global $db;
    if ($in===null) {
        if ($action==='me') respond(['user'=>viewer()]);
        if ($action==='load') {
            $id=viewer()['id'];
            $row=sql('SELECT revision,payload,updated FROM gaming_saves WHERE account=? AND game=?',[$id,gameName($_GET['game']??null)])->fetch();
            respond($row?:['revision'=>0,'payload'=>null]);
        }
        return;
    }
    if ($action==='login'||$action==='register') authenticate($in,$action==='register');
    if ($action==='logout') {
        sql('DELETE FROM gaming_sessions WHERE digest=?',[sessionDigest()]);
        respond(['ok'=>true]);
    }
    if ($action==='save') saveGame(viewer()['id'],$in);
    if ($action==='profile') {
        $me=viewer();
        sql('UPDATE gaming_users SET bio=? WHERE id=?',[label($in['bio']??'',160,true),$me['id']]);
        respond(['user'=>viewer()]);
    }
    if ($action==='deleteAccount') {
        $me=viewer();
        $password=$in['password']??null;
        $db->beginTransaction();
        $hash=sql('SELECT password_hash FROM gaming_users WHERE id=? FOR UPDATE',[$me['id']])->fetchColumn();
        if (!is_string($password)||strlen($password)>72||!password_verify($password,$hash)) fail(403,'Mot de passe incorrect.');
        sql('DELETE s FROM rift_scores s JOIN rift_authors a ON a.board=s.board WHERE a.account=?',[$me['id']]);
        sql('DELETE b FROM rift_boards b JOIN rift_authors a ON a.board=b.id WHERE a.account=?',[$me['id']]);
        sql('DELETE FROM gaming_users WHERE id=?',[$me['id']]);
        $db->commit();
        respond(['ok'=>true]);
    }
}
