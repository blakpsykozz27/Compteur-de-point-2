/* ============================================================
   Constructeur de deck — Cyberpunk TCG (version test)
   Cartes : base officielle (Netdeck.gg, celle de cyberpunktcg.com)
   ============================================================ */
"use strict";
(function(){

const CPD_API='https://api.netdeck.gg/api/cards/cyberpunk?limit=100&offset=';
const CPD_IMG=slug=>`https://api.netdeck.gg/api/cards/cyberpunk/${encodeURIComponent(slug)}/image`;
/* Construit : 3 Légendes, 40 à 50 cartes, 3 exemplaires, limite de RAM par couleur.
   Scellé : 3 Légendes, 30 cartes minimum, 3 couleurs maximum, RAM et exemplaires libres. */
const CPD_FORMATS={
  construit:{label:'Construit',desc:'40–50 cartes · RAM',min:40,max:50,copies:3,ram:true,side:7},
  scelle:{label:'Scellé',desc:'30 cartes min · 3 couleurs',min:30,max:null,copies:null,ram:false,side:null}
};
const CPD_TYPES=[['all','Tout'],['Legend','Légendes'],['Unit','Unités'],['Gear','Équipements'],['Program','Programmes']];
const CPD_TYPE_FR={Legend:'Légende',Unit:'Unité',Gear:'Équipement',Program:'Programme'};
const CPD_COLORS=[['Red','#d8423c','Rouge'],['Green','#3fae5a','Vert'],['Yellow','#f0d23a','Jaune'],['Blue','#3d8bf0','Bleu']];
const colorOf=k=>(CPD_COLORS.find(x=>x[0]===k)||[k,'#8a8a96',k||'Neutre']);

let cards=[],byUid={},decks=load('cdp_cp_decks',[]);
let cur=null,tab='deck',q='',fType='all',fColor=null,fCost=null,shown=60,cpdBack='home';
let lang=load('cdp_cp_lang','fr');

/* ---------- Données ---------- */
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const keyOf=c=>norm(c.n)+'|'+norm(c.s);
function trim(it){
  const pr=it.printings||[],fr=pr.find(p=>p.language==='fr');
  return {u:String(it.id),slug:it.slug||'',n:it.name||'',s:it.subname||'',t:it.card_type||'',col:it.color||'',
    c:it.cost,p:it.power,ram:it.ram,ed:!!it.is_eddiable,cl:it.classifications||[],kw:it.keywords||[],
    txt:it.official_rules_text_en||it.rules_text||'',x:(it.set&&it.set.name)||'',num:it.print_number||'',r:it.rarity||'',
    legal:(it.legality||'legal')==='legal',
    imEn:it.image_url||it.source_image_url||'',
    frName:fr&&fr.localized_name||'',frTxt:fr&&(fr.printed_rules_text||fr.official_rules_text)||'',imFr:fr&&fr.image_url||''};
}
/* Nom, texte et image dans la langue choisie */
function view(c){
  const f=lang==='fr'&&c.frName;
  let n=c.n,s=c.s;
  if(f){const m=c.frName.split(/\s+[—:-]\s+/);n=m[0];s=m.slice(1).join(' — ')||''}
  const im=(lang==='fr'&&c.imFr)||c.imEn||CPD_IMG(c.slug);
  return {n,s,txt:(lang==='fr'&&c.frTxt)||c.txt,im,big:im,ib:''};
}
function index(){byUid={};cards.forEach(c=>byUid[c.u]=c)}
async function loadCache(){
  const o=await cardDB.get('cdp_cp_cards');if(o){cards=o.cards||[];index();return o.date}
  return null;
}
async function saveCache(){if(!await cardDB.set('cdp_cp_cards',{date:Date.now(),cards}))toast('Mémoire pleine : impossible de garder les cartes hors connexion.',3500)}
let downloading=false;
async function download(silent){
  if(downloading)return;downloading=true;
  const bar=document.getElementById('cpdProg');
  try{
    let off=0,total=1;const out=[];
    do{
      const j=await window.swdGetJson(CPD_API+off);
      total=j.total||0;
      (j.items||[]).forEach(it=>out.push(trim(it)));
      off+=(j.items||[]).length||100;
      if(bar&&!silent)bar.innerHTML=`<div class="swd-bar"><i style="width:${Math.min(100,Math.round(off/Math.max(total,1)*100))}%"></i></div><p class="note">Téléchargement des cartes… ${Math.min(off,total)}/${total}</p>`;
    }while(off<total);
    cards=out;index();saveCache();if(!silent)toast(`✅ ${cards.length} cartes téléchargées`,2200);
  }catch(e){
    if(!silent)toast('Téléchargement impossible<br><small style="color:var(--muted);font-weight:600">Vérifie ta connexion internet.</small>',3500);
  }
  downloading=false;
  if(current==='cpdList')renderList();else if(current==='cpdEdit'&&cur)renderEdit();
}

/* ---------- Règles ---------- */
const saveDecks=()=>store('cdp_cp_decks',decks);
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
const F=()=>CPD_FORMATS[cur.format]||CPD_FORMATS.construit;
/* RAM disponible par couleur = somme de la RAM des Légendes de cette couleur */
function ramBudget(d){const b={};d.legends.forEach(u=>{const c=byUid[u];if(c)b[c.col]=(b[c.col]||0)+(c.ram||0)});return b}
function ramOk(c,d){
  if(c.t==='Legend'||!c.col)return true;
  const fm=CPD_FORMATS[d.format]||CPD_FORMATS.construit;
  if(!fm.ram)return true;
  return (ramBudget(d)[c.col]||0)>=(c.ram||0);
}
function copiesOf(c){
  let n=0;const k=keyOf(c);
  for(const part of [cur.main,cur.side])for(const u in part){const v=byUid[u];if(v&&keyOf(v)===k)n+=part[u]}
  return n;
}
function problems(d){
  const p=[],fm=CPD_FORMATS[d.format]||CPD_FORMATS.construit;
  const L=d.legends.map(u=>byUid[u]).filter(Boolean);
  if(L.length!==3)p.push(`Légendes : ${L.length}/3`);
  const names=L.map(c=>norm(c.n));if(new Set(names).size<names.length)p.push('Les 3 Légendes doivent avoir des noms différents');
  const m=sum(d.main),s=sum(d.side);
  if(m<fm.min)p.push(`Deck : ${m}/${fm.min} cartes minimum`);
  if(fm.max&&m>fm.max)p.push(`Deck : ${m}/${fm.max} cartes maximum`);
  if(fm.side!=null&&s>fm.side)p.push(`Réserve : ${s}/${fm.side} cartes maximum`);
  if(fm.copies){
    const counts={};
    for(const part of [d.main,d.side])for(const u in part){const c=byUid[u];if(c){const k=keyOf(c);counts[k]=(counts[k]||0)+part[u]}}
    Object.entries(counts).forEach(([k,n])=>{if(n>fm.copies){const c=cards.find(v=>keyOf(v)===k);p.push(`${view(c).n} : ${n} exemplaires (max ${fm.copies})`)}});
  }
  const all=[...Object.keys(d.main),...Object.keys(d.side)].map(u=>byUid[u]).filter(Boolean);
  const bad=all.filter(c=>!ramOk(c,d));
  if(bad.length)p.push(`RAM insuffisante : ${[...new Set(bad.map(c=>view(c).n))].join(', ')}`);
  if(!fm.ram){const cols=new Set(all.map(c=>c.col).filter(Boolean));if(cols.size>3)p.push(`${cols.size} couleurs dans le deck (3 maximum)`)}
  const ban=[...L,...all].filter(c=>!c.legal);
  if(ban.length)p.push(`Cartes interdites : ${[...new Set(ban.map(c=>view(c).n))].join(', ')}`);
  return p;
}

/* ---------- Écrans ---------- */
function ensureScreens(){
  if(document.getElementById('cpdList'))return;
  deckShared.injectCss();
  document.body.insertAdjacentHTML('beforeend',`
<section class="screen" id="cpdList">
  <div class="top"><button class="back" id="cpdListBack">‹</button><b style="font-size:18px">Decks Cyberpunk <small style="color:var(--gold)">TEST</small></b></div>
  <div class="scroll" style="padding-top:4px" id="cpdListBody"></div>
  <button class="cta" id="cpdNew">+ Nouveau deck</button>
</section>
<section class="screen" id="cpdEdit">
  <div class="top"><button class="back" id="cpdEditBack">‹</button><input class="field swd-name" id="cpdName" maxlength="40"><button class="back" id="cpdMore" aria-label="Options">⋯</button></div>
  <div class="swd-head" id="cpdHead"></div>
  <div class="swd-tabs"><button data-tab="deck">Mon deck</button><button data-tab="add">+ Ajouter des cartes</button></div>
  <div class="scroll" style="padding-top:8px" id="cpdBody"></div>
</section>`);
  const css=document.createElement('style');css.textContent=`
.cpd-lg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.cpd-lg .swd-slot{aspect-ratio:1/1}
.cpd-lg .swd-slot img{object-position:top}
.cpd-ram{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.cpd-ram span{padding:4px 9px;border-radius:20px;font-weight:800;font-size:12.5px;color:#111}
.swd-tag.ed{background:#2a2410;color:#f3d27e}.swd-tag.ram{background:#c9434a;color:#fff}
.cpd-colbar{display:flex;height:12px;border-radius:6px;overflow:hidden;background:var(--panel2);margin-top:6px}
.cpd-colbar i{display:block;height:100%}`;
  document.head.appendChild(css);
  $('#cpdListBack').onclick=()=>show(cpdBack);
  $('#cpdEditBack').onclick=()=>{cur=null;show('cpdList')};
  $('#cpdNew').onclick=()=>{if(!cards.length){toast('Télécharge d\'abord les cartes.',2500);return}newDeck()};
  $('#cpdName').oninput=e=>{cur.name=e.target.value;touch()};
  $('#cpdMore').onclick=deckMenu;
  document.querySelectorAll('#cpdEdit .swd-tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;shown=60;renderEdit();$('#cpdBody').scrollTop=0});
}
const imgTag=(c,extra='')=>`<img src="${esc(view(c).im)}" alt="" loading="lazy" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='${CPD_IMG(c.slug)}'}" ${extra}>`;

function renderList(){
  if(current!=='cpdList')return;
  const has=cards.length>0;
  $('#cpdListBody').innerHTML=`
    <p class="note" style="margin-top:0">Version de test : cartes depuis la base officielle Cyberpunk TCG.</p>
    <div class="toggle" style="display:block"><b>${has?`📦 ${cards.length} cartes disponibles`:'📦 Aucune carte téléchargée'}</b>
      <p class="note" style="margin:4px 0 0">${has?'Les images s\'affichent quand tu es connecté.':'Quelques Mo à télécharger une seule fois.'}</p>
      <div id="cpdProg"></div>
      <button class="btn ${has?'ghost':''}" id="cpdDl">${has?'↻ Mettre à jour les cartes':'⬇ Télécharger les cartes'}</button></div>
    <div class="formats" style="margin-top:12px"><button class="fmt ${lang==='fr'?'on':''}" data-lg="fr"><b>Français</b><small>Cartes traduites</small></button><button class="fmt ${lang==='en'?'on':''}" data-lg="en"><b>English</b><small>Texte officiel</small></button></div>
    <button class="histbtn" id="cpdImp" style="margin-top:12px">📥 Importer une liste<small>Deck Builder officiel…</small></button>
    <h2>Mes decks</h2>
    ${decks.length?decks.map(d=>{const L=d.legends.map(u=>byUid[u]).filter(Boolean),pb=has?problems(d):[];
      const bud=ramBudget(d),cols=CPD_COLORS.filter(([k])=>bud[k]).map(([k,c,fr])=>[`${fr} ${bud[k]}`,c]);
      const cv=byUid[d.cover]||L[0];
      return `<button class="swd-deck" data-d="${d.id}">${cv?imgTag(cv):'<img alt="">'}<span><b>${esc(d.name)}</b>${deckShared.colorChips(cols)}
      <small>${CPD_FORMATS[d.format].label} · ${sum(d.main)} cartes${sum(d.side)?` + ${sum(d.side)} en réserve`:''}</small><br>
      <small class="${pb.length?'swd-ko':'swd-ok'}">${pb.length?'⚠️ '+pb.length+' point'+(pb.length>1?'s':'')+' à corriger':'✓ Deck valide'}</small></span></button>`}).join('')
      :'<div class="empty">Aucun deck pour l\'instant.</div>'}`;
  $('#cpdDl').onclick=()=>download(false);
  $('#cpdImp').onclick=()=>{if(!cards.length){toast('Télécharge d\'abord les cartes.',2500);return}
    deckShared.pickFormat(CPD_FORMATS,'construit',f=>importInto({id:Date.now().toString(36),name:'Deck importé',format:f,legends:[],main:{},side:{},updated:Date.now()},true))};
  document.querySelectorAll('[data-lg]').forEach(b=>b.onclick=()=>{lang=b.dataset.lg;store('cdp_cp_lang',lang);renderList()});
  document.querySelectorAll('#cpdListBody [data-d]').forEach(b=>b.onclick=()=>openDeck(b.dataset.d));
}

function newDeck(){deckShared.pickFormat(CPD_FORMATS,'construit',f=>newDeck2(f))}
function newDeck2(fmt){
  const d={id:Date.now().toString(36),name:'Nouveau deck',format:fmt,legends:[],main:{},side:{},updated:Date.now()};
  decks.unshift(d);saveDecks();openDeck(d.id);
}
/* ---------- Import / export ---------- */
function importInto(d,isNew){
  deckIO.importModal({title:isNew?'Importer une liste':'Importer (remplace le deck)',
    help:'Deck Builder officiel (cyberpunktcg.com/decks) ou autre site : Exporter → Copier en texte.',
    placeholder:'Legends\n1 V - Streetkid\n\nDeck\n3 Mantis Blades',
    async onImport(text){
      const entries=deckIO.parse(text);if(!entries.length)throw new Error('liste vide');
      const idx=deckIO.index(cards,c=>[c.n+' '+c.s,c.frName,c.n].filter(Boolean));
      d.legends=[];d.main={};d.side={};
      const added=[],missing=[];
      entries.forEach(e=>{
        const c=deckIO.find(idx,e);if(!c){missing.push(e);return}
        if(c.t==='Legend'){if(d.legends.length<3&&!d.legends.includes(c.u))d.legends.push(c.u)}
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
  const nm=c=>c.n+(c.s?' - '+c.s:''),z=o=>Object.entries(o).map(([u,n])=>byUid[u]&&`${n} ${nm(byUid[u])}`).filter(Boolean).join('\n');
  let t=`Legends\n${d.legends.map(u=>byUid[u]&&'1 '+nm(byUid[u])).filter(Boolean).join('\n')}\n\nDeck\n${z(d.main)}`;
  if(sum(d.side))t+='\n\nSideboard\n'+z(d.side);
  return t;
}
function openDeck(id){
  cur=decks.find(d=>d.id===id);if(!cur)return;
  tab=cur.legends.length===3?'deck':'add';if(cur.legends.length<3)fType='Legend';
  show('cpdEdit');$('#cpdName').value=cur.name;renderEdit();
}
function touch(){cur.updated=Date.now();saveDecks()}
function renderEdit(){
  if(!cur)return;
  const fm=F(),m=sum(cur.main),s=sum(cur.side),pb=problems(cur),L=cur.legends.map(u=>byUid[u]);
  const bud=ramBudget(cur);
  $('#cpdHead').innerHTML=`<div class="cpd-lg">${[0,1,2].map(i=>{const c=L[i];
      return `<button class="swd-slot" data-slot="${i}">${c?`${imgTag(c)}<span>${esc(view(c).n)}</span>`:'+ Légende'}</button>`}).join('')}</div>
    ${fm.ram&&Object.keys(bud).length?`<div class="cpd-ram">${Object.entries(bud).map(([k,v])=>{const [,col,fr]=colorOf(k);return `<span style="background:${col}">RAM ${fr} ${v}</span>`}).join('')}</div>`:''}
    <div class="swd-stat"><span class="${m>=fm.min&&(!fm.max||m<=fm.max)?'g':'w'}">🂠 ${m}/${fm.max?fm.min+'–'+fm.max:fm.min+'+'}</span>${fm.side!=null?`<span class="${s<=fm.side?'':'w'}">Réserve ${s}/${fm.side}</span>`:''}
      <button class="dk-fmt" id="cpdFmt">${fm.label} ▾</button><span class="${pb.length?'w':'g'}">${pb.length?'⚠️ '+pb.length:'✓ Valide'}</span></div>`;
  $('#cpdFmt').onclick=()=>deckShared.pickFormat(CPD_FORMATS,cur.format,f=>{cur.format=f;touch();renderEdit()});
  document.querySelectorAll('#cpdHead [data-slot]').forEach(b=>{
    const c=L[+b.dataset.slot];if(c)deckShared.bindPeek(b,()=>view(c));
    b.onclick=()=>{tab='add';fType='Legend';shown=60;renderEdit()};
  });
  document.querySelectorAll('#cpdEdit .swd-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
  if(tab==='add')renderSearch();else renderDeck(pb);
}
function cardRow(c,mode){
  const v=view(c),ram=!ramOk(c,cur);
  const tags=(!c.legal?'<span class="swd-tag rot">Interdite</span>':'')+(ram?'<span class="swd-tag ram">RAM</span>':'')+(c.ed?'<span class="swd-tag ed">€$</span>':'');
  const [,col,frc]=colorOf(c.col);
  const meta=[CPD_TYPE_FR[c.t]||c.t,`<i class="swd-adot" style="background:${col}"></i> ${frc}`,c.ram!=null?`RAM ${c.ram}`:'',c.p!=null?`⚔ ${c.p}`:'',c.num].filter(Boolean).join(' · ');
  let right;
  if(c.t==='Legend'){
    const on=cur.legends.includes(c.u);
    right=`<button class="swd-pick ${on?'on':''}" data-leg="${c.u}">${on?'✓ Retirer':'Choisir'}</button>`;
  }else{
    const part=mode==='side'?cur.side:cur.main,n=part[c.u]||0;
    right=`<div class="swd-pm"><button data-m="${c.u}" data-p="${mode}" data-d="-1">−</button><b>${n}</b><button data-m="${c.u}" data-p="${mode}" data-d="1">+</button></div>`;
  }
  return `<div class="swd-row ${ram||!c.legal?'ill':''}">${c.c!=null?`<span class="swd-cost">${c.c}</span>`:''}${imgTag(c,`data-zoom="${c.u}"`)}
    <span class="i" data-zoom="${c.u}"><b>${esc(v.n)}${v.s?` <small style="display:inline;color:var(--muted)">${esc(v.s)}</small>`:''}${tags}</b><small>${meta}</small></span>${right}</div>`;
}
function bindRows(){
  const body=$('#cpdBody');
  body.querySelectorAll('[data-zoom]').forEach(e=>deckShared.bindPeek(e,()=>view(byUid[e.dataset.zoom])));
  body.querySelectorAll('[data-leg]').forEach(b=>b.onclick=()=>{
    const u=b.dataset.leg,i=cur.legends.indexOf(u);
    if(i>=0)cur.legends.splice(i,1);
    else{if(cur.legends.length>=3){toast('3 Légendes maximum',1800);return}cur.legends.push(u)}
    touch();vibrate(8);if(cur.legends.length===3&&fType==='Legend'){fType='all';shown=60}
    renderEdit();
  });
  body.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{
    const c=byUid[b.dataset.m],part=b.dataset.p==='side'?cur.side:cur.main,d=+b.dataset.d,n=(part[c.u]||0)+d,fm=F();
    if(d>0&&fm.copies&&copiesOf(c)>=fm.copies){toast(`${fm.copies} exemplaires maximum par carte`,1800);return}
    if(n<=0)delete part[c.u];else part[c.u]=n;
    touch();vibrate(6);
    const y=body.scrollTop;renderEdit();body.scrollTop=y;
  });
  body.querySelectorAll('[data-zoom]').forEach(e=>e.onclick=()=>zoom(byUid[e.dataset.zoom]));
}
function renderSearch(){
  const nq=norm(q);
  let list=cards.filter(c=>(fType==='all'?c.t!=='Legend'||nq:c.t===fType)&&(!fColor||c.col===fColor)&&(fCost==null||(fCost>=7?c.c>=7:c.c===fCost)));
  if(nq)list=list.filter(c=>{const v=view(c);return norm([c.n,c.s,v.n,v.s,c.cl.join(' '),c.kw.join(' '),v.txt].join(' ')).includes(nq)});
  list.sort((a,b)=>(a.c??0)-(b.c??0)||view(a).n.localeCompare(view(b).n));
  const total=list.length;list=list.slice(0,shown);
  $('#cpdBody').innerHTML=`<div class="swd-search"><input class="field" id="cpdQ" placeholder="🔎 Nom, mot-clé ou texte…" value="${esc(q)}">
    <div class="swd-chips">${CPD_TYPES.map(([k,l])=>`<button class="${fType===k?'on':''}" data-ft="${k}">${l}</button>`).join('')}</div>
    <div class="swd-chips">${CPD_COLORS.map(([k,col,fr])=>`<button class="${fColor===k?'on':''}" data-fc2="${k}"><i class="swd-adot" style="background:${col}"></i> ${fr}</button>`).join('')}</div>
    <div class="swd-chips">${[0,1,2,3,4,5,6,7].map(n=>`<button class="${fCost===n?'on':''}" data-fc="${n}">${n===7?'7+':n}</button>`).join('')}<span class="note" style="margin:0 0 0 auto;align-self:center;flex:none">${total} carte${total>1?'s':''}</span></div></div>
    ${list.length?list.map(c=>cardRow(c,'main')).join(''):'<div class="empty">Aucune carte trouvée.</div>'}
    ${total>shown?'<button class="btn ghost" id="cpdMoreRes">Afficher plus</button>':''}`;
  const inp=$('#cpdQ');let t;inp.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{q=inp.value;shown=60;renderSearch();const n=$('#cpdQ');n.focus();n.setSelectionRange(n.value.length,n.value.length)},250)};
  document.querySelectorAll('#cpdBody [data-ft]').forEach(b=>b.onclick=()=>{fType=b.dataset.ft;shown=60;renderSearch()});
  document.querySelectorAll('#cpdBody [data-fc2]').forEach(b=>b.onclick=()=>{fColor=fColor===b.dataset.fc2?null:b.dataset.fc2;shown=60;renderSearch()});
  document.querySelectorAll('#cpdBody [data-fc]').forEach(b=>b.onclick=()=>{const n=+b.dataset.fc;fCost=fCost===n?null:n;shown=60;renderSearch()});
  const mr=$('#cpdMoreRes');if(mr)mr.onclick=()=>{shown+=60;renderSearch()};
  bindRows();
}
function renderDeck(pb){
  const groups=[['Unit','Unités'],['Gear','Équipements'],['Program','Programmes']];
  const ids=Object.keys(cur.main).map(u=>byUid[u]).filter(Boolean);
  const qty=c=>cur.main[c.u];
  const curve=[0,1,2,3,4,5,6,7].map(n=>ids.filter(c=>n===7?c.c>=7:c.c===n).reduce((a,c)=>a+qty(c),0)),mx=Math.max(1,...curve);
  const total=Math.max(1,sum(cur.main)),eds=ids.filter(c=>c.ed).reduce((a,c)=>a+qty(c),0);
  const cols=CPD_COLORS.map(([k,col,fr])=>[fr,col,ids.filter(c=>c.col===k).reduce((a,c)=>a+qty(c),0)]).filter(x=>x[2]);
  const sideIds=Object.keys(cur.side).map(u=>byUid[u]).filter(Boolean);
  $('#cpdBody').innerHTML=`
    ${pb.length?`<div class="swd-prob">${pb.map(x=>`<div>⚠️ ${esc(x)}</div>`).join('')}</div>`:`<div class="swd-prob" style="background:#12301b;color:#9ef0ae">✓ Deck valide (${F().label})</div>`}
    ${ids.length?`<div class="swd-grp"><span>Courbe de coût</span><span>€$ vendables : ${eds}</span></div>
      <div class="swd-curve">${curve.map((v,i)=>`<div>${v||''}<i style="height:${v/mx*70}%"></i>${i===7?'7+':i}</div>`).join('')}</div>
      <div class="cpd-colbar">${cols.map(([fr,col,n])=>`<i style="width:${n/total*100}%;background:${col}"></i>`).join('')}</div>
      <p class="note" style="margin-top:4px">${cols.map(([fr,,n])=>`${fr} ${n}`).join(' · ')}</p>`:''}
    ${groups.map(([k,l])=>{const g=ids.filter(c=>c.t===k).sort((a,b)=>(a.c??0)-(b.c??0)||view(a).n.localeCompare(view(b).n));
      return g.length?`<div class="swd-grp"><span>${l}</span><span>${g.reduce((a,c)=>a+qty(c),0)}</span></div>${g.map(c=>cardRow(c,'main')).join('')}`:''}).join('')}
    ${!ids.length?'<div class="empty">Ton deck est vide.<br>Touche « + Ajouter des cartes ».</div>':''}
    ${sideIds.length?`<div class="swd-grp"><span>Réserve</span><span>${sum(cur.side)}</span></div>${sideIds.map(c=>cardRow(c,'side')).join('')}`:''}`;
  bindRows();
}
function zoom(c){
  if(!c)return;const v=view(c),inDeck=c.t!=='Legend';
  openModal(`<h3>${esc(v.n)}</h3><p class="m">${esc(v.s||'')} · ${esc(c.x)} ${esc(c.num)} · ${esc(c.r)}${!c.legal?' · <b style="color:#ff8a8a">Interdite</b>':''}</p>
    ${imgTag(c,'class="swd-big"')}
    ${v.txt?`<div class="swd-txt">${esc(v.txt)}</div>`:''}
    ${inDeck?`<div class="calcbtns">${F().side!=null?`<button class="btn ghost" id="zSide">Réserve : ${cur.side[c.u]||0} (+1)</button>`:''}<button class="btn" id="zMain">Deck : ${cur.main[c.u]||0} (+1)</button></div>`:''}
    <button class="btn ghost" id="zClose">Fermer</button>`);
  const add=part=>{const fm=F();if(fm.copies&&copiesOf(c)>=fm.copies){toast(`${fm.copies} exemplaires maximum par carte`,1800);return}part[c.u]=(part[c.u]||0)+1;touch();vibrate(6);zoom(c);renderEdit()};
  if(inDeck){const zs=$('#zSide');if(zs)zs.onclick=()=>add(cur.side);$('#zMain').onclick=()=>add(cur.main)}
  $('#zClose').onclick=closeModal;
}
function deckText(){
  const line=(n,c)=>{const v=view(c);return `${n} ${v.n}${v.s?' - '+v.s:''}`};
  let t=`${cur.name}\nFormat : ${F().label}\n\nLégendes\n`+cur.legends.map(u=>byUid[u]&&line(1,byUid[u])).filter(Boolean).join('\n');
  t+=`\n\nDeck (${sum(cur.main)})\n`+Object.entries(cur.main).map(([u,n])=>byUid[u]&&line(n,byUid[u])).filter(Boolean).join('\n');
  if(sum(cur.side))t+=`\n\nRéserve (${sum(cur.side)})\n`+Object.entries(cur.side).map(([u,n])=>byUid[u]&&line(n,byUid[u])).filter(Boolean).join('\n');
  return t;
}
function deckMenu(){
  openModal(`<h3>Options du deck</h3>
    <h2 style="margin-top:6px">Format</h2>
    <div class="formats">${Object.entries(CPD_FORMATS).map(([k,v])=>`<button class="fmt ${cur.format===k?'on':''}" data-fm="${k}"><b>${v.label}</b><small>${v.desc}</small></button>`).join('')}</div>
    <button class="btn ghost" id="dCover">🖼 Choisir l'image du deck</button>
    <button class="btn ghost" id="dTxt">📤 Exporter la liste</button>
    <button class="btn ghost" id="dImp">📥 Importer une liste (remplace le deck)</button>
    <button class="btn ghost" id="dDup">⧉ Dupliquer le deck</button>
    <button class="btn red" id="dDel">🗑 Supprimer le deck</button>
    <button class="btn ghost" id="dClose">Fermer</button>`);
  document.querySelectorAll('#modal [data-fm]').forEach(b=>b.onclick=()=>{cur.format=b.dataset.fm;touch();closeModal();renderEdit()});
  $('#dTxt').onclick=()=>deckIO.exportModal('Exporter la liste',exportText(cur),'Noms anglais officiels, avec les sections Legends / Deck.');
  $('#dCover').onclick=()=>deckShared.coverPicker([...cur.legends,...Object.keys(cur.main),...Object.keys(cur.side)].map(u=>{const c=byUid[u];if(!c)return null;const v=view(c);return {u:c.u,n:v.n,im:v.im}}),cur.cover,u=>{cur.cover=u;touch()});
  $('#dImp').onclick=()=>importInto(cur,false);
  $('#dDup').onclick=()=>{const d=JSON.parse(JSON.stringify(cur));d.id=Date.now().toString(36);d.name+=' (copie)';decks.unshift(d);saveDecks();closeModal();openDeck(d.id)};
  $('#dDel').onclick=()=>{
    openModal(`<h3>Supprimer « ${esc(cur.name)} » ?</h3><p class="m">Ce deck sera effacé définitivement.</p>
      <button class="btn red" id="dYes">Supprimer</button><button class="btn ghost" id="dNo">Annuler</button>`);
    $('#dYes').onclick=()=>{decks=decks.filter(d=>d!==cur);saveDecks();cur=null;closeModal();show('cpdList')};
    $('#dNo').onclick=closeModal;
  };
  $('#dClose').onclick=closeModal;
}

/* ---------- Branchement ---------- */
window.cpdOpen=async function(from){
  ensureScreens();cpdBack=from||'home';
  const date=cards.length?Date.now():await loadCache();
  show('cpdList');
  /* Les liens des images expirent : on rafraîchit les cartes en arrière-plan quand on est connecté */
  if(date&&Date.now()-date>3*3600*1000)download(true);
};
window.cpdOnShow=function(id){if(id==='cpdList')renderList()};
window.cpdBack=function(){
  if(current==='cpdEdit'){cur=null;show('cpdList');return true}
  if(current==='cpdList'){show(cpdBack);return true}
  return false;
};
window.cpdTest={trim,problems,setCards(c){cards=c;index()},get cards(){return cards},ramBudget};
})();
