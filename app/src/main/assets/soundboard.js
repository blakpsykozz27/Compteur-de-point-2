/* =====================================================================
   Table de sons : un bouton 🎵 dans le menu de chaque partie.
   Musiques / fichiers ajoutés (MP3 dans les assets) + sons de l'appli.
   ===================================================================== */
(function(){
"use strict";
/* Fichiers audio ajoutés à l'appli (assets/sons/…) */
const FILES=[
  {id:'pont',n:'Le pont d\'airain',ic:'🌉',src:'sons/le_pont_d_airain.mp3',img:'sons/le_pont_d_airain.jpg'},
  {id:'froide',n:'La froide perfection',ic:'🧊',src:'sons/la_froide_perfection.mp3',img:'sons/la_froide_perfection.jpg'},
  {id:'ancetre',n:'Sous l\'œil de l\'ancêtre',ic:'🦁',src:'sons/sous_l_oeil_de_l_ancetre.mp3',img:'sons/sous_l_oeil_de_l_ancetre.jpg'},
  {id:'rouge',n:'Le rouge sur le plateau',ic:'♥️',src:'sons/le_rouge_sur_le_plateau.mp3',img:'sons/le_rouge_sur_le_plateau.jpg'},
  {id:'epique',shop:1,n:'Épopée',ic:'⚔️',src:'sons/epique.mp3',grad:'linear-gradient(160deg,#5a1a1a,#1a0a2a 60%,#000)'},
  {id:'noel',shop:1,n:'Clochettes de Noël',ic:'🎄',src:'sons/noel.mp3',grad:'linear-gradient(160deg,#1a5a2a,#7a1a1a)'},
  {id:'bataille',shop:1,n:'Bataille galactique',ic:'🚀',src:'sons/bataille.mp3',grad:'linear-gradient(160deg,#0a1a5a,#5a1a6a 60%,#000)'},
  {id:'suspens',shop:1,n:'Suspens',ic:'🕯️',src:'sons/suspens.mp3',grad:'linear-gradient(160deg,#1a1a1a,#3a2a1a 60%,#000)'},
  {id:'guerre',shop:1,n:'Guerre oppressante',ic:'🪖',src:'sons/guerre.mp3',grad:'linear-gradient(160deg,#3a0a0a,#1a1a1a 60%,#000)'},
  {id:'mignon',shop:1,n:'Boîte à musique',ic:'🧚',src:'sons/mignon.mp3',grad:'linear-gradient(160deg,#ffb3d9,#8a6aff)'}
];
let cur=null,curId=null;
function stopFile(){if(cur){try{cur.pause();cur.currentTime=0}catch(e){}}cur=null;curId=null}
const owned=f=>!f.shop||(window.cdpTbOwned&&window.cdpTbOwned(f.id));
function playFile(f,btn){
  if(!owned(f)){toast(`🔒 ${esc(f.n)} : à acheter dans la boutique 🛒 (100 Flowzz 🪙)`,2600);return}
  if(curId===f.id){stopFile();refresh();return}
  stopFile();cur=new Audio(f.src);curId=f.id;cur.loop=!!f.loop;cur.volume=1;
  cur.onended=()=>{stopFile();refresh()};cur.play().catch(()=>{toast('Impossible de lire ce son.',1800);stopFile();refresh()});refresh();
}
function refresh(){document.querySelectorAll('#modal [data-sbf]').forEach(b=>{const f=FILES.find(x=>x.id===b.dataset.sbf)||{},on=b.dataset.sbf===curId;b.classList.toggle('on',on);const ic=b.querySelector('i');if(ic)ic.textContent=on?'⏹':owned(f)?(f.ic||'🎵'):'🔒'})}
const css=document.createElement('style');css.textContent=`
.sbgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:6px}
.sbb{padding:12px 6px;border-radius:12px;background:#ffffff10;border:2px solid transparent;color:inherit;font:inherit;font-size:13px;font-weight:700;line-height:1.2;text-align:center}
.sbb i{display:block;font-style:normal;font-size:24px;margin-bottom:4px}
.sbb .cv{display:block;width:100%;aspect-ratio:1;border-radius:9px;background:center/cover;margin-bottom:6px;position:relative}
.sbb .cv em{position:absolute;inset:0;display:grid;place-items:center;font-style:normal;font-size:44px}
.sbb .cv+i{position:relative;margin:-44px 6px 10px auto;width:34px;height:34px;line-height:34px;border-radius:50%;background:#000a;font-size:18px}
.sbgrid{grid-template-columns:repeat(2,1fr)!important}
.sbb.lock{opacity:.5}.sbb.lock .cv::after{content:'🔒';position:absolute;top:6px;left:8px;font-size:18px}
.sbb.on{border-color:var(--gold);background:#272114}
.sbb:active{transform:scale(.95)}
`;document.head.appendChild(css);
function boardModal(){
  openModal(`<h3>🎵 Table de sons</h3><p class="m">Touche un son pour le lancer, retouche-le pour l'arrêter. Ils marchent même si les sons automatiques sont coupés.</p>
    
    ${FILES.length?`<div class="sbgrid">${FILES.map(f=>`<button class="sbb ${owned(f)?'':'lock'}" data-sbf="${f.id}">${f.img||f.grad?`<span class="cv" style="background:${f.img?`url(${f.img}) center/cover`:f.grad}">${f.img?'':`<em>${f.ic}</em>`}</span>`:''}<i>${f.ic||'🎵'}</i>${esc(f.n)}</button>`).join('')}</div>`:'<p class="note" style="margin:0 0 8px">Aucun son pour l\'instant.</p>'}
    <button class="btn ghost" id="sbStop">⏹ Arrêter le son</button>
    <button class="btn ghost" id="sbX">Fermer</button>`);
  refresh();
  document.querySelectorAll('#modal [data-sbf]').forEach(b=>b.onclick=()=>{const f=FILES.find(x=>x.id===b.dataset.sbf);if(f)playFile(f,b)});
  $('#sbStop').onclick=()=>{stopFile();refresh()};
  $('#sbX').onclick=closeModal;
}
window.cdpSoundBoard=boardModal;
const _rm=window.renderMenu;
window.renderMenu=function(){
  _rm.apply(this,arguments);
  const g=$('#menuGrid');if(!g||typeof game==='undefined'||!game)return;
  const b=document.createElement('button');b.className='act';b.dataset.a='sboard';b.innerHTML='<i>🎵</i>Table de sons';
  const ref=g.querySelector('[data-a="sound"]')||g.querySelector('[data-a="reset"]');
  if(ref&&ref.dataset.a==='sound')ref.after(b);else if(ref)g.insertBefore(b,ref);else g.appendChild(b);
  b.onclick=()=>{sheetOv.classList.remove('show');setTimeout(boardModal,120)};
};
})();
