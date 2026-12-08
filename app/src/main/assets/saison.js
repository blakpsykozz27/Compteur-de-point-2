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
const REWARDS=[
  {p:0,kind:'av',id:AV_ID,n:'Creeper givré',what:'Avatar',img:'saison_av.jpg'},
  {p:1,kind:'fd',id:FD_ID,n:'Village enneigé',what:'Fond',img:'saison_fond.jpg'},
  {p:2,kind:'cd',id:CD_ID,n:'Cadre givré',what:'Cadre',img:'saison_cadre.png'},
  {p:3,kind:'sn',id:'sl:creeper',n:'Sss… BOUM !',what:'Son de défaite',ic:'💥'}
];
MC.forEach(([id,n],k)=>{const f=FIMG[id];REWARDS.push(
  {p:4+k,kind:'av',id,n,what:'Avatar',img:'mc_av_'+f+'.jpg'},
  {p:4+k,kind:'fd',id,n,what:'Fond',img:'mc_fond_'+f+'.jpg'},
  {p:4+k,kind:'cd',id,n,what:'Cadre',img:'mc_cadre_'+f+'.jpg'})});
REWARDS.push({p:5,kind:'sn',id:'sw:vache',n:'Meuuuh !',what:'Son de victoire',ic:'🐮'},
  {p:6,kind:'sn',id:'sw:cochon',n:'Groin groin',what:'Son de victoire',ic:'🐷'},
  {p:7,kind:'sn',id:'sw:blaze',n:'Souffle du Blaze',what:'Son de victoire',ic:'🔥'},
  {p:8,kind:'sn',id:'sl:ender',n:'Vwoop',what:'Son de défaite',ic:'🟣'},
  {p:9,kind:'sn',id:'sl:zombie',n:'Grognement zombie',what:'Son de défaite',ic:'🧟'});
