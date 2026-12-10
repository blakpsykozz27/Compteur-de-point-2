/* =====================================================================
   Packs à thème de la boutique : un cadre + un fond + un avatar.
   Tout est dessiné ici (SVG / CSS), sans image de licence.
   ===================================================================== */
(function(){
"use strict";
const U=svg=>'url(\'data:image/svg+xml;utf8,'+encodeURIComponent(svg)+'\')';
const S=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const stars=(n,w,h,col,seed)=>Array.from({length:n},(_,i)=>`<circle cx="${(i*(67+seed))%w}" cy="${(i*(139+seed))%h}" r="${i%7?0.9:1.7}" fill="${col||'#fff'}" opacity="${0.35+((i*13)%6)/10}"/>`).join('');
const AV=(bg,body)=>`<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="50" fill="${bg}"/>${body}</svg>`;

const PACKS=[
/* ---------- Préhistoire ---------- */
{id:'dino',n:'Pack Ère des dinosaures',price:350,ic:'🦖',
 cadre:{n:'Os et pierre',bw:9,corner:'🦴',ring:'repeating-linear-gradient(90deg,#8a6a44 0 7px,#a88458 7px 12px,#6e5232 12px 16px,#c8a878 16px 19px)',glow:'inset 0 0 0 2px #3a2a14,inset 0 0 12px #000a,0 2px 8px #0008'},
 fond:{n:'Volcan préhistorique',bg:U(S(400,400,`<path d="M0 300 L120 150 L170 170 L230 80 L300 160 L400 120 L400 400 L0 400Z" fill="#3a1a14" opacity=".8"/>
  <path d="M215 95 L245 95 L262 70 L205 70Z" fill="#ff6a1a"/><g fill="#5a4a4a" opacity=".55"><circle cx="232" cy="52" r="16"/><circle cx="250" cy="30" r="20"/><circle cx="276" cy="12" r="24"/></g>
  <path d="M230 95 L200 200 M240 98 L262 190" stroke="#ff8a2a" stroke-width="4" opacity=".7"/>
  <g fill="#0f1a0c"><path d="M30 400 L45 300 L52 400Z"/><path d="M48 300 q-30 -10 -40 10 q25 -20 40 -6 q-10 -30 20 -32 q-25 15 -18 30 q30 -18 45 -2 q-30 -8 -40 6Z"/>
  <path d="M350 400 L362 320 L370 400Z"/><path d="M365 320 q-30 -10 -40 10 q25 -20 40 -6 q-10 -30 20 -32 q-25 15 -18 30 q30 -18 45 -2 q-30 -8 -40 6Z"/>
  <path d="M140 400 q20 -40 60 -40 q25 0 30 -25 l6 0 q-2 30 20 40 l40 20 l-30 5 l-20 -10 q-30 10 -60 10 l-10 0Z" opacity=".9"/></g>
  <g fill="#1a0a08"><path d="M80 60 l12 6 l12 -6 l-8 8 l14 4 l-18 0 z"/><path d="M320 90 l10 5 l10 -5 l-7 7 l12 3 l-15 0 z"/></g>`))+' center/cover no-repeat,linear-gradient(180deg,#ff8a3a,#d8483a 40%,#5a1a2a 75%,#1a0a10)'},
 av:{n:'Rex',svg:AV('#2a4a1a',`<path d="M18 62 q0 -32 34 -36 q30 -2 34 20 l0 12 q-6 6 -18 6 l0 8 q-20 8 -50 -10z" fill="#5ab84a"/><path d="M50 64 l36 0 q-2 8 -14 10 l-22 2z" fill="#3a8a2a"/>
  <g fill="#fff"><path d="M54 64 l3 5 l3 -5z"/><path d="M62 64 l3 5 l3 -5z"/><path d="M70 64 l3 5 l3 -5z"/><path d="M78 64 l3 4 l3 -4z"/></g><circle cx="60" cy="40" r="6" fill="#fff"/><circle cx="62" cy="40" r="3.2" fill="#1a1a1a"/>
  <g fill="#3a8a2a"><circle cx="34" cy="40" r="3"/><circle cx="28" cy="52" r="2.5"/><circle cx="42" cy="30" r="2.5"/></g><path d="M30 26 l6 -8 l4 8 l6 -9 l4 9" fill="#3a8a2a"/>`)}},
/* ---------- Cyberpunk ---------- */
{id:'cyber',n:'Pack Néon City',price:400,ic:'🌃',
 cadre:{n:'Néon City',bw:6,corner:'◢',cc:'#19e3f0',ring:'repeating-linear-gradient(135deg,#ff2fa8 0 10px,#0a0414 10px 14px,#19e3f0 14px 24px,#0a0414 24px 28px)',size:'200% 200%',glow:'0 0 12px #ff2fa8aa,inset 0 0 12px #19e3f066',anim:'cfSlide 8s linear infinite'},
 fond:{n:'Ville néon',bg:U(S(400,400,`${stars(25,400,200,'#ffb8f0',3)}
  <g fill="#0a0418">${[[0,180,40],[38,140,30],[66,200,44],[108,110,34],[140,170,50],[188,90,38],[224,150,40],[262,120,34],[294,190,46],[338,100,30],[366,160,40]].map(([x,h,w])=>`<rect x="${x}" y="${300-h}" width="${w}" height="${h+120}"/>`).join('')}</g>
  <g>${Array.from({length:70},(_,i)=>`<rect x="${(i*53)%390+4}" y="${130+(i*37)%160}" width="4" height="3" fill="${['#ff2fa8','#19e3f0','#f5e60a'][i%3]}" opacity="${.5+(i%4)/8}"/>`).join('')}</g>
  <g stroke="#ff2fa8" stroke-width="1.4" opacity=".7">${Array.from({length:9},(_,i)=>`<line x1="${200}" y1="300" x2="${-200+i*100}" y2="400"/>`).join('')}${[310,330,355,385].map(y=>`<line x1="0" y1="${y}" x2="400" y2="${y}"/>`).join('')}</g>
  <rect x="188" y="196" width="38" height="12" rx="2" fill="none" stroke="#19e3f0" stroke-width="2"/><text x="207" y="206" font-size="8" text-anchor="middle" fill="#19e3f0" font-family="monospace">2077</text>`))+' center/cover no-repeat,linear-gradient(180deg,#1a0430,#3a0a4a 50%,#0a0414)'},
 av:{n:'Runner',svg:AV('#0a0414',`<path d="M22 70 q0 -46 28 -48 q28 2 28 48z" fill="#2a2a3a"/><rect x="24" y="40" width="52" height="16" rx="7" fill="#19e3f0"/><rect x="24" y="40" width="52" height="16" rx="7" fill="none" stroke="#ff2fa8" stroke-width="2"/>
  <path d="M30 48 h40" stroke="#e0ffff" stroke-width="2" stroke-dasharray="4 3"/><path d="M34 66 h32" stroke="#ff2fa8" stroke-width="3"/><path d="M50 22 v-10" stroke="#f5e60a" stroke-width="3"/><circle cx="50" cy="10" r="3" fill="#f5e60a"/>`)}},
/* ---------- Duel de cartes (style Yu-Gi-Oh!) ---------- */
{id:'duel',n:'Pack Duel des ombres',price:400,ic:'🔺',
 cadre:{n:'Duel des ombres',bw:9,corner:'🔺',ring:'repeating-linear-gradient(90deg,#c8962c 0 4px,#ffe08a 4px 6px,#8a5a10 6px 10px,#3a1a5a 10px 18px)',glow:'0 0 14px #ffcf4a88,inset 0 0 12px #3a1a5a'},
 fond:{n:'Arène des ombres',bg:U(S(400,400,`<g fill="none" stroke="#ffcf4a" opacity=".45"><circle cx="200" cy="230" r="120" stroke-width="2"/><circle cx="200" cy="230" r="96" stroke-width="1"/>
  <path d="M200 110 L304 290 L96 290Z" stroke-width="2"/><path d="M200 350 L96 170 L304 170Z" stroke-width="1.5"/></g>
  ${[[40,60,-14],[330,50,12],[60,300,8],[320,300,-10]].map(([x,y,r])=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect width="48" height="68" rx="3" fill="#8a4a1a" stroke="#ffcf4a" stroke-width="2"/><rect x="5" y="9" width="38" height="30" fill="#3a1a5a"/><circle cx="24" cy="24" r="9" fill="#ffcf4a" opacity=".7"/><rect x="5" y="44" width="38" height="18" fill="#e8d0a0" opacity=".6"/></g>`).join('')}
  <path d="M200 190 L224 232 L176 232Z" fill="#ffcf4a" opacity=".85"/><circle cx="200" cy="218" r="5" fill="#3a1a5a"/>`))+' center/cover no-repeat,radial-gradient(circle at 50% 55%,#5a2a8a,#1a0a2a 70%)'},
 av:{n:'Duelliste',svg:AV('#2a0a4a',`<path d="M50 14 L86 78 L14 78Z" fill="#ffcf4a"/><path d="M50 14 L86 78 L50 78Z" fill="#d8a02a"/><path d="M50 34 L66 64 L34 64Z" fill="#2a0a4a"/><ellipse cx="50" cy="54" rx="9" ry="5" fill="#fff"/><circle cx="50" cy="54" r="3.5" fill="#2a0a4a"/>
  <path d="M28 86 h44" stroke="#ffcf4a" stroke-width="3"/>`)}},
/* ---------- Ninja (style Naruto) ---------- */
{id:'ninja',n:'Pack Voie du ninja',price:350,ic:'🍥',
 cadre:{n:'Voie du ninja',bw:8,corner:'✴',cc:'#ff8a1a',ring:'repeating-linear-gradient(90deg,#ff8a1a 0 10px,#1a1a1a 10px 14px,#ff8a1a 14px 18px,#2a2a2a 18px 22px)',glow:'0 0 10px #ff8a1a88,inset 0 0 0 2px #1a1a1a'},
 fond:{n:'Village au crépuscule',bg:U(S(400,400,`<circle cx="300" cy="100" r="54" fill="#ff5a3a" opacity=".85"/><path d="M0 260 L80 180 L140 230 L210 150 L290 240 L360 190 L400 230 L400 400 L0 400Z" fill="#3a1a2a"/>
  <path d="M0 320 L60 280 L120 310 L190 270 L260 320 L330 285 L400 320 L400 400 L0 400Z" fill="#1a0a14"/>
  <g fill="#1a0a14"><path d="M60 300 h60 l-8 -14 h-44z"/><rect x="72" y="300" width="36" height="24"/><path d="M250 290 h80 l-10 -16 h-60z"/><rect x="262" y="290" width="56" height="30"/><path d="M276 274 h28 l-6 -12 h-16z"/></g>
  <g fill="#7ac83a" opacity=".85">${Array.from({length:12},(_,i)=>`<path transform="translate(${(i*71)%380+10} ${(i*47)%260+20}) rotate(${i*40})" d="M0 0 q6 -8 12 0 q-6 8 -12 0z"/>`).join('')}</g>`))+' center/cover no-repeat,linear-gradient(180deg,#ffb84a,#ff6a3a 45%,#6a1a3a 80%,#2a0a1a)'},
 av:{n:'Ninja',svg:AV('#ff8a1a',`<circle cx="50" cy="54" r="30" fill="#f2c8a0"/><path d="M20 58 h60 v18 q-30 12 -60 0z" fill="#1a2a4a"/><rect x="20" y="34" width="60" height="12" rx="3" fill="#2a3a6a"/><rect x="38" y="35" width="24" height="10" rx="2" fill="#c8d0d8"/>
  <path d="M44 40 h12" stroke="#5a6070" stroke-width="2"/><circle cx="40" cy="53" r="3.5" fill="#1a1a1a"/><circle cx="60" cy="53" r="3.5" fill="#1a1a1a"/><path d="M78 40 l14 -4 l-4 8z" fill="#2a3a6a"/><path d="M30 24 l10 6 l4 -12 l8 10 l8 -10 l4 12 l10 -6 l-4 14 h-36z" fill="#f2d040"/>`)}},
/* ---------- Forge héroïque (style Flesh and Blood) ---------- */
{id:'forge',n:'Pack Forge des héros',price:400,ic:'⚔️',
 cadre:{n:'Forge des héros',bw:10,corner:'⚔',cc:'#f0cf8a',ring:'linear-gradient(135deg,#3a3a42,#8a8a96 20%,#3a3a42 40%,#a8a8b4 60%,#2a2a32 80%,#7a7a86)',glow:'inset 0 0 0 2px #c8962c,0 0 12px #ff6a1a55'},
 fond:{n:'Forge ardente',bg:U(S(400,400,`<path d="M110 300 h180 l-20 -30 h-140z" fill="#1a1414"/><path d="M150 270 h100 v-24 h50 l-20 -14 h-150 l-20 14 h40z" fill="#2a2222"/>
  <path d="M200 160 L208 240 L192 240Z" fill="#c8c8d0"/><rect x="186" y="238" width="28" height="6" fill="#8a6a2a"/><rect x="196" y="244" width="8" height="18" fill="#5a3a1a"/>
  <g fill="#ffb02e">${Array.from({length:30},(_,i)=>`<circle cx="${(i*61)%400}" cy="${(i*43)%260+40}" r="${1+(i%3)}" opacity="${.4+(i%5)/8}"/>`).join('')}</g>
  <path d="M0 400 L0 340 q60 -30 100 0 q50 -40 100 0 q50 -30 100 0 q50 -30 100 0 L400 400Z" fill="#ff5a1a" opacity=".55"/>`))+' center/cover no-repeat,radial-gradient(ellipse at 50% 85%,#ff6a1a,#5a1a0a 45%,#1a0a08 80%)'},
 av:{n:'Chevalier',svg:AV('#3a1a0a',`<path d="M24 80 q-2 -50 26 -58 q28 8 26 58z" fill="#9aa0aa"/><path d="M50 22 q28 8 26 58 l-26 0z" fill="#7a808a"/><rect x="28" y="46" width="44" height="6" rx="2" fill="#1a1a1a"/><rect x="47" y="52" width="6" height="18" fill="#1a1a1a"/>
  <path d="M50 22 q6 -14 22 -12 q-10 4 -14 16z" fill="#c8302a"/><path d="M24 80 h52" stroke="#c8962c" stroke-width="4"/>`)}},
/* ---------- Magie féerique ---------- */
{id:'feerie',n:'Pack Magie féerique',price:350,ic:'✨',
 cadre:{n:'Poussière de fée',bw:7,corner:'✨',ring:'linear-gradient(135deg,#ffd6f0,#c8a8ff 30%,#fff2b0 55%,#a8d8ff 80%,#ffc8e8)',size:'300% 300%',glow:'0 0 14px #ffc8f0aa,inset 0 0 12px #ffffff66',anim:'cfSlide 10s linear infinite'},
 fond:{n:'Nuit enchantée',bg:U(S(400,400,`${stars(70,400,400,'#fff8d8',11)}<path d="M300 70 a42 42 0 1 0 30 70 a34 34 0 1 1 -30 -70z" fill="#fff4c8"/>
  <path d="M-10 330 C80 250 160 360 240 280 S380 240 420 200" fill="none" stroke="#ffe8a8" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round" opacity=".9"/>
  <path d="M-10 345 C80 265 160 375 240 295 S380 255 420 215" fill="none" stroke="#f8c8ff" stroke-width="2" stroke-dasharray="1 12" stroke-linecap="round" opacity=".8"/>
  <g fill="#fff">${[[80,90],[160,160],[60,220],[350,260],[260,120]].map(([x,y])=>`<path d="M${x} ${y-8}l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z"/>`).join('')}</g>
  <g fill="#3a2a6a" opacity=".9"><path d="M0 400 v-50 q40 -20 70 0 q40 -30 90 0 q50 -20 90 0 q40 -25 80 0 q40 -15 70 0 v50z"/></g>`))+' center/cover no-repeat,linear-gradient(180deg,#1a1a5a,#4a2a8a 55%,#8a4aaa)'},
 av:{n:'Baguette',svg:AV('#4a2a8a',`<path d="M30 78 L60 40" stroke="#f2e6c8" stroke-width="6" stroke-linecap="round"/><path d="M30 78 L42 63" stroke="#c8a060" stroke-width="6" stroke-linecap="round"/>
  <path d="M66 16 l5 13 14 1 -11 9 4 14 -12 -8 -12 8 4 -14 -11 -9 14 -1z" fill="#ffe27a"/><g fill="#fff"><circle cx="40" cy="30" r="2"/><circle cx="80" cy="56" r="2.5"/><circle cx="24" cy="46" r="1.6"/><circle cx="74" cy="76" r="1.6"/></g>`)}},
/* ---------- Mana des cinq couleurs (style MTG 1) ---------- */
{id:'mana',n:'Pack Cinq couleurs',price:450,ic:'🔮',
 cadre:{n:'Cinq couleurs',bw:8,ring:'conic-gradient(from var(--cfa,0deg),#f6ecc8 0 20%,#3a8ad8 20% 40%,#2a1a2a 40% 60%,#d83a2a 60% 80%,#3aa84a 80% 100%)',glow:'0 0 12px #ffffff44,inset 0 0 0 2px #0a0a0a',anim:'cfSpin 30s linear infinite'},
 fond:{n:'Convergence',bg:U(S(400,400,`<g fill="none" stroke="#e8d8b0" opacity=".35"><circle cx="200" cy="200" r="130" stroke-width="2"/><circle cx="200" cy="200" r="104"/><path d="M200 80 L314 283 L86 283Z"/></g>
  ${[['#f6ecc8',0],['#3a8ad8',72],['#3a2a3a',144],['#d83a2a',216],['#3aa84a',288]].map(([c,a])=>{const x=200+130*Math.sin(a*Math.PI/180),y=200-130*Math.cos(a*Math.PI/180);return `<circle cx="${x}" cy="${y}" r="26" fill="${c}" opacity=".9"/><circle cx="${x}" cy="${y}" r="34" fill="${c}" opacity=".25"/><line x1="200" y1="200" x2="${x}" y2="${y}" stroke="${c}" stroke-width="3" opacity=".5"/>`}).join('')}
  <circle cx="200" cy="200" r="20" fill="#fff8e0" opacity=".9"/><circle cx="200" cy="200" r="34" fill="#fff8e0" opacity=".2"/>`))+' center/cover no-repeat,radial-gradient(circle at 50% 50%,#2a2a3a,#0a0a12 75%)'},
 av:{n:'Orbe',svg:AV('#14141e',`<circle cx="50" cy="48" r="28" fill="#6a4ad8"/><path d="M50 20 a28 28 0 0 1 0 56z" fill="#4a2ab8"/><circle cx="40" cy="38" r="8" fill="#c8b8ff" opacity=".7"/>
  <g>${['#f6ecc8','#3a8ad8','#3a2a3a','#d83a2a','#3aa84a'].map((c,i)=>`<circle cx="${22+i*14}" cy="86" r="5" fill="${c}" stroke="#000" stroke-width="1"/>`).join('')}</g>`)}},
/* ---------- Grimoire arcanique (style MTG 2) ---------- */
{id:'grimoire',n:'Pack Grimoire ancien',price:450,ic:'📜',
 cadre:{n:'Grimoire ancien',bw:11,corner:'❖',cc:'#e8c878',ring:'repeating-linear-gradient(45deg,#3a2414 0 6px,#4a2e18 6px 12px),linear-gradient(#5a3a1e,#2a1a0c)',glow:'inset 0 0 0 2px #c8a050,inset 0 0 0 5px #2a1a0c,inset 0 0 0 6px #c8a05088,0 2px 10px #000a'},
 fond:{n:'Parchemin des arcanes',bg:U(S(400,400,`<g fill="none" stroke="#5a3a1a" opacity=".55"><circle cx="200" cy="200" r="140" stroke-width="2"/><circle cx="200" cy="200" r="118"/><path d="M200 60 L321 270 L79 270Z M200 340 L79 130 L321 130Z"/></g>
  <g fill="#5a3a1a" opacity=".55" font-family="serif" font-size="18">${['ᚠ','ᚢ','ᚦ','ᚨ','ᚱ','ᚲ','ᚷ','ᚹ','ᚺ','ᚾ','ᛁ','ᛃ'].map((r,i)=>{const a=i*30*Math.PI/180;return `<text x="${200+129*Math.cos(a)-5}" y="${200+129*Math.sin(a)+6}">${r}</text>`}).join('')}</g>
  <g opacity=".5"><path d="M20 30 q30 -10 60 4 M20 46 q40 -8 70 2 M20 62 q35 -6 50 0" stroke="#5a3a1a" fill="none"/><path d="M310 350 q30 -10 60 4 M300 366 q40 -8 70 2" stroke="#5a3a1a" fill="none"/></g>
  <g>${[[40,330],[360,60]].map(([x,y])=>`<rect x="${x-5}" y="${y}" width="10" height="26" fill="#f2e6c8"/><path d="M${x} ${y-14} q6 8 0 14 q-6 -6 0 -14z" fill="#ffb02e"/>`).join('')}</g>`))+' center/cover no-repeat,radial-gradient(ellipse at 50% 45%,#f2e0b8,#d8bc88 60%,#8a6a3a)'},
 av:{n:'Grimoire',svg:AV('#3a2414',`<path d="M18 30 q16 -6 32 4 v46 q-16 -10 -32 -4z" fill="#f2e6c8"/><path d="M82 30 q-16 -6 -32 4 v46 q16 -10 32 -4z" fill="#e8d8b0"/><path d="M50 34 v46" stroke="#8a6a3a" stroke-width="2"/>
  <g stroke="#8a6a3a" stroke-width="1.5"><path d="M24 40 h20 M24 48 h18 M24 56 h20"/><path d="M58 40 h18 M58 48 h16"/></g><circle cx="66" cy="60" r="6" fill="none" stroke="#7a4ae0" stroke-width="2"/><path d="M50 22 l3 6 6 1 -5 4 2 6 -6 -3 -6 3 2 -6 -5 -4 6 -1z" fill="#ffd54a"/>`)}}
];
/* ---------- Packs à fond animé (SVG animé) ---------- */
const A=(d,extra)=>`dur="${d}s" repeatCount="indefinite"${extra?' '+extra:''}`;
PACKS.push(
/* ---------- Voitures ---------- */
{id:'auto',n:'Pack Course de nuit',price:450,ic:'🏎️',animated:1,
 cadre:{n:'Damier de course',bw:8,corner:'🏁',ring:'repeating-conic-gradient(#111 0 25%,#f4f4f4 0 50%) 0 0/12px 12px',glow:'0 0 12px #ff3b3b77,inset 0 0 0 2px #ff3b3b'},
 fond:{n:'Autoroute de nuit (animé)',bg:U(S(400,400,`${stars(20,400,150,'#fff',5)}
  <g fill="#0a0a1a">${[[0,90,40],[36,60,30],[62,110,44],[104,70,30],[132,95,42],[170,55,30],[198,100,40],[236,75,34],[268,110,44],[310,65,30],[338,90,40],[374,70,30]].map(([x,h,w])=>`<rect x="${x}" y="${200-h}" width="${w}" height="${h}"/>`).join('')}</g>
  <g fill="#ffd23b">${Array.from({length:40},(_,i)=>`<rect x="${(i*41)%396}" y="${120+(i*23)%75}" width="3" height="3" opacity=".7"><animate attributeName="opacity" values=".2;.9;.2" ${A(2+(i%4))} begin="${(i%7)/3}s"/></rect>`).join('')}</g>
  <path d="M0 200 L400 200 L400 400 L0 400Z" fill="#14141e"/><path d="M190 200 L210 200 L400 400 L0 400Z" fill="#22222e"/>
  <path d="M200 200 L200 400" stroke="#ffd23b" stroke-width="6" stroke-dasharray="20 24"><animate attributeName="stroke-dashoffset" from="0" to="-44" ${A(.6)}/></path>
  <g><path d="M-80 330 l40 -14 l50 0 l26 14 l14 0 l0 16 l-140 0z" fill="#d82a2a"/><circle cx="-50" cy="348" r="9" fill="#111"/><circle cx="20" cy="348" r="9" fill="#111"/><rect x="40" y="332" width="14" height="5" fill="#ffe27a"/>
   <animateTransform attributeName="transform" type="translate" values="-100 0;560 0" ${A(3.2)}/></g>
  <g><path d="M480 290 l-30 -10 l-40 0 l-20 10 l-10 0 l0 12 l100 0z" fill="#2a7ad8"/><circle cx="455" cy="304" r="7" fill="#111"/><circle cx="405" cy="304" r="7" fill="#111"/><rect x="372" y="290" width="10" height="4" fill="#ff3b3b"/>
   <animateTransform attributeName="transform" type="translate" values="80 0;-560 0" ${A(4.4)} begin="1s"/></g>`))+' center/cover no-repeat,linear-gradient(180deg,#0a0a2a,#3a1a4a 45%,#14141e)'},
 av:{n:'Bolide',svg:AV('#14141e',`<path d="M14 66 q4 -20 20 -24 l32 0 q16 4 20 24z" fill="#d82a2a"/><path d="M30 44 l6 -12 h28 l6 12z" fill="#5ad0ff"/><rect x="12" y="62" width="76" height="12" rx="4" fill="#b81a1a"/>
  <circle cx="24" cy="68" r="5" fill="#ffe27a"/><circle cx="76" cy="68" r="5" fill="#ffe27a"/><rect x="18" y="74" width="12" height="10" rx="2" fill="#111"/><rect x="70" y="74" width="12" height="10" rx="2" fill="#111"/><rect x="40" y="64" width="20" height="5" fill="#222"/>`)}},
/* ---------- Espace ---------- */
{id:'espace',n:'Pack Odyssée spatiale',price:450,ic:'🚀',animated:1,
 cadre:{n:'Hublot',bw:10,corner:'🔩',ring:'linear-gradient(135deg,#c8ccd8,#6a7080 30%,#e8ecf4 50%,#5a606e 70%,#b8bcc8)',glow:'inset 0 0 0 3px #2a2e3a,inset 0 0 18px #4ad8ff55'},
 fond:{n:'Voyage interstellaire (animé)',bg:U(S(400,400,`<g>${stars(60,400,400,'#fff',2)}<animateTransform attributeName="transform" type="translate" values="0 0;-400 0" ${A(40)}/></g>
  <g transform="translate(400 0)">${stars(60,400,400,'#fff',2)}<animateTransform attributeName="transform" type="translate" values="400 0;0 0" ${A(40)}/></g>
  <g transform="translate(290 120)"><circle r="46" fill="#d8783a"/><path d="M-46 0 a46 46 0 0 0 92 0z" fill="#a8502a"/><circle cx="-14" cy="-12" r="8" fill="#e89a5a"/>
   <g><ellipse rx="80" ry="16" fill="none" stroke="#f2d8a8" stroke-width="5" opacity=".8"/><animateTransform attributeName="transform" type="rotate" values="-20;-8;-20" ${A(10)}/></g></g>
  <line x1="0" y1="0" x2="60" y2="20" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.05;.12;1" ${A(6)}/>
   <animateTransform attributeName="transform" type="translate" values="40 60;300 140;300 140" keyTimes="0;.12;1" ${A(6)}/></line>
  <g><path d="M0 -22 q10 10 10 30 l-20 0 q0 -20 10 -30z" fill="#e8ecf4"/><circle cy="-2" r="4" fill="#4ad8ff"/><path d="M-10 8 l-6 10 l6 -2z M10 8 l6 10 l-6 -2z" fill="#d82a2a"/>
   <path d="M-6 9 q6 16 12 0z" fill="#ffb02e"><animate attributeName="d" values="M-6 9 q6 16 12 0z;M-6 9 q6 26 12 0z;M-6 9 q6 16 12 0z" ${A(.3)}/></path>
   <animateTransform attributeName="transform" type="translate" values="90 330;130 260;90 330" ${A(7)}/></g>`))+' center/cover no-repeat,radial-gradient(ellipse at 30% 70%,#2a1a5a,transparent 60%),linear-gradient(160deg,#05051a,#0a0a2a 50%,#000)'},
 av:{n:'Astronaute',svg:AV('#0a0a2a',`<circle cx="50" cy="48" r="30" fill="#e8ecf4"/><rect x="28" y="36" width="44" height="26" rx="12" fill="#1a2a4a"/><path d="M34 42 q8 -6 18 -2" stroke="#8ad8ff" stroke-width="3" fill="none"/><rect x="34" y="78" width="32" height="14" rx="4" fill="#c8ccd8"/><circle cx="16" cy="20" r="1.5" fill="#fff"/><circle cx="84" cy="78" r="1.5" fill="#fff"/>`)}},
/* ---------- Volcan ---------- */
{id:'volcan',n:'Pack Éruption',price:450,ic:'🌋',animated:1,
 cadre:{n:'Coulée de lave',bw:9,ring:'linear-gradient(90deg,#3a0a04,#ff3d1a,#ffb02e,#ff3d1a,#3a0a04)',size:'300% 100%',glow:'0 0 16px #ff3d1aaa,inset 0 0 14px #ff6a1a88',anim:'cfSlide 6s linear infinite',corner:'🔥'},
 fond:{n:'Volcan en éruption (animé)',bg:U(S(400,400,`<g fill="#5a4a4a">${[0,1,2].map(k=>`<circle cx="200" cy="120" r="30" opacity=".6"><animate attributeName="cy" values="130;-40" ${A(6)} begin="${k*2}s"/><animate attributeName="r" values="18;70" ${A(6)} begin="${k*2}s"/><animate attributeName="opacity" values=".7;0" ${A(6)} begin="${k*2}s"/></circle>`).join('')}</g>
  <path d="M40 400 L170 140 L230 140 L360 400Z" fill="#2a1410"/><path d="M170 140 L230 140 L215 128 L185 128Z" fill="#ff6a1a"><animate attributeName="fill" values="#ff6a1a;#ffd23b;#ff6a1a" ${A(1.4)}/></path>
  <path d="M195 140 q-10 60 -40 120 q-20 50 -60 140 l30 0 q30 -80 50 -130 q20 -60 30 -130z" fill="#ff4a1a" opacity=".9"><animate attributeName="opacity" values=".6;1;.6" ${A(2)}/></path>
  <g fill="#ffb02e">${Array.from({length:8},(_,k)=>{const dx=(k-3.5)*22;return `<circle r="${3+k%3}" cx="200" cy="134"><animate attributeName="cx" values="200;${200+dx}" ${A(1.6+(k%3)*.3)} begin="${k*.25}s"/><animate attributeName="cy" values="134;${40+(k%4)*10};${180+k*6}" ${A(1.6+(k%3)*.3)} begin="${k*.25}s"/><animate attributeName="opacity" values="1;1;0" ${A(1.6+(k%3)*.3)} begin="${k*.25}s"/></circle>`}).join('')}</g>
  <path d="M0 400 L0 360 q60 -20 100 0 q60 -26 120 0 q60 -20 100 0 q50 -18 80 0 L400 400Z" fill="#ff3d1a" opacity=".6"><animate attributeName="opacity" values=".4;.75;.4" ${A(3)}/></path>`))+' center/cover no-repeat,linear-gradient(180deg,#3a0a0a,#8a2a1a 50%,#2a0a04)'},
 av:{n:'Golem de lave',svg:AV('#2a0a04',`<path d="M22 80 q-4 -46 28 -54 q32 8 28 54z" fill="#3a2a24"/><path d="M30 40 l10 8 l-4 12 l10 10 M70 44 l-8 10 l6 10 M44 76 l8 -10 l10 6" stroke="#ff6a1a" stroke-width="3" fill="none"/><circle cx="40" cy="50" r="5" fill="#ffd23b"/><circle cx="62" cy="50" r="5" fill="#ffd23b"/><path d="M40 66 h20" stroke="#ff3d1a" stroke-width="4"/>`)}},
/* ---------- Légende sylvestre (inspiré Zelda) ---------- */
{id:'sylve',n:'Pack Légende sylvestre',price:450,ic:'🗡️',animated:1,
 cadre:{n:'Lierre ancien',bw:9,corner:'🍃',ring:'repeating-linear-gradient(45deg,#2a5a1a 0 6px,#4a8a2a 6px 10px,#5a4a2a 10px 14px)',glow:'inset 0 0 0 2px #c8a050,0 0 10px #8ad83a55'},
 fond:{n:'Forêt des fées (animé)',bg:U(S(400,400,`<g fill="#0e2a14">${[[20,120],[80,90],[150,130],[240,100],[310,120],[370,95]].map(([x,h])=>`<path d="M${x} 300 L${x-34} 300 L${x} ${300-h*2} L${x+34} 300Z"/>`).join('')}</g>
  <path d="M150 300 L150 210 q50 -50 100 0 L250 300 L232 300 L232 220 q-32 -30 -64 0 L168 300Z" fill="#5a6a5a"/><path d="M190 262 L200 200 L210 262Z" fill="#c8d8e8"/><rect x="186" y="262" width="28" height="10" fill="#5a4a3a"/>
  <path d="M0 300 h400 v100 h-400z" fill="#1a3a14"/>
  <g stroke="#3a7a2a" stroke-width="3" stroke-linecap="round">${Array.from({length:20},(_,i)=>`<path d="M${i*21} 400 q2 -20 ${i%2?4:-4} -34"><animateTransform attributeName="transform" type="rotate" values="0 ${i*21} 400;${i%2?4:-4} ${i*21} 400;0 ${i*21} 400" ${A(2.4+(i%3)*.5)}/></path>`).join('')}</g>
  <g fill="#e8ff8a">${Array.from({length:14},(_,k)=>{const x=(k*67)%380+10,y=(k*43)%220+60;return `<circle r="2.6" cx="${x}" cy="${y}"><animate attributeName="opacity" values="0;1;0" ${A(2+(k%4)*.6)} begin="${(k%5)*.4}s"/><animateTransform attributeName="transform" type="translate" values="0 0;${(k%2?12:-12)} -16;0 0" ${A(4+(k%3))}/></circle>`}).join('')}</g>`))+' center/cover no-repeat,linear-gradient(180deg,#0a1a2a,#1a3a2a 60%,#0a1a0a)'},
 av:{n:'Héros sylvestre',svg:AV('#1a3a14',`<circle cx="50" cy="56" r="22" fill="#f2c8a0"/><path d="M26 52 q4 -34 30 -34 q30 4 34 40 l-8 -6 q-6 -18 -26 -20 q-20 2 -26 20z" fill="#3a8a2a"/><path d="M84 54 l14 22 l-16 -10z" fill="#3a8a2a"/><path d="M28 52 q2 -8 8 -10 q-2 10 0 14z" fill="#e8c860"/><path d="M70 42 q4 6 2 14 q4 -6 2 -14z" fill="#e8c860"/><circle cx="42" cy="58" r="2.6" fill="#2a4a8a"/><circle cx="58" cy="58" r="2.6" fill="#2a4a8a"/><path d="M28 58 l-8 -4 l6 8z M72 58 l8 -4 l-6 8z" fill="#f2c8a0"/>`)}},
/* ---------- Héros de comics (inspiré Marvel) ---------- */
{id:'comics',n:'Pack Héros de comics',price:450,ic:'💥',animated:1,
 cadre:{n:'Case de BD',bw:8,corner:'★',cc:'#ffd23b',ring:'linear-gradient(#111,#111)',glow:'inset 0 0 0 3px #ffd23b,inset 0 0 0 6px #111,0 0 0 2px #d82a2a'},
 fond:{n:'Ville des héros (animé)',bg:U(S(400,400,`<defs><pattern id="ht" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="2.2" fill="#ffffff" opacity=".18"/></pattern></defs><rect width="400" height="400" fill="url(#ht)"/>
  <g opacity=".5"><path d="M200 400 L140 0 L260 0Z" fill="#fff8b0"><animateTransform attributeName="transform" type="rotate" values="-25 200 400;25 200 400;-25 200 400" ${A(8)}/></path></g>
  <g fill="#1a1a3a">${[[0,140,50],[46,200,40],[82,160,50],[128,240,44],[168,180,52],[216,260,40],[252,170,50],[298,220,46],[340,150,60]].map(([x,h,w])=>`<rect x="${x}" y="${400-h}" width="${w}" height="${h}"/>`).join('')}</g>
  ${[['POW!',90,110,'#ffd23b','#d82a2a',0],['BAM!',300,90,'#4ad8ff','#1a3aaa',1.3],['ZAP!',250,230,'#ff5ad8','#6a1a8a',2.6]].map(([t,x,y,c,c2,b])=>`<g transform="translate(${x} ${y})"><g><path d="M0 -44 L12 -18 L42 -26 L24 0 L44 22 L14 20 L4 46 L-8 20 L-40 30 L-22 4 L-44 -16 L-14 -16Z" fill="${c}" stroke="#111" stroke-width="3"/><text y="8" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-size="20" fill="${c2}" stroke="#111" stroke-width="1">${t}</text>
   <animateTransform attributeName="transform" type="scale" values="0;1.15;1;1;0;0" keyTimes="0;.06;.1;.3;.36;1" ${A(4)} begin="${b}s"/></g></g>`).join('')}`))+' center/cover no-repeat,linear-gradient(180deg,#d82a2a,#8a1a6a 50%,#1a1a3a)'},
 av:{n:'Super-héros',svg:AV('#d82a2a',`<circle cx="50" cy="52" r="26" fill="#f2c8a0"/><path d="M24 48 q0 -28 26 -28 q26 0 26 28 l-6 -2 q-4 -16 -20 -16 q-16 0 -20 16z" fill="#1a3aaa"/><path d="M26 44 h48 v10 q-24 6 -48 0z" fill="#1a3aaa"/><path d="M34 48 q6 -4 12 0 q-6 4 -12 0z M54 48 q6 -4 12 0 q-6 4 -12 0z" fill="#fff"/><path d="M42 66 q8 5 16 0" stroke="#7a3a2a" stroke-width="2.5" fill="none"/><path d="M44 18 l6 -8 l6 8z" fill="#ffd23b"/>`)}},
/* ---------- Clair de lune ---------- */
{id:'lune',n:'Pack Clair de lune',price:450,ic:'🌙',animated:1,
 cadre:{n:'Argent lunaire',bw:8,corner:'☾',cc:'#e8f0ff',ring:'linear-gradient(135deg,#8a9ab8,#e8f0ff 25%,#6a7a98 50%,#f4f8ff 75%,#8a9ab8)',size:'300% 300%',glow:'0 0 14px #c8d8ff88,inset 0 0 12px #c8d8ff55',anim:'cfSlide 16s linear infinite'},
 fond:{n:'Nuit de pleine lune (animé)',bg:U(S(400,400,`<g fill="#fff">${Array.from({length:50},(_,i)=>`<circle cx="${(i*79)%400}" cy="${(i*31)%220}" r="${i%6?0.9:1.6}"><animate attributeName="opacity" values=".2;1;.2" ${A(2+(i%5)*.7)} begin="${(i%7)*.3}s"/></circle>`).join('')}</g>
  <circle cx="230" cy="130" r="80" fill="#f4f0d8" opacity=".15"><animate attributeName="r" values="76;92;76" ${A(5)}/></circle>
  <circle cx="230" cy="130" r="58" fill="#f4f0d8"/><g fill="#d8d2b0"><circle cx="210" cy="112" r="10"/><circle cx="248" cy="150" r="13"/><circle cx="252" cy="108" r="6"/><circle cx="214" cy="156" r="5"/></g>
  ${[[60,90,24],[300,60,32],[180,200,40]].map(([y,w,d],k)=>`<g fill="#c8d0e8" opacity=".55"><ellipse cx="0" cy="${y}" rx="${w}" ry="14"/><ellipse cx="${w*.6}" cy="${y-8}" rx="${w*.6}" ry="12"/><animateTransform attributeName="transform" type="translate" values="-160 0;560 0" ${A(d)} begin="${-k*9}s"/></g>`).join('')}
  <path d="M0 300 h400 v100 h-400z" fill="#0a1430"/><g stroke="#f4f0d8" stroke-width="3" stroke-linecap="round" opacity=".7">${[310,326,342,360,378].map((y,k)=>`<line x1="${230-30+k*3}" y1="${y}" x2="${230+30-k*3}" y2="${y}"><animate attributeName="x1" values="${230-30+k*3};${230-40+k*3};${230-30+k*3}" ${A(2+k*.3)}/></line>`).join('')}</g>
  <path d="M0 300 L60 260 L120 290 L170 268 L230 300Z" fill="#06102a"/>`))+' center/cover no-repeat,linear-gradient(180deg,#0a1440,#1a2a5a 60%,#0a1430)'},
 av:{n:'Lune',svg:AV('#0a1440',`<path d="M62 18 a32 32 0 1 0 20 52 a26 26 0 1 1 -20 -52z" fill="#f4f0d8"/><circle cx="42" cy="44" r="3" fill="#d8d2b0"/><circle cx="36" cy="62" r="4.5" fill="#d8d2b0"/><g fill="#fff"><circle cx="76" cy="26" r="1.6"/><circle cx="82" cy="48" r="1.2"/><circle cx="20" cy="22" r="1.2"/></g>`)}}
);
/* Animation des points de vie, son de victoire et son de défaite propres à chaque pack */
const EXTRA={
  dino:{an:{n:'Pas de dino',up:['🦖','🌿','🥚'],down:['🦴','🌋','💥']},
    win:{w:'sawtooth',seq:[[196,.18],[247,.18],[294,.18],[392,.5]],fx:'roar'},lose:{w:'sawtooth',seq:[[220,.3],[175,.3],[131,.7]],fx:'rumble'}},
  cyber:{an:{n:'Glitch néon',up:['⚡','💾','🟪'],down:['📛','⚠️','🟥']},
    win:{w:'square',seq:[[523,.09],[659,.09],[784,.09],[1047,.09],[784,.09],[1047,.35]],fx:'zap'},lose:{w:'square',seq:[[440,.12],[415,.12],[392,.12],[110,.6]],fx:'glitch'}},
  duel:{an:{n:'Cartes volantes',up:['🃏','✨','🔺'],down:['🃏','💢','🌀']},
    win:{w:'triangle',seq:[[392,.15],[523,.15],[659,.15],[784,.6]],fx:'chime'},lose:{w:'triangle',seq:[[392,.25],[370,.25],[311,.7]],fx:'gong'}},
  ninja:{an:{n:'Shurikens',up:['🍃','🍥','✴️'],down:['✴️','💨','🗡️']},
    win:{w:'sine',seq:[[587,.12],[659,.12],[880,.12],[988,.5]],fx:'swish'},lose:{w:'sine',seq:[[494,.25],[440,.25],[330,.7]],fx:'swish'}},
  forge:{an:{n:'Étincelles de forge',up:['🔥','✨','🛡️'],down:['⚔️','💥','🔥']},
    win:{w:'sawtooth',seq:[[262,.2],[330,.2],[392,.2],[523,.6]],fx:'anvil'},lose:{w:'sawtooth',seq:[[262,.3],[233,.3],[196,.8]],fx:'anvil'}},
  feerie:{an:{n:'Poussière de fée',up:['✨','🌟','💖'],down:['💫','🌙','🫧']},
    win:{w:'sine',seq:[[784,.1],[988,.1],[1175,.1],[1568,.1],[1319,.1],[1568,.6]],fx:'sparkle'},lose:{w:'sine',seq:[[988,.2],[880,.2],[740,.2],[587,.7]],fx:'sparkle'}},
  mana:{an:{n:'Orbes de mana',up:['⚪','🔵','🟢'],down:['⚫','🔴','💢']},
    win:{w:'triangle',seq:[[330,.14],[392,.14],[494,.14],[659,.14],[988,.6]],fx:'chime'},lose:{w:'triangle',seq:[[330,.25],[311,.25],[247,.8]],fx:'rumble'}},
  auto:{an:{n:'Turbo',up:['🏎️','💨','🏁'],down:['💥','🛞','💨']},
    win:{w:'sawtooth',seq:[[220,.1],[330,.1],[440,.1],[660,.5]],fx:'zap'},lose:{w:'sawtooth',seq:[[330,.2],[220,.2],[110,.7]],fx:'rumble'}},
  espace:{an:{n:'Météores',up:['🚀','⭐','🪐'],down:['☄️','🌑','💫']},
    win:{w:'sine',seq:[[440,.12],[660,.12],[880,.12],[1320,.6]],fx:'sparkle'},lose:{w:'sine',seq:[[660,.3],[440,.3],[220,.8]],fx:'rumble'}},
  volcan:{an:{n:'Projections de lave',up:['🔥','🌋','✨'],down:['☄️','💥','🔥']},
    win:{w:'sawtooth',seq:[[196,.2],[294,.2],[392,.6]],fx:'roar'},lose:{w:'sawtooth',seq:[[196,.3],[147,.3],[98,.9]],fx:'rumble'}},
  sylve:{an:{n:'Lucioles',up:['🧚','💚','✨'],down:['🍂','💔','🍃']},
    win:{w:'triangle',seq:[[392,.12],[440,.12],[494,.12],[523,.12],[659,.12],[784,.5]],fx:'sparkle'},lose:{w:'triangle',seq:[[523,.22],[494,.22],[440,.22],[392,.7]],fx:'pages'}},
  comics:{an:{n:'Onomatopées',up:['💥','⭐','💪'],down:['💢','💫','🤕']},
    win:{w:'square',seq:[[392,.12],[392,.12],[523,.5]],fx:'zap'},lose:{w:'square',seq:[[392,.2],[370,.2],[349,.2],[330,.7]],fx:'glitch'}},
  lune:{an:{n:'Poussière d\'étoiles',up:['🌙','⭐','✨'],down:['🌑','☁️','💤']},
    win:{w:'sine',seq:[[523,.2],[659,.2],[784,.2],[1047,.8]],fx:'chime'},lose:{w:'sine',seq:[[659,.3],[523,.3],[392,.9]],fx:'chime'}},
  grimoire:{an:{n:'Runes',up:['📜','🔮','✨'],down:['📖','🕯️','💀']},
    win:{w:'triangle',seq:[[294,.18],[440,.18],[587,.18],[880,.6]],fx:'pages'},lose:{w:'triangle',seq:[[294,.3],[277,.3],[220,.8]],fx:'pages'}}
};
let AC=null;
function packSound(o){
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){return}
  const c=AC,t0=c.currentTime;
  const tone=(f,at,d,type,v)=>{const o=c.createOscillator(),g=c.createGain(),fl=c.createBiquadFilter();o.type=type;o.frequency.value=f;fl.type='lowpass';fl.frequency.value=Math.min(8000,f*5);
    g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(v,at+.02);g.gain.setValueAtTime(v,at+d*.6);g.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(fl).connect(g).connect(c.destination);o.start(at);o.stop(at+d+.05)};
  const noise=(at,d,f,q,v,type)=>{const n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),dd=b.getChannelData(0);for(let k=0;k<n;k++)dd[k]=Math.random()*2-1;
    const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=b;fl.type=type||'bandpass';fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(v,at);g.gain.exponentialRampToValueAtTime(.0001,at+d);s.connect(fl).connect(g).connect(c.destination);s.start(at)};
  let t=t0;o.seq.forEach(([f,d])=>{tone(f,t,d+.08,o.w,.22);tone(f*2,t,d+.08,'sine',.06);t+=d});
  const e=t0+.02;
  ({roar:()=>{noise(e,.9,500,1,.35);tone(90,e,.9,'sawtooth',.18)},rumble:()=>{noise(e,1.4,180,.8,.4,'lowpass');tone(55,e,1.4,'sine',.3)},
    zap:()=>{for(let k=0;k<6;k++)noise(e+k*.07,.05,3500,2,.25)},glitch:()=>{for(let k=0;k<8;k++)tone(200+Math.random()*1800,e+k*.06,.05,'square',.12)},
    chime:()=>{[1568,2093,2637].forEach((f,k)=>tone(f,t-.1+k*.06,.9,'sine',.08))},gong:()=>{tone(98,e,2,'sine',.3);tone(147,e,1.6,'sine',.12);noise(e,.4,800,1,.15)},
    swish:()=>{noise(e,.25,2500,1.5,.3);noise(e+.25,.2,3500,1.5,.2)},anvil:()=>{[0,.32].forEach(d=>{tone(1760,e+d,.5,'triangle',.15);tone(2637,e+d,.35,'sine',.08);noise(e+d,.08,5000,1,.3)})},
    sparkle:()=>{for(let k=0;k<12;k++)tone(1800+Math.random()*2400,e+k*.07,.2,'sine',.05)},pages:()=>{for(let k=0;k<4;k++)noise(e+k*.12,.12,1800,.7,.2)}})[o.fx]();
}
PACKS.forEach(P=>{const X=EXTRA[P.id];if(!X)return;P.an=X.an;P.win=()=>packSound(X.win);P.lose=()=>packSound(X.lose)});
const SN=window.CDP_SND;
if(SN)PACKS.forEach(P=>{if(!P.win)return;
  if(SN.sw&&!SN.sw.some(x=>x.id==='pk_'+P.id))SN.sw.push({id:'pk_'+P.id,n:P.cadre.n+' '+P.ic,f:P.win});
  if(SN.sl&&!SN.sl.some(x=>x.id==='pk_'+P.id))SN.sl.push({id:'pk_'+P.id,n:P.cadre.n+' '+P.ic,f:P.lose})});
window.CDP_PACK_ANIMS={};PACKS.forEach(P=>{if(P.an)window.CDP_PACK_ANIMS['pk_'+P.id]=P.an});
/* Police des chiffres propre à chaque pack (polices libres incluses dans l'appli) */
const NB={dino:{n:'Pierre taillée',css:'color:#f2d8a8!important;-webkit-text-stroke:2px #4a2a14;text-shadow:0 4px 0 #2a1a0a,0 0 14px #ff6a1a66!important'},
  cyber:{n:'Pixel néon',css:'color:#e8fbff!important;text-shadow:0 0 6px #19e3f0,0 0 16px #ff2fa8,2px 0 #ff2fa8,-2px 0 #19e3f0!important;letter-spacing:.02em'},
  duel:{n:'Hiéroglyphe doré',css:'color:#ffe08a!important;text-shadow:0 2px 0 #8a5a10,0 0 16px #ffcf4a99,0 0 2px #3a1a5a!important'},
  ninja:{n:'Coup de pinceau',css:'color:#fff3e0!important;-webkit-text-stroke:2px #1a1a1a;text-shadow:4px 4px 0 #ff8a1a!important'},
  forge:{n:'Acier forgé',css:'color:#d8dce4!important;-webkit-text-stroke:1.5px #3a3a42;text-shadow:0 3px 0 #5a5a66,0 0 18px #ff6a1a88!important'},
  feerie:{n:'Plume enchantée',css:'color:#fff0fb!important;text-shadow:0 0 10px #ffb8f0,0 0 22px #c8a8ff!important'},
  mana:{n:'Antique',css:'color:#f6ecc8!important;text-shadow:-3px 0 #3a8ad8,3px 0 #d83a2a,0 3px #3aa84a,0 -3px #2a1a2a!important'},
  auto:{n:'Turbo',file:'ninja',css:'color:#fff!important;-webkit-text-stroke:2px #111;text-shadow:5px 3px 0 #d82a2a,0 0 14px #ffd23b88!important;font-style:italic'},
  espace:{n:'Station orbitale',file:'cyber',css:'color:#e8ecf4!important;text-shadow:0 0 8px #4ad8ff,0 0 18px #8a5aff!important'},
  volcan:{n:'Magma',file:'dino',css:'color:#ffd23b!important;-webkit-text-stroke:2px #5a0a04;text-shadow:0 0 12px #ff3d1a,0 0 26px #ff6a1a!important'},
  sylve:{n:'Runes sylvestres',file:'duel',css:'color:#e8ffc8!important;text-shadow:0 2px 0 #2a5a1a,0 0 14px #8ad83a!important'},
  comics:{n:'Bulle de BD',file:'dino',css:'color:#ffd23b!important;-webkit-text-stroke:3px #111;text-shadow:4px 4px 0 #d82a2a!important'},
  lune:{n:'Argent lunaire',file:'feerie',css:'color:#f4f0d8!important;text-shadow:0 0 10px #c8d8ff,0 0 24px #8a9ab8!important'},
  grimoire:{n:'Encre ancienne',css:'color:#3a2414!important;text-shadow:0 0 1px #3a2414,0 1px 0 #f2e0b8,0 0 12px #f2e0b8!important;font-style:italic;font-weight:700'}};
(function(){let css='';Object.entries(NB).forEach(([id,x])=>{css+=`@font-face{font-family:'pk_${id}';src:url(fonts/pk_${x.file||id}.otf);font-display:block}
.inner.nbs-pk_${id} .life,.nbprev.nbs-pk_${id} b{font-family:'pk_${id}',serif!important;${x.css}}`});
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)})();
PACKS.forEach(P=>{if(NB[P.id])P.nb=NB[P.id].n});
window.CDP_PACK_NUMS=Object.fromEntries(PACKS.filter(P=>P.nb).map(P=>['pk_'+P.id,P.nb]));
const AN=window.CDP_ANIMS;if(AN)Object.entries(window.CDP_PACK_ANIMS).forEach(([id,a])=>{if(!AN.some(x=>x.id===id))AN.push({id,n:a.n})});
const NU=window.CDP_NUMS;if(NU)Object.entries(window.CDP_PACK_NUMS).forEach(([id,n])=>{if(!NU.some(x=>x.id===id))NU.push({id,n})});
window.CDP_PACKS=PACKS;
/* inscrit les cadres dans la liste des cadres dessinés */
const L=window.CDP_CSS_CADRES||(window.CDP_CSS_CADRES=[]);
PACKS.forEach(p=>{if(!L.some(c=>c.id==='cf_'+p.id))L.push(Object.assign({id:'cf_'+p.id,src:'bundle',ic:p.ic},p.cadre))});
})();
