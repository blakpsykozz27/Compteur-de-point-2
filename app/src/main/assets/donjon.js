/* =====================================================================
   Magic : explorer le donjon (venture into the dungeon) et l'initiative
   - 4 donjons officiels, salles et chemins
   - image de la carte (Scryfall) pour lire l'effet de chaque salle
   ===================================================================== */
(function(){
"use strict";
/* Salles : [nom, [salles suivantes]] ; la dernière salle termine le donjon */
const DUNGEONS={
  lmop:{n:'Lost Mine of Phandelver',fr:'La mine perdue de Phandelver',rooms:[
    ['Cave Entrance',[1,2]],['Goblin Lair',[3,4]],['Mine Tunnels',[4,5]],['Storeroom',[6]],['Dark Pool',[6]],['Fungi Cavern',[6]],['Temple of Dumathoin',[]]]},
  toa:{n:'Tomb of Annihilation',fr:'La tombe de l\'annihilation',rooms:[
    ['Trapped Entry',[1,2]],['Veils of Fear',[3]],['Oubliette',[4]],['Sandfall Cell',[4]],['Cradle of the Death God',[]]]},
  dmm:{n:'Dungeon of the Mad Mage',fr:'Le donjon du mage fou',rooms:[
    ['Yawning Portal',[1]],['Dungeon Level',[2,3]],['Goblin Bazaar',[4]],['Twisted Caverns',[4]],['Lost Level',[5,6]],['Runestone Caverns',[7]],['Muiral\'s Graveyard',[7]],['Deep Mines',[8]],['Mad Wizard\'s Lair',[]]]},
  uc:{n:'Undercity',fr:'Les Bas-fonds',init:1,rooms:[
    ['Secret Entrance',[1,2]],['Forge',[3,4]],['Lost Well',[4,5]],['Trap!',[6]],['Arena',[6,7]],['Stash',[7]],['Archives',[8]],['Catacombs',[8]],['Throne of the Dead Three',[]]]}
};
/* Rangées pour dessiner la carte du donjon */
const ROWS={lmop:[[0],[1,2],[3,4,5],[6]],toa:[[0],[1,2],[3],[4]],dmm:[[0],[1],[2,3],[4],[5,6],[7],[8]],uc:[[0],[1,2],[3,4,5],[6,7],[8]]};

const css=document.createElement('style');
css.textContent=`
.badge.dj{background:#3a2a12;color:#ffd98a}.badge.ini{background:#7a1f24;color:#fff}
.djmap{display:flex;flex-direction:column;gap:8px;margin:8px 0 12px;padding:10px;border-radius:14px;background:linear-gradient(180deg,#2a2016,#16110b)}
.djrow{display:flex;gap:6px;justify-content:center}
.djroom{flex:1;max-width:48%;padding:9px 6px;border-radius:10px;background:#3a2e20;color:#e8dcc0;font-weight:800;font-size:12.5px;border:2px solid transparent;line-height:1.2}
.djroom.here{background:#f5c542;color:#2a1c00;border-color:#fff}
.djroom.next{border-color:#f5c542;box-shadow:0 0 12px #f5c54280}
.djroom.done{opacity:.55}
.djroom:disabled{opacity:.35}
.djroom.here:disabled{opacity:1}.djroom.done:disabled{opacity:.6}
.djpl{display:flex;align-items:center;gap:8px;background:var(--panel);border-radius:12px;padding:8px 10px;margin-bottom:6px;width:100%;text-align:left}
.djpl b{flex:1}.djpl small{color:var(--muted);font-weight:700}
.djpick{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0 12px}
.djpick button{border-radius:12px;overflow:hidden;background:var(--panel);padding:0;text-align:left;font-weight:800;font-size:12.5px}
.djpick img{width:100%;display:block;aspect-ratio:63/88;object-fit:cover}
.djpick span{display:block;padding:6px}
.djcard{width:100%;border-radius:12px;margin:4px 0 8px}
`;
document.head.appendChild(css);

/* Images des cartes Donjon (Scryfall, gardées en mémoire) */
async function images(){
  const c=load('cdp_dungeon_img',null);if(c&&c.v===1)return c.m;
  const m={};
  try{
    const get=window.swdGetJson||(u=>fetch(u).then(r=>r.json()));
    const j=await get('https://api.scryfall.com/cards/search?include_extras=true&unique=cards&q='+encodeURIComponent('t:dungeon'));
    (j.data||[]).forEach(x=>{const im=x.image_uris&&(x.image_uris.large||x.image_uris.normal);if(im)m[x.name]=im});
    if(Object.keys(m).length)store('cdp_dungeon_img',{v:1,m});
  }catch(e){}
  return m;
}
let IMG=load('cdp_dungeon_img',{m:{}}).m||{};

const st=i=>{game.dj=game.dj||{};return game.dj[i]||(game.dj[i]={d:null,r:-1,done:[],path:[]})};
function venture(i,forceUc){
  const S=st(i);
  if(!S.d&&forceUc){S.d='uc';S.r=-1;S.path=[];enter(i,0);return}
  if(!S.d){chooseDungeon(i);return}
  const D=DUNGEONS[S.d],room=D.rooms[S.r];
  const nx=room?room[1]:[0];
  if(nx.length===1)enter(i,nx[0]);
  else roomModal(i);
}
function enter(i,r){
  const S=st(i),D=DUNGEONS[S.d];S.r=r;S.path.push(r);
  const last=!D.rooms[r][1].length;
  vibrate(30);
  toast(`🗺️ ${esc(game.players[i].name)} entre dans <b>${esc(D.rooms[r][0])}</b>${last?'<br><small>Dernière salle : donjon terminé !</small>':''}`,2600);
  if(last){S.done.push(S.d);S.dLast=S.d;S.d=null;S.r=-1;S.path=[]}
  saveGame();updateBadges();
  playerModal(i,last?S.dLast:null,last?r:null);
}
function chooseDungeon(i,forceUc){
  const P=game.players[i],ini=game.initiative===i;
  const list=Object.entries(DUNGEONS).filter(([k,D])=>forceUc?k==='uc':!D.init);
  openModal(`<h3>🗺️ ${esc(P.name)} explore un donjon</h3><p class="m">${forceUc?'Prendre l\'initiative fait toujours explorer les Bas-fonds (Undercity).':'Choisis le donjon. Les Bas-fonds (Undercity) ne s\'explorent qu\'avec l\'initiative.'}</p>
    <div class="djpick">${list.map(([k,D])=>`<button data-dg="${k}">${IMG[D.n]?`<img src="${esc(IMG[D.n])}" alt="">`:''}<span>${esc(D.fr)}<br><small style="color:var(--muted)">${esc(D.n)}</small></span></button>`).join('')}</div>
    <button class="btn ghost" id="djNo">Annuler</button>`);
  document.querySelectorAll('#modal [data-dg]').forEach(b=>b.onclick=()=>{const S=st(i);S.d=b.dataset.dg;S.r=-1;S.path=[];enter(i,0)});
  $('#djNo').onclick=()=>playerModal(i);
}
function mapHtml(k,S,clickable){
  const D=DUNGEONS[k],nx=S.r>=0?D.rooms[S.r][1]:[0];
  return `<div class="djmap">${ROWS[k].map(row=>`<div class="djrow">${row.map(r=>{
    const here=S.r===r,can=clickable&&nx.includes(r),past=S.path.includes(r)&&!here;
    return `<button class="djroom ${here?'here':''} ${can?'next':''} ${past?'done':''}" ${can?`data-room="${r}"`:'disabled'}>${here?'📍 ':''}${esc(D.rooms[r][0])}</button>`}).join('')}</div>`).join('')}</div>`;
}
function playerModal(i,finished,lastRoom){
  const P=game.players[i],S=st(i);
  if(finished){
    const D=DUNGEONS[finished];
    openModal(`<h3>🏁 ${esc(P.name)} a terminé ${esc(D.fr)} !</h3><p class="m">Dernière salle : <b>${esc(D.rooms[lastRoom][0])}</b>. Donjons terminés : ${S.done.length}.</p>
      ${IMG[D.n]?`<img class="djcard" src="${esc(IMG[D.n])}" alt="">`:''}
      <button class="btn" id="djOk">OK</button>`);
    $('#djOk').onclick=()=>main();return;
  }
  if(!S.d){chooseDungeon(i);return}
  const D=DUNGEONS[S.d];
  openModal(`<h3>🗺️ ${esc(P.name)} — ${esc(D.fr)}</h3><p class="m">Salle actuelle : <b>${esc(D.rooms[S.r][0])}</b>. Touche une salle en surbrillance pour avancer.</p>
    ${mapHtml(S.d,S,true)}
    ${IMG[D.n]?`<details><summary style="font-weight:800;cursor:pointer;margin-bottom:6px">🃏 Voir la carte (effets des salles)</summary><img class="djcard" src="${esc(IMG[D.n])}" alt=""></details>`:''}
    <button class="btn ghost" id="djQuit">Abandonner ce donjon</button>
    <button class="btn ghost" id="djBack">Retour</button>`);
  document.querySelectorAll('#modal [data-room]').forEach(b=>b.onclick=()=>enter(i,+b.dataset.room));
  $('#djQuit').onclick=()=>{S.d=null;S.r=-1;S.path=[];saveGame();updateBadges();main()};
  $('#djBack').onclick=main;
}
function roomModal(i){playerModal(i)}
function main(){
  const P=game.players;
  openModal(`<h3>🗺️ Donjons & initiative</h3><p class="m">« Explorer » fait avancer d'une salle (ou commencer un donjon). Avec l'initiative, on explore les Bas-fonds au début de son entretien.</p>
    ${P.map((p,i)=>{const S=st(i),D=S.d&&DUNGEONS[S.d];
      return `<div class="djpl"><b>${esc(p.name)}${game.initiative===i?' ⚔️':''}<br><small>${D?`${esc(D.fr)} · ${esc(D.rooms[S.r][0])}`:'Pas dans un donjon'}${S.done.length?` · ${S.done.length} terminé${S.done.length>1?'s':''}`:''}</small></b>
        ${D?`<button class="tb" data-see="${i}" style="width:auto;padding:0 10px">Carte</button>`:''}<button class="tb" data-ven="${i}" style="width:auto;padding:0 10px">Explorer</button></div>`}).join('')}
    <h2 style="margin:12px 0 6px">⚔️ Initiative</h2>
    <div class="plist">${playerButtons(i=>game.initiative===i,'⚔️')}</div>
    ${game.initiative!=null?'<button class="btn ghost" id="iniOff">Personne n\'a l\'initiative</button>':''}
    <details style="margin:8px 0"><summary style="font-weight:800;cursor:pointer">📖 Rappel des règles</summary><p class="m" style="margin-top:8px">Explorer le donjon : on entre dans la première salle d'un donjon, ou on avance vers une salle reliée à la sienne, et on applique l'effet de la salle. En arrivant dans la dernière salle, le donjon est terminé (certaines cartes comptent les donjons terminés). Initiative : quand tu la prends, tu explores les Bas-fonds (Undercity) ; au début de ton entretien, si tu l'as, tu explores encore ; un joueur qui t'inflige des blessures de combat te la prend (et explore à son tour).</p></details>
    <button class="btn ghost" id="djClose">Fermer</button>`);
  document.querySelectorAll('#modal [data-ven]').forEach(b=>b.onclick=()=>venture(+b.dataset.ven));
  document.querySelectorAll('#modal [data-see]').forEach(b=>b.onclick=()=>playerModal(+b.dataset.see));
  document.querySelectorAll('#modal .plist [data-i]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.i;game.initiative=i;saveGame();updateBadges();toast(`⚔️ ${esc(game.players[i].name)} prend l'initiative`,1800);
    const S=st(i);if(S.d&&S.d!=='uc'){toast('Il faut d\'abord finir ou abandonner le donjon en cours',2400);playerModal(i);return}
    venture(i,true);
  });
  const off=$('#iniOff');if(off)off.onclick=()=>{game.initiative=null;saveGame();updateBadges();main()};
  $('#djClose').onclick=closeModal;
  if(!Object.keys(IMG).length)images().then(m=>{IMG=m});
}

/* ---------- Branchements ---------- */
ACTIONS.dungeon=['🗺️','Donjon'];
const M=MENUS.magic;if(!M.includes('dungeon'))M.splice(M.indexOf('city')+1,0,'dungeon');
const _renderMenu=window.renderMenu;
window.renderMenu=function(){
  _renderMenu.apply(this,arguments);
  const b=document.querySelector('#menuGrid [data-a="dungeon"]');
  if(b)b.onclick=()=>{sheetOv.classList.remove('show');main()};
};
const _badges=window.updateBadges;
window.updateBadges=function(){
  _badges.apply(this,arguments);
  if(!game||game.tcg!=='magic')return;
  game.players.forEach((p,i)=>{const el=$('#badges'+i);if(!el)return;
    let h='';
    if(game.initiative===i)h+='<span class="badge ini">⚔️ Initiative</span>';
    const S=game.dj&&game.dj[i];
    if(S&&S.d)h+=`<span class="badge dj">🗺️ ${esc(DUNGEONS[S.d].rooms[S.r][0])}</span>`;
    else if(S&&S.done.length)h+=`<span class="badge dj">🏁 ${S.done.length} donjon${S.done.length>1?'s':''}</span>`;
    if(h)el.insertAdjacentHTML('beforeend',h);
  });
};
const _reset=window.resetBoardState;
if(_reset)window.resetBoardState=function(){const r=_reset.apply(this,arguments);if(game){game.dj={};game.initiative=null}return r};
})();
