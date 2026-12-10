/* =====================================================================
   Season pass « Saison d'hiver » : 10 paliers de défis par joueur.
   Récompenses : avatars, fonds, cadres et sons (Creeper, vache, cochon, Blaze, Enderman, zombie).
   ===================================================================== */
(function(){
"use strict";
const key=n=>String(n||'').trim().toLowerCase();
const AV_ID='saison_creeper',FD_ID='saison_village',CD_ID='saison_creeper';
const SEASON={n:'Saison d\'hiver',ic:'❄️'};
const MC=[['mccool','Creeper cool'],['mcvache','Renne meuh'],['mccochon','Cochon lutin'],['mcblaze','Blaze givré'],['mcender','Enderman Noël']];
const FIMG={mccool:'cool',mcvache:'vache',mccochon:'cochon',mcblaze:'blaze',mcender:'ender'};
/* Season pass : 20 paliers, une seule récompense par palier (objet ou Flowzz) */
const CPI={creeper:['Creeper de Noël','cmp_creeper_prev.png'],zombie:['Zombie cool','cmp_zombie_prev.png'],vache:['Renne meuh','cmp_vache_body.png'],
  cochon:['Cochon de Noël','cmp_cochon_body.png'],blaze:['Blaze givré','cmp_blaze_body.png'],ender:['Enderman Père Noël','cmp_ender_prev.png']};
const cp=id=>({kind:'cp',id,n:CPI[id][0],what:'Compagnon',img:CPI[id][1]});
const av=(id,n,img)=>({kind:'av',id,n,what:'Avatar',img});
const fdr=(id,n)=>({kind:'fd',id,n,what:'Fond',img:'mc_fond_'+FIMG[id]+'.jpg'});
const cdr=(id,n)=>({kind:'cd',id,n,what:'Cadre',img:'mc_cadre_'+FIMG[id]+'.jpg'});
const snr=(id,n,what,ic)=>({kind:'sn',id,n,what,ic});
/* Season pass : 30 niveaux, un objet par niveau ; des Flowzz en bonus tous les 5 niveaux */
const REWARDS=[
  av(AV_ID,'Creeper givré','saison_av.jpg'),{kind:'fd',id:FD_ID,n:'Village enneigé',what:'Fond',img:'saison_fond.jpg'},cp('creeper'),
  {kind:'cd',id:CD_ID,n:'Cadre givré',what:'Cadre',img:'saison_cadre.png'},snr('sl:creeper','Sss… BOUM !','Son de défaite','💥'),
  av('mccool','Creeper cool','mc_av_cool.jpg'),fdr('mccool','Creeper cool'),cdr('mccool','Creeper cool'),cp('zombie'),snr('sl:zombie','Grognement zombie','Son de défaite','🧟'),
  av('mcvache','Renne meuh','mc_av_vache.jpg'),fdr('mcvache','Renne meuh'),cp('vache'),cdr('mcvache','Renne meuh'),snr('sw:vache','Meuuuh !','Son de victoire','🐮'),
  av('mccochon','Cochon lutin','mc_av_cochon.jpg'),fdr('mccochon','Cochon lutin'),cp('cochon'),cdr('mccochon','Cochon lutin'),snr('sw:cochon','Groin groin','Son de victoire','🐷'),
  av('mcblaze','Blaze givré','mc_av_blaze.jpg'),fdr('mcblaze','Blaze givré'),cp('blaze'),cdr('mcblaze','Blaze givré'),snr('sw:blaze','Souffle du Blaze','Son de victoire','🔥'),
  av('mcender','Enderman Noël','mc_av_ender.jpg'),fdr('mcender','Enderman Noël'),cdr('mcender','Enderman Noël'),snr('sl:ender','Vwoop','Son de défaite','🟣'),cp('ender')];
REWARDS.forEach((r,i)=>r.p=i);
const BONUS_FZ={4:100,9:150,14:200,19:250,24:300,29:400};
REWARDS.forEach(r=>{if(BONUS_FZ[r.p])r.b=BONUS_FZ[r.p]});
const PTITLE=REWARDS.map(r=>(r.kind==='sn'||r.n.startsWith(r.what)?r.n:`${r.what} ${r.n}`)+(r.b?` + ${r.b} Flowzz 🪙`:''));
/* Boutique : vide pour l'instant (on la remplira plus tard) */
const SHOP=[
  {kind:'cp',id:'chat',n:'Chat sauveteur',what:'Compagnon',img:'cmp_chat_shop.png',price:250},
  {kind:'cp',id:'raptor',n:'Raptor de givre',what:'Compagnon',img:'cmp_raptor_shop.png',price:400},
  {kind:'cp',id:'dragon',n:'Dragon rouge',what:'Compagnon',img:'cmp_dragon_shop.png',price:500},
  {kind:'tb',id:'epique',n:'Épopée',what:'Table de sons',ic:'⚔️',src:'sons/epique.mp3',grad:'linear-gradient(160deg,#5a1a1a,#1a0a2a 60%,#000)',price:100},
  {kind:'tb',id:'noel',n:'Clochettes de Noël',what:'Table de sons',ic:'🎄',src:'sons/noel.mp3',grad:'linear-gradient(160deg,#1a5a2a,#7a1a1a)',price:100},
  {kind:'tb',id:'bataille',n:'Bataille galactique',what:'Table de sons',ic:'🚀',src:'sons/bataille.mp3',grad:'linear-gradient(160deg,#0a1a5a,#5a1a6a 60%,#000)',price:100},
  {kind:'tb',id:'suspens',n:'Suspens',what:'Table de sons',ic:'🕯️',src:'sons/suspens.mp3',grad:'linear-gradient(160deg,#1a1a1a,#3a2a1a 60%,#000)',price:100},
  {kind:'tb',id:'guerre',n:'Guerre oppressante',what:'Table de sons',ic:'🪖',src:'sons/guerre.mp3',grad:'linear-gradient(160deg,#3a0a0a,#1a1a1a 60%,#000)',price:100},
  {kind:'tb',id:'mignon',n:'Boîte à musique',what:'Table de sons',ic:'🧚',src:'sons/mignon.mp3',grad:'linear-gradient(160deg,#ffb3d9,#8a6aff)',price:100}];
/* Un son de la table est débloqué dès qu'un joueur l'a acheté (la table est commune) */
window.cdpTbOwned=id=>Object.values(load('cdp_shop',{})).some(l=>(l||[]).includes('tb:'+id));
(window.CDP_PACKS||[]).forEach(P=>SHOP.push({kind:'bd',id:P.id,n:P.n,what:P.animated?'Fond animé, cadre, avatar, police, animation, sons':'Cadre, fond, avatar, police, animation, sons',price:P.price,ic:'',bundle:P.id,pic:P.ic,bg:P.fond.bg,av:P.av.svg,gives:[['cd','cf_'+P.id],['fd','fd_'+P.id],['av','av_'+P.id],['nb','pk_'+P.id],['an','pk_'+P.id],['sn','sw:pk_'+P.id],['sn','sl:pk_'+P.id]]}));
SHOP.push({kind:'bd',id:'galaxy',n:'Pack Galaxie lointaine',what:'Cadre + fond + effet de victoire + son',price:450,ic:'',bundle:'galaxy',pic:'🌠',gives:[['cd','cf_galaxy'],['fd','fd_galaxy'],['ew','warp'],['sn','sw:galaxie']]});
SHOP.push({kind:'bd',id:'alien',n:'Pack Alien',what:'Cadre + fond + avatar',price:350,ic:'',bundle:'alien',gives:[['cd','cf_alien'],['fd','fd_alien'],['av','av_alien']]});
SHOP.push({kind:'bd',id:'craie',n:'Pack Tableau à craie',what:'Cadre + fond',price:250,ic:'',bundle:'craie',pic:'🧽',gives:[['cd','cf_craie'],['fd','fd_craie']]});
(window.CDP_CSS_CADRES||[]).filter(c=>c.src==='shop').forEach(c=>SHOP.push({kind:'cd',id:c.id,n:c.n,what:'Cadre',css:c,ic:'',price:c.price}));
SHOP.forEach(x=>x.key=x.kind+':'+x.id);
const PALIERS=[
  [{ic:'🎲',n:'Premiers pas',d:'Jouer 1 partie',f:s=>[s.played,1]},
   {ic:'🏅',n:'Première neige',d:'Gagner 1 partie',f:s=>[s.wins,1]},
   {ic:'❄️',n:'Flocon',d:'Jouer 2 parties',f:s=>[s.played,2]}],
  [{ic:'🎲',n:'Habitué',d:'Jouer 4 parties',f:s=>[s.played,4]},
   {ic:'🏆',n:'Tempête de neige',d:'Gagner 2 parties',f:s=>[s.wins,2]},
   {ic:'🧭',n:'Explorateur',d:'Jouer à 2 jeux différents',f:s=>[s.tcgs.size,2]}],
  [{ic:'🎲',n:'Vétéran de l\'hiver',d:'Jouer 7 parties',f:s=>[s.played,7]},
   {ic:'👑',n:'Roi des glaces',d:'Gagner 4 parties',f:s=>[s.wins,4]},
   {ic:'📅',n:'Retour au chalet',d:'Jouer sur 2 jours différents',f:s=>[s.days.size,2]}],
  [{ic:'🎲',n:'Mineur acharné',d:'Jouer 10 parties',f:s=>[s.played,10]},
   {ic:'💣',n:'Ça va péter',d:'Jouer sur 3 jours différents',f:s=>[s.days.size,3]},
   {ic:'⛏️',n:'Légende des neiges',d:'Gagner 5 parties',f:s=>[s.wins,5]}]
];

/* Paliers 5 et suivants : 2 défis chacun, un peu plus longs à chaque fois */
const ODD=[['📅','days',3],['👥','multi',1],['📅','days',4],['🧭','tcgs',2],['📅','days',5],['👥','multi',2],['📅','days',6],['🧭','tcgs',3],['📅','days',7],['👥','multi',3],['📅','days',8],['🧭','tcgs',4],['📅','days',9],['👥','multi',4]];
for(let k=0;PALIERS.length<REWARDS.length;k++){
  const P=12+k;let sec;
  if(k%2===0){const W=6+k/2;sec={ic:'🏆',n:'Victoires',d:`Gagner ${W} parties`,f:s=>[s.wins,W]}}
  else{const [ic,t,v]=ODD[(k-1)/2%ODD.length];
    sec=t==='days'?{ic,n:'Fidèle au poste',d:`Jouer sur ${v} jours différents`,f:s=>[s.days.size,v]}
      :t==='multi'?{ic,n:'Grande tablée',d:`Jouer ${v} partie${v>1?'s':''} à 3 joueurs ou plus`,f:s=>[s.multi,v]}
      :{ic,n:'Voyageur',d:`Jouer à ${v} jeux différents`,f:s=>[s.tcgs.size,v]}}
  PALIERS.push([{ic:'🎲',n:'Parties',d:`Jouer ${P} parties`,f:s=>[s.played,P]},sec]);
}
/* Début de saison : fixé au premier lancement, puis remis à zéro par joueur */
const START_KEY='cdp_saison_start',RS_KEY='cdp_saison_reset',TEST_KEY='cdp_saison_test',CD_KEY='cdp_cadre';
if(!load(START_KEY,0))store(START_KEY,Date.now());
const startOf=k=>Math.max(load(START_KEY,0),load(RS_KEY,{})[k]||0);
const TCG_OF=[['Cyberpunk','cyberpunk'],['Flesh and Blood','fab'],['Lorcana','lorcana'],['Riftbound','riftbound'],['Naruto','naruto'],['Yu-Gi-Oh','ygo'],['Star Wars','sw'],['Magic','magic']];
const tcgOf=e=>e.tcg||(TCG_OF.find(([p])=>(e.label||'').startsWith(p))||[])[1]||'magic';
function statsFor(name){
  const k=key(name),from=startOf(k),s={played:0,wins:0,best:0,streak:0,dzw:0,multi:0,tcgs:new Set(),days:new Set()};
  if(!k)return s;
  load('cdp_history',[]).slice().reverse().forEach(e=>{
    if(!(e.date>=from))return;
    if(!(e.players||[]).some(p=>key(p.name)===k))return;
    const win=String(e.winner||'').split(' & ').map(key).includes(k);
    s.played++;if((e.players||[]).length>=3)s.multi++;s.tcgs.add(tcgOf(e));s.days.add(new Date(e.date).toDateString());
    if(win){s.wins++;s.streak++;s.best=Math.max(s.best,s.streak);if((e.dz||[]).map(key).includes(k))s.dzw++}
    else s.streak=0;
  });
  return s;
}
/* Nombre de paliers obtenus (dans l'ordre) */
function tiers(name){
  const k=key(name);if(!k)return 0;
  if((load(TEST_KEY,{})[k]||0)>startOf(k))return PALIERS.length;
  const s=statsFor(name);let n=0;
  for(const P of PALIERS){if(P.every(c=>{const [v,g]=c.f(s);return v>=g}))n++;else break}
  return n;
}
/* Verrous lus par le menu des trophées (avatar / fond) */
const SH_KEY='cdp_shop';
const bought=name=>{const k=key(name);return k?(load(SH_KEY,{})[k]||[]):[]};
const earned=name=>{const t=tiers(name);return REWARDS.filter(r=>r.b&&r.p<t).reduce((a,r)=>a+r.b,0)};
const spent=name=>bought(name).reduce((a,kk)=>a+((SHOP.find(x=>x.key===kk)||{}).price||0),0);
const wallet=name=>Math.max(0,earned(name)-spent(name));
window.cdpFlowzz=wallet;
window.cdpLock=function(kind,id,name){
  const r=REWARDS.find(r=>r.kind===kind&&r.id===id);
  if(r)return {ok:!!name&&tiers(name)>r.p,n:r.n,d:`Season pass ${SEASON.ic} ${SEASON.n}, palier ${r.p+1}`+(name?'':' (entre d\'abord le nom du joueur)')};
  const x=SHOP.find(x=>x.kind===kind&&x.id===id);
  if(x)return {ok:!!name&&bought(name).includes(x.key),n:x.n,d:`Boutique 🛒 : ${x.price} Flowzz 🪙`+(name?'':' (entre d\'abord le nom du joueur)')};
  const bd=SHOP.find(b=>b.gives&&b.gives.some(([k,i])=>k===kind&&i===id));
  if(bd)return {ok:!!name&&bought(name).includes(bd.key),n:bd.n,d:`Boutique 🛒 : ${bd.n} (${bd.price} Flowzz 🪙)`+(name?'':' (entre d\'abord le nom du joueur)')};
  if(kind==='cd'&&window.cdpCdTrophy){const t=window.cdpCdTrophy(id,name);if(t)return t}
  return null;
};
/* ---------- Récompenses ---------- */
const AV=window.AVATARS||(window.AVATARS=[]);
if(!AV.some(a=>a.id===AV_ID))AV.push({id:AV_ID,name:'Creeper givré',svg:'<img class="spimg" src="saison_av.jpg" alt="">'});
const FD=window.CDP_FONDS;
if(FD&&!FD.some(f=>f.id===FD_ID))FD.push({id:FD_ID,n:'Village enneigé',bg:'url(saison_fond.jpg) center/cover no-repeat #0a1430'});
(window.CDP_PACKS||[]).forEach(P=>{if(FD&&!FD.some(f=>f.id==='fd_'+P.id))FD.push({id:'fd_'+P.id,n:P.fond.n,bg:P.fond.bg});if(!AV.some(a=>a.id==='av_'+P.id))AV.push({id:'av_'+P.id,name:P.av.n,svg:P.av.svg})});
if(FD&&!FD.some(f=>f.id==='fd_galaxy'))FD.push({id:'fd_galaxy',n:'Galaxie lointaine',bg:window.CDP_GALAXY_BG||'#05051a'});
if(FD&&!FD.some(f=>f.id==='fd_alien'))FD.push({id:'fd_alien',n:'Invasion alien',bg:window.CDP_ALIEN_BG||'#0a0a24'});
if(!AV.some(a=>a.id==='av_alien'))AV.push({id:'av_alien',name:'Zorglax',svg:window.CDP_ALIEN_AV||'👽'});
if(FD&&!FD.some(f=>f.id==='fd_craie'))FD.push({id:'fd_craie',n:'Tableau à craie',bg:window.CDP_CHALK_BG||'#24392c'});
MC.forEach(([id,n])=>{const f=FIMG[id];
  if(!AV.some(a=>a.id===id))AV.push({id,name:n,svg:`<img class="spimg" src="mc_av_${f}.jpg" alt="">`});
  if(FD&&!FD.some(x=>x.id===id))FD.push({id,n,bg:`linear-gradient(#0000002e,#00000047),url(mc_fond_${f}.jpg) center/cover no-repeat #0a1430`});
});
/* Cadres : la barre givrée, puis 5 cadres en 9 tranches (haut, droite, bas, gauche, en % de l'image) */
const CADRES=[{id:CD_ID,n:'Cadre givré',img:'saison_cadre.png',bar:1},
  {id:'mccool',n:'Creeper cool',img:'mc_cadre_cool.jpg',sl:[30,12,26,27]},
  {id:'mcvache',n:'Renne meuh',img:'mc_cadre_vache.jpg',sl:[38,14,18,14]},
  {id:'mccochon',n:'Cochon lutin',img:'mc_cadre_cochon.jpg',sl:[38,21,21,21]},
  {id:'mcblaze',n:'Blaze givré',img:'mc_cadre_blaze.jpg',sl:[33,14,24,14]},
  {id:'mcender',n:'Enderman Noël',img:'mc_cadre_ender.jpg',sl:[30,14,22,24]}];
const CSSC=window.CDP_CSS_CADRES||[];CSSC.forEach(c=>CADRES.push(Object.assign({css:1},c)));
const cadreOf=name=>{const k=key(name);if(!k)return null;const id=load(CD_KEY,{})[k],L=id&&window.cdpLock('cd',id,name);return L&&L.ok?id:null};
function setCadre(name,id){const m=load(CD_KEY,{});if(id)m[key(name)]=id;else delete m[key(name)];store(CD_KEY,m)}

const css=document.createElement('style');css.textContent=`
.av img.spimg,.avbtn img.spimg,.avpick img.spimg{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}
#board .inner.spcadre{box-shadow:inset 0 0 0 3px #5ef03a,inset 0 0 18px #3ad02a99,0 0 12px #3ad02a66}
#board .inner .spframe{position:absolute;left:50%;bottom:2%;transform:translateX(-50%);background:url(saison_cadre.png) center/100% 100% no-repeat;pointer-events:none;z-index:1;filter:drop-shadow(0 2px 6px #000a)}
#board .inner .spsnow{position:absolute;left:0;right:0;top:0;height:14px;pointer-events:none;z-index:1;background:radial-gradient(circle at 10px 0,#fff 0 9px,transparent 10px) 0 0/22px 14px repeat-x;opacity:.92;border-radius:inherit}
#board .inner.spcadre .info{z-index:2}
#board .inner.mccadre .info,#board .inner.mccadre .zone{z-index:2}
#board .inner .mcframe{position:absolute;inset:0;border-style:solid;border-color:transparent;border-image-repeat:stretch;pointer-events:none;z-index:1;border-radius:inherit;filter:drop-shadow(0 0 6px #0008)}
.sp-rws{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:6px;margin:4px 0 8px}
.sp-hero{position:relative;border-radius:16px;overflow:hidden;margin:-4px 0 12px;background:url(saison_fond.jpg) center/cover;min-height:120px;display:flex;align-items:flex-end}
.sp-hero div{width:100%;padding:28px 14px 10px;background:linear-gradient(180deg,transparent,#000c)}
.sp-hero b{font-size:20px;display:block}.sp-hero small{color:#cfe6ff}
.sp-pl{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.sp-pl button{padding:7px 12px;border-radius:999px;border:1px solid #ffffff2a;background:#ffffff10;color:inherit;font:inherit;font-size:14px}
.sp-pl button.on{background:#3ad02a33;border-color:#5ef03a;color:#d6ffcc}
.sp-track{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:6px}
.sp-rw{border-radius:12px;padding:6px;background:#ffffff0d;border:1px solid #ffffff1f;text-align:center;position:relative}
.sp-rw.ok{border-color:#5ef03a;background:#3ad02a1f}
.sp-rw .im{height:64px;border-radius:9px;background:#0a1430 center/cover no-repeat;margin-bottom:5px}
.sp-rw.cd .im,.sp-rw.cp .im{background-size:contain;background-color:#0e1a10}
.sp-rw.fz .im{display:grid;place-items:center;font-size:34px;background:radial-gradient(circle,#ffd34d66,#2a1a04 70%)}
.fzb{display:inline-block;margin-top:4px;padding:2px 8px;border-radius:9px;background:#ffd34d26;border:1px solid #ffd34d66;color:#ffd34d;font-size:11px;font-weight:800}
.fzbal{display:flex;align-items:center;gap:6px;padding:10px 12px;border-radius:12px;background:linear-gradient(90deg,#3a2a0a,#1a1408);border:1px solid #ffd34d55;margin-bottom:10px;font-size:15px}
.fzbal b{color:#ffd34d;font-size:20px}.fzbal small{color:var(--muted);flex:1}.fzbal .spplay{margin:0}
.shgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:6px}
.shit{border-radius:12px;padding:8px;background:#ffffff0d;border:1px solid #ffffff1f;text-align:center;position:relative}
.shit.own{border-color:#5ef03a;background:#3ad02a1a}
.shit .im{height:78px;border-radius:9px;background:#0a1430 center/cover no-repeat;margin-bottom:6px;display:grid;place-items:center;font-size:34px}
.shit.k-cd .im,.shit.k-cp .im{background-size:contain}.shit.k-cp .im{height:110px;background-color:#ffffff0a}.shit.k-av .im{width:78px;margin:0 auto 6px;border-radius:50%}
.shit b{display:block;font-size:13px}.shit small{display:block;font-size:11px;color:var(--muted);margin-bottom:6px}
.shbuy{width:100%;padding:8px;border-radius:9px;border:none;font:inherit;font-weight:800;font-size:13px;background:linear-gradient(180deg,#ffe07a,#d8a020);color:#2a1a02}
.shbuy.off{background:#ffffff14;color:var(--muted)}.shbuy.own{background:#3ad02a33;color:#bfffb0}
.sp-rw.sn .im{display:grid;place-items:center;font-size:34px;background:radial-gradient(circle,#5ef03a55,#0e1a10 70%)}
.spplay{margin-top:5px;font:inherit;font-size:11px;font-weight:700;padding:4px 8px;border-radius:8px;border:1px solid #5ef03a88;background:#3ad02a22;color:#d6ffcc}
.sp-rw.av .im{width:64px;margin:0 auto 5px;border-radius:50%}
.sp-rw:not(.ok) .im{filter:grayscale(.85) brightness(.55)}
.sp-rw .lk{position:absolute;top:8px;right:8px;font-size:15px}
.sp-rw b{display:block;font-size:12.5px}.sp-rw small{font-size:11px;color:var(--muted)}
.sp-bar{height:8px;border-radius:9px;background:#ffffff14;overflow:hidden;margin:8px 0 12px}.sp-bar i{display:block;height:100%;background:linear-gradient(90deg,#9ff5ff,#5ef03a)}
.sp-pa{margin:10px 0 4px;font-weight:700;font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:#bfe4ff}
.sp-pa.off{color:var(--muted)}
.sp-df{display:flex;gap:10px;align-items:center;padding:9px 10px;border-radius:11px;background:#ffffff0a;margin-bottom:6px}
.sp-df.ok{background:#3ad02a1a}.sp-df .ic{font-size:20px;width:26px;text-align:center}
.sp-df .tx{flex:1;min-width:0}.sp-df b{font-size:14px}.sp-df small{display:block;font-size:12px;color:var(--muted)}
.sp-df .bar{display:block;height:5px;border-radius:5px;background:#ffffff14;margin-top:5px;overflow:hidden}.sp-df .bar i{display:block;height:100%;background:#5ef03a}
.sp-df .n{font-size:12px;color:var(--muted);white-space:nowrap}
.cdpick{display:block;width:100%;margin-bottom:8px;padding:10px;border-radius:12px;border:2px solid #ffffff22;background:#ffffff0c;color:inherit;font:inherit;text-align:left}
.cdpick.on{border-color:#5ef03a}.cdpick.lock{opacity:.55}
.cdpick img{display:block;width:100%;margin-top:6px}
`;document.head.appendChild(css);

/* Son de défaite « Creeper » : sifflement qui monte puis explosion */
let AC2=null;
function creeper(){
  try{AC2=AC2||new (window.AudioContext||window.webkitAudioContext)();if(AC2.state==='suspended')AC2.resume()}catch(e){return}
  const c=AC2,t=c.currentTime;
  const buf=(dur)=>{const n=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return b};
  /* sifflement */
  const h=c.createBufferSource(),hf=c.createBiquadFilter(),hg=c.createGain();h.buffer=buf(1.6);
  hf.type='bandpass';hf.frequency.setValueAtTime(3200,t);hf.frequency.linearRampToValueAtTime(5200,t+1.5);hf.Q.value=.8;
  hg.gain.setValueAtTime(.02,t);hg.gain.exponentialRampToValueAtTime(.45,t+1.45);hg.gain.exponentialRampToValueAtTime(.0001,t+1.6);
  h.connect(hf).connect(hg).connect(c.destination);h.start(t);
  /* explosion */
  const at=t+1.6,e=c.createBufferSource(),ef=c.createBiquadFilter(),eg=c.createGain();e.buffer=buf(1.6);
  ef.type='lowpass';ef.frequency.setValueAtTime(2600,at);ef.frequency.exponentialRampToValueAtTime(260,at+1.4);
  eg.gain.setValueAtTime(1,at);eg.gain.exponentialRampToValueAtTime(.0001,at+1.5);
  e.connect(ef).connect(eg).connect(c.destination);e.start(at);
  const o=c.createOscillator(),og=c.createGain();o.type='triangle';o.frequency.setValueAtTime(220,at);o.frequency.exponentialRampToValueAtTime(45,at+.8);
  og.gain.setValueAtTime(.5,at);og.gain.exponentialRampToValueAtTime(.0001,at+.9);o.connect(og).connect(c.destination);o.start(at);o.stop(at+1);
}
/* Sons des mobs (fabriqués par l'appli) */
function ctx(){try{AC2=AC2||new (window.AudioContext||window.webkitAudioContext)();if(AC2.state==='suspended')AC2.resume();return AC2}catch(e){return null}}
function nbuf(c,dur){const n=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return b}
/* voix : oscillateur + vibrato + filtre, enveloppe douce */
function voice(c,at,dur,type,f0,f1,vol,flt,q,vib,vd){
  const o=c.createOscillator(),g=c.createGain(),fl=c.createBiquadFilter();
  o.type=type;o.frequency.setValueAtTime(f0,at);o.frequency.linearRampToValueAtTime(f1,at+dur);
  if(vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=vib;lg.gain.value=vd;l.connect(lg).connect(o.frequency);l.start(at);l.stop(at+dur+.05)}
  fl.type='bandpass';fl.frequency.value=flt;fl.Q.value=q||1;
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+Math.min(.12,dur*.25));g.gain.setValueAtTime(vol,at+dur*.7);g.gain.exponentialRampToValueAtTime(.0001,at+dur);
  o.connect(fl).connect(g).connect(c.destination);o.start(at);o.stop(at+dur+.05);
}
function hiss(c,at,dur,type,f,q,vol){const n=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();n.buffer=nbuf(c,dur);fl.type=type;fl.frequency.value=f;fl.Q.value=q;
  g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.0001,at+dur);n.connect(fl).connect(g).connect(c.destination);n.start(at)}
