/* =====================================================================
   Avatars bavards (Magic) : de temps en temps, quand un joueur perd des
   points de vie, son avatar (ou celui d'un adversaire) lance une réplique.
   ===================================================================== */
(function(){
"use strict";
const L={
  small:['Aïe !','Même pas mal.','Une égratignure.','C\'est tout ce que tu as ?','Hé, doucement !','Je l\'ai à peine senti.','Ça chatouille.','Je note, je note…'],
  big:['Ouch, ça pique !','Qui a lancé ça ?!','Je vais m\'en souvenir…','Mes points de vie !','C\'était vraiment nécessaire ?','J\'ai vu ma vie défiler.','Là, tu m\'énerves.','Ça, c\'était un gros sort.'],
  low:['Il me faut un soin, vite !','Je suis dans le rouge…','Encore un coup et c\'est fini…','Pas maintenant, pas comme ça !','Quelqu\'un a une potion ?','Je ne suis pas encore mort !','Tenir… encore un tour…'],
  taunt:['Bien fait !','Joli coup !','Tu l\'as cherché.','Hé hé hé.','Je n\'aurais pas fait mieux.','Le multivers est cruel.','Un de moins… bientôt.','Ça, c\'est du Magic !','Pas de pitié à cette table.'],
  dead:['Je reviendrai…','Bonne partie quand même !','Je demande un recomptage !','C\'était un mulligan raté…']
};
/* Petites touches selon l'avatar */
const FLAVOR={
  dragon:['Grrrr !','Mes écailles !'],wyverne:['Grrrr !'],mage:['Mon bouclier arcanique…!'],archimage:['Mon bouclier arcanique…!'],
  chevalier:['Mon armure a tenu… à peu près.'],samourai:['L\'honneur est sauf.'],ninja:['Je n\'ai même pas vu le coup venir.'],
  robot:['ERREUR : PV EN BAISSE.','Bip… bip… aïe.'],renard:['Rusé… mais pas assez.'],hibou:['Hou hou… ça fait mal.'],
  pirate:['Mille sabords !','Par ma barbe !'],fantome:['Je suis déjà mort, ça compte ?','Bouuuh… aïe.'],lion:['Rooaar !'],
  chat:['Miaou… pas content.','Pfff, je boude.'],loup:['Aouuuh !'],squelette:['Je n\'ai déjà plus de peau, alors…'],
  golem:['…pierre fissurée.'],kraken:['Mes tentacules !'],couronne:['On ne touche pas au roi !'],phenix:['Je renaîtrai de mes cendres.'],
  licorne:['Ma corne !'],sorciere:['Tu vas finir en crapaud.'],titan:['Une piqûre de moustique.'],ange:['Que la lumière me protège…'],
  yeti:['Brrr… ça glace.'],cyclope:['Je t\'ai à l\'œil.'],griffon:['Krii !']
};
const pick=a=>a[rnd(a.length)];
const on=()=>typeof setup==='undefined'||setup.chatter!==false;
let last=0;const burst={};

const css=document.createElement('style');
css.textContent=`
.bubble{position:absolute;left:50%;top:14%;transform:translateX(-50%) scale(.6);opacity:0;z-index:6;max-width:78%;background:#fff;color:#1b1d24;
  font-weight:800;font-size:max(13px,5.2cqmin);line-height:1.25;padding:.55em .8em;border-radius:14px;box-shadow:0 6px 20px rgba(0,0,0,.45);
  text-align:center;pointer-events:none;transition:transform .25s cubic-bezier(.2,1.4,.4,1),opacity .2s}
.bubble::after{content:'';position:absolute;left:50%;bottom:-8px;margin-left:-8px;border:8px solid transparent;border-top-color:#fff;border-bottom:0}
.bubble.show{transform:translateX(-50%) scale(1);opacity:1}
.bubble b{display:block;font-size:.72em;color:#7a7f8f;margin-bottom:.15em}
`;
document.head.appendChild(css);

function say(i,txt,who){
  const inner=document.querySelector(`#board .cell[data-p="${i}"] .inner`);if(!inner)return;
  const old=inner.querySelector('.bubble');if(old)old.remove();
  const b=document.createElement('div');b.className='bubble';
  b.innerHTML=(who?`<b>${esc(who)}</b>`:'')+esc(txt);
  inner.appendChild(b);requestAnimationFrame(()=>b.classList.add('show'));
  setTimeout(()=>{b.classList.remove('show');setTimeout(()=>b.remove(),300)},3200);
}
function react(i,loss){
  if(!game||game.tcg!=='magic'||!on())return;
  const now=Date.now();if(now-last<15000)return;
  const p=game.players[i];
  const chance=p.life<=0?1:loss>=5||p.life<=5?.7:.4;
  if(Math.random()>chance)return;
  last=now;
  const alive=game.players.map((x,k)=>k).filter(k=>k!==i&&game.players[k].life>0);
  if(p.life>0&&alive.length&&Math.random()<.35){
    const k=pick(alive);say(k,pick(L.taunt),game.players[k].name);return;
  }
  const pool=p.life<=0?L.dead:p.life<=5?L.low:loss>=5?L.big:L.small;
  const fl=FLAVOR[String(p.avatar||'').split('_')[0]];
  say(i,fl&&Math.random()<.4?pick(fl):pick(pool));
}
const _change=window.changeLife;
window.changeLife=function(i,d,k){
  const r=_change.apply(this,arguments);
  try{
    if(game&&game.tcg==='magic'&&(!k||k==='life')&&d<0){
      const B=burst[i]||(burst[i]={loss:0,t:null});B.loss+=-d;clearTimeout(B.t);
      B.t=setTimeout(()=>{const l=B.loss;B.loss=0;react(i,l)},1300);
    }
  }catch(e){}
  return r;
};

/* Réglage dans la configuration Magic */
const box=document.getElementById('modeBox');
if(box){
  box.insertAdjacentHTML('beforeend',`<button class="toggle" id="chatToggle"><span><b>💬 Avatars bavards</b><br><small style="color:var(--muted)">Les avatars réagissent de temps en temps aux pertes de points de vie</small></span><span class="sw" id="chatSw"></span></button>`);
  const sw=()=>$('#chatSw').classList.toggle('on',on());
  $('#chatToggle').onclick=()=>{setup.chatter=!on();saveSetup();sw()};sw();
}
})();
