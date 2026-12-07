// One-off, idempotent: puts the entrance screen on every page (see scripts/intro-snippets.js).
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const S = require('./intro-snippets.js');
const one = (s, a, b, label) => { const n = s.split(a).length - 1; if (n !== 1) throw Error(label + ': ' + n + ' matches'); return s.replace(a, b); };

// 1. Homepage head: show on the first page of a session (any entry), and the shared luxury look + tagline style.
const indexFile = path.join(root, 'index.html');
let home = fs.readFileSync(indexFile, 'utf8');
const oldHeadScript = "<script>try{if(!sessionStorage.getItem('df-curtain-seen')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&location.pathname==='/')document.documentElement.classList.add('df-curtain-on')}catch(e){}</script>";
// Any earlier version of the head script (it is the only inline script that adds df-curtain-on) becomes the current one.
const headScript = /<script>try\{[^<]*classList\.add\('df-curtain-on'\)[^<]*<\/script>/g;
const setHeadScript = (s, label) => { const n = (s.match(headScript) || []).length; if (n !== 1) throw Error(label + ': ' + n + ' head scripts'); return s.replace(headScript, () => S.HEAD_SCRIPT); };
if (home.includes(oldHeadScript)) home = one(home, oldHeadScript, S.HEAD_SCRIPT, 'home head script');
home = setHeadScript(home, 'home');
home = home.replace(/<style id="don-curtain-lux">[\s\S]*?<\/style>/, '<style id="don-curtain-lux">' + S.LUX_CSS + '</style>');
// Homepage body: add the tagline (declared in approved-home-copy.json so the body guard accepts it).
const oldMark = '<div class="df-curtain-mark"><strong>THE DON</strong><small>JEWELERS &amp; JEWELRY</small><em></em></div>';
if (home.includes(oldMark)) {
  home = one(home, oldMark, S.MARK, 'home curtain mark');
  const approvedFile = path.join(root, 'scripts/approved-home-copy.json');
  const approved = JSON.parse(fs.readFileSync(approvedFile, 'utf8'));
  if (!approved.some(([from]) => from === oldMark)) { approved.push([oldMark, S.MARK]); fs.writeFileSync(approvedFile, JSON.stringify(approved, null, 2) + '\n'); }
}
fs.writeFileSync(indexFile, home);

// 2. Every other page (server template): self-contained curtain.
const templateFile = path.join(root, 'server/template.html');
let tpl = fs.readFileSync(templateFile, 'utf8');
if (!tpl.includes('id="don-intro"')) {
  tpl = one(tpl, '</head>', '<style id="don-intro">' + S.BASE_CSS + S.LUX_CSS + '</style>' + S.HEAD_SCRIPT + '\n</head>', 'template head');
  tpl = one(tpl, '<body>', '<body>\n' + S.BODY_SNIPPET, 'template body');
}
tpl = tpl.replace(/<style id="don-intro">[\s\S]*?<\/style>/, () => '<style id="don-intro">' + S.BASE_CSS + S.LUX_CSS + '</style>');
tpl = setHeadScript(tpl, 'template');
fs.writeFileSync(templateFile, tpl);

// 3. Homepage opener: hold a little longer so the tagline can be read.
const filmFile = path.join(root, 'public/don-film.js');
let film = fs.readFileSync(filmFile, 'utf8');
if (film.includes('setTimeout(open, 1900);')) fs.writeFileSync(filmFile, one(film, 'setTimeout(open, 1900);', 'setTimeout(open, 2400);', 'film opener'));
console.log('intro applied');