/* Voix animale : source riche (dents de scie + impulsions) → formants (voyelles) → rugosité → saturation */
function shaper(c,k){const w=c.createWaveShaper(),n=1024,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;cv[i]=Math.tanh(k*x)/Math.tanh(k)}w.curve=cv;return w}
function vox(c,at,o){
  const dur=o.dur,src=c.createOscillator(),src2=c.createOscillator(),mix=c.createGain(),out=c.createGain(),env=c.createGain();
  src.type='sawtooth';src2.type='square';src2.detune.value=7;
  o.pitch.forEach(([tt,f],k)=>{const T=at+tt*dur;if(!k){src.frequency.setValueAtTime(f,T);src2.frequency.setValueAtTime(f,T)}else{src.frequency.linearRampToValueAtTime(f,T);src2.frequency.linearRampToValueAtTime(f,T)}});
  const s2g=c.createGain();s2g.gain.value=.35;src.connect(mix);src2.connect(s2g).connect(mix);
  if(o.jit){const l=c.createOscillator(),lg=c.createGain();l.type='triangle';l.frequency.value=o.jit[0];lg.gain.value=o.jit[1];l.connect(lg);lg.connect(src.frequency);lg.connect(src2.frequency);l.start(at);l.stop(at+dur+.1)}
  let node=mix;
  if(o.rough){const am=c.createGain(),l=c.createOscillator(),lg=c.createGain();am.gain.value=1-o.rough[1];l.type='square';l.frequency.value=o.rough[0];lg.gain.value=o.rough[1];l.connect(lg).connect(am.gain);l.start(at);l.stop(at+dur+.1);node.connect(am);node=am}
  if(o.drive){const w=shaper(c,o.drive);node.connect(w);node=w}
  const sum=c.createGain();
  o.form.forEach(([f0,f1,q,g])=>{const b=c.createBiquadFilter(),bg=c.createGain();b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f0,at);b.frequency.linearRampToValueAtTime(f1,at+dur*.6);bg.gain.value=g;node.connect(b).connect(bg).connect(sum)});
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(o.open?o.open[0]:4000,at);if(o.open)lp.frequency.linearRampToValueAtTime(o.open[1],at+dur*.35);
  sum.connect(lp).connect(env).connect(out).connect(c.destination);out.gain.value=o.vol;
  const a=o.att||.06;env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime(1,at+a);env.gain.setValueAtTime(1,at+dur*(o.hold||.6));env.gain.exponentialRampToValueAtTime(.0001,at+dur);
  [src,src2].forEach(x=>{x.start(at);x.stop(at+dur+.1)});
}
/* Bruit filtré avec balayage (souffle, feu, téléportation) */
function swoosh(c,at,dur,type,f0,f1,q,vol,att){const n=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();n.buffer=nbuf(c,dur);fl.type=type;fl.Q.value=q;
  fl.frequency.setValueAtTime(f0,at);fl.frequency.exponentialRampToValueAtTime(f1,at+dur);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+(att||dur*.3));g.gain.exponentialRampToValueAtTime(.0001,at+dur);
  n.connect(fl).connect(g).connect(c.destination);n.start(at);return fl}
