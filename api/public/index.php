<?php
declare(strict_types=1);
// Only this directory is served over HTTPS.
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");
header('Cache-Control: no-store');
header('Vary: Origin');

function respond(array $value, int $code=200): never {
    http_response_code($code);
    echo json_encode($value,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
    exit;
}
function fail(int $code,string $message): never {
    respond(['error'=>$message],$code);
}
function sql(string $query,array $params=[]): PDOStatement {
    global $db;
    $s=$db->prepare($query);
    $s->execute($params);
    return $s;
}
function id32(mixed $id): string {
    check(is_string($id)&&preg_match('/^[0-9a-f]{32}$/D',$id)===1,'Identifiant invalide.');
    return $id;
}
function boardRef(mixed $key,bool $writing=false): string {
    global $models;
    if (is_string($key)&&isset($models[$key])) return $key;
    $id=id32($key);
    if (!sql("SELECT id FROM rift_boards WHERE id=? AND state='public'".($writing?' FOR SHARE':''),[$id])->fetchColumn())
        fail(404,'Plateau indisponible.');
    return $id;
}
function throttle(string $action): void {
    global $cfg;
    $hour=intdiv(time(),3600);
    $bucket=hash_hmac('sha256',$action.'|'.$hour.'|'.($_SERVER['REMOTE_ADDR']??''),$cfg['limitSecret']);
    sql('INSERT INTO rift_limits(bucket,hits,expires) VALUES(?,1,?) ON DUPLICATE KEY UPDATE hits=hits+1',[$bucket,($hour+1)*3600]);
    sql('DELETE FROM rift_limits WHERE expires<=? LIMIT 50',[time()]);
    if ((int)sql('SELECT hits FROM rift_limits WHERE bucket=?',[$bucket])->fetchColumn()>($cfg['hourly'][$action]??0)) {
        header('Retry-After: '.(($hour+1)*3600-time()));
        fail(429,'Limite horaire atteinte. Réessaie plus tard.');
    }
}
try {
    $base=dirname(__DIR__);
    // Chez OVH, www-gaming et rift-gaming-private sont deux dossiers frères.
    // En local, api/public utilise directement son parent api.
    if (basename(__DIR__)==='www-gaming') $base.='/rift-gaming-private';
    require $base.'/validate.php';
    $path=getenv('GAMING_CONFIG')?:$base.'/config.php';
    if (!is_file($path)) fail(503,'Service non configuré.');
    $cfg=require $path;
    require $base.'/accounts.php';
    require $base.'/community.php';
    require $base.'/arena.php';
    $cfg['hourly']+=['register'=>6,'login'=>30,'logout'=>100,'save'=>360,'profile'=>20,'vote'=>180,
                      'decide'=>240,'scoreVisibility'=>120,'withdraw'=>30,'deleteAccount'=>6,
                      'arenaPost'=>120,'arenaLink'=>60,'arenaClose'=>90,'arenaRead'=>180,'arenaVisibility'=>240];
    $origin=$_SERVER['HTTP_ORIGIN']??'';
    $method=$_SERVER['REQUEST_METHOD'];
    if ($origin!=='') {
        if (!in_array($origin,$cfg['origins'],true)) fail(403,'Origine refusée.');
        header('Access-Control-Allow-Origin: '.$origin);
    }
    if ($method==='OPTIONS') {
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, X-Gaming-Session');
        header('Access-Control-Max-Age: 600');
        http_response_code(204);exit;
    }
    if (!in_array($method,['GET','POST'],true)) fail(405,'Méthode refusée.');
    if (!function_exists('mb_strlen') || !function_exists('imagecreatefromstring') || !function_exists('imagecreatefromwebp')) fail(503,'Extensions PHP manquantes.');
    if (strlen($cfg['limitSecret']??'')<32) fail(503,'Service non configuré.');
    $models=json_decode(file_get_contents($base.'/models.json'),true,20,JSON_THROW_ON_ERROR);
    $db=new PDO($cfg['dsn'],$cfg['user'],$cfg['password'],[
        PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_EMULATE_PREPARES=>false,
        PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,PDO::MYSQL_ATTR_MULTI_STATEMENTS=>false
    ]);
    $db->exec("SET time_zone='+00:00'");
    $action=$_GET['action']??'health';
    if (!is_string($action)) fail(400,'Action invalide.');
    if ($method==='GET') {
        accountAction($action,null);
        communityAction($action,null);
        arenaAction($action,null);
        if ($action==='health') {
            foreach (['rift_boards','rift_scores','rift_limits','gaming_users','gaming_sessions','gaming_saves','rift_authors','rift_votes','rift_hidden_scores',
                      'gaming_links','arena_runs','arena_duels','gaming_alerts'] as $name) sql("SELECT 1 FROM $name LIMIT 0");
            respond(['api'=>1,'gaming'=>21,'writable'=>(bool)$cfg['writable'],'moderated'=>(bool)$cfg['moderate']]);
        }
        if ($action==='board') {
            $row=sql("SELECT id,title,author,description,plan FROM rift_boards WHERE id=? AND state='public'",[id32($_GET['id']??null)])->fetch();
            if (!$row) fail(404,'Publication introuvable ou en attente de validation.');
            $row['plan']=json_decode($row['plan'],true,25,JSON_THROW_ON_ERROR);
            respond($row);
        }
        if ($action==='scores') {
            $board=boardRef($_GET['id']??null);
            $admin=viewer(true)['admin']??false;
            $hidden=!empty($_GET['hidden']);
            if ($hidden&&!$admin) fail(403,'Réservé aux modérateurs.');
            $extra=$admin?',s.submission':'';
            $test=$hidden?'IS NOT NULL':'IS NULL';
            $rows=sql("SELECT s.player,s.points,s.created $extra FROM rift_scores s
                       LEFT JOIN rift_hidden_scores h ON h.submission=s.submission WHERE s.board=? AND h.submission $test
                       ORDER BY s.points DESC,s.seq ASC LIMIT 50",[$board])->fetchAll();
            respond(['items'=>$rows]);
        }
        fail(404,'Ressource inconnue.');
    }
    if ($origin==='') fail(403,'Origine requise.');
    if (!$cfg['writable'] && !in_array($action,['logout','login'],true)) fail(503,'Publications en pause.');
    if (!in_array($action,['publish','remove','score','login','register','profile','logout','save','deleteAccount','withdraw','vote','decide','scoreVisibility',
                           'arenaPost','arenaLink','arenaClose','arenaRead','arenaVisibility'],true)) fail(404,'Action inconnue.');
    if (strtolower(trim(explode(';',$_SERVER['CONTENT_TYPE']??'')[0]))!=='application/json') fail(415,'JSON requis.');
    $max=match($action){'publish'=>520000,'save'=>8200000,default=>1024};
    if ((int)($_SERVER['CONTENT_LENGTH']??0)>$max) fail(413,'Envoi trop volumineux.');
    throttle($action);
    $body=file_get_contents('php://input',false,null,0,$max+1);
    if (strlen($body)>$max) fail(413,'Envoi trop volumineux.');
    try {$in=json_decode($body,true,25,JSON_THROW_ON_ERROR);}
    catch (JsonException $e) {fail(400,'JSON illisible.');}
    check(is_array($in));
    accountAction($action,$in);
    communityAction($action,$in);
    arenaAction($action,$in);
    if ($action==='score') {
        $request=id32($in['submission']??null);
        $player=label($in['player']??null,24);
        $points=$in['points']??null;
        check(is_int($points)&&$points>=0&&$points<=9007199254740991,'Score invalide.');
        $db->beginTransaction();
        $board=boardRef($in['board']??null,true);
        sql('INSERT INTO rift_scores(submission,board,player,points) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE seq=seq',[$request,$board,$player,$points]);
        $old=sql('SELECT player,points,board FROM rift_scores WHERE submission=?',[$request])->fetch();
        if ($old['board']!==$board||$old['player']!==$player||(int)$old['points']!==$points) fail(409,'Envoi déjà utilisé.');
        $db->commit();
        respond(['rank'=>1+(int)sql('SELECT COUNT(*) FROM rift_scores s LEFT JOIN rift_hidden_scores h ON h.submission=s.submission WHERE board=? AND points>? AND h.submission IS NULL',[$board,$points])->fetchColumn()]);
    }
    // A random 256-bit capability stays in the publisher's browser. Only its derived ID is public.
    $secret=$in['secret']??null;
    check(is_string($secret)&&preg_match('/^[0-9a-f]{64}$/D',$secret)===1);
    $id=substr(hash('sha256','board-v1:'.$secret),0,32);
    if ($action==='remove') {
        $db->beginTransaction();
        if (!sql('DELETE FROM rift_boards WHERE id=?',[$id])->rowCount()) fail(404,'Publication introuvable.');
        sql('DELETE FROM rift_scores WHERE board=?',[$id]);
        $db->commit();
        respond(['removed'=>true]);
    }
    $me=viewer(true);
    $author=$me['handle']??label($in['author']??null,24);
    $description=label($in['description']??'',180,true);
    $plan=cleanPlan($in['plan']??null,$models);
    $encoded=json_encode($plan,JSON_THROW_ON_ERROR|JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE);
    $state=$cfg['moderate']?'pending':'public';
    $db->beginTransaction();
    $insert=sql('INSERT INTO rift_boards(id,author,title,description,plan,state) VALUES(?,?,?,?,?,?) ON DUPLICATE KEY UPDATE seq=seq',[$id,$author,$plan['name'],$description,$encoded,$state]);
    $saved=sql('SELECT author,description,plan,state FROM rift_boards WHERE id=?',[$id])->fetch();
    if (!$saved||$saved['author']!==$author||$saved['description']!==$description||$saved['plan']!==$encoded) fail(409,'Cette publication existe déjà.');
    if ($me) {
        if ($insert->rowCount()) sql('INSERT INTO rift_authors(board,account) VALUES(?,?)',[$id,$me['id']]);
        elseif (sql('SELECT account FROM rift_authors WHERE board=?',[$id])->fetchColumn()!==$me['id']) fail(409,'Publication déjà enregistrée.');
    }
    $db->commit();
    respond(['id'=>$id,'state'=>$saved['state']],201);
} catch(Throwable $e) {
    if (isset($db)&&$db->inTransaction()) $db->rollBack();
    error_log('Gaming API: '.get_class($e).' '.$e->getCode());
    fail(503,'Service momentanément indisponible.');
}
