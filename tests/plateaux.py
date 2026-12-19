"""Recette locale V24.0. Python avec Playwright et Chromium, sans réseau ni compte."""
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
    assert run("!mini&&lives===3&&saveUntil>=clock+10&&balls[0].y<140")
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
    assert run("!mini&&lives===3&&saveUntil>=clock+10")
    run("mode='play';beginMini(balls[0],table!=='neon')")
    assert "RETOUR" in page.inner_text("#launchBtn")
    page.click("#launchBtn")
    assert run("!mini&&lives===3&&saveUntil>clock")
    assert "LANCER" in page.inner_text("#launchBtn")
    print(name, "OK")


def check_lights(name):
    open_table(name)
    # Render only the inlays so a particle or the moving ball cannot mask a
    # failed assertion. Only use the test document, never a published build.
    run("""
    mix.motion=true;
    window.inserts=()=>{
      ctx.clearRect(0,0,W,H);
      deckLights(table==='tower'?towerFloor(1):null);
      return canvas.toDataURL();
    };
    window.probe=()=>{
      const p=lightProgram();
      return Array.from({length:51},(_,i)=>[p.intensity(i/50,0),p.intensity(i/50,1)]).flat();
    };
    """)
    assert run("""(()=>{
      clock=2;const idle=inserts();clock+=3;
      if(inserts()!==idle||probe().some(Boolean))return false;
      mode='play';press('launch','test');release('launch','test');mode='pause';
      clock+=.17;const a=inserts();clock+=.21;
      if(a===idle||a===inserts())return false;
      clock+=2;return inserts()===idle;
    })()"""), name
    # All three campaign missions, including their machine-specific objectives.
    assert run("""(()=>{
      const chapter=CAMPAIGN.find(c=>c.table===table);
      const patterns=chapter.missions.map(m=>{
        campaignRun={m,counts:{}};lightCues.length=0;
        addScore(300,120,360,C.gold,true,'bump');clock+=.19;
        const result=probe();draw(2);combo=1;streak=0;return JSON.stringify(result);
      });
      campaignRun=null;
      return new Set(patterns).size===3;
    })()"""), name
    assert run("""(()=>{
      lightCues.length=0;clock+=4;
      for(let i=0;i<3;i++)addScore(300,100,380,C.gold,true,'bump');
      clock+=.55;
      if(combo!==2||!probe().some(Boolean))return false;
      clock+=2;if(probe().some(Boolean))return false;
      mode='play';for(let i=0;i<12;i++)trackHit('bump');mode='pause';
      clock+=.22;const battle=inserts();draw(3);
      if(!bossStates[skin].left||lightProgram().tint!=='#ff3e47')return false;
      clock+=2;if(battle===inserts()||Math.max(...probe())>.4)return false;
      const boss=bossStates[skin];
      while(boss.hp>0){
        const {x,y,r}=bossPosition(boss),hp=boss.hp;
        boss.flash=0;collideBoss({x,y:y+r+R-1,vx:0,vy:-180});
        if(boss.hp===hp)return false;
      }
      clock+=.3;
      if(lightProgram().tint!=='#ffbf37'||!probe().some(Boolean))return false;
      clock+=3;if(lightProgram().tint||probe().some(Boolean))return false;
      mix.motion=false;cueLight('launch');clock+=.21;
      if(probe().some(Boolean))return false;
      for(const scene of Object.keys(LIGHT_SCENES)){lightPrefs.scene=scene;draw(3)}
      return true;
    })()"""), name
    print(name, "éclairage OK")


def check_blackwake():
    open_table("blackwake")
    run("Promise.all([wakeArt.decode(),wakeCast.decode()]).then(()=>true)")
    assert run("""(()=>{
      mode='play';mix.motion=true;
      if(recordKey()!=='blackwake-best'||bossKey()!=='pirate'||!kickReady)return false;
      press('launch','test');power=.8;release('launch','test');
      let leftLane=false;
      for(let j=0;j<480;j++){physics(STEP);if(balls[0].x<470){leftLane=true;break}}
      draw(0);mode='pause';
      return leftLane&&voyage.shot===0;
    })()""")
    # Two distinct upward entrances. Exits never count as a second entrance.
    assert run("""(()=>{
      startGame();const b=balls[0];b.held=false;
      const shoot=(i,vy)=>{Object.assign(b,maws[i],{vx:0,vy});wakeContact(b)};
      shoot(0,200);if(voyage.skulls||score)return false;
      shoot(0,-200);if(voyage.skulls!==1||b.x!==maws[1].x||b.vy>=0)return false;
      shoot(1,-200);if(voyage.chests!==0)return false;
      clock+=1.6;kickReady=false;shoot(1,-200);draw(1);
      if(voyage.skulls!==0||voyage.chests!==1||!kickReady)return false;
      trackHit('bump');if(voyage.crew!==3)return false;
      clock++;wakeTick(1);draw(2);
      for(let i=0;i<2;i++){
        const o=crewSpot(i);
        Object.assign(b,{x:o.x,y:o.y+o.r,vx:0,vy:-220});wakeContact(b);
      }
      mode='pause';return !voyage.crew&&voyage.repelled===1&&score>9000;
    })()""")
    # Save in mid-encounter and reopen from persistent storage in a fresh document.
    assert run("""(()=>{
      mode='play';for(let i=bossStates.pirate.charge;i<11;i++)trackHit('lane');
      trackHit('bump');const a=bossStates.pirate,t=clock,x=balls[0].x;
      for(let i=0;i<120;i++)physics(STEP);
      draw(0);mode='pause';
      if(a.hp!==6||clock!==t||x!==balls[0].x||!voyage.breach)return false;
      saveAndQuit();return mode==='arcade'&&!!riftStore.getItem(slotKey());
    })()""")
    page.reload()
    page.wait_for_function("!!window.lab")
    assert run("""(()=>{
      soundOn=false;restoreSlot();
      if(mode!=='pause'||!atSea()||!voyage.breach||voyage.chests!==1||voyage.repelled!==1)return false;
      const a=bossStates.pirate,b=balls[0],x=bossPosition(a).x;
      mode='play';while(voyage.breach>0)physics(STEP);
      tickBoss(.32);draw(2);
      if(bossPosition(a).x===x)return false;
      for(let i=0;i<6;i++){
        tickBoss(.31);const o=bossPosition(a);
        Object.assign(b,{x:o.x,y:o.y+o.r,vx:0,vy:-280});collideBoss(b);
      }
      mode='pause';return a.wins===1&&!a.left&&progress.bosses.pirate===1;
    })()""")
    assert run("""(()=>{
      startGame();mix.motion=false;balls[0].held=false;targets[0].on=true;
      for(let i=0;i<3;i++)trackHit('lane');
      wakeTick(8);if(targets[0].on||voyage.crew)return false;
      for(let i=0;i<9;i++)trackHit('lane');
      draw(0);mode='pause';return voyage.breach===0&&bossStates.pirate.left>0;
    })()""")
    print("Blackwake OK · tir, passages, abordage, sauvegarde, Kraken et mouvement réduit")


