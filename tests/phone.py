"""Touch, saves and layouts. Run against a fresh HTTP origin."""

from pathlib import Path
from playwright.sync_api import sync_playwright
from browser import launch, URL

with sync_playwright() as p:
    b, page = launch(p)
    failures = []
    page.on("pageerror", lambda e: failures.append(str(e)))
    page.set_default_timeout(18000)
    page.goto(URL + "?test")
    page.wait_for_function("!!window.trial")
    page.evaluate("navigator.serviceWorker.ready.then(()=>1)")
    page.evaluate("document.fonts.ready")
    page.wait_for_function("!!navigator.serviceWorker.controller")
    tap = page.tap
    evaluate = page.evaluate

    def shot(name):
        page.screenshot(path=name + ".png")

    def press(name):
        tap('button[data-do="' + name + '"]:visible')

    def start(mode):
        press("trials")
        tap('[data-mode="' + mode + '"]')
        assert evaluate("trial.state().mode") == mode

    def step(n):
        evaluate(f"trial.step({n})")

    def fits():
        assert evaluate("""[...document.querySelectorAll('button')].filter(
          e=>e.offsetWidth && !e.closest('.scroll')
          ).every(e=>{let a=e.getBoundingClientRect()
            return a.y>=-1 && a.bottom<=innerHeight+1 && a.x>=-1 && a.right<=innerWidth+1})"""), (
            evaluate(
                """[...document.querySelectorAll('button')].map(e=>[e.textContent,e.getBoundingClientRect().toJSON()])"""
            )
        )

    def drag(start, end):
        session = page.context.new_cdp_session(page)

        def touch(kind, pt):
            args = [{"x": pt[0], "y": pt[1]}] if pt else []
            session.send(
                "Input.dispatchTouchEvent",
                {"type": kind, "touchPoints": args},
            )

        touch("touchStart", start)
        touch("touchMove", end)
        step(30)
        touch("touchEnd", None)
        session.detach()

    def leave():
        press("pause")
        press("leave")
        press("home")

    print("Ready, worker controls page", flush=True)
    fits()
    start("above")
    step(50)
    shot("rts")
    fits()
    drag([150, 320], [200, 360])
    assert evaluate("trial.view.x") < 40
    press("center")
    tap("[data-id=pikes]")
    assert evaluate("trial.controls.slow")
    page.touchscreen.tap(155, 436)
    step(2)
    assert not evaluate("trial.controls.slow")
    assert evaluate("!!trial.state().banners[0].goal")
    tap("[data-id=dara]")
    page.touchscreen.tap(162, 554)
    assert evaluate("!!trial.state().hero.goal")
    step(25)
    press("pause")
    press("freeze")
    step(100)
    assert evaluate("trial.state().tick") == 107
    tap("[data-id=slings]")
    page.touchscreen.tap(210, 490)
    assert evaluate("!!trial.state().banners[2].goal")
    press("resume")
    leave()
    print("From Above saved", flush=True)
    start("alone")
    drag([64, 736], [77, 677])
    assert evaluate("trial.state().hero.y") > 42
    step(130)
    tap("#flood")
    step(25)
    assert evaluate("trial.state().casts") == 1
    shot("alone")
    press("map")
    shot("full")
    press("back")
    leave()
    press("settings")
    tap("[name=left]")
    page.fill("[name=name]", "Test captain")
    press("back")
    start("command")
    fits()
    step(20)
    shot("left")
    assert evaluate(
        "document.querySelector('#hud').classList.contains('left')"
    )
    assert evaluate("trial.state().tick") == 20
    drag([302, 700], [305, 640])
    assert evaluate("trial.state().hero.y") > 42
    tap("#roster [data-id=pikes]")
    assert evaluate("trial.state().banners[0].follow")
    tap("#turn")
    assert evaluate("trial.state().turn") == 1
    pike = page.locator("#wheel [data-id=pikes]").bounding_box()
    drag([pike["x"] + 20, pike["y"] + 20], [155, 375])
    assert evaluate("!!trial.state().banners[0].goal")
    step(20)
    assert evaluate("trial.state().tick") == 100
    evaluate("trial.sleep()")
    assert page.get_by_text("Paused", exact=True).is_visible()
    page.reload()
    start("command")
    assert evaluate("trial.state().tick") == 100
    leave()
    start("above")
    assert evaluate("trial.state().tick") == 107
    leave()
    start("alone")
    assert evaluate("trial.state().casts") == 1
    leave()
    print(
        "Three independent saves, left hand, drag, turn and background pause verified",
        flush=True,
    )
    press("settings")
    with page.expect_download() as info:
        press("export")
    info.value.save_as("save.json")
    page.fill("[name=name]", "Overwrite")
    page.locator("#file").set_input_files("save.json")
    press("import")
    press("settings")
    assert page.input_value("[name=name]") == "Test captain"
    tap("[name=left]")
    press("back")
    for w, h in [(375, 667), (667, 331)]:
        page.set_viewport_size(dict(width=w, height=h))
        page.wait_for_function(
            "parseInt(document.documentElement.style.getPropertyValue('--h'))===innerHeight"
        )
        fits()
        shot("menu" + str(w))
        start("command")
        step(1)
        fits()
        shot("play" + str(w))
        press("pause")
        fits()
        shot("paused" + str(w))
        press("help")
        fits()
        press("back")
        press("settings")
        fits()
        press("back")
        press("resume")
        leave()
    page.context.set_offline(True)
    page.reload()
    page.wait_for_function("!!window.trial")
    start("command")
    press("pause")
    press("restart")
    press("again")
    step(3600)
    assert evaluate("trial.state().result") == "road"
    fits()
    shot("loss")
    press("again")
    page.keyboard.down("ArrowUp")
    step(25)
    page.keyboard.up("ArrowUp")
    for _ in range(7):
        evaluate(
            """() => {let s=trial.state();while(!s.result&&(s.cool||!s.enemies.some(e=>!e.washed&&e.y>=56&&e.y<=66)))trial.step(1,false);trial.draw()}"""
        )
        if evaluate("!!trial.state().result"):
            break
        tap("#flood")
    step(3600)
    assert evaluate("trial.state().result") == "win"
    fits()
    shot("victory")
    press("home")
    print(
        "Offline, copy round trip, repeated entry, defeat and victory verified",
        flush=True,
    )
    assert not failures, failures
    b.close()
