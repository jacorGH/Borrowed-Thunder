import { byId } from '../home.js'
import { icon } from '../view/icons.js'
import { sheet } from '../sheet.js'
import { trails, point, label } from './land.js'
import { goal, task, points, story, directions } from './story.js'
import { portrait } from './pixels.js'

const btn = (key, txt, gold = false, more = '') =>
  '<button class="btn ' +
  (gold ? 'gold' : '') +
  '" data-do="' +
  key +
  '" ' +
  more +
  '>' +
  txt +
  '</button>'
function name(k) {
  return { river: 'River', mill: 'Mill', both: 'Floating wheel' }[k]
}
function art(who) {
  const a = byId('face')
  const p = portrait(who)
  a.width = p.width
  a.height = p.height
  a.getContext('2d').drawImage(p, 0, 0)
}
export function dialogue(s) {
  const msg = story(s)
  sheet(
    msg.speaker,
    '<div class="sceneText"><canvas id="face"></canvas><p>' +
      msg.line.replaceAll('\n', '<br>') +
      '</p></div>',
    msg.answers.map(([text, k], i) =>
      btn(
        'answer',
        text,
        i === 0,
        'data-answer="' + (s.talk === 'gate' ? 'finish' : k) + '"'
      )
    ),
    ''
  )
  byId('panel').querySelector('.sheet').classList.add('conversation')
  art(msg.portrait)
}
export function roadPanel(key, s, prefs, ready) {
  const give = btn('back', 'Back')
  if (key === 'talk') return dialogue(s)
  if (key === 'down') {
    sheet(
      'Back on your feet',
      '<p>Bucket dragged you clear. Your loans, promises and victories are safe.</p><p>Roll out of the red circle just before impact. Strike immediately for a heavy counter.</p>',
      [
        btn('retry', 'Try again', true),
        btn('settings', 'Settings'),
        btn('home', 'Save and leave'),
      ],
      ''
    )
  } else if (key === 'finish') {
    const endings = {
      both: 'Hesper hangs the wheel on a pair of pontoons. As the first flour falls into the sack, Linn slips through the paddles, free to go wherever she likes.',
      mill: 'The valley eats tonight. As Hesper fills the last sack, I hold a hand in the millrace. The water has gone quiet.',
      river:
        'The dam gives way. Linn sings all the way to the sea. We load the empty grain sacks on Bucket for the long walk to the next mill.',
    }
    sheet(
      'The mill hands are safe',
      '<div class="ribbon">The Mill Road</div><p>' +
        endings[s.pledge] +
        '</p><div class="setting">Promise kept <strong>' +
        name(s.pledge) +
        '</strong></div><div class="setting">Spirits met <strong>' +
        (Number(s.stone) + Number(s.river)) +
        ' / 2</strong></div><div class="setting">Perfect dodges · Flanks <strong>' +
        s.dodges +
        ' · ' +
        s.flanks +
        '</strong></div><p>' +
        (s.plans
          ? 'From the empty hillside comes a perfect copy of my whistle. Bucket refuses to answer.'
          : 'Bucket keeps looking back toward the cellar west of the river crossing.') +
        '</p>',
      [
        btn('home', 'Title screen', true),
        btn('again', 'Try another path'),
      ],
      ''
    )
  } else if (key === 'pause') {
    sheet(
      'Paused',
      '<p>The Mill Road · ' + goal(s)[0] + '</p>',
      [
        btn('resume', 'Resume', true),
        btn('map', 'Map & journal'),
        btn('help', 'How to Play'),
        btn('settings', 'Settings'),
        btn('restart', 'Restart story'),
        btn('leave', 'Leave'),
        ...(ready ? [btn('update', 'Update ready')] : []),
      ],
      'resume'
    )
  } else if (key === 'leave' || key === 'restart') {
    const leaving = key === 'leave'
    sheet(
      leaving ? 'Leave the valley?' : 'Restart the story?',
      leaving
        ? '<p>Continue your walk from the title screen.</p>'
        : '<p>Replace this walk with a new one. Your field guide and other saves stay safe.</p>',
      [
        btn(
          leaving ? 'home' : 'again',
          leaving ? 'Save and leave' : 'Restart',
          true
        ),
        give,
      ]
    )
  } else if (key === 'map') {
    const [text, id] = goal(s)
    const list = points(s).filter(
      (k) => k !== 'bell' || s.heard || s.hero.x < 18
    )
    const short = list.sort(
      (a, b) => Number(b === id) - Number(a === id)
    )
    const detail =
      (s.stone
        ? '<p><strong>Old Shoulder</strong> · Stone pins foes for two seconds. Follow it with River to break the dam.</p>'
        : '') +
      (s.river
        ? '<p><strong>Linn</strong> · River drives enemies away and heals your company.</p>'
        : '') +
      (s.plans ? '<p>Found the floating wheel drawing.</p>' : '') +
      (s.pledge ? '<p>Promise · ' + name(s.pledge) + '</p>' : '')
    sheet(
      'The Mill Road',
      '<p><strong>' +
        text +
        '</strong> · ' +
        directions[id] +
        '</p><div class="trailMap"><canvas width="280" height="416" id="allRoad"></canvas><div>' +
        short
          .map((k) =>
            btn('seek', label(k), k === id, 'data-place="' + k + '"')
          )
          .join('') +
        '</div></div><p>Choose a place to walk there. The stick takes over instantly.</p>' +
        detail,
      [btn('toRoad', 'Back to the trail', true)],
      'toRoad'
    )
    atlas(byId('allRoad'), s, false)
  } else if (key === 'help') {
    sheet(
      'The Mill Road',
      '<p><strong>Walk</strong> · Drag on the ' +
        (prefs.left ? 'right' : 'left') +
        ' or tap the trail. Tap a diamond or choose a place on the map to walk there. The objective opens your journal.</p><p><strong>Crook</strong> · Go close to speak, pull or strike. Hit three times for a heavy sweep. Roll through a red warning just before it lands, then counter.</p><p><strong>Spirits</strong> · The west and east trails each offer a different loan. Tap Cross near the broken bridge. Refill at either the bridge or the fire. Try Stone then River in a fight.</p><p><strong>Lead</strong> · Once you make a promise, tap Order to slow time. Tap an enemy to focus, a patch of ground to hold it, or Dara to regroup. Archers have longer range on the ridge. Strike from behind while your friends distract a guard.</p><p><strong>Reader</strong> · The masked leader echoes the first power used nearby. Roll out of the ring or interrupt it with a heavy sweep. Strike the Reader with your crook to pull the last page free.</p>',
      [btn('back', 'Got it', true)]
    )
  }
}
function atlas(canvas, s, mini) {
  const g = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height
  const k = mini ? w / 62 : w / 56,
    px = (x) => w / 2 + (x - 28) * k,
    py = (y) => h / 2 - (y - 44) * (mini ? k * 0.69 : h / 88)
  g.fillStyle = '#173839'
  g.fillRect(0, 0, w, h)
  g.lineWidth = mini ? 4 : 9
  g.strokeStyle = '#b7925a'
  for (const line of trails) {
    g.beginPath()
    for (const [x, y] of line) g.lineTo(px(x), py(y))
    g.stroke()
  }
  g.fillStyle = '#369aa5'
  g.fillRect(0, py(51), w, py(44) - py(51))
  if (s.bridge) {
    g.fillStyle = '#efc477'
    g.fillRect(px(25), py(51), k * 6, py(44) - py(51))
  }
  const dot = (x, y, r, fill) => {
    g.beginPath()
    g.arc(px(x), py(y), r, 0, 7)
    g.fillStyle = fill
    g.fill()
    g.strokeStyle = '#12242e'
    g.lineWidth = 2
    g.stroke()
  }
  for (const e of s.enemies)
    if (e.hp && (!e.camp || s.pledge))
      dot(e.x, e.y, mini ? 3 : 6, '#f66648')
  for (const id of points(s)) {
    const { x, y } = point(id)
    dot(x, y, mini ? 5 : 8, id === 'river' ? '#83fff5' : '#ffcb63')
    if (!mini) {
      const right = x > 37
      g.font = '600 22px Barlow'
      g.textAlign = right ? 'right' : 'left'
      const text = label(id),
        tw = g.measureText(text).width + 7
      const xx = px(x) + (right ? -10 : 10)
      g.fillStyle = '#0d1929eb'
      g.fillRect(xx - (right ? tw - 3 : 3), py(y) - 13, tw, 26)
      g.fillStyle = '#ffdd88'
      g.fillText(text, xx, py(y) + 7)
    }
  }
  dot(s.hero.x, s.hero.y, mini ? 7 : 10, '#e54e2c')
  dot(s.hero.x, s.hero.y, mini ? 4 : 6, '#fff9d1')
}
export function buildRoad(prefs) {
  const hud = byId('hud')
  hud.hidden = false
  hud.className = 'trail' + (prefs.left ? ' left' : '')
  hud.style.setProperty('--size', prefs.size / 100)
  hud.style.setProperty('--alpha', prefs.opacity / 100)
  const action = (id, iconId, text) =>
    '<button id="r-' +
    id +
    '" data-act="' +
    id +
    '">' +
    icon(iconId) +
    '<span>' +
    text +
    '</span></button>'
  hud.innerHTML =
    '<div id="rTop"><button id="quest" class="plate" data-do="map"><span id="rLife"></span><strong></strong></button><button id="rMap" data-do="map" aria-label="Valley map"><canvas width="126" height="126" id="miniroad"></canvas></button><button class="disc" data-do="pause" aria-label="Pause">' +
    icon('pause') +
    '</button></div><div id="rTip"></div><div id="rPad"><i></i></div><div id="rKeys">' +
    action('action', 'crook', 'Strike') +
    action('roll', 'turn', 'Roll') +
    action('stone', 'wall', 'Stone') +
    action('river', 'flood', 'River') +
    action('order', 'command', 'Order') +
    '</div>'
}
function hint(s, c) {
  const h = s.hero
  if (c.slow)
    return 'Tap ground to hold, a foe to attack, Dara to recall'
  if (!s.free)
    return task(s)[0] === 'Unsnare'
      ? 'Tap Unsnare to cut the cord'
      : 'Drag to walk · Find Bucket by the wagon'
  if (h.riposte) return 'Strike now for a counter'
  if (s.enemies[0].hp && h.y < 25 && Math.abs(h.x - 28) < 7)
    return 'Strike three times · Roll out of red'
  if (s.talk) return ''
  if (!s.plans && Math.hypot(h.x - 7, h.y - 39) < 4.3) {
    if (s.opened) return 'The water is gone · Search the cellar'
    if (s.plug) return 'The leak is plugged · Use River!'
    if (!s.stone || !s.river) return 'Inspect the beam for a clue'
    return 'Inspect the beam · Look for two marks'
  }
  if (!s.river && Math.hypot(h.x - 44, h.y - 30) < 5)
    return s.enemies[1].hp
      ? 'Beat the chain keeper · Roll out of red'
      : 'Unchain Linn with your crook'
  if (!s.stone && Math.hypot(h.x - 12, h.y - 30) < 4 && !s.heard)
    return 'Speak to the hill'
  if (s.pledge) {
    if (s.echo) return 'The Reader copied you · Roll out!'
    if (s.enemies[6].hp === 1)
      return 'Hook the last page · Strike the Reader'
    if (s.hero.y < 58 && s.flag) return 'Move north to lead the attack'
    if (
      s.team.every((a) => !a.hp) &&
      s.enemies.some((e) => e.camp && e.hp)
    )
      return 'Rest at Hesper’s fire to rally your allies'
    if (!s.tips.command && s.enemies[6].hp)
      return 'Tap Order, then a guard or the ridge'
    if (s.hero.y < 58 && s.enemies.some((e) => e.camp && e.hp))
      return 'Lead your crew north to the mill yard'
    return ''
  }
  if (s.hero.y < 41 && s.hero.x < 17 && s.hero.y > 33 && !s.plans)
    return 'Bucket smells something in the ruins'
  if (!s.stone && !s.river) {
    if (s.heard && !s.bell) return 'The dinner bell is southwest'
    if (s.bell) return 'Talk to Old Shoulder on the hill'
    if (h.x > 36 && s.enemies[1].hp)
      return 'Defeat the keeper to free Linn'
    return 'Hill to the west · Spring to the east'
  }
  if (s.bridge)
    return h.y > 51
      ? 'Speak to Hesper at the fire'
      : 'Walk north to the miller’s fire'
  return h.y < 39
    ? 'Head north · Tap the map to pick a trail'
    : 'Tap Cross near the broken bridge'
}
export function updateRoad(s, c) {
  const h = s.hero
  const [name] = goal(s)
  const update = (el, text) => {
    if (el.textContent !== text) el.textContent = text
  }
  update(byId('quest').querySelector('strong'), name)
  update(byId('rLife'), '◆ '.repeat(h.hp) + '◇ '.repeat(4 - h.hp))
  const [label, glyph] = task(s),
    main = byId('r-action')
  if (main.dataset.label !== label) {
    main.innerHTML = icon(glyph) + '<span>' + label + '</span>'
    main.dataset.label = label
  }
  const el = byId('rTip'),
    txt = hint(s, c)
  update(el, txt)
  el.hidden = !txt
  for (const k of ['river', 'stone']) {
    const button = byId('r-' + k)
    button.hidden = !s[k]
    if (s[k]) {
      update(
        button.querySelector('span'),
        (k === 'stone' ? 'Stone ' : 'River ') + s.loans[k]
      )
      button.classList.toggle('tired', !!s.rest[k] || !s.loans[k])
    }
  }
  byId('r-order').hidden = !s.pledge
  byId('r-order').classList.toggle('lit', c.slow)
  byId('r-roll').classList.toggle('tired', !!h.tired)
  main.classList.toggle('tired', !!h.rest && label === 'Strike')
  const pad = byId('rPad')
  pad.firstElementChild.style.transform =
    'translate(' + c.stick.x * 28 + 'px,' + -c.stick.y * 28 + 'px)'
  atlas(byId('miniroad'), s, true)
}
