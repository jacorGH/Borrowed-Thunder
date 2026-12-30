"""Live pointer timing, a simultaneous roll and a suspended adventure save."""

from browser import launch, URL
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b, page = launch(p)
    page.set_default_timeout(40000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL)

    def tap(q):
        page.tap(q + ":visible")

    tap("[data-mode=road]")
    tap("#r-action")
    tap("[data-answer=ok]")
    session = page.context.new_cdp_session(page)

    def touch(name, coords):
        pts = [{"id": i, "x": x, "y": y} for i, (x, y) in enumerate(coords)]
        session.send(
            "Input.dispatchTouchEvent", {"type": name, "touchPoints": pts}
        )

    def center(id):
        r = page.locator(id).bounding_box()
        return (r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)

    x, y = center("#rPad")
    dest = (x - 58, y)
    touch("touchStart", [(x, y)])
    touch("touchMove", [dest])
    touch("touchStart", [dest, center("#r-roll")])
    touch("touchEnd", [])
    session.detach()
    page.wait_for_timeout(900)
    tap("[data-do=pause]")
    saved = page.evaluate(
        "JSON.parse(localStorage.getItem('borrowed-thunder:game:road'))"
    )
    assert saved["free"] and saved["hero"]["x"] < 24, saved["hero"]
    tap("[data-do=settings]")
    page.select_option("select[name=difficulty]", "gentle")
    tap(".buttons [data-do=back]")
    tap("[data-do=leave]")
    tap("[data-do=home]")
    tap("[data-mode=road]")
    tap("[data-do=pause]")
    copy = page.evaluate(
        "JSON.parse(localStorage.getItem('borrowed-thunder:game:road'))"
    )
    assert (
        copy["level"] == "gentle" and copy["free"] and copy["hero"]["x"] < 24
    ), copy["hero"]
    assert not errors, errors
    print(
        "Live two touches, steering, roll, lossless resume and difficulty switch passed."
    )
    b.close()
