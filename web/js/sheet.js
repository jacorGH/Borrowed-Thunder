import { byId } from './home.js'
import { icon } from './view/icons.js'
export function sheet(title, body, actions, back = 'back') {
  byId('panel').hidden = false
  byId('panel').innerHTML =
    `<section class="sheet" role="dialog" aria-modal="true" aria-label="${title}">
 <header><h2>${title}</h2>${back ? '<button class="close" data-do="' + back + '" aria-label="Close">' + icon('close') + '</button>' : ''}</header>
 ${body ? '<div class="scroll">' + body + '</div>' : ''}
 <div class="buttons ${actions.length > 3 ? 'many' : ''}">${actions.join('')}</div></section>`
}
