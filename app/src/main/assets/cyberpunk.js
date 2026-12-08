/* =====================================================================
   Cyberpunk TCG dans le compteur
   - 2 joueurs, 6 dés de Gig chacun (d4, d6, d8, d10, d12, d20)
   - Gigs = nombre de dés dans sa zone de Gigs ; Street Cred = somme des valeurs
   - Victoire : commencer son tour avec 7 Gigs ; prolongation après le 7e tour
     du dernier joueur : 7 Gigs = victoire immédiate
   ===================================================================== */
(function(){
"use strict";
const DICE=[4,6,8,10,12,20];

/* ---------- Configuration ---------- */
window.cpSetup=Object.assign({names:['',''],random:true},load('cdp_cp_setup',{}));
const S=window.cpSetup;
function saveCp(){store('cdp_cp_setup',S)}
function renderCpSetup(){
  const sc=document.querySelector('#setupCp .scroll');if(sc&&!sc.querySelector('.cpbanner'))sc.insertAdjacentHTML('afterbegin','<div class="cpbanner"></div>');
  defAv(S,2);
  let h='';
  for(let i=0;i<2;i++)h+=`<div class="prow">${avBtn(i,S.avatars[i],COLORS[i][0])}<input class="field" data-i="${i}" maxlength="18" placeholder="Joueur ${i+1}" value="${esc(S.names[i]||'')}"></div>`;
  $('#cpNames').innerHTML=h;
  document.querySelectorAll('#cpNames input').forEach(inp=>inp.oninput=()=>{S.names[+inp.dataset.i]=inp.value;saveCp()});
  bindAv('#cpNames',S,saveCp,renderCpSetup);
  $('#cpRandSw').classList.toggle('on',S.random);
}
$('#cpRandToggle').onclick=()=>{S.random=!S.random;saveCp();$('#cpRandSw').classList.toggle('on',S.random)};
window.cpNewDice=()=>({turn:[0,0],ot:false,dice:[0,1].flatMap(o=>DICE.map(d=>({o,d,v:null,at:-1})))});
$('#cpStartBtn').onclick=()=>{
  defAv(S,2);
  game={tcg:'cyberpunk',players:[0,1].map(i=>({name:(S.names[i]||'').trim()||`Joueur ${i+1}`,named:!!(S.names[i]||'').trim(),avatar:S.avatars[i],life:0,start:0,gigs:0})),cp:cpNewDice()};
  initMatch();saveGame();startBoard();
  if(S.random)setTimeout(pickFirst,450);
};
const _show=window.show;
window.show=function(id){_show.apply(this,arguments);if(id==='setupCp')renderCpSetup()};
renderMatchBoxes();

/* ---------- Fond du compteur (motif original : circuits) ---------- */
if(window.TCG_BG){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice"><g opacity=".2" fill="none" stroke="#fff" stroke-width="2">
<path d="M10 40 H70 L90 60 H140 L160 40 H190"/><path d="M10 160 H50 L70 140 H130 L150 160 H190"/><path d="M40 10 V50 M160 150 V190 M100 60 V140"/>
<polygon points="100,70 130,100 100,130 70,100" stroke-width="3"/><polygon points="100,84 116,100 100,116 84,100"/>
<circle cx="70" cy="40" r="4" fill="#fff"/><circle cx="160" cy="40" r="4" fill="#fff"/><circle cx="50" cy="160" r="4" fill="#fff"/><circle cx="150" cy="160" r="4" fill="#fff"/></g></svg>`;
  TCG_BG.cyberpunk=`url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/* ---------- Règles ---------- */
if(window.RULES)RULES.cyberpunk={title:'Cyberpunk TCG',sections:[
 ['But du jeu',[
  'Partie à 2 joueurs. Chacun dirige un gang de Night City avec 3 Légendes et un deck de 40 à 50 cartes (3 exemplaires maximum d\'une carte).',
  'Il n\'y a pas de points de vie : on gagne avec des Gigs, représentés par 6 dés (d4, d6, d8, d10, d12 et d20). Chaque dé compte pour 1 Gig, quelle que soit sa valeur.',
  'Tu gagnes si tu commences ton tour avec au moins 7 Gigs dans ta zone de Gigs (avant d\'en prendre un nouveau).']],
 ['Prolongation',[
  'Elle commence après le 7e tour du dernier joueur : c\'est la mort subite, le premier qui contrôle 7 Gigs gagne immédiatement.']],
 ['Street Cred',[
  'C\'est la somme des valeurs visibles des dés dans ta zone de Gigs. Certaines cartes demandent un minimum de Street Cred pour s\'activer.']],
 ['Tour de jeu',[
  'Début de tour : on redresse ses cartes, on pioche 1 carte, puis on prend un dé chez son fixer, on le lance et on le pose dans sa zone de Gigs. Le d20 se prend toujours en dernier.',
  'Phase principale : vendre une carte pour 1 Eddie (une fois par tour), jouer des cartes en payant leur coût en Eddies, appeler une Légende (1 Eddie, une fois par tour) et attaquer avec ses unités.',
  'Une attaque réussie vole des Gigs à son Rival : 1 Gig avec 1 de puissance ou plus, 2 avec 10 ou plus, 3 avec 20 ou plus.']],
 ['Mise en place',[
  'Main de départ : 6 cartes, un mulligan possible.',
  'Chaque joueur lance un d20 : le plus haut choisit qui commence. Le premier joueur dépense ses deux Légendes de gauche et ne les redresse pas à son premier tour.']]
]};

/* ---------- Gestion des dés de Gig ---------- */
function sync(){
  const C=game.cp;
  game.players.forEach((p,i)=>{const mine=C.dice.filter(x=>x.at===i);p.gigs=mine.length;
    const sum=mine.reduce((a,x)=>a+(x.v||0),0);p.life=Math.max(0,sum+(p.credAdj||0));updateLife(i)});
  saveGame();updateBadges();drawTrays();
  if(C.ot){const w=game.players.findIndex(p=>p.gigs>=7);if(w>=0)winAsk(w,'en prolongation')}
}
function winAsk(w,why){
  const p=game.players[w];vibrate(80);callout(w,'7 Gigs !',3000);
  openModal(`<h3>🏆 ${esc(p.name)} gagne ${why} !</h3><p class="m">${p.gigs} Gigs · ${p.life} Street Cred</p>
    ${game.recorded?'':(allNamed()||isBo3())?'<button class="btn" id="cwOk">'+(isBo3()?'Valider la manche':'Enregistrer la victoire')+'</button>':'<p class="m">Entre le nom des deux joueurs (« Modifier ») pour garder la victoire dans l\'historique.</p>'}<button class="btn ghost" id="cwNo">Fermer</button>`);
  const ok=$('#cwOk');if(ok)ok.onclick=()=>{closeModal();recordWin(w)};
  $('#cwNo').onclick=closeModal;
}
const roll=d=>1+rnd(d);
function dieLabel(x){return `d${x.d}${x.v!=null?' · '+x.v:''}`}
function gigModal(act,arg){
  if(!game.cp)game.cp=cpNewDice();
  const C=game.cp,P=game.players;
  const draw=()=>{
    openModal(`<h3>🎲 Gigs</h3>
      ${C.ot?'<p class="m" style="color:var(--gold);font-weight:800">⏱️ Prolongation : le premier à 7 Gigs gagne immédiatement !</p>':'<p class="m">Commence ton tour avec 7 Gigs pour gagner. Touche un dé pour changer sa valeur, le relancer ou le rendre.</p>'}
      ${P.map((p,i)=>{const mine=C.dice.filter(x=>x.at===i),fix=C.dice.filter(x=>x.o===i&&x.at===-1);
        return `<div class="cpbox" style="--pc:${COLORS[i][0]}"><div class="cphd"><b>${esc(p.name)}</b><span>Tour ${C.turn[i]} · 🎲 ${mine.length} · ⭐ ${p.life}</span></div>
          <div class="cpdice">${mine.length?mine.map(x=>{const k=C.dice.indexOf(x);return `<button class="cpd sd${x.d} ${x.o!==i?'stolen':''}" data-k="${k}" style="--oc:${COLORS[x.o][0]}"><small>d${x.d}</small><b>${x.v}</b></button>`}).join(''):'<span class="note" style="margin:0">Aucun Gig</span>'}</div>
          <div class="cpfix">Fixer : ${fix.length?fix.map(x=>'d'+x.d).join(' · '):'vide'}</div>
          <div class="cpbtns"><button data-start="${i}">▶ Début de tour</button><button data-take="${i}" ${fix.length?'':'disabled'}>🎲 Prendre</button><button data-steal="${i}" ${C.dice.some(x=>x.at===1-i)?'':'disabled'}>🗡 Voler</button></div></div>`}).join('')}
      <button class="btn ghost" id="cpClose">Fermer</button>`);
    document.querySelectorAll('#modal [data-k]').forEach(b=>b.onclick=()=>dieMenu(+b.dataset.k));
    document.querySelectorAll('#modal [data-start]').forEach(b=>b.onclick=()=>startTurn(+b.dataset.start));
    document.querySelectorAll('#modal [data-take]').forEach(b=>b.onclick=()=>take(+b.dataset.take));
    document.querySelectorAll('#modal [data-steal]').forEach(b=>b.onclick=()=>steal(+b.dataset.steal));
    $('#cpClose').onclick=closeModal;
  };
  const startTurn=i=>{
    if(C.turn[0]>=7&&C.turn[1]>=7&&!C.ot){C.ot=true;toast('⏱️ Prolongation ! 7 Gigs = victoire immédiate',3000)}
    C.turn[i]++;saveGame();updateBadges();
    if(C.dice.filter(x=>x.at===i).length>=7){sync();winAsk(i,'en commençant son tour avec 7 Gigs');return}
    if(window.tcStart&&game.tc&&game.tc.on)tcStart(i);
    if(C.dice.some(x=>x.o===i&&x.at===-1))take(i,true);else{toast(`${esc(P[i].name)} : plus de dé chez le fixer`,1800);draw()}
  };
  const quick=act;
  const take=(i,auto)=>{
    const fix=C.dice.filter(x=>x.o===i&&x.at===-1);if(!fix.length){draw();return}
    const ok=fix.filter(x=>x.d!==20).length?fix.filter(x=>x.d!==20):fix;
    openModal(`<h3>🎲 ${esc(P[i].name)} prend un Gig</h3><p class="m">${auto?'Début de tour : choisis':'Choisis'} le dé à prendre chez ton fixer. Il est lancé automatiquement.${fix.some(x=>x.d===20)&&ok.length<fix.length?'':fix.some(x=>x.d===20)?'':''}${fix.some(x=>x.d===20)&&fix.length>1?' Le d20 se prend toujours en dernier.':''}</p>
      <div class="cpdice big">${ok.map(x=>`<button class="cpd sd${x.d}" data-pk="${C.dice.indexOf(x)}" style="--oc:${COLORS[i][0]}"><b>d${x.d}</b></button>`).join('')}</div>
      <button class="btn ghost" id="tkNo">Annuler</button>`);
    document.querySelectorAll('#modal [data-pk]').forEach(b=>b.onclick=()=>{
      const x=C.dice[+b.dataset.pk],v=roll(x.d);
      document.querySelectorAll('#modal [data-pk]').forEach(o=>{if(o!==b)o.style.opacity=.25;o.onclick=null});
      rollAnim([b],x.d,v,()=>{x.v=v;x.at=i;sync();
        toast(`🎲 ${esc(P[i].name)} : d${x.d} → <b>${x.v}</b>`,2000);
        if(!(C.ot&&P[i].gigs>=7)){if(quick)closeModal();else draw()}});
    });
    $('#tkNo').onclick=quick?closeModal:draw;
  };
  const steal=i=>{
    const r=1-i,list=C.dice.filter(x=>x.at===r);
    openModal(`<h3>🗡 ${esc(P[i].name)} vole un Gig</h3><p class="m">Choisis le dé à voler dans la zone de Gigs de ${esc(P[r].name)} (il garde sa valeur). Une unité vole 1 Gig avec 1 de puissance ou plus, 2 avec 10 ou plus, 3 avec 20 ou plus.</p>
      <div class="cpdice big">${list.map(x=>`<button class="cpd sd${x.d}" data-sk="${C.dice.indexOf(x)}" style="--oc:${COLORS[x.o][0]}"><small>d${x.d}</small><b>${x.v}</b></button>`).join('')}</div>
      <button class="btn ghost" id="stNo">Terminé</button>`);
    document.querySelectorAll('#modal [data-sk]').forEach(b=>b.onclick=()=>{
      const x=C.dice[+b.dataset.sk];x.at=i;vibrate(30);sync();
      toast(`🗡 ${esc(P[i].name)} vole le d${x.d} (${x.v})`,1800);
      if(!(C.ot&&P[i].gigs>=7)){if(quick)closeModal();else if(C.dice.some(y=>y.at===r))steal(i);else draw()}
    });
    $('#stNo').onclick=quick?closeModal:draw;
  };
  const dieMenu=k=>{
    const x=C.dice[k];
    openModal(`<h3>🎲 d${x.d} de ${esc(P[x.o].name)}</h3><p class="m">Dans la zone de Gigs de ${esc(P[x.at].name)}.</p>
      <div class="tokrow"><span class="l">Valeur</span><button class="tb" data-dv="-1">−</button><b>${x.v}</b><button class="tb" data-dv="1">+</button></div>
      <button class="btn" id="dRe">🎲 Relancer</button>
      <button class="btn ghost" id="dBack">↩ Remettre chez son fixer</button>
      <button class="btn ghost" id="dOk">Retour</button>`);
    document.querySelectorAll('#modal [data-dv]').forEach(b=>b.onclick=()=>{x.v=Math.max(1,Math.min(x.d,x.v+ +b.dataset.dv));sync();dieMenu(k)});
    $('#dRe').onclick=()=>{const v=roll(x.d);rollAnim([document.querySelector('#modal .tokrow b')],x.d,v,()=>{x.v=v;sync();toast(`d${x.d} → <b>${x.v}</b>`,1500);dieMenu(k)})};
    $('#dBack').onclick=()=>{x.at=-1;x.v=null;sync();if(quick)closeModal();else draw()};
    $('#dOk').onclick=quick?closeModal:draw;
  };
  if(act==='take')take(arg);else if(act==='steal')steal(arg);else if(act==='die')dieMenu(arg);else if(act==='start')startTurn(arg);else draw();
}

/* ---------- Plateau de dés sur le compteur de chaque joueur ---------- */
UNITS.cyberpunk='⭐ Street Cred';
function drawTrays(){
  if(!game||game.tcg!=='cyberpunk')return;
  if(!game.cp)game.cp=cpNewDice();
  const C=game.cp;
  game.players.forEach((p,i)=>{
    p.gigs=C.dice.filter(x=>x.at===i).length;
    document.querySelectorAll(`#board .cell[data-p="${i}"] .inner`).forEach(inner=>{
      let t=inner.querySelector('.cptray');if(!t){t=document.createElement('div');t.className='cptray';inner.appendChild(t)}
      const mine=C.dice.filter(x=>x.at===i),fix=C.dice.filter(x=>x.o===i&&x.at===-1),sum=mine.reduce((a,x)=>a+(x.v||0),0);
      const fixOk=fix.filter(x=>x.d!==20).length?fix.filter(x=>x.d!==20):fix;
      t.innerHTML=`<div class="cpt-h"><b>🎲 ${mine.length} Gig${mine.length>1?'s':''}${mine.length>=7?' 🏆':''}</b><span>Σ ${sum} → ⭐ ${p.life}</span><span class="tr">Tour ${C.turn[i]}</span>${C.ot?'<span class="ot">⏱️ Prolongation</span>':''}</div>
        <div class="cpt-d">${mine.map(x=>`<button class="cpd sd${x.d} ${x.o!==i?'stolen':''}" data-k="${C.dice.indexOf(x)}" style="--oc:${COLORS[x.o][0]}"><small>d${x.d}</small><b>${x.v}</b></button>`).join('')}
        ${fix.map(x=>`<button class="cpd sd${x.d} fix ${fixOk.includes(x)?'':'wait'}" data-take="${C.dice.indexOf(x)}" style="--oc:${COLORS[i][0]}"><small>fixer</small><b>d${x.d}</b></button>`).join('')}</div>
         <div class="cpt-b"><button data-roll="1" ${mine.length?'':'disabled'}>🎲 Relancer un dé</button><button data-steal="1" ${C.dice.some(x=>x.at===1-i)?'':'disabled'}>🗡 Voler un dé</button><button data-start="1">▶ Début de tour</button></div>`;
      const stop=e=>{e.stopPropagation()};
      ['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup'].forEach(ev=>t.addEventListener(ev,stop));
      t.querySelectorAll('[data-k]').forEach(b=>b.onclick=e=>{e.stopPropagation();gigModal('die',+b.dataset.k)});
      t.querySelectorAll('[data-take]').forEach(b=>b.onclick=e=>{e.stopPropagation();const x=C.dice[+b.dataset.take];
        if(b.classList.contains('wait')){toast('Le d20 se prend toujours en dernier.',1800);return}
        const v=1+rnd(x.d),k=C.dice.indexOf(x);
        rollAnim([...document.querySelectorAll(`#board .cell[data-p="${i}"] [data-take="${k}"]`)],x.d,v,()=>{x.v=v;x.at=i;sync();toast(`🎲 ${esc(p.name)} : d${x.d} → <b>${x.v}</b>`,1800)})});
      t.querySelector('[data-steal]').onclick=e=>{e.stopPropagation();gigModal('steal',i)};
      t.querySelector('[data-start]').onclick=e=>{e.stopPropagation();gigModal('start',i)};
      t.querySelector('[data-roll]').onclick=e=>{e.stopPropagation();
        const list=C.dice.filter(x=>x.at===i);if(!list.length)return;
        openModal(`<h3>🎲 Relancer un dé</h3><p class="m">Choisis le dé de ${esc(p.name)} à relancer.</p><div class="cpdice big">${list.map(x=>`<button class="cpd sd${x.d}" data-rr="${C.dice.indexOf(x)}" style="--oc:${COLORS[x.o][0]}"><small>d${x.d}</small><b>${x.v}</b></button>`).join('')}</div><button class="btn ghost" id="rrNo">Annuler</button>`);
        document.querySelectorAll('#modal [data-rr]').forEach(b=>b.onclick=()=>{const x=C.dice[+b.dataset.rr],v=1+rnd(x.d);
          document.querySelectorAll('#modal [data-rr]').forEach(o=>{if(o!==b)o.style.opacity=.25;o.onclick=null});
          rollAnim([b],x.d,v,()=>{x.v=v;sync();toast(`🎲 d${x.d} → <b>${v}</b>`,1600);setTimeout(closeModal,500)})});
        $('#rrNo').onclick=closeModal;
      };
    });
  });
}
const diceSum=i=>game.cp?game.cp.dice.filter(x=>x.at===i).reduce((a,x)=>a+(x.v||0),0):0;
const _clCp=window.changeLife;
window.changeLife=function(i,d,k){const r=_clCp.apply(this,arguments);
  try{if(game&&game.tcg==='cyberpunk'&&(!k||k==='life')){const p=game.players[i];p.credAdj=p.life-diceSum(i)}}catch(e){}return r};
/* Jet de dé animé : le chiffre défile puis s'arrête sur le résultat */
function rollAnim(els,d,final,cb){
  els=els.filter(Boolean);
  if(!els.length){cb();return}
  els.forEach(e=>e.classList.add('rolling'));vibrate(15);
  let n=0;const it=setInterval(()=>{els.forEach(e=>{const b=e.querySelector('b')||e;b.textContent=1+rnd(d)});if(++n%3===0)vibrate(5)},60);
  setTimeout(()=>{clearInterval(it);els.forEach(e=>{e.classList.remove('rolling');const b=e.querySelector('b')||e;b.textContent=final});vibrate(30);setTimeout(cb,250)},800);
}
window.cpRollAnim=rollAnim;
const _rbCp=window.renderBoard;
window.renderBoard=function(){const r=_rbCp.apply(this,arguments);try{drawTrays()}catch(e){}return r};

/* ---------- Menu de partie ---------- */
ACTIONS.gigs=['🎲','Gigs'];
MENUS.cyberpunk.unshift('gigs');
const _renderMenu=window.renderMenu;
window.renderMenu=function(){
  _renderMenu.apply(this,arguments);
  const b=document.querySelector('#menuGrid [data-a="gigs"]');
  if(b)b.onclick=()=>{sheetOv.classList.remove('show');gigModal()};
};
/* Badge : tour et prolongation */
const _badges=window.updateBadges;
window.updateBadges=function(){
  _badges.apply(this,arguments);
  if(!game||game.tcg!=='cyberpunk'||!game.cp)return;
  game.players.forEach((p,i)=>{const el=$('#badges'+i);if(!el)return;
    });
};

const css=document.createElement('style');
css.textContent=`
.badge.cpb{background:#f3e600;color:#1b0b2e}
.cpbox{border-radius:14px;background:var(--panel);padding:10px;margin-bottom:10px;box-shadow:inset 4px 0 0 var(--pc)}
.cphd{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.cphd span{color:var(--muted);font-weight:700;font-size:13px}
.cpdice{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}
.cpdice.big{justify-content:center;margin:10px 0 14px}
.cpd{min-width:48px;height:52px;border-radius:12px;background:#1b0b2e;border:2px solid var(--oc);display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}
.cpd small{font-size:10px;color:var(--muted);font-weight:800}.cpd b{font-size:20px;color:#f3e600}
.cpdice.big .cpd{min-width:62px;height:62px}
.cpd.stolen{border-style:dashed}
.cpfix{font-size:12px;color:var(--muted);font-weight:700;margin-bottom:8px}
.cpbtns{display:flex;gap:6px}.cpbtns button{flex:1;padding:9px 4px;border-radius:10px;background:#2a2e3a;font-weight:800;font-size:12.5px}
.cpbtns button:disabled{opacity:.35}
.cptray{position:absolute;left:4%;right:4%;bottom:3%;z-index:6;background:rgba(10,4,20,.72);border:1.5px solid #f3e60066;border-radius:14px;padding:6px 8px;backdrop-filter:blur(2px)}
.cpt-h{display:flex;gap:8px;align-items:center;font-size:12.5px;margin-bottom:4px}.cpt-h b{color:#f3e600}.cpt-h span{color:#bfe8ff;font-weight:800}.cpt-h .ot{color:#ff8a5a}.cpt-h .tr{margin-left:auto;color:#f3e600aa}
.cpt-d{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:5px}
.cptray .cpd{min-width:36px;height:38px;border-radius:9px}.cptray .cpd b{font-size:15px}.cptray .cpd small{font-size:8.5px}
.cptray .cpd.fix{background:transparent;border-style:dotted;opacity:.75}.cptray .cpd.fix b{color:#fff;font-size:12px}.cptray .cpd.wait{opacity:.3}
.cpt-b{display:flex;gap:5px}.cpt-b button{flex:1;padding:6px 2px;border-radius:9px;background:#2a1840;color:#fff;font-weight:800;font-size:11.5px;border:1px solid #f3e60055}
.cpt-b button:disabled{opacity:.35}
.cpd.rolling{animation:cpRoll .18s linear infinite;border-color:#f3e600!important;box-shadow:0 0 14px #f3e600aa}
.cpd.rolling b{color:#fff!important}
@keyframes cpRoll{0%{transform:rotate(-12deg) scale(1.08)}50%{transform:rotate(12deg) scale(1.12)}100%{transform:rotate(-12deg) scale(1.08)}}
.tokrow b.rolling{display:inline-block;animation:cpRoll .18s linear infinite;color:#f3e600}
/* Menu Cyberpunk : illustration */
.tcg[data-t="cyberpunk"]{background:#0a0414 url(cp_menu.jpg) center/cover!important}
.tcg[data-t="cyberpunk"] .sym{display:none}
.tcg[data-t="cyberpunk"] b,.tcg[data-t="cyberpunk"] small{text-shadow:0 2px 6px #000}
#setupCp .cpbanner{height:min(26vh,190px);margin:0 0 6px}
#setupCp{background:linear-gradient(180deg,rgba(5,2,12,0) 0%,rgba(5,2,12,.35) 22%,rgba(5,2,12,.82) 45%,rgba(5,2,12,.9) 100%),url(cp_menu.jpg) center top/cover no-repeat #05020c}
#setupCp .top{background:transparent}#setupCp .top b{visibility:hidden}
.tcg[data-t="cyberpunk"] .tag{display:none}
.tcg[data-t="cyberpunk"]{background-position:center top!important}`;
document.head.appendChild(css);
})();

/* Menu Riftbound : illustration */
(function(){const c=document.createElement('style');c.textContent=`
.tcg[data-t="riftbound"]{background:#0a1a33 url(rb_menu.jpg) center 12%/cover!important}
.tcg[data-t="riftbound"] .art,.tcg[data-t="riftbound"] .sym,.tcg[data-t="riftbound"] .tag{display:none}
.tcg[data-t="riftbound"] b,.tcg[data-t="riftbound"] small{text-shadow:0 2px 6px #000}
#setupRb{background:linear-gradient(180deg,rgba(6,10,24,0) 0%,rgba(6,10,24,.3) 20%,rgba(6,10,24,.82) 42%,rgba(6,10,24,.92) 100%),url(rb_menu.jpg) center top/cover no-repeat #060a18}
#setupRb .top{background:transparent}#setupRb .top b{visibility:hidden}
#setupRb .rbspace{height:min(30vh,230px)}
.tcg[data-t="riftbound"] b{visibility:hidden}`;document.head.appendChild(c);
const sc=document.querySelector('#setupRb .scroll');if(sc)sc.insertAdjacentHTML('afterbegin','<div class="rbspace"></div>');})();

/* Menu Magic : illustration */
(function(){const c=document.createElement('style');c.textContent=`
.tcg[data-t="magic"]{background:#2a1a08 url(mtg_menu.jpg) center 8%/cover!important}
.tcg[data-t="magic"] .art,.tcg[data-t="magic"] .sym,.tcg[data-t="magic"] .tag{display:none}
.tcg[data-t="magic"] b,.tcg[data-t="magic"] small{visibility:hidden}
#setup{background:linear-gradient(180deg,rgba(14,10,6,0) 0%,rgba(14,10,6,.25) 20%,rgba(14,10,6,.82) 38%,rgba(14,10,6,.92) 100%),url(mtg_menu.jpg) 50% 54px/100% auto no-repeat #0e0a06}
#setup .top{background:transparent}#setup .top b{visibility:hidden}
#setup .mtgspace{height:min(22vh,170px)}`;document.head.appendChild(c);
const sc=document.querySelector('#setup .scroll');if(sc)sc.insertAdjacentHTML('afterbegin','<div class="mtgspace"></div>');})();

/* Menu Yu-Gi-Oh! : illustration */
(function(){const c=document.createElement('style');c.textContent=`
.tcg[data-t="ygo"]{background:#2a1006 url(ygo_menu.jpg) center 42%/cover!important}
.tcg[data-t="ygo"] .art,.tcg[data-t="ygo"] .sym,.tcg[data-t="ygo"] .tag{display:none}
.tcg[data-t="ygo"] b,.tcg[data-t="ygo"] small{visibility:hidden}
#setupYgo{background:linear-gradient(180deg,rgba(16,8,4,0) 0%,rgba(16,8,4,.2) 22%,rgba(16,8,4,.82) 40%,rgba(16,8,4,.92) 100%),url(ygo_menu.jpg) 50% -150px/100% auto no-repeat #100804}
#setupYgo .top{background:transparent}#setupYgo .top b{visibility:hidden}
#setupYgo .ygospace{height:min(24vh,190px)}`;document.head.appendChild(c);
const sc=document.querySelector('#setupYgo .scroll');if(sc)sc.insertAdjacentHTML('afterbegin','<div class="ygospace"></div>');})();

/* Menu Star Wars : illustration */
(function(){const c=document.createElement('style');c.textContent=`
.tcg[data-t="sw"]{background:#050814 url(sw_menu.jpg) center 46%/cover!important}
.tcg[data-t="sw"] .art,.tcg[data-t="sw"] .sym,.tcg[data-t="sw"] .tag{display:none}
.tcg[data-t="sw"] b,.tcg[data-t="sw"] small{visibility:hidden}
#setupSw{background:linear-gradient(180deg,rgba(4,6,16,0) 0%,rgba(4,6,16,.2) 26%,rgba(4,6,16,.82) 42%,rgba(4,6,16,.92) 100%),url(sw_menu.jpg) 50% -150px/100% auto no-repeat #040610}
#setupSw .top{background:transparent}#setupSw .top b{visibility:hidden}
#setupSw .swspace{height:min(27vh,220px)}`;document.head.appendChild(c);
const sc=document.querySelector('#setupSw .scroll');if(sc)sc.insertAdjacentHTML('afterbegin','<div class="swspace"></div>');})();

/* Menus Lorcana, Flesh and Blood, Naruto : illustrations */
(function(){const L=[['lorcana','setupLor','lor_menu.jpg','8,4,24','lorspace'],['fab','setupFab','fab_menu.jpg','20,8,6','fabspace'],['naruto','setupNaruto','nar_menu.jpg','24,8,8','narspace']];
let css='';L.forEach(([t,s,img,rgb,sp])=>{css+=`
.tcg[data-t="${t}"]{background:rgb(${rgb}) url(${img}) center 42%/cover!important}
.tcg[data-t="${t}"] .art,.tcg[data-t="${t}"] .sym,.tcg[data-t="${t}"] .tag{display:none}
.tcg[data-t="${t}"] b,.tcg[data-t="${t}"] small{visibility:hidden}
#${s}{background:linear-gradient(180deg,rgba(${rgb},0) 0%,rgba(${rgb},.2) 26%,rgba(${rgb},.84) 44%,rgba(${rgb},.93) 100%),url(${img}) 50% -135px/100% auto no-repeat rgb(${rgb})}
#${s} .top{background:transparent}#${s} .top b{visibility:hidden}
#${s} .${sp}{height:min(29vh,235px)}`;});
const c=document.createElement('style');c.textContent=css;document.head.appendChild(c);
L.forEach(([t,s,img,rgb,sp])=>{const sc=document.querySelector('#'+s+' .scroll');if(sc)sc.insertAdjacentHTML('afterbegin','<div class="'+sp+'"></div>');});})();

/* Dés en forme de vrais dés */
(function(){const c=document.createElement('style');c.textContent=`
.cpd[class*=" sd"]{position:relative;background:none!important;border:none!important;border-radius:0!important;width:52px;min-width:0!important;height:52px!important;padding:0;isolation:isolate}
.cpd[class*=" sd"]::before,.cpd[class*=" sd"]::after{content:'';position:absolute;z-index:-1}
.cpd[class*=" sd"]::before{inset:0;background:var(--oc)}
.cpd[class*=" sd"]::after{inset:3px;background:radial-gradient(circle at 35% 25%,#3a1a5e,#14071f 70%)}
.cpd.sd4::before,.cpd.sd4::after{clip-path:polygon(50% 0,100% 100%,0 100%)}
.cpd.sd6::before,.cpd.sd6::after{clip-path:polygon(10% 0,90% 0,100% 10%,100% 90%,90% 100%,10% 100%,0 90%,0 10%)}
.cpd.sd8::before,.cpd.sd8::after{clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}
.cpd.sd10::before,.cpd.sd10::after{clip-path:polygon(50% 0,100% 40%,50% 100%,0 40%)}
.cpd.sd12::before,.cpd.sd12::after{clip-path:polygon(50% 0,100% 37%,81% 100%,19% 100%,0 37%)}
.cpd.sd20::before,.cpd.sd20::after{clip-path:polygon(50% 0,96% 25%,96% 75%,50% 100%,4% 75%,4% 25%)}
.cpd.sd4{padding-top:14px!important}.cpd.sd4 small{display:none}
.cpd.sd8 small,.cpd.sd10 small{font-size:8px!important;margin-top:-2px}
.cpd.sd20::after{background:linear-gradient(30deg,transparent 49%,#ffffff1c 50%,transparent 51%),linear-gradient(-30deg,transparent 49%,#ffffff1c 50%,transparent 51%),radial-gradient(circle at 35% 25%,#3a1a5e,#14071f 70%)}
.cpdice.big .cpd[class*=" sd"]{width:66px;height:66px!important}
.cptray .cpd[class*=" sd"]{width:42px;height:42px!important}
.cptray .cpd.sd4{padding-top:12px!important}
.cpd.stolen::after{background:repeating-linear-gradient(45deg,#ffffff14 0 3px,transparent 3px 7px),radial-gradient(circle at 35% 25%,#3a1a5e,#14071f 70%)}
.cptray .cpd.fix::after{background:#0a0414e0}.cptray .cpd.fix::before{opacity:.6}
.cpd[class*=" sd"].rolling{box-shadow:none!important;filter:drop-shadow(0 0 8px #f3e600)}
.cpd[class*=" sd"].rolling::before{background:#f3e600}
.cpd[class*=" sd"] b,.cpd[class*=" sd"] small{position:relative;text-shadow:0 1px 3px #000}
`;document.head.appendChild(c)})();
