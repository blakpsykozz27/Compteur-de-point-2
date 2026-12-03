/* ============================================================
   Moteur commun des constructeurs de deck (Magic, Flesh and Blood,
   Lorcana, Riftbound, One Piece…). Chaque jeu fournit un « adaptateur »
   (voir deck-games.js) : source des cartes, filtres, zones et règles.
   ============================================================ */
"use strict";
(function(){

const GAMES={};            /* adaptateurs enregistrés */
let G=null;                /* jeu ouvert */
const S={};                /* état par jeu : cartes, cache, decks */
let cur=null,tab='deck',shown=60,back='deckHub';
let F={q:'',type:'all',color:null,cost:null,slot:null,subs:[]};
let res={list:[],next:null,total:0,loading:false,err:null,key:''};
const ZL={side:'Sideboard',maybe:'Peut-être'};
let addZ='main',LF={fmt:null,tag:null},DF=null;
const view=()=>load('cdp_dk_view','list');


const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);
const st=()=>S[G.id];
const keyOf=c=>c.key||norm(c.n)+'|'+norm(c.s);

/* ---------- Données ---------- */
function stateFor(g){
  if(S[g.id])return S[g.id];
  const s=S[g.id]={cards:[],by:{},cache:load('cdp_dk_cache_'+g.id,{}),decks:load('cdp_dk_decks_'+g.id,[]),date:null,downloading:false};
  return s;
}
/* Charge (une fois) la base de cartes enregistrée sur le téléphone */
async function loadCards(g){
  const s=stateFor(g);
  if(g.mode!=='download'||s.loaded)return;
  s.loaded=true;
  const o=await cardDB.get('cdp_dk_cards_'+g.id);
  if(o&&!s.cards.length){s.cards=o.cards||[];s.date=o.date;if(g.migrate)g.migrate(s.cards);if(g.localize)g.localize(s.cards);s.by={};s.cards.forEach(c=>s.by[c.u]=c)}
}
function card(u){const s=st();return s.by[u]||s.cache[u]||null}
function remember(c){const s=st();if(G.mode==='search')s.cache[c.u]=c;else s.by[c.u]=c}
/* Garde hors connexion les cartes utilisées dans les decks (jeux en recherche en ligne) */
function saveDecks(){
  const s=st();store('cdp_dk_decks_'+G.id,s.decks);
  if(G.mode==='search'){
    const keep={};s.decks.forEach(d=>allUids(d).forEach(u=>{if(s.cache[u])keep[u]=s.cache[u]}));
    store('cdp_dk_cache_'+G.id,keep);
  }
}
function allUids(d){const out=[];Object.values(d.slots||{}).forEach(a=>out.push(...a));Object.values(d.zones||{}).forEach(z=>out.push(...Object.keys(z)));return out}
async function download(silent){
  const s=st();if(s.downloading)return;s.downloading=true;
  const prog=(done,total)=>{const b=document.getElementById('dkProg');if(b&&!silent)b.innerHTML=`<div class="swd-bar"><i style="width:${total?Math.round(done/total*100):5}%"></i></div><p class="note">Téléchargement des cartes… ${done}${total?'/'+total:''}</p>`};
  prog(0,0);
  try{
    const list=await G.download(prog);
    if(G.localize)G.localize(list);
    s.cards=list;s.by={};list.forEach(c=>s.by[c.u]=c);s.date=Date.now();
    if(!await cardDB.set('cdp_dk_cards_'+G.id,{date:s.date,cards:list}))toast('Mémoire pleine : les cartes ne resteront pas hors connexion.',3500);
    if(!silent)toast(`✅ ${list.length} cartes téléchargées`,2200);
  }catch(e){if(!silent)toast('Téléchargement impossible<br><small style="color:var(--muted);font-weight:600">Vérifie ta connexion internet.</small>',3500)}
  s.downloading=false;
  if(current==='dkList')renderList();
}
const getJson=url=>window.swdGetJson(url);

/* ---------- Écrans ---------- */
function ensure(){
  if(document.getElementById('dkList'))return;
  deckShared.injectCss();
  document.body.insertAdjacentHTML('beforeend',`
<section class="screen" id="deckHub">
  <div class="top"><button class="back" id="dkHubBack">‹</button><b style="font-size:18px">Construire un deck</b></div>
  <div class="scroll" style="padding-top:4px" id="dkHubBody"></div>
</section>
<section class="screen" id="dkList">
  <div class="top"><button class="back" id="dkListBack">‹</button><b style="font-size:18px" id="dkListTitle"></b></div>
  <div class="scroll" style="padding-top:4px" id="dkListBody"></div>
  <button class="cta" id="dkNew">+ Nouveau deck</button>
</section>
<section class="screen" id="dkEdit">
  <div class="top"><button class="back" id="dkEditBack">‹</button><input class="field swd-name" id="dkName" maxlength="40"><button class="back" id="dkMore" aria-label="Options">⋯</button></div>
  <div class="swd-head" id="dkHead"></div>
  <div class="swd-tabs"><button data-tab="deck">Mon deck</button><button data-tab="add">+ Ajouter des cartes</button></div>
  <div class="scroll" style="padding-top:8px" id="dkBody"></div>
</section>`);
  const css=document.createElement('style');css.textContent=`
.dk-slots{display:grid;gap:6px}
.dk-slots .swd-slot{aspect-ratio:auto;height:92px}
.dk-slots .swd-slot img{object-position:top}
.dk-slots.row .swd-slot{height:auto;min-height:84px;display:flex;align-items:center;gap:12px;text-align:left;padding:8px;place-items:initial}
.dk-slots.row .swd-slot img{position:static;width:58px;height:81px;flex:none;border-radius:6px;object-fit:cover;object-position:top}
.dk-slots.row .swd-slot span{position:static;padding:0;background:none;font-size:15px;display:flex;flex-direction:column;gap:2px}
.dk-slots.row .swd-slot small{color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em}
.dk-slots.row .swd-slot.empty{justify-content:center;min-height:56px}
.dk-zone{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.dk-chip{padding:4px 9px;border-radius:20px;font-weight:800;font-size:12.5px;color:#111}
.swd-tag.bad{background:#c9434a;color:#fff}.swd-tag.soft{background:#2a2410;color:#f3d27e}
.dk-game{display:flex;align-items:center;gap:12px;width:100%;padding:14px;border-radius:16px;margin-bottom:10px;text-align:left;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.3)}
.dk-game b{display:block;font-size:17px}.dk-game small{opacity:.8;font-size:12.5px}
.dk-game i{font-style:normal;font-size:28px;width:36px;text-align:center}
.dk-load{text-align:center;color:var(--muted);padding:20px}
.dk-arts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-height:58vh;overflow:auto;margin-bottom:10px}
.dk-arts button{padding:0;border-radius:8px;overflow:hidden;background:var(--panel);border:2px solid transparent;text-align:left}
.dk-arts button.on{border-color:var(--gold)}
.dk-arts img{width:100%;aspect-ratio:63/88;object-fit:cover;display:block}
.dk-arts span{display:block;padding:4px 5px;font-size:11px;font-weight:800;line-height:1.2}
.dk-arts small{display:block;color:var(--muted);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dk-addz{align-items:center}.dk-addz span{color:var(--muted);font-size:12.5px;font-weight:700;margin-right:2px}
.dk-views{margin:0 0 8px}
.dk-ctag{display:inline-block;margin-right:5px;padding:1px 7px;border-radius:9px;background:#2a3350;color:#9fb4ff;font-size:11px;font-weight:800;vertical-align:middle}
.dk-ctf{align-items:center;margin-bottom:6px}.dk-ctf span{color:var(--muted);font-size:12.5px;font-weight:700;margin-right:2px}
.dk-tgrp span:first-child{color:#9fb4ff}
.dk-ztags{background:var(--panel);border-radius:12px;padding:10px;margin-bottom:8px}
.dk-ztags b{display:block;margin-bottom:6px;font-size:13.5px}
.dk-ztags .dk-tags{margin-bottom:8px}
.dk-sttl{width:100%;background:none;border:0;padding-left:0;padding-right:0;cursor:pointer}
.dk-stats{background:var(--panel);border-radius:12px;padding:8px 10px 10px;margin-bottom:6px}
.dk-stats .dk-curve{background:none;padding:4px 0;height:110px}
.dk-bar{display:flex;flex-direction:column-reverse;width:100%;min-height:2px;border-radius:4px 4px 0 0;overflow:hidden;background:rgba(255,255,255,.08)}
.dk-bar i{display:block;width:100%;min-height:2px}
.dk-avg{font-size:12.5px;color:var(--muted);margin-top:4px}.dk-avg b{color:var(--text,#fff)}
.dk-cols{display:flex;flex-direction:column;gap:6px;margin-top:6px}
.dk-cr{display:grid;grid-template-columns:92px 1fr 70px;align-items:center;gap:8px;font-size:13px;font-weight:700}
.dk-ct{height:12px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden}
.dk-cf{height:100%;border-radius:6px}
.dk-cn{color:var(--muted);text-align:right;font-size:12px}
.dk-own{flex:none;min-width:34px;height:30px;padding:0 6px;border-radius:15px;font-weight:900;font-size:13px;margin-right:6px;background:#3a2326;color:#ff8f8f}
.dk-own.ok{background:#173a24;color:#7ee29a}.dk-own.part{background:#3a3016;color:var(--gold)}
.dk-tr .dk-own{margin-right:0;height:26px;min-width:30px}
.dk-ownb{position:absolute;left:4px;top:4px;font-style:normal;min-width:24px;height:22px;border-radius:11px;font-size:11.5px;font-weight:900;display:grid;place-items:center;padding:0 5px;background:#3a2326;color:#ff8f8f}
.dk-ownb.ok{background:#173a24;color:#7ee29a}.dk-ownb.part{background:#3a3016;color:var(--gold)}
.dk-slots .swd-slot{position:relative}.dk-slots .dk-ownb{left:auto;right:6px;top:6px;min-width:30px;height:26px;font-size:13px;z-index:2}
.dk-ownst{background:#3a2326;color:#ff8f8f;border-radius:14px;padding:6px 10px;font-weight:800}
.dk-ownst.ok{background:#173a24;color:#7ee29a}
.dk-sug{align-items:center;margin-top:-2px}
.dk-sug span{color:var(--muted);font-size:12.5px;font-weight:700}
.dk-sug button{border:1.5px dashed var(--gold);color:var(--gold);background:transparent}
.dk-subs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.dk-subs::-webkit-scrollbar{display:none}.dk-subs button{flex:none}
.dk-subs .dk-fbtn{border:1.5px solid var(--gold);color:var(--gold);background:transparent}
.dk-subs .dk-fbtn.on{background:var(--gold);color:#111}
.dk-fmenu{max-height:56vh;overflow:auto;margin:0 -4px 10px;padding:0 4px}
.dk-fmenu h4{margin:12px 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--gold)}
.dk-fmenu h4:first-child{margin-top:2px}
.dk-fgrp{display:flex;flex-wrap:wrap;gap:6px}
.dk-fgrp button{padding:8px 12px;border-radius:16px;background:var(--panel);font-weight:700;font-size:13.5px;border:1.5px solid transparent}
.dk-fgrp button.on{background:var(--gold);color:#111}
.dk-dtags{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 10px}
.dk-dtags .dk-tag{padding:6px 11px;font-size:13px}
.dk-dtags button.dk-tadd{padding:6px 12px;border-radius:14px;border:1px dashed rgba(255,255,255,.25);color:var(--muted);font-weight:800;font-size:13px}
.dk-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px}
.dk-gc{position:relative;padding:0;border-radius:8px;overflow:hidden;background:var(--panel);aspect-ratio:63/88}
.dk-gc img{width:100%;height:100%;object-fit:cover;display:block}
.dk-gc b{position:absolute;right:4px;bottom:4px;min-width:26px;height:26px;border-radius:13px;background:var(--gold);color:#111;font-size:14px;display:grid;place-items:center;padding:0 6px}
.dk-txtl{background:var(--panel);border-radius:12px;padding:2px 8px;margin-bottom:8px}
.dk-tr{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.06)}
.dk-tr:last-child{border-bottom:0}
.dk-tr>b{min-width:20px;color:var(--gold)}
.dk-tr span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14.5px}
.dk-tr span i{font-style:normal;display:inline-block;min-width:20px;color:var(--muted);font-weight:800}
.dk-tr span small{color:var(--muted)}
.dk-tr .swd-pm button{width:30px;height:30px;font-size:17px}
.dk-maybe{color:#9fb4ff}
.dk-addside{display:flex;gap:8px;margin:12px 0 4px}
.dk-addside button{flex:1;padding:11px;border-radius:12px;border:1px dashed rgba(255,255,255,.2);color:var(--muted);font-weight:800}
.dk-zl{display:flex;align-items:center;justify-content:space-between;background:var(--panel);border-radius:12px;padding:6px 6px 6px 12px;margin-bottom:6px;font-weight:800}
.dk-zl small{color:var(--muted);font-weight:600}
.dk-tags{display:flex;flex-wrap:wrap;gap:5px;margin:3px 0}
.dk-tag{font-style:normal;padding:3px 9px;border-radius:14px;background:#2b2f3b;color:#d8dbe4;font-size:12px;font-weight:700}
#modal .dk-tags{margin:0 0 8px}#modal .dk-tag{padding:7px 12px;font-size:13.5px}
.dk-tag.on{background:var(--gold);color:#111}
#deckHub,#dkList,#dkEdit{overflow:hidden}`;
  document.head.appendChild(css);
  $('#dkHubBack').onclick=()=>show('home');
  $('#dkListBack').onclick=()=>show('deckHub');
  $('#dkEditBack').onclick=()=>{cur=null;show('dkList')};
  $('#dkNew').onclick=()=>{if(G.mode==='download'&&!st().cards.length){toast('Télécharge d\'abord les cartes.',2500);return}newDeck()};
  $('#dkName').oninput=e=>{cur.name=e.target.value;touch()};
  $('#dkMore').onclick=deckMenu;
  document.querySelectorAll('#dkEdit .swd-tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;shown=60;renderEdit();$('#dkBody').scrollTop=0});
}

/* Écran de choix du jeu */
const HUB=[
  {id:'sw',name:'Star Wars Unlimited',sym:'✧',g:['#0b1530','#2d5bd1'],open:()=>swdOpen('deckHub')},
  {id:'cp',name:'Cyberpunk TCG',sym:'◢',g:['#2a2a05','#c9b400'],open:()=>cpdOpen('deckHub')}
];
function renderHub(){
  const list=[...HUB,...Object.values(GAMES).map(g=>({id:g.id,name:g.title,sym:g.sym,g:g.grad,open:()=>openGame(g.id)}))];
  $('#dkHubBody').innerHTML=`<p class="note" style="margin-top:0">Versions de test : on les peaufine au fur et à mesure.</p>`+
    list.map(x=>`<button class="dk-game" data-g="${x.id}" style="background:linear-gradient(120deg,${x.g[0]},${x.g[1]})"><i>${x.sym}</i><span><b>${esc(x.name)}</b><small>${(()=>{const n=x.id==='sw'?load('cdp_sw_decks',[]).length:x.id==='cp'?load('cdp_cp_decks',[]).length:load('cdp_dk_decks_'+x.id,[]).length;return n?n+' deck'+(n>1?'s':''):'Aucun deck'})()}</small></span></button>`).join('');
  document.querySelectorAll('#dkHubBody [data-g]').forEach(b=>b.onclick=()=>list.find(x=>x.id===b.dataset.g).open());
}
async function openGame(id){G=GAMES[id];stateFor(G);ensure();await loadCards(G);show('dkList')}

/* Liste des decks d'un jeu */
function renderList(){
  const s=st(),has=G.mode==='search'||s.cards.length>0;
  $('#dkListTitle').innerHTML=`Decks ${esc(G.title)} <small style="color:var(--gold)">TEST</small>`;
  $('#dkListBody').innerHTML=`<p class="note" style="margin-top:0">${G.note}</p>
    ${G.mode==='download'?`<div class="toggle" style="display:block"><b>${s.cards.length?`📦 ${s.cards.length} cartes disponibles hors connexion`:'📦 Aucune carte téléchargée'}</b>
      <p class="note" style="margin:4px 0 0">${s.cards.length?'Mets à jour après la sortie d\'une nouvelle extension.':G.size}</p>
      <div id="dkProg">${s.downloading?'<p class="note">Téléchargement en cours…</p>':''}</div>
      <button class="btn ${s.cards.length?'ghost':''}" id="dkDl">${s.cards.length?'↻ Mettre à jour les cartes':'⬇ Télécharger les cartes'}</button></div>`
      :`<div class="toggle" style="display:block"><b>🌐 Recherche en ligne</b><p class="note" style="margin:4px 0 0">Les cartes sont cherchées sur internet. Celles de tes decks restent disponibles hors connexion.</p></div>`}
    ${G.langs?`<div class="formats" style="margin-top:12px">${G.langs.map(([k,l,d])=>`<button class="fmt ${G.lang()===k?'on':''}" data-lg="${k}"><b>${l}</b><small>${d}</small></button>`).join('')}</div>`:''}
    <button class="histbtn" id="dkImp" style="margin-top:12px">📥 Importer une liste<small>Moxfield, onepiece.gg…</small></button>
    <h2>Mes decks</h2>
    ${deckListHtml(s,has)}`;
  const dl=$('#dkDl');if(dl)dl.onclick=()=>download(false);
  $('#dkImp').onclick=()=>{
    if(G.mode==='download'&&!st().cards.length){toast('Télécharge d\'abord les cartes.',2500);return}
    const keys=Object.keys(G.formats);
    const go=f=>{const d=makeDeck(f);d.name='Deck importé';importInto(d,true)};
    if(keys.length>1)deckShared.pickFormat(G.formats,G.defaultFormat||keys[0],go);else go(keys[0]);
  };
  document.querySelectorAll('#dkListBody [data-lg]').forEach(b=>b.onclick=()=>{G.setLang(b.dataset.lg);if(G.localize)G.localize(st().cards);res.key='';renderList()});
  document.querySelectorAll('#dkListBody [data-lf]').forEach(b=>b.onclick=()=>{const [k,v]=b.dataset.lf.split(':');LF[k]=v===''||LF[k]===v?null:v;renderList()});
  document.querySelectorAll('#dkListBody [data-d]').forEach(b=>b.onclick=()=>openDeck(b.dataset.d));
}
function deckListHtml(s,has){
  if(!s.decks.length)return '<div class="empty">Aucun deck pour l\'instant.</div>';
  s.decks.forEach(d=>{d.tags=d.tags||[]});
  const fmts=Object.keys(G.formats).filter(k=>s.decks.some(d=>d.format===k)),tags=[...new Set(s.decks.flatMap(d=>d.tags))].sort((a,b)=>a.localeCompare(b));
  if(LF.fmt&&!fmts.includes(LF.fmt))LF.fmt=null;if(LF.tag&&!tags.includes(LF.tag))LF.tag=null;
  let h='';
  if(fmts.length>1)h+=`<div class="swd-chips"><button class="${LF.fmt?'':'on'}" data-lf="fmt:">Tous les formats</button>${fmts.map(k=>`<button class="${LF.fmt===k?'on':''}" data-lf="fmt:${k}">${esc(G.formats[k].label)}</button>`).join('')}</div>`;
  if(tags.length)h+=`<div class="swd-chips">${tags.map(t=>`<button class="${LF.tag===t?'on':''}" data-lf="tag:${esc(t)}">🏷 ${esc(t)}</button>`).join('')}</div>`;
  const row=d=>{const first=coverOf(d),pb=has?problems(d):[];
    return `<button class="swd-deck" data-d="${d.id}">${first?imgTag(first):'<img alt="">'}<span><b>${esc(d.name)}</b>${deckShared.colorChips(deckColors(d))}
      <small>${sum(d.zones.main)} cartes${sum(d.zones.side)?` + ${sum(d.zones.side)} en sideboard`:''}${sum((d.zones||{}).maybe)?` · ${sum(d.zones.maybe)} peut-être`:''}${(()=>{fixDeck(d);const o=ownSummary(d);return o.need&&Object.keys(d.have).length?` · 📦 ${o.have}/${o.need}`:''})()}</small>
      ${d.tags.length?`<span class="dk-tags">${d.tags.map(t=>`<i class="dk-tag">${esc(t)}</i>`).join('')}</span>`:'<br>'}
      <small class="${pb.length?'swd-ko':'swd-ok'}">${pb.length?'⚠️ '+pb.length+' point'+(pb.length>1?'s':'')+' à corriger':'✓ Deck valide'}</small></span></button>`};
  const list=s.decks.filter(d=>(!LF.fmt||d.format===LF.fmt)&&(!LF.tag||d.tags.includes(LF.tag)));
  if(!list.length)return h+'<div class="empty">Aucun deck avec ce filtre.</div>';
  fmts.filter(k=>list.some(d=>d.format===k)).forEach(k=>{const g=list.filter(d=>d.format===k);
    h+=`<div class="swd-grp"><span>${esc(G.formats[k].label)}</span><span>${g.length}</span></div>`+g.map(row).join('')});
  return h;
}
const imgTag=(c,extra='')=>`<img src="${esc(c.im||'')}" alt="" loading="lazy" decoding="async" ${extra}>`;

/* ---------- Decks ---------- */
function newDeck(){
  const keys=Object.keys(G.formats);
  if(keys.length>1)deckShared.pickFormat(G.formats,G.defaultFormat||keys[0],f=>newDeck2(f));else newDeck2(keys[0]);
}
function makeDeck(fmt){
  const d={id:Date.now().toString(36),name:'Nouveau deck',format:fmt,slots:{},zones:{main:{},side:{},maybe:{}},tags:[],updated:Date.now()};
  G.slots.forEach(x=>d.slots[x.k]=[]);(G.extraZones||[]).forEach(z=>d.zones[z.k]={});
  return d;
}
function newDeck2(fmt){const d=makeDeck(fmt);st().decks.unshift(d);saveDecks();openDeck(d.id)}

/* ---------- Import / export ---------- */
const SEC_SLOT=[[/command|compagn/,'cmd'],[/champion/,'champ'],[/legend/,'legend'],[/battlefield|champs de bataille/,'bf'],[/hero/,'hero'],[/leader/,'leader']];
function importInto(d,isNew){
  deckIO.importModal({title:isNew?'Importer une liste':'Importer (remplace le deck)',help:G.importHelp||'',placeholder:G.importExample||'4 Nom de la carte',
    async onImport(text){
      const entries=deckIO.parse(text);if(!entries.length)throw new Error('liste vide');
      let found;
      if(G.resolveImport)found=await G.resolveImport(entries);
      else{const idx=deckIO.index(st().cards,c=>G.importKeys?G.importKeys(c):[c.n+' '+c.s,c.n]);found=entries.map(e=>deckIO.find(idx,e,G.importExtra))}
      const prev=cur;cur=fixDeck(d);
      d.slots={};G.slots.forEach(x=>d.slots[x.k]=[]);d.zones={main:{},side:{},maybe:{}};(G.extraZones||[]).forEach(z=>d.zones[z.k]={});
      const added=[],missing=[];
      entries.forEach((e,i)=>{const c=found[i];if(!c){missing.push(e);return}remember(c);place(d,c,e.qty,e.section);added.push(e.qty)});
      if(G.afterImport)try{G.afterImport(d,ctx())}catch(e){}
      if(isNew)st().decks.unshift(d);
      d.updated=Date.now();saveDecks();cur=prev;closeModal();
      if(isNew)openDeck(d.id);else{cur=d;res.key='';renderEdit()}
      deckIO.report(added,missing);
    }});
}
function place(d,c,qty,section){
  const slots=G.slots.filter(x=>!x.formats||x.formats.includes(d.format)),c2=ctx();
  const want=(SEC_SLOT.find(([re])=>re.test(section))||[])[1];
  let sk=slots.find(x=>x.k===want&&x.accepts(c,d,c2));
  if(!sk&&!G.zoneFor(c,d))sk=slots.find(x=>x.accepts(c,d,c2)&&d.slots[x.k].length<x.n)||slots.find(x=>x.accepts(c,d,c2));
  if(deckIO.isMaybe(section)){d.zones.maybe[c.u]=(d.zones.maybe[c.u]||0)+qty;return}
  if(sk&&!deckIO.isSide(section)){
    const a=d.slots[sk.k];if(!a.includes(c.u)&&a.length<sk.n){a.push(c.u);qty--}
    if(qty<=0||!G.zoneFor(c,d))return;
  }
  const z=deckIO.isSide(section)&&G.zoneFor(c,d)?'side':G.zoneFor(c,d);
  if(!z)return;
  d.zones[z][c.u]=(d.zones[z][c.u]||0)+qty;
}
function fixDeck(d){d.slots=d.slots||{};d.zones=d.zones||{main:{},side:{}};G.slots.forEach(x=>d.slots[x.k]=d.slots[x.k]||[]);(G.extraZones||[]).forEach(z=>d.zones[z.k]=d.zones[z.k]||{});d.zones.side=d.zones.side||{};d.zones.maybe=d.zones.maybe||{};d.tags=d.tags||[];d.have=d.have||{};d.ctags=d.ctags||{};return d}
function openDeck(id){
  cur=st().decks.find(d=>d.id===id);if(!cur)return;fixDeck(cur);
  const missing=activeSlots().find(x=>cur.slots[x.k].length<(x.min||x.n));
  addZ='main';DF=null;tab=missing||!sum(cur.zones.main)?'add':'deck';F={q:'',type:'all',color:null,cost:null,slot:missing?missing.k:null,subs:[]};res.key='';
  show('dkEdit');$('#dkName').value=cur.name;renderEdit();
}
function touch(){cur.updated=Date.now();saveDecks()}
const activeSlots=()=>G.slots.filter(x=>!x.formats||x.formats.includes(cur.format));
const fmt=()=>G.formats[cur.format];
function copiesOf(c){let n=0;const k=keyOf(c);Object.entries(cur.zones).forEach(([zk,z])=>{if(zk==='maybe')return;for(const u in z){const v=card(u);if(v&&keyOf(v)===k)n+=z[u]}});
  Object.values(cur.slots).forEach(a=>a.forEach(u=>{const v=card(u);if(v&&keyOf(v)===k&&G.slotsCountCopies)n++}));return n}
const ctx=()=>({card,sum,keyOf,fmt:fmt(),slots:k=>(cur.slots[k]||[]).map(card).filter(Boolean),zone:k=>cur.zones[k]||{},copiesOf,subGroups});
/* Image du deck : celle choisie, sinon la carte « chef », sinon la carte la plus jouée (la plus chère à égalité) */
function coverOf(d){
  const c=card(d.cover);if(c)return c;
  const lead=Object.values(d.slots||{}).flat().map(card).find(Boolean);if(lead)return lead;
  return Object.entries((d.zones||{}).main||{}).map(([u,n])=>[card(u),n]).filter(x=>x[0]&&x[0].im)
    .sort((a,b)=>b[1]-a[1]||(+b[0].c||0)-(+a[0].c||0))[0]?.[0]||null;
}
/* Couleurs d'un deck : celles de ses cartes « chef » (commandant, leader, Légende…),
   sinon les couleurs les plus présentes dans le deck */
function deckColors(d){
  const prev=cur;cur=fixDeck(d);
  try{
    const c=ctx();let keys;
    if(G.deckColors)keys=G.deckColors(d,c);
    else{
      const lead=Object.values(d.slots).flat().map(card).filter(Boolean).flatMap(x=>x.cols||[]);
      if(lead.length)keys=[...new Set(lead)];
      else{const cnt={};Object.entries(d.zones.main).forEach(([u,n])=>{const x=card(u);if(x)(x.cols||[]).forEach(k=>cnt[k]=(cnt[k]||0)+n)});
        keys=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])}
    }
    if(G.deckLabels)return G.deckLabels(d,c);
    return (keys||[]).map(k=>(G.colors||[]).find(x=>x[0]===k)).filter(Boolean).map(([k,col,l])=>[l,col]);
  }finally{cur=prev}
}
function problems(d){const prev=cur;cur=fixDeck(d);try{return G.rules(d,ctx())}finally{cur=prev}}

