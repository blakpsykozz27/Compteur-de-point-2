/* =====================================================================
   Cadres dessinés (CSS) autour du compteur : 6 à gagner avec les
   trophées, 6 à acheter en Flowzz dans la boutique.
   ===================================================================== */
(function(){
"use strict";
/* c : classes de coins (ornements) ; ring : dégradé de la bordure ; bw : épaisseur */
window.CDP_CSS_CADRES=[
  /* ---- trophées ---- */
  {id:'cf_or',n:'Liseré d\'or',src:'tr',ic:'🥇',corner:'◆',cc:'#ffe27a',bw:7,ring:'linear-gradient(135deg,#7a5410,#ffe27a 20%,#b8860b 40%,#fff3b0 55%,#a8780e 75%,#ffd54a)'},
  {id:'cf_neon',n:'Néon',src:'tr',ic:'💡',bw:4,ring:'linear-gradient(90deg,#19e3f0,#ff2fa8,#19e3f0)',glow:'0 0 10px #19e3f0,0 0 18px #ff2fa8,inset 0 0 12px #19e3f066',anim:'cfPulse 2.2s ease-in-out infinite'},
  {id:'cf_givre',n:'Givre',src:'tr',ic:'❄️',corner:'❄',cc:'#e6f8ff',bw:8,ring:'linear-gradient(160deg,#ffffff,#bfe8ff 30%,#7ac8f0 55%,#e6f8ff 80%,#9fd8ff)',glow:'inset 0 0 18px #bfe8ff88'},
  {id:'cf_braises',n:'Braises',src:'tr',ic:'🔥',bw:6,ring:'linear-gradient(90deg,#ff3d1a,#ffb02e,#ffe46a,#ff7a1a,#ff3d1a)',size:'300% 100%',glow:'0 0 14px #ff6a1aaa,inset 0 0 16px #ff3d1a55',anim:'cfSlide 3s linear infinite'},
  {id:'cf_runes',n:'Runes',src:'tr',ic:'🔮',corner:'ᚱ',cc:'#d8b8ff',bw:6,ring:'repeating-linear-gradient(45deg,#3a1a6a 0 6px,#7a4ae0 6px 9px,#3a1a6a 9px 15px)',glow:'0 0 12px #9a6aff88,inset 0 0 14px #7a4ae055'},
  {id:'cf_pixel',n:'8-bit',src:'tr',ic:'👾',bw:8,ring:'repeating-linear-gradient(90deg,#5ef03a 0 8px,#2aa82a 8px 16px,#9cff6a 16px 24px)',pixel:1},
  /* ---- boutique ---- */
  {id:'cf_arc',n:'Arc-en-ciel',src:'shop',price:150,ic:'🌈',bw:6,ring:'conic-gradient(from var(--cfa,0deg),#ff3b3b,#ffd23b,#3bff6a,#3ba0ff,#d23bff,#ff3b3b)',anim:'cfSpin 4s linear infinite',glow:'0 0 12px #ffffff55'},
  {id:'cf_galaxie',n:'Galaxie',src:'shop',price:200,ic:'🌌',corner:'✦',cc:'#fff6c8',bw:9,ring:'radial-gradient(circle at 20% 30%,#fff 0 1px,transparent 2px),radial-gradient(circle at 70% 60%,#fff 0 1px,transparent 2px),radial-gradient(circle at 45% 80%,#ffd 0 1px,transparent 2px),linear-gradient(135deg,#1a0a3a,#4a1a8a 40%,#0a1a4a 70%,#6a2aaa)',size:'40px 40px,60px 60px,50px 50px,100% 100%',glow:'0 0 14px #6a2aaa99',anim:'cfStars 6s linear infinite'},
  {id:'cf_sakura',n:'Sakura',src:'shop',price:200,ic:'🌸',corner:'🌸',bw:6,ring:'linear-gradient(135deg,#ffc4dc,#ff8ab8 35%,#ffe0ee 60%,#ff9ec8)',petals:1},
  {id:'cf_circuit',n:'Circuit',src:'shop',price:150,ic:'🔌',bw:6,ring:'repeating-linear-gradient(90deg,#0a2a2a 0 10px,#19e3a0 10px 12px,#0a2a2a 12px 22px,#19e3f0 22px 23px)',glow:'0 0 10px #19e3a088,inset 0 0 10px #19e3a044',anim:'cfSlide 5s linear infinite',size:'200% 100%'},
  {id:'cf_dragon',n:'Écailles de dragon',src:'shop',price:250,ic:'🐉',corner:'🔥',bw:9,ring:'radial-gradient(circle at 50% 0,#d0362a 40%,#7a1210 41% 50%,transparent 51%) 0 0/14px 10px,linear-gradient(#a81a18,#5a0a08)',glow:'0 0 12px #ff3d1a77'},
  {id:'cf_craie',n:'Tableau à craie',src:'bundle',ic:'🧽',bw:10,corner:'✎',cc:'#f4f1e6',ring:'repeating-linear-gradient(90deg,#6b4224 0 3px,#7a4e2a 3px 7px,#5c381e 7px 9px,#86582f 9px 14px)',glow:'inset 0 0 0 2px #3a2412,inset 0 0 10px #000a,0 2px 8px #0008'},
  {id:'cf_alien',n:'Signal alien',src:'bundle',ic:'👽',bw:8,corner:'🛸',ring:'repeating-linear-gradient(90deg,#39ff6a 0 4px,#0a3a1a 4px 9px,#8aff3a 9px 11px,#0a3a1a 11px 16px)',size:'200% 100%',glow:'0 0 14px #39ff6aaa,inset 0 0 14px #39ff6a66',anim:'cfSlide 12s linear infinite'},
  {id:'cf_galaxy',n:'Galaxie lointaine',src:'bundle',ic:'🌠',bw:8,corner:'✦',cc:'#cfe0ff',hud:1,ring:'linear-gradient(135deg,#2a3a8a,#8a5aff 25%,#1a1a3a 45%,#4ad8ff 65%,#2a1a6a 85%,#8a5aff)',size:'300% 300%',glow:'0 0 14px #6a8aff99,inset 0 0 14px #4ad8ff55',anim:'cfSlide 14s linear infinite'},
  {id:'cf_royal',n:'Royal',src:'shop',price:300,ic:'👑',corner:'👑',bw:10,ring:'repeating-linear-gradient(45deg,#4a0a2a 0 8px,#7a1a4a 8px 16px)',cc:'#ffd54a',glow:'inset 0 0 0 2px #ffd54a,0 0 12px #ffd54a66'}
];
const css=document.createElement('style');css.textContent=`
@property --cfa{syntax:'<angle>';inherits:false;initial-value:0deg}
#board .inner .cfr,.cfprev .cfr{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:1}
.cfr .ring{position:absolute;inset:0;border-radius:inherit;padding:var(--bw);background:var(--ring);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:var(--an,none)}
.cfr .gl{position:absolute;inset:0;border-radius:inherit;box-shadow:var(--glow,none);animation:var(--an,none)}
.cfr.pixel .ring{image-rendering:pixelated;border-radius:0}
.cfr.pixel{border-radius:4px}
.cfr i{position:absolute;font-style:normal;font-size:var(--cs,18px);line-height:1;color:var(--cc,#fff);text-shadow:0 0 6px #000a,0 0 8px var(--cc,#fff);transform:translate(-50%,-50%)}
.cfr i:nth-of-type(1){left:calc(var(--bw)/2 + 2px);top:calc(var(--bw)/2 + 2px)}
.cfr i:nth-of-type(2){left:calc(100% - var(--bw)/2 - 2px);top:calc(var(--bw)/2 + 2px)}
.cfr i:nth-of-type(3){left:calc(var(--bw)/2 + 2px);top:calc(100% - var(--bw)/2 - 2px)}
.cfr i:nth-of-type(4){left:calc(100% - var(--bw)/2 - 2px);top:calc(100% - var(--bw)/2 - 2px)}
.cfr .pts{position:absolute;inset:0;overflow:hidden;border-radius:inherit;container-type:size}
.cfr .pt{position:absolute;top:-6%;font-size:14px;animation:cfFall linear infinite;opacity:.85}
@keyframes cfPulse{0%,100%{opacity:1}50%{opacity:.55}}
@keyframes cfSlide{from{background-position:0 0}to{background-position:300% 0}}
@keyframes cfSpin{to{--cfa:360deg}}
@keyframes cfStars{from{background-position:0 0,0 0,0 0,0 0}to{background-position:40px 40px,-60px 60px,50px -50px,0 0}}
@keyframes cfFall{0%{transform:translateY(0) rotate(0)}100%{transform:translateY(118cqh) rotate(320deg)}}
#board .inner:has(.cfr){container-type:size}
.cfr .hud{position:absolute;left:12%;right:12%;bottom:calc(var(--bw) - 1px);height:clamp(14px,6%,26px);border-radius:10px 10px 0 0;background:linear-gradient(#0a1030e6,#1a1050e6);border:1px solid #6a8aff;border-bottom:0;box-shadow:0 0 12px #4ad8ff88;display:flex;align-items:center;justify-content:center;gap:8px;font:700 9px/1 monospace;letter-spacing:2px;color:#9fe8ff;text-shadow:0 0 6px #4ad8ff;overflow:hidden}
.cfr .hud::before,.cfr .hud::after{content:'';flex:1;height:2px;margin:0 8px;background:repeating-linear-gradient(90deg,#4ad8ff 0 6px,transparent 6px 10px);animation:cfSlide 6s linear infinite;background-size:200% 100%}
.cfr .hud span{animation:cfPulse 2.4s ease-in-out infinite}
.cfprev{position:relative;height:62px;margin-top:6px;border-radius:12px;background:#ffffff10;overflow:hidden}
`;document.head.appendChild(css);
/* Fond « tableau à craie » : ardoise verte, traces d'effaceur, gribouillis à la craie */
const chalkSvg='data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="420" height="300" viewBox="0 0 420 300"><g fill="none" stroke="#f4f1e6" stroke-linecap="round" stroke-linejoin="round" opacity=".42" stroke-width="2.4">
<path d="M30 40l0 34M42 40l0 34M54 40l0 34M66 40l0 34M24 66l50-22"/><path d="M330 50l9 18 20 3-15 14 4 20-18-10-18 10 4-20-15-14 20-3z"/>
<path d="M300 220q20-30 40 0t40 0"/><path d="M60 230c10-25 40-25 50 0s-40 25-50 0z"/><path d="M180 30h30M195 15v30"/><path d="M200 250h24M240 250h-4"/>
<circle cx="140" cy="150" r="16"/><path d="M128 150h24M140 138v24" opacity=".7"/><path d="M370 160l20-20M370 140l20 20"/></g>
<g fill="#f4f1e6" opacity=".35" font-family="Comic Sans MS,Marker Felt,cursive" font-size="22"><text x="250" y="130">+1</text><text x="90" y="120">GG</text><text x="40" y="285" font-size="16">x2</text></g></svg>`);
window.CDP_CHALK_BG=`url('${chalkSvg}') center/420px 300px,radial-gradient(ellipse at 25% 30%,#ffffff1c,transparent 45%),radial-gradient(ellipse at 75% 70%,#ffffff14,transparent 40%),radial-gradient(ellipse 60% 18% at 50% 55%,#ffffff0e,transparent 70%),linear-gradient(160deg,#2f4a3a,#24392c 50%,#1d3125)`;
/* Fond « alien » : nuit spatiale, planète à anneaux, soucoupe avec rayon tracteur */
const alienSvg='data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
<g fill="#fff">${Array.from({length:60},(_,i)=>`<circle cx="${(i*67)%400}" cy="${(i*139)%400}" r="${i%7?0.9:1.8}" opacity="${0.4+((i*13)%6)/10}"/>`).join('')}</g>
<g transform="translate(300 90)"><circle r="38" fill="#7a3ad8"/><circle r="38" fill="url(#pl)"/><ellipse rx="66" ry="12" fill="none" stroke="#c8a8ff" stroke-width="5" transform="rotate(-18)" opacity=".8"/></g>
<g transform="translate(110 250)"><path d="M-28 10 L28 10 L80 150 L-80 150 Z" fill="#8aff3a" opacity=".16"/><ellipse rx="52" ry="14" fill="#9aa6b8"/><ellipse rx="52" ry="5" cy="2" fill="#5a6678"/>
<path d="M-24 -4a24 20 0 0 1 48 0z" fill="#9fffc0" opacity=".85"/><circle cx="-34" cy="4" r="3.5" fill="#8aff3a"/><circle cx="0" cy="7" r="3.5" fill="#ffd23b"/><circle cx="34" cy="4" r="3.5" fill="#8aff3a"/></g>
<defs><radialGradient id="pl" cx=".35" cy=".35"><stop offset="0" stop-color="#e0c8ff" stop-opacity=".7"/><stop offset="1" stop-color="#3a0a6a" stop-opacity=".2"/></radialGradient></defs></svg>`);
window.CDP_ALIEN_BG=`url('${alienSvg}') center/cover no-repeat,radial-gradient(ellipse at 70% 20%,#3a1a6a,transparent 60%),radial-gradient(ellipse at 20% 80%,#0a4a2a,transparent 55%),linear-gradient(160deg,#0a0a24,#05050f)`;
window.CDP_ALIEN_AV=`<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="50" fill="#0a0a24"/><g fill="#fff" opacity=".7"><circle cx="15" cy="20" r="1.2"/><circle cx="85" cy="30" r="1"/><circle cx="78" cy="82" r="1.3"/><circle cx="20" cy="75" r="1"/></g>
<path d="M50 14c-22 0-34 16-34 34 0 20 18 38 34 40 16-2 34-20 34-40 0-18-12-34-34-34z" fill="#5ed05a"/><path d="M36 22c-8 4-13 12-14 20 4-8 10-13 18-16z" fill="#b8ff8a" opacity=".7"/>
<path d="M24 46c6-6 18-4 21 6 2 7-6 10-13 8-7-2-12-8-8-14zM76 46c-6-6-18-4-21 6-2 7 6 10 13 8 7-2 12-8 8-14z" fill="#0a0f14"/>
<ellipse cx="31" cy="50" rx="3" ry="2" fill="#9fffc0" opacity=".8"/><ellipse cx="69" cy="50" rx="3" ry="2" fill="#9fffc0" opacity=".8"/>
<path d="M44 72q6 4 12 0" stroke="#1a5a1a" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M38 16l-8-10M62 16l8-10" stroke="#3ab84a" stroke-width="3"/><circle cx="30" cy="6" r="4" fill="#8aff3a"/><circle cx="70" cy="6" r="4" fill="#8aff3a"/></svg>`;
/* Fond « galaxie lointaine » : nébuleuse, galaxie spirale, étoiles */
const galSvg='data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
<g fill="#fff">${Array.from({length:80},(_,i)=>`<circle cx="${(i*83)%400}" cy="${(i*157)%400}" r="${i%9?0.8:1.7}" opacity="${0.35+((i*7)%6)/10}"/>`).join('')}</g>
<g transform="translate(270 140) rotate(-25)" opacity=".85">${Array.from({length:4},(_,k)=>`<path d="M0 0 C40 -10 70 20 60 60" fill="none" stroke="${['#c8b8ff','#8ad8ff','#ffd8f8','#b8c8ff'][k]}" stroke-width="${6-k}" stroke-linecap="round" opacity=".55" transform="rotate(${k*90})"/>`).join('')}
<circle r="14" fill="#fff6e0" opacity=".9"/><circle r="26" fill="#ffe8c8" opacity=".25"/></g>
<g fill="#fff"><path d="M90 300l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" opacity=".9"/><path d="M340 320l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5z" opacity=".8"/></g></svg>`);
window.CDP_GALAXY_BG=`url('${galSvg}') center/cover no-repeat,radial-gradient(ellipse 70% 45% at 30% 70%,#7a2a9a66,transparent 70%),radial-gradient(ellipse 60% 40% at 70% 30%,#1a5aaa66,transparent 70%),radial-gradient(ellipse 40% 30% at 55% 55%,#d84a8a33,transparent 70%),linear-gradient(160deg,#05051a,#0a0a2a 50%,#03030c)`;
window.cdpCssCadreHtml=function(C,small){
  const cs=small?12:Math.max(16,Math.round((C.bw||6)*3));
  const st=`--bw:${small?Math.max(3,Math.round(C.bw*.6)):Math.round(C.bw*1.4)}px;--ring:${C.ring};${C.size?`--sz:${C.size};`:''}${C.glow?`--glow:${C.glow};`:''}${C.anim?`--an:${C.anim};`:''}${C.cc?`--cc:${C.cc};`:''}--cs:${cs}px`;
  const corners=C.corner?Array(4).fill(`<i>${C.corner}</i>`).join(''):'';
  const petals=C.petals?'<div class="pts">'+Array.from({length:small?3:7},(_,k)=>`<b class="pt" style="left:${8+k*13}%;animation-duration:${5+(k%3)*1.7}s;animation-delay:${-k*1.1}s">🌸</b>`).join('')+'</div>':'';
  return `<div class="cfr ${C.pixel?'pixel':''}" style="${st}"><div class="gl"></div><div class="ring"${C.size?` style="background-size:${C.size}"`:''}></div>${corners}${petals}${C.hud?`<div class="hud">${small?'':'<span>◈ SECTEUR 7 ◈</span>'}</div>`:''}</div>`;
};
})();
