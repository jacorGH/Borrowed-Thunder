import { FRIENDS, IDS, FORD as R } from '../data/crossing.js'
import { icon } from './view/icons.js'
import { modeRow } from './home.js'
import { sheet } from './sheet.js'

export function trials(games) {
  sheet(
    'Original trials',
    '<p>Hold one crossing for three minutes.</p><div class="trials">' +
      ['above', 'alone', 'command']
        .map((id) => modeRow(games, id))
        .join('') +
      '</div>',
    []
  )
}
export function journal(book, locked) {
  const text = locked
    ? 'Finish this battle to change powers.'
    : book.met.length
      ? 'Choose two powers. A third choice replaces the first.'
      : 'Meet spirits on the Mill Road or at the ford. Set up your pair for The Split Ford here.'
  const entries = IDS.map((id) => {
    const f = FRIENDS[id],
      known = book.met.includes(id)
    const i = book.slots.indexOf(id)
    return `<article class="entry" style="--c:${f.color}">
    <div>${icon(f.icon)}<strong>${known ? f.name : f.home}</strong>
    ${known ? `<button data-do="equip" data-spirit="${id}" class="${i < 0 ? '' : 'chosen'}" ${locked ? 'disabled' : ''}>${i < 0 ? (locked ? 'At home' : 'Borrow') : i + 1 + ' · ' + f.power}</button>` : ''}</div>
    ${known ? `<q>${f.voice}</q><p><b>${f.power}</b> · ${f.rule}</p>` : '<p>' + f.hint + '</p>'}</article>`
  }).join('')
  sheet(
    'Elementals',
    '<p>' +
      text +
      '</p>' +
      entries +
      (book.met.length
        ? '<p>At the ford, each power starts with three uses. After ' +
          R.returnTime +
          ' seconds, step back into its circle for a full refill.</p>'
        : ''),
    ['<button class="btn gold" data-do="back">Done</button>']
  )
}
export const jobs = {
  pikes:
    'Plant facing the north bank to stop a charge. A rush from the side bypasses their spears.',
  shields:
    'Plant near the front to draw stones and absorb the blast. Keep other troops outside the red circle.',
  slings:
    'Plant on the gold ridge to reach 34 m. Flat ground gives 21 m. Tap a white group to focus fire.',
}
export function coaching(hand, orders) {
  const hints = [
    [
      'command',
      'Drag on the ' +
        hand +
        ' to move. Tap a glowing creature to walk there. Meet two before starting. Choose your powers in Elementals.',
    ],
    [
      'road',
      'Protect three wagons for 90 seconds. Lose when 12 enemies pass the road or Dara falls three times.',
    ],
    ['slings', jobs.slings],
    ['pikes', jobs.pikes],
    ['shields', jobs.shields],
    [
      'crook',
      'Dara swings automatically. Stand beside a company to strengthen it. A + marks this boost. To flank, select Pikes or Shields and tap an enemy fighting another company.',
    ],
    [
      'wall',
      'Tap a power to cast where needed, or drag to a crossing. Use Wall, wait for a crowd, then break it with Flood.',
    ],
    [
      'gust',
      'Dodge the red circle or use Gust to return a flying stone. Tap Refill when a power runs out. Dara walks back to its circle. Use the stick to cancel.',
    ],
    ['turn', orders],
  ]
  return hints
    .map(
      ([id, line]) =>
        '<div class="guide">' + icon(id) + '<p>' + line + '</p></div>'
    )
    .join('')
}
