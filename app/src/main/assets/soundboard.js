/* =====================================================================
   Table de sons : un bouton 🎵 dans le menu de chaque partie.
   Musiques / fichiers ajoutés (MP3 dans les assets) + sons de l'appli.
   ===================================================================== */
(function(){
"use strict";
/* Fichiers audio ajoutés à l'appli (assets/sons/…) */
const FILES=[{id:'pont',n:'Le pont d\'airain',ic:'🌉',src:'sons/le_pont_d_airain.mp3'}];
let cur=null,curId=null;
function stopFile(){if(cur){try{cur.pause();cur.currentTime=0}catch(e){}}cur=null;curId=null}
function playFile(f,btn){
  if(curId===f.id){stopFile();refresh();return}
  stopFile();cur=new Audio(f.src);curId=f.id;cur.loop=!!f.loop;cur.volume=1;
  cur.onended=()=>{stopFile();refresh()};cur.play().catch(()=>{toast('Impossible de lire ce son.',1800);stopFile();refresh()});refresh();
}
function refresh(){document.querySelectorAll('#modal [data-sbf]').forEach(b=>{const on=b.dataset.sbf===curId;b.classList.toggle('on',on);b.querySelector('i').textContent=on?'⏹':(FILES.find(f=>f.id===b.dataset.sbf)||{}).ic||'🎵'})}
const css=document.createElement('style');css.textContent=`
.sbgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:6px}
.sbb{padding:12px 6px;border-radius:12px;background:var(--panel);border:2px solid transparent;color:inherit;font:inherit;font-size:13px;font-weight:700;line-height:1.2;text-align:center}
.sbb i{display:block;font-style:normal;font-size:24px;margin-bottom:4px}
.sbb.on{border-color:var(--gold);background:#272114}
.sbb:active{transform:scale(.95)}
`;document.head.appendChild(css);
function boardModal(){
  const SN=window.CDP_SND||{},SP=window.cdpSeasonSnd||{};
  const mc=[['sl:creeper','💥','Creeper'],['sw:vache','🐮','Meuh'],['sw:cochon','🐷','Groin'],['sw:blaze','🔥','Blaze'],['sl:ender','🟣','Enderman'],['sl:zombie','🧟','Zombie']].filter(x=>SP[x[0]]);
  const grp={sd:'🔉 Points perdus',su:'🔊 Points gagnés',sw:'🏆 Victoire',sl:'💀 Défaite'};
  openModal(`<h3>🎵 Table de sons</h3><p class="m">Touche un bouton pour jouer le son. Ils marchent même si les sons automatiques sont coupés.</p>
    <h2 style="margin:6px 0">🎶 Musiques</h2>
    ${FILES.length?`<div class="sbgrid">${FILES.map(f=>`<button class="sbb" data-sbf="${f.id}"><i>${f.ic||'🎵'}</i>${esc(f.n)}</button>`).join('')}</div>`:'<p class="note" style="margin:0 0 8px">Aucune musique pour l\'instant.</p>'}
    ${mc.length?`<h2 style="margin:10px 0 6px">⛏️ Minecraft</h2><div class="sbgrid">${mc.map(([k,ic,n])=>`<button class="sbb" data-sbs="${k}"><i>${ic}</i>${n}</button>`).join('')}</div>`:''}
    ${Object.keys(grp).filter(k=>SN[k]).map(k=>`<h2 style="margin:10px 0 6px">${grp[k]}</h2><div class="sbgrid">${SN[k].filter(x=>!mc.some(m=>m[0]===k+':'+x.id)).map(x=>`<button class="sbb" data-sbk="${k}" data-sbi="${x.id}"><i>▶</i>${esc(x.n)}</button>`).join('')}</div>`).join('')}
    <button class="btn ghost" id="sbStop">⏹ Arrêter la musique</button>
    <button class="btn ghost" id="sbX">Fermer</button>`);
  refresh();
  document.querySelectorAll('#modal [data-sbf]').forEach(b=>b.onclick=()=>{const f=FILES.find(x=>x.id===b.dataset.sbf);if(f)playFile(f,b)});
  document.querySelectorAll('#modal [data-sbs]').forEach(b=>b.onclick=()=>{const f=SP[b.dataset.sbs];if(f)try{f()}catch(e){}});
  document.querySelectorAll('#modal [data-sbk]').forEach(b=>b.onclick=()=>{const x=(SN[b.dataset.sbk]||[]).find(y=>y.id===b.dataset.sbi);if(x)try{x.f()}catch(e){}});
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
