const face='<path fill="#86d54a" d="M8 23 2 10l13 5Q24 5 34 15l12-5-6 15-6 3-2 10-8 4-10-5-1-9Z"/><path fill="#4a9e39" stroke="none" d="m14 28 10 5 10-6-3 10-7 3-9-4Z"/><path fill="#ffdc45" d="m13 20 9 4q-4 8-9-4Zm22 0-9 4q4 8 9-4Z"/><path fill="#fff6c6" d="m16 31 4 3-3 2Zm16 0-4 3 3 2Z"/><path fill="#ade955" stroke="none" d="m17 16 8-4 7 5-8-1Z"/>'
const icons={
 book:'<path fill="#502313" d="M4 8 32 4l11 5v32l-31 4-8-5Z"/><path fill="#ffeaac" d="M6 9 32 6l9 4-29 4Z"/><path fill="#ae3420" d="M12 14 43 9v31l-31 4Z"/><path fill="#ffc755" d="m11 13 11-2-11 11Zm32-4-10 2 10 7Zm0 31-11 1 11-10Zm-32 5 10-2-10-7Z"/><path fill="#ffe5a1" d="M20 22q6-8 14-3l5-2-4 9-3 2v5l-8 1v-5l-4-2-4-7Z"/><path d="m23 24 3 1m6-2-2 2"/>',
 face,
 coin:'<ellipse cx="24" cy="25" rx="18" ry="19" fill="#de7816"/><circle cx="22" cy="22" r="17" fill="#ffcf3b"/><circle cx="22" cy="22" r="12" fill="#eb9120" stroke="#ffec75"/><path fill="#ffed7c" stroke="none" d="m22 12 7 10-7 10-7-10Z"/>',
 spore:'<path fill="#fff0ba" d="M19 23q1 9-5 15 9 8 20 1-6-11-5-16Z"/><path fill="#98db3e" d="M4 26C4 1 37-5 44 24Q46 30 34 30L9 29Q4 29 4 26Z"/><path stroke="#578c2c" d="M8 26h31"/><g fill="#eeff98" stroke="none"><circle cx="17" cy="15" r="5"/><circle cx="32" cy="19" r="3.5"/></g>',
 fire:'<path fill="#ff5733" d="M23 44Q-2 38 12 14l4 9Q25 17 21 3q13 5 13 18l4-6q13 24-15 29Z"/><path fill="#ffcd39" stroke="none" d="M24 41q-12-4-3-15l2 5 5-10q9 17-4 20"/>',
 crown:'<path fill="#ffba34" d="m6 12 10 9 8-15 8 15 10-9-5 25H11Z"/><path stroke="#ffef85" d="M12 32h24"/><path fill="#ff6051" d="m24 20 4 5-4 5-4-5Z"/>',
 gong:'<path fill="#a05c31" d="M6 45V9h5v36Zm31 0V9h5v36Z"/><path fill="#f78f39" d="M2 5h44v6H2Z"/><circle cx="24" cy="27" r="16" fill="#ffcf44"/><circle cx="24" cy="27" r="12" fill="#f89627" stroke="#fff293"/><circle cx="24" cy="27" r="6" fill="#ffc938"/><path stroke="#663324" stroke-width="4" d="m32 31 13 14"/><circle cx="32" cy="31" r="5" fill="#cd4029"/>',
 pie:'<ellipse cx="24" cy="29" rx="21" ry="14" fill="#c06c2f"/><ellipse cx="24" cy="24" rx="21" ry="14" fill="#ffbd48"/><path stroke="#df7227" stroke-width="3" d="m14 18 12 14m-4-17 12 13M12 26l10-10m-2 14 11-12"/><path stroke="#fff5b8" d="M9 22q5-9 19-9"/>',
 dna:'<g fill="none" stroke="#fff" stroke-width="4"><path d="M8 40C5 9 43 38 39 7M8 40C39 43 10 5 39 7M14 27l7 7m6-20 7 7"/></g>',
 pause:'<path fill="currentColor" stroke="none" d="M12 9h9v30h-9Zm15 0h9v30h-9Z"/>',
 play:'<path fill="currentColor" d="m13 7 26 17-26 17Z"/>',
 sound:'<path fill="currentColor" stroke="none" d="M4 18h9L25 8v32L13 30H4Z"/><path fill="none" stroke="currentColor" stroke-width="4" d="M31 17q7 7 0 14m6-20q12 13 0 26"/>',
 mute:'<path fill="currentColor" stroke="none" d="M4 18h9L25 8v32L13 30H4Z"/><path stroke="currentColor" stroke-width="4" d="m32 18 11 12m0-12L32 30"/>',
 pick:'<path stroke="#8c4927" stroke-width="6" d="M9 40 31 14"/><path fill="#dee5f4" d="M9 6q29 0 33 30L27 18Z"/>',
 sword:'<path fill="#e5e5f6" d="m14 29 19-22 10-2-2 11-22 18Z"/><path stroke="#a35130" stroke-width="7" d="m6 42 10-11"/><path stroke="#ffc63c" stroke-width="5" d="m9 24 15 15"/>',
 star:'<path fill="#ffeeb7" d="m24 4 6 14 13 6-13 6-6 14-6-14-13-6 13-6Z"/>'}
export function icon(k){
 let i=['pick','sword','coinGene','star'].indexOf(k)
 let bg=i>=0?'<path fill="'+['#ed9b31','#ff534b','#b371ee','#37cfcd'][i]+'" d="M13 3h22l11 18-6 18-16 7-17-7-5-18Z"/>':''
 return '<svg viewBox="0 0 48 48" stroke="#271827" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+bg+(i>=0?'<g transform="translate(6 6) scale(.75)">':'')+icons[i===2?'coin':k]+(i>=0?'</g>':'')+'</svg>'
}
