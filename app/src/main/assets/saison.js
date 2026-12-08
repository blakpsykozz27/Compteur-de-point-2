/* =====================================================================
   Season pass « Saison d'hiver » : 3 paliers de défis par joueur.
   Palier 1 → avatar, palier 2 → fond du compteur, palier 3 → cadre.
   ===================================================================== */
(function(){
"use strict";
const key=n=>String(n||'').trim().toLowerCase();
const AV_ID='saison_creeper',FD_ID='saison_village',CD_ID='saison_creeper';
const SEASON={n:'Saison d\'hiver',ic:'❄️'};
const REWARDS=[
  {kind:'av',id:AV_ID,n:'Creeper givré',what:'Avatar',img:'saison_av.jpg'},
  {kind:'fd',id:FD_ID,n:'Village enneigé',what:'Fond du compteur',img:'saison_fond.jpg'},
  {kind:'cd',id:CD_ID,n:'Cadre givré',what:'Cadre du compteur',img:'saison_cadre.png'},
  {kind:'sn',id:'sl:creeper',n:'Sss… BOUM !',what:'Son de défaite',ic:'💥'}
];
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
/* Début de saison : fixé au premier lancement, puis remis à zéro par joueur */
const START_KEY='cdp_saison_start',RS_KEY='cdp_saison_reset',TEST_KEY='cdp_saison_test',CD_KEY='cdp_cadre';
if(!load(START_KEY,0))store(START_KEY,Date.now());
const startOf=k=>Math.max(load(START_KEY,0),load(RS_KEY,{})[k]||0);
const TCG_OF=[['Cyberpunk','cyberpunk'],['Flesh and Blood','fab'],['Lorcana','lorcana'],['Riftbound','riftbound'],['Naruto','naruto'],['Yu-Gi-Oh','ygo'],['Star Wars','sw'],['Magic','magic']];
const tcgOf=e=>e.tcg||(TCG_OF.find(([p])=>(e.label||'').startsWith(p))||[])[1]||'magic';
function statsFor(name){
  const k=key(name),from=startOf(k),s={played:0,wins:0,best:0,streak:0,dzw:0,tcgs:new Set(),days:new Set()};
  if(!k)return s;
  load('cdp_history',[]).slice().reverse().forEach(e=>{
    if(!(e.date>=from))return;
    if(!(e.players||[]).some(p=>key(p.name)===k))return;
    const win=String(e.winner||'').split(' & ').map(key).includes(k);
    s.played++;s.tcgs.add(tcgOf(e));s.days.add(new Date(e.date).toDateString());
    if(win){s.wins++;s.streak++;s.best=Math.max(s.best,s.streak);if((e.dz||[]).map(key).includes(k))s.dzw++}
    else s.streak=0;
  });
  return s;
}
/* Nombre de paliers obtenus (dans l'ordre) */
function tiers(name){
  const k=key(name);if(!k)return 0;
  if((load(TEST_KEY,{})[k]||0)>startOf(k))return REWARDS.length;
  const s=statsFor(name);let n=0;
  for(const P of PALIERS){if(P.every(c=>{const [v,g]=c.f(s);return v>=g}))n++;else break}
  return n;
}
/* Verrous lus par le menu des trophées (avatar / fond) */
window.cdpLock=function(kind,id,name){
  const i=REWARDS.findIndex(r=>r.kind===kind&&r.id===id);if(i<0)return null;
  return {ok:!!name&&tiers(name)>i,n:REWARDS[i].n,d:`Season pass ${SEASON.ic} ${SEASON.n}, palier ${i+1}`+(name?'':' (entre d\'abord le nom du joueur)')};
};
/* ---------- Récompenses ---------- */
const AV=window.AVATARS||(window.AVATARS=[]);
if(!AV.some(a=>a.id===AV_ID))AV.push({id:AV_ID,name:'Creeper givré',svg:'<img class="spimg" src="saison_av.jpg" alt="">'});
const FD=window.CDP_FONDS;
if(FD&&!FD.some(f=>f.id===FD_ID))FD.push({id:FD_ID,n:'Village enneigé',bg:'url(saison_fond.jpg) center/cover no-repeat #0a1430'});
const cadreOf=name=>{const k=key(name);return k&&load(CD_KEY,{})[k]===CD_ID&&tiers(name)>=3?CD_ID:null};
function setCadre(name,id){const m=load(CD_KEY,{});if(id)m[key(name)]=id;else delete m[key(name)];store(CD_KEY,m)}

const css=document.createElement('style');css.textContent=`
.av img.spimg,.avbtn img.spimg,.avpick img.spimg{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}
#board .inner.spcadre{box-shadow:inset 0 0 0 3px #5ef03a,inset 0 0 18px #3ad02a99,0 0 12px #3ad02a66}
#board .inner .spframe{position:absolute;left:50%;bottom:2%;transform:translateX(-50%);background:url(saison_cadre.png) center/100% 100% no-repeat;pointer-events:none;z-index:1;filter:drop-shadow(0 2px 6px #000a)}
#board .inner .spsnow{position:absolute;left:0;right:0;top:0;height:14px;pointer-events:none;z-index:1;background:radial-gradient(circle at 10px 0,#fff 0 9px,transparent 10px) 0 0/22px 14px repeat-x;opacity:.92;border-radius:inherit}
#board .inner.spcadre .info{z-index:2}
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
const SND=window.CDP_SND;
if(SND&&SND.sl&&!SND.sl.some(x=>x.id==='creeper'))SND.sl.push({id:'creeper',n:'Creeper 💥',f:creeper});

/* ---------- Écran du Season pass ---------- */
let SEL=null;
function players(){const P=window.cdpKnownPlayers?window.cdpKnownPlayers():{};return Object.values(P).map(s=>s.name).filter(Boolean).sort((a,b)=>a.localeCompare(b))}
function passModal(){
  const L=players();if(!SEL||!L.some(n=>key(n)===key(SEL)))SEL=L[0]||null;
  if(!SEL){openModal(`<h3>${SEASON.ic} Season pass</h3><p class="m">Ajoute d'abord un joueur (dans une partie ou dans 🏆 Trophées).</p><button class="btn ghost" id="spX">Fermer</button>`);$('#spX').onclick=closeModal;return}
  const s=statsFor(SEL),t=tiers(SEL),test=(load(TEST_KEY,{})[key(SEL)]||0)>startOf(key(SEL));
  const all=PALIERS.flat(),nd=test?all.length:all.filter(c=>{const [v,g]=c.f(s);return v>=g}).length;
  openModal(`<div class="sp-hero"><div><b>${SEASON.ic} Season pass · ${SEASON.n}</b><small>Relève les défis pour débloquer l'avatar, le fond et le cadre du compteur.</small></div></div>
    <div class="sp-pl">${L.map(n=>`<button data-pl="${esc(n)}" class="${key(n)===key(SEL)?'on':''}">${esc(n)}</button>`).join('')}</div>
    <div class="sp-track">${REWARDS.map((r,i)=>`<div class="sp-rw ${r.kind} ${t>i?'ok':''}"><div class="im" style="${r.img?`background-image:url(${r.img})`:''}">${r.ic?r.ic:''}</div>${t>i?'':'<span class="lk">🔒</span>'}<b>${esc(r.n)}</b><small>Palier ${i+1} · ${r.what}</small>${r.kind==='sn'?'<button class="spplay" data-play>▶ Écouter</button>':''}</div>`).join('')}</div>
    <div class="sp-bar"><i style="width:${Math.round(nd/all.length*100)}%"></i></div>
    <p class="m" style="margin:-6px 0 4px">${nd}/${all.length} défis réussis${test?' (mode test)':''} · les paliers se débloquent dans l'ordre. Seules les parties jouées depuis le début de la saison comptent.</p>
    ${PALIERS.map((P,i)=>`<div class="sp-pa ${t>=i?'':'off'}">Palier ${i+1} · ${esc(REWARDS[i].n)} ${t>i?'✓':t<i?'🔒':''}</div>`+P.map(c=>{const [v,g]=c.f(s),ok=test||v>=g;
      return `<div class="sp-df ${ok?'ok':''}"><span class="ic">${c.ic}</span><span class="tx"><b>${esc(c.n)}${ok?' ✓':''}</b><small>${esc(c.d)}</small>${ok?'':`<span class="bar"><i style="width:${Math.min(100,v/g*100)}%"></i></span>`}</span><span class="n">${Math.min(ok?g:v,g)}/${g}</span></div>`}).join('')).join('')}
    ${t>=1?`<p class="m" style="margin-top:10px">Pour équiper une récompense : touche l'avatar de ${esc(SEL)} dans la configuration d'une partie, puis les onglets Avatar, Fond, Cadre ou Sons (« Quand tu perds la partie »).</p>`:''}
    <button class="btn ghost" id="spTest">🧪 Tout débloquer pour ${esc(SEL)} (test)</button>
    <button class="btn ghost" id="spRs">♻️ Réinitialiser le Season pass de ${esc(SEL)}</button>
    <button class="btn ghost" id="spRsAll">♻️ Réinitialiser le Season pass de tous les joueurs</button>
    <button class="btn ghost" id="spX">Fermer</button>`);
  document.querySelectorAll('#modal [data-pl]').forEach(b=>b.onclick=()=>{SEL=b.dataset.pl;passModal()});
  $('#spX').onclick=closeModal;
  document.querySelectorAll('#modal [data-play]').forEach(b=>b.onclick=e=>{e.stopPropagation();creeper()});
  $('#spTest').onclick=()=>{const m=load(TEST_KEY,{});m[key(SEL)]=Date.now();store(TEST_KEY,m);toast(`🧪 Récompenses débloquées pour ${esc(SEL)}`,1800);passModal()};
  const reset=(ks,label)=>{openModal(`<h3>♻️ Réinitialiser le Season pass ${label} ?</h3><p class="m">Les défis repartent de zéro : seules les parties jouées à partir de maintenant compteront. L'avatar, le fond et le cadre de la saison seront de nouveau verrouillés. L'historique des parties est conservé.</p>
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
  const cur=cadreOf(name),ok=tiers(name)>=3;
  openModal(`<h3>Cadre${name?' de '+esc(name):''}</h3>${window.cdpTabs?window.cdpTabs('Cadre'):''}
    <p class="m">Un cadre autour du compteur de points de vie. Les cadres 🔒 se débloquent avec le ${SEASON.ic} Season pass.</p>
    <button class="cdpick ${cur?'':'on'}" data-cd="">Aucun cadre</button>
    <button class="cdpick ${cur?'on':''} ${ok?'':'lock'}" data-cd="${CD_ID}">${ok?'':'🔒 '}Cadre givré<small style="display:block;color:var(--muted)">Season pass ${SEASON.n}, palier 3</small><img src="saison_cadre.png" alt=""></button>
    <button class="btn ghost" id="cdNo">Fermer</button>`);
  if(window.cdpBindTabs&&name)window.cdpBindTabs(name,back);
  document.querySelectorAll('#modal [data-cd]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.cd;
    if(!name){toast('Entre d\'abord le nom du joueur.',2200);return}
    if(id&&!ok){toast(`🔒 Cadre givré : Season pass ${SEASON.ic} ${SEASON.n}, palier 3`,3000);return}
    setCadre(name,id);vibrate(6);window.cdpCadreModal(name,back);
  });
  $('#cdNo').onclick=closeModal;
};
function applyCadres(){
  if(typeof game==='undefined'||!game||!game.players)return;
  game.players.forEach((p,i)=>{const on=!!cadreOf(p.name);
    document.querySelectorAll(`#board .cell[data-p="${i}"] .inner`).forEach(el=>{
      el.classList.toggle('spcadre',on);
      el.querySelectorAll('.spframe,.spsnow').forEach(x=>x.remove());
      if(on){el.insertAdjacentHTML('beforeend','<div class="spsnow"></div><div class="spframe"></div>');
        const w=Math.round(Math.min(el.offsetWidth*.94,el.offsetHeight*1.25)),f=el.querySelector('.spframe');f.style.width=w+'px';f.style.height=Math.round(w*206/809)+'px'}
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
  try{names.forEach((n,j)=>{const now=tiers(n);for(let i=before[key(n)];i<now;i++){const R=REWARDS[i];
    setTimeout(()=>{vibrate(60);toast(`${SEASON.ic} Season pass · ${esc(n)} : palier ${i+1} !<br><small>${R.what} « ${esc(R.n)} » débloqué</small>`,3600)},1800+(j*3+i)*1200)}})}catch(e){}
  return r;
};
})();
