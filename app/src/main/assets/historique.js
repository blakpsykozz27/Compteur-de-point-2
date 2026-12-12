/* =====================================================================
   Historique des dégâts — Magic Commander à 3 joueurs ou plus.
   On suit le joueur dont c'est le tour : chaque perte de PV d'un autre
   joueur pendant ce tour lui est attribuée.
   ===================================================================== */
(function(){
"use strict";
const on=()=>typeof game!=='undefined'&&game&&game.tcg==='magic'&&game.format==='commander'&&game.players&&game.players.length>=3;
const H=()=>game.dmg||(game.dmg={turn:1,round:1,active:null,log:[]});
const nm=i=>esc((game.players[i]||{}).name||('J'+(i+1)));
/* regroupe les clics rapides sur un même joueur (ex. −1 −1 −1 = −3) */
const pend={};
function flush(i){
  const P=pend[i];if(!P)return;delete pend[i];clearTimeout(P.t);
  if(!P.d)return;
  const h=H();h.log.push({turn:h.turn,round:h.round,by:P.by,to:i,d:P.d,at:Date.now()});
}
function flushAll(){Object.keys(pend).forEach(k=>flush(+k))}
const _cl=window.changeLife;
window.changeLife=function(i,d,k){
  const before=on()&&game.players[i]?game.players[i].life:null;
  const r=_cl.apply(this,arguments);
  try{
    if(on()&&(!k||k==='life')){
      const real=game.players[i].life-before;
      if(real){const h=H(),by=h.active;
        if(pend[i]&&pend[i].by!==by)flush(i);
        const P=pend[i]||(pend[i]={d:0,by});P.d+=real;clearTimeout(P.t);P.t=setTimeout(()=>flush(i),2200)}
    }
  }catch(e){}
  return r;
};
/* le joueur qui a gagné le tirage au sort commence */
const _co=window.callout;
if(_co)window.callout=function(i,txt){const r=_co.apply(this,arguments);try{if(on()&&txt==='Tu commences !'){setActive(i,true)}}catch(e){}return r};
function setActive(i,first){flushAll();const h=H();if(first){h.turn=1;h.round=1}h.active=i;mount()}
function nextTurn(){
  flushAll();const h=H(),n=game.players.length;if(h.active==null)return;
  let j=h.active;for(let k=0;k<n;k++){j=(j+1)%n;if(!game.players[j].dead&&!(game.players[j].life<=0))break}
  if(j<=h.active)h.round++;h.turn++;h.active=j;vibrate(15);toast(`▶ Tour ${h.turn} : à ${nm(j)} !`,1600);mount();
}
/* ---------- boutons sur les compteurs ---------- */
const css=document.createElement('style');css.textContent=`
#board .inner .turnb{position:absolute;left:50%;bottom:3%;transform:translateX(-50%);z-index:4;padding:5px 12px;border-radius:999px;border:1px solid #ffffff40;background:#000a;color:#fff;font:700 12px/1.2 inherit;white-space:nowrap;pointer-events:auto}
#board .inner .turnb.go{background:linear-gradient(180deg,#ffd54a,#e0a020);color:#2a1a02;border-color:#fff3b0;box-shadow:0 0 14px #ffd54a99}
#board .inner.myturn{box-shadow:inset 0 0 0 3px #ffd54a,inset 0 0 26px #ffd54a55}
#board .inner .turnbadge{position:absolute;right:50%;top:3%;transform:translateX(50%);z-index:3;padding:2px 9px;border-radius:999px;background:#ffd54a;color:#2a1a02;font:800 11px/1.4 inherit;pointer-events:none}
.dmgt{width:100%;border-collapse:collapse;font-size:13px;margin:6px 0 12px}
.dmgt th,.dmgt td{padding:5px 4px;text-align:center;border-bottom:1px solid #ffffff14}
.dmgt th{color:var(--muted);font-weight:600;font-size:11px}.dmgt td.n{text-align:left;font-weight:700}
.dmgt td.z{color:#ffffff30}.dmgt td.v{color:#ff7a6a;font-weight:800}
.dmgturn{margin:10px 0 4px;font-size:12px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#ffd54a}
.dmgl{display:flex;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:10px;background:#ffffff0a;margin-bottom:4px;font-size:14px}
.dmgl b.m{color:#ff7a6a}.dmgl b.p{color:#7aff8a}.dmgl small{color:var(--muted)}
`;document.head.appendChild(css);
function mount(){
  document.querySelectorAll('#board .turnb,#board .turnbadge').forEach(x=>x.remove());
  document.querySelectorAll('#board .inner.myturn').forEach(x=>x.classList.remove('myturn'));
  if(!on())return;const h=H();
  game.players.forEach((p,i)=>document.querySelectorAll(`#board .cell[data-p="${i}"] .inner`).forEach(inner=>{
    let b=null;
    if(h.active==null){b=document.createElement('button');b.className='turnb';b.textContent='▶ Je commence';b.onclick=e=>{e.stopPropagation();setActive(i,true);toast(`▶ ${nm(i)} commence !`,1600)}}
    else if(h.active===i){inner.classList.add('myturn');inner.insertAdjacentHTML('beforeend',`<div class="turnbadge">Tour ${h.turn}</div>`);
      b=document.createElement('button');b.className='turnb go';b.textContent='⏭ Fin de mon tour';b.onclick=e=>{e.stopPropagation();nextTurn()}}
    if(b){['pointerdown','touchstart','mousedown'].forEach(ev=>b.addEventListener(ev,e=>e.stopPropagation()));inner.appendChild(b)}
  }));
}
const _rb=window.renderBoard;
if(_rb)window.renderBoard=function(){const r=_rb.apply(this,arguments);try{mount()}catch(e){}return r};
const _rs=window.resetBoardState;
if(_rs)window.resetBoardState=function(){Object.keys(pend).forEach(k=>{clearTimeout(pend[k].t);delete pend[k]});if(typeof game!=='undefined'&&game)game.dmg=null;const r=_rs.apply(this,arguments);try{mount()}catch(e){}return r};
/* ---------- fenêtre de l'historique ---------- */
function histModal(){
  flushAll();const h=H(),P=game.players,n=P.length;
  const tot=P.map(()=>P.map(()=>0)),self=P.map(()=>0),gain=P.map(()=>0),un=P.map(()=>0);
  h.log.forEach(e=>{if(e.d<0){if(e.by==null)un[e.to]-=e.d;else if(e.by===e.to)self[e.to]-=e.d;else tot[e.by][e.to]-=e.d}else gain[e.to]+=e.d});
  const dealt=tot.map(r=>r.reduce((a,b)=>a+b,0));
  const turns=[...new Set(h.log.map(e=>e.turn))].sort((a,b)=>b-a);
  openModal(`<h3>📜 Historique des dégâts</h3>
    <p class="m">Chaque perte de PV est attribuée au joueur dont c'est le tour. Le joueur actif touche « ⏭ Fin de mon tour » sur son compteur pour passer la main.</p>
    ${h.active==null?'<p class="note">Aucun tour en cours : touche « ▶ Je commence » sur le compteur du premier joueur (ou lance le tirage au sort).</p>':`<p class="note">▶ Tour ${h.turn} (tour de table ${h.round}) : c'est à <b>${nm(h.active)}</b>.</p>`}
    <h2 style="margin:10px 0 2px">⚔️ Qui a infligé combien à qui</h2>
    <table class="dmgt"><tr><th>De ↓ / à →</th>${P.map((p,j)=>`<th>${nm(j)}</th>`).join('')}<th>Total</th></tr>
      ${P.map((p,i)=>`<tr><td class="n">${nm(i)}</td>${P.map((q,j)=>i===j?'<td class="z">—</td>':`<td class="${tot[i][j]?'v':'z'}">${tot[i][j]||0}</td>`).join('')}<td class="v">${dealt[i]}</td></tr>`).join('')}
    </table>
    ${P.some((p,i)=>self[i]||gain[i]||un[i])?`<div class="dmgl"><small>${P.map((p,i)=>[self[i]?`${nm(i)} s'est infligé ${self[i]}`:'',gain[i]?`${nm(i)} a regagné ${gain[i]}`:'',un[i]?`${nm(i)} a perdu ${un[i]} hors tour`:''].filter(Boolean).join(' · ')).filter(Boolean).join('<br>')}</small></div>`:''}
    <h2 style="margin:12px 0 2px">🕑 Tour par tour</h2>
    ${turns.length?turns.map(t=>{const L=h.log.filter(e=>e.turn===t),by=L[0].by;
      return `<div class="dmgturn">Tour ${t}${by!=null?' · '+nm(by):''}</div>`+L.map(e=>`<div class="dmgl"><span>${e.d>0?`${nm(e.to)} <small>regagne</small>`:e.by==null?nm(e.to):e.by===e.to?`${nm(e.to)} <small>se fait</small>`:`${nm(e.by)} → ${nm(e.to)}`}</span><b class="${e.d<0?'m':'p'}">${e.d>0?'+':''}${e.d} PV</b></div>`).join('')}).join(''):'<p class="note">Rien pour l\'instant.</p>'}
    ${h.active!=null?`<h2 style="margin:12px 0 4px">Changer le joueur actif</h2><div class="sp-pl">${P.map((p,i)=>`<button data-act="${i}" class="${i===h.active?'on':''}">${nm(i)}</button>`).join('')}</div>`:''}
    <button class="btn ghost" id="dmgRs">♻️ Effacer l'historique</button>
    <button class="btn ghost" id="dmgX">Fermer</button>`);
  document.querySelectorAll('#modal [data-act]').forEach(b=>b.onclick=()=>{flushAll();H().active=+b.dataset.act;mount();histModal()});
  $('#dmgRs').onclick=()=>{const a=H().active;game.dmg={turn:1,round:1,active:a,log:[]};mount();histModal()};
  $('#dmgX').onclick=closeModal;
}
window.cdpDmgHistory=histModal;
const _rm=window.renderMenu;
window.renderMenu=function(){
  _rm.apply(this,arguments);
  if(!on())return;const g=$('#menuGrid');if(!g)return;
  const b=document.createElement('button');b.className='act';b.dataset.a='dmghist';b.innerHTML='<i>📜</i>Historique des dégâts';
  const ref=g.querySelector('[data-a="sboard"]');if(ref)ref.after(b);else g.appendChild(b);
  b.onclick=()=>{sheetOv.classList.remove('show');setTimeout(histModal,120)};
};
})();
