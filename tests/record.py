"""Record a deterministic minute. External test dependencies only."""

import wave
import base64
import subprocess
from pathlib import Path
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
    page.tap("[data-mode=command]")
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
            "5",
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
        for i in range(300):
            if i % 25 == 0:
                print("game seconds", i / 5, flush=True)
            if i == 0:
                page.keyboard.down("ArrowUp")
            if i == 7:
                page.keyboard.up("ArrowUp")
            if i in (43, 164, 285):
                page.tap("#flood")
            if i in (8, 178):
                page.tap("#wheel [data-id=slings]")
            if i in (12, 183):
                page.touchscreen.tap(207 if i < 100 else 188, 594)
            if i == 80:
                page.keyboard.down("ArrowUp")
            if i == 86:
                page.keyboard.up("ArrowUp")
            if i == 110:
                page.keyboard.down("ArrowDown")
            if i == 116:
                page.keyboard.up("ArrowDown")
            page.evaluate("trial.step(4)")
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