const PTITLE=['Creeper givré','Village enneigé','Cadre givré','Sss… BOUM !','Creeper cool','Renne meuh','Cochon lutin','Blaze givré','Enderman Noël','Zombie des neiges'];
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
   {ic:'⛏️',n:'Légende des neiges',d:'Gagner 5 parties',f:s=>[s.wins,5]}],
  [{ic:'🎲',n:'Toujours frais',d:'Jouer 12 parties',f:s=>[s.played,12]},
   {ic:'😎',n:'Trop cool',d:'Gagner 6 parties',f:s=>[s.wins,6]},
   {ic:'📅',n:'Fidèle au poste',d:'Jouer sur 4 jours différents',f:s=>[s.days.size,4]}],
  [{ic:'🎲',n:'Traîneau',d:'Jouer 14 parties',f:s=>[s.played,14]},
   {ic:'🔔',n:'Clochette',d:'Gagner 7 parties',f:s=>[s.wins,7]},
   {ic:'👥',n:'Grande tablée',d:'Jouer 1 partie à 3 joueurs ou plus',f:s=>[s.multi,1]}],
  [{ic:'🎲',n:'Atelier des lutins',d:'Jouer 16 parties',f:s=>[s.played,16]},
   {ic:'🎁',n:'Emballage cadeau',d:'Gagner 8 parties',f:s=>[s.wins,8]},
   {ic:'📅',n:'Calendrier de l\'Avent',d:'Jouer sur 5 jours différents',f:s=>[s.days.size,5]}],
  [{ic:'🎲',n:'Feu de glace',d:'Jouer 18 parties',f:s=>[s.played,18]},
   {ic:'🔥',n:'Flamme éternelle',d:'Gagner 9 parties',f:s=>[s.wins,9]},
   {ic:'🧭',n:'Grand voyageur',d:'Jouer à 3 jeux différents',f:s=>[s.tcgs.size,3]}],
  [{ic:'🎲',n:'Bout du monde',d:'Jouer 20 parties',f:s=>[s.played,20]},
   {ic:'🟣',n:'Téléportation',d:'Gagner 10 parties',f:s=>[s.wins,10]},
   {ic:'📅',n:'Habitué de l\'End',d:'Jouer sur 6 jours différents',f:s=>[s.days.size,6]}],
  [{ic:'🎲',n:'Nuit sans fin',d:'Jouer 24 parties',f:s=>[s.played,24]},
   {ic:'🧟',n:'Increvable',d:'Gagner 12 parties',f:s=>[s.wins,12]},
   {ic:'📅',n:'Toute la saison',d:'Jouer sur 7 jours différents',f:s=>[s.days.size,7]}]
];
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
window.cdpLock=function(kind,id,name){
  const r=REWARDS.find(r=>r.kind===kind&&r.id===id);if(!r)return null;
  return {ok:!!name&&tiers(name)>r.p,n:r.n,d:`Season pass ${SEASON.ic} ${SEASON.n}, palier ${r.p+1}`+(name?'':' (entre d\'abord le nom du joueur)')};
};
/* ---------- Récompenses ---------- */
const AV=window.AVATARS||(window.AVATARS=[]);
if(!AV.some(a=>a.id===AV_ID))AV.push({id:AV_ID,name:'Creeper givré',svg:'<img class="spimg" src="saison_av.jpg" alt="">'});
const FD=window.CDP_FONDS;
if(FD&&!FD.some(f=>f.id===FD_ID))FD.push({id:FD_ID,n:'Village enneigé',bg:'url(saison_fond.jpg) center/cover no-repeat #0a1430'});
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
.sp-rw.cd .im{background-size:contain;background-color:#0e1a10}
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
function moo(){const c=ctx();if(!c)return;const t=c.currentTime;
  voice(c,t,1.15,'sawtooth',250,205,.7,650,1.2,5,5);voice(c,t,1.15,'sawtooth',500,410,.25,1300,2,5,8);
  voice(c,t+1.3,.9,'sawtooth',230,190,.6,600,1.2,5,5);voice(c,t+1.3,.9,'sawtooth',460,380,.2,1200,2,5,8)}
function oink(){const c=ctx();if(!c)return;const t=c.currentTime;
  [0,.22,.5].forEach((d,i)=>{voice(c,t+d,.17,'square',300+i*20,380+i*30,.45,900,1.5,28,25);hiss(c,t+d,.15,'bandpass',700,2,.35)});
  voice(c,t+.85,.35,'square',420,300,.4,1000,1.5,30,30)}
function blazeS(){const c=ctx();if(!c)return;const t=c.currentTime;
  for(let k=0;k<3;k++){const at=t+k*.5,n=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();n.buffer=nbuf(c,.5);fl.type='bandpass';fl.frequency.setValueAtTime(700,at);fl.frequency.linearRampToValueAtTime(1500,at+.25);fl.frequency.linearRampToValueAtTime(800,at+.5);fl.Q.value=1.4;
    g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.7,at+.2);g.gain.exponentialRampToValueAtTime(.0001,at+.48);n.connect(fl).connect(g).connect(c.destination);n.start(at)}
  for(let k=0;k<14;k++)hiss(c,t+Math.random()*1.5,.03,'highpass',2500,1,.5);
  voice(c,t,1.5,'sawtooth',180,240,.15,600,1,9,20);
  [880,1109,1319].forEach((f,i)=>voice(c,t+1.5+i*.08,.5,'triangle',f,f,.18,f,1,6,6))}
function enderS(){const c=ctx();if(!c)return;const t=c.currentTime;
  voice(c,t,.45,'sine',1400,200,.6,700,.5,32,120);voice(c,t+.5,.45,'sine',220,1300,.5,700,.5,32,120);
  voice(c,t+1.05,.7,'sawtooth',520,380,.35,900,1,14,40);hiss(c,t+1.05,.7,'highpass',3000,1,.18);
  voice(c,t+1.8,.6,'sine',900,160,.5,500,.5,30,90)}
function zombieS(){const c=ctx();if(!c)return;const t=c.currentTime;
  voice(c,t,1.1,'sawtooth',170,140,.7,520,1.3,4,8);voice(c,t,1.1,'sawtooth',340,280,.2,1000,2,4,12);
  voice(c,t+1.25,1.2,'sawtooth',150,115,.7,480,1.3,3,10);hiss(c,t+1.25,1.1,'bandpass',500,2,.12)}
