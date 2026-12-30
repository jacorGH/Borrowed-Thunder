"""Record a deterministic minute. External test dependencies only."""

import wave
import base64
import subprocess
from browser import launch, URL
from playwright.sync_api import sync_playwright

# Use the recording clock, including pauses for dialogue.
capture = """
window.AudioContext = function () {
 const ac = new OfflineAudioContext(1, 61*24000, 24000)
 window.mix = ac
 return new Proxy(ac, {get(target,k){
   if(k==='currentTime')return (window.movie||0)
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

    page.tap("[data-mode=road]")

    def route(k):
        page.tap("#rMap")
        page.tap("[data-place=" + k + "]")

    def reply(k="ok"):
        page.tap("[data-answer=" + k + "]")

    page.evaluate("document.fonts.ready")
    page.set_default_timeout(12000)
    with subprocess.Popen(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "image2pipe",
            "-framerate",
            "2",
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
            "mill-silent.mp4",
        ],
        stdin=subprocess.PIPE,
    ) as out:
        for i in range(120):
            page.evaluate("window.movie=" + str(i / 2))
            if i % 10 == 0:
                print(
                    i / 2, page.locator("#r-action").inner_text(), flush=True
                )
            if i == 70:
                page.tap("#r-stone")
            if i in (4, 24, 39, 52, 71, 72, 73, 74, 75, 76, 77, 86, 103, 117):
                if not page.locator("#panel").is_visible():
                    page.tap("#r-action")
            if (
                i in (10, 29, 44, 57, 92)
                and page.locator("[data-answer=ok]").is_visible()
            ):
                reply()
            if (
                i in (11, 32, 45, 60, 83, 94, 108)
                and not page.locator("#panel").is_visible()
            ):
                route(
                    {
                        11: "stone",
                        32: "bell",
                        45: "stone",
                        60: "river",
                        83: "river",
                        94: "ford",
                        108: "camp",
                    }[i]
                )
            if i == 106:
                reply("stone")
            page.evaluate("trial.step(10)")
            out.stdin.write(page.screenshot(type="jpeg", quality=90))
    assert out.returncode == 0
    print(
        page.evaluate(
            "({calls:trial.stats().calls,stone:trial.state().stone,"
            "river:trial.state().river,bridge:trial.state().bridge})"
        )
    )
    with wave.open("mill.wav", "wb") as w:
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
        "mill-silent.mp4",
        "-i",
        "mill.wav",
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-shortest",
        "-movflags",
        "+faststart",
        "mill.mp4",
    ],
    check=True,
)
