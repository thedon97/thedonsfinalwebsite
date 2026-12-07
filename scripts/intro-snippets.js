// The Don entrance screen ("curtain"), shown once per browser session on whichever page a visitor lands on.
// The homepage carries the original markup (opened by don-film.js); every other page gets this self-contained copy,
// inserted into server/template.html by scripts/apply-intro.js. Both share the same session flag.
const TAGLINE = 'Custom made in Manhattan, New York City';

// Shared look: gold glow backdrop, fine double frame, gold sheen on the wordmark, tagline.
const LUX_CSS = '.df-curtain-on .df-curtain i{background:radial-gradient(70% 90% at 50% 100%,rgba(201,162,79,.20),transparent 60%),repeating-linear-gradient(115deg,rgba(255,255,255,.012) 0 2px,transparent 2px 7px),linear-gradient(180deg,#0b0a08,#050504)}'
 + '.df-curtain-on .df-curtain i:nth-of-type(2){background:radial-gradient(70% 90% at 50% 0%,rgba(201,162,79,.20),transparent 60%),repeating-linear-gradient(115deg,rgba(255,255,255,.012) 0 2px,transparent 2px 7px),linear-gradient(0deg,#0b0a08,#050504)}'
 + '.df-curtain-mark::before{content:"";position:absolute;inset:clamp(14px,3vw,28px);border:1px solid rgba(217,189,123,.22);outline:1px solid rgba(217,189,123,.08);outline-offset:6px;pointer-events:none;opacity:0;animation:df-fade 1.2s .1s forwards}'
 + '.df-curtain-mark strong{background:linear-gradient(100deg,#b8954a 0%,#f6e6b4 35%,#fff7dc 50%,#e2c27c 65%,#a8822f 100%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent!important;animation:df-mark 1.2s .15s cubic-bezier(.2,.7,.2,1) forwards,don-sheen 2.4s .4s ease-in-out forwards;text-shadow:none}'
 + '.df-curtain-mark small{color:#cdb47a!important}'
 + '.df-curtain-tag{display:block;margin-top:22px;font:italic 400 clamp(13px,1.6vw,17px)/1.3 Georgia,"Times New Roman",serif;letter-spacing:.06em;color:#bfa978;opacity:0;animation:df-fade 1s .95s forwards}'
 + '@keyframes don-sheen{from{background-position:100% 0}to{background-position:0 0}}'
 // Phones with "Reduce Motion" on still see the entrance, just without the moving parts.
 + '@media (prefers-reduced-motion:reduce){.df-curtain-mark strong,.df-curtain-mark small,.df-curtain-mark em,.df-curtain-tag,.df-curtain-mark::before{animation:none!important;opacity:1!important;transform:none!important;filter:none!important}.df-curtain-on .df-curtain i{transition:none!important}}';

// Base curtain rules (same as the homepage's don-film.css) for pages that do not load don-film.css.
const BASE_CSS = '.df-curtain{display:none}'
 + '.df-curtain-on .df-curtain{display:block;position:fixed;inset:0;z-index:2147483000;pointer-events:auto;animation:df-curtain-out 0s linear 4.2s forwards}'
 + '.df-curtain-on .df-curtain i{position:absolute;left:0;right:0;height:50.5%;transition:transform 1.25s cubic-bezier(.77,0,.18,1)}'
 + '.df-curtain i:nth-of-type(1){top:0}.df-curtain i:nth-of-type(2){bottom:0}'
 + '.df-curtain-mark{position:absolute;inset:0;display:grid;place-content:center;text-align:center;z-index:2;transition:opacity .6s ease}'
 + '.df-curtain-mark strong{font:400 clamp(38px,6vw,76px)/1 Georgia,serif;letter-spacing:.32em;margin-right:-.32em;opacity:0}'
 + '.df-curtain-mark small{display:block;margin-top:18px;font:300 9px/1 Outfit,Arial,sans-serif;letter-spacing:.6em;margin-right:-.6em;opacity:0;animation:df-fade .9s .65s forwards}'
 + '.df-curtain-mark em{display:block;margin:26px auto 0;height:1px;width:min(340px,60vw);background:linear-gradient(90deg,transparent,#d9bd7b,transparent);transform:scaleX(0);animation:df-draw 1.1s .55s cubic-bezier(.65,0,.25,1) forwards}'
 + '.df-curtain-skip{position:absolute;right:26px;bottom:24px;z-index:3;background:none;border:0;color:#8d8167;font:300 9px/1 Outfit,Arial,sans-serif;letter-spacing:2px;text-transform:uppercase;cursor:pointer;padding:10px}'
 + '.df-curtain.is-open .df-curtain-mark,.df-curtain.is-open .df-curtain-skip{opacity:0}'
 + '.df-curtain.is-open i:nth-of-type(1){transform:translateY(-101%)}.df-curtain.is-open i:nth-of-type(2){transform:translateY(101%)}'
 + '.df-curtain.is-gone{display:none!important}'
 + '@keyframes df-mark{from{opacity:0;letter-spacing:.55em;filter:blur(6px)}to{opacity:1;letter-spacing:.32em;filter:none}}'
 + '@keyframes df-fade{to{opacity:1}}@keyframes df-draw{to{transform:scaleX(1)}}@keyframes df-curtain-out{to{visibility:hidden;pointer-events:none}}';

// Decides before first paint whether the visitor is entering the site: arriving from outside (Google, Instagram, a typed
// address, a bookmark) or reloading. Clicking from one of our pages to another, or going back, never repeats it.
const HEAD_SCRIPT = "<script>try{(function(){var n=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0],t=n&&n.type,s=false;try{s=!!document.referrer&&new URL(document.referrer).origin===location.origin}catch(e){}if(t==='reload'||(t!=='back_forward'&&!s))document.documentElement.classList.add('df-curtain-on')})()}catch(e){}</script>";

const MARK = '<div class="df-curtain-mark"><strong>THE DON</strong><small>JEWELERS &amp; JEWELRY</small><em></em><span class="df-curtain-tag">' + TAGLINE + '</span></div>';

// Self-contained curtain + opener for non-homepage pages.
const BODY_SNIPPET = '<div class="df-curtain" aria-hidden="true"><i></i><i></i>' + MARK + '<button class="df-curtain-skip" type="button" tabindex="-1">Enter</button></div>'
 + "<script>(function(){var r=document.documentElement,c=document.currentScript.previousElementSibling;if(!c||!r.classList.contains('df-curtain-on'))return;var done=false;function open(){if(done)return;done=true;try{sessionStorage.setItem('df-curtain-seen','1')}catch(e){}c.classList.add('is-open');setTimeout(function(){c.classList.add('is-gone');r.classList.remove('df-curtain-on')},1300)}c.addEventListener('click',open);addEventListener('keydown',open,{once:true});setTimeout(open,2400)})()</script>";

module.exports = { TAGLINE, LUX_CSS, BASE_CSS, HEAD_SCRIPT, MARK, BODY_SNIPPET };
