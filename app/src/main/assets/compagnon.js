/* =====================================================================
   Compagnons animés sur les compteurs de points de vie.
   Premier compagnon : le Creeper de Noël (tête et corps animés séparément).
   Il respire au repos, tremble et clignote quand on perd des PV, saute quand
   on en gagne, danse à la victoire et explose… puis s'écroule à la défaite.
   ===================================================================== */
(function(){
"use strict";
const key=n=>String(n||'').trim().toLowerCase();
const KEY='cdp_compagnon';
const COMPS=[
  {id:'creeper',n:'Creeper de Noël',head:'cmp_creeper_head.png',body:'cmp_creeper_body.png',ratio:237/360,m3:'creeper',ratio3:.7,dead:'💥',d:'Siffle, gonfle… et explose.',
   tap:['Sss…','Sssss ?','Pas touche !','Sssss… Joyeux Noël !'],sp:'explode',hiss:true},
  {id:'vache',m3:'vache',ratio3:0.82,n:'Renne meuh',body:'cmp_vache_body.png',ratio:258/360,dead:'💨',d:'Saute en faisant sonner sa clochette.',
   tap:['Meuh ?','Meuh meuh !','Tu veux du lait ?','Meuuuh… Joyeux Noël !'],sp:'moo'},
  {id:'cochon',m3:'cochon',ratio3:1.05,n:'Cochon de Noël',body:'cmp_cochon_body.png',ratio:398/360,wide:1,dead:'💨',d:'Tourne sur lui-même, tout content.',
   tap:['Groin ?','Groin groin !','Tu as une carotte ?','Groin groin… Joyeux Noël !'],sp:'oink'},
  {id:'blaze',m3:'blaze',ratio3:0.85,n:'Blaze givré',body:'cmp_blaze_body.png',ratio:341/360,dead:'💨',d:'S\'embrase dans une gerbe de flammes.',
   tap:['Fsshh…','Attention, ça brûle !','Même givré, je chauffe.','Fshhh… Joyeux Noël !'],sp:'fire'},
  {id:'ender',m3:'ender',ratio3:0.42,n:'Enderman Père Noël',head:'cmp_ender_head.png',body:'cmp_ender_body.png',ratio:232/360,dead:'💨',d:'Se téléporte dans l\'autre coin.',
   tap:['…','Ne me regarde pas !','Un cadeau pour toi ?','Vwoop… Joyeux Noël !'],sp:'tp'},
  {id:'zombie',m3:'zombie',ratio3:0.6,n:'Zombie cool',head:'cmp_zombie_head.png',body:'cmp_zombie_body.png',ratio:242/360,dead:'💨',d:'Avance en titubant et grogne.',
   tap:['Grrr…','Uuuuh…','Trop cool pour toi.','Grraaah… Joyeux Noël !'],sp:'shamble'},
  {id:'chat',prev:'cmp_chat_shop.png',m3:'chat',ratio3:.9,n:'Chat sauveteur',body:'cmp_chat_prev3d.png',ratio:201/300,dead:'💨',d:'Accourt en sifflant dans son sifflet.',
   tap:['Miaou ?','Prrrr…','Besoin d\'aide ?','Miaou ! J\'arrive à la rescousse !'],sp:'whistle'},
  {id:'dragon',fly:1,prev:'cmp_dragon_shop.png',m3:'dragon',ratio3:1.35,wide:1,n:'Dragon rouge',body:'cmp_dragon_prev3d.png',ratio:1.1,dead:'💨',d:'Bat des ailes et crache du feu. Touche-le 3 fois de suite : il s\'envole !',
   tap:['Grrr…','Rrrooaar !','Mon trésor, n\'y touche pas.','ROOAAR… Joyeux Noël !'],sp:'dragonfire'},
  {id:'raptor',run:1,prev:'cmp_raptor_prev3d.png',m3:'raptor',ratio3:1.05,wide:1,n:'Raptor de givre',body:'cmp_raptor_prev3d.png',ratio:1,dead:'❄️',d:'Souffle glacé quand on le touche. Touche-le 3 fois de suite : il fait la course !',
   tap:['Krrr…','Skrii !','Brrr, il fait bon ici.','SKRIII… Joyeux Noël !'],sp:'frost'}
];
const LIFE={magic:1,fab:1,sw:1,ygo:1};
const lockOf=(id,name)=>(window.cdpLock&&window.cdpLock('cp',id,name))||{ok:true,d:''};
const compOf=name=>{const k=key(name);const id=k&&load(KEY,{})[k];const C=COMPS.find(c=>c.id===id);return C&&lockOf(C.id,name).ok?C:null};
function setComp(name,id){const m=load(KEY,{});if(id)m[key(name)]=id;else delete m[key(name)];store(KEY,m)}

const css=document.createElement('style');css.textContent=`
#board .inner .cmp{position:absolute;right:3%;top:3%;z-index:3;pointer-events:auto;-webkit-tap-highlight-color:transparent}
.cmp .ci{position:relative;width:100%;height:100%;transform-origin:50% 100%;animation:cmpBreath 2.8s ease-in-out infinite}
.cmp img{position:absolute;left:0;width:100%;pointer-events:none;-webkit-user-drag:none;user-select:none}
.cmp .cb{top:0;height:100%;filter:drop-shadow(0 3px 4px #0009)}
.cmp .ch{top:0;transform-origin:50% 92%;animation:cmpHead 3.6s ease-in-out infinite;filter:drop-shadow(0 2px 3px #0007)}
.cmp .fx{position:absolute;inset:-30% -40% 0 -40%;pointer-events:none;overflow:visible}
.cmp .fx i{position:absolute;font-style:normal;animation:cmpUp 1.1s ease-out forwards}
.cmp .cmpbub{position:absolute;top:50%;right:104%;width:auto;height:auto;line-height:1.2;white-space:nowrap;background:#fff;color:#1b1b1b;font-weight:800;font-size:13px;padding:5px 9px;border-radius:10px;box-shadow:0 2px 8px #0008;animation:cmpPop 1.6s ease forwards;pointer-events:none;z-index:4}
.cmp .cmpbub::after{content:'';position:absolute;right:-6px;top:50%;margin-top:-6px;border:6px solid transparent;border-right:0;border-left-color:#fff}
@keyframes cmpBreath{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-1.5%) scale(1.015,.985)}}
@keyframes cmpHead{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg) translateY(-1%)}}
@keyframes cmpUp{0%{opacity:0;transform:translateY(0) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translateY(-120%) scale(1.1)}}
@keyframes cmpPop{0%{opacity:0;transform:scale(.6)}12%{opacity:1;transform:scale(1)}80%{opacity:1}100%{opacity:0}}
/* touché */
.cmp.hurt .ci{animation:cmpShake .5s linear}
.cmp.hurt img{animation:cmpFlash .5s steps(2) }
@keyframes cmpShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-7%) rotate(-4deg)}40%{transform:translateX(6%) rotate(3deg)}60%{transform:translateX(-4%)}80%{transform:translateX(3%)}}
@keyframes cmpFlash{0%,100%{filter:none}50%{filter:brightness(2.4) saturate(.3)}}
/* gros coup : la mèche s'allume (il gonfle en clignotant en blanc) */
.cmp.fuse .ci{animation:cmpSwell 1.1s ease-in forwards}
.cmp.fuse img{animation:cmpFlash .28s steps(2) 4}
@keyframes cmpSwell{0%{transform:scale(1)}70%{transform:scale(1.16,1.12)}85%{transform:scale(1.22,1.16)}100%{transform:scale(1)}}
/* soigné : petit saut */
.cmp.heal .ci{animation:cmpJump .65s cubic-bezier(.3,.7,.4,1)}
@keyframes cmpJump{0%{transform:scale(1.08,.9)}35%{transform:translateY(-26%) scale(.95,1.06)}70%{transform:translateY(0) scale(1.08,.92)}100%{transform:none}}
/* victoire : il danse */
.cmp.win .ci{animation:cmpDance .7s ease-in-out infinite}
.cmp.win .ch{animation:cmpHeadDance .7s ease-in-out infinite}
@keyframes cmpDance{0%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-14%) rotate(-6deg)}50%{transform:translateY(0) scale(1.06,.94)}75%{transform:translateY(-14%) rotate(6deg)}}
@keyframes cmpHeadDance{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
/* défaite : il s'écroule */
.cmp.sad .ci{animation:none;transform:translateY(4%) scale(.97)}
.cmp.sad .ch{animation:none;transform:rotate(14deg) translateY(5%)}
.cmp.sad img{filter:grayscale(.55) brightness(.8)}
.cmp.ko .ci{animation:none;transform:translate(-30%,-32%) rotate(-82deg);transition:transform .6s cubic-bezier(.5,-.3,.6,1.3)}
.cmp.ko .ch{animation:none}
.cmp.ko img{filter:grayscale(.7) brightness(.75);transition:filter .6s}
.cmp.ko .ci::after{content:'💤';position:absolute;right:-20%;top:-25%;font-size:55%;transform:rotate(82deg)}
.cmp .boom{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);font-size:180%;animation:cmpBoom .9s ease-out forwards;pointer-events:none;z-index:2}
@keyframes cmpBoom{0%{opacity:1;transform:translate(-50%,-50%) scale(.3)}40%{opacity:1;transform:translate(-50%,-50%) scale(2.4)}100%{opacity:0;transform:translate(-50%,-50%) scale(3)}}
.cmp.tap .ci{animation:cmpJump .5s ease}
/* Effet 3D : calques en profondeur qui pivotent, reflet qui glisse, ombre au sol */
.cmp.d3 .ci{perspective:300px;perspective-origin:50% 40%}
.cmp.d3 .ci3{position:absolute;inset:0;transform-style:preserve-3d;animation:cmp3d 7s ease-in-out infinite}
.cmp.d3 .ci3 img{position:absolute;left:0;top:0;width:100%;height:100%;backface-visibility:hidden}
.cmp.d3 .ly{filter:drop-shadow(0 4px 5px #0008)}
.cmp.d3 .lyE{animation:cmpEnergy 2.4s ease-in-out infinite;filter:drop-shadow(0 0 4px #b8ff5a)}
.cmp.d3 .shine{position:absolute;inset:0;transform:translateZ(22px);-webkit-mask-size:100% 100%;mask-size:100% 100%;background:linear-gradient(100deg,transparent 35%,#ffffff40 48%,#eaffd060 50%,transparent 62%) 0 0/300% 100%;animation:cmpShine 5s linear infinite;pointer-events:none;mix-blend-mode:screen}
.cmp.d3 .gs{position:absolute;left:12%;right:12%;bottom:-3%;height:9%;border-radius:50%;background:radial-gradient(#000a,transparent 70%);animation:cmpGs 7s ease-in-out infinite;z-index:-1}
@keyframes cmp3d{0%,100%{transform:rotateY(-32deg) rotateX(5deg)}50%{transform:rotateY(32deg) rotateX(-4deg)}}
@keyframes cmpEnergy{0%,100%{opacity:.85}50%{opacity:1;filter:drop-shadow(0 0 7px #d8ff7a) brightness(1.2)}}
@keyframes cmpShine{0%{background-position:100% 0}100%{background-position:-50% 0}}
@keyframes cmpGs{0%,100%{transform:translateX(6%) scaleX(.9)}50%{transform:translateX(-6%) scaleX(.9)}}
.cmp.d3.ko .ci3,.cmp.d3.sad .ci3{animation:none}
.cmp.wide.ko .ci{transform:translateY(-8%) rotate(180deg);transform-origin:50% 55%}
.cmp.wide.ko .ci::after{transform:rotate(180deg);right:auto;left:-15%;top:auto;bottom:-20%}
.cmp.wide .ci{animation-duration:3.4s}
.cmp.hop2 .ci{animation:cmpJump .7s cubic-bezier(.3,.7,.4,1) 2}
.cmp.spin .ci{animation:cmpSpin 1.2s ease-in-out}
@keyframes cmpSpin{0%{transform:none}25%{transform:translateY(-15%) scaleX(-1)}50%{transform:translateY(0) scaleX(1)}75%{transform:translateY(-15%) scaleX(-1)}100%{transform:none}}
.cmp.blazeup .ci{animation:cmpBlaze 2s ease-in-out}
.cmp.blazeup img{animation:cmpGlow 2s ease-in-out}
@keyframes cmpBlaze{0%,100%{transform:none}20%{transform:translateY(-10%) scale(1.08)}40%{transform:translateY(-6%) rotate(-4deg) scale(1.12)}60%{transform:translateY(-10%) rotate(4deg) scale(1.12)}80%{transform:translateY(-4%) scale(1.05)}}
@keyframes cmpGlow{0%,100%{filter:none}30%,70%{filter:drop-shadow(0 0 10px #ff8a1a) drop-shadow(0 0 22px #ff3d1a) brightness(1.25)}}
.cmp.tpout .ci{animation:none;transform:scale(.1,1.4);opacity:0;transition:transform .35s ease-in,opacity .35s}
.cmp.tpin .ci{animation:cmpTpIn .38s ease-out}
@keyframes cmpTpIn{0%{transform:scale(.1,1.4);opacity:0}100%{transform:none;opacity:1}}
.cmp.zapup .ci{animation:cmpShake .3s linear 5}
.cmp.zapup img{animation:cmpZap 1.8s steps(6)}
@keyframes cmpZap{0%,100%{filter:none}20%,60%{filter:drop-shadow(0 0 10px #ffe94d) drop-shadow(0 0 24px #ffd000) brightness(1.5)}40%,80%{filter:brightness(1.1)}}
.cmp.natureup .ci{animation:cmpBlaze 2.1s ease-in-out}
.cmp.natureup img{animation:cmpLeaf 2.1s ease-in-out}
@keyframes cmpLeaf{0%,100%{filter:none}30%,70%{filter:drop-shadow(0 0 10px #8aff5a) drop-shadow(0 0 22px #2ac83a) brightness(1.2)}}
.cmp.walk .ci{animation:cmpWalk 2.6s ease-in-out}
.cmp.walk .ch{animation:cmpHeadDance .45s ease-in-out infinite}
@keyframes cmpWalk{0%,100%{transform:none}12%{transform:translateX(-12%) rotate(-5deg)}25%{transform:translateX(-24%) rotate(4deg)}37%{transform:translateX(-36%) rotate(-5deg)}50%{transform:translateX(-40%) rotate(3deg)}62%{transform:translateX(-30%) rotate(-5deg)}75%{transform:translateX(-18%) rotate(4deg)}87%{transform:translateX(-8%) rotate(-4deg)}}
.cmp.xpl .ci{animation:cmpFuse 1.6s ease-in forwards}
.cmp.xpl img{animation:cmpFlash .2s steps(2) 8}
@keyframes cmpFuse{0%{transform:scale(1)}60%{transform:scale(1.12,1.08)}85%{transform:scale(1.25,1.18)}100%{transform:scale(1.34,1.26)}}
.cmp.xgone .ci{animation:none;transform:scale(0);opacity:0;transition:none}
.cmp .boom.big{font-size:320%;animation-duration:1s}
.inner.cmpquake{animation:cmpQuake .6s linear}
@keyframes cmpQuake{0%,100%{translate:0 0}15%{translate:-8px 4px}30%{translate:7px -5px}45%{translate:-6px -3px}60%{translate:5px 5px}75%{translate:-3px 2px}}
.cmpick{display:flex;align-items:center;gap:12px;width:100%;margin-bottom:8px;padding:10px;border-radius:12px;border:2px solid #ffffff22;background:#ffffff0c;color:inherit;font:inherit;text-align:left}
.cmpick.on{border-color:var(--gold)}.cmpick.lock{opacity:.55}.cmpick.lock img{filter:grayscale(.8)}
.cmpick .pv{position:relative;width:52px;height:80px;flex:none}
`;document.head.appendChild(css);

/* État de chaque compagnon pendant la partie (ko, victoire…) */
let G=null,ST={};
function el(i){return document.querySelector(`#board .cell[data-p="${i}"] .inner .cmp`)}
function size(inner,C){const W=inner.offsetWidth,H=inner.offsetHeight,r=C.m3&&window.cdpModel3d?C.ratio3:C.ratio;return Math.round(Math.min(H<300?H*.32:H*.3,W*(C.wide?.3:.25)/r))}
function mount(){
  if(typeof game==='undefined'||!game||!game.players)return;
  if(G!==game){G=game;ST={}}
  game.players.forEach((p,i)=>{const C=compOf(p.name);
    document.querySelectorAll(`#board .cell[data-p="${i}"] .inner`).forEach(inner=>{
      inner.querySelectorAll('.cmp').forEach(x=>x.remove());
      if(!C)return;
      const h=size(inner,C),w=Math.round(h*(C.m3&&window.cdpModel3d?C.ratio3:C.ratio));
      inner.insertAdjacentHTML('beforeend',`<div class="cmp ${ST[i]||''} ${C.wide?'wide':''} ${C.d3?'d3':''} ${C.m3&&window.cdpModel3d?'is3d':''} c-${C.id}" data-cmp="${i}" style="width:${w}px;height:${h}px;font-size:${Math.round(h*.22)}px">
        <div class="ci">${C.m3&&window.cdpModel3d?window.cdpModel3d(C.m3,h):C.d3?`<div class="ci3"><img class="cb" src="${C.body}" alt="">${C.layers.map(([src,z,cl])=>`<img class="ly ${cl}" src="${src}" alt="" style="transform:translateZ(${Math.round(z*h/170)}px)">`).join('')}<div class="shine" style="-webkit-mask-image:url(${C.body});mask-image:url(${C.body})"></div></div>`:`<img class="cb" src="${C.body}" alt="">${C.head?`<img class="ch" src="${C.head}" alt="">`:''}`}</div>${C.d3?'<div class="gs"></div>':''}<div class="fx"></div></div>`);
      const d=inner.querySelector('.cmp');
      d.addEventListener('click',e=>{e.stopPropagation();tapped(i,C)});
      ['pointerdown','touchstart','mousedown'].forEach(ev=>d.addEventListener(ev,e=>e.stopPropagation()));
    });
  });
}
function play(i,cls,ms){const d=el(i);if(!d)return;d.classList.remove('hurt','fuse','heal','tap','hop2','spin','blazeup','walk','zapup','natureup','breath','running');void d.offsetWidth;d.classList.add(cls);clearTimeout(d._t);d._t=setTimeout(()=>d.classList.remove(cls),ms)}
function fx(i,chars,n){const d=el(i);if(!d)return;const box=d.querySelector('.fx');for(let k=0;k<n;k++){const s=document.createElement('i');s.textContent=chars[k%chars.length];
  s.style.left=(15+Math.random()*70)+'%';s.style.top=(30+Math.random()*40)+'%';s.style.fontSize=(60+Math.random()*50)+'%';s.style.animationDelay=(k*.09)+'s';box.appendChild(s);setTimeout(()=>s.remove(),1600)}}
function bubble(i,t){const d=el(i);if(!d)return;d.querySelectorAll('.cmpbub').forEach(x=>x.remove());const b=document.createElement('div');b.className='cmpbub';b.textContent=t;d.appendChild(b);setTimeout(()=>b.remove(),1700)}
/* petit sifflement quand on le touche */
let AC=null;
function hiss(){if(!load('cdp_sound_on',true))return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
  const c=AC,t=c.currentTime,n=Math.floor(c.sampleRate*.7),b=c.createBuffer(1,n,c.sampleRate),dd=b.getChannelData(0);for(let k=0;k<n;k++)dd[k]=Math.random()*2-1;
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.setValueAtTime(3500,t);f.frequency.linearRampToValueAtTime(5000,t+.6);f.Q.value=.9;
  g.gain.setValueAtTime(.01,t);g.gain.exponentialRampToValueAtTime(.25,t+.5);g.gain.exponentialRampToValueAtTime(.0001,t+.7);s.connect(f).connect(g).connect(c.destination);s.start(t)}catch(e){}}
function tapped(i,C){if(ST[i]==='ko')return;const d=el(i);if(d&&(d.classList.contains('xpl')||d.classList.contains('xpl0')))return;
  /* le dragon s'envole si on le touche 3 fois de suite */
  if(C.run&&d){const now=Date.now();d._taps=(d._taps||[]).filter(t=>now-t<1800);d._taps.push(now);if(d._taps.length>=3){d._taps=[];run(i);return}}
  if(C.fly&&d){const now=Date.now();d._taps=(d._taps||[]).filter(t=>now-t<1800);d._taps.push(now);if(d._taps.length>=3){d._taps=[];fly(i);return}}
  const line=C.tap[Math.floor(Math.random()*C.tap.length)];vibrate(6);bubble(i,line);
  if(line===C.tap[C.tap.length-1]&&SP[C.sp]){SP[C.sp](i,C);return}
  play(i,'tap',520);if(C.hiss)hiss()}
/* petits bruitages des compagnons de la boutique */
function sfx(k){if(!load('cdp_sound_on',true))return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const c=AC,t=c.currentTime;
  const osc=(type,f0,f1,at,d,v)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t+at);o.frequency.exponentialRampToValueAtTime(f1,t+at+d);g.gain.setValueAtTime(.0001,t+at);g.gain.exponentialRampToValueAtTime(v,t+at+.02);g.gain.exponentialRampToValueAtTime(.0001,t+at+d);o.connect(g).connect(c.destination);o.start(t+at);o.stop(t+at+d+.05);return o};
  const noise=(at,d,f,q,v,type)=>{const n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),dd=b.getChannelData(0);for(let k=0;k<n;k++)dd[k]=Math.random()*2-1;const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=b;fl.type=type||'bandpass';fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(.0001,t+at);g.gain.exponentialRampToValueAtTime(v,t+at+d*.3);g.gain.exponentialRampToValueAtTime(.0001,t+at+d);s.connect(fl).connect(g).connect(c.destination);s.start(t+at)};
  if(k==='whistle'){[0,.32].forEach(at=>{const o=osc('sine',2600,2700,at,.26,.3);const l=c.createOscillator(),lg=c.createGain();l.frequency.value=38;lg.gain.value=120;l.connect(lg).connect(o.frequency);l.start(t+at);l.stop(t+at+.3);noise(at,.26,2600,3,.06)})}
  if(k==='zap'){osc('sawtooth',1800,120,0,.35,.25);osc('square',900,60,.05,.4,.15);for(let j=0;j<10;j++)noise(Math.random()*.5,.05,4000,1,.3,'highpass');osc('sine',1400,2200,.55,.25,.18)}
  if(k==='skrii'){const o=osc('sawtooth',900,1500,0,.35,.22);osc('square',1300,700,.32,.45,.14);noise(0,.8,4500,1,.2);const l=c.createOscillator(),lg=c.createGain();l.frequency.value=30;lg.gain.value=80;l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+.5)}
  if(k==='roar'){const o=osc('sawtooth',180,90,0,1.1,.35);osc('square',120,70,0,1.1,.15);noise(0,1.1,700,1.2,.35);const l=c.createOscillator(),lg=c.createGain();l.frequency.value=22;lg.gain.value=18;l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+1.2)}
  if(k==='leaves'){noise(0,1.2,1800,.8,.35);noise(.3,1,900,1,.25);[1568,1976,2349,2637].forEach((f,j)=>osc('sine',f,f,.4+j*.12,.9,.12))}
}catch(e){}}
const snd=k=>{if(!load('cdp_sound_on',true))return;const f=(window.cdpSeasonSnd||{})[k];if(f)try{f()}catch(e){}};
function busy(i,ms){const d=el(i);if(!d)return null;d.classList.add('xpl0');setTimeout(()=>{const x=el(i);if(x)x.classList.remove('xpl0')},ms);return d}
/* Vol du dragon : décolle, fait le tour du compteur en battant des ailes, puis se repose */
function fly(i){const d=busy(i,5400);if(!d)return;const inner=d.closest('.inner');if(!inner)return;
  const W=inner.offsetWidth-d.offsetWidth,H=inner.offsetHeight-d.offsetHeight;
  bubble(i,'Rrrooaar ! Je m\'envole !');sfx('roar');d.classList.add('flying');
  d.animate([{transform:'translate(0,0)'},{transform:`translate(${-W*.08}px,${-H*.02}px) scale(1.05)`,offset:.1},{transform:`translate(${-W*.55}px,${H*.12}px) scale(1.15)`,offset:.32},
    {transform:`translate(${-W*.9}px,${H*.45}px) scale(1.2)`,offset:.48},{transform:`translate(${-W*.6}px,${H*.8}px) scale(1.1)`,offset:.62},
    {transform:`translate(${-W*.2}px,${H*.55}px) scale(1.05)`,offset:.8},{transform:`translate(0,${H*.12}px)`,offset:.92},{transform:'translate(0,0)'}],{duration:5000,easing:'ease-in-out'});
  for(let k=1;k<5;k++)setTimeout(()=>fx(i,['💨','✨'],2),k*900);
  setTimeout(()=>{const x=el(i);if(x){x.classList.remove('flying');play(i,'heal',680)}},5000)}
