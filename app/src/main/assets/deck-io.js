/* ============================================================
   Import / export de listes de deck en texte, commun à tous les jeux.
   Lit les exports des sites courants : Moxfield, Archidekt, MTG Arena,
   onepiece.gg, Limitless, OPTCG Sim, Fabrary, Dreamborn, Inkdecks,
   SWUDB, Melee, Piltover Archive, Netdeck…
   ============================================================ */
"use strict";
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()
  .replace(/[’‘`´]/g,"'").replace(/[^a-z0-9]+/g,' ').trim();
const HEADERS=/^(commander|commandant|companion|compagnon|deck|main|main ?deck|mainboard|sideboard|side ?deck|side|reserve|maybeboard|maybe|considering|peut etre|leaders?|bases?|legends?|legendes?|champions?|chosen champion|battlefields?|champs de bataille|runes?|rune deck|hero|heros|weapons?|equipment|arena|units?|unites|spells?|sorts|gear|events?|evenements|characters?|personnages|actions?|items?|objets|locations?|lieux|songs?|programs?|programmes|creatures?|instants?|sorcery|sorceries|artifacts?|enchantments?|planeswalkers?|lands?|terrains|upgrades?|tokens?|don|arena cards|deck cards|cartes d arene|cartes du deck|pitch \d)$/;
const PITCH={red:'1',yellow:'2',blue:'3',rouge:'1',jaune:'2',bleu:'3',r:'1',y:'2',b:'3','1':'1','2':'2','3':'3'};

/* Découpe une liste texte en lignes { qty, name, code, pitch, section } */
function parse(text){
  const out=[];let section='';
  String(text||'').replace(/\r/g,'').split('\n').forEach(raw=>{
    let line=raw.replace(/\/\/.*$/,'').replace(/^\s*[-•*]\s+/,'').trim();
    if(!line||/^(name|nom|format|deck name|author|auteur|made with|created with|https?:)/i.test(line))return;
    /* « Commander », « Sideboard: », « Leader », « MainDeck: »… */
    const hdr=line.match(/^([A-Za-zÀ-ÿ !'’]+?)\s*(\(\d+\))?\s*(:?)\s*$/);
    if(hdr&&(hdr[3]||HEADERS.test(norm(hdr[1])))){section=norm(hdr[1]);return}
    /* « Hero: Katsu », « Weapons: A, B » (Fabrary) */
    const kv=line.match(/^(Hero|Héros|Weapons?|Armes?|Equipment|Équipements?|Legend|Légende|Champion|Leader|Base)\s*:\s*(.+)$/i);
    if(kv){const sec=norm(kv[1]);(/weapon|arme|equip/.test(sec)?kv[2].split(/\s*,\s*/):[kv[2]]).forEach(n=>out.push(item(1,n,sec)));return}
    let m=line.match(/^(\d+)\s*[xX×]?\s*[|]?\s*(.+)$/)||line.match(/^\((\d+)\)\s*(.+)$/);
    let qty,rest;
    if(m){qty=+m[1];rest=m[2]}
    else if((m=line.match(/^(.+?)\s*[xX×]\s*(\d+)$/))){qty=+m[2];rest=m[1]}
    else{qty=1;rest=line}
    if(qty<=0)return;
    out.push(item(qty,rest,section));
  });
  return out;
}
function item(qty,rest,section){
  let name=rest.trim(),code='',pitch='',set='',num='';
  /* Codes de cartes : OP01-016, ST21-017, EB01-007, P-001, SOR_005, SOR 005, LOF-123 */
  let c=name.match(/\b((?:OP|ST|EB|PRB|P)\d{0,2}-\d{3})(?![0-9])(?:_[a-z]+\d*)?/i);
  if(c){code=c[1].toUpperCase();name=name.replace(c[0],'').trim()}
  /* Magic / Cockatrice : « Name (SET) 123 *F* » */
  const ms=name.match(/\s+\(([A-Z0-9]{2,6})\)\s*([A-Za-z0-9★\-]+)?(\s+\*[A-Z]+\*)*\s*$/);
  if(ms){set=ms[1].toUpperCase();num=ms[2]||'';name=name.slice(0,ms.index).trim()}
  /* Riftbound (Piltover Archive…) : « Jhin - Virtuoso (UNL-181) » */
  /* aussi « (SFD-R06) » (runes) et « (SFD-153-P) » (promos) */
  const pc=!set&&!code&&name.match(/\s*\(([A-Z]{2,5})-([A-Z]?\d{1,4}[a-z*]?)(?:-[A-Z]{1,3})?\)\s*$/i);
  if(pc){set=pc[1].toUpperCase();num=pc[2];name=name.slice(0,pc.index).trim()}
  /* Star Wars : « SOR_005 » ou « | SOR | 005 » */
  const sw=(rest.match(/\b([A-Z]{3})[_ ](\d{3})\b/));if(!set&&sw&&!code){set=sw[1];num=sw[2];name=name.replace(sw[0],'').trim()}
  /* Flesh and Blood : « Name (red) » ou « Name (1) » */
  const pt=name.match(/\s*\((red|yellow|blue|rouge|jaune|bleu|[123])\)\s*$/i)||name.match(/\s+-\s+(red|yellow|blue)\s*$/i);
  if(pt){pitch=PITCH[pt[1].toLowerCase()];name=name.slice(0,pt.index).trim()}
  name=name.replace(/\s*\*[A-Z]+\*\s*$/,'').replace(/^\|\s*|\s*\|$/g,'').replace(/\s*\|\s*/g,' - ').trim();
  return {qty,name,code,pitch,set,num,section:section||''};
}
/* Index nom → carte. keys(c) renvoie les noms sous lesquels on peut retrouver une carte */
/* Un même nom peut désigner plusieurs cartes (ex. « Elsa ») : ces noms ambigus sont notés
   et ne servent jamais à deviner une carte. */
const ident=x=>x.key||norm((x.n||'')+' '+(x.s||''));
function index(cards,keys){
  const m=new Map();m.amb=new Set();
  cards.forEach(c=>keys(c).forEach(k=>{k=norm(k);if(!k)return;
    if(!m.has(k))m.set(k,c);else if(m.get(k)!==c&&ident(m.get(k))!==ident(c))m.amb.add(k)}));
  return m;
}
function find(idx,e,extraKeys){
  const tries=[...(extraKeys?extraKeys(e):[]),e.code,e.set&&e.num&&e.set+'-'+e.num.replace(/^0+(?=\d)/,''),e.pitch&&e.name+' '+e.pitch,e.name,e.name.replace(/\s*[-–,:]\s*/,' '),e.name.replace(/\s*\([^)]*\)\s*$/,''),e.name.split(/\s+[-–]\s+|,\s+/)[0]];
  for(const t of tries){if(!t)continue;const k=norm(t);if(idx.amb&&idx.amb.has(k))continue;const c=idx.get(k);if(c)return c}
  return null;
}
const isSide=s=>/side|reserve|maybe|consider|peut etre/.test(s);
const isMaybe=s=>/maybe|consider|peut etre/.test(s);

/* Fenêtre d'import */
function importModal(o){
  openModal(`<h3>📥 ${esc(o.title||'Importer une liste')}</h3>
    <p class="m">Colle la liste exportée depuis un site (bouton « Exporter » ou « Copier en texte »).</p>
    ${o.help?`<p class="note" style="margin-top:0">${o.help}</p>`:''}
    <textarea class="field" id="ioTxt" placeholder="${esc(o.placeholder||'4 Nom de la carte')}"></textarea>
    <button class="btn" id="ioGo">Importer</button><button class="btn ghost" id="ioNo">Annuler</button>`);
  $('#ioNo').onclick=closeModal;
  $('#ioGo').onclick=async()=>{
    const t=$('#ioTxt').value;if(!t.trim())return;
    const b=$('#ioGo');b.disabled=true;b.textContent='Import en cours…';
    try{await o.onImport(t)}catch(e){b.disabled=false;b.textContent='Importer';toast('Import impossible : '+esc(e.message||'erreur'),3000)}
  };
}
/* Résumé après l'import */
function report(added,missing){
  const n=added.reduce((a,x)=>a+x,0);
  openModal(`<h3>${missing.length?'⚠️':'✅'} Import terminé</h3><p class="m">${n} carte${n>1?'s':''} importée${n>1?'s':''}.</p>
    ${missing.length?`<p class="note" style="margin-top:0">Cartes non trouvées (vérifie le nom ou mets les cartes à jour) :</p><div class="swd-txt">${missing.map(e=>esc(e.qty+' '+(e.code?e.code+' ':'')+(!e.name&&e.set?e.set+' '+e.num:'')+e.name)).join('\n')}</div>`:''}
    <button class="btn" id="ioOk">OK</button>`);
  $('#ioOk').onclick=closeModal;
}
function exportModal(title,text,help){
  openModal(`<h3>📤 ${esc(title)}</h3>${help?`<p class="m">${help}</p>`:''}<textarea class="field" id="dT" readonly>${esc(text)}</textarea>
    <button class="btn" id="dCopy">Copier</button><button class="btn ghost" id="dTClose">Fermer</button>`);
  $('#dCopy').onclick=()=>{const ta=$('#dT');ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}
    try{navigator.clipboard&&navigator.clipboard.writeText(text);ok=true}catch(e){}
    toast(ok?'Liste copiée':'Sélectionne le texte pour le copier',1800)};
  $('#dTClose').onclick=closeModal;
}
/* ---------- Stockage des bases de cartes ----------
   localStorage est limité à ~5 Mo pour TOUS les jeux : on range les cartes dans IndexedDB.
   Les anciennes données de localStorage sont déplacées automatiquement. */
let dbP=null;
function db(){
  if(!dbP)dbP=new Promise((res,rej)=>{
    try{const r=indexedDB.open('cdp_cards',1);
      r.onupgradeneeded=()=>r.result.createObjectStore('kv');
      r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}
  });
  return dbP;
}
const cardDB={
  async get(k){
    try{
      const d=await db();
      const v=await new Promise((res,rej)=>{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
      if(v!=null)return v;
    }catch(e){}
    /* migration depuis localStorage */
    try{const raw=localStorage.getItem(k);if(raw){const o=JSON.parse(raw);if(await cardDB.set(k,o))localStorage.removeItem(k);return o}}catch(e){}
    return null;
  },
  async set(k,v){
    try{
      const d=await db();
      await new Promise((res,rej)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=res;t.onerror=()=>rej(t.error)});
      try{localStorage.removeItem(k)}catch(e){}
      return true;
    }catch(e){
      try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e2){return false}
    }
  }
};
window.cardDB=cardDB;
window.deckIO={parse,index,find,norm,isSide,isMaybe,importModal,report,exportModal};
})();

/* Images One Piece : si le site officiel refuse l'image, on essaie OPTCG API,
   puis on dessine une carte de remplacement avec le code. */
document.addEventListener('error',e=>{
  const img=e.target;if(!img||img.tagName!=='IMG')return;
  const src=img.getAttribute('src')||'';
  let m=src.match(/onepiece-cardgame\.com\/images\/cardlist\/card\/([A-Z0-9]+-\d{3})/i);
  if(m){img.src='https://optcgapi.com/media/static/Card_Images/'+m[1].toUpperCase()+'.jpg';return}
  m=src.match(/optcgapi\.com\/.*\/([A-Z0-9]+-\d{3})\.jpg/i);
  if(m){const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 63 88"><rect width="63" height="88" rx="4" fill="#3a0d0d"/><text x="31.5" y="40" fill="#f3c969" font-family="sans-serif" font-size="9" font-weight="bold" text-anchor="middle">☠</text><text x="31.5" y="54" fill="#fff" font-family="sans-serif" font-size="7.5" text-anchor="middle">${m[1].toUpperCase()}</text></svg>`;
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}
},true);