function renderEdit(){
  if(!cur)return;
  const pb=problems(cur),f=fmt(),sl=activeSlots();
  const nSlots=sl.reduce((a,x)=>a+x.n,0);
  const head=sl.map(x=>{const a=cur.slots[x.k];const cells=[];for(let i=0;i<x.n;i++){const c=card(a[i]);
    cells.push(`<button class="swd-slot${c?'':' empty'}" data-sk="${x.k}" data-si="${i}">${c?`${imgTag(c)}<span>${nSlots<=2?`<small>${esc(x.label)}</small>`:''}${esc(c.n)}</span><i class="dk-ownb ${ownState(c.u)[0]}" data-own="${c.u}">${ownState(c.u)[1]}</i>`:'+ '+esc(x.label)}</button>`)}return cells.join('')}).join('');
  const zones=G.zoneStats?G.zoneStats(cur,ctx()):[];
  $('#dkHead').innerHTML=(nSlots?`<div class="dk-slots${nSlots<=2?' row':''}" style="grid-template-columns:repeat(${Math.min(nSlots,4)},1fr)">${head}</div>`:'')+
    (G.headExtra?G.headExtra(cur,ctx()):'')+
    `<div class="swd-stat">${zones.map(([t,ok])=>`<span class="${ok?'g':'w'}">${t}</span>`).join('')}${(()=>{const o=ownSummary();return o.need?`<button class="dk-ownst ${o.have>=o.need?'ok':''}" id="dkOwn">📦 ${o.have}/${o.need}</button>`:''})()}${Object.keys(G.formats).length>1?`<button class="dk-fmt" id="dkFmt">${esc(f.label)} ▾</button>`:`<span>${esc(f.label)}</span>`}<span class="${pb.length?'w':'g'}">${pb.length?'⚠️ '+pb.length:'✓ Valide'}</span></div>`;
  const ob=$('#dkOwn');if(ob)ob.onclick=ownMenu;
  document.querySelectorAll('#dkHead [data-own]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();toggleOwn(e.dataset.own);renderEdit()});
  const fb=$('#dkFmt');if(fb)fb.onclick=()=>deckShared.pickFormat(G.formats,cur.format,k=>{cur.format=k;fixDeck(cur);touch();res.key='';renderEdit()});
  document.querySelectorAll('#dkHead [data-sk]').forEach(b=>{
    const c=card(cur.slots[b.dataset.sk][+b.dataset.si]);if(c)deckShared.bindPeek(b,()=>c);
    b.onclick=()=>{tab='add';F.slot=b.dataset.sk;F.type='all';shown=60;res.key='';renderEdit()};
  });
  document.querySelectorAll('#dkEdit .swd-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
  if(tab==='add')renderSearch();else renderDeck(pb);
}
function slotOf(c){return activeSlots().find(x=>x.accepts(c,cur,ctx()))}
/* ---------- Cartes possédées ou non ---------- */
function needOf(u,d=cur){let n=0;Object.entries(d.zones).forEach(([k,z])=>{if(k!=='maybe')n+=z[u]||0});Object.values(d.slots).forEach(a=>{if(a.includes(u))n++});return n}
function haveOf(u,d=cur){return Math.min((d.have||{})[u]||0,needOf(u,d))}
function ownState(u){const n=needOf(u),h=haveOf(u);return h>=n?['ok','✓']:h?['part',h+'/'+n]:['no','✗']}
function ownBtn(u){const [cls,t]=ownState(u);return `<button class="dk-own ${cls}" data-own="${u}" title="${cls==='ok'?'Je l\'ai':'Il me manque'}">${t}</button>`}
function ownSummary(d=cur){
  const ids=new Set();Object.entries(d.zones).forEach(([k,z])=>{if(k!=='maybe')Object.keys(z).forEach(u=>ids.add(u))});Object.values(d.slots).forEach(a=>a.forEach(u=>ids.add(u)));
  let need=0,have=0;ids.forEach(u=>{need+=needOf(u,d);have+=haveOf(u,d)});
  return {ids:[...ids],need,have};
}
function toggleOwn(u){const n=needOf(u);if(haveOf(u)>=n)delete cur.have[u];else cur.have[u]=n;touch();vibrate(6)}
function ownMenu(){
  const s=ownSummary(),miss=s.ids.map(u=>[card(u),needOf(u)-haveOf(u)]).filter(([c,m])=>c&&m>0);
  openModal(`<h3>📦 Mes cartes</h3><p class="m">${s.have} carte${s.have>1?'s':''} sur ${s.need} en ma possession${miss.length?` · il en manque ${s.need-s.have}`:' · il ne manque rien 🎉'}.<br>Touche ✓ / ✗ à côté d'une carte pour dire si tu l'as.</p>
    <button class="btn" id="oAll">✓ J'ai toutes les cartes</button>
    <button class="btn ghost" id="oNone">✗ Je n'ai aucune carte</button>
    ${miss.length?'<button class="btn ghost" id="oList">📋 Liste des cartes manquantes</button>':''}
    <button class="btn ghost" id="oClose">Fermer</button>`);
  const redo=()=>{touch();const y=$('#dkBody').scrollTop;renderEdit();$('#dkBody').scrollTop=y;ownMenu()};
  $('#oAll').onclick=()=>{s.ids.forEach(u=>cur.have[u]=needOf(u));redo()};
  $('#oNone').onclick=()=>{cur.have={};redo()};
  const ol=$('#oList');if(ol)ol.onclick=()=>deckIO.exportModal('Cartes manquantes',miss.map(([c,m])=>`${m} ${c.n}${c.s?' - '+c.s:''}${c.set&&c.num?` (${c.set} ${c.num})`:''}`).join('\n'),'À copier pour ta liste d\'achats ou d\'échanges.');
  $('#oClose').onclick=closeModal;
}
function cardRow(c,zone){
  const issues=G.issues?G.issues(c,cur,ctx()):[];
  const tags=issues.map(([t,cls])=>`<span class="swd-tag ${cls==='info'?'soft':(cls||'bad')}">${esc(t)}</span>`).join('');
  const dots=(c.cols||[]).map(k=>{const x=(G.colors||[]).find(y=>y[0]===k);return x?`<i class="swd-adot" style="background:${x[1]}"></i>`:''}).join('');
  const meta=(zone&&zone!=='search'?ctagsOf(c.u).map(t=>`<span class="dk-ctag">#${esc(t)}</span>`).join(''):'')+[c.tn,dots,c.stats,c.set&&c.num?`${c.set} ${c.num}`:c.set].filter(Boolean).join(' · ');
  let right='';
  const sk=F.slot&&tab==='add'?activeSlots().find(x=>x.k===F.slot):null;
  const asSlot=sk&&sk.accepts(c,cur,ctx())?sk:(!zone||zone==='search')&&!G.zoneFor(c,cur)?slotOf(c):null;
  if(asSlot&&(zone==='search'||!zone)){
    const on=cur.slots[asSlot.k].includes(c.u);
    right=`<button class="swd-pick ${on?'on':''}" data-pick="${c.u}" data-sk="${asSlot.k}">${on?'✓ Retirer':'Choisir'}</button>`;
  }else{
    let z=zone==='search'||!zone?G.zoneFor(c,cur):zone;
    if(zone==='search'&&z&&addZ!=='main'&&(addZ==='maybe'||fmt().side!==0))z=addZ;
    if(z){const n=(cur.zones[z]||{})[c.u]||0;
      right=`<div class="swd-pm"><button data-m="${c.u}" data-z="${z}" data-d="-1">−</button><b>${n}</b><button data-m="${c.u}" data-z="${z}" data-d="1">+</button></div>`;}
  }
  const bad=issues.some(x=>!x[1]||x[1]==='bad');
  if(zone&&zone!=='search'&&zone!=='maybe')right=ownBtn(c.u)+right;
  return `<div class="swd-row ${bad?'ill':''}">${c.c!=null&&c.c!==''?`<span class="swd-cost">${esc(c.c)}</span>`:''}${imgTag(c,`data-zoom="${c.u}"`)}
    <span class="i" data-zoom="${c.u}"><b>${esc(c.n)}${c.s?` <small style="display:inline;color:var(--muted)">${esc(c.s)}</small>`:''}${tags}</b><small>${meta}</small></span>${right}</div>`;
}
function bindRows(){
  const body=$('#dkBody');
  body.querySelectorAll('[data-zoom]').forEach(e=>deckShared.bindPeek(e,()=>card(e.dataset.zoom)));
  body.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
    const sk=activeSlots().find(x=>x.k===b.dataset.sk),a=cur.slots[sk.k],u=b.dataset.pick,i=a.indexOf(u);
    if(i>=0)a.splice(i,1);
    else{
      if(sk.unique&&a.map(card).some(v=>v&&keyOf(v)===keyOf(card(u)))){toast('Déjà choisi',1500);return}
      if(a.length>=sk.n){if(sk.n===1)a.splice(0,1);else{toast(`${sk.n} ${sk.label.toLowerCase()} maximum`,1800);return}}
      a.push(u);
    }
    touch();vibrate(8);
    if(a.length>=(sk.min||sk.n)){const next=activeSlots().find(x=>cur.slots[x.k].length<(x.min||x.n));F.slot=next?next.k:null;res.key=''}
    renderEdit();
  });
  body.querySelectorAll('[data-own]').forEach(b=>b.onclick=e=>{e.stopPropagation();toggleOwn(b.dataset.own);const y=body.scrollTop;renderEdit();body.scrollTop=y});
  body.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{
    const c=card(b.dataset.m),z=cur.zones[b.dataset.z],d=+b.dataset.d,n=(z[c.u]||0)+d;
    if(d>0&&b.dataset.z!=='maybe'){const mx=G.maxCopies?G.maxCopies(c,cur,ctx()):null;if(mx!=null&&copiesOf(c)>=mx){toast(`${mx} exemplaire${mx>1?'s':''} maximum`,1800);return}}
    if(n<=0)delete z[c.u];else z[c.u]=n;
    touch();vibrate(6);const y=body.scrollTop;renderEdit();body.scrollTop=y;
  });
  body.querySelectorAll('[data-zoom]').forEach(e=>e.onclick=()=>zoom(card(e.dataset.zoom)));
}

