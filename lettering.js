'use strict';

// Original single-line lettering. Paths are in an eight-unit cap-height grid.
const paths = {
  A:'8 M1 8 L4 0 L7 8 M2.3 5 L5.7 5',
  B:'7.4 M1 8 L1 0 L4 0 Q6 0 6 2 Q6 4 4 4 L1 4 M4 4 Q6.5 4 6.5 6 Q6.5 8 4 8 L1 8',
  C:'8 M7 1 Q6 0 4 0 Q1 0 1 4 Q1 8 4 8 Q6 8 7 7',
  D:'8 M1 8 L1 0 L3.5 0 Q7 0 7 4 Q7 8 3.5 8 L1 8',
  E:'7 M6 0 L1 0 L1 8 L6 8 M1 3.8 L5.5 3.8',
  F:'7 M6 0 L1 0 L1 8 M1 3.8 L5.5 3.8',
  G:'8.3 M7 1 Q6 0 4 0 Q1 0 1 4 Q1 8 4 8 Q6 8 7.3 6.9 L7.3 4.5 L4.7 4.5',
  H:'8 M1 0 L1 8 M7 0 L7 8 M1 3.8 L7 3.8',
  I:'3.8 M1.9 0 L1.9 8',
  J:'6.3 M5.3 0 L5.3 5.7 Q5.3 8 3.1 8 Q1.4 8 1 6.8',
  K:'7.4 M1 0 L1 8 M6.4 0 L1 4.8 M3.4 2.7 L6.5 8',
  L:'6.8 M1 0 L1 8 L5.8 8',
  M:'9.6 M1 8 L1 0 L4.8 5.8 L8.6 0 L8.6 8',
  N:'8 M1 8 L1 0 L7 8 L7 0',
  O:'8.6 M4.3 0 Q7.6 0 7.6 4 Q7.6 8 4.3 8 Q1 8 1 4 Q1 0 4.3 0',
  P:'7.2 M1 8 L1 0 L3.7 0 Q6.2 0 6.2 2.3 Q6.2 4.6 3.7 4.6 L1 4.6',
  Q:'8.6 M4.3 0 Q7.6 0 7.6 4 Q7.6 8 4.3 8 Q1 8 1 4 Q1 0 4.3 0 M5.1 5.8 L7.7 8.6',
  R:'7.6 M1 8 L1 0 L3.9 0 Q6.4 0 6.4 2.2 Q6.4 4.4 3.9 4.4 L1 4.4 M3.7 4.4 L6.6 8',
  S:'7.3 M6.2 1 Q5.4 0 3.5 0 Q1 0 1 2 Q1 3.3 3.6 4 Q6.3 4.7 6.3 6 Q6.3 8 3.5 8 Q1.8 8 1 7',
  T:'7.2 M.7 0 L6.5 0 M3.6 0 L3.6 8',
  U:'8 M1 0 L1 5 Q1 8 4 8 Q7 8 7 5 L7 0',
  V:'8 M1 0 L4 8 L7 0',
  W:'10.8 M1 0 L2.9 8 L5.4 .6 L7.9 8 L9.8 0',
  X:'7.6 M1 0 L6.6 8 M6.6 0 L1 8',
  Y:'7.8 M1 0 L3.9 4.2 L6.8 0 M3.9 4.2 L3.9 8',
  Z:'7.4 M1 0 L6.4 0 L1 8 L6.4 8',
  a:'6.3 M1.3 3 Q2.2 2.4 3.4 2.4 Q5.3 2.4 5.3 4.3 L5.3 8 M5.3 5.1 L3 5.1 Q.9 5.1 .9 6.7 Q.9 8 2.7 8 Q4.4 8 5.3 6.7',
  b:'6.5 M1 0 L1 8 M1 4 Q1.9 2.4 3.4 2.4 Q5.5 2.4 5.5 5.2 Q5.5 8 3.3 8 Q1.8 8 1 6.6',
  c:'5.8 M4.8 3 Q4.1 2.4 3.2 2.4 Q1 2.4 1 5.2 Q1 8 3.2 8 Q4.1 8 4.8 7.4',
  d:'6.5 M5.5 0 L5.5 8 M5.5 4 Q4.6 2.4 3.1 2.4 Q1 2.4 1 5.2 Q1 8 3.2 8 Q4.7 8 5.5 6.6',
  e:'6.2 M1 5 L5.2 5 Q5.2 2.4 3.2 2.4 Q1 2.4 1 5.2 Q1 8 3.4 8 Q4.5 8 5 7.4',
  f:'4.3 M1.7 8 L1.7 2 Q1.7 0 3 0 Q3.5 0 3.8 .2 M.6 2.6 L3.6 2.6',
  g:'6.5 M5.5 2.5 L5.5 7.9 Q5.5 10.3 3.2 10.3 Q2 10.3 1.2 9.6 M5.5 4 Q4.6 2.4 3.1 2.4 Q1 2.4 1 5.1 Q1 7.7 3.2 7.7 Q4.7 7.7 5.5 6.3',
  h:'6.3 M1 0 L1 8 M1 4 Q1.9 2.4 3.5 2.4 Q5.3 2.4 5.3 4.4 L5.3 8',
  i:'2.8 M1.4 2.6 L1.4 8 M1.4 .45 L1.401 .45',
  j:'3.2 M2.2 2.6 L2.2 8.8 Q2.2 10.2 .8 10.2 M2.2 .45 L2.201 .45',
  k:'5.8 M1 0 L1 8 M4.7 2.5 L1 5.8 M2.7 4.3 L4.9 8',
  l:'2.8 M1.4 0 L1.4 8',
  m:'9.6 M1 2.6 L1 8 M1 4 Q1.8 2.4 3.1 2.4 Q4.8 2.4 4.8 4.4 L4.8 8 M4.8 4 Q5.6 2.4 7 2.4 Q8.6 2.4 8.6 4.4 L8.6 8',
  n:'6.3 M1 2.6 L1 8 M1 4 Q1.9 2.4 3.5 2.4 Q5.3 2.4 5.3 4.4 L5.3 8',
  o:'6.5 M3.25 2.4 Q5.5 2.4 5.5 5.2 Q5.5 8 3.25 8 Q1 8 1 5.2 Q1 2.4 3.25 2.4',
  p:'6.5 M1 2.6 L1 10.2 M1 4 Q1.9 2.4 3.4 2.4 Q5.5 2.4 5.5 5.2 Q5.5 8 3.3 8 Q1.8 8 1 6.6',
  q:'6.5 M5.5 2.6 L5.5 10.2 M5.5 4 Q4.6 2.4 3.1 2.4 Q1 2.4 1 5.2 Q1 8 3.2 8 Q4.7 8 5.5 6.6',
  r:'4.6 M1 2.6 L1 8 M1 4.3 Q2 2.3 3.7 2.5',
  s:'5.7 M4.7 3 Q3.8 2.4 2.9 2.4 Q1 2.4 1 3.8 Q1 4.8 2.9 5.3 Q4.7 5.8 4.7 6.7 Q4.7 8 2.8 8 Q1.7 8 .9 7.4',
  t:'4.5 M1.7 .9 L1.7 6.5 Q1.7 8 3 8 Q3.5 8 3.9 7.7 M.65 2.6 L3.8 2.6',
  u:'6.3 M1 2.6 L1 6 Q1 8 2.8 8 Q4.4 8 5.3 6.5 M5.3 2.6 L5.3 8',
  v:'5.9 M1 2.6 L2.95 8 L4.9 2.6',
  w:'8.4 M.9 2.6 L2.4 8 L4.2 2.8 L6 8 L7.5 2.6',
  x:'5.9 M1 2.6 L4.9 8 M4.9 2.6 L1 8',
  y:'5.9 M1 2.6 L2.95 8 M4.9 2.6 L2.62 8.9 Q2.05 10.2 .9 10.2',
  z:'5.6 M1 2.6 L4.6 2.6 L1 8 L4.6 8',
  0:'7.6 M3.8 0 Q6.6 0 6.6 4 Q6.6 8 3.8 8 Q1 8 1 4 Q1 0 3.8 0',
  1:'5.6 M1 1.5 L3 0 L3 8 M1 8 L5 8',
  2:'7 M1 1.3 Q1.8 0 3.6 0 Q6 0 6 2.2 Q6 3.5 4 5 L1 8 L6.2 8',
  3:'7 M1 1 Q2 0 3.6 0 Q6 0 6 2 Q6 3.8 3.5 3.8 L2.8 3.8 M3.5 3.8 Q6.2 3.8 6.2 5.9 Q6.2 8 3.5 8 Q1.9 8 1 7.1',
  4:'7.4 M5.1 8 L5.1 0 L.9 5.2 L6.5 5.2',
  5:'7 M5.8 0 L1.5 0 L1.1 3.7 Q2.2 3.2 3.5 3.2 Q6 3.2 6 5.6 Q6 8 3.5 8 Q1.9 8 1 7.1',
  6:'7.3 M6 1 Q5.2 0 3.9 0 Q1 0 1 4.8 Q1 8 3.7 8 Q6.3 8 6.3 5.5 Q6.3 3.1 3.9 3.1 Q2.2 3.1 1 4.7',
  7:'6.9 M.9 0 L6 0 L2.5 8',
  8:'7.5 M3.75 0 Q6.1 0 6.1 1.9 Q6.1 3.2 3.75 3.8 Q1.4 3.2 1.4 1.9 Q1.4 0 3.75 0 M3.75 3.8 Q6.5 4.5 6.5 6 Q6.5 8 3.75 8 Q1 8 1 6 Q1 4.5 3.75 3.8',
  9:'7.3 M1.3 7 Q2.1 8 3.4 8 Q6.3 8 6.3 3.2 Q6.3 0 3.6 0 Q1 0 1 2.5 Q1 4.9 3.4 4.9 Q5.1 4.9 6.3 3.3',
  ' ':'3',
  '.':'2.6 M1.3 8 L1.301 8',
  ',':'2.7 M1.55 7.6 L.95 9',
  ':':'2.8 M1.4 3.5 L1.401 3.5 M1.4 7.6 L1.401 7.6',
  ';':'2.8 M1.4 3.5 L1.401 3.5 M1.6 7.6 L1 9',
  '-':'4.5 M.9 4.8 L3.6 4.8',
  '/':'5 M.9 8 L4.1 0',
  '+':'6 M1 4 L5 4 M3 2 L3 6',
  '=':'6 M1 3.2 L5 3.2 M1 5.5 L5 5.5',
  "'":'2.6 M1.4 0 L1.25 2',
  '"':'4.3 M1.25 0 L1.1 2 M3.15 0 L3 2',
  '(':'3.8 M2.9 -.4 Q1 1.5 1 4 Q1 6.5 2.9 8.4',
  ')':'3.8 M.9 -.4 Q2.8 1.5 2.8 4 Q2.8 6.5 .9 8.4',
  '!':'2.8 M1.4 0 L1.4 5.8 M1.4 8 L1.401 8',
  '?':'6.8 M1 1.2 Q1.7 0 3.35 0 Q5.8 0 5.8 2 Q5.8 3 4.4 4 Q3.35 4.7 3.35 5.8 M3.35 8 L3.351 8',
  '&':'7.8 M6.7 8 L1.9 2.5 Q.7 0 3.2 0 Q5.1 0 4.7 1.5 Q4.5 2.7 2.3 4 Q.9 4.9 .9 6.2 Q.9 8 3.2 8 Q5.1 8 6.5 4.8',
  '%':'9.5 M1 8 L8.5 0 M2.4 0 Q3.8 0 3.8 1.7 Q3.8 3.4 2.4 3.4 Q1 3.4 1 1.7 Q1 0 2.4 0 M7.1 4.6 Q8.5 4.6 8.5 6.3 Q8.5 8 7.1 8 Q5.7 8 5.7 6.3 Q5.7 4.6 7.1 4.6',
  '$':'7.3 M6.2 1.4 Q5.4 .5 3.5 .5 Q1 .5 1 2.2 Q1 3.4 3.6 4 Q6.3 4.7 6.3 5.9 Q6.3 7.5 3.5 7.5 Q1.8 7.5 1 6.7 M3.65 -.6 L3.65 8.6',
  '#':'7.6 M1 2.6 L6.7 2.6 M.7 5.5 L6.4 5.5 M3.1 0 L2.1 8 M5.5 0 L4.5 8',
  '…':'6.7 M1.3 8 L1.301 8 M3.35 8 L3.351 8 M5.4 8 L5.401 8',
};