/* Course du raptor : fait le tour du compteur au sol, très vite */
function run(i){const d=busy(i,4800);if(!d)return;const inner=d.closest('.inner');if(!inner)return;
  const W=inner.offsetWidth-d.offsetWidth,H=inner.offsetHeight-d.offsetHeight;
  bubble(i,'Skriii ! Attrape-moi !');sfx('skrii');d.classList.add('running');
  d.animate([{transform:'translate(0,0)'},{transform:`translate(${-W*.5}px,${H*.05}px)`,offset:.2},{transform:`translate(${-W*.95}px,${H*.3}px)`,offset:.38},
    {transform:`translate(${-W*.85}px,${H*.85}px)`,offset:.55},{transform:`translate(${-W*.3}px,${H*.95}px)`,offset:.72},{transform:`translate(0,${H*.5}px)`,offset:.88},{transform:'translate(0,0)'}],{duration:4400,easing:'linear'});
  for(let k=1;k<6;k++)setTimeout(()=>fx(i,['❄️','💨'],2),k*700);
  setTimeout(()=>{const x=el(i);if(x){x.classList.remove('running');play(i,'heal',680)}},4400)}
const SP={
  explode:i=>explode(i),
  moo:i=>{if(!busy(i,1900))return;snd('sw:vache');play(i,'hop2',1500);fx(i,['🔔','🎶','🔔','❄️'],8)},
  oink:i=>{if(!busy(i,1600))return;snd('sw:cochon');play(i,'spin',1300);fx(i,['💗','🐽','💗','✨'],8)},
  fire:i=>{if(!busy(i,2200))return;snd('sw:blaze');play(i,'blazeup',2000);fx(i,['🔥','🔥','✨','🔥','❄️'],14);setTimeout(()=>fx(i,['🔥','🔥','✨'],8),700)},
  tp:i=>{const d=busy(i,5200);if(!d)return;snd('sl:ender');fx(i,['🟪','✨','🟣'],8);d.classList.add('tpout');
    setTimeout(()=>{const x=el(i);if(!x)return;x.style.right='auto';x.style.left='3%';x.classList.remove('tpout');x.classList.add('tpin');fx(i,['🟪','✨','🟣'],8);
      setTimeout(()=>{const y=el(i);if(!y)return;y.classList.remove('tpin');fx(i,['🟪','✨'],6);y.classList.add('tpout');
        setTimeout(()=>{const z=el(i);if(!z)return;z.style.left='';z.style.right='';z.classList.remove('tpout');z.classList.add('tpin');setTimeout(()=>{const q=el(i);if(q)q.classList.remove('tpin')},400)},380)},3600)},380)},
  whistle:i=>{if(!busy(i,1600))return;sfx('whistle');play(i,'hop2',1500);fx(i,['💖','🐾','💖','🚑'],8)},
  zap:i=>{if(!busy(i,2000))return;sfx('zap');play(i,'zapup',1800);fx(i,['⚡','🔍','❓','⚡'],10);setTimeout(()=>fx(i,['⚡','⚡','✨'],6),600)},
  nature:i=>{if(!busy(i,2300))return;sfx('leaves');play(i,'natureup',2100);fx(i,['🌿','🍃','🌱','✨','🍃'],14);setTimeout(()=>fx(i,['🌿','🍃','🌸'],8),700)},
  frost:i=>{if(!busy(i,2400))return;sfx('skrii');play(i,'breath',2000);setTimeout(()=>fx(i,['❄️','🧊','✨','❄️'],12),250)},
  dragonfire:i=>{if(!busy(i,2400))return;sfx('roar');snd('sw:blaze');play(i,'breath',2000);setTimeout(()=>fx(i,['🔥','🔥','✨','🔥'],12),250)},
  shamble:i=>{if(!busy(i,2800))return;snd('sl:zombie');play(i,'walk',2600);fx(i,['🎁','💚'],3)}
};
/* Le vrai creeper : il siffle en gonflant, explose, puis réapparaît */
function explode(i){const d=el(i);if(!d)return;const inner=d.closest('.inner');
  d.classList.remove('hurt','fuse','heal','tap');d.classList.add('xpl');
  if(load('cdp_sound_on',true)&&window.cdpCreeperBoom)try{window.cdpCreeperBoom()}catch(e){}
  setTimeout(()=>{const x=el(i);if(!x)return;x.classList.add('xgone');vibrate([60,30,90]);
    const b=document.createElement('div');b.className='boom big';b.textContent='💥';x.appendChild(b);setTimeout(()=>b.remove(),1000);
    fx(i,['💨','☁️','💨','🔥','☁️'],9);if(inner){inner.classList.remove('cmpquake');void inner.offsetWidth;inner.classList.add('cmpquake');setTimeout(()=>inner.classList.remove('cmpquake'),650)}
    setTimeout(()=>{const y=el(i);if(!y)return;y.classList.remove('xpl','xgone');play(i,'heal',680);fx(i,['✨','❄️'],4)},1900)},1600)}
