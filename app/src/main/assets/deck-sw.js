/* ============================================================
   Constructeur de deck — Star Wars: Unlimited (version test)
   Cartes : base officielle starwarsunlimited.com (en français)
   ============================================================ */
"use strict";
(function(){

const SWD_API='https://admin.starwarsunlimited.com/api/card-list?locale=fr&filters[variantOf][id][$null]=true&pagination[pageSize]=100&pagination[page]=';
/* Rotation Premier : un groupe de 3 extensions sort chaque année en mars.
   La liste reste modifiable dans l'appli (écran « Rotation »). */
const SWD_ROTATIONS=[
  {date:'2026-03-13',label:'Mars 2026',sets:['SOR','SHD','TWI']},
  {date:'2027-03-01',label:'Mars 2027',sets:['JTL','LOF','SEC']}
];
const SWD_RULES={main:50,side:10,copies:3};
const SWD_FORMATS={
  premier:{label:'Premier',desc:'1 leader · 50 cartes · 3 ex. · avec rotation',main:50,side:10,copies:3,leaders:1},
  eternal:{label:'Eternal',desc:'1 leader · 50 cartes · 3 ex. · toutes les cartes',main:50,side:10,copies:3,leaders:1},
  twin:{label:'Twin Suns',desc:'Multijoueur · 2 leaders · 80 cartes · 1 ex.',main:80,side:0,copies:1,leaders:2}
};
const FM=d=>SWD_FORMATS[(d||cur).format]||SWD_FORMATS.premier;
const leadersOf=d=>[d.leader,d.leader2].filter(Boolean);
const SWD_TYPES=[['all','Tout'],['Leader','Leaders'],['Base','Bases'],['Unit','Unités'],['Upgrade','Améliorations'],['Event','Événements']];
const SWD_ASPECTS=[['Vigilance','#4073d4'],['Command','#3c9a4f'],['Aggression','#d03b3b'],['Cunning','#e0b93a'],['Heroism','#e9e9ee'],['Villainy','#1b1b1f']];
const SWD_ASPECT_FR={Vigilance:'Vigilance',Command:'Commandement',Aggression:'Agressivité',Cunning:'Ruse',Heroism:'Héroïsme',Villainy:'Infamie'};

let cards=[],byUid={},byKey={},sets=[];
let decks=load('cdp_sw_decks',[]);
let cur=null,tab='deck',q='',fType='all',fAspect=null,fCost=null,shown=60,swdBack='home';

/* ---------- Données ---------- */
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const keyOf=c=>norm(c.n)+'|'+norm(c.s);
function img(a,size){
  const d=a&&a.data&&a.data.attributes;if(!d)return '';
  const f=d.formats||{};return (f[size]&&f[size].url)||(f.card&&f.card.url)||d.url||'';
}
/* Garde uniquement ce dont le constructeur a besoin */
function trim(it){
  const a=it.attributes||it,rel=(k)=>(a[k]&&a[k].data)||null;
  const asp=(rel('aspects')||[]).map(x=>x.attributes.englishName);
  (rel('aspectDuplicates')||[]).forEach(x=>asp.push(x.attributes.englishName));
  const t=rel('type'),x=rel('expansion'),r=rel('rarity');
  return {u:String(a.cardUid||a.cardId||it.id),n:a.title||'',s:a.subtitle||'',c:a.cost,p:a.power,h:a.hp,
    t:t?t.attributes.value:'',tn:t?t.attributes.name:'',a:asp,
    tr:(rel('traits')||[]).map(v=>v.attributes.name),ar:(rel('arenas')||[]).map(v=>v.attributes.name),
    x:x?x.attributes.code:'',xn:x?x.attributes.name:'',xs:x?x.attributes.sortValue:0,num:a.cardNumber,
    en:((((a.localizations||{}).data||[]).find(l=>l.attributes&&l.attributes.locale==='en')||{}).attributes||{}).title||'',
    ens:((((a.localizations||{}).data||[]).find(l=>l.attributes&&l.attributes.locale==='en')||{}).attributes||{}).subtitle||'',
    r:r?r.attributes.character:'',uq:!!a.unique,
    txt:[a.text,a.deployBox,a.epicAction].filter(Boolean).join('\n'),
    im:img(a.artFront,'xsmall'),ib:img(a.artBack,'xsmall'),big:img(a.artFront,'card'),hz:!!a.artFrontHorizontal};
}
function index(){
  byUid={};byKey={};const xs={};
  cards.forEach(c=>{byUid[c.u]=c;(byKey[keyOf(c)]=byKey[keyOf(c)]||[]).push(c);xs[c.x]=xs[c.x]||{code:c.x,name:c.xn,sort:c.xs}});
  sets=Object.values(xs).sort((a,b)=>a.sort-b.sort);
}
async function loadCache(){
  const o=await cardDB.get('cdp_sw_cards');if(o){cards=o.cards||[];index();return o.date}
  return null;
}
async function saveCache(){if(!await cardDB.set('cdp_sw_cards',{date:Date.now(),cards}))toast('Mémoire pleine : impossible de garder les cartes hors connexion.',3500)}

/* Téléchargement par la partie Android (le site bloque les appels directs depuis une page) */
function getJson(url){
  return new Promise((res,rej)=>{
    if(window.AndroidApp&&AndroidApp.fetchStart){
      const id=AndroidApp.fetchStart(url);
      const poll=()=>{const r=AndroidApp.fetchResult(id);
        if(r==null)return setTimeout(poll,150);
        if(r.startsWith('ERR:'))return rej(new Error(r.slice(4)));
        try{res(JSON.parse(r))}catch(e){rej(e)}};
      poll();
    }else fetch(url).then(r=>r.json()).then(res,rej);
  });
}
window.swdGetJson=getJson;
window.swdGetText=function(url){return new Promise((res,rej)=>{
  if(window.AndroidApp&&AndroidApp.fetchStart){const id=AndroidApp.fetchStart(url);
    const poll=()=>{const r=AndroidApp.fetchResult(id);if(r==null)return setTimeout(poll,150);
      if(r.startsWith('ERR:'))return rej(new Error(r.slice(4)));res(r)};poll();}
  else fetch(url).then(r=>r.text()).then(res,rej);});}; /* remplaçable pour les tests */
/* Envoi POST (JSON) par la partie Android */
window.swdPostJson=function(url,body){
  return new Promise((res,rej)=>{
    if(window.AndroidApp&&AndroidApp.fetchPostStart){
      const id=AndroidApp.fetchPostStart(url,JSON.stringify(body));
      const poll=()=>{const r=AndroidApp.fetchResult(id);
        if(r==null)return setTimeout(poll,150);
        if(r.startsWith('ERR:'))return rej(new Error(r.slice(4)));
        try{res(JSON.parse(r))}catch(e){rej(e)}};
      poll();
    }else fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(r=>r.json()).then(res,rej);
  });
};
let downloading=false;
async function download(){
  if(downloading)return;downloading=true;
  const bar=document.getElementById('swdProg');
  try{
    let page=1,pages=1;const out=[];
    do{
      const j=await window.swdGetJson(SWD_API+page);
      pages=(j.meta&&j.meta.pagination&&j.meta.pagination.pageCount)||1;
      (j.data||[]).forEach(it=>{const c=trim(it);if(c.t&&!/token/i.test(c.t))out.push(c)});
      if(bar)bar.innerHTML=`<div class="swd-bar"><i style="width:${Math.round(page/pages*100)}%"></i></div><p class="note">Téléchargement des cartes… ${page}/${pages}</p>`;
      page++;
    }while(page<=pages);
    cards=out;index();saveCache();toast(`✅ ${cards.length} cartes téléchargées`,2200);
  }catch(e){
    toast('Téléchargement impossible<br><small style="color:var(--muted);font-weight:600">Vérifie ta connexion internet.</small>',3500);
  }
  downloading=false;renderList();
}

/* ---------- Rotation ---------- */
function rotated(){
  const ov=load('cdp_sw_rotation',null);if(ov)return ov;
  const today=new Date().toISOString().slice(0,10),r=[];
  SWD_ROTATIONS.forEach(x=>{if(today>=x.date)r.push(...x.sets)});
  return r;
}
/* Légal en Premier si au moins une impression de la carte est dans une extension non sortie de rotation */
function legal(c,format){
  if(format!=='premier')return true;
  const rot=rotated();
  return (byKey[keyOf(c)]||[c]).some(v=>!rot.includes(v.x));
}

/* ---------- Decks ---------- */
const saveDecks=()=>store('cdp_sw_decks',decks);
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
function newDeck(){
  pickFormat(SWD_FORMATS,'premier',f=>newDeck2(f));
}
function newDeck2(fmt){
  const d={id:Date.now().toString(36),name:'Nouveau deck',format:fmt,leader:null,base:null,main:{},side:{},updated:Date.now()};
  decks.unshift(d);saveDecks();openDeck(d.id);
}
/* ---------- Import / export ---------- */
const pad3=n=>String(n).padStart(3,'0');
function importInto(d,isNew){
  deckIO.importModal({title:isNew?'Importer une liste':'Importer (remplace le deck)',
    help:'SWUDB, Melee, SW-Unlimited-DB : Exporter → Copier en texte. Les noms anglais ou français et les codes « SOR_010 » marchent.',
    placeholder:'Leader\n1 Luke Skywalker - Faithful Friend\nBase\n1 Echo Base\nDeck\n3 Battlefield Marine',
    async onImport(text){
      const entries=deckIO.parse(text);if(!entries.length)throw new Error('liste vide');
      const idx=deckIO.index(cards,c=>[c.x+' '+pad3(c.num),c.en&&c.en+' '+c.ens,c.n+' '+c.s,c.en,c.n].filter(Boolean));
      d.leader=null;d.leader2=null;d.base=null;d.main={};d.side={};
      const added=[],missing=[],twin=SWD_FORMATS[d.format].leaders===2;
      entries.forEach(e=>{
        const c=deckIO.find(idx,e,x=>x.set&&x.num?[x.set+' '+pad3(x.num)]:[]);
        if(!c){missing.push(e);return}
        if(c.t==='Leader'){if(!d.leader)d.leader=c.u;else if(twin&&!d.leader2&&d.leader!==c.u)d.leader2=c.u}
        else if(c.t==='Base')d.base=c.u;
        else{const z=deckIO.isSide(e.section)?d.side:d.main;z[c.u]=(z[c.u]||0)+e.qty}
        added.push(e.qty);
      });
      if(isNew)decks.unshift(d);
      d.updated=Date.now();saveDecks();closeModal();
      if(isNew)openDeck(d.id);else renderEdit();
      deckIO.report(added,missing);
    }});
}
function exportText(d){
  const nm=c=>(c.en||c.n)+((c.en?c.ens:c.s)?' - '+(c.en?c.ens:c.s):'');
  const z=o=>Object.entries(o).map(([u,n])=>byUid[u]&&`${n} ${nm(byUid[u])}`).filter(Boolean).join('\n');
  const Ls=leadersOf(d).map(u=>byUid[u]).filter(Boolean),B=byUid[d.base];
  let t=`Leader\n${Ls.map(c=>'1 '+nm(c)).join('\n')}\n\nBase\n${B?'1 '+nm(B):''}\n\nDeck\n${z(d.main)}`;
  if(sum(d.side))t+='\n\nSideboard\n'+z(d.side);
  return t;
}
function copiesOf(c){
  let n=0;const k=keyOf(c);
  for(const part of [cur.main,cur.side])for(const u in part){const v=byUid[u];if(v&&keyOf(v)===k)n+=part[u]}
  return n;
}
function problems(d){
  const p=[];
  const fm=FM(d),Ls=leadersOf(d).map(u=>byUid[u]).filter(Boolean);
  if(Ls.length<fm.leaders)p.push(fm.leaders===2?`Choisis 2 leaders (${Ls.length}/2)`:'Choisis 1 leader');
  if(fm.leaders===2&&Ls.length===2&&!['Heroism','Villainy'].some(a=>Ls.every(L=>L.a.includes(a))))p.push('Les 2 leaders doivent partager Héroïsme ou Infamie');
  if(!d.base)p.push('Choisis 1 base');
  const m=sum(d.main),s=sum(d.side);
  if(m<fm.main)p.push(`Deck principal : ${m}/${fm.main} cartes minimum`);
  if(s>fm.side)p.push(fm.side?`Réserve : ${s}/${fm.side} cartes maximum`:'Pas de réserve dans ce format');
  const counts={};
  for(const part of [d.main,d.side])for(const u in part){const c=byUid[u];if(c){const k=keyOf(c);counts[k]=(counts[k]||0)+part[u]}}
  Object.entries(counts).forEach(([k,n])=>{if(n>fm.copies){const c=byKey[k][0];p.push(`${c.n} : ${n} exemplaires (max ${fm.copies})`)}});
  const ill=new Set();
  [d.leader,d.leader2,d.base,...Object.keys(d.main),...Object.keys(d.side)].forEach(u=>{const c=byUid[u];if(c&&!legal(c,d.format))ill.add(c.n)});
  if(ill.size)p.push(`Hors rotation (Premier) : ${[...ill].join(', ')}`);
  return p;
}
/* Pénalité d'aspect : +2 ressources par aspect non couvert par le leader et la base */
function penalty(c){
  if(!cur||c.t==='Leader'||c.t==='Base')return 0;
  const have={};[cur.leader,cur.leader2,cur.base].forEach(u=>{const v=byUid[u];if(v)v.a.forEach(a=>have[a]=(have[a]||0)+1)});
  const need={};c.a.forEach(a=>need[a]=(need[a]||0)+1);
  let miss=0;for(const a in need)miss+=Math.max(0,need[a]-(have[a]||0));
  return miss*2;
}

/* ---------- Écrans ---------- */
function ensureScreens(){
  if(document.getElementById('swdList'))return;
  const html=`
<section class="screen" id="swdList">
  <div class="top"><button class="back" id="swdListBack">‹</button><b style="font-size:18px">Decks Star Wars <small style="color:var(--gold)">TEST</small></b></div>
  <div class="scroll" style="padding-top:4px" id="swdListBody"></div>
  <button class="cta" id="swdNew">+ Nouveau deck</button>
</section>
<section class="screen" id="swdEdit">
  <div class="top"><button class="back" id="swdEditBack">‹</button><input class="field swd-name" id="swdName" maxlength="40"><button class="back" id="swdMore" aria-label="Options">⋯</button></div>
  <div class="swd-head" id="swdHead"></div>
  <div class="swd-tabs"><button data-tab="deck">Mon deck</button><button data-tab="add">+ Ajouter des cartes</button></div>
  <div class="scroll" style="padding-top:8px" id="swdBody"></div>
</section>`;
  document.body.insertAdjacentHTML('beforeend',html);
  injectCss();
  $('#swdListBack').onclick=()=>show(swdBack);
  $('#swdEditBack').onclick=()=>{cur=null;show('swdList')};
  $('#swdNew').onclick=()=>{if(!cards.length){toast('Télécharge d\'abord les cartes.',2500);return}newDeck()};
  $('#swdName').oninput=e=>{cur.name=e.target.value;touch()};
  $('#swdMore').onclick=deckMenu;
  document.querySelectorAll('#swdEdit .swd-tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;shown=60;renderEdit()});
}
/* Choix du format (commun aux constructeurs de deck) */
function pickFormat(formats,current,onPick){
  openModal(`<h3>Choisis le format</h3><p class="m">Les règles du deck (nombre de cartes, exemplaires, cartes autorisées) s'adaptent au format. Tu peux le changer plus tard.</p>
    <div class="dk-fmts">${Object.entries(formats).map(([k,v])=>`<button class="fmt ${k===current?'on':''}" data-pf="${k}"><b>${esc(v.label)}</b><small>${esc(v.desc||'')}</small></button>`).join('')}</div>
    <button class="btn ghost" id="pfNo">Annuler</button>`);
  document.querySelectorAll('#modal [data-pf]').forEach(b=>b.onclick=()=>{closeModal();onPick(b.dataset.pf)});
  $('#pfNo').onclick=closeModal;
}
/* Styles et fenêtre de zoom communs aux constructeurs de deck */
let cssDone=false;
function injectCss(){
  if(cssDone)return;cssDone=true;
  document.body.insertAdjacentHTML('beforeend','<div id="swdPeek"></div>');
  /* Fermeture : un toucher après avoir relâché le doigt (pas le relâchement lui-même) */
  $('#swdPeek').addEventListener('click',e=>{e.stopPropagation();if(peekOn&&peekRel&&Date.now()-peekRel>350)peekHide()});
  const css=document.createElement('style');css.textContent=`
.swd-bar{height:8px;border-radius:6px;background:var(--panel2);overflow:hidden;margin-top:8px}.swd-bar i{display:block;height:100%;background:var(--gold);transition:width .2s}
.swd-deck{display:flex;align-items:center;gap:12px;width:100%;padding:12px;border-radius:14px;background:var(--panel);margin-bottom:8px;text-align:left}
.swd-deck img{width:70px;height:98px;object-fit:cover;object-position:top;border-radius:7px;flex:none;background:var(--panel2);box-shadow:0 3px 10px rgba(0,0,0,.4)}
.swd-deck img.hz{width:98px;height:70px}
.swd-deck b{display:block;font-size:16px}.swd-deck small{color:var(--muted);font-size:12.5px}
.swd-ok{color:#7ee08f}.swd-ko{color:#ffb15c}
.swd-name{flex:1;padding:9px 12px;font-weight:800;font-size:17px}
.swd-head{padding:6px 14px 0}
.swd-lb{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.swd-slot{position:relative;border-radius:12px;overflow:hidden;background:var(--panel);aspect-ratio:7/5;display:grid;place-items:center;color:var(--muted);font-weight:700;font-size:13px;text-align:center;padding:4px}
.swd-slot img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.swd-slot span{position:absolute;left:0;right:0;bottom:0;padding:14px 6px 4px;background:linear-gradient(transparent,rgba(0,0,0,.85));color:#fff;font-size:11.5px;text-align:left}
.swd-stat{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}
.swd-stat span{padding:5px 10px;border-radius:20px;background:var(--panel);font-weight:800;font-size:13px}
.swd-stat .g{color:#7ee08f}.swd-stat .w{color:#ffb15c}
.swd-tabs{display:flex;gap:8px;padding:10px 14px 0}
.swd-tabs button{flex:1;padding:11px;border-radius:12px;background:var(--panel);font-weight:800;font-size:14px;border:2px solid transparent}
.swd-tabs button.on{border-color:var(--gold);color:var(--gold);background:#272114}
.swd-search{position:sticky;top:-8px;z-index:2;background:var(--bg);padding:6px 0 8px}
.swd-chips{display:flex;gap:6px;overflow-x:auto;padding:6px 0;scrollbar-width:none}.swd-chips::-webkit-scrollbar{display:none}
.swd-chips button{flex:none;padding:7px 11px;border-radius:20px;background:var(--panel);font-weight:700;font-size:13px;border:2px solid transparent}
.swd-chips button.on{border-color:var(--gold);color:var(--gold)}
.swd-adot{width:16px;height:16px;border-radius:50%;display:inline-block;box-shadow:0 0 0 1.5px rgba(255,255,255,.5);vertical-align:-3px}
.swd-row{display:flex;align-items:center;gap:10px;padding:8px;border-radius:12px;background:var(--panel);margin-bottom:6px}
.swd-row.ill{outline:2px solid #c9434a}
.swd-row img{width:50px;height:50px;object-fit:cover;object-position:top;border-radius:8px;flex:none;background:var(--panel2)}
.swd-row .i{flex:1;min-width:0}
.swd-row .i b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.swd-row .i small{display:block;color:var(--muted);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.swd-cost{width:28px;height:28px;border-radius:50%;background:#e8b84a;color:#1b1407;font-weight:900;display:grid;place-items:center;flex:none;font-size:14px}
.swd-tag{font-size:10.5px;font-weight:800;padding:2px 6px;border-radius:8px;margin-left:4px;vertical-align:1px}
.swd-tag.rot{background:#c9434a;color:#fff}.swd-tag.pen{background:#3a2f12;color:#f3d27e}
.swd-pm{display:flex;align-items:center;gap:4px;flex:none}
.swd-pm button{width:36px;height:36px;border-radius:10px;background:#2b2f3b;font-size:20px;font-weight:900}
.swd-pm b{min-width:18px;text-align:center;font-size:16px}
.swd-pick{padding:9px 12px;border-radius:10px;background:var(--gold);color:#1b1407;font-weight:800;font-size:13px;flex:none}
.swd-pick.on{background:#2e9150;color:#fff}
.swd-grp{font-size:12px;font-weight:800;color:var(--gold);letter-spacing:1px;text-transform:uppercase;margin:14px 0 6px;display:flex;justify-content:space-between}
.swd-curve{display:flex;align-items:flex-end;gap:5px;height:90px;padding:8px;border-radius:12px;background:var(--panel)}
.swd-curve div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-size:11px;font-weight:700;color:var(--muted)}
.swd-curve i{display:block;width:100%;background:var(--gold);border-radius:4px 4px 0 0;min-height:2px}
.swd-prob{padding:10px 12px;border-radius:12px;background:#2a1d10;color:#ffcf8a;font-size:13px;margin-top:8px}
.swd-prob div{margin:2px 0}
.swd-big{width:100%;border-radius:14px;display:block;margin:6px 0}
.swd-txt{white-space:pre-line;font-size:14px;color:#d8d8e0;background:var(--panel2);padding:10px;border-radius:12px}
.swd-set{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:12px;background:var(--panel2);margin-top:6px;width:100%;text-align:left}
.swd-set span{flex:1;font-weight:700}.swd-set small{color:var(--muted)}
#swdPeek{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.82);display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;pointer-events:none}
#swdPeek.show{pointer-events:auto}
#swdPeek b::after{content:'Touche pour fermer';display:block;margin-top:6px;font-size:12px;font-weight:600;color:rgba(255,255,255,.55)}
#swdPeek.show{display:flex;animation:swdpk .12s ease-out}
@keyframes swdpk{from{opacity:0;transform:scale(.94)}}
#swdPeek img{max-width:94vw;max-height:78vh;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.7)}
#swdPeek img.two{max-height:42vh}
#swdPeek b{color:#fff;font-size:15px;text-align:center}
.swd-row img,.swd-slot img,.swd-big{-webkit-touch-callout:none;-webkit-user-drag:none}
.dk-fmts{display:flex;flex-direction:column;gap:8px}
.dk-fmts .fmt{width:100%}
.dk-fmt{padding:5px 10px;border-radius:20px;background:#272114;color:var(--gold);font-weight:800;font-size:13px;border:1.5px solid var(--gold)}
.dk-covers{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-height:58vh;overflow:auto;padding:2px}
.dk-covers button{position:relative;border-radius:10px;overflow:hidden;aspect-ratio:5/7;background:var(--panel2);border:3px solid transparent;padding:0}
.dk-covers button.on{border-color:var(--gold)}
.dk-covers img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.dk-covers span{position:absolute;left:0;right:0;bottom:0;padding:10px 4px 3px;background:linear-gradient(transparent,rgba(0,0,0,.85));color:#fff;font-size:10.5px;font-weight:700;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dk-cols{display:flex;flex-wrap:wrap;gap:4px;margin:3px 0 2px}
.dk-cols span{display:inline-flex;align-items:center;gap:4px;padding:2px 7px 2px 3px;border-radius:12px;background:rgba(255,255,255,.07);font-size:11.5px;font-weight:700;color:#d8d8e0}
.dk-cols i{width:12px;height:12px;border-radius:50%;display:inline-block;box-shadow:0 0 0 1px rgba(255,255,255,.45)}
textarea.field{min-height:200px;font-family:monospace;font-size:13px}
`;
  document.head.appendChild(css);
}

/* Liste des decks */
function renderList(){
  if(current!=='swdList')return;
  const date=load('cdp_sw_cards_date',null);
  const rot=rotated(),hasData=cards.length>0;
  $('#swdListBody').innerHTML=`
    <p class="note" style="margin-top:0">Version de test : cartes en français depuis le site officiel Star Wars: Unlimited.</p>
    <div class="toggle" style="display:block"><b>${hasData?`📦 ${cards.length} cartes disponibles hors connexion`:'📦 Aucune carte téléchargée'}</b>
      <p class="note" style="margin:4px 0 0">${hasData?'Mets à jour après la sortie d\'une nouvelle extension.':'Environ 30 à 50 Mo à télécharger une seule fois : de préférence en Wi-Fi.'}</p>
      <div id="swdProg"></div>
      <button class="btn ${hasData?'ghost':''}" id="swdDl">${hasData?'↻ Mettre à jour les cartes':'⬇ Télécharger les cartes'}</button></div>
    <button class="histbtn" id="swdRot" style="margin-top:12px">🔄 Rotation Premier<small>${rot.length?rot.join(', ')+' hors format':'aucune'}</small></button>
    <button class="histbtn" id="swdImp">📥 Importer une liste<small>SWUDB, Melee…</small></button>
    <h2>Mes decks</h2>
    ${decks.length?decks.map(d=>{const L=byUid[d.cover]||byUid[d.leader],pb=hasData?problems(d):[];
      const asp=[...new Set([d.leader,d.leader2,d.base].map(u=>byUid[u]).filter(Boolean).flatMap(c=>c.a))];
      const cols=SWD_ASPECTS.filter(([k])=>asp.includes(k)).map(([k,c])=>[SWD_ASPECT_FR[k],c]);
      return `<button class="swd-deck" data-d="${d.id}">${L?`<img src="${esc(L.im)}" alt=""${L.hz?' class="hz"':''}>`:'<img alt="">'}<span><b>${esc(d.name)}</b>${colorChips(cols)}
      <small>${FM(d).label} · ${sum(d.main)} cartes${sum(d.side)?` + ${sum(d.side)} en réserve`:''}</small><br>
      <small class="${pb.length?'swd-ko':'swd-ok'}">${pb.length?'⚠️ '+pb.length+' point'+(pb.length>1?'s':'')+' à corriger':'✓ Deck valide'}</small></span></button>`}).join('')
      :'<div class="empty">Aucun deck pour l\'instant.</div>'}`;
  $('#swdDl').onclick=download;
  $('#swdImp').onclick=()=>{if(!cards.length){toast('Télécharge d\'abord les cartes.',2500);return}
    pickFormat(SWD_FORMATS,'premier',f=>importInto({id:Date.now().toString(36),name:'Deck importé',format:f,leader:null,base:null,main:{},side:{},updated:Date.now()},true))};
  $('#swdRot').onclick=rotationModal;
  document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>openDeck(b.dataset.d));
  if(downloading)$('#swdProg').innerHTML='<p class="note">Téléchargement en cours…</p>';
}

function rotationModal(){
  if(!sets.length){toast('Télécharge d\'abord les cartes.',2500);return}
  const draw=()=>{
    const rot=rotated(),custom=!!load('cdp_sw_rotation',null);
    openModal(`<h3>🔄 Rotation Premier</h3><p class="m">En Premier, 6 extensions au maximum sont autorisées : chaque année en mars, les 3 plus anciennes sortent du format. Une carte réimprimée dans une extension encore autorisée reste jouable. En Eternal, tout est autorisé.</p>
      <p class="note" style="margin-top:0">${SWD_ROTATIONS.map(r=>`${r.label} : ${r.sets.join(', ')}`).join('<br>')}</p>
      ${sets.map(x=>`<button class="swd-set" data-x="${esc(x.code)}"><span>${esc(x.name)} <small>${esc(x.code)}</small></span><b class="${rot.includes(x.code)?'swd-ko':'swd-ok'}">${rot.includes(x.code)?'Hors format':'Premier ✓'}</b></button>`).join('')}
      <p class="note">Touche une extension pour changer son statut.</p>
      ${custom?'<button class="btn ghost" id="rotAuto">Revenir au calendrier officiel</button>':''}
      <button class="btn" id="rotOk">Terminé</button>`);
    document.querySelectorAll('#modal [data-x]').forEach(b=>b.onclick=()=>{
      const r=rotated().slice(),x=b.dataset.x,i=r.indexOf(x);if(i>=0)r.splice(i,1);else r.push(x);
      store('cdp_sw_rotation',r);draw();
    });
    const a=$('#rotAuto');if(a)a.onclick=()=>{store('cdp_sw_rotation',null);draw()};
    $('#rotOk').onclick=()=>{closeModal();if(current==='swdList')renderList();else renderEdit()};
  };
  draw();
}

/* Édition d'un deck */
function openDeck(id){cur=decks.find(d=>d.id===id);if(!cur)return;tab=(cur.leader&&cur.base)?'deck':'add';
  if(!cur.leader)fType='Leader';else if(!cur.base)fType='Base';
  show('swdEdit');$('#swdName').value=cur.name;renderEdit()}
function touch(){cur.updated=Date.now();saveDecks()}
function renderEdit(){
  if(!cur)return;
  const fm=FM(),L=byUid[cur.leader],L2=byUid[cur.leader2],B=byUid[cur.base],m=sum(cur.main),s=sum(cur.side),pb=problems(cur);
  const slot=(id,c,lbl)=>`<button class="swd-slot" id="${id}">${c?`<img src="${esc(c.im)}" alt=""><span>${esc(c.n)}</span>`:'+ '+lbl}</button>`;
  $('#swdHead').innerHTML=`<div class="swd-lb" style="grid-template-columns:repeat(${fm.leaders+1},1fr)">
      ${slot('slotL',L,'Leader')}${fm.leaders===2?slot('slotL2',L2,'Leader 2'):''}${slot('slotB',B,'Base')}</div>
    <div class="swd-stat"><span class="${m>=fm.main?'g':'w'}">🂠 ${m}/${fm.main}</span>${fm.side?`<span class="${s<=fm.side?'':'w'}">Réserve ${s}/${fm.side}</span>`:''}
      <button class="dk-fmt" id="swdFmt">${fm.label} ▾</button><span class="${pb.length?'w':'g'}">${pb.length?'⚠️ '+pb.length:'✓ Valide'}</span></div>`;
  if(L)bindPeek($('#slotL'),()=>byUid[cur.leader]);if(L2)bindPeek($('#slotL2'),()=>byUid[cur.leader2]);if(B)bindPeek($('#slotB'),()=>byUid[cur.base]);
  if($('#slotL2'))$('#slotL2').onclick=()=>{tab='add';fType='Leader';shown=60;renderEdit()};
  $('#swdFmt').onclick=()=>pickFormat(SWD_FORMATS,cur.format,f=>{cur.format=f;if(SWD_FORMATS[f].leaders<2)cur.leader2=null;touch();renderEdit()});
  $('#slotL').onclick=()=>{tab='add';fType='Leader';shown=60;renderEdit()};
  $('#slotB').onclick=()=>{tab='add';fType='Base';shown=60;renderEdit()};
  document.querySelectorAll('#swdEdit .swd-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
  if(tab==='add')renderSearch();else renderDeck(pb);
}
function cardRow(c,mode){
  const ill=!legal(c,cur.format),pen=penalty(c);
  const tags=(ill?'<span class="swd-tag rot">Hors rotation</span>':'')+(pen?`<span class="swd-tag pen">+${pen}</span>`:'');
  const meta=[c.tn,c.a.map(a=>`<i class="swd-adot" style="background:${(SWD_ASPECTS.find(x=>x[0]===a)||[0,'#777'])[1]}"></i>`).join(''),
    c.p!=null&&c.h!=null&&c.t!=='Base'?`${c.p}/${c.h}`:(c.h!=null&&c.t==='Base'?`${c.h} PV`:''),`${c.x} ${c.num}`].filter(Boolean).join(' · ');
  let right='';
  if(c.t==='Leader'||c.t==='Base'){
    const on=c.t==='Leader'?(cur.leader===c.u||cur.leader2===c.u):cur.base===c.u;
    right=`<button class="swd-pick ${on?'on':''}" data-pick="${c.u}">${on?'✓ Choisi':'Choisir'}</button>`;
  }else{
    const part=mode==='side'?cur.side:cur.main,n=part[c.u]||0;
    right=`<div class="swd-pm"><button data-m="${c.u}" data-p="${mode}" data-d="-1">−</button><b>${n}</b><button data-m="${c.u}" data-p="${mode}" data-d="1">+</button></div>`;
  }
  return `<div class="swd-row ${ill?'ill':''}">${c.c!=null&&c.t!=='Base'?`<span class="swd-cost">${c.c}</span>`:''}<img src="${esc(c.im)}" alt="" data-zoom="${c.u}" loading="lazy">
    <span class="i" data-zoom="${c.u}"><b>${esc(c.n)}${c.s?` <small style="display:inline;color:var(--muted)">${esc(c.s)}</small>`:''}${tags}</b><small>${meta}</small></span>${right}</div>`;
}
/* Appui long sur une carte : elle s'affiche en grand et reste affichée ; on touche l'écran pour la fermer */
let peekOn=false,peekAt=0,peekRel=0;
function peekShow(c){
  const pk=$('#swdPeek');if(!pk||!c)return;
  const two=!!c.ib;
  pk.innerHTML=`<img class="${two?'two':''}" src="${esc(c.big||c.im)}" alt="">${two?`<img class="two" src="${esc(c.ib)}" alt="">`:''}<b>${esc(c.n)}${c.s?' · '+esc(c.s):''}</b>`;
  pk.classList.add('show');peekOn=true;peekRel=0;vibrate(15);
}
function peekHide(){const pk=$('#swdPeek');if(pk)pk.classList.remove('show');if(peekOn)peekAt=Date.now();peekOn=false}
window.swdPeekOpen=()=>peekOn;window.swdPeekHide=peekHide;
function bindPeek(el,getCard){
  let t=null,x0=0,y0=0;
  const cancel=()=>{clearTimeout(t);t=null};
  el.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY;cancel();t=setTimeout(()=>{t=null;peekShow(getCard())},380)});
  el.addEventListener('pointermove',e=>{if(t&&Math.hypot(e.clientX-x0,e.clientY-y0)>10)cancel()});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>el.addEventListener(ev,()=>{cancel();if(peekOn&&!peekRel){peekRel=Date.now();peekAt=peekRel}}));
  el.addEventListener('contextmenu',e=>e.preventDefault());
  /* Le relâchement après un zoom ne doit pas ouvrir la fiche */
  el.addEventListener('click',e=>{if(Date.now()-peekAt<300){e.stopImmediatePropagation();e.preventDefault()}},true);
}
function bindRows(){
  document.querySelectorAll('#swdBody [data-zoom]').forEach(e=>bindPeek(e,()=>byUid[e.dataset.zoom]));
  document.querySelectorAll('#swdBody [data-pick]').forEach(b=>b.onclick=()=>{
    const c=byUid[b.dataset.pick];
    if(c.t==='Leader'){
      if(FM().leaders===2){
        if(cur.leader===c.u){cur.leader=cur.leader2||null;cur.leader2=null}
        else if(cur.leader2===c.u)cur.leader2=null;
        else if(!cur.leader)cur.leader=c.u;else cur.leader2=c.u;
      }else cur.leader=c.u;
    }else cur.base=c.u;
    touch();vibrate(8);
    if(c.t==='Leader'&&leadersOf(cur).length>=FM().leaders&&!cur.base){fType='Base';shown=60}else if(c.t==='Base'&&fType==='Base'){fType='all'}
    renderEdit();
  });
  document.querySelectorAll('#swdBody [data-m]').forEach(b=>b.onclick=()=>{
    const c=byUid[b.dataset.m],part=b.dataset.p==='side'?cur.side:cur.main,d=+b.dataset.d,n=(part[c.u]||0)+d;
    if(d>0&&copiesOf(c)>=FM().copies){toast(FM().copies===1?'1 seul exemplaire par carte':`${FM().copies} exemplaires maximum par carte`,1800);return}
    if(n<=0)delete part[c.u];else part[c.u]=n;
    touch();vibrate(6);
    const y=$('#swdBody').scrollTop;renderEdit();$('#swdBody').scrollTop=y;
  });
  document.querySelectorAll('#swdBody [data-zoom]').forEach(e=>e.onclick=()=>zoom(byUid[e.dataset.zoom]));
}
function renderSearch(){
  const nq=norm(q);
  let list=cards.filter(c=>(fType==='all'||c.t===fType)&&(!fAspect||c.a.includes(fAspect))&&(fCost==null||(fCost>=7?c.c>=7:c.c===fCost))&&(c.t!=='Leader'&&c.t!=='Base'||fType!=='all'||nq));
  if(nq)list=list.filter(c=>norm(c.n+' '+c.s+' '+c.tr.join(' ')+' '+c.txt).includes(nq));
  /* Une seule ligne par carte (les réimpressions sont regroupées), impression la plus récente */
  const seen={};list=list.filter(c=>{const k=keyOf(c);if(seen[k]&&seen[k].xs>=c.xs)return false;seen[k]=c;return true}).filter(c=>seen[keyOf(c)]===c);
  list.sort((a,b)=>(a.c??0)-(b.c??0)||a.n.localeCompare(b.n));
  const total=list.length;list=list.slice(0,shown);
  $('#swdBody').innerHTML=`<div class="swd-search"><input class="field" id="swdQ" placeholder="🔎 Nom, trait ou texte…" value="${esc(q)}">
    <div class="swd-chips">${SWD_TYPES.map(([k,l])=>`<button class="${fType===k?'on':''}" data-ft="${k}">${l}</button>`).join('')}</div>
    <div class="swd-chips">${SWD_ASPECTS.map(([k,col])=>`<button class="${fAspect===k?'on':''}" data-fa="${k}"><i class="swd-adot" style="background:${col}"></i> ${SWD_ASPECT_FR[k]}</button>`).join('')}</div>
    <div class="swd-chips">${[0,1,2,3,4,5,6,7].map(n=>`<button class="${fCost===n?'on':''}" data-fc="${n}">${n===7?'7+':n}</button>`).join('')}<span class="note" style="margin:0 0 0 auto;align-self:center;flex:none">${total} carte${total>1?'s':''}</span></div></div>
    ${list.length?list.map(c=>cardRow(c,'main')).join(''):'<div class="empty">Aucune carte trouvée.</div>'}
    ${total>shown?'<button class="btn ghost" id="swdMoreRes">Afficher plus</button>':''}`;
  const inp=$('#swdQ');let t;inp.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{q=inp.value;shown=60;renderSearch();const n=$('#swdQ');n.focus();n.setSelectionRange(n.value.length,n.value.length)},250)};
  document.querySelectorAll('[data-ft]').forEach(b=>b.onclick=()=>{fType=b.dataset.ft;shown=60;renderSearch()});
  document.querySelectorAll('[data-fa]').forEach(b=>b.onclick=()=>{fAspect=fAspect===b.dataset.fa?null:b.dataset.fa;shown=60;renderSearch()});
  document.querySelectorAll('[data-fc]').forEach(b=>b.onclick=()=>{const n=+b.dataset.fc;fCost=fCost===n?null:n;shown=60;renderSearch()});
  const mr=$('#swdMoreRes');if(mr)mr.onclick=()=>{shown+=60;renderSearch()};
  bindRows();
}
function renderDeck(pb){
  const groups=[['Unit','Unités'],['Upgrade','Améliorations'],['Event','Événements']];
  const ids=Object.keys(cur.main).map(u=>byUid[u]).filter(Boolean);
  const curve=[0,1,2,3,4,5,6,7].map(n=>ids.filter(c=>n===7?c.c>=7:c.c===n).reduce((a,c)=>a+cur.main[c.u],0)),mx=Math.max(1,...curve);
  const sideIds=Object.keys(cur.side).map(u=>byUid[u]).filter(Boolean);
  $('#swdBody').innerHTML=`
    ${pb.length?`<div class="swd-prob">${pb.map(x=>`<div>⚠️ ${esc(x)}</div>`).join('')}</div>`:'<div class="swd-prob" style="background:#12301b;color:#9ef0ae">✓ Deck valide pour le format '+FM().label+'</div>'}
    ${ids.length?`<div class="swd-grp"><span>Courbe de coût</span></div>
    <div class="swd-curve">${curve.map((v,i)=>`<div>${v||''}<i style="height:${v/mx*70}%"></i>${i===7?'7+':i}</div>`).join('')}</div>`:''}
    ${groups.map(([k,l])=>{const g=ids.filter(c=>c.t===k).sort((a,b)=>(a.c??0)-(b.c??0)||a.n.localeCompare(b.n));
      return g.length?`<div class="swd-grp"><span>${l}</span><span>${g.reduce((a,c)=>a+cur.main[c.u],0)}</span></div>${g.map(c=>cardRow(c,'main')).join('')}`:''}).join('')}
    ${!ids.length?'<div class="empty">Ton deck est vide.<br>Touche « + Ajouter des cartes ».</div>':''}
    ${sideIds.length?`<div class="swd-grp"><span>Réserve</span><span>${sum(cur.side)}</span></div>${sideIds.map(c=>cardRow(c,'side')).join('')}`:''}`;
  bindRows();
}
function zoom(c){
  if(!c)return;
  const inDeck=cur&&c.t!=='Leader'&&c.t!=='Base';
  openModal(`<h3>${esc(c.n)}</h3><p class="m">${esc(c.s||'')} · ${esc(c.xn)} (${esc(c.x)} ${c.num})${!legal(c,cur?cur.format:'premier')?' · <b style="color:#ff8a8a">Hors rotation Premier</b>':''}</p>
    <img class="swd-big" src="${esc(c.big||c.im)}" alt="">${c.ib?`<img class="swd-big" src="${esc(c.ib)}" alt="">`:''}
    ${c.txt?`<div class="swd-txt">${esc(c.txt)}</div>`:''}
    ${inDeck?`<div class="calcbtns"><button class="btn ghost" id="zSide">Réserve : ${cur.side[c.u]||0} (+1)</button><button class="btn" id="zMain">Deck : ${cur.main[c.u]||0} (+1)</button></div>`:''}
    <button class="btn ghost" id="zClose">Fermer</button>`);
  const add=part=>{if(copiesOf(c)>=FM().copies){toast(FM().copies===1?'1 seul exemplaire par carte':`${FM().copies} exemplaires maximum par carte`,1800);return}part[c.u]=(part[c.u]||0)+1;touch();vibrate(6);zoom(c);renderEdit()};
  if(inDeck){$('#zSide').onclick=()=>add(cur.side);$('#zMain').onclick=()=>add(cur.main)}
  $('#zClose').onclick=closeModal;
}
function deckText(){
  const line=(n,c)=>`${n} ${c.n}${c.s?' - '+c.s:''} (${c.x} ${c.num})`,L=byUid[cur.leader],B=byUid[cur.base];
  let t=`${cur.name}\nFormat : ${FM().label}\n\nLeader\n${L?line(1,L):'-'}${cur.leader2&&byUid[cur.leader2]?'\n'+line(1,byUid[cur.leader2]):''}\n\nBase\n${B?line(1,B):'-'}\n\nDeck (${sum(cur.main)})\n`;
  t+=Object.entries(cur.main).map(([u,n])=>byUid[u]&&line(n,byUid[u])).filter(Boolean).join('\n');
  if(sum(cur.side))t+=`\n\nRéserve (${sum(cur.side)})\n`+Object.entries(cur.side).map(([u,n])=>byUid[u]&&line(n,byUid[u])).filter(Boolean).join('\n');
  return t;
}
function deckMenu(){
  openModal(`<h3>Options du deck</h3>
    <h2 style="margin-top:6px">Format</h2>
    <div class="dk-fmts">${Object.entries(SWD_FORMATS).map(([k,v])=>`<button class="fmt ${cur.format===k?'on':''}" data-fm="${k}"><b>${v.label}</b><small>${v.desc}</small></button>`).join('')}</div>
    <button class="btn ghost" id="dRot">🔄 Rotation Premier</button>
    <button class="btn ghost" id="dCover">🖼 Choisir l'image du deck</button>
    <button class="btn ghost" id="dTxt">📤 Exporter la liste</button>
    <button class="btn ghost" id="dImp">📥 Importer une liste (remplace le deck)</button>
    <button class="btn ghost" id="dDup">⧉ Dupliquer le deck</button>
    <button class="btn red" id="dDel">🗑 Supprimer le deck</button>
    <button class="btn ghost" id="dClose">Fermer</button>`);
  document.querySelectorAll('#modal [data-fm]').forEach(b=>b.onclick=()=>{cur.format=b.dataset.fm;if(FM().leaders<2)cur.leader2=null;touch();closeModal();renderEdit()});
  $('#dRot').onclick=rotationModal;
  $('#dTxt').onclick=()=>deckIO.exportModal('Exporter la liste',exportText(cur),'Noms anglais, avec les sections Leader / Base / Deck : à coller dans « Importer » sur SWUDB ou Melee.');
  $('#dCover').onclick=()=>coverPicker([cur.leader,cur.leader2,cur.base,...Object.keys(cur.main),...Object.keys(cur.side)].map(u=>byUid[u]),cur.cover,u=>{cur.cover=u;touch()});
  $('#dImp').onclick=()=>importInto(cur,false);
  $('#dDup').onclick=()=>{const d=JSON.parse(JSON.stringify(cur));d.id=Date.now().toString(36);d.name+=' (copie)';decks.unshift(d);saveDecks();closeModal();openDeck(d.id)};
  $('#dDel').onclick=()=>{
    openModal(`<h3>Supprimer « ${esc(cur.name)} » ?</h3><p class="m">Ce deck sera effacé définitivement.</p>
      <button class="btn red" id="dYes">Supprimer</button><button class="btn ghost" id="dNo">Annuler</button>`);
    $('#dYes').onclick=()=>{decks=decks.filter(d=>d!==cur);saveDecks();cur=null;closeModal();show('swdList')};
    $('#dNo').onclick=closeModal;
  };
  $('#dClose').onclick=closeModal;
}

