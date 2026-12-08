/* =====================================================================
   Avatars bavards (tous les jeux) : de temps en temps, quand un compteur
   bouge (perte ou gain), l'avatar du joueur, ou celui d'un adversaire,
   lance une réplique dans une bulle.
   ===================================================================== */
(function(){
"use strict";
/* Jeux à points de vie (perdre = mauvais) et jeux à score (gagner = bon) */
const CFG={
  magic:{type:'life',big:5,low:5,word:'PV'},
  fab:{type:'life',big:4,low:5,word:'PV'},
  sw:{type:'life',big:5,low:5,word:'PV'},
  ygo:{type:'life',big:2000,low:1000,word:'LP'},
  lorcana:{type:'score',big:3,near:g=>16},
  riftbound:{type:'score',big:2,near:g=>(g.goal||8)-2},
  naruto:{type:'score',big:3,near:()=>null},
  cyberpunk:{type:'score',big:3,near:()=>null}
};
const L={
  hurt:['Aïe !','Même pas mal.','Une égratignure.','C\'est tout ce que tu as ?','Hé, doucement !','Je l\'ai à peine senti.','Ça chatouille.','Je note, je note…'],
  hurtBig:['Ouch, ça pique !','Qui a lancé ça ?!','Je vais m\'en souvenir…','C\'était vraiment nécessaire ?','J\'ai vu ma vie défiler.','Là, tu m\'énerves.'],
  low:['Il me faut un soin, vite !','Je suis dans le rouge…','Encore un coup et c\'est fini…','Pas maintenant, pas comme ça !','Quelqu\'un a une potion ?','Tenir… encore un tour…'],
  dead:['Je reviendrai…','Bonne partie quand même !','Je demande un recomptage !','C\'était une main de départ ratée…'],
  heal:['Ah, ça fait du bien.','Une petite gorgée de vie.','Je respire mieux.','Merci, j\'en avais besoin.','Hop, réparé.'],
  healBig:['Je me sens revivre !','Retour en pleine forme !','Comme neuf !','Plein d\'énergie !','Vous pensiez m\'avoir ?'],
  healLow:['Ouf, sauvé de justesse !','Pas encore fini avec moi !','Un répit… enfin.'],
  tauntHurt:['Bien fait !','Joli coup !','Tu l\'as cherché.','Hé hé hé.','Pas de pitié à cette table.','Un de moins… bientôt.'],
  tauntHeal:['Ça ne te sauvera pas.','Profite, ça ne durera pas.','Pfff, encore un soin…','Tu ne fais que retarder l\'inévitable.'],
  score:['Et un de plus !','On avance !','Je prends de l\'avance ?','Tranquille.','Petit à petit…'],
  scoreBig:['Énorme tour !','Vous avez vu ça ?','Je m\'envole !','Ça, c\'est du jeu !'],
  near:['Plus qu\'un petit effort…','La victoire approche !','Quelqu\'un va devoir m\'arrêter.','Je sens la victoire…'],
  lose:['Hé, rends-moi ça !','On m\'a volé !','Ce n\'est qu\'un contretemps.','Je vais me venger…','Pas cool.'],
  tauntScore:['Il faut l\'arrêter !','Profite tant que ça dure.','Je ne vais pas te laisser faire.','Hmm, ça devient dangereux.'],
  tauntLose:['Bien fait !','Hé hé, chacun son tour.','Tu redescends !','Joli coup !']
};
/* Répliques propres à chaque jeu */
const GAME_L={
  magic:{hurt:['Le multivers est cruel.'],heal:['Un peu de mana blanc, et ça repart.'],tauntHurt:['Ça, c\'est du Magic !']},
  fab:{hurt:['Mon héros tient bon.','Je pare… enfin presque.'],heal:['Rathe me donne des forces.'],tauntHurt:['Joli combo !']},
  sw:{hurt:['Ma base encaisse !','Les boucliers faiblissent !'],heal:['Réparations terminées.'],low:['Base critique, on évacue ?']},
  ygo:{hurt:['Mes LP !','Ce n\'est pas fini, mon tour arrive !'],heal:['Mes LP remontent !'],low:['Je crois au cœur des cartes…'],tauntHurt:['C\'est l\'heure du duel !']},
  lorcana:{score:['Encore un peu de lore !','Mon histoire avance.','Quête réussie !'],near:['Mon histoire touche à sa fin… heureuse !'],lose:['Ma lore !']},
  riftbound:{score:['Ce champ de bataille est à moi !','Conquête réussie !'],near:['Encore un champ de bataille…'],lose:['Rendez-moi mon point !']},
  naruto:{score:['Je ne renonce jamais !','Mission accomplie !'],lose:['Ce n\'est pas fini, crois-moi !']},
  cyberpunk:{score:['Un Gig de plus dans la poche, choomba.','Night City me connaît, maintenant.'],near:['Plus qu\'un Gig et je deviens une légende.'],lose:['Rends-moi mon Gig !','On m\'a braqué !'],tauntLose:['Ton Gig est à moi, choomba.']}
};
/* Petites touches selon l'avatar (pour les pertes) */
const FLAVOR={
  dragon:['Grrrr !','Mes écailles !'],wyverne:['Grrrr !'],mage:['Mon bouclier arcanique…!'],archimage:['Mon bouclier arcanique…!'],
  chevalier:['Mon armure a tenu… à peu près.'],samourai:['L\'honneur est sauf.'],ninja:['Je n\'ai même pas vu le coup venir.'],
  robot:['ERREUR : POINTS EN BAISSE.','Bip… bip… aïe.'],renard:['Rusé… mais pas assez.'],hibou:['Hou hou… ça fait mal.'],
  pirate:['Mille sabords !','Par ma barbe !'],fantome:['Je suis déjà mort, ça compte ?','Bouuuh… aïe.'],lion:['Rooaar !'],
  chat:['Miaou… pas content.','Pfff, je boude.'],loup:['Aouuuh !'],squelette:['Je n\'ai déjà plus de peau, alors…'],
  golem:['…pierre fissurée.'],kraken:['Mes tentacules !'],couronne:['On ne touche pas au roi !'],phenix:['Je renaîtrai de mes cendres.'],
  licorne:['Ma corne !'],sorciere:['Tu vas finir en crapaud.'],titan:['Une piqûre de moustique.'],ange:['Que la lumière me protège…'],
  yeti:['Brrr… ça glace.'],cyclope:['Je t\'ai à l\'œil.'],griffon:['Krii !']
};
const FLAVOR_UP={robot:['SYSTÈMES RÉPARÉS.'],phenix:['Je renais !'],chat:['Ronronron.'],dragon:['Mes flammes reviennent !'],fantome:['Je reviens d\'entre les morts !'],pirate:['Yo-ho-ho !'],lion:['Le roi est de retour.']};
const LOSE_AV={};
const pick=a=>a[rnd(a.length)];
/* Répliques de victoire */
const WIN={
  all:['GG ! Mais j\'ai gagné.','Trop facile !','Victoire !','Qui veut sa revanche ?','Je l\'avais prédit.','Et ça, c\'est du talent.','Merci, merci, pas d\'autographe.','Je savais que ce deck était le bon.','On remet ça ? Je suis chaud !'],
  close:['Ouf… c\'était juste !','Victoire sur le fil !','J\'ai eu chaud, mais j\'ai gagné !'],
  flawless:['Même pas une égratignure.','Intouchable !','Vous m\'avez à peine effleuré.'],
  magic:['Le multivers m\'appartient !','Toutes mes couleurs ont brillé.','Partie terminée, résolution du combat : moi.'],
  fab:['Rathe se souviendra de mon nom !','Gloire à mon héros !'],
  sw:['La galaxie est à moi !','Base ennemie détruite !'],
  ygo:['C\'était l\'heure du duel… et je l\'ai gagné !','Le cœur des cartes était avec moi !'],
  lorcana:['Et ils vécurent heureux… surtout moi.','Mon histoire est la plus belle !','20 lore, fin de l\'histoire !'],
  riftbound:['Tous les champs de bataille sont à moi !','La faille m\'appartient !'],
  naruto:['Je deviendrai le plus grand ninja !','Mission accomplie, rang S !'],
  cyberpunk:['Je suis une légende de Night City !','Sept Gigs, choomba. Fin de l\'histoire.']
};
const LOSE={
  all:['Bien joué…','Revanche !','J\'exige un rematch.','La prochaine fois, c\'est moi.','Bravo, ça se mérite.','J\'ai été trop gentil.','J\'avais pas mes cartes…','Je te laissais gagner, évidemment.','C\'était la chance, rien d\'autre.','Je retourne améliorer mon deck.','On en reparle à la prochaine partie.','Pas mon jour…'],
  close:['Il me manquait juste un tour !','Si près du but…','Un point… un seul point…'],
  magic:['Le mulligan m\'a trahi…','Trop de terrains, pas assez de sorts.','Ma bibliothèque m\'a lâché.'],
  fab:['Mon héros méritait mieux.','J\'ai pitché les mauvaises cartes…'],
  sw:['Ma base n\'a pas tenu…','Retraite vers la base secrète !'],
  ygo:['Mon Extra Deck n\'a rien donné…','J\'avais un piège… pas posé.'],
  lorcana:['Mon histoire finira mieux la prochaine fois.','Il me manquait quelques lore…'],
  riftbound:['Ils m\'ont pris tous mes champs de bataille…','La faille n\'était pas avec moi.'],
  naruto:['Je m\'entraînerai encore plus dur !','Ce n\'est que partie remise, crois-moi !'],
  cyberpunk:['Night City m\'a eu cette fois.','On m\'a volé tous mes Gigs, choomba…']
};
const WIN_AV={dragon:['ROAAAR ! Victoire !'],robot:['VICTOIRE CALCULÉE À 100 %.'],pirate:['Le trésor est à moi !'],chat:['Ronron victorieux.'],lion:['Le roi de la table, c\'est moi.'],phenix:['Je renais… en champion !'],fantome:['Bouuuh ! Je vous ai hantés !'],squelette:['Même sans peau, je gagne.'],couronne:['Inclinez-vous.'],licorne:['Magique !']};
const lines=(tcg,k)=>[...(L[k]||[]),...((GAME_L[tcg]||{})[k]||[])];
/* Mode : 'both' = gains et pertes (par défaut), 'up' = seulement les gains, 'down' = seulement les pertes, 'off' = désactivé */
const MODES={both:'Gains et pertes',up:'Seulement les gains',down:'Seulement les pertes',off:'Désactivés'};
const mode=()=>{const m=load('cdp_chatter_mode',null);return MODES[m]?m:(load('cdp_chatter',true)===false?'off':'both')};
const on=()=>mode()!=='off';
const setMode=m=>{store('cdp_chatter_mode',m);store('cdp_chatter',m!=='off')};
let last=0;const burst={};

const css=document.createElement('style');
css.textContent=`
.bubble{position:absolute;left:50%;top:14%;transform:translateX(-50%) scale(.6);opacity:0;z-index:6;max-width:78%;background:#fff;color:#1b1d24;
  font-weight:800;font-size:max(13px,5.2cqmin);line-height:1.25;padding:.55em .8em;border-radius:14px;box-shadow:0 6px 20px rgba(0,0,0,.45);
  text-align:center;pointer-events:none;transition:transform .25s cubic-bezier(.2,1.4,.4,1),opacity .2s}
.bubble::after{content:'';position:absolute;left:50%;bottom:-8px;margin-left:-8px;border:8px solid transparent;border-top-color:#fff;border-bottom:0}
.bubble.show{transform:translateX(-50%) scale(1);opacity:1}
.bubble b{display:block;font-size:.72em;color:#7a7f8f;margin-bottom:.15em}
.bubble.good{background:#e9fff0}.bubble.good::after{border-top-color:#e9fff0}
.bubble.win{background:linear-gradient(135deg,#fff3c4,#ffd34d);font-size:max(14px,6cqmin)}.bubble.win::after{border-top-color:#ffd34d}
`;
document.head.appendChild(css);

function say(i,txt,who,good,ms){
  const inner=document.querySelector(`#board .cell[data-p="${i}"] .inner`)||document.querySelector(`#board .cell[data-p="${i}"]`);if(!inner)return;
  const old=inner.querySelector('.bubble');if(old)old.remove();
  const b=document.createElement('div');b.className='bubble'+(good?' good':'');
  b.innerHTML=(who?`<b>${esc(who)}</b>`:'')+esc(txt);
  inner.appendChild(b);requestAnimationFrame(()=>b.classList.add('show'));
  setTimeout(()=>{b.classList.remove('show');setTimeout(()=>b.remove(),300)},ms||3200);
}
function react(i,delta){
  if(!game||!on())return;
  const M=mode();if(M==='up'&&delta<0||M==='down'&&delta>0)return;
  const C=CFG[game.tcg];if(!C)return;
  const now=Date.now();if(now-last<6000)return;
  const p=game.players[i];if(!p)return;
  const amt=Math.abs(delta),big=amt>=C.big,av=String(p.avatar||'').split('_')[0];
  let good,pool,taunt,chance;
  if(C.type==='life'){
    good=delta>0;
    if(!good){pool=p.life<=0?'dead':p.life<=C.low?'low':big?'hurtBig':'hurt';taunt='tauntHurt';chance=p.life<=0?1:big||p.life<=C.low?.9:.6}
    else{pool=p.life<=C.low?'healLow':big?'healBig':'heal';taunt='tauntHeal';chance=big?.85:.55}
  }else{
    good=delta>0;const nr=C.near(game);
    if(good){pool=nr!=null&&p.life>=nr?'near':big?'scoreBig':'score';taunt='tauntScore';chance=pool==='near'?.9:big?.8:.55}
    else{pool='lose';taunt='tauntLose';chance=.7}
  }
  if(Math.random()>chance)return;
  last=now;
  const others=game.players.map((x,k)=>k).filter(k=>k!==i&&!(C.type==='life'&&game.players[k].life<=0));
  if(pool!=='dead'&&others.length&&Math.random()<.35){const k=pick(others);say(k,pick(lines(game.tcg,taunt)),game.players[k].name,false);return}
  const fl=good?FLAVOR_UP[av]:FLAVOR[av];
  say(i,fl&&Math.random()<.35?pick(fl):pick(lines(game.tcg,pool)),null,good&&C.type==='life'||good);
}
const _change=window.changeLife;
window.changeLife=function(i,d,k){
  const r=_change.apply(this,arguments);
  try{
    if(game&&CFG[game.tcg]&&(!k||k==='life')&&d){
      const B=burst[i]||(burst[i]={d:0,t:null});B.d+=d;clearTimeout(B.t);
      B.t=setTimeout(()=>{const v=B.d;B.d=0;const w=winnerNow();if(w>=0&&!game.talkedWin)winTalk(w);else if(v)react(i,v)},1300);
      if(game.talkedWin&&winnerNow()<0)game.talkedWin=false;
    }
  }catch(e){}
  return r;
};

/* Victoire : le gagnant parle, puis chaque perdant répond */
function winTalk(w){
  if(!game||!on()||!game.players[w]||game.talkedWin)return;
  game.talkedWin=true;
  const p=game.players[w],C=CFG[game.tcg]||{},av=String(p.avatar||'').split('_')[0];
  let pool=[...WIN.all,...(WIN[game.tcg]||[])];
  if(C.type==='life'&&p.life>0&&p.life<=(C.low||5))pool=[...WIN.close,...pool.slice(0,3)];
  else if(C.type==='life'&&p.start&&p.life>=p.start)pool=[...WIN.flawless,...pool.slice(0,3)];
  if(WIN_AV[av]&&Math.random()<.4)pool=WIN_AV[av];
  last=Date.now();
  const G=goalOf(game),losers=game.players.map((x,k)=>k).filter(k=>k!==w);
  setTimeout(()=>{
    say(w,pick(pool),null,false,5500);const b=document.querySelector(`#board .cell[data-p="${w}"] .bubble`);if(b)b.classList.add('win');
    const used=new Set();
    losers.forEach((k,n)=>setTimeout(()=>{
      const q=game.players[k];
      let lp=[...LOSE.all,...(LOSE[game.tcg]||[])];
      if(C.type==='score'&&G&&q.life>=G-2)lp=[...LOSE.close,...lp.slice(0,4)];
      lp=lp.filter(x=>!used.has(x));const qa=String(q.avatar||'').split('_')[0];const t=LOSE_AV[qa]&&Math.random()<.45?pick(LOSE_AV[qa]):pick(lp.length?lp:LOSE.all);used.add(t);
      say(k,t,null,false,4200);
    },1300+n*900));
  },500);
}
window.CDP_BAVARD={FLAVOR,FLAVOR_UP,WIN_AV,LOSE_AV};
/* Détection de la victoire (même sans noms enregistrés) */
function winnerNow(){
  if(!game||game.players.length<2)return -1;
  const G=goalOf(game);
  if(G)return game.players.findIndex(p=>p.life>=G);
  if((CFG[game.tcg]||{}).type==='life'){const alive=game.players.map((p,i)=>p.life>0?i:-1).filter(i=>i>=0);if(alive.length===1)return alive[0]}
  return -1;
}
const _rec=window.recordWin;
if(_rec)window.recordWin=function(w){const r=_rec.apply(this,arguments);try{winTalk(w)}catch(e){}return r};

/* Réglage : dans la configuration Magic et dans le menu de chaque partie */
const box=document.getElementById('modeBox');
if(box){
  box.insertAdjacentHTML('beforeend',`<button class="toggle" id="chatToggle"><span><b>💬 Avatars bavards</b><br><small style="color:var(--muted)" id="chatSub"></small></span><span class="sw" id="chatSw"></span></button>`);
  const sw=()=>{$('#chatSw').classList.toggle('on',on());$('#chatSub').textContent=MODES[mode()]+' · touche pour changer'};
  $('#chatToggle').onclick=()=>modeModal(sw);sw();
}
ACTIONS.chat=['💬','Avatars bavards'];
const _renderMenu=window.renderMenu;
window.renderMenu=function(){
  _renderMenu.apply(this,arguments);
  const g=$('#menuGrid');if(!g||!game||!CFG[game.tcg])return;
  const lbl=()=>`<i>💬</i>Bavards : ${({up:'gains',both:'tout',down:'pertes',off:'non'})[mode()]}`;
  const r=g.querySelector('[data-a="reset"]');
  const b=document.createElement('button');b.className='act';b.dataset.a='chat';b.innerHTML=lbl();
  if(r)g.insertBefore(b,r);else g.appendChild(b);
  b.onclick=()=>{sheetOv.classList.remove('show');modeModal(()=>{b.innerHTML=lbl()})};
};
function modeModal(after){
  openModal(`<h3>💬 Avatars bavards</h3><p class="m">Quand les avatars réagissent-ils ?</p>
    ${Object.entries(MODES).map(([k,l])=>`<button class="btn ${mode()===k?'':'ghost'}" data-cm="${k}">${mode()===k?'✓ ':''}${l}</button>`).join('')}`);
  document.querySelectorAll('#modal [data-cm]').forEach(b=>b.onclick=()=>{setMode(b.dataset.cm);closeModal();if(after)after();toast('💬 '+MODES[b.dataset.cm],1600)});
}
})();