/* Recherche : locale (cartes téléchargées) ou en ligne */
const COLL=new Intl.Collator('fr'),HAY=new WeakMap();
function hay(c){
  const src=c.n+' '+c.s+' '+(c.search||'')+' '+(c.txt||''),h=HAY.get(c);
  if(h&&h[0]===src)return h[1];
  const v=norm(src);HAY.set(c,[src,v]);return v;
}
/* Mots de la recherche : « garde corps » = les deux mots, "garde du corps" = l'expression exacte */
function qTerms(q){
  const out=[];String(q).replace(/"([^"]+)"|(\S+)/g,(m,a,b)=>{const t=norm(a||b).trim();if(t)out.push(t)});
  return out;
}
/* Mots-clés proposés pendant la frappe (ceux du bouton Filtres) */
function kwSuggest(q){
  const nq=norm(q).trim();if(nq.length<2||!G.subs)return [];
  return G.subs.filter(([k,l])=>k[0]!=='#'&&l&&!F.subs.includes(k)&&norm(l).split(/[\s()+-]+/).some(w=>w.startsWith(nq)||norm(l).startsWith(nq))).slice(0,8);
}
function drawSug(){
  const box=$('#dkSug'),inp=$('#dkQ');if(!box||!inp)return;
  const l=kwSuggest(inp.value);
  box.innerHTML=l.length?`<span>Mot-clé :</span>${l.map(([k,lb])=>`<button data-sg="${esc(k)}">🔑 ${esc(lb)}</button>`).join('')}`:'';
  box.style.display=l.length?'':'none';
  box.querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>{F.subs=[...F.subs,b.dataset.sg];F.q='';shown=60;renderSearch()});
}
/* Filtres choisis, groupés par rubrique */
function subGroups(subs){
  if(!subs||!F.subs||!F.subs.length)return [];
  const groups=[];let g=null;
  subs.forEach(x=>{if(x[0][0]==='#'){g=[];groups.push(g);return}if(!g){g=[];groups.push(g)}if(F.subs.includes(x[0]))g.push(x)});
  return groups.filter(x=>x.length);
}
function filterMenu(){
  const sel=new Set(F.subs);
  const draw=()=>{
    let h='<h3>⚙️ Filtres</h3><p class="m">Plusieurs choix dans une même rubrique : l\'un ou l\'autre. Dans des rubriques différentes : les deux à la fois.</p><div class="dk-fmenu">';
    let open=false;
    G.subs.forEach(([k,l])=>{
      if(k[0]==='#'){if(open)h+='</div>';h+=`<h4>${esc(k.slice(1))}</h4><div class="dk-fgrp">`;open=true;return}
      if(!open){h+='<div class="dk-fgrp">';open=true}
      h+=`<button class="${sel.has(k)?'on':''}" data-fk="${esc(k)}">${esc(l)}</button>`;
    });
    if(open)h+='</div>';
    h+=`</div><div style="display:flex;gap:8px"><button class="btn ghost" id="fClear" style="flex:1">Tout effacer</button><button class="btn" id="fOk" style="flex:1">Voir les cartes${sel.size?' ('+sel.size+')':''}</button></div>`;
    const y=($('#modal .dk-fmenu')||{}).scrollTop||0;
    openModal(h);$('#modal .dk-fmenu').scrollTop=y;
    document.querySelectorAll('#modal [data-fk]').forEach(b=>b.onclick=()=>{const k=b.dataset.fk;sel.has(k)?sel.delete(k):sel.add(k);draw()});
    $('#fClear').onclick=()=>{sel.clear();draw()};
    $('#fOk').onclick=()=>{F.subs=[...sel];shown=60;closeModal();renderSearch()};
  };
  draw();
}
function localResults(){
  const nq=norm(F.q),sk=F.slot?activeSlots().find(x=>x.k===F.slot):null;
  let list=st().cards.filter(c=>sk?sk.accepts(c,cur,ctx()):(F.type==='all'?!G.hideInAll||!G.hideInAll(c)||nq:c.t===F.type));
  if(F.color)list=list.filter(c=>(c.cols||[]).includes(F.color));
  if(!sk)subGroups(G.subs).forEach(g=>{list=list.filter(c=>g.some(x=>{try{return x[2](c)}catch(e){return false}}))});
  if(F.cost!=null)list=list.filter(c=>{const v=+c.c;return F.cost>=G.costMax?v>=G.costMax:v===F.cost});
  if(nq){const terms=qTerms(F.q);list=list.filter(c=>{const h=hay(c);return terms.every(t=>h.includes(t))})}
  if(G.filterExtra)list=list.filter(c=>G.filterExtra(c,cur,ctx(),sk));
  list.sort((a,b)=>((+a.c||0)-(+b.c||0))||COLL.compare(a.n,b.n));
  return list;
}
async function onlineSearch(more){
  const key=JSON.stringify([F,cur.format,G.lang&&G.lang(),cur.slots]);
  if(!more&&res.key===key){drawSearch();return}
  res.key=key;res.loading=true;res.err=null;if(!more){res.list=[];res.next=null;res.total=0}
  drawSearch();
  try{
    const sk=F.slot?activeSlots().find(x=>x.k===F.slot):null;
    const r=await G.search(F,cur,ctx(),sk,more?res.next:null);
    if(res.key!==key)return;
    r.cards.forEach(remember);res.list=more?res.list.concat(r.cards):r.cards;res.next=r.next;res.total=r.total;
  }catch(e){if(res.key===key)res.err=e.message||'erreur'}
  res.loading=false;if(res.key===key)drawSearch();
}
function renderSearch(){
  const sk=F.slot?activeSlots().find(x=>x.k===F.slot):null;
  $('#dkBody').innerHTML=`<div class="swd-search">${sk?`<div class="swd-prob" style="margin:0 0 6px;background:#272114;color:var(--gold)">Choisis : ${esc(sk.label)}${sk.hint?' — '+esc(sk.hint):''} <button class="swd-pick" id="dkSlotOff" style="float:right;padding:3px 8px">✕</button></div>`:''}
    ${sk?'':`<div class="swd-chips dk-addz"><span>Ajouter dans</span>${[['main','Deck'],...(fmt().side!==0?[['side','Sideboard']]:[]),['maybe','Peut-être']].map(([k,l])=>`<button class="${addZ===k?'on':''}" data-az="${k}">${l}</button>`).join('')}</div>`}
    <input class="field" id="dkQ" placeholder="🔎 Nom, mots-clés ou texte…" value="${esc(F.q)}">
    ${sk?'':'<div class="swd-chips dk-sug" id="dkSug" style="display:none"></div>'}
    ${sk?'':`<div class="swd-chips">${G.types.map(([k,l])=>`<button class="${F.type===k?'on':''}" data-ft="${k}">${l}</button>`).join('')}</div>`}
    ${!sk&&G.subs?`<div class="swd-chips dk-subs"><button class="dk-fbtn${F.subs.length?' on':''}" id="dkFilt">⚙️ Filtres${F.subs.length?' ('+F.subs.length+')':''}</button>${F.subs.map(k=>{const x=G.subs.find(s=>s[0]===k);return x?`<button class="on" data-fs="${esc(k)}">${esc(x[1])} ✕</button>`:''}).join('')}</div>`:''}
    ${G.colors?`<div class="swd-chips">${G.colors.map(([k,col,l])=>`<button class="${F.color===k?'on':''}" data-fc2="${k}"><i class="swd-adot" style="background:${col}"></i> ${l}</button>`).join('')}</div>`:''}
    <div class="swd-chips">${Array.from({length:G.costMax+1},(_,n)=>`<button class="${F.cost===n?'on':''}" data-fc="${n}">${n===G.costMax?n+'+':n}</button>`).join('')}<span class="note" id="dkCount" style="margin:0 0 0 auto;align-self:center;flex:none"></span></div></div>
    <div id="dkRes"></div>`;
  const inp=$('#dkQ');let t;inp.oninput=()=>{drawSug();clearTimeout(t);t=setTimeout(()=>{F.q=inp.value;shown=60;refresh()},G.mode==='search'?600:250)};
  const off=$('#dkSlotOff');if(off)off.onclick=()=>{F.slot=null;res.key='';renderSearch()};
  document.querySelectorAll('#dkBody [data-az]').forEach(b=>b.onclick=()=>{addZ=b.dataset.az;renderSearch()});
  document.querySelectorAll('#dkBody [data-fs]').forEach(b=>b.onclick=()=>{F.subs=F.subs.filter(k=>k!==b.dataset.fs);shown=60;renderSearch()});
  const fb=$('#dkFilt');if(fb)fb.onclick=filterMenu;
  document.querySelectorAll('#dkBody [data-ft]').forEach(b=>b.onclick=()=>{F.type=b.dataset.ft;shown=60;renderSearch()});
  document.querySelectorAll('#dkBody [data-fc2]').forEach(b=>b.onclick=()=>{F.color=F.color===b.dataset.fc2?null:b.dataset.fc2;shown=60;renderSearch()});
  document.querySelectorAll('#dkBody [data-fc]').forEach(b=>b.onclick=()=>{const n=+b.dataset.fc;F.cost=F.cost===n?null:n;shown=60;renderSearch()});
  refresh();
}
function refresh(){if(G.mode==='search')onlineSearch(false);else drawSearch()}
function drawSearch(){
  const box=$('#dkRes');if(!box)return;
  let list,total,more=false;
  if(G.mode==='search'){list=res.list;total=res.total;more=!!res.next}
  else{const all=localResults();total=all.length;list=all.slice(0,shown);more=total>shown}
  const cnt=$('#dkCount');if(cnt)cnt.textContent=total?`${total} carte${total>1?'s':''}`:'';
  box.innerHTML=(G.mode==='download'&&!st().cards.length?'<div class="empty">Télécharge d\'abord les cartes (écran précédent).</div>':'')+
    (res.err&&G.mode==='search'?`<div class="empty">Recherche impossible (${esc(res.err)}).<br>Vérifie ta connexion.</div>`:'')+
    (list.length?list.map(c=>cardRow(c,'search')).join(''):(res.loading?'':'<div class="empty">Aucune carte trouvée.</div>'))+
    (res.loading&&G.mode==='search'?'<div class="dk-load">Recherche…</div>':'')+
    (more&&!res.loading?'<button class="btn ghost" id="dkMoreRes">Afficher plus</button>':'');
  const mr=$('#dkMoreRes');if(mr)mr.onclick=()=>{if(G.mode==='search')onlineSearch(true);else{shown+=60;drawSearch()}};
  bindRows();
}
/* ---------- Statistiques : courbe (par couleur) + répartition des couleurs ---------- */
const colInfo=k=>(G.colors||[]).find(y=>y[0]===k);
function statsHtml(main,q){
  const open=load('cdp_dk_stats',true),cm=G.costMax,MULTI='#c9a227',NONE='#8a8f9c';
  const segOf=c=>{const cs=(c.cols||[]).filter(colInfo);return cs.length>1?['multi',MULTI]:cs.length?[cs[0],colInfo(cs[0])[1]]:['none',NONE]};
  const inCurve=main.filter(c=>c.c!=null&&c.c!==''&&!isNaN(+c.c)&&!(G.curveSkip&&G.curveSkip(c)));
  const bins=Array.from({length:cm+1},()=>({n:0,seg:{}}));
  inCurve.forEach(c=>{const v=Math.max(0,Math.min(cm,Math.floor(+c.c))),[k,col]=segOf(c),b=bins[v];b.n+=q(c);b.seg[k]=b.seg[k]||{n:0,col};b.seg[k].n+=q(c)});
  const mx=Math.max(1,...bins.map(b=>b.n)),tot=inCurve.reduce((a,c)=>a+q(c),0);
  const avg=tot?(inCurve.reduce((a,c)=>a+(+c.c)*q(c),0)/tot).toFixed(2):'0';
  const order=[...(G.colors||[]).map(x=>x[0]),'multi','none'];
  let h=`<button class="swd-grp dk-sttl" id="dkStats"><span>📊 ${esc(G.curveLabel||'Courbe de coût')}</span><span>${G.deckInfo?G.deckInfo(cur,ctx())+' · ':''}${open?'▲':'▼'}</span></button>`;
  if(!open)return h;
  h+=`<div class="dk-stats"><div class="swd-curve dk-curve">${bins.map((b,i)=>`<div>${b.n||''}<span class="dk-bar" style="height:${b.n/mx*70}%">${order.filter(k=>b.seg[k]).map(k=>`<i style="flex:${b.seg[k].n};background:${b.seg[k].col}"></i>`).join('')}</span>${i===cm?i+'+':i}</div>`).join('')}</div>
    <div class="dk-avg">Coût moyen : <b>${avg}</b>${G.curveSkip&&main.some(G.curveSkip)?' <small>(sans les terrains)</small>':''}</div>`;
  if(G.colors){
    const cnt={},all=main.reduce((a,c)=>a+q(c),0);let multi=0,none=0;
    main.forEach(c=>{const cs=(c.cols||[]).filter(colInfo);if(cs.length>1)multi+=q(c);if(!cs.length)none+=q(c);cs.forEach(k=>cnt[k]=(cnt[k]||0)+q(c))});
    const rows=G.colors.filter(x=>cnt[x[0]]).map(([k,col,l])=>[l,col,cnt[k]]);
    if(multi)rows.push(['Multicolores',MULTI,multi]);
    if(none&&!(G.curveSkip&&main.filter(c=>!(c.cols||[]).filter(colInfo).length).every(G.curveSkip)))rows.push([G.id==='mtg'?'Incolores':'Sans couleur',NONE,none]);
    const m2=Math.max(1,...rows.map(r=>r[2]));
    if(rows.length)h+=`<div class="dk-avg" style="margin-top:10px"><b>${esc(G.colorLabel||'Couleurs')}</b>${multi?' <small>(une carte multicolore compte dans chacune de ses couleurs)</small>':''}</div>
      <div class="dk-cols">${rows.map(([l,col,n])=>`<div class="dk-cr"><div class="dk-cl">${esc(l)}</div><div class="dk-ct"><div class="dk-cf" style="width:${n/m2*100}%;background:${col}"></div></div><div class="dk-cn">${n} · ${Math.round(n/all*100)}%</div></div>`).join('')}</div>`;
  }
  return h+'</div>';
}
function renderDeck(pb){
  const body=$('#dkBody'),V=view(),zones=[['main','Deck'],...(G.extraZones||[]).map(z=>[z.k,z.label]),['side',ZL.side],['maybe',ZL.maybe]];
  let h=`<div class="swd-chips dk-views">${[['list','☰ Liste'],['grid','▦ Images'],['text','≡ Texte']].map(([k,l])=>`<button class="${V===k?'on':''}" data-vw="${k}">${l}</button>`).join('')}</div>`;
  const ct=deckCardTags();if(DF&&!ct.includes(DF))DF=null;
  const GM=ct.length?load('cdp_dk_group','type'):'type';
  if(ct.length)h+=`<div class="swd-chips dk-ctf"><span>Trier</span><button class="${GM==='type'?'on':''}" data-gm="type">Par type</button><button class="${GM==='tag'?'on':''}" data-gm="tag">Par tag</button></div>
    <div class="swd-chips dk-ctf"><span>Voir</span><button class="${DF?'':'on'}" data-df="">Toutes</button>${ct.map(t=>`<button class="${DF===t?'on':''}" data-df="${esc(t)}">#${esc(t)}</button>`).join('')}</div>`;
  h+=`<div class="dk-dtags">${cur.tags.map(t=>`<button class="dk-tag" data-tgo>${esc(t)}</button>`).join('')}<button class="dk-tadd" data-tgo>🏷 ${cur.tags.length?'Modifier':'+ Ajouter un tag'}</button></div>`;
  h+=pb.length?`<div class="swd-prob">${pb.map(x=>`<div>⚠️ ${esc(x)}</div>`).join('')}</div>`:`<div class="swd-prob" style="background:#12301b;color:#9ef0ae">✓ Deck valide (${esc(fmt().label)})</div>`;
  const main=Object.keys(cur.zones.main).map(card).filter(Boolean),q=c=>cur.zones.main[c.u];
  if(main.length)h+=statsHtml(main,q);
  const block=(list,zk)=>{
    if(V==='grid')return `<div class="dk-grid">${list.map(c=>`<button class="dk-gc" data-zoom="${c.u}">${imgTag(c)}<b>${cur.zones[zk][c.u]}</b>${zk!=='maybe'?`<i class="dk-ownb ${ownState(c.u)[0]}">${ownState(c.u)[1]}</i>`:''}</button>`).join('')}</div>`;
    if(V==='text')return `<div class="dk-txtl">${list.map(c=>`<div class="dk-tr">${zk!=='maybe'?ownBtn(c.u):''}<b>${cur.zones[zk][c.u]}</b><span data-zoom="${c.u}">${c.c!=null&&c.c!==''?`<i>${esc(c.c)}</i>`:''}${esc(c.n)}${c.s?` <small>${esc(c.s)}</small>`:''}</span><div class="swd-pm"><button data-m="${c.u}" data-z="${zk}" data-d="-1">−</button><button data-m="${c.u}" data-z="${zk}" data-d="1">+</button></div></div>`).join('')}</div>`;
    return list.map(c=>cardRow(c,zk)).join('');
  };
  zones.forEach(([zk,zl])=>{
    const ids=Object.keys(cur.zones[zk]||{}).map(card).filter(c=>c&&(!DF||ctagsOf(c.u).includes(DF)));if(!ids.length)return;
    const qq=c=>cur.zones[zk][c.u],sorter=(a,b)=>((+a.c||0)-(+b.c||0))||a.n.localeCompare(b.n);
    if(zk==='main'&&GM==='tag'){
      ct.filter(t=>!DF||t===DF).forEach(t=>{const g=ids.filter(c=>ctagsOf(c.u).includes(t)).sort(sorter);
        if(g.length)h+=`<div class="swd-grp dk-tgrp"><span>#${esc(t)}</span><span>${g.reduce((a,c)=>a+qq(c),0)}</span></div>${block(g,zk)}`});
      const rest=ids.filter(c=>!ctagsOf(c.u).length).sort(sorter);
      if(rest.length)h+=`<div class="swd-grp"><span>Sans tag</span><span>${rest.reduce((a,c)=>a+qq(c),0)}</span></div>${block(rest,zk)}`;
    }else if(zk==='main'){
      const groups=G.groups||[['all','Cartes',()=>true]],done=new Set();
      groups.forEach(([gk,gl,fn])=>{const g=ids.filter(c=>!done.has(c.u)&&fn(c)).sort(sorter);g.forEach(c=>done.add(c.u));
        if(g.length)h+=`<div class="swd-grp"><span>${gl}</span><span>${g.reduce((a,c)=>a+qq(c),0)}</span></div>${block(g,zk)}`});
      const rest=ids.filter(c=>!done.has(c.u)).sort(sorter);
      if(rest.length)h+=`<div class="swd-grp"><span>Autres</span><span>${rest.reduce((a,c)=>a+qq(c),0)}</span></div>${block(rest,zk)}`;
    }else h+=`<div class="swd-grp ${zk==='maybe'?'dk-maybe':''}"><span>${zl}${zk==='maybe'?' · ne compte pas':''}</span><span>${sum(cur.zones[zk])}</span></div>${block(ids.sort(sorter),zk)}`;
  });
  if(!main.length)h+='<div class="empty">Ton deck est vide.<br>Touche « + Ajouter des cartes ».</div>';
  h+=`<div class="dk-addside">${fmt().side!==0?'<button data-goz="side">+ Sideboard</button>':''}<button data-goz="maybe">+ Peut-être</button></div>`;
  body.innerHTML=h;bindRows();
  body.querySelectorAll('[data-tgo]').forEach(b=>b.onclick=()=>tagModal());
  body.querySelectorAll('[data-gm]').forEach(b=>b.onclick=()=>{store('cdp_dk_group',b.dataset.gm);const y=body.scrollTop;renderEdit();body.scrollTop=y});
  body.querySelectorAll('[data-df]').forEach(b=>b.onclick=()=>{DF=b.dataset.df||null;const y=body.scrollTop;renderEdit();body.scrollTop=y});
  const sb=$('#dkStats');if(sb)sb.onclick=()=>{store('cdp_dk_stats',!load('cdp_dk_stats',true));const y=body.scrollTop;renderEdit();body.scrollTop=y};
  body.querySelectorAll('[data-vw]').forEach(b=>b.onclick=()=>{store('cdp_dk_view',b.dataset.vw);const y=body.scrollTop;renderEdit();body.scrollTop=y});
  body.querySelectorAll('[data-goz]').forEach(b=>b.onclick=()=>{addZ=b.dataset.goz;tab='add';F.slot=null;shown=60;renderEdit();body.scrollTop=0});
}
function zoom(c){
  if(!c)return;
  const z=G.zoneFor(c,cur),zs=z?[[z,z==='main'?'Deck':esc((G.extraZones||[]).find(x=>x.k===z).label)],...(fmt().side!==0?[['side',ZL.side]]:[]),['maybe',ZL.maybe+' <small>(ne compte pas)</small>']]:[];
  openModal(`<h3>${esc(c.n)}</h3><p class="m">${esc(c.s||'')}${c.s?' · ':''}${esc(c.tn||'')}${c.set?' · '+esc(c.set)+' '+esc(c.num||''):''}</p>
    ${imgTag(c,'class="swd-big"')}${c.ib?`<img class="swd-big" src="${esc(c.ib)}" alt="">`:''}
    ${c.txt?`<div class="swd-txt">${esc(c.txt)}</div>`:''}
    ${zs.map(([k,l])=>`<div class="dk-zl"><span>${l}</span><div class="swd-pm"><button data-zz="${k}" data-d="-1">−</button><b>${cur.zones[k][c.u]||0}</b><button data-zz="${k}" data-d="1">+</button></div></div>`).join('')}
    ${inDeck(c.u)?`<div class="dk-ztags"><b>🏷 Tags de la carte</b><div class="dk-tags">${ctagsOf(c.u).map(t=>`<button class="dk-tag on" data-ct="${esc(t)}">${esc(t)} ✕</button>`).join('')}${tagPool().filter(t=>!ctagsOf(c.u).includes(t)).map(t=>`<button class="dk-tag" data-ct="${esc(t)}">+ ${esc(t)}</button>`).join('')}</div>
      <div style="display:flex;gap:6px"><input class="field" id="ctIn" maxlength="24" placeholder="Nouveau tag (ex. Pioche, Anti-aggro…)" style="margin:0;flex:1"><button class="btn" id="ctAdd" style="width:auto;margin:0;padding:0 16px">+</button></div></div>`:''}
    ${needOf(c.u)?`<div class="dk-zl"><span>📦 J'en ai</span><div class="swd-pm"><button data-hv="-1">−</button><b>${haveOf(c.u)}/${needOf(c.u)}</b><button data-hv="1">+</button></div></div>`:''}
    ${G.printings&&inDeck(c.u)?'<button class="btn ghost" id="zArt">🎨 Choisir l\'illustration</button>':''}
    <button class="btn ghost" id="zCover">${cur.cover===c.u?'⭐ Image du deck':'☆ Utiliser comme image du deck'}</button>
    <button class="btn ghost" id="zClose">Fermer</button>`);
  const za=$('#zArt');if(za)za.onclick=()=>artPicker(c);
  const reZ=()=>{const y=$('#dkBody').scrollTop;renderEdit();$('#dkBody').scrollTop=y;const m=$('#modal');const my=m?m.scrollTop:0;zoom(c);if($('#modal'))$('#modal').scrollTop=my};
  document.querySelectorAll('#modal [data-ct]').forEach(b=>b.onclick=()=>{const t=b.dataset.ct;setCtag(c.u,t,!ctagsOf(c.u).includes(t));reZ()});
  const ctAdd=()=>{const i=$('#ctIn'),t=i&&i.value.trim();if(!t)return;const ex=tagPool().find(x=>norm(x)===norm(t));setCtag(c.u,ex||t,true);reZ()};
  if($('#ctAdd')){$('#ctAdd').onclick=ctAdd;$('#ctIn').onkeydown=e=>{if(e.key==='Enter')ctAdd()}}
  document.querySelectorAll('#modal [data-hv]').forEach(b=>b.onclick=()=>{const n=Math.max(0,Math.min(needOf(c.u),haveOf(c.u)+ +b.dataset.hv));if(n)cur.have[c.u]=n;else delete cur.have[c.u];touch();const y=$('#dkBody').scrollTop;renderEdit();$('#dkBody').scrollTop=y;zoom(c)});
  $('#zCover').onclick=()=>{cur.cover=cur.cover===c.u?null:c.u;touch();toast(cur.cover?'⭐ Image du deck choisie':'Image du deck automatique',1600);zoom(c)};
  document.querySelectorAll('#modal [data-zz]').forEach(b=>b.onclick=()=>{
    const zk=b.dataset.zz,d=+b.dataset.d,zo=cur.zones[zk],n=(zo[c.u]||0)+d;
    if(d>0&&zk!=='maybe'){const mx=G.maxCopies?G.maxCopies(c,cur,ctx()):null;if(mx!=null&&copiesOf(c)>=mx){toast(`${mx} exemplaire${mx>1?'s':''} maximum`,1800);return}}
    if(n<=0)delete zo[c.u];else zo[c.u]=n;
    touch();vibrate(6);const y=$('#dkBody').scrollTop;renderEdit();$('#dkBody').scrollTop=y;zoom(c);
  });
  $('#zClose').onclick=closeModal;
}
/* ---------- Choix de l'illustration (Magic) ---------- */
const inDeck=u=>Object.values(cur.slots).some(a=>a.includes(u))||Object.values(cur.zones).some(z=>z[u]);
async function artPicker(c){
  openModal(`<h3>🎨 ${esc(c.n)}</h3><p class="m">Chargement des illustrations…</p><div class="dk-load">⏳</div><button class="btn ghost" id="aClose">Annuler</button>`);
  $('#aClose').onclick=()=>zoom(c);
  let list;
  try{list=await G.printings(c)}catch(e){
    openModal(`<h3>🎨 ${esc(c.n)}</h3><div class="empty">Impossible de charger les illustrations.<br>Vérifie ta connexion.</div><button class="btn ghost" id="aClose">Retour</button>`);
    $('#aClose').onclick=()=>zoom(c);return;
  }
  if(!document.getElementById('aClose'))return;
  if(!list.some(x=>x.u===c.u))list.unshift(c);
  openModal(`<h3>🎨 ${esc(c.n)}</h3><p class="m">${list.length} illustration${list.length>1?'s':''} · touche celle que tu veux</p>
    <div class="dk-arts">${list.map(x=>`<button class="${x.u===c.u?'on':''}" data-art="${x.u}"><img src="${esc(x.im)}" alt="" loading="lazy"><span>${esc(x.set)} ${esc(x.num||'')}${x.lang&&x.lang!=='en'?' · '+esc(x.lang.toUpperCase()):''}<small>${esc(x.setName||'')}</small></span></button>`).join('')}</div>
    <button class="btn ghost" id="aClose">Retour</button>`);
  $('#aClose').onclick=()=>zoom(c);
  document.querySelectorAll('#modal [data-art]').forEach(b=>b.onclick=()=>{
    const n=list.find(x=>x.u===b.dataset.art);if(!n||n.u===c.u){zoom(c);return}
    remember(n);swapPrint(c.u,n.u);touch();renderEdit();toast('🎨 Illustration changée',1500);zoom(n);
  });
}
function swapPrint(a,b){
  Object.values(cur.slots).forEach(arr=>arr.forEach((u,i)=>{if(u===a)arr[i]=b}));
  Object.values(cur.zones).forEach(z=>{if(z[a]){z[b]=(z[b]||0)+z[a];delete z[a]}});
  if(cur.cover===a)cur.cover=b;
  if(cur.ctags&&cur.ctags[a]){cur.ctags[b]=[...new Set([...(cur.ctags[b]||[]),...cur.ctags[a]])];delete cur.ctags[a]}
  if(cur.have&&cur.have[a]){cur.have[b]=(cur.have[b]||0)+cur.have[a];delete cur.have[a]}
}
/* ---------- Tags des cartes (dans un deck) ---------- */
const ctagsOf=u=>(cur.ctags&&cur.ctags[u])||[];
function tagPool(){const s=new Set();st().decks.forEach(d=>{(d.tags||[]).forEach(t=>s.add(t));Object.values(d.ctags||{}).forEach(a=>a.forEach(t=>s.add(t)))});return [...s].sort((a,b)=>COLL.compare(a,b))}
function deckCardTags(){const s=new Set();Object.values(cur.ctags||{}).forEach(a=>a.forEach(t=>s.add(t)));return [...s].sort((a,b)=>COLL.compare(a,b))}
function setCtag(u,t,on){const a=(cur.ctags[u]=cur.ctags[u]||[]),i=a.indexOf(t);if(on&&i<0)a.push(t);if(!on&&i>=0)a.splice(i,1);if(!a.length)delete cur.ctags[u];touch()}
/* ---------- Tags (aussi depuis « Mon deck ») ---------- */
function tagModal(back){
  const draw=()=>{
    const others=[...new Set(st().decks.flatMap(d=>d.tags||[]))].filter(t=>!cur.tags.includes(t));
    openModal(`<h3>🏷 Tags du deck</h3><p class="m">Touche un tag pour l'ajouter ou l'enlever.</p>
      <div class="dk-tags">${cur.tags.map(t=>`<button class="dk-tag on" data-tg="${esc(t)}">${esc(t)} ✕</button>`).join('')}${others.map(t=>`<button class="dk-tag" data-tg="${esc(t)}">+ ${esc(t)}</button>`).join('')||(cur.tags.length?'':'<span class="note" style="margin:0">Aucun tag pour l\'instant.</span>')}</div>
      <div style="display:flex;gap:6px;margin-bottom:10px"><input class="field" id="tgIn" maxlength="24" placeholder="Nouveau tag (ex. Tournoi, Fun…)" style="margin:0;flex:1"><button class="btn" id="tgAdd" style="width:auto;margin:0;padding:0 16px">+</button></div>
      <button class="btn ghost" id="tgOk">OK</button>`);
    document.querySelectorAll('#modal [data-tg]').forEach(b=>b.onclick=()=>{const t=b.dataset.tg,i=cur.tags.indexOf(t);if(i>=0)cur.tags.splice(i,1);else cur.tags.push(t);touch();draw()});
    const add=()=>{const t=$('#tgIn').value.trim();if(!t)return;if(!cur.tags.some(x=>norm(x)===norm(t)))cur.tags.push(t);touch();draw()};
    $('#tgAdd').onclick=add;$('#tgIn').onkeydown=e=>{if(e.key==='Enter')add()};
    $('#tgOk').onclick=()=>{closeModal();renderEdit();if(back)back()};
  };
  draw();
}
function deckText(){
  const line=(n,c)=>`${n} ${c.n}${c.s?' - '+c.s:''}${c.set?` (${c.set}${c.num?' '+c.num:''})`:''}`;
  let t=`${cur.name}\nFormat : ${fmt().label}\n`;
  activeSlots().forEach(x=>{const a=cur.slots[x.k].map(card).filter(Boolean);if(a.length)t+=`\n${x.label}\n`+a.map(c=>line(1,c)).join('\n')+'\n'});
  [['main','Deck'],...(G.extraZones||[]).map(z=>[z.k,z.label]),['side','Sideboard'],['maybe','Maybeboard']].forEach(([zk,zl])=>{const z=cur.zones[zk]||{};if(sum(z))t+=`\n${zl} (${sum(z)})\n`+Object.entries(z).map(([u,n])=>card(u)&&line(n,card(u))).filter(Boolean).join('\n')+'\n'});
  return t.trim();
}
function deckMenu(){
  openModal(`<h3>Options du deck</h3>
    <h2 style="margin-top:6px">Format</h2>
    <div class="dk-fmts">${Object.entries(G.formats).map(([k,v])=>`<button class="fmt ${cur.format===k?'on':''}" data-fm="${k}"><b>${esc(v.label)}</b><small>${esc(v.desc)}</small></button>`).join('')}</div>
    <h2>Tags</h2>
    <div class="dk-tags" id="dTags"></div>
    <div style="display:flex;gap:6px;margin-bottom:10px"><input class="field" id="dTagIn" maxlength="24" placeholder="Nouveau tag (ex. Tournoi, Fun…)" style="margin:0;flex:1"><button class="btn" id="dTagAdd" style="width:auto;margin:0;padding:0 16px">+</button></div>
    <button class="btn ghost" id="dCover">🖼 Choisir l'image du deck</button>
    <button class="btn ghost" id="dTxt">📤 Exporter la liste</button>
    <button class="btn ghost" id="dImp">📥 Importer une liste (remplace le deck)</button>
    <button class="btn ghost" id="dDup">⧉ Dupliquer le deck</button>
    <button class="btn red" id="dDel">🗑 Supprimer le deck</button>
    <button class="btn ghost" id="dClose">Fermer</button>`);
  const drawTags=()=>{
    const others=[...new Set(st().decks.flatMap(d=>d.tags||[]))].filter(t=>!cur.tags.includes(t));
    $('#dTags').innerHTML=cur.tags.map(t=>`<button class="dk-tag on" data-tg="${esc(t)}">${esc(t)} ✕</button>`).join('')+others.map(t=>`<button class="dk-tag" data-tg="${esc(t)}">+ ${esc(t)}</button>`).join('')||'<span class="note" style="margin:0">Aucun tag pour l\'instant.</span>';
    document.querySelectorAll('#dTags [data-tg]').forEach(b=>b.onclick=()=>{const t=b.dataset.tg,i=cur.tags.indexOf(t);if(i>=0)cur.tags.splice(i,1);else cur.tags.push(t);touch();drawTags()});
  };
  drawTags();
  const addTag=()=>{const t=$('#dTagIn').value.trim();if(!t)return;if(!cur.tags.some(x=>norm(x)===norm(t)))cur.tags.push(t);$('#dTagIn').value='';touch();drawTags()};
  $('#dTagAdd').onclick=addTag;$('#dTagIn').onkeydown=e=>{if(e.key==='Enter')addTag()};
  document.querySelectorAll('#modal [data-fm]').forEach(b=>b.onclick=()=>{cur.format=b.dataset.fm;fixDeck(cur);touch();closeModal();res.key='';renderEdit()});
  $('#dTxt').onclick=()=>deckIO.exportModal('Exporter la liste',G.exportText?G.exportText(cur,ctx()):deckText(),G.exportHelp||'');
  $('#dCover').onclick=()=>deckShared.coverPicker([...Object.values(cur.slots).flat(),...Object.values(cur.zones).flatMap(z=>Object.keys(z))].map(card),cur.cover,u=>{cur.cover=u;touch()});
  $('#dImp').onclick=()=>importInto(cur,false);
  $('#dDup').onclick=()=>{const d=JSON.parse(JSON.stringify(cur));d.id=Date.now().toString(36);d.name+=' (copie)';st().decks.unshift(d);saveDecks();closeModal();openDeck(d.id)};
  $('#dDel').onclick=()=>{
    openModal(`<h3>Supprimer « ${esc(cur.name)} » ?</h3><p class="m">Ce deck sera effacé définitivement.</p>
      <button class="btn red" id="dYes">Supprimer</button><button class="btn ghost" id="dNo">Annuler</button>`);
    $('#dYes').onclick=()=>{const s=st();s.decks=s.decks.filter(d=>d!==cur);saveDecks();cur=null;closeModal();show('dkList')};
    $('#dNo').onclick=closeModal;
  };
  $('#dClose').onclick=closeModal;
}

/* ---------- Branchement ---------- */
window.deckCore={
  register(g){GAMES[g.id]=g},
  getJson,norm,
  openHub(){ensure();show('deckHub')},
  onShow(id){if(id==='deckHub')renderHub();if(id==='dkList'&&G)renderList()},
  back(){
    if(current==='dkEdit'){cur=null;show('dkList');return true}
    if(current==='dkList'){show('deckHub');return true}
    if(current==='deckHub'){show('home');return true}
    return false;
  },
  test:{open:openGame,get state(){return st()},problems:d=>problems(d)}
};
})();