/* ---------- Branchement dans l'appli ---------- */
window.swdOpen=async function(from){ensureScreens();swdBack=from||'home';if(!cards.length)await loadCache();show('swdList')};
window.swdOnShow=function(id){if(id==='swdList')renderList()};
window.swdBack=function(){
  if(current==='swdEdit'){cur=null;show('swdList');return true}
  if(current==='swdList'){show(swdBack);return true}
  return false;
};
/* Pastilles « couleurs du deck » : liste de [libellé, couleur] */
function colorChips(list){return list&&list.length?`<span class="dk-cols">${list.map(([l,c])=>`<span><i style="background:${c}"></i>${esc(l)}</span>`).join('')}</span>`:''}
/* Choix de l'image du deck parmi ses cartes */
function coverPicker(cards,current,onPick){
  const seen=new Set(),list=cards.filter(c=>c&&c.im&&!seen.has(c.u)&&seen.add(c.u));
  openModal(`<h3>🖼 Image du deck</h3><p class="m">Touche la carte à afficher dans la liste de tes decks.</p>
    ${list.length?`<div class="dk-covers">${list.map(c=>`<button class="${c.u===current?'on':''}" data-cv="${c.u}"><img src="${esc(c.im)}" alt="" loading="lazy"><span>${esc(c.n)}</span></button>`).join('')}</div>`:'<div class="empty">Ajoute d\'abord des cartes au deck.</div>'}
    ${current?'<button class="btn ghost" id="cvAuto">Image automatique</button>':''}
    <button class="btn ghost" id="cvNo">Fermer</button>`);
  document.querySelectorAll('#modal [data-cv]').forEach(b=>b.onclick=()=>{closeModal();onPick(b.dataset.cv);toast('⭐ Image du deck choisie',1500)});
  const a=$('#cvAuto');if(a)a.onclick=()=>{closeModal();onPick(null);toast('Image du deck automatique',1500)};
  $('#cvNo').onclick=closeModal;
}
window.deckShared={injectCss,bindPeek,pickFormat,colorChips,coverPicker};
window.swdTest={trim,legal:(c,f)=>legal(c,f),get cards(){return cards},setCards(c){cards=c;index()},problems};
})();
