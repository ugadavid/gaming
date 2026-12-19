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
    require $base.'/validate.php';
    $path=getenv('GAMING_CONFIG')?:$base.'/config.php';
    if (!is_file($path)) fail(503,'Service non configuré.');
    $cfg=require $path;
    $origin=$_SERVER['HTTP_ORIGIN']??'';
    $method=$_SERVER['REQUEST_METHOD'];
    if ($origin!=='') {
        if (!in_array($origin,$cfg['origins'],true)) fail(403,'Origine refusée.');
        header('Access-Control-Allow-Origin: '.$origin);
    }
    if ($method==='OPTIONS') {
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type');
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
    if ($method==='GET') {
        if ($action==='health') {
            foreach (['rift_boards','rift_scores','rift_limits'] as $name) sql("SELECT 1 FROM $name LIMIT 0");
            respond(['api'=>1,'writable'=>(bool)$cfg['writable'],'moderated'=>(bool)$cfg['moderate']]);
        }
        if ($action==='boards') {
            $page=filter_var($_GET['page']??0,FILTER_VALIDATE_INT);
            check($page!==false&&$page>=0&&$page<=10000);
            $q=label($_GET['q']??'',60,true);
            $args=$q===''?[]:[$q,$q];
            $where=$q===''?'':' AND (LOCATE(?,title)>0 OR LOCATE(?,author)>0)';
            $rows=sql("SELECT id,title,author,description,created FROM rift_boards WHERE state='public' $where ORDER BY seq DESC LIMIT 7 OFFSET ".($page*6),$args)->fetchAll();
            respond(['items'=>array_slice($rows,0,6),'more'=>count($rows)>6,'moderated'=>(bool)$cfg['moderate'],'writable'=>(bool)$cfg['writable']]);
        }
        if ($action==='board') {
            $row=sql("SELECT id,title,author,description,plan FROM rift_boards WHERE id=? AND state='public'",[id32($_GET['id']??null)])->fetch();
            if (!$row) fail(404,'Publication introuvable ou en attente de validation.');
            $row['plan']=json_decode($row['plan'],true,25,JSON_THROW_ON_ERROR);
            respond($row);
        }
        if ($action==='scores') {
            $board=boardRef($_GET['id']??null);
            $rows=sql('SELECT player,points,created FROM rift_scores WHERE board=? ORDER BY points DESC,seq ASC LIMIT 50',[$board])->fetchAll();
            respond(['items'=>$rows]);
        }
        fail(404,'Ressource inconnue.');
    }
    if ($origin==='') fail(403,'Origine requise.');
    if (!$cfg['writable']) fail(503,'Publications en pause.');
    if (!in_array($action,['publish','remove','score'],true)) fail(404,'Action inconnue.');
    if (strtolower(trim(explode(';',$_SERVER['CONTENT_TYPE']??'')[0]))!=='application/json') fail(415,'JSON requis.');
    $max=$action==='publish'?520000:1024;
    if ((int)($_SERVER['CONTENT_LENGTH']??0)>$max) fail(413,'Envoi trop volumineux.');
    throttle($action);
    $body=file_get_contents('php://input',false,null,0,$max+1);
    if (strlen($body)>$max) fail(413,'Envoi trop volumineux.');
    try {$in=json_decode($body,true,25,JSON_THROW_ON_ERROR);}
    catch (JsonException $e) {fail(400,'JSON illisible.');}
    check(is_array($in));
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
        respond(['rank'=>1+(int)sql('SELECT COUNT(*) FROM rift_scores WHERE board=? AND points>?',[$board,$points])->fetchColumn()]);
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
    $author=label($in['author']??null,24);
    $description=label($in['description']??'',180,true);
    $plan=cleanPlan($in['plan']??null,$models);
    $encoded=json_encode($plan,JSON_THROW_ON_ERROR|JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE);
    $state=$cfg['moderate']?'pending':'public';
    sql('INSERT INTO rift_boards(id,author,title,description,plan,state) VALUES(?,?,?,?,?,?) ON DUPLICATE KEY UPDATE seq=seq',[$id,$author,$plan['name'],$description,$encoded,$state]);
    $saved=sql('SELECT author,description,plan,state FROM rift_boards WHERE id=?',[$id])->fetch();
    if (!$saved||$saved['author']!==$author||$saved['description']!==$description||$saved['plan']!==$encoded) fail(409,'Cette publication existe déjà.');
    respond(['id'=>$id,'state'=>$saved['state']],201);
} catch(Throwable $e) {
    if (isset($db)&&$db->inTransaction()) $db->rollBack();
    error_log('Gaming API: '.get_class($e).' '.$e->getCode());
    fail(503,'Service momentanément indisponible.');
}
