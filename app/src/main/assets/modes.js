/* =====================================================================
   Modes de jeu supplémentaires du compteur
   - Défis aléatoires (tous les jeux)
   - Magic : Treachery (rôles cachés), Planechase (plans + dé planaire),
             Archenemy (pioche de plans machiavéliques / schemes)
   Les cartes Planechase et Archenemy viennent de Scryfall.
   ===================================================================== */
(function(){
"use strict";

/* ---------- Outils ---------- */
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[rnd(a.length)];
const getJson=url=>window.swdGetJson?swdGetJson(url):fetch(url).then(r=>r.json());
const redraw=()=>{saveGame();updateBadges()};

/* ---------- Styles ---------- */
const css=document.createElement('style');
css.textContent=`
.badge.trl{background:#f3c969;color:#2a1c00}.badge.trg{background:#4c8bf5;color:#fff}
.badge.tra{background:#b3262e;color:#fff}.badge.trt{background:#6b2fa3;color:#fff}.badge.trh{background:rgba(0,0,0,.55);color:#ddd}
.badge.plane{background:#1d6b5a;color:#d9fff3}
.md-card{display:block;width:100%;border-radius:12px;margin:6px 0 10px;box-shadow:0 6px 24px rgba(0,0,0,.5)}
.md-card.hz{aspect-ratio:88/63;object-fit:cover}
.md-big{font-size:28px;font-weight:900;text-align:center;margin:8px 0}
.md-role{border-radius:16px;padding:18px 14px;text-align:center;margin:8px 0 12px}
.md-role b{display:block;font-size:26px;margin-bottom:6px}
.md-role p{margin:0;font-size:14.5px;line-height:1.45}
.md-row{display:flex;align-items:center;gap:8px;background:var(--panel);border-radius:12px;padding:8px 10px;margin-bottom:6px}
.md-row .n{flex:1;font-weight:800}.md-row small{color:var(--muted);font-weight:600}
.md-row button{padding:7px 10px;border-radius:10px;background:#2a2e3a;font-weight:800;font-size:12.5px}
.md-die{font-size:54px;text-align:center;margin:6px 0}
.md-list{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:6px 0 10px}
.md-list button{padding:0;border-radius:10px;overflow:hidden;background:var(--panel);position:relative}
.md-list img{width:100%;display:block}
.md-list span{position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.75);font-size:11px;font-weight:800;padding:4px}
.md-chal{background:linear-gradient(135deg,#2a2140,#3d2a12);border-radius:16px;padding:18px 14px;margin:8px 0 12px;font-size:17px;font-weight:800;line-height:1.45;text-align:center}
.md-chal small{display:block;color:var(--gold);font-size:13px;margin-bottom:6px;text-transform:uppercase;letter-spacing:.06em}
#modeBox .toggle{width:100%;text-align:left;margin-bottom:8px}
`;
document.head.appendChild(css);

/* ===================================================================
   1. DÉFIS ALÉATOIRES
   =================================================================== */
const DEFIS_ALL=[
  'Pendant ton prochain tour, annonce à voix haute chaque carte que tu joues comme un commentateur sportif.',
  'Ton prochain tour doit durer moins de 60 secondes. Lance la minuterie !',
  'Joue ton prochain tour avec ta main non dominante uniquement.',
  'Tu ne peux pas parler jusqu\'à la fin de ton prochain tour (les gestes sont autorisés).',
  'Avant ton prochain tour, fais un compliment sincère à chaque adversaire.',
  'Choisis un adversaire : il choisit l\'ordre dans lequel tu résous tes effets au prochain tour.',
  'Raconte une courte histoire qui explique pourquoi ta prochaine carte jouée est là.',
  'Montre une carte de ta main à l\'adversaire de ton choix.',
  'Le prochain joueur qui gagne des points (vie, lore, score…) doit faire une danse de la victoire.',
  'Tu dois deviner à voix haute la prochaine carte que va jouer ton voisin de gauche. Si tu as raison, tout le monde t\'applaudit.',
  'Pendant un tour complet, appelle chaque carte par un surnom que tu inventes.',
  'Échange de place avec un autre joueur jusqu\'à la fin du tour (gardez vos cartes !).',
  'Avant ton prochain tour, prédis qui va gagner la partie. Si tu as raison, tu as le droit de te vanter.',
  'Ton prochain tour : tu ne peux attaquer ou agir qu\'envers le joueur qui a le plus de points.',
  'Ton prochain tour : tu ne peux pas attaquer ou cibler le joueur qui a le plus de points.',
  'Fais une alliance d\'un tour avec un adversaire. Vous ne pouvez pas vous attaquer avant ton prochain tour.',
  'Annonce à voix haute ton plan pour le tour avant de le jouer.',
  'Laisse l\'adversaire de ton choix lancer un dé à 6 faces : sur 1 ou 2, tu passes ta phase d\'attaque ce tour-ci.',
  'Joue ton prochain tour debout.',
  'Choisis un joueur : il reçoit le titre de « Champion du tour » et tout le monde doit l\'appeler ainsi.'
];
const DEFIS_MAGIC=[
  'Ton prochain sort doit être lancé en disant son nom avec une voix de méchant.',
  'Ce tour-ci, tu ne peux lancer qu\'un seul sort. Choisis bien !',
  'Ce tour-ci, tu dois lancer ton sort le plus cher si tu peux le payer.',
  'Ce tour-ci, tu ne peux pas jouer de terrain (sauf si tu n\'en as aucun en jeu).',
  'Chaque joueur révèle la carte du dessus de sa bibliothèque. Le coût le plus élevé gagne 2 points de vie.',
  'Tu dois attaquer ce tour-ci avec au moins une créature si tu peux.',
  'Le prochain joueur à lancer un éphémère doit le lancer en chantant son nom.',
  'Tous les joueurs gagnent 3 points de vie. Ceux qui ont le moins de vie en gagnent 5 à la place.',
  'Choisis un adversaire : vous échangez votre nombre de cartes en main à voix haute. Aucune autre information !',
  'Défi des couleurs : ce tour-ci, tu ne peux lancer que des sorts d\'une seule couleur.',
  'Chaque joueur avec un commandant en jeu (ou une créature légendaire) le présente en une phrase épique.',
  'Le joueur avec le plus de créatures doit en nommer une « capitaine » : si elle meurt, il perd 2 points de vie.',
  'Duel au sommet : toi et l\'adversaire de ton choix révélez la carte du dessus. Le coût de mana le plus bas perd 2 points de vie.',
  'Ce tour-ci, tu ne peux pas bloquer.'
];
const DEFIS_GAME={
  magic:DEFIS_MAGIC,
  lorcana:['Ce tour-ci, tu dois quêter avec au moins un personnage si tu peux.','Ce tour-ci, tu dois chanter une chanson si tu en as une en main (et chante-la vraiment !).','Ce tour-ci, tu ne peux pas défier.','Choisis un personnage en jeu : présente-le comme s\'il était le héros d\'un nouveau film.'],
  fab:['Ce tour-ci, tu dois attaquer avec ton arme si tu peux.','Ce tour-ci, tu ne peux pas défendre avec plus de 2 cartes.','Joue ton prochain tour en annonçant le pitch de chaque carte avant de la jouer.'],
  sw:['Ce tour-ci, tu dois attaquer la base adverse si tu peux.','Récite une réplique de film avant de jouer ta prochaine unité.','Ce tour-ci, tu ne peux pas prendre l\'initiative.'],
  riftbound:['Ce tour-ci, tu dois te déplacer vers un champ de bataille si tu peux.','Ce tour-ci, tu ne peux pas conquérir de champ de bataille déjà contrôlé par toi.'],
  ygo:['Ce tour-ci, tu dois faire au moins une invocation si tu peux.','Annonce le nom de ton prochain monstre comme dans l\'anime : « J\'invoque… ! »'],
  naruto:['Ce tour-ci, annonce le nom de chaque technique comme dans l\'anime avant de la jouer.','Ce tour-ci, tu dois tenter une mission si tu peux.']
};
function defiModal(){
  let last=null;
  const draw=(mode)=>{
    const pool=[...DEFIS_ALL,...(DEFIS_GAME[game.tcg]||[])];
    let txt=pick(pool);if(pool.length>1)while(txt===last)txt=pick(pool);last=txt;
    const who=mode==='all'?'Pour tout le monde':`Pour ${esc(game.players[rnd(game.players.length)].name)}`;
    openModal(`<h3>🎲 Défi aléatoire</h3>
      <div class="md-chal"><small>${who}</small>${esc(txt)}</div>
      <p class="m" style="text-align:center">Les défis sont pour s'amuser : la table peut refuser un défi qui change trop la partie.</p>
      <div style="display:flex;gap:8px"><button class="btn" id="dfOne" style="flex:1">🎯 Un joueur</button><button class="btn" id="dfAll" style="flex:1">👥 Tout le monde</button></div>
      <button class="btn ghost" id="dfClose">Fermer</button>`);
    vibrate(20);
    $('#dfOne').onclick=()=>draw('one');$('#dfAll').onclick=()=>draw('all');$('#dfClose').onclick=closeModal;
  };
  draw('one');
}

/* ===================================================================
   2. TREACHERY (rôles cachés)
   =================================================================== */
const ROLES={
  L:{n:'Leader',ic:'👑',cls:'trl',bg:'linear-gradient(135deg,#6b4c0c,#c99a2e)',win:'Ton rôle est connu de tous. Tu gagnes quand tous les Assassins et tous les Traîtres ont quitté la partie.'},
  G:{n:'Gardien',ic:'🛡️',cls:'trg',bg:'linear-gradient(135deg,#123a7a,#3d7fd6)',win:'Protège le Leader : tu gagnes avec lui quand tous les Assassins et Traîtres sont éliminés. Si le Leader meurt, tu perds.'},
  A:{n:'Assassin',ic:'🗡️',cls:'tra',bg:'linear-gradient(135deg,#5a0d12,#c2333b)',win:'Tu gagnes dès que le Leader a quitté la partie, tant qu\'au moins un Assassin est encore en jeu.'},
  T:{n:'Traître',ic:'🐍',cls:'trt',bg:'linear-gradient(135deg,#33104f,#7b3fc4)',win:'Tu dois être le dernier joueur en vie : tous les autres doivent quitter la partie, Leader compris.'}
};
const TR_DEAL={4:'LAAT',5:'LGAAT'};
function trDeal(){
  const n=game.players.length,roles=shuffle((TR_DEAL[n]||TR_DEAL[5].slice(0,n)).split(''));
  game.tr={roles,rev:roles.map(r=>r==='L'),over:false};
  game.monarch=null;
}
function trBadge(i){
  if(!game.tr)return '';
  const r=game.tr.roles[i];if(!r)return '';
  return game.tr.rev[i]?`<span class="badge ${ROLES[r].cls}">${ROLES[r].ic} ${ROLES[r].n}</span>`:'<span class="badge trh">🎭 Rôle caché</span>';
}
function roleCard(r){const R=ROLES[r];return `<div class="md-role" style="background:${R.bg}"><b>${R.ic} ${R.n}</b><p>${R.win}</p></div>`}
/* Distribution : le téléphone passe de main en main */
function trPass(i=0){
  if(i>=game.players.length){
    const L=game.tr.roles.indexOf('L');
    openModal(`<h3>🎭 Rôles distribués</h3><p class="m">Tout le monde connaît son rôle. Le Leader se révèle et commence la partie.</p>${roleCard('L')}<p class="md-big">${esc(game.players[L].name)}</p><button class="btn" id="trGo">C'est parti !</button>`);
    $('#trGo').onclick=()=>{closeModal();callout(L,'Leader : tu commences !',3200);if(game.tc&&game.tc.on&&window.tcStart)tcStart(L)};
    return;
  }
  const p=game.players[i];
  openModal(`<h3>🎭 Treachery</h3><p class="m">Passe le téléphone à <b>${esc(p.name)}</b>. Les autres joueurs ne regardent pas l'écran.</p>
    <p class="md-big">📱 ${esc(p.name)}</p><button class="btn" id="trSee">Je suis ${esc(p.name)} : voir mon rôle</button>`);
  $('#trSee').onclick=()=>{
    openModal(`<h3>🎭 ${esc(p.name)}, ton rôle :</h3>${roleCard(game.tr.roles[i])}<button class="btn" id="trHide">Cacher et passer au joueur suivant</button>`);
    vibrate(30);$('#trHide').onclick=()=>trPass(i+1);
  };
}
function trModal(){
  if(!game.tr)return;
  const n=game.players.length,cnt=game.tr.roles.reduce((a,r)=>(a[r]=(a[r]||0)+1,a),{});
  const draw=()=>{
    openModal(`<h3>🎭 Treachery</h3><p class="m">Rôles en jeu : ${Object.keys(ROLES).filter(k=>cnt[k]).map(k=>`${ROLES[k].ic} ${cnt[k]} ${ROLES[k].n}${cnt[k]>1?'s':''}`).join(' · ')}</p>
      ${game.players.map((p,i)=>{const r=game.tr.roles[i],rv=game.tr.rev[i];
        return `<div class="md-row"><span class="n">${esc(p.name)}<br><small>${rv?ROLES[r].ic+' '+ROLES[r].n:'🎭 Caché'}${p.life<=0?' · éliminé':''}</small></span>
          ${rv?'':`<button data-see="${i}">👁 Voir</button><button data-unv="${i}">Dévoiler</button>`}</div>`}).join('')}
      <details style="margin:8px 0"><summary style="font-weight:800;cursor:pointer">📖 Rappel des règles</summary>
        <p class="m" style="margin-top:8px">Chaque joueur reçoit un rôle secret ; seul le Leader est révélé et il commence. Un joueur peut dévoiler son rôle à tout moment (dans la version complète, chaque carte d'identité a un coût et un effet de dévoilement). Quand un joueur quitte la partie, son rôle est révélé. Victoires :<br>${Object.values(ROLES).map(R=>`<b>${R.ic} ${R.n}</b> — ${R.win}`).join('<br>')}<br><br>Cartes d'identité complètes et règles officielles : mtgtreachery.net</p></details>
      <button class="btn ghost" id="trRe">🔀 Redistribuer les rôles</button>
      <button class="btn ghost" id="trClose">Fermer</button>`);
    document.querySelectorAll('#modal [data-see]').forEach(b=>b.onclick=()=>{
      const i=+b.dataset.see,p=game.players[i];
      openModal(`<h3>👁 Rôle secret</h3><p class="m">Seul <b>${esc(p.name)}</b> doit regarder l'écran.</p><button class="btn" id="sOk">Je suis ${esc(p.name)}</button><button class="btn ghost" id="sNo">Annuler</button>`);
      $('#sOk').onclick=()=>{openModal(`<h3>${esc(p.name)}</h3>${roleCard(game.tr.roles[i])}<button class="btn" id="sHide">Cacher</button>`);$('#sHide').onclick=draw};
      $('#sNo').onclick=draw;
    });
    document.querySelectorAll('#modal [data-unv]').forEach(b=>b.onclick=()=>{
      const i=+b.dataset.unv;game.tr.rev[i]=true;redraw();vibrate(40);
      toast(`${ROLES[game.tr.roles[i]].ic} ${esc(game.players[i].name)} se dévoile : ${ROLES[game.tr.roles[i]].n} !`,3200);draw();trCheck();
    });
    $('#trRe').onclick=()=>{trDeal();redraw();trPass(0)};
    $('#trClose').onclick=closeModal;
  };
  draw();
}
function trCheck(){
  const T=game.tr;if(!T||T.over)return;
  const P=game.players,alive=i=>P[i].life>0,idx=r=>T.roles.map((x,i)=>x===r?i:-1).filter(i=>i>=0);
  const L=idx('L')[0],As=idx('A'),Ts=idx('T'),living=P.map((p,i)=>i).filter(alive);
  let win=null,who=[];
  if(living.length===1&&T.roles[living[0]]==='T'){win='T';who=living}
  else if(!alive(L)&&As.some(alive)){win='A';who=As}
  else if(alive(L)&&!As.some(alive)&&!Ts.some(alive)){win='L';who=[L,...idx('G')]}
  if(!win)return;
  T.over=true;T.rev=T.rev.map(()=>true);redraw();
  const title={L:'👑 Le Leader et ses Gardiens gagnent !',A:'🗡️ Les Assassins gagnent !',T:'🐍 Le Traître gagne !'}[win];
  setTimeout(()=>{
    openModal(`<h3>${title}</h3><p class="m">Vainqueur${who.length>1?'s':''} : <b>${who.map(i=>esc(P[i].name)).join(', ')}</b></p>
      ${P.map((p,i)=>`<div class="md-row"><span class="n">${esc(p.name)}</span><small>${ROLES[T.roles[i]].ic} ${ROLES[T.roles[i]].n}</small></div>`).join('')}
      <button class="btn" id="trEnd">OK</button>`);
    $('#trEnd').onclick=closeModal;vibrate(80);
  },700);
}

/* ===================================================================
   3. PLANECHASE et ARCHENEMY (cartes depuis Scryfall)
   =================================================================== */
const CACHE_V=1;
async function loadPool(kind){
  const key='cdp_pool_'+kind,c=load(key,null);
  if(c&&c.v===CACHE_V&&c.list&&c.list.length)return c.list;
  const q=kind==='planes'?'(t:plane or t:phenomenon)':'t:scheme';
  const grab=async(query)=>{
    let next='https://api.scryfall.com/cards/search?include_extras=true&unique=cards&order=name&q='+encodeURIComponent(query);const out=[];
    for(let i=0;i<6&&next;i++){let j;try{j=await getJson(next)}catch(e){if(/404/.test(e.message))break;throw e}
      (j.data||[]).forEach(x=>out.push(x));next=j.has_more?j.next_page:null}
    return out;
  };
  const en=await grab(q);
  let fr=[];try{fr=await grab(q+' lang:fr')}catch(e){}
  const frBy={};fr.forEach(x=>{if(x.oracle_id)frBy[x.oracle_id]=x});
  const seen=new Set(),list=[];
  en.forEach(x=>{
    const tl=x.type_line||'';if(kind==='planes'?!/Plane|Phenomenon/.test(tl):!/Scheme/.test(tl))return;
    if(seen.has(x.oracle_id||x.name))return;seen.add(x.oracle_id||x.name);
    const f=frBy[x.oracle_id],img=o=>o&&o.image_uris&&(o.image_uris.large||o.image_uris.normal);
    const im=img(f)||img(x);if(!im)return;
    list.push({n:(f&&f.printed_name)||x.name,t:tl,im,ph:/Phenomenon/.test(tl),on:/Ongoing/.test(tl),txt:(f&&f.printed_text)||x.oracle_text||''});
  });
  if(list.length)store(key,{v:CACHE_V,list});
  return list;
}
function loadingModal(t){openModal(`<h3>${t}</h3><p class="m">Chargement des cartes depuis Scryfall (une seule fois)…</p><div class="md-die">⏳</div><button class="btn ghost" id="ldX">Annuler</button>`);$('#ldX').onclick=closeModal}
function errModal(t){openModal(`<h3>${t}</h3><p class="m">Impossible de charger les cartes. Vérifie ta connexion et réessaie.</p><button class="btn ghost" id="erX">Fermer</button>`);$('#erX').onclick=closeModal}

/* ---- Planechase ---- */
async function planeModal(){
  const P=game.pc||(game.pc={deck:null,i:0,rolls:0,last:null});
  if(!P.deck){
    loadingModal('🌀 Planechase');
    let pool;try{pool=await loadPool('planes')}catch(e){errModal('🌀 Planechase');return}
    if(!pool.length){errModal('🌀 Planechase');return}
    P.deck=shuffle(pool.slice());P.i=0;P.rolls=0;P.last=null;saveGame();updateBadges();
  }
  const cur=()=>P.deck[P.i%P.deck.length];
  const walk=()=>{P.i++;P.last=null;saveGame();updateBadges();vibrate(40);toast(`🌀 Nouveau plan : ${esc(cur().n)}`,2400)};
  const draw=()=>{
    const c=cur(),cost=P.rolls;
    const res={walk:['🌀','Planeswalk ! Tu changes de plan.'],chaos:['✺','Chaos ! Déclenche l\'effet de chaos du plan.'],blank:['⬜','Rien ne se passe.']}[P.last]||null;
    openModal(`<h3>🌀 ${esc(c.n)}</h3><p class="m">${esc(c.t)}${c.ph?' — résous ce phénomène, puis change de plan.':''}</p>
      <img class="md-card" src="${esc(c.im)}" alt="">
      ${res?`<div class="md-die">${res[0]}</div><p class="m" style="text-align:center;font-weight:800">${res[1]}</p>`:''}
      ${c.ph?'<button class="btn" id="pcWalk">🌀 Phénomène résolu : plan suivant</button>':`<button class="btn" id="pcRoll">🎲 Lancer le dé planaire ${cost?`(coût : ${cost} mana)`:'(gratuit)'}</button>`}
      <div style="display:flex;gap:8px"><button class="btn ghost" id="pcTurn" style="flex:1">↻ Nouveau tour</button>${c.ph?'':'<button class="btn ghost" id="pcNext" style="flex:1">⏭ Changer de plan</button>'}</div>
      <details style="margin:4px 0 8px"><summary style="font-weight:800;cursor:pointer">📖 Rappel des règles</summary><p class="m" style="margin-top:8px">Pendant sa phase principale, quand la pile est vide, le joueur actif peut lancer le dé planaire. Le premier lancer du tour est gratuit, puis chaque lancer coûte 1 mana de plus. Le dé a 6 faces : 1 Planeswalk (on change de plan), 1 Chaos (l'effet de chaos du plan se déclenche) et 4 faces vides. Un phénomène se résout puis on change de plan. « Nouveau tour » remet le coût du dé à zéro.</p></details>
      <button class="btn ghost" id="pcClose">Fermer</button>`);
    const roll=$('#pcRoll');if(roll)roll.onclick=()=>{
      const f=rnd(6);P.rolls++;P.last=f===0?'walk':f===1?'chaos':'blank';vibrate(25);
      if(P.last==='walk'){const old=cur();walk();P.last='walk';toast(`🌀 Planeswalk ! ${esc(old.n)} → ${esc(cur().n)}`,2600)}
      saveGame();draw();
    };
    const wk=$('#pcWalk');if(wk)wk.onclick=()=>{walk();draw()};
    const nx=$('#pcNext');if(nx)nx.onclick=()=>{walk();draw()};
    $('#pcTurn').onclick=()=>{P.rolls=0;P.last=null;saveGame();toast('Coût du dé remis à zéro',1500);draw()};
    $('#pcClose').onclick=closeModal;
  };
  draw();
}

/* ---- Archenemy : plans machiavéliques (schemes) ---- */
async function schemeModal(){
  const S=game.sc||(game.sc={deck:null,i:0,ongoing:[],last:null});
  if(!S.deck){
    loadingModal('😈 Plans machiavéliques');
    let pool;try{pool=await loadPool('schemes')}catch(e){errModal('😈 Plans machiavéliques');return}
    if(!pool.length){errModal('😈 Plans machiavéliques');return}
    S.deck=shuffle(pool.slice()).slice(0,20);S.i=0;S.ongoing=[];S.last=null;saveGame();
  }
  const draw=()=>{
    const last=S.last!=null?S.deck[S.last]:null,left=S.deck.length-S.i;
    openModal(`<h3>😈 Plans de l'Archenemy</h3><p class="m">Au début de sa phase principale, l'Archenemy met en marche le plan du dessus de sa pioche de plans (${left} restant${left>1?'s':''} sur ${S.deck.length}).</p>
      ${last?`<img class="md-card" src="${esc(last.im)}" alt=""><p class="m" style="text-align:center"><b>${esc(last.n)}</b>${last.on?' — permanent : il reste en jeu jusqu\'à ce qu\'on l\'abandonne':''}</p>`:''}
      <button class="btn" id="scGo">😈 Mettre en marche un plan</button>
      ${S.ongoing.length?`<h2 style="margin:12px 0 6px">Plans permanents en cours</h2><div class="md-list">${S.ongoing.map(k=>`<button data-ab="${k}"><img src="${esc(S.deck[k].im)}" alt=""><span>✕ Abandonner</span></button>`).join('')}</div>`:''}
      <button class="btn ghost" id="scNew">🔀 Nouvelle pioche de plans</button>
      <button class="btn ghost" id="scClose">Fermer</button>`);
    $('#scGo').onclick=()=>{
      if(S.i>=S.deck.length){S.deck=shuffle(S.deck.slice());S.i=0;S.ongoing=[];toast('Pioche de plans remélangée',1800)}
      const k=S.i++;S.last=k;if(S.deck[k].on)S.ongoing.push(k);saveGame();vibrate(40);draw();
    };
    document.querySelectorAll('#modal [data-ab]').forEach(b=>b.onclick=()=>{S.ongoing=S.ongoing.filter(k=>k!==+b.dataset.ab);saveGame();draw()});
    $('#scNew').onclick=()=>{game.sc=null;schemeModal()};
    $('#scClose').onclick=closeModal;
  };
  draw();
}

/* ===================================================================
   Branchements dans le compteur
   =================================================================== */
FORMATS.treachery={label:'Treachery',min:4,max:5,def:5,life:40,desc:'Rôles cachés · 4 à 5'};
Object.assign(ACTIONS,{defi:['🎲','Défi aléatoire'],treach:['🎭','Rôles'],plane:['🌀','Planechase'],scheme:['😈','Plans (Archenemy)']});

/* Options de la configuration Magic */
const arch=document.getElementById('archBox');
if(arch)arch.insertAdjacentHTML('afterend',`<div id="modeBox"><h2>Variantes</h2>
  <button class="toggle" id="pcToggle"><span><b>🌀 Planechase</b><br><small style="color:var(--muted)">Plans et dé planaire (cartes Scryfall)</small></span><span class="sw" id="pcSw"></span></button>
  <p class="note" id="trNote" style="display:none;margin-top:0">🎭 Treachery : les rôles (Leader, Gardien, Assassin, Traître) sont distribués en secret au lancement. Le Leader commence.</p></div>`);
const pcT=document.getElementById('pcToggle');
if(pcT)pcT.onclick=()=>{setup.planechase=!setup.planechase;saveSetup();$('#pcSw').classList.toggle('on',!!setup.planechase)};
const _renderSetup=window.renderSetup;
window.renderSetup=function(){_renderSetup.apply(this,arguments);
  const s=$('#pcSw');if(s)s.classList.toggle('on',!!setup.planechase);
  const n=$('#trNote');if(n)n.style.display=setup.format==='treachery'?'block':'none';
};
if(document.getElementById('formats'))try{renderSetup()}catch(e){}

/* Lancement d'une partie Magic */
const sb=document.getElementById('startBtn'),_start=sb&&sb.onclick;
if(sb&&_start)sb.onclick=function(){
  const tr=setup.format==='treachery',r=setup.random;
  if(tr)setup.random=false;
  try{_start.apply(this,arguments)}finally{setup.random=r}
  if(setup.planechase)game.pc={deck:null,i:0,rolls:0,last:null};
  if(tr)trDeal();
  saveGame();updateBadges();renderMenu();
  if(tr)setTimeout(()=>trPass(0),350);
};

/* Menu de la partie */
const _renderMenu=window.renderMenu;
window.renderMenu=function(){
  const M=MENUS[game.tcg],extra=['defi'];
  if(game.tcg==='magic'){if(game.tr)extra.unshift('treach');if(game.pc)extra.unshift('plane');if(game.format==='archenemy')extra.unshift('scheme')}
  const keep=M.slice();
  extra.slice().reverse().forEach(a=>{if(!M.includes(a))M.unshift(a)});
  try{_renderMenu.apply(this,arguments)}finally{M.length=0;keep.forEach(x=>M.push(x))}
  document.querySelectorAll('#menuGrid [data-a]').forEach(b=>{
    const f={defi:defiModal,treach:trModal,plane:planeModal,scheme:schemeModal}[b.dataset.a];
    if(f)b.onclick=()=>{sheetOv.classList.remove('show');f()};
  });
};

/* Badges : rôle Treachery + plan en cours */
const _badges=window.updateBadges;
window.updateBadges=function(){
  _badges.apply(this,arguments);
  if(!game)return;
  game.players.forEach((p,i)=>{const el=$('#badges'+i);if(!el)return;
    let h=trBadge(i);
    if(i===0&&game.pc&&game.pc.deck){const c=game.pc.deck[game.pc.i%game.pc.deck.length];h+=`<span class="badge plane">🌀 ${esc(c.n)}</span>`}
    if(h)el.insertAdjacentHTML('afterbegin',h);
  });
};

/* Points de vie : rôle révélé à l'élimination, victoire Treachery */
const _change=window.changeLife;
window.changeLife=function(i,d,k){
  const before=game&&game.players[i]?game.players[i].life:0;
  _change.apply(this,arguments);
  if(!game||!game.tr||(k&&k!=='life'))return;
  const p=game.players[i];
  if(before>0&&p.life<=0&&!game.tr.rev[i]){game.tr.rev[i]=true;redraw();const R=ROLES[game.tr.roles[i]];toast(`${R.ic} ${esc(p.name)} était ${R.n} !`,3200)}
  trCheck();
};
/* « Recommencer » : nouvelle distribution des rôles, plans remis à zéro */
const _reset=window.resetBoardState;
if(_reset)window.resetBoardState=function(){
  _reset.apply(this,arguments);
  if(!game)return;
  if(game.tr){trDeal();setTimeout(()=>trPass(0),500)}
  if(game.pc)game.pc={deck:null,i:0,rolls:0,last:null};
  if(game.sc)game.sc=null;
};
})();
