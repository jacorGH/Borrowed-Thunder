import { VERSION, MODES } from '../data/field.js'
import { FORD, FRIENDS } from '../data/crossing.js'
import { icon, crest } from './view/icons.js'
export const byId = (id) => document.getElementById(id)
function row(action, symbol, name, desc, saved = false) {
  return `<button ${action} class="mode ${saved ? 'saved' : ''}">
     <span class="emblem">${icon(symbol)}</span>
     <span><strong>${name}</strong><small>${desc}</small></span>
     ${icon(saved ? 'play' : 'go')}
   </button>`
}
export function modeRow(saves, id, endings = {}) {
  const m = MODES[id],
    game = saves[id]
  const n = ['mill', 'river', 'both'].filter((k) => endings?.[k]).length
  const label =
    id === 'road'
      ? game
        ? 'Continue · ' +
          (game.pledge
            ? 'The rescue'
            : game.bridge
              ? 'Across the river'
              : 'The valley')
        : n
          ? 'Play again · ' + n + ' of 3 endings'
          : m.desc
      : game?.scouting
        ? 'Continue scouting'
        : game
          ? 'Continue · ' +
            clock(
              game.tick / 20,
              id === 'crossing' ? FORD.duration : 180
            ) +
            ' left'
          : m.desc
  return row('data-mode="' + id + '"', m.icon, m.name, label, !!game)
}
export function home(saves, ready, book, endings = {}) {
  const known = book.met.length
  const active = book.slots.map((id) => FRIENDS[id].power).join(' + ')
  const old = Object.keys(saves).filter(
    (id) => id !== 'crossing' && id !== 'road'
  ).length
  byId('home').innerHTML = `
   <div class="logo">
     ${crest}
     <h1>BORROWED<span>THUNDER</span></h1>
     <div class="titleSub">A wild promise</div>
   </div>
   <div class="menu">
     ${ready ? '<button class="ribbon" data-do="update">Update ready</button>' : ''}
     ${modeRow(saves, 'road', endings)}
     ${modeRow(saves, 'crossing')}
     ${row('data-do="guide"', 'neighbors', 'Elementals', known + ' of 3 found · ' + (active || 'Find a wild spirit'))}
     ${row('data-do="trials"', 'above', 'Original trials', old ? old + ' saved · Resume a trial' : 'Three ways to play the first ford')}
     <div class="links">
       <button data-do="help">${icon('book')}How to Play</button>
       <i></i>
       <button data-do="settings">${icon('settings')}Settings</button>
     </div>
     <footer>© Jacob Cooper · JustForFunGames · v${VERSION}</footer>
   </div>`
}
export function clock(elapsed, limit = 180) {
  const r = Math.max(0, limit - Math.floor(elapsed))
  return Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0')
}
