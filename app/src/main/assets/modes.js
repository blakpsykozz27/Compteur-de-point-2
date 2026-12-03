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
/* Défis liés au jeu : « one » pour un joueur, « all » pour toute la table */
const DEFIS={
  magic:{one:[
    'Ce tour-ci, tu ne peux lancer que des sorts de valeur de mana 3 ou moins.',
    'Ce tour-ci, tu dois attaquer avec toutes les créatures qui peuvent attaquer.',
    'Ce tour-ci, tu ne peux pas lancer de sort de créature.',
    'Ce tour-ci, tu ne peux pas jouer de terrain.',
    'Ce tour-ci, tu dois lancer au moins 2 sorts si tu le peux.',
    'Ce tour-ci, chaque sort que tu lances doit avoir une valeur de mana différente.',
    'Ce tour-ci, tu ne peux pas activer de capacités, sauf les capacités de mana.',
    'Ce tour-ci, ton commandant (ou ta plus grosse créature) doit attaquer s\'il le peut.',
    'Ce tour-ci, tu dois attaquer le joueur qui a le plus de points de vie.',
    'Ce tour-ci, tu ne peux pas attaquer le joueur qui a le moins de points de vie.',
    'Ce tour-ci, tu ne peux lancer que des sorts d\'une seule couleur (les sorts incolores sont permis).',
    'Ton prochain sort coûte 1 mana générique de moins.',
    'Ton prochain sort coûte 2 mana génériques de plus.',
    'Jusqu\'à ton prochain tour, tu ne peux pas bloquer.',
    'Jusqu\'à ton prochain tour, tu ne peux pas lancer d\'éphémère.',
    'Défausse une carte, puis pioche deux cartes.',
    'Mets les 3 cartes du dessus de ta bibliothèque dans ton cimetière.',
    'Crée un jeton Trésor.',
    'Perds 3 points de vie, puis pioche une carte.',
    'Toi et l\'adversaire de ton choix révélez la carte du dessus de votre bibliothèque : celui dont la valeur de mana est la plus basse perd 3 points de vie.'],
   all:[
    'Chaque joueur pioche une carte.',
    'Chaque joueur gagne 5 points de vie.',
    'Le joueur qui a le moins de points de vie gagne 5 points de vie.',
    'Le joueur qui a le plus de points de vie en perd 3.',
    'Chaque joueur met les 3 cartes du dessus de sa bibliothèque dans son cimetière.',
    'Chaque joueur défausse une carte, puis pioche une carte.',
    'Chaque joueur crée un jeton Trésor.',
    'Chaque joueur crée un jeton créature Soldat 1/1 blanc.',
    'Chaque joueur révèle la carte du dessus de sa bibliothèque : celui dont la valeur de mana est la plus haute pioche une carte.',
    'Jusqu\'au prochain tour du joueur actif, aucun joueur ne peut lancer de sort pendant le tour d\'un autre joueur.',
    'Jusqu\'à la fin du tour, les créatures ne peuvent pas bloquer.',
    'Chaque joueur renvoie un terrain qu\'il contrôle dans sa main.']},
  lorcana:{one:[
    'Ce tour-ci, tu dois quêter avec tous les personnages qui le peuvent.',
    'Ce tour-ci, tu ne peux pas quêter.',
    'Ce tour-ci, tu ne peux pas défier.',
    'Ce tour-ci, tu dois défier au moins une fois si tu le peux.',
    'Ce tour-ci, tu ne peux pas mettre de carte dans ton encrier.',
    'Ce tour-ci, tu ne peux jouer que des cartes coûtant 3 ou moins.',
    'Ce tour-ci, tu dois chanter une chanson si tu le peux.',
    'Ce tour-ci, tu ne peux pas jouer d\'action.',
    'Ce tour-ci, tu ne peux jouer ni objet ni lieu.',
    'Ce tour-ci, ton personnage qui a la plus haute force doit défier s\'il le peut.',
    'Défausse une carte, puis pioche une carte.',
    'Gagne 1 lore.',
    'Perds 1 lore, puis pioche une carte.'],
   all:[
    'Chaque joueur pioche une carte.',
    'Chaque joueur gagne 1 lore.',
    'Le joueur qui a le moins de lore gagne 2 lore.',
    'Le joueur qui a le plus de lore perd 1 lore.',
    'Chaque joueur révèle la carte du dessus de son deck : celui dont la carte coûte le plus cher gagne 1 lore.',
    'Chaque joueur peut défausser une carte pour en piocher une.',
    'Jusqu\'à la fin du tour, aucun personnage ne peut défier.']},
  fab:{one:[
    'Ce tour-ci, tu dois attaquer avec ton arme si tu le peux.',
    'Ce tour-ci, tu ne peux pas attaquer avec ton arme.',
    'Ce tour-ci, tu ne peux jouer que des cartes de pitch rouge.',
    'Ce tour-ci, tu dois faire au moins 2 attaques si tu le peux.',
    'Ce tour-ci, tu ne peux pas activer de capacité d\'équipement.',
    'Ce tour-ci, tu dois mettre une carte dans ton arsenal si tu le peux.',
    'Ce tour-ci, tu ne peux pas mettre de carte dans ton arsenal.',
    'Ce tour-ci, ta première attaque gagne +1 de puissance.',
    'Jusqu\'à ton prochain tour, tu ne peux pas défendre avec plus de 2 cartes de ta main.',
    'Jusqu\'à ton prochain tour, tu ne peux pas jouer de réaction de défense.',
    'Gagne 2 PV.'],
   all:[
    'Chaque héros gagne 2 PV.',
    'Le héros qui a le plus de PV en perd 2.',
    'Le héros qui a le moins de PV en gagne 3.',
    'Chaque joueur révèle la carte du dessus de son deck : celui qui a la plus grande puissance gagne 1 PV.',
    'Jusqu\'à la fin du tour, aucune réaction d\'attaque ne peut être jouée.']},
  sw:{one:[
    'Ce tour-ci, tu dois attaquer la base adverse avec au moins une unité si tu le peux.',
    'Ce tour-ci, tu ne peux attaquer que des unités, pas la base.',
    'Ce tour-ci, tu ne peux pas prendre l\'initiative.',
    'Ce tour-ci, tu dois prendre l\'initiative dès que tu le peux.',
    'Ce tour-ci, tu ne peux pas déployer ton leader.',
    'Ce tour-ci, ton leader doit attaquer s\'il est déployé et qu\'il le peut.',
    'Ce tour-ci, tu ne peux jouer que des unités terrestres.',
    'Ce tour-ci, tu ne peux jouer que des unités spatiales.',
    'Ce tour-ci, tu ne peux pas jouer d\'événement.',
    'Ce tour-ci, tu ne peux pas ajouter de carte à tes ressources.',
    'Soigne 3 dégâts sur ta base.'],
   all:[
    'Chaque joueur pioche une carte.',
    'Chaque base est soignée de 3 dégâts.',
    'La base qui a subi le moins de dégâts en subit 2.',
    'Chaque joueur révèle la carte du dessus de son deck : celui dont la carte coûte le plus cher pioche une carte.']},
  riftbound:{one:[
    'Ce tour-ci, tu dois déplacer au moins une unité vers un champ de bataille si tu le peux.',
    'Ce tour-ci, tu ne peux pas déplacer d\'unité.',
    'Ce tour-ci, tu dois tenter de conquérir un champ de bataille contrôlé par un adversaire si tu le peux.',
    'Ce tour-ci, tu ne peux jouer que des cartes coûtant 3 énergie ou moins.',
    'Ce tour-ci, tu ne peux pas jouer de sort.',
    'Ce tour-ci, tu ne peux pas utiliser la capacité de ta légende.',
    'Ce tour-ci, ton champion choisi doit aller sur un champ de bataille s\'il le peut.',
    'Défausse une carte, puis pioche une carte.'],
   all:[
    'Chaque joueur pioche une carte.',
    'Le joueur qui a le moins de points en gagne 1.',
    'Chaque joueur révèle la carte du dessus de son deck : celui dont la carte coûte le plus cher pioche une carte.']},
  ygo:{one:[
    'Ce tour-ci, tu ne peux pas faire d\'invocation spéciale.',
    'Ce tour-ci, tu ne peux pas invoquer de monstre depuis l\'Extra Deck.',
    'Ce tour-ci, tu ne peux activer qu\'un seul effet de monstre.',
    'Ce tour-ci, tu ne peux pas poser de carte face verso.',
    'Ce tour-ci, tu dois attaquer avec tous tes monstres en position d\'attaque si tu le peux.',
    'Ce tour-ci, tu ne peux pas changer la position de combat de tes monstres.',
    'Ce tour-ci, tu ne peux pas activer de carte Piège.',
    'Ce tour-ci, tu ne peux pas activer de Magie Rapide.',
    'Ce tour-ci, tu dois faire une Normal Summon si tu le peux.',
    'Gagne 1000 LP.',
    'Paie 1000 LP, puis pioche une carte.'],
   all:[
    'Chaque joueur pioche une carte.',
    'Chaque joueur gagne 1000 LP.',
    'Le joueur qui a le plus de LP en perd 1000.',
    'Le joueur qui a le moins de LP en gagne 1500.',
    'Jusqu\'à la fin du tour, aucun joueur ne peut activer de carte Piège.']},
  cyberpunk:{one:[
    'Ce tour-ci, tu ne peux pas vendre de carte pour des Eddies.',
    'Ce tour-ci, tu dois attaquer la zone de Gigs de ton Rival si tu le peux.',
    'Ce tour-ci, tu ne peux pas appeler de Légende.',
    'Ce tour-ci, tu ne peux jouer que des cartes coûtant 2 Eddies ou moins.',
    'Ce tour-ci, tu ne peux pas jouer de Programme.',
    'Ce tour-ci, tu ne peux pas jouer d\'Équipement (Gear).',
    'Relance le dé de Gig de ton choix dans ta zone de Gigs.',
    'Relance ton dé de Gig de plus faible valeur.',
    'Ce tour-ci, tu dois jouer au moins une unité si tu le peux.'],
   all:[
    'Chaque joueur pioche une carte.',
    'Chaque joueur relance son dé de Gig de plus haute valeur.',
    'Le joueur qui a le moins de Street Cred relance un de ses dés de Gig.',
    'Jusqu\'à la fin du tour, aucune unité ne peut voler plus d\'un Gig par attaque.']},
  naruto:{one:[
    'Ce tour-ci, tu ne peux jouer qu\'une seule carte.',
    'Ce tour-ci, tu dois tenter une mission si tu le peux.',
    'Gagne 1 chakra.',
    'Perds 1 chakra, puis pioche une carte.'],
   all:[
    'Chaque joueur pioche une carte.',
    'Chaque joueur gagne 1 chakra.',
    'Le joueur qui a le plus de points de mission en perd 1.',
    'Le joueur qui a le moins de points de mission en gagne 1.']}
};
function defiModal(){
  const D=DEFIS[game.tcg]||DEFIS.magic;let last=null;
  const draw=(mode)=>{
    const pool=D[mode];
    let txt=pick(pool);if(pool.length>1)while(txt===last)txt=pick(pool);last=txt;
    const who=mode==='all'?'Pour toute la table':`Pour ${esc(game.players[rnd(game.players.length)].name)}`;
    openModal(`<h3>🎲 Défi aléatoire</h3>
      <div class="md-chal"><small>${who}</small>${esc(txt)}</div>
      <div style="display:flex;gap:8px"><button class="btn" id="dfOne" style="flex:1">🎯 Un joueur</button><button class="btn" id="dfAll" style="flex:1">👥 Toute la table</button></div>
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
  if(setup.format==='archenemy'){
    const n=setup.count;if(!(setup.archIdx>=0&&setup.archIdx<n))setup.archIdx=0;
    let box=$('#archWho');if(!box){$('#archBox').insertAdjacentHTML('beforeend','<h2>Qui est l\'Archenemy ?</h2><div class="chips" id="archWho"></div>');box=$('#archWho')}
    box.innerHTML=Array.from({length:n},(_,i)=>`<button class="chip ${i===setup.archIdx?'on':''}" data-ai="${i}">${esc((setup.names[i]||'').trim()||'Joueur '+(i+1))}</button>`).join('')+`<button class="chip" data-ai="r">🎲 Au hasard</button>`;
    box.querySelectorAll('[data-ai]').forEach(b=>b.onclick=()=>{setup.archIdx=b.dataset.ai==='r'?rnd(n):+b.dataset.ai;saveSetup();renderSetup();if(b.dataset.ai==='r')toast(`😈 Archenemy : ${esc((setup.names[setup.archIdx]||'').trim()||'Joueur '+(setup.archIdx+1))}`,2000)});
    document.querySelectorAll('#names .role').forEach(r=>r.remove());
    const row=document.querySelectorAll('#names .prow')[setup.archIdx];if(row)row.insertAdjacentHTML('beforeend','<span class="role">ARCHENEMY</span>');
    document.querySelectorAll('#names input[data-i]').forEach(inp=>inp.addEventListener('input',()=>{const c=box.querySelector(`[data-ai="${inp.dataset.i}"]`);if(c)c.textContent=inp.value.trim()||'Joueur '+(+inp.dataset.i+1)}));
  }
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
  if(setup.format==='archenemy'){
    const a=setup.archIdx>=0&&setup.archIdx<game.players.length?setup.archIdx:0;game.archIdx=a;
    game.players.forEach((p,i)=>{const l=i===a?setup.archLife:setup.life;p.life=p.start=l});
    renderBoard();
  }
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
  if(game.format==='archenemy'&&game.archIdx>0){
    const b0=$('#badges0');if(b0){const x=b0.querySelector('.badge.arch');if(x)x.remove()}
    const ba=$('#badges'+game.archIdx);if(ba&&!ba.querySelector('.badge.arch'))ba.insertAdjacentHTML('afterbegin','<span class="badge arch">Archenemy</span>');
  }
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