/* Vache : « mmmmMEUUUH » grave, la bouche s'ouvre puis se referme */
function moo(){const c=ctx();if(!c)return;const t=c.currentTime;
  const m=(at,d,p)=>vox(c,at,{dur:d,vol:1.7,att:.18,hold:.7,pitch:[[0,p*.9],[.25,p*1.12],[.7,p],[1,p*.78]],jit:[6,3],rough:[38,.18],drive:2,
    form:[[300,650,5,1],[700,1100,6,.7],[2400,2500,8,.25]],open:[350,2600]});
  m(t,1.35,128);m(t+1.55,1.05,118)}
/* Cochon : deux grognements nasaux « groin groin » + un petit couinement */
function oink(){const c=ctx();if(!c)return;const t=c.currentTime;
  const g=(at,d,p)=>{vox(c,at,{dur:d,vol:1.2,att:.02,hold:.45,pitch:[[0,p],[.35,p*1.25],[1,p*.8]],rough:[48,.55],drive:4,form:[[900,1100,4,1],[2200,2600,6,.6],[3300,3300,8,.3]]});
    swoosh(c,at,d*.8,'bandpass',1800,900,2,.35,.02)};
  g(t,.24,230);g(t+.32,.26,210);vox(c,t+.85,{dur:.38,vol:.9,att:.03,hold:.4,pitch:[[0,420],[.5,560],[1,380]],rough:[55,.35],drive:3,form:[[1300,1500,5,1],[2800,3000,7,.5]]})}
