'use strict';
// Stage Q, Q-d5: the strings of extract.js cut into the pieces a player reads: a heading, a label, a button, a sentence or paragraph, a spoken label.
// NOT PART OF THE GAME.
const INLINE = /^(b|i|em|strong|small|u|br|wbr)$/; const ENT = { nbsp: ' ', middot: '\u00b7', lsaquo: '\u2039', rsaquo: '\u203a', times: '\u00d7', amp: '&', lt: '<', gt: '>', quot: '"', ndash: '\u2013', mdash: '\u2014', hellip: '\u2026', pound: '\u00a3', rarr: '\u2192', larr: '\u2190', uarr: '\u2191', darr: '\u2193', copy: '\u00a9', apos: "'", minus: '\u2212', frac12: '\u00bd', bull: '\u2022', check: '\u2713', star: '\u2605' };
const ent = t => t.replace(/&(\w+);/g, (m, k) => ENT[k] !== undefined ? ENT[k] : m).replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d)).replace(/&#x([0-9a-f]+);/gi, (m, d) => String.fromCodePoint(parseInt(d, 16)));
const tidy = t => ent(t).replace(/\u27e6sym:[^\u27e7]*\u27e7/g, '').replace(/\s+/g, ' ').trim();
const letters = t => /[A-Za-z]'?[A-Za-z]/.test(t.replace(/\u27e6(?!alt)[^\u27e7]*\u27e7/g, ' ').replace(/\u27e6alt:/g, ' ')) || /^(W|D|L|P|F|A|B|C|K|@)$/.test(t.trim());
function cut(text){ const out = []; if (!/<[a-z]/i.test(text) && /aria-label="/.test(text)) return [...text.matchAll(/aria-label="([^"]*)"/g)].map(m => ({ el: '@aria-label div', text: tidy(m[1]) })).filter(x => letters(x.text)); if (!/<[a-z/!][^>]*>/i.test(text.replace(/\u27e6[^\u27e7]*\u27e7/g, 'x'))){ const t = tidy(text); return letters(t) ? [{ el: '', text: t }] : []; }
  // tags may hold variables: hide them first
  const vars = []; let s = text.replace(/\u27e6[^\u27e7]*\u27e7/g, m => { vars.push(m); return '\u0001' + (vars.length - 1) + '\u0002'; }); const back = t => t.replace(/\u0001(\d+)\u0002/g, (m, i) => vars[+i]); const push = (el, t) => { t = tidy(back(t)); if (letters(t)) out.push({ el, text: t }); };
  // a string that starts or ends inside a tag
  s = s.replace(/^[^<>]*>/, m => /^[^<>]*["'=]/.test(m) ? '' : m).replace(/<[^<>]*$/, '');
  const stack = []; let buf = '', at = ''; const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^<>"'])*)>|([^<]+|<)/g; let m; const flush = () => { if (buf.trim()) push(at, buf); buf = ''; };
  while ((m = re.exec(s))){ if (m[4] !== undefined){ if (!buf.trim()) at = stack.slice(-3).join('>'); buf += m[4]; continue; } if (!m[2]) continue; const tag = m[2].toLowerCase(), attrs = m[3] || ''; for (const a of attrs.matchAll(/(aria-label|title|placeholder|alt|value|content|data-label)="([^"]*)"/g)) if (!(a[1] === 'value' && !/ /.test(a[2]))) push('@' + a[1] + ' ' + tag, a[2]);
    if (INLINE.test(tag)){ if (tag === 'br') buf += ' '; if (!m[1] && tag === 'small' && /\S$/.test(buf)) flush(); if (m[1] && tag === 'b' && /^[A-Za-z]/.test(s.slice(re.lastIndex))) flush(); if (m[1] && tag === 'b' && /button/.test(stack.join('>')) && buf.trim()) flush(); continue; }   // (a button's title, and the line under it)
     if (tag === 'span' && !m[1] && buf.trim() && /[\w,.:;(]\s+$/.test(buf) && !/class="(v|r|val)/.test(attrs)){ stack.push('~'); continue; } if (m[1] && tag === 'span' && stack[stack.length - 1] === '~'){ stack.pop(); continue; }
    flush(); if (m[1]) stack.pop(); else if (!/^(img|input|hr|path|circle|rect|line|meta|link|polyline|polygon)$/.test(tag) && !/\/$/.test(attrs)){ const c = /class="([^"]*)"/.exec(attrs); stack.push(tag + (c ? '.' + back(c[1]).replace(/\u27e6[^\u27e7]*\u27e7/g, '').trim().split(/\s+/).slice(0, 2).join('.') : '') + (/data-a="([^"]*)"/.test(attrs) ? '#' + back(/data-a="([^"]*)"/.exec(attrs)[1]).replace(/\u27e6[^\u27e7]*\u27e7/g, '') : '')); } }
  flush(); return out; }
module.exports = { cut, tidy, letters };
if (require.main === module){ const fs = require('fs'), r = JSON.parse(fs.readFileSync(process.argv[2])); const out = []; for (const x of r.rows) for (const s of cut(x.text)) out.push(Object.assign({}, x, { text: s.text, el: s.el })); fs.writeFileSync(process.argv[3], JSON.stringify(out)); console.log(out.length, 'pieces'); }
