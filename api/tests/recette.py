"""Recette en boucle locale uniquement. Base de recette avec modération désactivée."""
import json
import secrets
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from urllib.parse import urlencode

BASE = "http://127.0.0.1:8761/index.php"
ORIGIN = "http://127.0.0.1:8760"

def call(action, body=None, expected=200, origin=ORIGIN, method=None, token=None, **args):
    url = BASE + "?" + urlencode(dict(action=action, **args))
    headers = {"Origin": origin}
    if token:
        headers["X-Gaming-Session"] = token
    if body is not None:
        headers["Content-Type"] = "application/json"
    data = None if body is None else json.dumps(body).encode()
    try:
        response = urlopen(Request(url, data=data, headers=headers, method=method), timeout=12)
    except HTTPError as exc:
        response = exc
    with response:
        payload = response.read()
        assert response.code == expected, (action, response.code, payload[:200])
        if origin == ORIGIN:
            assert response.headers["Access-Control-Allow-Origin"] == ORIGIN
        return json.loads(payload) if payload else None

def main():
    health = call("health")
    assert health["writable"] and not health["moderated"], "Utiliser une base isolée de test."
    call("boards", expected=204, method="OPTIONS")
    call("boards", expected=403, origin="https://example.invalid")
    secret = secrets.token_hex(32)
    obj = {"type":"bumper","pts":[[120,300]],"r":28}
    plan = {"schema":1,"id":"local","name":"Flipper de test","lighting":"day","skin":"original",
            "art":{"layers":[None]*4},"objects":[obj],"profileId":"local"}
    share = {"plan":plan,"author":"Recette","secret":secret}
    uid = call("publish", share, 201)["id"]
    try:
        assert call("publish",share,201)["id"] == uid
        board = call("board",id=uid)
        assert not {"profileId","id"}.intersection(board["plan"]) and "secret" not in board
        assert uid in [x["id"] for x in call("boards",q="Recette")["items"]]
        for patch in ({"objects":[obj]*65},{"objects":[dict(obj,pts=[[980,200]])]},
                      {"art":{"layers":[{"src":"https://example.invalid/test.png"},None,None,None]}},
                      {"model":"portal"},{"objects":[dict(obj,type="inconnu")]}):
            call("publish",dict(share,plan=dict(plan,**patch)),422)
        score = dict(board=uid,player="P1",points=47550,submission=secrets.token_hex(16))
        assert call("score",score)["rank"] == 1
        assert call("score",score)["rank"] == 1
        call("score",dict(score,points=1),409)
        call("score",dict(score,points=-1),422)
        call("score",dict(score,board="inconnu"),422)
        assert call("score",dict(score,player="P2",points=3000,submission=secrets.token_hex(16)))["rank"] == 2
        assert len(call("scores",id=uid)["items"]) == 2
        call("remove",dict(secret=secrets.token_hex(32)),404)
    finally:
        call("remove",dict(secret=secret))
    call("board",expected=404,id=uid)
    call("scores",expected=404,id=uid)
    print("OK · publication, filtres, contrôles, doublons, classement et retrait")

if __name__ == "__main__":
    main()