function setState(i,s){ST[i]=s;const d=el(i);if(!d)return;d.classList.remove('win','sad','ko');if(s)d.classList.add(s)}
function boom(i,then){const d=el(i);if(!d)return;const C=compOf(game.players[i].name)||{};play(i,'fuse',1150);setTimeout(()=>{const b=document.createElement('div');b.className='boom';b.textContent=C.dead||'💥';d.appendChild(b);vibrate(40);setTimeout(()=>b.remove(),950);then&&then()},1050)}

/* Réactions aux points */
const _cl=window.changeLife;
window.changeLife=function(i,d,k){
  const before=game&&game.players[i]?game.players[i].life:null;
  const r=_cl.apply(this,arguments);
  try{
    if(game&&game.players[i]&&compOf(game.players[i].name)&&d&&(!k||k==='life')){
      const p=game.players[i],big=Math.abs(d)>=(game.tcg==='ygo'?1000:5);
      if(LIFE[game.tcg]&&p.life<=0&&before>0){boom(i,()=>setState(i,'ko'))}
      else if(d<0){if(ST[i]==='ko')return r;big?play(i,'fuse',1150):play(i,'hurt',520)}
      else{if(ST[i]==='ko'&&p.life>0)setState(i,'');play(i,'heal',680);fx(i,['✨','💚','❄️'],big?7:4)}
    }
  }catch(e){}
  return r;
};
/* Fin de partie : le gagnant danse, les perdants sont tristes (ou KO) */
const _rec=window.recordWin;
if(_rec)window.recordWin=function(w){
  const r=_rec.apply(this,arguments);
  try{if(game&&game.players)game.players.forEach((p,i)=>{if(!compOf(p.name))return;
    if(i===w){setState(i,'win');fx(i,['🎉','❄️','⭐','🎁'],10)}else if(ST[i]!=='ko')setState(i,'sad')})}catch(e){}
  return r;
};
const _rb=window.renderBoard;
if(_rb)window.renderBoard=function(){const r=_rb.apply(this,arguments);try{mount()}catch(e){}return r};
/* Nouvelle partie / revanche : tout le monde se relève */
const _rs=window.resetBoardState;
if(_rs)window.resetBoardState=function(){const r=_rs.apply(this,arguments);ST={};try{mount()}catch(e){}return r};

