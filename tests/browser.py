"""Browser test helpers. Serve the repository root over HTTP."""

import os

URL = os.environ.get("TRIAL_URL", "http://127.0.0.1:8765/web/")


def launch(p):
    b = p.chromium.launch(
        executable_path=os.getenv("CHROME"),
        args=[
            "--no-sandbox",
            "--disable-dev-shm-usage",
            "--no-zygote",
            "--use-gl=angle",
            "--enable-unsafe-swiftshader",
            "--use-angle=swiftshader",
        ],
    )
    page = b.new_page(
        viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True
    )
    page.on("pageerror", lambda m: print("ERROR", m))
    return b, page