function compile(source) {
  const [advance, ...parts] = source.trim().split(/\s+|(?=[MLQ])|(?<=[MLQ])/).filter(Boolean);
  const segments = [];
  let x = 0, y = 0;
  for (let i = 0; i < parts.length;) {
    const cmd = parts[i++];
    const a = +parts[i++], b = +parts[i++];
    if (cmd === 'Q') {
      const e = +parts[i++], f = +parts[i++];
      const ox = x, oy = y;
      for (let k = 1; k <= 8; k++) {
        const t = k / 8, s = 1 - t;
        const nx = s*s*ox + 2*s*t*a + t*t*e;
        const ny = s*s*oy + 2*s*t*b + t*t*f;
        segments.push([x, y, nx, ny]); x = nx; y = ny;
      }
    } else {
      if (cmd === 'L') segments.push([x, y, a, b]);
      x = a; y = b;
    }
  }
  return { advance: +advance, segments };
}
const font = Object.fromEntries(Object.entries(paths).map(([key, value]) => [key, compile(value)]));
const variants = { 'ß':'ss', 'Æ':'AE', 'æ':'ae', 'Œ':'OE', 'œ':'oe', 'ø':'o', 'Ø':'O',
  'Ł':'L', 'ł':'l', 'Đ':'D', 'đ':'d', 'ð':'d', 'Ð':'D', 'Þ':'Th', 'þ':'th',
  '’':"'", '‘':"'", '“':'"', '”':'"', '–':'-', '—':'-', '−':'-', '·':'.', '°':' deg' };