/* Blaze : souffle métallique qui respire + crépitements */
function blazeS(){const c=ctx();if(!c)return;const t=c.currentTime;
  const comb=(at,d,dl)=>{const n=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain(),dly=c.createDelay(.05),fb=c.createGain(),out=c.createGain();
    n.buffer=nbuf(c,d);bp.type='bandpass';bp.frequency.setValueAtTime(600,at);bp.frequency.linearRampToValueAtTime(1800,at+d*.5);bp.frequency.linearRampToValueAtTime(700,at+d);bp.Q.value=.9;
    dly.delayTime.setValueAtTime(dl,at);dly.delayTime.linearRampToValueAtTime(dl*1.6,at+d);fb.gain.value=.82;
    g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.8,at+d*.45);g.gain.exponentialRampToValueAtTime(.0001,at+d);
    n.connect(bp).connect(g);g.connect(dly);dly.connect(fb).connect(dly);dly.connect(out);g.connect(out);out.gain.value=.9;out.connect(c.destination);n.start(at)};
  comb(t,.6,.0045);comb(t+.65,.55,.0038);comb(t+1.25,.9,.005);
  for(let k=0;k<18;k++){const at=t+Math.random()*2.1;swoosh(c,at,.03+Math.random()*.03,'bandpass',1500+Math.random()*1500,1200,2,.18+Math.random()*.15,.003)}
  swoosh(c,t,2.2,'lowpass',700,300,1,.7,.4)}
