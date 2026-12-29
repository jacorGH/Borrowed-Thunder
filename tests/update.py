"""Use an isolated Pages-style subfolder, never modify a working tree."""

from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
import os
import shutil
import tempfile
from pathlib import Path
from functools import partial
from playwright.sync_api import sync_playwright
from browser import launch


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


with tempfile.TemporaryDirectory() as directory, sync_playwright() as p:
    here = Path(__file__).resolve().parents[1]
    target = Path(directory) / "borrowed-thunder"
    target.mkdir()
    for name in ["index.html", "sw.js"]:
        shutil.copy(here / name, target / name)
    shutil.copytree(here / "web", target / "web")
    sw = target / "sw.js"
    source = sw.read_text()
    previous = os.getenv("TRIAL_PREVIOUS")
    old = source.replace(
        "borrowed-thunder-0.2.0-", "borrowed-thunder-fixture-"
    )
    assert old != source
    if previous:
        previous = Path(previous)
        shutil.copy(previous / "index.html", target / "index.html")
        shutil.rmtree(target / "web")
        shutil.copytree(previous / "web", target / "web")
        old = (previous / "sw.js").read_text()
        assert "borrowed-thunder-0.1.0-" in old
    sw.write_text(old)
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(Handler, directory=directory)
    )
    Thread(target=server.serve_forever, daemon=True).start()
    url = "http://127.0.0.1:" + str(server.server_port) + "/borrowed-thunder/"
    b, page = launch(p)
    page.set_default_timeout(30000)
    page.goto(url + "?test")
    page.evaluate("caches.open('sibling-game-v3').then(()=>true)")
    page.wait_for_function("!!navigator.serviceWorker.controller")
    if not previous:
        page.tap("[data-do=trials]")
    page.tap("[data-mode=alone]")
    page.evaluate("trial.step(225)")
    if previous:
        shutil.copy(here / "index.html", target / "index.html")
        shutil.copytree(here / "web", target / "web", dirs_exist_ok=True)
    # A stale asset simulates a partially propagated GitHub Pages deploy.
    asset = target / "web/css/base.css"
    clean = asset.read_bytes()
    asset.write_bytes(clean + b"/* stale */")
    sw.write_text(
        source.replace("borrowed-thunder-0.2.0-", "borrowed-thunder-bad-")
    )
    outcome = page.evaluate("""async () => {
      const r=await navigator.serviceWorker.ready
      return new Promise((resolve,reject)=>{
        r.addEventListener('updatefound',()=>{
          const w=r.installing
          w.addEventListener('statechange',()=>{
            if(['installed','redundant'].includes(w.state))resolve(w.state)
          })
        },{once:true})
        r.update().catch(reject)
      })
    }""")
    assert outcome == "redundant", outcome
    print("Stale file rejected. Old version still active.", flush=True)
    page.wait_for_timeout(1200)
    asset.write_bytes(clean)
    sw.write_text(source)
    page.evaluate(
        "navigator.serviceWorker.ready.then(r=>r.update()).then(()=>true)"
    )
    page.wait_for_function(
        "navigator.serviceWorker.ready.then(r=>!!r.waiting)"
    )
    page.wait_for_timeout(300)
    assert page.evaluate("trial.state().tick") == 225
    page.tap("[data-do=pause]")
    page.tap("[data-do=update]")
    with page.expect_navigation():
        page.tap("[data-do=activate]")
    page.tap("[data-do=trials]")
    page.tap("[data-mode=alone]")
    assert page.evaluate("trial.state().tick") == 225
    names = page.evaluate("caches.keys()")
    assert "sibling-game-v3" in names and len(names) == 2, names
    assert any(key.startswith("borrowed-thunder-0.2.0-") for key in names)
    page.context.set_offline(True)
    page.reload()
    page.tap("[data-do=trials]")
    page.tap("[data-mode=alone]")
    assert page.evaluate("trial.state().tick") == 225
    print(
        "User-approved switch, save, sibling cache and offline root restored."
    )
    b.close()
    server.shutdown()
