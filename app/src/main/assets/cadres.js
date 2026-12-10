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
.cfr .pt{position:absolute;top:-6%;font-size:14px;animation:cfFall linear infinite;opacity:.85}
@keyframes cfPulse{0%,100%{opacity:1}50%{opacity:.55}}
@keyframes cfSlide{from{background-position:0 0}to{background-position:300% 0}}
@keyframes cfSpin{to{--cfa:360deg}}
@keyframes cfStars{from{background-position:0 0,0 0,0 0,0 0}to{background-position:40px 40px,-60px 60px,50px -50px,0 0}}
@keyframes cfFall{0%{transform:translateY(0) rotate(0)}100%{transform:translateY(118cqh) rotate(320deg)}}
#board .inner:has(.cfr){container-type:size}
.cfprev{position:relative;height:62px;margin-top:6px;border-radius:12px;background:#ffffff10;overflow:hidden}
`;document.head.appendChild(css);
/* Fond « tableau à craie » : ardoise verte, traces d'effaceur, gribouillis à la craie */
const chalkSvg='data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="420" height="300" viewBox="0 0 420 300"><g fill="none" stroke="#f4f1e6" stroke-linecap="round" stroke-linejoin="round" opacity=".42" stroke-width="2.4">
<path d="M30 40l0 34M42 40l0 34M54 40l0 34M66 40l0 34M24 66l50-22"/><path d="M330 50l9 18 20 3-15 14 4 20-18-10-18 10 4-20-15-14 20-3z"/>
<path d="M300 220q20-30 40 0t40 0"/><path d="M60 230c10-25 40-25 50 0s-40 25-50 0z"/><path d="M180 30h30M195 15v30"/><path d="M200 250h24M240 250h-4"/>
<circle cx="140" cy="150" r="16"/><path d="M128 150h24M140 138v24" opacity=".7"/><path d="M370 160l20-20M370 140l20 20"/></g>
<g fill="#f4f1e6" opacity=".35" font-family="Comic Sans MS,Marker Felt,cursive" font-size="22"><text x="250" y="130">+1</text><text x="90" y="120">GG</text><text x="40" y="285" font-size="16">x2</text></g></svg>`);
window.CDP_CHALK_BG=`url('${chalkSvg}') center/420px 300px,radial-gradient(ellipse at 25% 30%,#ffffff1c,transparent 45%),radial-gradient(ellipse at 75% 70%,#ffffff14,transparent 40%),radial-gradient(ellipse 60% 18% at 50% 55%,#ffffff0e,transparent 70%),linear-gradient(160deg,#2f4a3a,#24392c 50%,#1d3125)`;
window.cdpCssCadreHtml=function(C,small){
  const cs=small?12:Math.max(16,Math.round((C.bw||6)*3));
  const st=`--bw:${small?Math.max(3,Math.round(C.bw*.6)):Math.round(C.bw*1.4)}px;--ring:${C.ring};${C.size?`--sz:${C.size};`:''}${C.glow?`--glow:${C.glow};`:''}${C.anim?`--an:${C.anim};`:''}${C.cc?`--cc:${C.cc};`:''}--cs:${cs}px`;
  const corners=C.corner?Array(4).fill(`<i>${C.corner}</i>`).join(''):'';
  const petals=C.petals?Array.from({length:small?3:7},(_,k)=>`<b class="pt" style="left:${8+k*13}%;animation-duration:${5+(k%3)*1.7}s;animation-delay:${-k*1.1}s">🌸</b>`).join(''):'';
  return `<div class="cfr ${C.pixel?'pixel':''}" style="${st}"><div class="gl"></div><div class="ring"${C.size?` style="background-size:${C.size}"`:''}></div>${corners}${petals}</div>`;
};
})();
