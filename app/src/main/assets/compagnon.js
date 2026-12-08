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
const COMPS=[{id:'creeper',n:'Creeper de Noël',head:'cmp_creeper_head.png',body:'cmp_creeper_body.png',ratio:237/360,cut:160/360,
  tap:['Sss…','Sssss ?','Pas touche !','Sssss… Joyeux Noël !'],boomLine:'Sssss… Joyeux Noël !',hiss:true}];
const LIFE={magic:1,fab:1,sw:1,ygo:1};
const compOf=name=>{const k=key(name);const id=k&&load(KEY,{})[k];return COMPS.find(c=>c.id===id)||null};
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
.cmp.xpl .ci{animation:cmpFuse 1.6s ease-in forwards}
.cmp.xpl img{animation:cmpFlash .2s steps(2) 8}
@keyframes cmpFuse{0%{transform:scale(1)}60%{transform:scale(1.12,1.08)}85%{transform:scale(1.25,1.18)}100%{transform:scale(1.34,1.26)}}
.cmp.xgone .ci{animation:none;transform:scale(0);opacity:0;transition:none}
.cmp .boom.big{font-size:320%;animation-duration:1s}
.inner.cmpquake{animation:cmpQuake .6s linear}
@keyframes cmpQuake{0%,100%{translate:0 0}15%{translate:-8px 4px}30%{translate:7px -5px}45%{translate:-6px -3px}60%{translate:5px 5px}75%{translate:-3px 2px}}
.cmpick{display:flex;align-items:center;gap:12px;width:100%;margin-bottom:8px;padding:10px;border-radius:12px;border:2px solid #ffffff22;background:#ffffff0c;color:inherit;font:inherit;text-align:left}
.cmpick.on{border-color:var(--gold)}
.cmpick .pv{position:relative;width:52px;height:80px;flex:none}
`;document.head.appendChild(css);

/* État de chaque compagnon pendant la partie (ko, victoire…) */
let G=null,ST={};
function el(i){return document.querySelector(`#board .cell[data-p="${i}"] .inner .cmp`)}
function size(inner){const W=inner.offsetWidth,H=inner.offsetHeight;const h=Math.round(Math.min(H<300?H*.32:H*.3,W*.24/COMPS[0].ratio));return h}
function mount(){
  if(typeof game==='undefined'||!game||!game.players)return;
  if(G!==game){G=game;ST={}}
  game.players.forEach((p,i)=>{const C=compOf(p.name);
    document.querySelectorAll(`#board .cell[data-p="${i}"] .inner`).forEach(inner=>{
      inner.querySelectorAll('.cmp').forEach(x=>x.remove());
      if(!C)return;
      const h=size(inner),w=Math.round(h*C.ratio);
      inner.insertAdjacentHTML('beforeend',`<div class="cmp ${ST[i]||''}" data-cmp="${i}" style="width:${w}px;height:${h}px;font-size:${Math.round(h*.22)}px">
        <div class="ci"><img class="cb" src="${C.body}" alt=""><img class="ch" src="${C.head}" alt=""></div><div class="fx"></div></div>`);
      const d=inner.querySelector('.cmp');
      d.addEventListener('click',e=>{e.stopPropagation();tapped(i,C)});
      ['pointerdown','touchstart','mousedown'].forEach(ev=>d.addEventListener(ev,e=>e.stopPropagation()));
    });
  });
}
function play(i,cls,ms){const d=el(i);if(!d)return;d.classList.remove('hurt','fuse','heal','tap');void d.offsetWidth;d.classList.add(cls);clearTimeout(d._t);d._t=setTimeout(()=>d.classList.remove(cls),ms)}
function fx(i,chars,n){const d=el(i);if(!d)return;const box=d.querySelector('.fx');for(let k=0;k<n;k++){const s=document.createElement('i');s.textContent=chars[k%chars.length];
  s.style.left=(15+Math.random()*70)+'%';s.style.top=(30+Math.random()*40)+'%';s.style.fontSize=(60+Math.random()*50)+'%';s.style.animationDelay=(k*.09)+'s';box.appendChild(s);setTimeout(()=>s.remove(),1600)}}
function bubble(i,t){const d=el(i);if(!d)return;d.querySelectorAll('.cmpbub').forEach(x=>x.remove());const b=document.createElement('div');b.className='cmpbub';b.textContent=t;d.appendChild(b);setTimeout(()=>b.remove(),1700)}
/* petit sifflement quand on le touche */
let AC=null;
function hiss(){if(!load('cdp_sound_on',true))return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
  const c=AC,t=c.currentTime,n=Math.floor(c.sampleRate*.7),b=c.createBuffer(1,n,c.sampleRate),dd=b.getChannelData(0);for(let k=0;k<n;k++)dd[k]=Math.random()*2-1;
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.setValueAtTime(3500,t);f.frequency.linearRampToValueAtTime(5000,t+.6);f.Q.value=.9;
  g.gain.setValueAtTime(.01,t);g.gain.exponentialRampToValueAtTime(.25,t+.5);g.gain.exponentialRampToValueAtTime(.0001,t+.7);s.connect(f).connect(g).connect(c.destination);s.start(t)}catch(e){}}
