"""Check safe-area and large left-handed controls at each aspect."""

from playwright.sync_api import sync_playwright
from browser import launch, URL

with sync_playwright() as p:
    browser, page = launch(p)
    page.goto(URL + "?test")
    page.tap("[data-do=settings]")
    page.tap("input[name=left]")
    page.locator("input[name=size]").evaluate(
        """e=>{e.value=120;e.dispatchEvent(new Event('input',{bubbles:true}))}"""
    )
    page.tap(".buttons [data-do=back]")
    states = []
    inspect = """() => {
      const keys=[...document.querySelectorAll('button')].filter(e=>e.offsetWidth>0&&!e.closest('.scroll'))
      const problems=[]
      const id=e=>e.ariaLabel||e.id||e.textContent.trim().slice(0,18)
      for(const el of keys){
        const a=el.getBoundingClientRect()
        if(a.x<0||a.y<0||a.right>innerWidth+1||a.bottom>innerHeight+1||a.height<43.8||a.width<43.8)problems.push('bounds '+id(el))
        const front=document.elementFromPoint(a.left+a.width/2,a.top+a.height/2)
        if(!el.contains(front))problems.push('blocked '+id(el))
      }
      return problems
    }"""
    for w, h, top, bot, edge in [
        (390, 844, 47, 34, 0),
        (375, 667, 0, 0, 0),
        (667, 331, 0, 0, 0),
        (844, 390, 0, 21, 47),
    ]:
        page.set_viewport_size(dict(width=w, height=h))
        page.wait_for_function(
            "parseInt(document.documentElement.style.getPropertyValue('--h'))===innerHeight"
        )
        page.add_style_tag(
            content=f":root{{--top:{top}px;--bot:{bot}px;--l:{edge}px;--r:{edge}px}}"
        )
        states.append((w, "home", page.evaluate(inspect)))
        for mode in ("road", "crossing", "command", "above", "alone"):
            if mode not in ("crossing", "road"):
                page.tap("[data-do=trials]")
            page.tap("[data-mode=" + mode + "]")
            if mode == "crossing":
                page.evaluate(
                    "trial.state().hero.goal={x:40,y:40};trial.step(40);trial.state().hero.goal={x:31,y:51};trial.step(79)"
                )
            states.append((w, mode, page.evaluate(inspect)))
            page.tap("[data-do=pause]")
            page.tap("[data-do=leave]")
            page.tap("[data-do=home]")
        print(states[-6:], flush=True)
    assert not any(errors for _, _, errors in states)
    browser.close()
