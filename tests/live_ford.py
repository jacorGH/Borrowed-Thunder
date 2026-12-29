"""Real-time first discovery, casting and command-wheel gestures."""

from playwright.sync_api import sync_playwright
from browser import launch, URL


with sync_playwright() as p:
    browser, page = launch(p)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(50000)
    page.goto(URL)
    page.tap("[data-mode=crossing]")
    page.touchscreen.tap(195, 430)
    page.wait_for_function(
        "document.querySelector('#journal span').innerText.includes('1/3')"
    )
    page.tap("#wheel [data-id=slings]")
    page.touchscreen.tap(195, 456)
    page.tap("#begin")
    page.wait_for_function(
        "document.querySelector('#clock b').innerText !== '1:30'"
    )
    page.tap("[data-power=stone]")
    page.tap("[data-do=pause]")
    save = page.evaluate(
        "JSON.parse(localStorage.getItem('borrowed-thunder:game:crossing'))"
    )
    assert save["book"]["slots"] == ["stone"]
    assert save["tick"] > 0 and save["casts"] == 1
    assert save["banners"][2]["goal"] or save["banners"][2]["x"] == 40
    assert not errors, errors
    print("Live spirit discovery, wheel command and Wall cast passed.")
    browser.close()
