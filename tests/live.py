"""Real RAF, two thumbs, sound failure and Safari-sized screens."""

from browser import launch, URL
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b, page = launch(p)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(30000)
    page.add_init_script("""
      const Real=window.AudioContext
      window.AudioContext=function(){window.testAudio=new Real();return window.testAudio}
    """)
    page.goto(URL)
    page.tap("[data-do=trials]")
    page.tap("[data-mode=command]")
    page.wait_for_function(
        'document.querySelector("#clock b").innerText!=="3:00"'
    )
    session = page.context.new_cdp_session(page)

    def touch(kind, pts):
        session.send(
            "Input.dispatchTouchEvent",
            {
                "type": kind,
                "touchPoints": [
                    {"id": i + 1, "x": x, "y": y}
                    for i, (x, y) in enumerate(pts)
                ],
            },
        )

    touch("touchStart", [(60, 720)])
    touch("touchMove", [(60, 654)])
    page.wait_for_function(
        '!document.querySelector("#flood").classList.contains("dry")'
    )
    assert page.evaluate("testAudio.state") == "running"
    touch("touchStart", [(60, 654), (332, 625)])
    touch("touchEnd", [])
    page.wait_for_function(
        "document.querySelector('#flood span').textContent.includes('Flood ')"
    )
    page.tap("[data-do=pause]")
    state = page.evaluate(
        "JSON.parse(localStorage.getItem('borrowed-thunder:game:command'))"
    )
    assert state["casts"] == 1 and state["hero"]["y"] >= 41
    hold = page.locator("#clock b").inner_text()
    page.wait_for_timeout(600)
    assert page.locator("#clock b").inner_text() == hold
    page.tap("#panel .buttons [data-do=resume]")
    page.wait_for_function(
        "t=>document.querySelector('#clock b').innerText!==t", arg=hold
    )
    print(
        "Live movement, simultaneous Flood, audio unlock and pause passed.",
        flush=True,
    )
    page.add_init_script(
        "window.AudioContext=function(){throw Error('No audio')}"
    )
    page.goto(URL + "?test")
    page.tap("[data-do=trials]")
    page.tap("[data-mode=above]")
    page.evaluate("trial.step(250)")
    assert page.evaluate("trial.state().tick") == 250
    assert not errors, errors
    print("Failed audio device did not stop simulation.")
    b.close()
