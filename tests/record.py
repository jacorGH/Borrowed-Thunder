"""Record a deterministic minute. External test dependencies only."""

import wave
import base64
import subprocess
from browser import launch, URL
from playwright.sync_api import sync_playwright

# Schedule actual Web Audio nodes on the same clock as stepped game time.
capture = """
window.AudioContext = function () {
 const ac = new OfflineAudioContext(1, 61*24000, 24000)
 window.mix = ac
 return new Proxy(ac, {get(target,k){
   if(k==='currentTime')return (window.trial?.state()?.tick||0)/20
   if(k==='state')return 'running'
   const a=target[k]
   return typeof a==='function'?a.bind(target):a
 }})
}
"""
render = """async () => {
 const samples = (await mix.startRendering()).getChannelData(0)
 const words = new Int16Array(samples.length)
 for(let i=0;i<words.length;i++)words[i]=Math.max(-32767,Math.min(32767,samples[i]*32767))
 const bytes=new Uint8Array(words.buffer)
 let result=''
 for(let i=0;i<bytes.length;i+=12288)result+=btoa(String.fromCharCode(...bytes.slice(i,i+12288)))
 return result
}"""
with sync_playwright() as p:
    browser, page = launch(p)
    page.add_init_script(capture)
    page.goto(URL + "?test")
    page.tap("[data-mode=crossing]")

    def goto(x, y):
        pt = page.evaluate("trial.view.project({x:%s,y:%s})" % (x, y))
        page.touchscreen.tap(pt["x"], pt["y"])

    goto(40, 40)
    page.evaluate("trial.step(42)")
    goto(31, 51)
    page.evaluate("trial.step(72)")
    page.tap("#wheel [data-id=slings]")
    goto(40, 40)
    page.evaluate("trial.step(50)")
    assert page.evaluate("trial.state().book.slots") == ["stone", "river"]
    page.tap("#begin")
    page.evaluate("document.fonts.ready")
    with subprocess.Popen(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "image2pipe",
            "-framerate",
            "4",
            "-i",
            "-",
            "-vcodec",
            "libx264",
            "-preset",
            "fast",
            "-pix_fmt",
            "yuv420p",
            "-crf",
            "18",
            "ford-silent.mp4",
        ],
        stdin=subprocess.PIPE,
    ) as out:
        for i in range(240):
            if i % 20 == 0:
                print("game seconds", i / 4, flush=True)
            if i in (20, 99, 188):
                page.tap("[data-power=stone]")
            if i in (28, 111, 200):
                page.tap("[data-power=river]")
            if i in (42, 122):
                page.keyboard.down("ArrowRight")
            if i in (51, 131):
                page.keyboard.up("ArrowRight")
            if i == 76:
                page.tap("#wheel [data-id=shields]")
            if i == 79:
                goto(47, 50)
            if i == 150:
                page.keyboard.down("ArrowDown")
            if i == 158:
                page.keyboard.up("ArrowDown")
            page.evaluate("trial.step(5)")
            out.stdin.write(page.screenshot(type="jpeg", quality=90))
    assert out.returncode == 0
    print(
        page.evaluate(
            "({calls:trial.stats().calls,cast:trial.state().casts,hits:trial.state().washed})"
        )
    )
    with wave.open("ford.wav", "wb") as w:
        w.setparams((1, 2, 24000, 0, "NONE", "none"))
        w.writeframes(base64.b64decode(page.evaluate(render)))
    browser.close()
subprocess.run(
    [
        "ffmpeg",
        "-y",
        "-loglevel",
        "error",
        "-i",
        "ford-silent.mp4",
        "-i",
        "ford.wav",
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-shortest",
        "-movflags",
        "+faststart",
        "ford.mp4",
    ],
    check=True,
)
