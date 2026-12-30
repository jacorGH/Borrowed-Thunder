"""Peak and loudest 50 ms in dBFS for each isolated game cue."""

from playwright.sync_api import sync_playwright
from browser import launch, URL

with sync_playwright() as p:
    b, page = launch(p)
    page.route(
        "**/sound-test",
        lambda r: r.fulfill(content_type="text/html", body="<main></main>"),
    )
    page.goto(URL + "sound-test")
    result = page.evaluate("""async () => {
      const codes='pick order plant hit ouch shoot flood sweep swing win road step bond refill stone river wind burst warning crash brace flank wagon bell'.split(' ')
      const ac=new OfflineAudioContext(1, 2*codes.length*24000,24000)
      let time=0
      window.AudioContext=function(){
        return new Proxy(ac,{get(t,k) {
          if(k==='currentTime')return time
          if(k==='state')return 'running'
          const v=t[k]
          return typeof v==='function'?v.bind(t):v
        }})
      }
      const sound=await import('./js/audio.js')
      sound.configureSound({fx:65,buzz:false})
      sound.unlock()
      for(const n of codes){sound.cue(n);time+=2}
      const data=(await ac.startRendering()).getChannelData(0)
      const db=x=>Math.round(20*Math.log10(x)*10)/10
      const levels={}
      for(let i=0;i<codes.length;i++){
        let peak=0,rms=0
        for(let j=i*48000;j<(i+1)*48000;j+=1200){
          let sum=0
          for(const a of data.slice(j,j+1200)){
            sum+=a*a
            peak=Math.max(peak,Math.abs(a))
          }
          rms=Math.max(rms,Math.sqrt(sum/1200))
        }
        levels[codes[i]]=[db(peak),db(rms)]
      }
      return levels
    }""")
    print(result)
    for peak, rms in result.values():
        assert -43 < rms < 0 and peak < 0
    b.close()
