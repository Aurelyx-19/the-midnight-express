const strokes={
  case:'M3 8h18v12H3z M8 8V5q0-2 2-2h4q2 0 2 2v3M3 12q9 4 18 0M11 13h2v3h-2zM6 8v12M18 8v12',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14M5 8q2-.5 4 .5M5 11q2-.5 4 .5M15 8q2-1 4-.5M15 11q2-1 4-.5',
  clue:'M9 18h6M10 21h4M8 15c0-3-3-3-3-7a7 7 0 0 1 14 0c0 4-3 4-3 7zM12 7v5M9.5 9.5h5',
  settings:'M10 2h4l.6 2.6 2 .9 2.4-1.2 2.1 3-1.7 2.1.5 2.1 2.1 1.2-1 3.6-2.6.1-1.5 1.7.2 2.4-3.2 1.3-1.9-2-2 2-3.3-1.3.2-2.4-1.5-1.7-2.6-.1-1-3.6 2.2-1.2.5-2.1-1.7-2.1 2.1-3 2.4 1.2 2-.9zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  close:'M5 5l14 14M5 19L19 5',
  left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
  eye:'M1 12Q12-3 23 12 12 27 1 12M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  ticket:'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4zM16 5v2M16 10v4M16 17v2M6 9h6M6 13h4',
  mail:'M2 5h20v14H2z M2 5l10 9L22 5M2 19l7-8M22 19l-7-8',
  audio:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 5q7 7 0 14',
  silent:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6M22 9l-6 6',
  reset:'M4 9a9 9 0 1 1 1 8 M4 3v6h6',
  map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3z M9 3v15M15 6v15',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
  star:'M12 1q1 10 11 11-10 1-11 11Q11 13 1 12 11 11 12 1Z',
  flower:'M12 10C4 0 1 14 9 13-1 20 15 23 12 15 18 24 24 10 15 13 24 4 11 1 12 10Z M12 16v6M12 19q-3-5-7-3 2 4 7 3'
};
export const icon=(name,size=22)=>`<svg aria-hidden="true" class="glyph" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="${strokes[name]||strokes.star}"/></svg>`;
export const insignia=`<svg viewBox="0 0 176 52" fill="none" class="insignia" aria-hidden="true" stroke="currentColor" stroke-width="1.2"><g id="wing"><path d="M68 20H5q12 10 61 7M66 30H22q14 8 45 6M69 39H41q10 6 33 5M66 24H23"/></g><use href="#wing" transform="translate(176 0) scale(-1 1)"/><circle cx="88" cy="26" r="22"/><circle cx="88" cy="26" r="18.8"/><path d="M88 8q0 18 16 18-16 0-16 18 0-18-16-18 16 0 16-18Z" fill="currentColor"/><path d="m78 16 20 20m-20 0 20-20"/></svg>`;
export const flourish='<span aria-hidden="true" class="flourish"><i></i><b></b><i></i></span>';
