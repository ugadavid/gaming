"""Recette locale V22. Python avec Playwright et Chromium, sans réseau ni compte."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = "http://localhost/gaming/flipper/"
errors = []


def local(route):
    # Le navigateur de test ne peut ni charger ni publier des données en ligne.
    addr = route.request.url.split("?")[0]
    if addr == url:
        html = (root / "flipper/index.html").read_text(encoding="utf-8")
        end = "})();\n</script></body>"
        assert html.count(end) == 1
        html = html.replace(end, "window.lab = cmd => eval(cmd);\n" + end)
        route.fulfill(content_type="text/html; charset=utf-8", body=html)
    elif addr.startswith("http://localhost/gaming/assets/"):
        route.fulfill(path=root / "assets" / addr.split("/")[-1])
    elif addr.endswith(".json"):
        route.fulfill(json={"enabled": False})
    else:
        route.abort()


def run(cmd):
    return page.evaluate("cmd => window.lab(cmd)", cmd)


def open_table(name):
    page.goto(url)
    page.wait_for_function("!!window.lab")
    run(f"soundOn=false;openTable('{name}');mode='pause';noticeUntil=0")


def check_bonus(name):
    open_table(name)
    run("""
    mix.motion=true;
    balls[0].held=false;
    {
      const b=balls[0];
      if(table==='neon')Object.assign(b,{x:350,y:611,vx:0,vy:-800});
      else Object.assign(b,{x:table==='solar'?56:430,y:wingSpec().y,vx:wingSpec().side*600,vy:0});
      for(let n=0;n<600&&!mini;n++)physics(STEP);
    }
    """)
    assert run("mini?.entry===0 && mini.ball===balls[0]"), name
    assert run("mini.wing") == (name != "neon")
    assert run("(()=>{const t=clock; for(let n=0;n<100;n++)physics(STEP); draw(1);return clock===t && mini.entry>0 && mini.entry<1})()")
    run("""
    while(mini.entry<1)physics(STEP);
    input.left.add('test');physics(STEP);input.left.clear();
    """)
    assert run("mini.flips[0].a<mini.flips[0].rest")
    run("""
    for(const scene of Object.keys(LIGHT_SCENES)){lightPrefs.scene=scene;draw(1)}
    lightPrefs.scene='day';
    """)
    if name == "neon":
        run("Object.assign(mini.ball,{...MINI_CELLS[0],vx:0,vy:0});physics(STEP);physics(STEP)")
        assert run("mini.left>38&&mini.left<39")
    run("mini.lit[0]=true;mini.hits=2;score=12345;mode='play';pause()")
    page.click("#suspend")
    page.reload()
    page.click("#loadSlot")
    assert run("mode==='pause'&&mini.lit[0]&&mini.hits===2&&mini.ball===balls[0]&&score===12345")
    assert run("mini.wing") == (name != "neon")
    page.click("#start")
    page.wait_for_function("window.lab(\"mode==='play'\")")
    run("mode='pause';draw(2);mini.entry=1;mini.grace=0")
    if name == "neon":
        run("mini.left=0;physics(STEP)")
    else:
        run("Object.assign(mini.ball,{x:table==='solar'?540:60,y:355,vx:0,vy:0});physics(STEP)")
    assert run("!!mini.exiting")
    run("for(let i=0;i<150&&mini;i++)physics(STEP)")
    assert run("!mini&&lives===3&&saveUntil-clock>=10&&balls[0].y<140")
    if name != "neon":
        assert run("wingLog.lit[0]&&!wingReady()")
        run("clock+=6;multi=true")
        assert not run("wingReady()")
        run("multi=false;beginMini(balls[0],true)")
        assert run("mini.lit[0]")
    else:
        run("beginMini(balls[0])")
    run("""
    mini.entry=1;mix.motion=false;mini.lit.fill(true);mini.hits=3;
    if(mini.wing){
      const o=roomHeart(mini);
      Object.assign(mini.ball,{x:o.x,y:o.y+o.r+9,vx:0,vy:-220});
    }
    score=0;combo=1;physics(STEP);
    """)
    assert run("!mini && !wingLog.lit.some(Boolean) && score===(table==='neon'?10000:15000)")
    run("beginMini(balls[0],table!=='neon');mini.ball.y=825;physics(STEP)")
    assert run("!mini&&lives===3&&saveUntil-clock>=10")
    run("mode='play';beginMini(balls[0],table!=='neon')")
    assert "RETOUR" in page.inner_text("#launchBtn")
    page.click("#launchBtn")
    assert run("!mini&&lives===3&&saveUntil>clock")
    assert "LANCER" in page.inner_text("#launchBtn")
    print(name, "OK")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page()
    page.set_default_timeout(10000)
    page.on("pageerror", lambda error: errors.append(error))
    page.route("**/*", local)
    for board in ["neon", "solar", "abyss"]:
        check_bonus(board)
    for board in ["nexus", "park", "portal", "tower", "gravity"]:
        open_table(board)
        run("draw(2);lightPrefs.scene='uv';draw(3)")
        assert run("!mini&&!wingSpec()")
    assert not errors, errors
    browser.close()
    print("V22 OK")
