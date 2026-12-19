<?php
declare(strict_types=1);

function galleryPage(): int {
    $page=filter_var($_GET['page']??0,FILTER_VALIDATE_INT);
    check($page!==false&&$page>=0&&$page<=10000);
    return $page*6;
}
function gallery(): never {
    global $cfg;
    $offset=galleryPage();
    $me=viewer(true);
    $q=label($_GET['q']??'',60,true);
    $args=[$me['id']??''];
    $where="b.state='public'";
    if ($q!=='') {
        $where.=' AND (LOCATE(?,b.title)>0 OR LOCATE(?,b.author)>0)';
        array_push($args,$q,$q);
    }
    if (!empty($_GET['favorites'])) {
        if (!$me) fail(401,'Connexion requise.');
        $where.=' AND v.favorite=1';
    }
    $creator=null;
    if (isset($_GET['creator'])) {
        $author=id32($_GET['creator']);
        $creator=sql("SELECT u.id,u.handle,u.bio,COUNT(*) AS total FROM gaming_users u JOIN rift_authors a ON a.account=u.id
                JOIN rift_boards b ON b.id=a.board WHERE u.id=? AND b.state='public' GROUP BY u.id",[$author])->fetch();
        if (!$creator) fail(404,'Créateur indisponible.');
        $where.=' AND a.account=?';
        $args[]=$author;
    }
    $rows=sql("SELECT b.id,b.title,b.author,b.description,b.created,a.account AS creator,v.favorite,v.rating,
            (SELECT COUNT(rating) FROM rift_votes WHERE board=b.id) AS votes,
            (SELECT ROUND(AVG(rating),1) FROM rift_votes WHERE board=b.id) AS average
            FROM rift_boards b LEFT JOIN rift_authors a ON a.board=b.id
            LEFT JOIN rift_votes v ON v.board=b.id AND v.account=?
            WHERE $where ORDER BY b.seq DESC LIMIT 7 OFFSET $offset",$args)->fetchAll();
    respond(['items'=>array_slice($rows,0,6),'creator'=>$creator,'more'=>count($rows)>6,'moderated'=>(bool)$cfg['moderate'],'writable'=>(bool)$cfg['writable']]);
}
function communityAction(string $action,?array $in): void {
    global $db;
    if ($in===null && $action==='boards') gallery();
    if ($in===null && ($action==='mine'||$action==='review')) {
        $me=viewer();
        $offset=galleryPage();
        $args=[$me['id']];
        $where='a.account=?';
        if ($action==='review') {
            if (!$me['admin']) fail(403,'Réservé aux modérateurs.');
            $state=$_GET['state']??'pending';
            check(in_array($state,['pending','public','hidden'],true));
            $args=[$state];
            $where='b.state=?';
        }
        $items=sql("SELECT b.id,b.title,b.author,b.description,b.state FROM rift_boards b
                  LEFT JOIN rift_authors a ON a.board=b.id WHERE $where ORDER BY b.seq DESC LIMIT 7 OFFSET $offset",$args)->fetchAll();
        respond(['items'=>array_slice($items,0,6),'more'=>count($items)>6]);
    }
    if ($in===null && $action==='inspect') {
        if (!viewer()['admin']) fail(403,'Réservé aux modérateurs.');
        $row=sql('SELECT plan FROM rift_boards WHERE id=?',[id32($_GET['id']??null)])->fetch();
        if (!$row) fail(404,'Publication introuvable.');
        respond(['plan'=>json_decode($row['plan'],true,25,JSON_THROW_ON_ERROR)]);
    }
    if ($in===null) return;
    if ($action==='decide') {
        if (!viewer()['admin']) fail(403,'Réservé aux modérateurs.');
        $state=$in['state']??null;
        check(in_array($state,['public','hidden'],true));
        if (!sql('UPDATE rift_boards SET state=? WHERE id=? AND state=?',[$state,id32($in['id']??null),label($in['from']??null,10)])->rowCount())
            fail(409,'Publication déjà traitée. Actualise la liste.');
        respond(['ok'=>true]);
    }
    if ($action==='scoreVisibility') {
        if (!viewer()['admin']) fail(403,'Réservé aux modérateurs.');
        $key=id32($in['submission']??null);
        check(is_bool($in['hidden']??null));
        if ($in['hidden']) {
            sql('INSERT INTO rift_hidden_scores(submission) SELECT submission FROM rift_scores WHERE submission=?
                 ON DUPLICATE KEY UPDATE hidden_at=hidden_at',[$key]);
        } else sql('DELETE FROM rift_hidden_scores WHERE submission=?',[$key]);
        respond(['ok'=>true]);
    }
    if ($action==='vote') {
        $id=viewer()['id'];
        $board=id32($in['id']??null);
        $db->beginTransaction();
        boardRef($board,true);
        if (isset($in['favorite'])) {
            check(is_bool($in['favorite']));
            $v=(int)$in['favorite'];
            sql('INSERT INTO rift_votes(board,account,favorite) VALUES(?,?,?) ON DUPLICATE KEY UPDATE favorite=?',[$board,$id,$v,$v]);
        } else {
            $v=$in['rating']??null;
            check(is_int($v)&&$v>=0&&$v<=5);
            if (sql('SELECT 1 FROM rift_authors WHERE board=? AND account=?',[$board,$id])->fetchColumn()) fail(403,'Tu ne peux pas noter ton plateau.');
            sql('INSERT INTO rift_votes(board,account,rating) VALUES(?,?,?) ON DUPLICATE KEY UPDATE rating=?',[$board,$id,$v?:null,$v?:null]);
        }
        sql('DELETE FROM rift_votes WHERE board=? AND account=? AND favorite=0 AND rating IS NULL',[$board,$id]);
        $db->commit();
        respond(['ok'=>true]);
    }
    if ($action==='withdraw') {
        $id=viewer()['id'];
        $board=id32($in['id']??null);
        $db->beginTransaction();
        if (!sql('DELETE b FROM rift_boards b JOIN rift_authors a ON a.board=b.id WHERE a.account=? AND b.id=?',[$id,$board])->rowCount())
            fail(404,'Publication introuvable.');
        sql('DELETE FROM rift_scores WHERE board=?',[$board]);
        $db->commit();
        respond(['ok'=>true]);
    }
}