/* Enderman : « vwoop » de téléportation (balayage déphasé) puis cri saturé */
function enderS(){const c=ctx();if(!c)return;const t=c.currentTime;
  const tp=(at,up)=>{const f=swoosh(c,at,.5,'bandpass',up?300:1800,up?1800:300,6,.8,.05);
    vox(c,at,{dur:.5,vol:.5,att:.04,hold:.5,pitch:up?[[0,180],[1,700]]:[[0,700],[1,160]],jit:[34,60],drive:2,form:[[600,1500,3,1],[1800,2600,4,.5]]})};
  tp(t,false);tp(t+.55,true);
  vox(c,t+1.2,{dur:.9,vol:.8,att:.05,hold:.5,pitch:[[0,520],[.3,610],[1,330]],jit:[18,45],rough:[70,.5],drive:8,form:[[800,700,4,1],[1600,1400,5,.7],[3000,2800,6,.4]]});
  swoosh(c,t+1.2,.9,'bandpass',2500,1500,2,.12,.05)}
/* Zombie : deux râles « hhuuuurgh » graves et rocailleux */
function zombieS(){const c=ctx();if(!c)return;const t=c.currentTime;
  const r=(at,d,p)=>{vox(c,at,{dur:d,vol:1.2,att:.15,hold:.65,pitch:[[0,p],[.4,p*1.08],[1,p*.82]],jit:[5,4],rough:[27,.6],drive:6,form:[[320,520,5,1],[850,1100,6,.6],[2300,2300,8,.2]],open:[400,1800]});
    swoosh(c,at,d,'bandpass',600,400,1.5,.25,.2)};
  r(t,1.15,112);r(t+1.35,1.3,98)}
window.cdpCreeperBoom=creeper;
/* Son de victoire « galaxie » : balayage qui monte puis accord stellaire */
function galaxieS(){const c=ctx();if(!c)return;const t=c.currentTime;
  const sw=c.createOscillator(),sg=c.createGain(),sf=c.createBiquadFilter();sw.type='sawtooth';sw.frequency.setValueAtTime(110,t);sw.frequency.exponentialRampToValueAtTime(1760,t+.9);
  sf.type='lowpass';sf.frequency.setValueAtTime(400,t);sf.frequency.exponentialRampToValueAtTime(6000,t+.9);sg.gain.setValueAtTime(.0001,t);sg.gain.exponentialRampToValueAtTime(.25,t+.6);sg.gain.exponentialRampToValueAtTime(.0001,t+1);
  sw.connect(sf).connect(sg).connect(c.destination);sw.start(t);sw.stop(t+1.05);
  [[523,0],[659,.08],[784,.16],[1047,.24],[1319,.32]].forEach(([f,d])=>{voice(c,t+1+d,1.8-d,'triangle',f,f,.2,f,1,5,4);voice(c,t+1+d,1.8-d,'sine',f*2,f*2,.07,f*2,1,5,4)});
  for(let k=0;k<10;k++)voice(c,t+1.1+k*.09,.25,'sine',2000+k*180,2400+k*180,.05,3000,1,0,0)}
