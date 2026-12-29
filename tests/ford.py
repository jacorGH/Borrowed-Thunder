"""End-to-end touch play of The Split Ford. Uses only normal input."""

from browser import launch, URL
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b, page = launch(p)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(40000)
    page.goto(URL + "?test")
    page.wait_for_function("!!window.trial")
    page.wait_for_function("!!navigator.serviceWorker.controller")
    page.evaluate("document.fonts.ready")
    tap = page.tap

    def step(n):
        page.evaluate(f"trial.step({n})")

    def state():
        return page.evaluate("trial.state()")

    def pt(x, y):
        a = page.evaluate("trial.view.project({x:%s,y:%s})" % (x, y))
        return a["x"], a["y"]

    def field(x, y, spirit=False):
        a, b = pt(x, y)
        page.touchscreen.tap(a, b - (27 if spirit else 0))

    def act(key):
        tap("[data-do=" + key + "]:visible")

    def shot(name):
        page.screenshot(path="ford-" + name + ".png")

    def drag(key, goal):
        session = page.context.new_cdp_session(page)
        rect = page.locator(key).bounding_box()

        def touch(name, coords):
            points = [{"x": coords[0], "y": coords[1]}] if coords else []
            session.send(
                "Input.dispatchTouchEvent",
                {"type": name, "touchPoints": points},
            )

        touch(
            "touchStart",
            [rect["x"] + rect["width"] / 2, rect["y"] + rect["height"] / 2],
        )
        touch("touchMove", goal)
        assert page.evaluate("trial.controls.slow")
        step(2)
        touch("touchEnd", None)
        session.detach()

    def leave():
        act("pause")
        act("leave")
        act("home")

    def enter():
        tap("[data-mode=crossing]")

    enter()
    shot("scout")
    field(40, 40, True)
    step(40)
    assert state()["book"]["met"] == ["stone"]
    field(31, 51, True)
    step(74)
    field(49, 51, True)
    step(96)
    assert len(state()["book"]["met"]) == 3
    assert state()["book"]["slots"] == ["stone", "river"]
    assert state()["tick"] == 0
    act("guide")
    tap("[data-spirit=wind]")
    assert state()["book"]["slots"] == ["river", "wind"]
    shot("guide")
    tap("#panel .btn")
    leave()
    act("guide")
    tap("[data-spirit=stone]")
    tap("[data-spirit=river]")
    tap("#panel .btn")
    enter()
    assert state()["book"]["slots"] == ["stone", "river"]
    print("All spirits, swapping, home and return passed.", flush=True)
    drag("#wheel [data-id=slings]", pt(40, 40))
    step(60)
    assert (
        state()["banners"][2]["planted"] and state()["banners"][2]["x"] == 40
    )
    field(40, 40)
    step(85)
    assert state()["banners"][2]["boost"]
    act("begin")
    step(90)
    drag("[data-power=stone]", pt(47, 60))
    assert state()["walls"][1] > 0
    step(32)
    tap("[data-power=river]")
    assert state()["combos"] == 1
    step(8)
    shot("break")
    page.evaluate("trial.sleep()")
    assert page.locator(".sheet h2").inner_text().lower() == "paused"
    page.context.set_offline(True)
    page.reload()
    enter()
    assert state()["tick"] == 132 and state()["combos"] == 1
    assert state()["book"]["slots"] == ["stone", "river"]
    act("pause")
    act("guide")
    assert page.locator("[data-spirit=wind]").is_disabled()
    tap("#panel .btn")
    tap(".buttons [data-do=resume]")
    print("Touch aiming, combo, pause, offline resume passed.", flush=True)
    for t in [480, 950]:
        step(t - state()["tick"])
        tap("[data-power=stone]")
        step(55)
        tap("[data-power=river]")
        step(16)
        shot("battle" + str(t))
    assert state()["loans"]["river"]["n"] == 0
    tap("[data-power=river]")
    assert state()["hero"]["goal"]["x"] == 31
    step(100)
    assert state()["loans"]["river"]["n"] == 3
    step(1800)
    shot("end")
    print(
        "Outcome",
        state()["result"],
        state()["passed"],
        state()["wagons"],
        flush=True,
    )
    assert state()["result"] == "win"
    act("again")
    assert len(state()["book"]["met"]) == 3
    act("begin")
    step(1800)
    assert state()["result"] == "road"
    shot("defeat")
    act("home")
    act("settings")
    tap("[name=left]")
    act("back")
    page.set_viewport_size(dict(width=375, height=667))
    enter()
    assert len(state()["book"]["met"]) == 3
    shot("small")
    act("guide")
    tap("[data-spirit=wind]")
    tap("#panel .btn")
    assert "wind" in state()["book"]["slots"]
    act("begin")
    page.evaluate(
        "while(!trial.state().hazards.length&&!trial.state().result)trial.step(1,false);trial.step(18)"
    )
    shot("incoming")
    tap("[data-power=wind]")
    assert state()["turned"] > 0
    step(8)
    page.set_viewport_size(dict(width=667, height=331))
    page.wait_for_function("trial.view.h===331")
    step(1)
    shot("left")
    act("map")
    shot("map")
    act("back")
    leave()
    act("settings")
    with page.expect_download() as info:
        act("export")
    info.value.save_as("ford-save.json")
    page.locator("#file").set_input_files("ford-save.json")
    act("import")
    enter()
    assert state()["turned"] > 0 and len(state()["book"]["met"]) == 3
    assert not errors, errors
    print(
        "Loss, retained bonds, left-handed reflection and backup round trip passed.",
        flush=True,
    )
    b.close()
