import { sheet } from './sheet.js'
import { jobs, coaching } from './guide.js'
import { FORD as R } from '../data/crossing.js'
import { BANNERS, MODES, VERSION, FIELD as F } from '../data/field.js'
import { count, time } from './rules/battle.js'
import { icon } from './view/icons.js'
import { drawMap } from './view/marks.js'
import { byId, clock } from './home.js'

const button = (action, label, style = '') =>
  `<button class="btn ${style}" data-do="${action}">${label}</button>`
export function pausePanel(s, update) {
  const actions = [button('resume', 'Resume', 'gold')]
  if (s.mode !== 'alone')
    actions.push(button('freeze', 'Give orders while paused'))
  if (s.mode === 'crossing') actions.push(button('guide', 'Elementals'))
  actions.push(
    button('help', 'How to Play'),
    button('settings', 'Settings'),
    button('restart', 'Restart trial'),
    button('leave', 'Leave', 'danger')
  )
  if (update) actions.push(button('update', 'Update ready'))
  sheet(
    'Paused',
    '<p>' +
      MODES[s.mode].name +
      ' · ' +
      (s.scouting
        ? 'Scouting'
        : clock(
            time(s),
            s.mode === 'crossing' ? R.duration : F.duration
          ) + ' left') +
      '</p>',
    actions,
    'resume'
  )
}
export function resultPanel(s) {
  const win = s.result === 'win'
  if (s.mode === 'crossing') {
    const reason = win
      ? 'All three wagons reached the pass.'
      : s.result === 'road'
        ? 'The road was overrun.'
        : 'Dara fell three times.'
    const tip = win
      ? 'Try a different pair next time.'
      : s.result === 'dara'
        ? 'Move out of red circles. Stay close to your line.'
        : s.book.met.length < 2
          ? 'Walk to two glowing circles before you start.'
          : s.combos + s.turned === 0
            ? 'Break a wall with Flood or send a stone back with Gust.'
            : 'Plant the Slings on the ridge. Keep Dara nearby.'
    const rows = [
      ['Wagons safe', s.wagons + ' / 3'],
      ['Passed', s.passed + ' / ' + R.limit],
      ['Flanks and stopped charges', s.flanks + ' + ' + s.braced],
      ['Dams broken', s.combos],
      ['Stones returned', s.turned],
      ['Elementals found', s.book.met.length + ' / 3'],
    ]
    sheet(
      win ? 'The pass is clear' : 'The line broke',
      '<div class="ribbon">The Split Ford · ' +
        clock(R.duration - time(s), R.duration) +
        '</div><p>' +
        reason +
        ' ' +
        tip +
        '</p>' +
        rows
          .map(
            ([k, v]) =>
              '<div class="setting">' +
              k +
              '<strong>' +
              v +
              '</strong></div>'
          )
          .join(''),
      [
        button('again', 'Scout again', 'gold'),
        button('home', 'Title screen'),
      ],
      ''
    )
    byId('panel').querySelector('.sheet').classList.add('results')
    return
  }
  const reason = win
    ? 'The last wagon is safe.'
    : s.result === 'road'
      ? 'At least 20 Walkers reached the road.'
      : 'Dara fell three times.'
  const hint = win
    ? ''
    : s.result === 'road'
      ? ' <br>Wait until the white ranks are in the water, then call Flood.'
      : ' <br>Step back when a red ring appears. The crook swings automatically.'
  sheet(
    win ? 'Ford held' : 'The line broke',
    `<div class="ribbon">${MODES[s.mode].name}</div>
 <p>${reason}${hint}</p>
 <div class="setting">Time held <strong>${clock(F.duration - time(s))}</strong></div>
 <div class="setting">Walkers through <strong>${s.passed}</strong></div>
 <div class="setting">Floods called <strong>${s.casts}</strong></div>
 <div class="setting">Walkers washed away <strong>${s.washed}</strong></div>`,
    [
      button('again', 'Play again', 'gold'),
      button('home', 'Choose a trial'),
    ],
    ''
  )
  byId('panel').querySelector('.sheet').classList.add('results')
}
export function confirmPanel(kind) {
  const [title, text, action, name] = {
    restart: [
      'Restart trial?',
      'The current attempt will be replaced. The other trials keep their saves.',
      'again',
      'Restart',
    ],
    leave: [
      'Leave the ford?',
      'This trial will be saved. Continue it from the title screen.',
      'home',
      'Save and leave',
    ],
    restore: [
      'Load this copy?',
      'This replaces the adventure, all trial saves, your discoveries and your settings on this device.',
      'import',
      'Load this copy',
    ],
    update: [
      'Update now?',
      'Your progress will be saved before the game reloads.',
      'activate',
      'Save and update',
    ],
  }[kind]
  sheet(title, '<p>' + text + '</p>', [
    button(action, name, 'gold'),
    button('back', 'Cancel'),
  ])
}
export function introPanel() {
  sheet(
    'Keep the game handy',
    '<p>In Safari, tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>. Open the new icon to play offline.</p><p>Home Screen saves are separate and can be safer. Use Save a copy in Settings to move progress.</p>',
    [button('back', 'Got it', 'gold')]
  )
}
export function bannerPanel(b, split) {
  const d = BANNERS.find((d) => d.id === b.id)
  sheet(
    d.name,
    `<div class="guide"><div style="color:${d.color}">${icon(d.id)}</div><p>${count(b)} of ${split ? 12 : 16} · ${b.follow ? 'Following' : b.planted ? 'Planted' : 'Moving'}</p></div><h3>Orders</h3><p>${split ? jobs[b.id] : d.job}</p>`,
    [button('back', 'Back to the ford', 'gold')]
  )
}
export function mapPanel(s, v) {
  sheet(
    'The ford',
    `<canvas id="fullMap" width="400" height="560"></canvas>
 <p>White ranks march south. Dara is red. ${s.mode === 'above' ? 'Tap to move your view.' : 'The gold line marks the road.'}</p>`,
    [button('back', 'Back to the ford', 'gold')]
  )
  drawMap(byId('fullMap'), s, v, true)
}
export function helpPanel(mode, left) {
  const hand = left ? 'right' : 'left'
  const rows = {
    above:
      'Drag anywhere to pan. Tap a flag, a company or Dara, then tap a destination on the south bank. Tap the target button to recenter.',
    alone:
      'Drag on the ' +
      hand +
      ' to move Dara. Your banners hold their ground and fight on their own.',
    command:
      'Drag on the ' +
      hand +
      ' to move. Drag a wheel flag onto land, or tap it and then tap the ground. Tap a side badge to recall its company. Tap the wheel center to call all when none follow. Swipe around the ring or tap its center to rotate followers.',
  }
  const guide = (symbol, txt) =>
    '<div class="guide">' + icon(symbol) + '<p>' + txt + '</p></div>'
  if (!mode || mode === 'crossing') {
    sheet(
      'How to Play',
      (mode
        ? ''
        : '<h3>The Mill Road</h3><p>Drag to walk or tap a place on the map. Step close to use your crook. Strike three times for a sweep, or roll through a red warning to counter. Look for spirits on both trails. Open How to Play on the road for commands.</p>') +
        '<h3>The Split Ford</h3>' +
        coaching(hand, rows.command) +
        (mode
          ? ''
          : '<p>For original trial controls, pause in the trial and open How to Play.</p>'),
      [button('back', 'Got it', 'gold')]
    )
    return
  }
  const ids = [mode]
  sheet(
    'How to Play',
    '<p>Hold for <strong>three minutes</strong> until the last wagon leaves. Lose if 20 Walkers pass the road or Dara falls three times.</p>' +
      guide(
        'flood',
        'Move Dara to the gold ring within 15 m of the river. When the white ranks wade in, tap <strong>Flood</strong>. It sweeps for 8 seconds. Ready again 23 seconds after use.'
      ) +
      ids
        .map(
          (id) =>
            '<h3>' +
            MODES[id].name +
            '</h3>' +
            guide(MODES[id].icon, rows[id])
        )
        .join('') +
      '<h3>Survive the crossing</h3><p>Dara swings the crook automatically. Dodge the red ring. Four hits cause a fall. After eight seconds Dara returns behind the line.</p>' +
      (mode === 'alone'
        ? ''
        : '<p>Picking a flag slows time to one fifth. Tap the same flag to cancel. Tap a white group to focus the Slings. You can also give orders from Pause.</p>') +
      '<p>A tiny flag by the count means planted. A triangle means moving. Hold a company badge for details.</p>' +
      BANNERS.map((d) =>
        guide(d.id, '<strong>' + d.name + '</strong> · ' + d.job)
      ).join(''),
    [button('back', 'Got it', 'gold')]
  )
}
export function settingsPanel(p) {
  const check = (key, text) =>
    `<label class="setting">${text}<input type="checkbox" name="${key}" ${p[key] ? 'checked' : ''}></label>`
  const slider = (
    key,
    text,
    min,
    max
  ) => `<label class="setting"><span>${text} <output>${p[key]}%</output></span>
   <input type="range" value="${p[key]}" min="${min}" max="${max}" step="5" name="${key}"></label>`
  sheet(
    'Settings',
    '<label class="setting">Player name<input name="name" maxlength="18" type="text" autocomplete="off"></label>' +
      slider('fx', 'Effects', 0, 100) +
      '<label class="setting">Adventure<select name="difficulty"><option value="gentle">Gentle</option><option value="normal">Normal</option><option value="fierce">Fierce</option></select></label>' +
      check('buzz', 'Vibration') +
      check('left', 'Left-handed') +
      slider('size', 'Size', 90, 120) +
      slider('opacity', 'Opacity', 40, 100) +
      '<label class="setting">Detail<select name="quality"><option value="auto">Auto</option><option value="high">High</option><option value="low">Low</option></select></label>' +
      '<div class="pair">' +
      button('export', 'Save a copy') +
      button('choose', 'Load a copy') +
      '</div>' +
      '<input hidden type="file" id="file" accept=".json,application/json"><footer>JustForFunGames · v' +
      VERSION +
      '</footer>',
    [button('back', 'Done', 'gold')]
  )
  document.querySelector('input[name=name]').value = p.name
  document.querySelector('select[name=quality]').value = p.quality
  document.querySelector('select[name=difficulty]').value = p.difficulty
}