/* Onglet « Compagnon » dans la personnalisation du joueur */
window.cdpCompModal=function(name,back){
  const cur=compOf(name);
  openModal(`<h3>Compagnon${name?' de '+esc(name):''}</h3>${window.cdpTabs?window.cdpTabs('Compagnon'):''}
    <p class="m">Un petit compagnon animé dans le coin de ton compteur (les compagnons 🔒 se débloquent dans le ❄️ Season pass). Il réagit quand tu perds ou gagnes des points, danse quand tu gagnes… et tu peux le toucher.</p>
    <button class="cmpick ${cur?'':'on'}" data-cp="">Aucun compagnon</button>
    ${COMPS.map(c=>{const L=lockOf(c.id,name);return `<button class="cmpick ${cur&&cur.id===c.id?'on':''} ${L.ok?'':'lock'}" data-cp="${c.id}"><span class="pv" style="width:${c.wide?72:52}px"><img src="${c.prev||c.body}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain">${c.head&&!c.prev?`<img src="${c.head}" style="position:absolute;left:0;top:${Math.round((80-(c.wide?72:52)/c.ratio)/2)}px;width:100%">`:''}</span><span><b>${L.ok?'':'🔒 '}${esc(c.n)}</b><br><small style="color:var(--muted)">${L.ok?esc(c.d)+' Touche-le et attends son « Joyeux Noël ! ».':esc(L.d)}</small></span></button>`}).join('')}
    <button class="btn ghost" id="cpNo">Fermer</button>`);
  if(window.cdpBindTabs&&name)window.cdpBindTabs(name,back);
  document.querySelectorAll('#modal [data-cp]').forEach(b=>b.onclick=()=>{
    if(!name){toast('Entre d\'abord le nom du joueur.',2200);return}
    const id=b.dataset.cp,L=id&&lockOf(id,name);if(L&&!L.ok){toast(`🔒 ${esc(L.n||'')} : ${esc(L.d)}`,3000);return}
    setComp(name,id);vibrate(6);window.cdpCompModal(name,back);
  });
  $('#cpNo').onclick=closeModal;
};
})();