const SNDF={'sl:creeper':creeper,'sw:vache':moo,'sw:cochon':oink,'sw:blaze':blazeS,'sl:ender':enderS,'sl:zombie':zombieS};
const SND=window.CDP_SND;
if(SND){[['sl','creeper','Creeper 💥'],['sw','vache','Meuh 🐮'],['sw','cochon','Groin 🐷'],['sw','blaze','Blaze 🔥'],['sl','ender','Enderman 🟣'],['sl','zombie','Zombie 🧟']].forEach(([k,id,n])=>{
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
  openModal(`<div class="sp-hero"><div><b>${SEASON.ic} Season pass · ${SEASON.n}</b><small>Relève les défis pour débloquer des avatars, des fonds, des cadres et des sons.</small></div></div>
    <div class="sp-pl">${L.map(n=>`<button data-pl="${esc(n)}" class="${key(n)===key(SEL)?'on':''}">${esc(n)}</button>`).join('')}</div>
    <div class="sp-bar"><i style="width:${Math.round(nd/all.length*100)}%"></i></div>
    <p class="m" style="margin:-6px 0 4px">${nd}/${all.length} défis réussis${test?' (mode test)':''} · les paliers se débloquent dans l'ordre. Seules les parties jouées depuis le début de la saison comptent.</p>
    ${PALIERS.map((P,i)=>`<div class="sp-pa ${t>=i?'':'off'}">Palier ${i+1} · ${esc(PTITLE[i])} ${t>i?'✓':t<i?'🔒':''}</div><div class="sp-rws">${REWARDS.filter(r=>r.p===i).map(r=>`<div class="sp-rw ${r.kind} ${t>i?'ok':''}"><div class="im" style="${r.img?`background-image:url(${r.img})`:''}">${r.ic?r.ic:''}</div>${t>i?'':'<span class="lk">🔒</span>'}<b>${esc(r.n)}</b><small>${r.what}</small>${r.kind==='sn'?`<button class="spplay" data-play="${r.id}">▶ Écouter</button>`:''}</div>`).join('')}</div>`+P.map(c=>{const [v,g]=c.f(s),ok=test||v>=g;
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
  const reset=(ks,label)=>{openModal(`<h3>♻️ Réinitialiser le Season pass ${label} ?</h3><p class="m">Les défis repartent de zéro : seules les parties jouées à partir de maintenant compteront. Toutes les récompenses de la saison seront de nouveau verrouillées. L'historique des parties est conservé.</p>
      <button class="btn danger" id="spOk">Réinitialiser</button><button class="btn ghost" id="spNo">Annuler</button>`);
    $('#spOk').onclick=()=>{const now=Date.now();if(ks){const m=load(RS_KEY,{}),T=load(TEST_KEY,{});ks.forEach(k=>{m[k]=now;delete T[k]});store(RS_KEY,m);store(TEST_KEY,T)}else{store(START_KEY,now);store(RS_KEY,{});store(TEST_KEY,{})}
      toast('♻️ Season pass réinitialisé',1800);passModal()};
    $('#spNo').onclick=passModal};
  $('#spRs').onclick=()=>reset([key(SEL)],'de '+esc(SEL));
  $('#spRsAll').onclick=()=>reset(null,'de tous les joueurs');
}
window.cdpSeasonPass=passModal;
const tb=document.getElementById('trpBtn');
if(tb){tb.insertAdjacentHTML('afterend',`<button class="histbtn" id="spBtn">${SEASON.ic} Season pass<small>${SEASON.n}</small></button>`);document.getElementById('spBtn').onclick=passModal}

/* ---------- Onglet « Cadre » ---------- */
window.cdpCadreModal=function(name,back){
  const cur=cadreOf(name);
  openModal(`<h3>Cadre${name?' de '+esc(name):''}</h3>${window.cdpTabs?window.cdpTabs('Cadre'):''}
    <p class="m">Un cadre autour du compteur de points de vie. Les cadres 🔒 se débloquent avec le ${SEASON.ic} Season pass.</p>
    <button class="cdpick ${cur?'':'on'}" data-cd="">Aucun cadre</button>
    ${CADRES.map(c=>{const L=window.cdpLock('cd',c.id,name)||{ok:false,d:''};return `<button class="cdpick ${cur===c.id?'on':''} ${L.ok?'':'lock'}" data-cd="${c.id}">${L.ok?'':'🔒 '}${esc(c.n)}<small style="display:block;color:var(--muted)">${esc(L.d)}</small><img src="${c.img}" alt="" loading="lazy"></button>`}).join('')}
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
      el.querySelectorAll('.spframe,.spsnow,.mcframe').forEach(x=>x.remove());
      if(!C)return;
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
  try{names.forEach((n,j)=>{const now=tiers(n);for(let i=before[key(n)];i<now;i++){const RR=REWARDS.filter(r=>r.p===i),R={what:RR.map(r=>r.what).join(', '),n:PTITLE[i]};
    setTimeout(()=>{vibrate(60);toast(`${SEASON.ic} Season pass · ${esc(n)} : palier ${i+1} !<br><small>${R.what} « ${esc(R.n)} » débloqué</small>`,3600)},1800+(j*3+i)*1200)}})}catch(e){}
  return r;
};
})();
