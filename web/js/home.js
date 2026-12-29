import { VERSION, MODES } from '../data/field.js'
import { icon, crest } from './view/icons.js'
export const byId = (id) => document.getElementById(id)
export function home(saves, ready) {
  const buttons = Object.entries(MODES)
    .map(([id, m]) => {
      const game = saves[id]
      return `<button data-mode="${id}" class="mode ${game ? 'saved' : ''}">
     <span class="emblem">${icon(m.icon)}</span>
     <span><strong>${m.name}</strong>
     <small>${game ? 'Continue · ' + clock(game.tick / 20) + ' left' : m.desc}</small></span>
     ${icon(game ? 'play' : 'go')}
   </button>`
    })
    .join('')
  byId('home').innerHTML = `
   <div class="logo">
     ${crest}
     <h1>BORROWED<span>THUNDER</span></h1>
     <div class="titleSub">Hold the Ford</div>
   </div>
   <div class="menu">
     ${ready ? '<button class="ribbon" data-do="update">Update ready</button>' : '<div class="ribbon">One wave · Three minutes</div>'}
     ${buttons}
     <div class="links">
       <button data-do="help">${icon('book')}How to Play</button>
       <i></i>
       <button data-do="settings">${icon('settings')}Settings</button>
     </div>
     <footer>© Jacob Cooper · JustForFunGames · v${VERSION}</footer>
   </div>`
}
export function clock(elapsed) {
  const r = Math.max(0, 180 - Math.floor(elapsed))
  return Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0')
}