function letters(text) {
  return Array.from(text, ch => variants[ch] ?? ch).join('').normalize('NFKD')
    .replace(/\p{Mark}/gu, '').replace(/\s/g, ' ');
}

function width(text, size, tracking = 0) {
  const s = letters(text);
  let units = 0;
  for (const ch of s) units += (font[ch] ?? font['?']).advance;
  return units * size / 8 + Math.max(0, Array.from(s).length - 1) * tracking;
}

function write(canvas, text, x, y, size, color, weight = .78, tracking = 0) {
  const k = size / 8;
  for (const ch of letters(text)) {
    const g = font[ch] ?? font['?'];
    for (const [a,b,c,d] of g.segments)
      canvas.line(x+a*k, y+b*k, x+c*k, y+d*k, k*weight, color);
    x += g.advance * k + tracking;
  }
}

function wrap(text, pixels, size, limit) {
  let line = '';
  const rows = [];
  for (const original of text.split(/\s+/).filter(Boolean)) {
    let token = original;
    if (line && width(line + ' ' + token, size) <= pixels) { line += ' ' + token; continue; }
    if (line) rows.push(line);
    line = '';
    if (width(token, size) > pixels) {
      for (const letter of token) {
        if (width(line + letter, size) > pixels && line) { rows.push(line); line = ''; }
        line += letter;
      }
      continue;
    }
    line = token;
  }
  if (line) rows.push(line);
  if (rows.length > limit) {
    rows.length = limit;
    let last = rows[limit - 1];
    // Preserve whole words where possible; ellipsis signals omitted input.
    if (last.includes(' ')) last = last.slice(0, last.lastIndexOf(' '));
    while (last && width(last + '…', size) > pixels) last = last.slice(0, -1);
    rows[limit - 1] = last + '…';
  }
  return rows;
}

module.exports = { width, write, wrap };