const SNDF={'sl:creeper':creeper,'sw:galaxie':galaxieS,'sw:vache':moo,'sw:cochon':oink,'sw:blaze':blazeS,'sl:ender':enderS,'sl:zombie':zombieS};
window.cdpSeasonSnd=SNDF;
const SND=window.CDP_SND;
if(SND){[['sw','galaxie','Galaxie 🌠'],['sl','creeper','Creeper 💥'],['sw','vache','Meuh 🐮'],['sw','cochon','Groin 🐷'],['sw','blaze','Blaze 🔥'],['sl','ender','Enderman 🟣'],['sl','zombie','Zombie 🧟']].forEach(([k,id,n])=>{
  if(SND[k]&&!SND[k].some(x=>x.id===id))SND[k].push({id,n,f:SNDF[k+':'+id]})})}
/* Répliques des avatars de la saison */
const BV=window.CDP_BAVARD;
if(BV){const L={
  saison:{d:['Sssss…','Pas d\'explosion ? Dommage.','Je vais finir en bonhomme de neige…'],u:['Je recharge… sssss.','Ça repart, sssss !'],w:['Sss… BOUM ! Victoire !','Joyeux Noël… et BOUM !'],l:['J\'ai fait pschitt au lieu de boum.','Même pas explosé…']},
  mccool:{d:['Même pas mal, j\'ai mes lunettes.','Trop cool pour exploser.','Tranquille… respire, mec.'],u:['Toujours aussi frais.','La classe ne se perd jamais.'],w:['Victoire… et je n\'ai même pas enlevé mes lunettes.','Trop facile. Trop cool.'],l:['Je reste cool. Même en perdant.','Pas grave, j\'ai toujours le style.']},
  mcvache:{d:['Meuuuh !','Mon lait va tourner !','Aïe, mes bois !'],u:['Meuh meuh ! Ça repart !','Un peu de foin et ça va mieux.'],w:['Meuuuuh ! Le renne de la victoire !','Le traîneau, c\'est moi qui le tire… vers la victoire !'],l:['Meuh… je retourne à l\'étable.','Même mon nez rouge ne brille plus…']},
  mccochon:{d:['Groin !','Pas le cochon !','Les lutins, à l\'aide !'],u:['Groin groin, ça repart !','Une carotte et je suis comme neuf.'],w:['Groin groin ! Les lutins ont gagné !','Victoire emballée, avec un ruban !'],l:['Groin… direction la porcherie.','Pas de cadeau pour moi cette année…']},
  mcblaze:{d:['Mes flammes vacillent…','Ça refroidit !','Fsshhh…'],u:['Je rallume le feu !','Ça chauffe à nouveau !'],w:['Je suis en feu ! Enfin… givré.','Brûlant de victoire !'],l:['Éteint… complètement éteint.','Il fait trop froid pour moi…']},
  mcender:{d:['Ne me regarde pas dans les yeux !','*bruit de téléportation*','Tu m\'as fait tomber mon cadeau !'],u:['Vwoop ! Loin du danger.','Je me suis téléporté au bon endroit.'],w:['Le cadeau, c\'est la victoire. Pour moi.','Vwoop ! Victoire livrée.'],l:['Je me téléporte… loin d\'ici.','Je rends le cadeau, alors…']}};
  Object.entries(L).forEach(([k,v])=>{BV.FLAVOR[k]=v.d;BV.FLAVOR_UP[k]=v.u;BV.WIN_AV[k]=v.w;BV.LOSE_AV[k]=v.l})}