function tapped(i,C){if(ST[i]==='ko')return;const d=el(i);if(d&&d.classList.contains('xpl'))return;
  const line=C.tap[Math.floor(Math.random()*C.tap.length)];vibrate(6);bubble(i,line);
  if(line===C.boomLine){explode(i);return}
  play(i,'tap',520);if(C.hiss)hiss()}
/* Le vrai creeper : il siffle en gonflant, explose, puis réapparaît */
function explode(i){const d=el(i);if(!d)return;const inner=d.closest('.inner');
  d.classList.remove('hurt','fuse','heal','tap');d.classList.add('xpl');
  if(load('cdp_sound_on',true)&&window.cdpCreeperBoom)try{window.cdpCreeperBoom()}catch(e){}
  setTimeout(()=>{const x=el(i);if(!x)return;x.classList.add('xgone');vibrate([60,30,90]);
    const b=document.createElement('div');b.className='boom big';b.textContent='💥';x.appendChild(b);setTimeout(()=>b.remove(),1000);
    fx(i,['💨','☁️','💨','🔥','☁️'],9);if(inner){inner.classList.remove('cmpquake');void inner.offsetWidth;inner.classList.add('cmpquake');setTimeout(()=>inner.classList.remove('cmpquake'),650)}
    setTimeout(()=>{const y=el(i);if(!y)return;y.classList.remove('xpl','xgone');play(i,'heal',680);fx(i,['✨','❄️'],4)},1900)},1600)}
function setState(i,s){ST[i]=s;const d=el(i);if(!d)return;d.classList.remove('win','sad','ko');if(s)d.classList.add(s)}
function boom(i,then){const d=el(i);if(!d)return;play(i,'fuse',1150);setTimeout(()=>{const b=document.createElement('div');b.className='boom';b.textContent='💥';d.appendChild(b);vibrate(40);setTimeout(()=>b.remove(),950);then&&then()},1050)}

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
    <p class="m">Un petit compagnon animé dans le coin de ton compteur. Il réagit quand tu perds ou gagnes des points, danse quand tu gagnes… et tu peux le toucher.</p>
    <button class="cmpick ${cur?'':'on'}" data-cp="">Aucun compagnon</button>
    ${COMPS.map(c=>`<button class="cmpick ${cur&&cur.id===c.id?'on':''}" data-cp="${c.id}"><span class="pv"><img src="${c.body}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain"><img src="${c.head}" style="position:absolute;left:0;top:0;width:100%"></span><span><b>${esc(c.n)}</b><br><small style="color:var(--muted)">Respire, tremble, saute, danse… et explose.</small></span></button>`).join('')}
    <button class="btn ghost" id="cpNo">Fermer</button>`);
  if(window.cdpBindTabs&&name)window.cdpBindTabs(name,back);
  document.querySelectorAll('#modal [data-cp]').forEach(b=>b.onclick=()=>{
    if(!name){toast('Entre d\'abord le nom du joueur.',2200);return}
    setComp(name,b.dataset.cp);vibrate(6);window.cdpCompModal(name,back);
  });
  $('#cpNo').onclick=closeModal;
};
})();
