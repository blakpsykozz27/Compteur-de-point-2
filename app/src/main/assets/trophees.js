/* =====================================================================
   Trophées par joueur (calculés depuis l'historique des parties)
   Chaque trophée peut débloquer un avatar (dessins maison, originaux).
   ===================================================================== */
(function(){
"use strict";

/* ---------- Avatars à débloquer ---------- */
const BONUS=[
{id:'couronne',name:'Souverain',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#5b2a86"/>
<path d="M14 42 L12 20 L23 30 L32 14 L41 30 L52 20 L50 42 Z" fill="#f5c542" stroke="#c9961c" stroke-width="2" stroke-linejoin="round"/>
<rect x="14" y="42" width="36" height="7" rx="2" fill="#e0ad2a"/>
<circle cx="32" cy="34" r="3.5" fill="#d23b55"/><circle cx="22" cy="37" r="2.5" fill="#3d8bd6"/><circle cx="42" cy="37" r="2.5" fill="#3fb36b"/>
<circle cx="12" cy="20" r="2.5" fill="#ffe08a"/><circle cx="32" cy="14" r="2.5" fill="#ffe08a"/><circle cx="52" cy="20" r="2.5" fill="#ffe08a"/></svg>`},
{id:'chat',name:'Chat',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#2f6b6b"/>
<path d="M16 26 L18 10 L28 20 Z" fill="#f0a24b"/><path d="M48 26 L46 10 L36 20 Z" fill="#f0a24b"/>
<ellipse cx="32" cy="36" rx="18" ry="16" fill="#f0a24b"/>
<path d="M19 15 L20 22 L25 19 Z" fill="#f7c8c8"/><path d="M45 15 L44 22 L39 19 Z" fill="#f7c8c8"/>
<ellipse cx="25" cy="33" rx="3" ry="4" fill="#1f2a1a"/><ellipse cx="39" cy="33" rx="3" ry="4" fill="#1f2a1a"/>
<circle cx="26" cy="32" r="1" fill="#fff"/><circle cx="40" cy="32" r="1" fill="#fff"/>
<path d="M30 40 L34 40 L32 42.5 Z" fill="#d9636e"/>
<path d="M32 42.5 Q29 46 26 44 M32 42.5 Q35 46 38 44" stroke="#7a4a22" stroke-width="1.4" fill="none"/>
<path d="M14 38 L23 39 M14 42 L23 41 M50 38 L41 39 M50 42 L41 41" stroke="#fff4e0" stroke-width="1.2"/></svg>`},
{id:'loup',name:'Loup',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#28324a"/>
<path d="M14 28 L16 8 L28 20 Z" fill="#8a94a6"/><path d="M50 28 L48 8 L36 20 Z" fill="#8a94a6"/>
<path d="M14 26 Q14 18 32 17 Q50 18 50 26 L46 42 L32 56 L18 42 Z" fill="#a9b2c2"/>
<path d="M24 40 L32 56 L40 40 Q32 36 24 40 Z" fill="#e8ecf2"/>
<path d="M21 30 L28 31 L24 34 Z" fill="#ffd34d"/><path d="M43 30 L36 31 L40 34 Z" fill="#ffd34d"/>
<ellipse cx="32" cy="45" rx="3.5" ry="2.5" fill="#1d2230"/></svg>`},
{id:'phenix',name:'Phénix',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#4a1410"/>
<path d="M32 50 Q10 44 8 22 Q18 32 26 32 Q16 22 20 10 Q26 24 32 28 Q38 24 44 10 Q48 22 38 32 Q46 32 56 22 Q54 44 32 50 Z" fill="#f26b1d"/>
<path d="M32 46 Q20 42 18 30 Q24 36 32 36 Q40 36 46 30 Q44 42 32 46 Z" fill="#ffb02e"/>
<circle cx="32" cy="30" r="6" fill="#ffd34d"/>
<path d="M32 30 L37 32 L32 34 Z" fill="#c2410c"/><circle cx="30" cy="29" r="1.2" fill="#3a0d05"/>
<path d="M28 50 Q32 60 36 50" fill="#ffb02e"/></svg>`},
{id:'licorne',name:'Licorne',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#3b2f7a"/>
<path d="M34 6 L37 22 L31 22 Z" fill="#ffd34d" stroke="#e0a81c" stroke-width="1"/>
<path d="M18 52 Q16 30 30 22 Q46 20 48 34 Q50 44 42 46 L36 42 Q34 52 30 56 Z" fill="#f6f2ff"/>
<path d="M30 22 Q22 18 16 26 Q20 24 22 30 Q14 32 16 42 Q20 36 24 38 Z" fill="#ff7ab8"/>
<path d="M24 30 Q22 24 28 22" stroke="#7bd3ff" stroke-width="3" fill="none"/>
<circle cx="39" cy="31" r="2" fill="#2a1f55"/>
<ellipse cx="45" cy="40" rx="2" ry="1.4" fill="#d9c9f2"/></svg>`},
{id:'sorciere',name:'Sorcière',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#1f4d3a"/>
<path d="M18 52 Q14 36 22 30 L42 30 Q50 36 46 52 Z" fill="#6b2fa3"/>
<circle cx="32" cy="37" r="10" fill="#bfe0a8"/>
<circle cx="28.5" cy="36" r="1.5" fill="#1d2a14"/><circle cx="35.5" cy="36" r="1.5" fill="#1d2a14"/>
<path d="M28 41 Q32 44 36 41" stroke="#1d2a14" stroke-width="1.4" fill="none"/>
<path d="M10 30 Q32 24 54 30 Q32 34 10 30 Z" fill="#2a1840"/>
<path d="M20 29 L34 4 Q38 12 44 28 Z" fill="#2a1840"/>
<rect x="21" y="24" width="22" height="4" fill="#ffb02e"/></svg>`},
{id:'samourai',name:'Samouraï',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#7a1f24"/>
<path d="M12 34 Q12 14 32 14 Q52 14 52 34 L46 34 Q46 22 32 22 Q18 22 18 34 Z" fill="#1f1f24"/>
<path d="M22 16 L16 4 L28 14 Z M42 16 L48 4 L36 14 Z" fill="#e0b13a"/>
<rect x="18" y="28" width="28" height="22" rx="8" fill="#f2c9a0"/>
<rect x="18" y="33" width="28" height="5" fill="#1f1f24"/>
<circle cx="26" cy="35.5" r="1.5" fill="#fff"/><circle cx="38" cy="35.5" r="1.5" fill="#fff"/>
<path d="M18 44 L46 44 L42 54 L22 54 Z" fill="#1f1f24"/>
<circle cx="32" cy="16" r="3" fill="#e0b13a"/></svg>`},
{id:'squelette',name:'Squelette',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#2b2b38"/>
<path d="M14 30 Q14 12 32 12 Q50 12 50 30 Q50 40 44 42 L44 50 L20 50 L20 42 Q14 40 14 30 Z" fill="#ece6d6"/>
<ellipse cx="25" cy="30" rx="5" ry="5.5" fill="#1b1b24"/><ellipse cx="39" cy="30" rx="5" ry="5.5" fill="#1b1b24"/>
<circle cx="25" cy="30" r="1.6" fill="#7bd3ff"/><circle cx="39" cy="30" r="1.6" fill="#7bd3ff"/>
<path d="M32 36 L29 41 L35 41 Z" fill="#1b1b24"/>
<path d="M24 46 L24 50 M28 46 L28 50 M32 46 L32 50 M36 46 L36 50 M40 46 L40 50" stroke="#9a937f" stroke-width="1.5"/></svg>`},
{id:'golem',name:'Golem',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#3f5a3a"/>
<path d="M16 22 L22 12 L42 12 L48 22 L50 44 L42 54 L22 54 L14 44 Z" fill="#8f8a7e" stroke="#6b675d" stroke-width="2"/>
<path d="M20 28 L28 26 M44 28 L36 26" stroke="#4a463e" stroke-width="3" stroke-linecap="round"/>
<rect x="21" y="30" width="7" height="5" rx="1.5" fill="#7cf0c8"/><rect x="36" y="30" width="7" height="5" rx="1.5" fill="#7cf0c8"/>
<rect x="24" y="43" width="16" height="4" rx="2" fill="#4a463e"/>
<path d="M30 14 L28 22 M44 40 L48 44" stroke="#6b675d" stroke-width="1.5"/>
<circle cx="20" cy="20" r="2" fill="#6fae5c"/><circle cx="45" cy="17" r="2.5" fill="#6fae5c"/></svg>`},
{id:'kraken',name:'Kraken',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#0f3d5c"/>
<ellipse cx="32" cy="26" rx="15" ry="16" fill="#c2416b"/>
<path d="M18 34 Q8 44 14 54 Q16 46 22 42 M24 38 Q20 50 26 58 Q28 48 30 42 M34 42 Q36 50 38 58 Q44 50 40 38 M42 42 Q48 46 50 54 Q56 44 46 34" stroke="#c2416b" stroke-width="5" fill="none" stroke-linecap="round"/>
<circle cx="26" cy="26" r="4" fill="#fff"/><circle cx="38" cy="26" r="4" fill="#fff"/>
<circle cx="27" cy="27" r="2" fill="#1b1b24"/><circle cx="39" cy="27" r="2" fill="#1b1b24"/>
<circle cx="24" cy="16" r="1.6" fill="#e989a8"/><circle cx="36" cy="13" r="2" fill="#e989a8"/><circle cx="41" cy="18" r="1.4" fill="#e989a8"/></svg>`}
];
const AV=window.AVATARS||(window.AVATARS=[]);
BONUS.forEach(a=>{if(!AV.some(x=>x.id===a.id))AV.push(a)});

/* ---------- Statistiques par joueur ---------- */
const key=n=>String(n||'').trim().toLowerCase();
const TCG_OF=[['Flesh and Blood','fab'],['Lorcana','lorcana'],['Riftbound','riftbound'],['Naruto','naruto'],['Yu-Gi-Oh','ygo'],['Star Wars','sw'],['Magic','magic']];
const tcgOf=e=>e.tcg||(TCG_OF.find(([p])=>(e.label||'').startsWith(p))||[])[1]||'magic';
const LIFE_GAMES={magic:3,fab:3,sw:3,ygo:1000};
function stats(){
  const h=load('cdp_history',[]).slice().reverse(),S={};
  h.forEach(e=>{
    const winners=String(e.winner||'').split(' & ').map(key),t=tcgOf(e),n=(e.players||[]).length;
    (e.players||[]).forEach(p=>{
      const k=key(p.name);if(!k)return;
      const s=S[k]||(S[k]={name:p.name,played:0,wins:0,games:new Set(),streak:0,best:0,close:0,flawless:0,big:0,bo3:0});
      s.name=p.name;s.played++;
      if(winners.includes(k)){
        s.wins++;s.games.add(t);s.streak++;s.best=Math.max(s.best,s.streak);
        if(n>=4)s.big++;
        if(/BO3/.test(e.label||''))s.bo3++;
        const lim=LIFE_GAMES[t];
        if(lim!=null){const v=e.wl!=null?e.wl:parseInt(p.score,10);if(!isNaN(v)&&v>0&&v<=lim)s.close++;
          if(e.wl!=null&&e.ws!=null&&e.wl>=e.ws)s.flawless++}
      }else s.streak=0;
    });
  });
  return S;
}
/* ---------- Trophées ---------- */
const TROPHIES=[
  {id:'first',ic:'🥇',n:'Première victoire',d:'Gagner une partie.',av:'couronne',p:s=>[s.wins,1]},
  {id:'reg',ic:'🎟️',n:'Habitué',d:'Jouer 10 parties.',av:'chat',p:s=>[s.played,10]},
  {id:'vet',ic:'🛡️',n:'Vétéran',d:'Gagner 5 parties.',av:'loup',p:s=>[s.wins,5]},
  {id:'champ',ic:'🏆',n:'Champion',d:'Gagner 10 parties.',av:'phenix',p:s=>[s.wins,10]},
  {id:'legend',ic:'🌟',n:'Légende',d:'Gagner 25 parties.',av:'licorne',p:s=>[s.wins,25]},
  {id:'multi',ic:'🎴',n:'Touche-à-tout',d:'Gagner dans 3 jeux différents.',av:'sorciere',p:s=>[s.games.size,3]},
  {id:'streak',ic:'🔥',n:'Inarrêtable',d:'Gagner 3 parties d\'affilée.',av:'samourai',p:s=>[s.best,3]},
  {id:'close',ic:'💀',n:'Sur le fil',d:'Gagner avec 3 PV ou moins (1000 LP ou moins à Yu-Gi-Oh!).',av:'squelette',p:s=>[s.close,1]},
  {id:'flaw',ic:'🪨',n:'Intouchable',d:'Gagner en finissant avec au moins autant de PV qu\'au départ.',av:'golem',p:s=>[s.flawless,1]},
  {id:'big',ic:'🐙',n:'Roi de la table',d:'Gagner une partie à 4 joueurs ou plus.',av:'kraken',p:s=>[s.big,1]},
  {id:'bo3',ic:'⚔️',n:'Maître du match',d:'Remporter un match en 3 manches (BO3).',p:s=>[s.bo3,1]},
  {id:'fifty',ic:'👑',n:'Immortel',d:'Gagner 50 parties.',p:s=>[s.wins,50]}
];
const done=(t,s)=>{const [v,g]=t.p(s);return v>=g};
function unlockedFor(name){const s=stats()[key(name)];return s?TROPHIES.filter(t=>done(t,s)).map(t=>t.id):[]}
const LOCK={};TROPHIES.forEach(t=>{if(t.av)LOCK[t.av]=t});
const avUnlocked=(id,name)=>!LOCK[id]||(name&&unlockedFor(name).includes(LOCK[id].id));

/* ---------- Styles ---------- */
const css=document.createElement('style');
css.textContent=`
.avpick.lock{opacity:.45;position:relative}.avpick.lock::after{content:'🔒';position:absolute;top:2px;right:6px;font-size:14px}
.trp-pl{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;border-radius:14px;background:var(--panel);margin-bottom:8px;text-align:left}
.trp-pl b{display:block;font-size:16px}.trp-pl small{color:var(--muted);font-weight:600}
.trp-pl .cnt{margin-left:auto;font-weight:900;color:var(--gold);font-size:18px;white-space:nowrap}
.trp-list{display:flex;flex-direction:column;gap:8px;max-height:60vh;overflow:auto;margin-bottom:10px}
.trp{display:flex;gap:10px;align-items:center;padding:10px;border-radius:12px;background:var(--panel)}
.trp.off{opacity:.55}
.trp .ic{font-size:26px;width:36px;text-align:center;flex:none}
.trp .tx{flex:1;min-width:0}.trp .tx b{display:block}.trp .tx small{color:var(--muted);font-weight:600;display:block}
.trp .bar{height:6px;border-radius:3px;background:rgba(255,255,255,.1);margin-top:5px;overflow:hidden}.trp .bar i{display:block;height:100%;background:var(--gold)}
.trp .av{width:40px;height:40px;flex:none;position:relative}
.trp.off .av{filter:grayscale(1) brightness(.6)}
`;
document.head.appendChild(css);

/* ---------- Écran Trophées ---------- */
document.body.insertAdjacentHTML('beforeend',`<section class="screen" id="trophies">
  <div class="top"><button class="back" id="trpBack">‹</button><b style="font-size:18px">Trophées & avatars</b></div>
  <div class="scroll" style="padding-top:4px">
    <p class="note">Les trophées se gagnent avec les parties enregistrées dans l'historique (tous les joueurs doivent avoir entré leur nom). Certains débloquent de nouveaux avatars pour ce joueur.</p>
    <div id="trpBody"></div>
  </div></section>`);
document.getElementById('trpBack').onclick=()=>show('home');
const hb=document.getElementById('histBtn');
if(hb)hb.insertAdjacentHTML('afterend','<button class="histbtn" id="trpBtn">🏆 Trophées & avatars<small id="trpCount"></small></button>');
const tb=document.getElementById('trpBtn');if(tb)tb.onclick=()=>show('trophies');

function renderTrophies(){
  const S=stats(),list=Object.values(S).sort((a,b)=>b.wins-a.wins||b.played-a.played);
  $('#trpBody').innerHTML=list.length?list.map(s=>{const n=TROPHIES.filter(t=>done(t,s)).length;
    return `<button class="trp-pl" data-pl="${esc(key(s.name))}"><span><b>${esc(s.name)}</b><small>${s.wins} victoire${s.wins>1?'s':''} · ${s.played} partie${s.played>1?'s':''}</small></span><span class="cnt">🏆 ${n}/${TROPHIES.length}</span></button>`}).join('')
    :'<div class="empty">Aucune partie enregistrée pour l\'instant.<br>Joue une partie en entrant le nom des joueurs !</div>';
  document.querySelectorAll('#trpBody [data-pl]').forEach(b=>b.onclick=()=>playerModal(S[b.dataset.pl]));
}
function playerModal(s){
  const avT=id=>{const a=AV.find(x=>x.id===id);return a?`<span class="av">${a.svg}</span>`:''};
  openModal(`<h3>🏆 ${esc(s.name)}</h3><p class="m">${s.wins} victoire${s.wins>1?'s':''} sur ${s.played} partie${s.played>1?'s':''} · meilleure série : ${s.best}</p>
    <div class="trp-list">${TROPHIES.map(t=>{const [v,g]=t.p(s),ok=v>=g;
      return `<div class="trp ${ok?'':'off'}"><span class="ic">${t.ic}</span><span class="tx"><b>${t.n}${ok?' ✓':''}</b><small>${t.d}${t.av?` · débloque l'avatar ${esc((AV.find(a=>a.id===t.av)||{}).name||'')}`:''}</small>${ok?'':`<span class="bar"><i style="width:${Math.min(100,v/g*100)}%"></i></span><small>${Math.min(v,g)} / ${g}</small>`}</span>${t.av?avT(t.av):''}</div>`}).join('')}</div>
    <button class="btn ghost" id="trpX">Fermer</button>`);
  $('#trpX').onclick=closeModal;
}
function updCount(){const c=$('#trpCount');if(!c)return;const S=stats();let n=0;Object.values(S).forEach(s=>n+=TROPHIES.filter(t=>done(t,s)).length);c.textContent=n?n+' trophée'+(n>1?'s':'')+' gagné'+(n>1?'s':''):''}
updCount();

/* ---------- Branchements ---------- */
const _show=window.show;
window.show=function(id){_show.apply(this,arguments);if(id==='trophies')renderTrophies();if(id==='home')updCount()};
const _back=window.handleBack;
if(_back)window.handleBack=function(){
  if(current==='trophies'&&!modalOv.classList.contains('show')){show('home');return true}
  return _back.apply(this,arguments);
};
/* Choix d'avatar : les avatars à débloquer dépendent du nom du joueur */
window.bindAv=function(box,S,save,rerender){
  document.querySelectorAll(box+' [data-av]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.av,nm=((S.names||[])[i]||'').trim();
    avatarModal(S.avatars[i],id=>{S.avatars[i]=id;save();rerender()},nm);
  });
};
window.avatarModal=function(cur,onPick,name){
  openModal(`<h3>Choisis ton avatar</h3><p class="m">Il s'affiche à côté de ton nom pendant la partie. Les avatars 🔒 se débloquent avec les trophées${name?` de ${esc(name)}`:' (entre d\'abord ton nom)'}.</p>
    <div class="avgrid">${AV.map(a=>{const ok=avUnlocked(a.id,name);return `<button class="avpick ${a.id===cur?'on':''} ${ok?'':'lock'}" data-id="${a.id}">${avTag(a.id)}${a.name}</button>`}).join('')}</div>
    <button class="btn ghost" id="avNo">Annuler</button>`);
  document.querySelectorAll('#modal .avpick').forEach(b=>b.onclick=()=>{
    const id=b.dataset.id;
    if(!avUnlocked(id,name)){const t=LOCK[id];toast(`🔒 ${esc(t.n)} : ${esc(t.d)}${name?'':'<br><small>Entre d\'abord le nom du joueur.</small>'}`,3200);return}
    vibrate(6);closeModal();onPick(id);
  });
  $('#avNo').onclick=closeModal;
};
/* Victoire enregistrée : infos en plus pour les trophées + annonce des nouveaux trophées */
const _rec=window.recordWin;
if(_rec)window.recordWin=function(w){
  const names=game?game.players.map(p=>p.name):[],before={};names.forEach(n=>before[key(n)]=unlockedFor(n));
  const len=load('cdp_history',[]).length;
  _rec.apply(this,arguments);
  const h=load('cdp_history',[]);
  if(h.length&&(h.length>len||h.length===300)&&h[0]&&!h[0].tcg&&Date.now()-h[0].date<5000){
    const p=game.players[w];h[0].tcg=game.tcg;if(p){h[0].wl=p.life;h[0].ws=p.start}store('cdp_history',h);
  }
  const news=[];
  names.forEach(n=>{const now=unlockedFor(n);now.filter(id=>!before[key(n)].includes(id)).forEach(id=>news.push([n,TROPHIES.find(t=>t.id===id)]))});
  news.forEach(([n,t],i)=>setTimeout(()=>{vibrate(60);toast(`${t.ic} Nouveau trophée pour ${esc(n)} : <b>${esc(t.n)}</b>${t.av?`<br><small>Avatar ${esc((AV.find(a=>a.id===t.av)||{}).name||'')} débloqué !</small>`:''}`,3400)},2800+i*3600));
};
})();
