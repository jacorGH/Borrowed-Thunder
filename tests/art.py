"""Export the vector crest and a share card from the in-game stage."""

from pathlib import Path
from playwright.sync_api import sync_playwright
from browser import launch, URL

assets = Path(__file__).resolve().parents[1] / "web/assets"
with sync_playwright() as p:
    b, page = launch(p)
    for size, name in [
        (180, "apple-touch-icon"),
        (192, "icon-192"),
        (512, "icon-512"),
    ]:
        page.set_viewport_size(dict(width=size, height=size))
        page.set_content(
            '<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}svg{width:100%;height:100%}</style>'
            + (assets / "crest.svg").read_text()
        )
        page.screenshot(path=str(assets / (name + ".png")))
    page.set_viewport_size(dict(width=1200, height=630))
    page.goto(URL + "?test")
    page.wait_for_function("!!window.trial")
    page.add_style_tag(
        content="""
      .menu{display:none} .title #world{width:67%;left:33%;height:100%}
      .logo{align-self:center;margin-top:-48px;width:56%}
      h1{font-size:64px} .titleSub{font-size:31px}
      #home{background:linear-gradient(90deg,#0a111b 32%,transparent 70%)}
    """
    )
    page.evaluate("document.fonts.ready")
    page.evaluate("window.dispatchEvent(new Event('resize'))")
    page.screenshot(path=str(assets / "share.png"))
    b.close()
