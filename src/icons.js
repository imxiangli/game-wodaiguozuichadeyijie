const icons = {
  menu: '<path d="M5 7H27 M5 16H27 M5 25H27" stroke-width="4.2"/>',
  mic: '<rect x="12" y="3" width="8" height="17" rx="4" fill="currentColor"/><path d="M7 14a9 9 0 0 0 18 0m-9 9v6m-5 0h10"/>',
  ear: '<path d="M3 13C3 2 18 1 19 12c1 6-7 7-7 12 0 6-9 6-8 .4M7 13c.5-6 8-5.8 8-.5 0 4-5 3-5 7M23 8q5 7 0 14M27 4q8 11 0 22" stroke-width="1.9"/>',
  switch: '<path d="M3 11h24l-6-6m8 16H5l6 6" stroke-width="3.2"/>',
  emote:
    '<path d="m6 10 5 2-5 2m19-6-5 4 6 .5" stroke-width="1.6"/><path d="M9 20 24 16c0 11-11 13-15 4Z" fill="#f36d62" stroke-width="1.4"/><path d="m6 18-2 2m4-1-2 2m20-6 2 2" stroke="#eb724e" stroke-width="1.4"/>',
  stand:
    '<circle cx="16" cy="6" r="3.6" fill="currentColor" stroke="none"/><path d="M12 12q4-4 8 0v8h-8Z" fill="currentColor"/><path d="m8 18 4-6m8 0 4 6m-10 1-2 10m6-10 2 10" stroke-width="3.8"/>',
  run: '<circle cx="21" cy="5.5" r="3.4" fill="currentColor" stroke="none"/><path d="m10 13 4-4 5 2 4 4 5-4m-10 1-4 7-2 5-6 3m8-8 6 2 2 7" stroke-width="3.7"/><path d="M3 16h6M2 19h4" stroke-width="1.5"/>',
  low: '<circle cx="26" cy="19" r="3.8" fill="currentColor" stroke="none"/><path d="M3 25h5l3-4h8l4 4h7" stroke-width="4"/>',
  chalk:
    '<g stroke-width="1.65"><path d="M5 19q3-4 5-1l7-7c2-2 4 .5 2 3l-4 4q4 0 3 3 2 1 0 3l-5 5Q3 28 5 19Z"/><path d="m23 2 1.2 4.4L28 8l-3.8 1.1L23 13l-1.1-3.9L18 8l3.9-1.6Z" fill="currentColor"/><path d="m14 4 1.5 2M29 2l-1 2m1 9-2-1"/></g>',
  eraser:
    '<path d="M5 18A12 12 0 0 1 24 7M27 14A12 12 0 0 1 8 25" stroke-width="3.4"/><path d="m23 2 5 7-8 2ZM8 30l-5-7 8-2Z" fill="currentColor" stroke-width="1.6"/>',
  back: '<path stroke-width="1.7" d="M9 26 3 16q-2-5 2-4l5 5L7 7q0-4 3-2l4 9V4q1-4 4 0l.5 10 3-8q3-4 4 0l-2 10 3-3q5-4 3 2l-5 11q-5 5-15 0Z"/>',
  drawer: '<path d="M4 15 8 6h16l4 9v11H4ZM4 15h24m-15 5h6" stroke-width="2.4"/>',
  write: '<path d="m4 27 2-8L22 3l7 7-16 16Zm14-20 7 7M5 20l7 6m6 2h11"/>',
  throw:
    '<path d="M3 22q3-6 9-7M6 27q2-5 8-7m10-13 4 2-1 4 3 3-3 4-5-1-3 1-4-4 1-4-1-3 5-1 2-3Z" stroke-width="1.8"/>',
  scan: '<circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="6"/><path d="M16 16 28 4"/>',
  light: '<path d="m3 24 12-12 1-6 10 10-6 1L8 29Zm19-17 4-4m0 8 4-2"/>',
  sit: '<path d="M7 5v23M7 18h18v10M6 10h5V4H6Z" stroke-width="3.3"/>',
}
export function icon(name, off) {
  return (
    '<svg viewBox="0 0 32 32" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">' +
    (icons[name] || icons.back) +
    (off ? '<path stroke="#fff5d8" stroke-width="5" d="M5 28 27 4"/><path d="M5 28 27 4"/>' : '') +
    '</svg>'
  )
}
export function button(id, name, title, cls = '', label = '', off = false, small = '') {
  return (
    '<button data-id="' +
    id +
    '" class="round ' +
    cls +
    '" aria-label="' +
    title +
    '" title="' +
    title +
    '">' +
    icon(name, off) +
    (label ? '<label>' + (small ? '<small>' + small + '</small>' : '') + label + '</label>' : '') +
    '</button>'
  )
}
