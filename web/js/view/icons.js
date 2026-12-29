// Engraved symbols use the surrounding text colour.
const icons = {
  wall: '<path d="M2 21V10l4-4 3 3 4-7 3 3 1 6 3-3 2 4v9zm6 0 1-12m7 12 1-10M3 15l5-1m1 3 7-2m-6-5 5-2"/>',
  gust: '<path d="M3 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-2-5M5 16h10a3 3 0 1 1-3 3"/>',
  neighbors:
    '<path d="M12 2 9 7l3 5 3-5ZM4 9c0 7 8 5 8 13C12 14 20 16 20 9M2 14c0 6 6 6 7 7m13-7c0 6-6 6-7 7"/>',
  above:
    '<path d="m3 8 6-4 6 3 6-4v14l-6 4-6-3-6 3zM9 4v14m6-11v14"/><path d="M5 14c2-9 9 5 13-5m-1-1 3 2m0-3-3 4"/>',
  crook:
    '<path d="M8 21 14 5a3 3 0 1 1 4.5 3.5L18 7m-6 3 3 1m-4 2 3 1M11 10C7 7 6 13 3 10c1 5 4 5 7 4"/>',
  command:
    '<path d="M6 22V3m-1 0 1-2 1 2m-1 2c4-4 9 4 15 0l-3 5 2 4c-5 3-10-4-14-1"/><path fill="currentColor" stroke="none" d="M14 6 10 10h2l-1 3 5-5h-3z"/>',
  book: '<path d="M12 6v14c-3-3-6-3-10-2V4c4-1 7-1 10 2 3-3 6-3 10-2v14c-4-1-7-1-10 2Z"/>',
  settings:
    '<path d="m10 2-.6 2.5-2 .9-2.3-1.2-2.4 4 1.9 1.9v3.7l-1.9 1.9 2.4 4 2.3-1.1 2 .9L10 22h4l.6-2.5 2-.9 2.3 1.1 2.4-4-1.9-1.9v-3.7l1.9-1.9-2.4-4-2.3 1.2-2-.9L14 2z"/><circle cx="12" cy="12" r="3.6"/>',
  go: '<path d="m8 5 7 7-7 7"/>',
  play: '<path d="m6 4 13 8-13 8Z" fill="currentColor"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  pause: '<path stroke-width="4" d="M8 5v14M16 5v14"/>',
  pikes:
    '<path d="M12 22V8m-3 0 3-7 3 7zm-1 3h8m-7 9L5 10l-2 1V5l5 4-1 .5M15 20l4-10 2 1V5l-5 4 1 .5"/>',
  shields:
    '<path d="m12 2 9 4c0 9-3 13-9 16C6 19 3 15 3 6Z"/><path d="M12 5v14c4-2 6-5 6-11Z" fill="currentColor" stroke="none"/>',
  slings:
    '<path d="M6 4c12-3 18 11 11 16-6 3-10-5-4-7 5-2 6 6-1 6M6 4l12 14M6 4c-4 9-3 13 1 16"/><circle cx="6" cy="4" r="2.4" fill="currentColor"/>',
  flood:
    '<path d="M2 16c6 0 5-11 13-11 4 0 6 2 7 5-3-2-7-1-7 2 0 2 2 4 6 4-7 4-9-2-13 1m-5 3c5 2 7-2 10-1s4 2 8 1M4 10l1-2M10 4l1-1"/>',
  road: '<path d="M5 5h10v12H5L2 9h3m10 0h4l3 8h-7"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>',
  turn: '<path d="M4 9a8.4 8.4 0 0 1 15-2l2 3m-6-1 6 1 1-6M3 14l2 3a8.4 8.4 0 0 0 15-2M2 20l1-6 6 1"/>',
  pin: '<path d="m6 7 5 5 5 5-4 .5L4 21l3-8zm2 1 8-6 6 6-6 7"/>',
  aim: '<circle cx="12" cy="12" r="7"/><path d="M2 12h6m8 0h6M12 2v6m0 8v6"/>',
  back: '<path d="M9 5 2 12l7 7M2 12h13a5 5 0 0 1 5 5"/>',
  check: '<path d="m3 12 6 6L21 5"/>',
}
export function icon(id) {
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    (icons[id] || icons.command) +
    '</svg>'
  )
}
export const crest = `<svg class="crest" viewBox="0 0 222 60" fill="none" aria-hidden="true">
<g stroke="currentColor" stroke-width="1.5">
<path d="M100 13 85 27l14 15m21-29 15 14-15 15M2 25h78M142 25h78M42 31h39M141 31h39"/>
<path fill="currentColor" d="m82 25-4-3-4 3 4 3zM140 25l4-3 4 3-4 3z"/>
</g><path fill="currentColor" d="m115 2-21 30h14L99 57l28-35h-15l13-20Z"/>
</svg>`
