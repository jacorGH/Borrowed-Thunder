"""Story playthrough on phone-size touch. Observe state, use player actions only."""

from browser import launch, URL
from playwright.sync_api import sync_playwright
import math

with sync_playwright() as p:
    b, page = launch(p)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(22000)
    page.goto(URL + "?test")
    page.wait_for_function(
        "!!window.trial && !!navigator.serviceWorker.controller"
    )
    page.evaluate("document.fonts.ready")

    def tap(selector):
        page.tap(selector + ":visible")

    def do(key):
        tap("[data-do=" + key + "]")

    def step(n):
        page.evaluate("trial.step(%d)" % n)

    def state():
        return page.evaluate("trial.state()")

    def snap(name):
        page.screenshot(path="mill-" + name + ".png")

    def talk(id, answer="ok"):
        tap("#r-action")
        assert state()["talk"] == id, (
            id,
            state()["talk"],
            state()["hero"],
            page.locator("#panel").inner_text(),
        )
        tap("[data-answer=" + answer + "]")

    def go(id):
        tap("#rMap")
        tap("[data-place=" + id + "]")
        page.evaluate(
            """()=>{for(let n=0;n<300&&trial.state().hero.goal&&!trial.state().lost;n++)trial.step(1,false);trial.draw()}"""
        )
        h = state()["hero"]
        print(
            id,
            round(h["x"], 1),
            round(h["y"], 1),
            page.locator("#r-action").inner_text(),
            h["hp"],
        )

    def field(x, y):
        pt = page.evaluate("trial.view.project({x:%s,y:%s})" % (x, y))
        assert 0 < pt["x"] < 390 and 0 < pt["y"] < 844, pt
        page.touchscreen.tap(pt["x"], pt["y"])

    def fight(i):
        for k in range(14):
            s = state()
            a = s["enemies"][i]
            if not a["hp"] or s["lost"]:
                return
            if (
                math.hypot(s["hero"]["x"] - a["x"], s["hero"]["y"] - a["y"])
                < 3.65
            ):
                tap("#r-action")
            else:
                field(a["x"], a["y"])
            step(8)

    def savequit():
        do("pause")
        do("leave")
        do("home")

    def road():
        tap("[data-mode=road]")

    def resume():
        snap("home")
        road()
        assert state()["free"]

    road()
    snap("start")
    talk("bucket")
    go("stone")
    snap("hill")
    talk("heard")
    go("bell")
    talk("bell")
    go("stone")
    talk("stone")
    assert state()["stone"]
    savequit()
    page.context.set_offline(True)
    page.reload()
    page.wait_for_function("!!window.trial")
    resume()
    assert state()["stone"]
    print("Offline story restored")
    go("river")
    snap("spring")
    fight(1)
    go("river")
    talk("river")
    # Find the cellar on foot, with the stick.
    go("ford")
    snap("broken")
    tap("#r-action")
    assert state()["talk"] == "ford"
    tap("[data-answer=later]")
    page.keyboard.down("ArrowLeft")
    step(76)
    page.keyboard.up("ArrowLeft")
    snap("cellar")
    fight(2)
    go("plans")
    talk("hint")
    tap("#r-stone")
    step(6)
    tap("#r-river")
    step(16)
    assert state()["opened"]
    talk("plans")
    assert state()["plans"]
    go("ford")
    talk("ford", "river")
    snap("crossing")
    go("camp")
    snap("camp")
    tap("#r-action")
    snap("choice")
    tap("[data-answer=both]")
    assert len(state()["team"]) == 4
    do("pause")
    do("settings")
    tap("[name=left]")
    page.locator("[name=size]").evaluate(
        "e=>{e.value=120;e.dispatchEvent(new Event('input',{bubbles:true}))}"
    )
    tap(".buttons [data-do=back]")
    do("resume")
    for w, h in [(375, 667), (667, 331), (844, 390), (390, 844)]:
        page.set_viewport_size({"width": w, "height": h})
        page.wait_for_function("trial.view.w===innerWidth")
        page.evaluate("trial.draw()")
        snap("left" + str(w))
        assert page.evaluate(
            """[...document.querySelectorAll('#hud button')].filter(a=>a.offsetWidth).every(a=>{const r=a.getBoundingClientRect();return r.x>=0 && r.y>=0 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1 && r.height>=43.9 && a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})"""
        )
    savequit()
    resume()
    assert state()["plans"] and len(state()["team"]) == 4
    go("gate")
    step(570)
    assert state()["lost"], state()["enemies"]
    snap("loss")
    do("retry")
    assert state()["plans"] and state()["pledge"] == "both"
    print("Loss, return, powers, pledge and secret retained.")
    tap("#r-order")
    assert page.evaluate("trial.controls.slow")
    field(28, 71)
    print("flag", state()["flag"])
    assert state()["flag"]
    field(28, 66)
    step(44)
    snap("fight")
    tap("#r-stone")
    step(4)
    snap("stone")
    tap("#r-river")
    step(3)
    snap("burst")
    step(9)
    for j in range(50):
        s = state()
        assert not s["lost"], s
        foes = [a for a in s["enemies"][3:] if a["hp"]]
        if not foes:
            break
        h = s["hero"]
        d = lambda a: math.hypot(h["x"] - a["x"], h["y"] - a["y"])
        e = min(foes, key=d)
        if d(e) < 3.62:
            tap("#r-action")
        else:
            field(e["x"], e["y"])
        step(8)
        if j in (4, 10):
            snap("fight" + str(j))
    go("gate")
    snap("gate")
    talk("gate", "finish")
    assert state()["result"] == "win"
    snap("win")
    do("home")
    assert (
        page.locator("[data-mode=road]").inner_text().find("Continue") == -1
    )
    assert (
        len(
            page.evaluate(
                "JSON.parse(localStorage.getItem('borrowed-thunder:settings')).book.met"
            )
        )
        == 2
    )
    assert not errors, errors
    print(
        "All crews, secret, final strike, offline victory and field guide passed."
    )
    b.close()