/* ---------- Écran du Season pass ---------- */
let SEL=null;
function players(){const P=window.cdpKnownPlayers?window.cdpKnownPlayers():{};return Object.values(P).map(s=>s.name).filter(Boolean).sort((a,b)=>a.localeCompare(b))}
function passModal(){
  const L=players();if(!SEL||!L.some(n=>key(n)===key(SEL)))SEL=L[0]||null;
  if(!SEL){openModal(`<h3>${SEASON.ic} Season pass</h3><p class="m">Ajoute d'abord un joueur (dans une partie ou dans 🏆 Trophées).</p><button class="btn ghost" id="spX">Fermer</button>`);$('#spX').onclick=closeModal;return}
  const s=statsFor(SEL),t=tiers(SEL),test=(load(TEST_KEY,{})[key(SEL)]||0)>startOf(key(SEL));
  const all=PALIERS.flat(),nd=test?all.length:all.filter(c=>{const [v,g]=c.f(s);return v>=g}).length;
  openModal(`<div class="sp-hero"><div><b>${SEASON.ic} Season pass · ${SEASON.n}</b><small>30 niveaux : avatars, fonds, cadres, sons, compagnons… et des Flowzz 🪙 en bonus tous les 5 niveaux.</small></div></div>
    <div class="sp-pl">${L.map(n=>`<button data-pl="${esc(n)}" class="${key(n)===key(SEL)?'on':''}">${esc(n)}</button>`).join('')}</div>
    <div class="fzbal">🪙 <b>${wallet(SEL)}</b> Flowzz <small>pour ${esc(SEL)}</small><button class="spplay" id="spShop">🛒 Boutique</button></div>
    <div class="sp-bar"><i style="width:${Math.round(nd/all.length*100)}%"></i></div>
    <p class="m" style="margin:-6px 0 4px">${nd}/${all.length} défis réussis${test?' (mode test)':''} · les paliers se débloquent dans l'ordre. Seules les parties jouées depuis le début de la saison comptent.</p>
    ${PALIERS.map((P,i)=>`<div class="sp-pa ${t>=i?'':'off'}">Palier ${i+1} · ${esc(PTITLE[i])} ${t>i?'✓':t<i?'🔒':''}</div><div class="sp-rws">${REWARDS.filter(r=>r.p===i).map(r=>`<div class="sp-rw ${r.kind} ${t>i?'ok':''}"><div class="im" style="${r.img?`background-image:url(${r.img})`:''}">${r.ic?r.ic:''}</div>${t>i?'':'<span class="lk">🔒</span>'}<b>${esc(r.n)}</b><small>${r.what}</small>${r.b?`<span class="fzb">+${r.b} 🪙</span>`:''}${r.kind==='sn'?`<button class="spplay" data-play="${r.id}">▶ Écouter</button>`:''}</div>`).join('')}</div>`+P.map(c=>{const [v,g]=c.f(s),ok=test||v>=g;
      return `<div class="sp-df ${ok?'ok':''}"><span class="ic">${c.ic}</span><span class="tx"><b>${esc(c.n)}${ok?' ✓':''}</b><small>${esc(c.d)}</small>${ok?'':`<span class="bar"><i style="width:${Math.min(100,v/g*100)}%"></i></span>`}</span><span class="n">${Math.min(ok?g:v,g)}/${g}</span></div>`}).join('')).join('')}
    ${t>=1?`<p class="m" style="margin-top:10px">Pour équiper une récompense : touche l'avatar de ${esc(SEL)} dans la configuration d'une partie, puis les onglets Avatar, Fond, Cadre ou Sons.</p>`:''}
    <button class="btn ghost" id="spTest">🧪 Tout débloquer pour ${esc(SEL)} (test)</button>
    <button class="btn ghost" id="spRs">♻️ Réinitialiser le Season pass de ${esc(SEL)}</button>
    <button class="btn ghost" id="spRsAll">♻️ Réinitialiser le Season pass de tous les joueurs</button>
    <button class="btn ghost" id="spX">Fermer</button>`);
  document.querySelectorAll('#modal [data-pl]').forEach(b=>b.onclick=()=>{SEL=b.dataset.pl;passModal()});
  $('#spX').onclick=closeModal;
  document.querySelectorAll('#modal [data-play]').forEach(b=>b.onclick=e=>{e.stopPropagation();const f=SNDF[b.dataset.play];if(f)f()});
  $('#spTest').onclick=()=>{const m=load(TEST_KEY,{});m[key(SEL)]=Date.now();store(TEST_KEY,m);toast(`🧪 Récompenses débloquées pour ${esc(SEL)}`,1800);passModal()};
  const reset=(ks,label)=>{openModal(`<h3>♻️ Réinitialiser le Season pass ${label} ?</h3><p class="m">Les défis repartent de zéro : seules les parties jouées à partir de maintenant compteront. Toutes les récompenses de la saison seront de nouveau verrouillées, les Flowzz remis à zéro et les achats de la boutique annulés. L'historique des parties est conservé.</p>
      <button class="btn danger" id="spOk">Réinitialiser</button><button class="btn ghost" id="spNo">Annuler</button>`);
    $('#spOk').onclick=()=>{const now=Date.now();if(ks){const m=load(RS_KEY,{}),T=load(TEST_KEY,{});const Sh=load(SH_KEY,{});ks.forEach(k=>{m[k]=now;delete T[k];delete Sh[k]});store(RS_KEY,m);store(TEST_KEY,T);store(SH_KEY,Sh)}else{store(START_KEY,now);store(RS_KEY,{});store(TEST_KEY,{});store(SH_KEY,{})}
      toast('♻️ Season pass réinitialisé',1800);passModal()};
    $('#spNo').onclick=passModal};
  $('#spShop').onclick=()=>shopModal();
  $('#spRs').onclick=()=>reset([key(SEL)],'de '+esc(SEL));
  $('#spRsAll').onclick=()=>reset(null,'de tous les joueurs');
}
window.cdpSeasonPass=passModal;
/* Depuis le compteur : bouton 🎁 sur chaque joueur → son Season pass ou sa boutique */
window.cdpPlayerHub=function(name){
  if(!name){toast('Ce joueur n\'a pas de nom.',2000);return}
  SEL=name;const t=tiers(name);
  openModal(`<h3>🎁 ${esc(name)}</h3>
    <div class="fzbal">🪙 <b>${wallet(name)}</b> Flowzz <small>Season pass : niveau ${t}/${PALIERS.length}</small></div>
    <button class="btn" id="hbPass">${SEASON.ic} Mon Season pass</button>
    <button class="btn" id="hbShop">🛒 La boutique</button>
    <button class="btn ghost" id="hbX">Fermer</button>`);
  $('#hbPass').onclick=()=>passModal();$('#hbShop').onclick=()=>shopModal();$('#hbX').onclick=closeModal;
};
const hubCss=document.createElement('style');hubCss.textContent=`#board .inner .hubb{position:absolute;left:3%;top:3%;z-index:4;width:34px;height:34px;border-radius:50%;border:1px solid #ffffff40;background:#0008;color:#fff;font-size:17px;line-height:32px;text-align:center;padding:0;pointer-events:auto;-webkit-tap-highlight-color:transparent}
#board .inner .hubb:active{transform:scale(.9)}`;document.head.appendChild(hubCss);
function mountHub(){
  if(typeof game==='undefined'||!game||!game.players)return;
  game.players.forEach((p,i)=>document.querySelectorAll(`#board .cell[data-p="${i}"] .inner`).forEach(inner=>{
    inner.querySelectorAll('.hubb').forEach(x=>x.remove());
    const b=document.createElement('button');b.className='hubb';b.textContent='🎁';b.setAttribute('aria-label','Season pass et boutique');
    ['pointerdown','touchstart','mousedown'].forEach(ev=>b.addEventListener(ev,e=>e.stopPropagation()));
    b.addEventListener('click',e=>{e.stopPropagation();vibrate(6);window.cdpPlayerHub(p.name)});inner.appendChild(b)}));
}
const _rbH=window.renderBoard;
if(_rbH)window.renderBoard=function(){const r=_rbH.apply(this,arguments);try{mountHub()}catch(e){}return r};
/* ---------- Boutique ---------- */
function shopModal(){
  const L=players();if(!SEL||!L.some(n=>key(n)===key(SEL)))SEL=L[0]||null;
  if(!SEL){openModal(`<h3>🛒 Boutique</h3><p class="m">Ajoute d'abord un joueur (dans une partie ou dans 🏆 Trophées).</p><button class="btn ghost" id="shX">Fermer</button>`);$('#shX').onclick=closeModal;return}
  const W=wallet(SEL),B=bought(SEL),grp=[['bd','🎁 Packs'],['cp','🐾 Compagnons'],['cd','🖼️ Cadres'],['tb','🎶 Table de sons'],['av','🧑 Avatars'],['fd','🖼️ Fonds du compteur'],['sn','🎵 Sons']];
  openModal(`<h3>🛒 Boutique · ${SEASON.ic} ${SEASON.n}</h3><p class="m">Dépense tes Flowzz 🪙, gagnés dans le Season pass. Chaque joueur a son porte-monnaie.</p>
    <div class="sp-pl">${L.map(n=>`<button data-pl="${esc(n)}" class="${key(n)===key(SEL)?'on':''}">${esc(n)}</button>`).join('')}</div>
    <div class="fzbal">🪙 <b>${W}</b> Flowzz <small>pour ${esc(SEL)}</small><button class="spplay" id="shPass">${SEASON.ic} Season pass</button></div>
    ${SHOP.length?'':'<div class="note" style="text-align:center;padding:24px 8px;font-size:15px">🛒 La boutique est vide pour l\'instant.<br><small>De nouveaux objets arriveront bientôt. Garde tes Flowzz !</small></div>'}
    ${grp.filter(([k])=>SHOP.some(x=>x.kind===k)).map(([k,t])=>`<h2 style="margin:12px 0 6px">${t}</h2><div class="shgrid">${SHOP.filter(x=>x.kind===k).map(x=>{const own=B.includes(x.key);
      return `<div class="shit k-${x.kind} ${own?'own':''}"><div class="im" style="${x.img?`background-image:url(${x.img})`:x.grad?`background:${x.grad}`:''};position:relative">${x.bundle?`<span style="position:absolute;inset:0;border-radius:9px;background:${x.bg||(x.bundle==='alien'?window.CDP_ALIEN_BG:x.bundle==='galaxy'?window.CDP_GALAXY_BG:window.CDP_CHALK_BG)}"></span>`+window.cdpCssCadreHtml((window.CDP_CSS_CADRES||[]).find(c=>c.id==='cf_'+x.bundle),1)+((x.av||x.bundle==='alien')?`<span style="position:relative;width:52px;height:52px;display:block;border-radius:50%;overflow:hidden;box-shadow:0 2px 8px #000a">${x.av||window.CDP_ALIEN_AV}</span>`:`<span style="position:relative;font-size:26px">${x.pic||'🎁'}</span>`):x.css?window.cdpCssCadreHtml(x.css,1)+`<span style="font-size:26px">${x.css.ic}</span>`:x.ic||''}</div><b>${esc(x.n)}</b><small>${x.what}</small>${x.kind==='sn'?`<button class="spplay" data-play="${x.id}" style="margin:0 0 6px">▶ Écouter</button>`:x.kind==='tb'?`<button class="spplay" data-prev="${x.src}" style="margin:0 0 6px">▶ Extrait</button>`:''}
        <button class="shbuy ${own?'own':W<x.price?'off':''}" data-buy="${x.key}">${own?'✓ Possédé':`🪙 ${x.price}`}</button></div>`}).join('')}</div>`).join('')}
    <p class="m" style="margin-top:10px">Pour équiper un achat : touche l'avatar de ${esc(SEL)} dans la configuration d'une partie, puis l'onglet qui va bien. Les sons de la table, eux, sont pour tout le monde dès qu'un joueur les achète.</p>
    <button class="btn ghost" id="shX">Fermer</button>`);
  document.querySelectorAll('#modal [data-pl]').forEach(b=>b.onclick=()=>{SEL=b.dataset.pl;shopModal()});
  document.querySelectorAll('#modal [data-play]').forEach(b=>b.onclick=e=>{e.stopPropagation();const f=SNDF[b.dataset.play];if(f)f()});
  document.querySelectorAll('#modal [data-prev]').forEach(b=>b.onclick=e=>{e.stopPropagation();try{if(window._shPrev){window._shPrev.pause()}const a=new Audio(b.dataset.prev);window._shPrev=a;a.play();setTimeout(()=>{if(window._shPrev===a)a.pause()},10000)}catch(er){}});
  document.querySelectorAll('#modal [data-buy]').forEach(b=>b.onclick=()=>{const x=SHOP.find(y=>y.key===b.dataset.buy);if(!x||bought(SEL).includes(x.key))return;
    const w=wallet(SEL);if(w<x.price){toast(`🪙 Il manque ${x.price-w} Flowzz à ${esc(SEL)}.<br><small>Gagne des paliers du Season pass pour en avoir plus.</small>`,2600);return}
    openModal(`<h3>🛒 Acheter « ${esc(x.n)} » ?</h3><p class="m">${x.what} pour ${esc(SEL)} : <b>${x.price} Flowzz</b> 🪙. Il lui en restera ${w-x.price}.</p>
      <button class="btn" id="shOk">Acheter</button><button class="btn ghost" id="shNo">Annuler</button>`);
    $('#shOk').onclick=()=>{const m=load(SH_KEY,{}),k=key(SEL);m[k]=m[k]||[];if(!m[k].includes(x.key))m[k].push(x.key);store(SH_KEY,m);vibrate(30);toast(`🛒 ${esc(x.n)} acheté pour ${esc(SEL)} !`,2000);shopModal()};
    $('#shNo').onclick=shopModal});
  $('#shPass').onclick=()=>passModal();
  $('#shX').onclick=()=>{if(window._shPrev)try{window._shPrev.pause()}catch(e){}closeModal()};
}
window.cdpShop=shopModal;
const tb=document.getElementById('trpBtn');
if(tb){tb.insertAdjacentHTML('afterend',`<button class="histbtn" id="spBtn">${SEASON.ic} Season pass<small>${SEASON.n}</small></button><button class="histbtn" id="shBtn">🛒 Boutique<small>Flowzz 🪙</small></button>`);document.getElementById('spBtn').onclick=passModal;document.getElementById('shBtn').onclick=shopModal}

