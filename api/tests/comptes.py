"""Base de test locale vide, writable=true, moderate=false. Jamais en production."""
from recette import call
import json
from secrets import token_hex

def main():
    health = call("health")
    assert health["gaming"] == 19 and health["writable"] and not health["moderated"]
    call("register", {"handle":"abcd", "password":"court"}, 422)
    a, b = [dict(handle="Test"+token_hex(5), password=token_hex(15)) for _ in range(2)]
    session = call("register", dict(a, admin=True), 201)
    token = session["token"]
    assert session["user"]["admin"] is False
    call("register", dict(a, handle=a["handle"].upper()), 409)
    other = call("register", b, 201)["token"]
    try:
        call("login", dict(a, password=token_hex(16)), 401)
        twin = call("login", a)["token"]
        assert call("me", token=twin)["user"] == session["user"]
        call("me", expected=401)
        call("load", game="flipper", token=token_hex(32), expected=401)
        call("load", game="../invalide", token=token, expected=422)
        call("review", token=token, expected=403)
        call("decide", {"id":token_hex(16),"state":"public"}, token=token, expected=403)
        payload = json.dumps({"partie":"privée","score":45000000})
        save = dict(game="flipper",revision=0,payload=payload)
        assert call("save", save, token=token)["revision"] == 1
        assert call("load", game="flipper", token=other)["payload"] is None
        assert call("load", game="flipper", token=twin)["payload"] == payload
        call("save", save, token=twin, expected=409)
        assert call("save", dict(save, revision=1), token=twin)["revision"] == 2
        call("save", dict(save, revision=1), token=token, expected=409)
        call("save", dict(save, revision=2, payload="bad"), token=token, expected=422)
        call("logout", {}, token=twin)
        call("me", token=twin, expected=401)
        call("profile", dict(bio="Mon atelier"), token=token)
        plan = {"schema":1,"name":"Éclipse","lighting":"day","skin":"original",
                "art":{"layers":[None]*4},"objects":[{"type":"bumper","pts":[[120,300]],"r":28}]}
        publish = {"secret":token_hex(32),"plan":plan,"author":"Faux nom"}
        board = call("publish", publish, 201, token=token)["id"]
        assert call("publish", publish, 201, token=token)["id"] == board
        creator = session["user"]["id"]
        catalog = call("boards", creator=creator)
        assert catalog["creator"]["bio"] == "Mon atelier"
        assert catalog["items"][0]["author"] == a["handle"]
        assert "payload" not in catalog["creator"] and "admin" not in catalog["creator"]
        call("vote", dict(id=board, rating=5), token=token, expected=403)
        call("vote", dict(id=board, rating=6), token=other, expected=422)
        call("vote", dict(id=board, rating=3), token=other)
        call("vote", dict(id=board, favorite=True), token=other)
        call("vote", dict(id=board, rating=4), token=other)
        row = call("boards", favorites=1, token=other)["items"][0]
        assert row["votes"] == 1 and row["rating"] == 4 and row["favorite"]
        assert not call("boards", favorites=1, token=token)["items"]
        call("withdraw", dict(id=board), token=other, expected=404)
        call("withdraw", dict(id=board), token=token)
        call("board", id=board, expected=404)
        board = call("publish", dict(publish,secret=token_hex(32)), 201, token=token)["id"]
        call("deleteAccount", {"password":token_hex(16)}, token=token, expected=403)
    finally:
        call("deleteAccount", {"password":a["password"]}, token=token)
        call("deleteAccount", {"password":b["password"]}, token=other)
    call("board", id=board, expected=404)
    call("me", token=token, expected=401)
    print("OK · comptes, séparation, sessions, révisions, votes, droits et suppression")

if __name__ == "__main__":
    main()