def check_aetheris():
    open_table("aetheris")
    # Blackwake left a suspended game in this isolated browser fixture.
    run("riftStore.removeItem(slotKey())")
    run("airArt.decode().then(()=>true)")
    # A physics step is 1/240 s. Check every position, including the exit
    # from the three launch rails and the arrival at the opposite island.
    assert run("""(()=>{
      if(recordKey()!=='aetheris-best'||flippers.length!==10||!airArt.naturalWidth)return false;
      function follow(){
        for(let i=0;i<720;i++){
          physics(STEP);
          const b=balls[0],x=b.x-sky.x,y=b.y-sky.y;
          if(!(x>=R&&x<W-R&&y>=R&&y<H-R)||balls.length!==1)throw Error('hors cadre');
          if(!sky.ride)return;
        }
        throw Error('vol sans fin');
      }
      for(const [to,p] of [.1,.5,.95].entries()){
        startGame();press('launch','test');power=p;release('launch','test');
        if(sky.ride?.to!==to)return false;
        follow();draw(1);
        if(sky.y>100||Math.abs(sky.x-[0,1080,540][to])>198)return false;
      }
      const b=balls[0];
      Object.assign(b,{x:300,y:819,vx:0,vy:-260});sky.x=0;sky.y=355;sky.jet=0;
      physics(STEP);if(sky.ride?.to!==1)return false;
      follow();if(sky.x<950)return false;
      windJump();if(sky.ride)return false;
      reactor(100);if(balls.length!==1||multi||saveUntil<=clock)return false;
      for(let isle=0;isle<4;isle++)airStamp(bumpers.find(o=>o.isle===isle));
      if(sky.tours!==1||sky.seals)return false;
      press('left','test');press('launch','test');release('launch','test');release('left','test');
      if(sky.ride?.to!==0)return false;
      for(let i=0;i<137;i++)physics(STEP);
      mode='pause';draw(2);saveAndQuit();return mode==='arcade';
    })()""")
    page.reload()
    page.wait_for_function("!!window.lab")
    assert run("""(()=>{
      soundOn=false;restoreSlot();
      if(mode!=='pause'||!inSky()||sky.tours!==1||sky.ride?.to!==0||
        Math.abs(sky.ride.t-137*STEP)>1e-6)return false;
      mode='play';const b=balls[0];
      for(let i=0;i<720&&sky.ride;i++)physics(STEP);
      if(sky.ride||b.x>350||sky.x>100)return false;
      for(let i=0;i<12;i++)trackHit('bump');
      draw(2);if(!bossStates[bossKey()].left)return false;
      Object.assign(b,{x:840,y:1910,vx:0,vy:430});sky.x=540;sky.y=1200;saveUntil=0;
      const before=lives;
      for(let i=0;i<160&&!balls[0].held;i++)physics(STEP);
      mode='pause';return lives===before-1&&balls[0].held&&sky.tours===1;
    })()""")
    print("Aetheris OK · trois tirs, suivi, traversée, rafale, sceaux, reprise en vol et perte de bille")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page()
    page.set_default_timeout(10000)
    page.on("pageerror", lambda error: errors.append(error))
    page.route("**/*", local)
    for board in ["neon", "solar", "abyss"]:
        check_bonus(board)
    for board in ["neon", "solar", "abyss", "nexus", "park", "portal", "tower", "gravity"]:
        check_lights(board)
        if board not in ("neon", "solar", "abyss"):
            assert run("!mini&&!wingSpec()")
    check_blackwake()
    check_aetheris()
    assert not errors, errors
    browser.close()
    print("V24.0 OK")