/* ---------- Onglet « Cadre » ---------- */
window.cdpCadreModal=function(name,back){
  const cur=cadreOf(name);
  openModal(`<h3>Cadre${name?' de '+esc(name):''}</h3>${window.cdpTabs?window.cdpTabs('Cadre'):''}
    <p class="m">Un cadre autour du compteur de points de vie. Les cadres 🔒 se débloquent avec le ${SEASON.ic} Season pass, les 🏆 trophées ou la 🛒 boutique.</p>
    <button class="cdpick ${cur?'':'on'}" data-cd="">Aucun cadre</button>
    ${CADRES.map(c=>{const L=window.cdpLock('cd',c.id,name)||{ok:false,d:''};return `<button class="cdpick ${cur===c.id?'on':''} ${L.ok?'':'lock'}" data-cd="${c.id}">${L.ok?'':'🔒 '}${esc(c.n)}<small style="display:block;color:var(--muted)">${esc(L.d)}</small>${c.css?`<div class="cfprev">${window.cdpCssCadreHtml(c,1)}</div>`:`<img src="${c.img}" alt="" loading="lazy">`}</button>`}).join('')}
    <button class="btn ghost" id="cdNo">Fermer</button>`);
  if(window.cdpBindTabs&&name)window.cdpBindTabs(name,back);
  document.querySelectorAll('#modal [data-cd]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.cd;
    if(!name){toast('Entre d\'abord le nom du joueur.',2200);return}
    const L=id&&window.cdpLock('cd',id,name);
    if(L&&!L.ok){toast(`🔒 ${esc(L.n)} : ${esc(L.d)}`,3000);return}
    setCadre(name,id);vibrate(6);window.cdpCadreModal(name,back);
  });
  $('#cdNo').onclick=closeModal;
};
function applyCadres(){
  if(typeof game==='undefined'||!game||!game.players)return;
  game.players.forEach((p,i)=>{const id=cadreOf(p.name),C=id&&CADRES.find(c=>c.id===id);
    document.querySelectorAll(`#board .cell[data-p="${i}"] .inner`).forEach(el=>{
      el.classList.toggle('spcadre',!!(C&&C.bar));el.classList.toggle('mccadre',!!(C&&C.sl));
      el.querySelectorAll('.spframe,.spsnow,.mcframe,.cfr').forEach(x=>x.remove());
      if(!C)return;
      if(C.css){el.insertAdjacentHTML('beforeend',window.cdpCssCadreHtml(C));return}
      if(C.bar){el.insertAdjacentHTML('beforeend','<div class="spsnow"></div><div class="spframe"></div>');
        const w=Math.round(Math.min(el.offsetWidth*.94,el.offsetHeight*1.25)),f=el.querySelector('.spframe');f.style.width=w+'px';f.style.height=Math.round(w*206/809)+'px';return}
      el.insertAdjacentHTML('beforeend','<div class="mcframe"></div>');
      const f=el.querySelector('.mcframe'),W=el.offsetWidth,H=el.offsetHeight,k=Math.min(W/1672,H/941)*.85,[a,b,c,d]=C.sl;
      f.style.borderImageSource=`url(${C.img})`;f.style.borderImageSlice=`${a}% ${b}% ${c}% ${d}%`;
      f.style.borderWidth=[a*9.41,b*16.72,c*9.41,d*16.72].map(x=>Math.round(x*k)+'px').join(' ');
    });
  });
}
const _rb=window.renderBoard;
if(_rb)window.renderBoard=function(){const r=_rb.apply(this,arguments);try{applyCadres()}catch(e){}return r};

/* ---------- Annonce des paliers gagnés ---------- */
const _rec=window.recordWin;
if(_rec)window.recordWin=function(){
  const names=(typeof game!=='undefined'&&game&&game.players)?game.players.map(p=>p.name):[],before={};
  names.forEach(n=>before[key(n)]=tiers(n));
  const r=_rec.apply(this,arguments);
  try{names.forEach((n,j)=>{const now=tiers(n);for(let i=before[key(n)];i<now;i++){const RR=REWARDS.filter(r=>r.p===i),R={what:RR.map(r=>r.kind==='fz'?'Flowzz':r.what).join(', '),n:PTITLE[i]};
    setTimeout(()=>{vibrate(60);toast(`${SEASON.ic} Season pass · ${esc(n)} : palier ${i+1} !<br><small>${R.what} « ${esc(R.n)} » débloqué</small>`,3600)},1800+(j*3+i)*1200)}})}catch(e){}
  return r;
};
})();
