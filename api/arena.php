<?php
declare(strict_types=1);
// Les identités et les dates proviennent exclusivement du serveur.
function arenaTrack(array $input): array {
    global $models;
    $board=$input['board']??null;
    check(is_string($board)&&isset($models[$board]),'Plateau officiel requis.');
    return [$board,choice($input['rule']??null,['classic','survival','chrono'])];
}

function arenaPeriod(string $period): string {
    return match ($period) {
        'all'=>'',
        'week'=>' AND created >= DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY)',
        'month'=>" AND created >= DATE_FORMAT(NOW(),'%Y-%m-01')",
        'previous'=>" AND created >= DATE_FORMAT(NOW() - INTERVAL 1 MONTH,'%Y-%m-01') AND created < DATE_FORMAT(NOW(),'%Y-%m-01')",
        default=>fail(422,'Période inconnue.')
    };
}

function arenaRanking(?array $viewer): never {
    [$board,$rule]=arenaTrack($_GET);
    $range=arenaPeriod(choice($_GET['period']??'all',['week','month','all','previous']));
    $id=$viewer['id']??'';
    $scope='';
    $params=[$board,$rule];
    if (($_GET['scope']??'')==='friends') {
        if (!$id) fail(401,'Connexion requise.');
        $scope=' AND (account=? OR account IN (SELECT IF(low_id=?,high_id,low_id) FROM gaming_links
                 WHERE accepted=1 AND (low_id=? OR high_id=?)))';
        array_push($params,$id,$id,$id,$id);
    }
    // Un meilleur score par compte. À égalité, la première publication passe devant.
    $rows=sql("WITH attempts AS (
            SELECT id,account,points,seq,ROW_NUMBER() OVER (PARTITION BY account ORDER BY points DESC,seq) AS n
            FROM arena_runs WHERE board=? AND rule_name=? AND hidden=0 $range $scope
        ), standings AS (
            SELECT id,account,points,ROW_NUMBER() OVER (ORDER BY points DESC,seq) AS place FROM attempts WHERE n=1
        )
        SELECT u.handle,s.id,s.points,s.place FROM standings s JOIN gaming_users u ON u.id=s.account
        WHERE place<=50 OR s.account=? ORDER BY place",[...$params,$id])->fetchAll();
    respond(['items'=>$rows,'month'=>gmdate('Y-m'),'previous'=>gmdate('Y-m',strtotime('first day of last month'))]);
}
function arenaAlert(string $account,string $actor,string $kind,?string $run=null): void {
    sql('INSERT INTO gaming_alerts(account,actor,kind,run_id) VALUES(?,?,?,?)',[$account,$actor,$kind,$run]);
}
function arenaFriends(string $id): array {
    return sql('SELECT u.handle,u.bio,l.accepted,l.sender=? AS sent
        FROM gaming_links l JOIN gaming_users u ON u.id=IF(low_id=?,high_id,low_id)
        WHERE low_id=? OR high_id=? ORDER BY accepted,u.handle',[$id,$id,$id,$id])->fetchAll();
}
function arenaInbox(string $id): never {
    $items=sql('SELECT a.seq,a.kind,a.seen,a.created,u.handle,r.board,r.rule_name AS rule,r.points
        FROM gaming_alerts a JOIN gaming_users u ON u.id=a.actor LEFT JOIN arena_runs r ON r.id=a.run_id
        WHERE a.account=? AND (r.hidden=0 OR r.id IS NULL) ORDER BY a.seq DESC LIMIT 50',[$id])->fetchAll();
    respond(['items'=>$items]);
}
function arenaMatches(string $id): never {
    $rows=sql("SELECT d.id,d.host_id=? AS hosting,u.handle,r.board,r.rule_name AS rule,IF(r.hidden,NULL,r.points) AS points,
            IF(b.hidden,NULL,b.points) AS reply,d.expires,d.created,
            CASE WHEN d.closed OR r.hidden OR b.hidden THEN 'closed' WHEN d.response IS NOT NULL THEN 'finished'
                 WHEN d.expires<=NOW() THEN 'expired' ELSE 'open' END AS state
        FROM arena_duels d JOIN gaming_users u ON u.id=IF(d.host_id=?,d.guest_id,d.host_id)
        JOIN arena_runs r ON r.id=d.challenge LEFT JOIN arena_runs b ON b.id=d.response
        WHERE d.host_id=? OR d.guest_id=? ORDER BY (state='open') DESC,d.created DESC LIMIT 100",
        [$id,$id,$id,$id])->fetchAll();
    respond(['items'=>$rows]);
}
function arenaLink(string $id,array $in): never {
    global $db;
    $name=label($in['handle']??null,24);
    check(preg_match('/^[A-Za-z0-9_-]{3,24}$/D',$name)===1,'Pseudo invalide.');
    $other=sql('SELECT id FROM gaming_users WHERE handle=?',[$name])->fetchColumn();
    if (!$other) fail(404,'Pseudo introuvable.');
    check($other!==$id,'Choisis un autre joueur.');
    $pair=strcmp($id,$other)<0?[$id,$other]:[$other,$id];
    $op=choice($in['op']??null,['invite','accept','remove','challenge']);
    $db->beginTransaction();
    sql('SELECT id FROM gaming_users WHERE id IN (?,?) ORDER BY id FOR UPDATE',$pair);
    $link=sql('SELECT sender,accepted FROM gaming_links WHERE low_id=? AND high_id=? FOR UPDATE',$pair)->fetch();
    if ($op==='invite') {
        if ($link) fail(409,'Vous êtes déjà amis ou une invitation est en attente.');
        sql('INSERT INTO gaming_links(low_id,high_id,sender) VALUES(?,?,?)',[...$pair,$id]);
        arenaAlert($other,$id,'invite');
    } elseif ($op==='accept') {
        if (!$link||$link['sender']!==$other||$link['accepted']) fail(409,'Invitation indisponible.');
        sql('UPDATE gaming_links SET accepted=1 WHERE low_id=? AND high_id=?',$pair);
        arenaAlert($other,$id,'friend');
    } elseif ($op==='remove') {
        sql('DELETE FROM gaming_links WHERE low_id=? AND high_id=?',$pair);
        sql('UPDATE arena_duels SET closed=1 WHERE response IS NULL AND ((host_id=? AND guest_id=?) OR (host_id=? AND guest_id=?))',[$id,$other,$other,$id]);
    } else {
        if (!$link||!$link['accepted']) fail(403,'Ce duel nécessite une amitié acceptée.');
        $run=id32($in['run']??null);
        $r=sql('SELECT board,rule_name FROM arena_runs WHERE id=? AND account=? AND hidden=0 FOR SHARE',[$run,$id])->fetch();
        if (!$r) fail(404,'Publie ton propre score dans l’Arena.');
        if (sql('SELECT d.id FROM arena_duels d JOIN arena_runs r ON r.id=d.challenge
             WHERE d.host_id=? AND d.guest_id=? AND d.closed=0 AND d.expires>NOW() AND d.response IS NULL
             AND r.hidden=0 AND r.board=? AND r.rule_name=?',[$id,$other,$r['board'],$r['rule_name']])->fetchColumn())
            fail(409,'Ton adversaire a déjà un défi en cours dans cette épreuve.');
        sql('INSERT INTO arena_duels(id,host_id,guest_id,challenge,expires) VALUES(?,?,?,?,NOW()+INTERVAL 7 DAY)',
            [bin2hex(random_bytes(16)),$id,$other,$run]);
        arenaAlert($other,$id,'duel',$run);
    }
    $db->commit();
    respond(['ok'=>true]);
}

function arenaPost(string $id,array $in): never {
    global $db;
    [$board,$rule]=arenaTrack($in);
    $points=$in['points']??null;
    check(is_int($points)&&$points>=0&&$points<=9007199254740991,'Score invalide.');
    $run=id32($in['id']??null);
    $match=isset($in['duel'])?id32($in['duel']):null;
    $db->beginTransaction();
    sql('SELECT id FROM gaming_users WHERE id=? FOR UPDATE',[$id]);
    $old=sql('SELECT account,board,rule_name,points FROM arena_runs WHERE id=?',[$run])->fetch();
    if ($old) {
        $prior=sql('SELECT id FROM arena_duels WHERE response=?',[$run])->fetchColumn()?:null;
        if ($old['account']!==$id||$old['board']!==$board||$old['rule_name']!==$rule||
            (int)$old['points']!==$points||$prior!==$match) fail(409,'Envoi déjà utilisé.');
        $db->commit();
        respond(['ok'=>true]);
    }
    if ($match) {
        $d=sql('SELECT d.host_id,r.board,r.rule_name FROM arena_duels d JOIN arena_runs r ON r.id=d.challenge
            WHERE d.id=? AND d.guest_id=? AND d.closed=0 AND d.expires>NOW() AND d.response IS NULL AND r.hidden=0 FOR UPDATE',
            [$match,$id])->fetch();
        if (!$d) fail(409,'Défi expiré, traité ou indisponible.');
        check($board===$d['board']&&$rule===$d['rule_name'],'Épreuve différente du défi.');
    }
    $best=sql('SELECT MAX(points) FROM arena_runs WHERE account=? AND board=? AND rule_name=? AND hidden=0',[$id,$board,$rule])->fetchColumn();
    $passed=[];
    if ($best===null||$points>(int)$best) {
        $leader=sql('SELECT account,points FROM arena_runs WHERE board=? AND rule_name=? AND hidden=0
            ORDER BY points DESC,seq LIMIT 1',[$board,$rule])->fetch();
        if ($leader&&$leader['account']!==$id&&$points>(int)$leader['points']) $passed[]=$leader['account'];
        $friends=sql('SELECT account FROM arena_runs WHERE board=? AND rule_name=? AND hidden=0
            AND account IN (SELECT IF(low_id=?,high_id,low_id) FROM gaming_links WHERE accepted=1 AND (low_id=? OR high_id=?))
            GROUP BY account HAVING MAX(points)<? AND MAX(points)>=?',[$board,$rule,$id,$id,$id,$points,$best??0])->fetchAll(PDO::FETCH_COLUMN);
        $passed=array_unique([...$passed,...$friends]);
    }
    sql('INSERT INTO arena_runs(id,account,board,rule_name,points) VALUES(?,?,?,?,?)',[$run,$id,$board,$rule,$points]);
    if ($match) {
        sql('UPDATE arena_duels SET response=? WHERE id=?',[$run,$match]);
        arenaAlert($d['host_id'],$id,'reply',$run);
    }
    foreach ($passed as $peer) arenaAlert($peer,$id,'passed',$run);
    $db->commit();
    respond(['ok'=>true]);
}
function arenaMedals(string $id): never {
    // Les podiums des mois révolus se recalculent après retrait ou modération.
    $rows=sql("WITH attempts AS (
            SELECT account,board,rule_name,points,seq,DATE_FORMAT(created,'%Y-%m') AS season,
            ROW_NUMBER() OVER (PARTITION BY DATE_FORMAT(created,'%Y-%m'),board,rule_name,account ORDER BY points DESC,seq) AS n
            FROM arena_runs WHERE hidden=0 AND created < DATE_FORMAT(NOW(),'%Y-%m-01')
        ), finals AS (
            SELECT account,season,board,rule_name,points,ROW_NUMBER() OVER (PARTITION BY season,board,rule_name ORDER BY points DESC,seq) AS place
            FROM attempts WHERE n=1
        ) SELECT season,board,rule_name AS rule,points,place FROM finals WHERE place<=3 AND account=?
          ORDER BY season DESC,place,board,rule_name LIMIT 100",[$id])->fetchAll();
    respond(['items'=>$rows]);
}
function arenaAction(string $action,?array $in): void {
    global $cfg;
    if (!str_starts_with($action,'arena')) return;
    if ($in===null&&$action==='arenaRank') arenaRanking(viewer(true));
    $me=viewer();
    $id=$me['id'];
    if ($in===null) {
        if ($action==='arenaSocial') respond(['items'=>arenaFriends($id)]);
        if ($action==='arenaDuels') arenaMatches($id);
        if ($action==='arenaMedals') arenaMedals($id);
        if ($action==='arenaInbox') arenaInbox($id);
        if ($action==='arenaCount') respond([
            'founder'=>in_array($id,$cfg['founders']??[],true),
            'count'=>(int)sql('SELECT COUNT(*) FROM gaming_alerts a LEFT JOIN arena_runs r ON r.id=a.run_id
            WHERE a.account=? AND a.seen=0 AND (a.run_id IS NULL OR r.hidden=0)',[$id])->fetchColumn()]);
        if ($action==='arenaReview') {
            if (!$me['admin']) fail(403,'Réservé aux modérateurs.');
            [$board,$rule]=arenaTrack($_GET);
            $offset=filter_var($_GET['offset']??'0',FILTER_VALIDATE_INT);
            check($offset!==false&&$offset>=0&&$offset<=1000000);
            respond(['items'=>sql("SELECT r.id,u.handle,r.points,r.created,r.hidden FROM arena_runs r
                JOIN gaming_users u ON u.id=r.account WHERE r.board=? AND r.rule_name=? AND r.hidden=?
                ORDER BY r.points DESC,seq LIMIT 50 OFFSET $offset",[$board,$rule,(int)!empty($_GET['hidden'])])->fetchAll()]);
        }
    } else {
        if ($action==='arenaPost') arenaPost($id,$in);
        if ($action==='arenaLink') arenaLink($id,$in);
        if ($action==='arenaRead') {
            check(is_int($in['through']??null)&&$in['through']>0);
            sql('UPDATE gaming_alerts SET seen=1 WHERE account=? AND seq<=?',[$id,$in['through']]);
            respond(['ok'=>true]);
        }
        if ($action==='arenaClose') {
            if (!sql('UPDATE arena_duels SET closed=1 WHERE id=? AND (host_id=? OR guest_id=?) AND closed=0 AND response IS NULL AND expires>NOW()',
                [id32($in['id']??null),$id,$id])->rowCount()) fail(409,'Défi indisponible.');
            respond(['ok'=>true]);
        }
        if ($action==='arenaVisibility') {
            if (!$me['admin']) fail(403,'Réservé aux modérateurs.');
            check(is_bool($in['hidden']??null));
            sql('UPDATE arena_runs SET hidden=? WHERE id=?',[(int)$in['hidden'],id32($in['id']??null)]);
            respond(['ok'=>true]);
        }
    }
    fail(404,'Action inconnue.');
}
