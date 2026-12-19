<?php
declare(strict_types=1);

function check(bool $ok, string $reason = 'Données invalides.'): void {
    if (!$ok) fail(422, $reason);
}
function label(mixed $value, int $max, bool $optional=false): string {
    check(is_string($value) && mb_strlen($value) <= $max &&
        !preg_match('/[\p{Cc}\x{202a}-\x{202e}\x{2066}-\x{2069}]/u',$value), 'Texte invalide ou trop long.');
    $value=trim($value);
    check($optional || $value!=='', 'Le nom et le pseudo sont obligatoires.');
    return $value;
}
function number(mixed $n, int $lo, int $hi): int|float {
    check((is_int($n)||is_float($n)) && $n >= $lo && $n <= $hi, 'Nombre hors limites.');
    return $n;
}
function choice(mixed $s, array $list): string {
    check(is_string($s) && in_array($s,$list,true), 'Option inconnue.');
    return $s;
}
function artLayer(mixed $item, int $i): ?array {
    if ($item===null) return null;
    check(is_array($item));
    $src=$item['src']??null;
    check(is_string($src) && strlen($src)<=($i?62000:172000), 'Image trop volumineuse.');
    if (!preg_match('/^scene:[012]$/D',$src)) {
        check((bool)preg_match('~^data:image/(webp|png|jpeg);base64,~',$src,$m),'Image intégrée requise.');
        $data=base64_decode(substr($src,strlen($m[0])),true);
        $size=$data!==false ? @getimagesizefromstring($data) : false;
        check($size && $size['mime']==='image/'.$m[1] && max($size[0],$size[1])<=1500 &&
            @imagecreatefromstring($data)!==false,'Image illisible ou trop grande.');
    }
    $out=['src'=>$src];
    foreach (['x'=>[-100,100],'y'=>[-100,100],'zoom'=>[$i?5:25,$i?150:350],
        'angle'=>[-180,180],'opacity'=>[0,100]] as $key=>$bounds)
        $out[$key]=number($item[$key]??null,...$bounds);
    $out['fit']=choice($item['fit']??null,['cover','contain']);
    $out['effect']=choice($item['effect']??null,['plain','pop','mono','vintage']);
    $out['mirror']=($item['mirror']??false)===true;
    return $out;
}
// Rebuild only the public fields. Local identities, plan IDs and scores are never needed.
function cleanPlan(mixed $raw, array $models): array {
    check(is_array($raw)&&($raw['schema']??null)===1,'Format de plateau incompatible.');
    $model=choice($raw['model']??'',['',...array_keys($models)]);
    $out=['schema'=>1,'name'=>label($raw['name']??null,42),
        'skin'=>choice($raw['skin']??null,['original','steam','rock','hard','fantasy','gothic','western','pirate']),
        'lighting'=>choice($raw['lighting']??null,['day','night','uv','candle','storm','blackout']),
        'drop'=>$model!=='tower' && ($raw['drop']??false)===true];
    if ($model!=='') $out['model']=$model;
    $layers=$raw['art']['layers']??null;
    check(is_array($layers)&&array_is_list($layers)&&count($layers)===4);
    $out['art']=['title'=>($raw['art']['title']??true)!==false,'layers'=>array_map('artLayer',$layers,[0,1,2,3])];
    $objects=$raw['objects']??null;
    check(is_array($objects)&&array_is_list($objects)&&count($objects)<=64,'64 éléments maximum.');
    $counts=[]; $seen=[]; $out['objects']=[];
    $types=['bumper','target','post','rail','sling','left','right','portal'];
    if ($model!=='tower') $types=[...$types,'ramp','mini','kickout','spinner','captive','lock'];
    foreach ($objects as $o) {
        check(is_array($o));
        $type=choice($o['type']??null,$types);
        $counts[$type]=($counts[$type]??0)+1;
        check($counts[$type]<=(['target'=>12,'lock'=>1,'kickout'=>1,'spinner'=>1,'captive'=>1,'mini'=>1][$type]??64));
        $arity=['rail'=>2,'sling'=>2,'ramp'=>3,'mini'=>3,'portal'=>2][$type]??1;
        [$xmin,$xmax,$ymin,$ymax]=[86,472,145,620];
        $part=['type'=>$type]; $origin=$o['origin']??null;
        if ($origin!==null) {
            check(is_string($origin)&&isset($models[$model][$origin])&&!isset($seen[$origin]),'Origine invalide.');
            [$kind,$arity,$xmin,$xmax,$ymin,$ymax]=$models[$model][$origin];
            check($type===$kind); $seen[$origin]=true; $part['origin']=$origin;
        }
        $pts=$o['pts']??null;
        check(is_array($pts)&&array_is_list($pts)&&count($pts)===$arity,'Tracé incomplet.');
        foreach ($pts as $j=>$pt) {
            check(is_array($pt)&&array_is_list($pt)&&count($pt)===2&&is_int($pt[0])&&is_int($pt[1]));
            number($pt[0],$xmin,$xmax); number($pt[1],$ymin,$ymax);
            if ($j) check(hypot($pt[0]-$pts[$j-1][0],$pt[1]-$pts[$j-1][1])>=($origin===null?35:12),'Points trop proches.');
        }
        if ($type==='ramp'||$type==='mini') check($pts[0][1]-$pts[1][1]>=30,'Départ de rampe invalide.');
        $part['pts']=$pts;
        $part['r']=number($o['r']??0,...match($type){'bumper'=>[20,40],'post'=>[5,12],default=>[0,0]});
        $part['a']=number($o['a']??0,-180,180);
        $part['len']=number($o['len']??70,45,90);
        $out['objects'][]=$part;
    }
    foreach ($models[$model]??[] as $tag=>$spec)
        if ($spec[0]==='portal') check(isset($seen[$tag]),'Portail du circuit manquant.');
    return $out;
}
