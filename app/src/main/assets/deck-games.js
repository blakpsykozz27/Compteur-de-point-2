/* ============================================================
   Règles et sources de cartes de chaque jeu (versions test)
   Magic · Flesh and Blood · Lorcana · Riftbound · One Piece
   ============================================================ */
"use strict";
(function(){
const D=window.deckCore,get=D.getJson,norm=D.norm;
const has=(a,x)=>(a||[]).includes(x);
const uniq=a=>[...new Set(a)];

/* ======================= MAGIC (Scryfall, recherche en ligne) ======================= */
const MTG_FMT={
  standard:{label:'Standard',desc:'60 cartes · 4 ex.',sf:'standard',min:60,side:15},
  pioneer:{label:'Pioneer',desc:'60 cartes · 4 ex.',sf:'pioneer',min:60,side:15},
  modern:{label:'Modern',desc:'60 cartes · 4 ex.',sf:'modern',min:60,side:15},
  legacy:{label:'Legacy',desc:'60 cartes · 4 ex.',sf:'legacy',min:60,side:15},
  vintage:{label:'Vintage',desc:'60 cartes · 4 ex. · cartes restreintes à 1',sf:'vintage',min:60,side:15},
  pauper:{label:'Pauper',desc:'Communes · 60 cartes',sf:'pauper',min:60,side:15},
  premodern:{label:'Premodern',desc:'60 cartes · 4 ex. · cartes de 1995 à 2003',sf:'premodern',min:60,side:15},
  commander:{label:'Commander',desc:'100 cartes · singleton',sf:'commander',total:100,cmd:true,side:0},
  duel:{label:'Duel Commander',desc:'100 cartes · singleton',sf:'duel',total:100,cmd:true,side:0},
  brawl:{label:'Brawl',desc:'100 cartes · singleton · commandant ou planeswalker',sf:'brawl',total:100,cmd:true,pw:true,side:0},
  standardbrawl:{label:'Standard Brawl',desc:'60 cartes · singleton · cartes Standard',sf:'standardbrawl',total:60,cmd:true,pw:true,side:0}
};
const MTG_TYPES=[['Creature','Créature'],['Planeswalker','Planeswalker'],['Battle','Bataille'],['Instant','Éphémère'],['Sorcery','Rituel'],['Artifact','Artefact'],['Enchantment','Enchantement'],['Land','Terrain']];
let mtgLang=load('cdp_mtg_lang','fr');
function mtgTrim(c){
  const f=c.card_faces||[],img=(o,k)=>o&&o.image_uris&&o.image_uris[k];
  const tl=c.type_line||(f[0]&&f[0].type_line)||'';
  const t=(MTG_TYPES.find(x=>tl.includes(x[0]))||['Other','Autre']);
  const name=c.printed_name||(f[0]&&f[0].printed_name&&f.map(x=>x.printed_name||x.name).join(' // '))||c.name;
  const txt=c.printed_text||c.oracle_text||f.map(x=>(x.printed_text||x.oracle_text||'')).join('\n—\n');
  const pt=c.power!=null?`${c.power}/${c.toughness}`:c.loyalty?`★${c.loyalty}`:(f[0]&&f[0].power!=null?`${f[0].power}/${f[0].toughness}`:'');
  return {u:c.id,n:name,s:'',t:t[0],tn:c.printed_type_line||tl,cols:(c.colors||(f[0]&&f[0].colors)||[]).length?(c.colors||f[0].colors):['C'],
    c:Math.round(c.cmc||0),stats:pt,txt,im:img(c,'normal')||img(f[0],'normal')||'',ib:img(f[1],'normal')||'',
    set:(c.set||'').toUpperCase(),num:c.collector_number,key:norm(c.name),en:c.name,
    leg:c.legalities||{},idn:c.color_identity||[],basic:/Basic/.test(tl)&&/Land/.test(tl),
    cmd:(/Legendary/.test(tl)&&/Creature/.test(tl))||/can be your commander/i.test(c.oracle_text||''),
    pw:/Legendary/.test(tl)&&/Planeswalker/.test(tl),restricted:{},
    search:c.name+' '+tl};
}
const MTG_SUBS=[['#Types'],['leg','Légendaire','','t:legendary'],['equip','Équipement','','t:equipment'],['aura','Aura','','t:aura'],['veh','Véhicule','','t:vehicle'],['saga','Saga','','t:saga'],
  ['basic','Terrain de base','','t:basic'],['nbl','Terrain non-base','','t:land -t:basic'],['tok','Crée des jetons','','o:"create" o:token'],
  ['#Capacités'],['fly','Vol','','kw:flying'],['haste','Célérité','','kw:haste'],['dt','Contact mortel','','kw:deathtouch'],['ll','Lien de vie','','kw:lifelink'],['tr','Piétinement','','kw:trample'],
  ['flash','Flash','','kw:flash'],['vig','Vigilance','','kw:vigilance'],['fs','Initiative','','kw:"first strike"'],['ward','Ward','','kw:ward'],['ind','Indestructible','','kw:indestructible'],
  ['#Éditions et raretés'],['sld','Secret Lair','','e:sld'],['c','Commune','','r:common'],['u','Inhabituelle','','r:uncommon'],['r','Rare','','r:rare'],['m','Mythique','','r:mythic']].map(x=>[x[0],x[1],()=>true,x[3]]);
/* Recherche Magic : chaque mot dans le nom, le texte de règles ou la ligne de type ;
   un mot-clé écrit en français (vol, célérité…) cherche la capacité correspondante. Syntaxe Scryfall acceptée telle quelle. */
function mtgWords(q){
  q=q.trim();
  if(/[:<>=!]|\b(or|and)\b/i.test(q))return q;
  const kw={};MTG_SUBS.forEach(x=>{if(x[0][0]!=='#'&&/^kw:|^t:/.test(x[3]))kw[norm(x[1])]=x[3]});
  const terms=[];q.replace(/"([^"]+)"|(\S+)/g,(m,a,b)=>{terms.push(a||b)});
  const out=[];
  for(let i=0;i<terms.length;i++){
    const two=i+1<terms.length?norm(terms[i]+' '+terms[i+1]):'';
    if(two&&kw[two]){out.push(kw[two]);i++;continue}
    const w=terms[i],k=kw[norm(w)];
    if(k){out.push(k);continue}
    if(w.length<3){out.push(/\s/.test(w)?'"'+w+'"':w);continue}
    const qw=/\s/.test(w)?'"'+w.replace(/"/g,'')+'"':w.replace(/"/g,'');
    out.push(`(${/\s/.test(w)?'name:'+qw:qw} or o:${/\s/.test(w)?qw:'"'+qw+'"'} or t:${qw})`);
  }
  return out.join(' ');
}
const mtgLegal=(c,fm)=>c.leg[fm.sf]==='legal'||c.leg[fm.sf]==='restricted';
function mtgIdentity(ctx){return uniq(ctx.slots('cmd').flatMap(c=>c.idn))}
D.register({
  id:'mtg',title:'Magic',sym:'✦',grad:['#3a2a12','#b8862e'],mode:'search',curveLabel:'Courbe de mana',curveSkip:c=>c.t==='Land',colorLabel:'Couleurs',
  note:'Version de test : cartes depuis Scryfall, la base de référence de Magic.',
  langs:[['fr','Français','Cartes imprimées en français'],['en','English','Toutes les cartes']],
  lang:()=>mtgLang,setLang:l=>{mtgLang=l;store('cdp_mtg_lang',l)},
  formats:MTG_FMT,defaultFormat:'commander',
  slots:[{k:'cmd',label:'Commandant',n:2,min:1,hint:'2 seulement avec Partenaire',formats:['commander','duel','brawl','standardbrawl'],accepts:(c,deck)=>c.cmd||(MTG_FMT[deck.format].pw&&c.pw),unique:true}],
  slotsCountCopies:true,
  types:[['all','Tout'],...MTG_TYPES.map(([k,l])=>[k,l+'s'])],
  subs:MTG_SUBS,
  colors:[['W','#f4ecd2','Blanc'],['U','#3d7fd6','Bleu'],['B','#2a2530','Noir'],['R','#d6402e','Rouge'],['G','#2e9150','Vert'],['C','#a9a9b3','Incolore']],
  costMax:7,
  groups:MTG_TYPES.map(([k,l])=>[k,l+'s',c=>c.t===k]),
  zoneFor:()=> 'main',
  deckColors(deck,ctx){
    let k=MTG_FMT[deck.format].cmd&&ctx.slots('cmd').length?mtgIdentity(ctx):[...new Set(Object.keys(deck.zones.main).map(ctx.card).filter(Boolean).flatMap(c=>c.cols))];
    k=['W','U','B','R','G','C'].filter(x=>k.includes(x));
    return k.length>1?k.filter(x=>x!=='C'):k;
  },
  async search(F,deck,ctx,sk,next){
    const fm=MTG_FMT[deck.format];
    if(!next){
      const p=[];if(F.q.trim())p.push(mtgWords(F.q));
      p.push('f:'+fm.sf,'game:paper');
      if(sk)p.push(fm.pw?'(is:commander or (t:legendary t:planeswalker))':'is:commander');
      else if(F.type!=='all')p.push('t:'+F.type.toLowerCase());
      if(F.color)p.push(F.color==='C'?'c:c':'c:'+F.color.toLowerCase());
      const sel=sk?[]:ctx.subGroups(MTG_SUBS);
      sel.forEach(g=>p.push(g.length>1?'('+g.map(x=>x[3]).join(' or ')+')':g[0][3]));
      const sld=sel.some(g=>g.some(x=>x[0]==='sld'));
      if(F.cost!=null)p.push(F.cost>=7?'mv>=7':'mv='+F.cost);
      if(fm.cmd&&!sk){const id=mtgIdentity(ctx);if(ctx.slots('cmd').length)p.push(id.length?'id<='+id.join('').toLowerCase():'id:c')}
      /* en français : la version française si elle existe, sinon l'anglaise (Secret Lair, cartes jamais traduites…) */
      if(mtgLang==='fr'&&!sld)p.push('(lang:fr or (lang:en -in:fr))');
      next='https://api.scryfall.com/cards/search?order=name&unique=cards&q='+encodeURIComponent(p.join(' '));
    }
    let j;
    try{j=await get(next)}catch(e){
      if(/404/.test(e.message))return {cards:[],next:null,total:0};
      if(/lang%3Aen%20-in%3Afr/.test(next)){try{j=await get(next.replace(encodeURIComponent('(lang:fr or (lang:en -in:fr))'),'lang%3Afr'))}catch(e2){if(/404/.test(e2.message))return {cards:[],next:null,total:0};throw e2}}
      else throw e;
    }
    return {cards:(j.data||[]).map(mtgTrim),next:j.has_more?j.next_page:null,total:j.total_cards||0};
  },
  /* Toutes les illustrations d'une carte (éditions, Secret Lair, versions alternatives…) */
  async printings(c){
    const q='!"'+(c.en||c.n).replace(/"/g,'')+'" game:paper'+(mtgLang==='fr'?' (lang:fr or lang:en)':'');
    let next='https://api.scryfall.com/cards/search?order=released&dir=desc&unique=prints&include_extras=true&include_variations=true&q='+encodeURIComponent(q);
    const out=[];
    for(let i=0;i<4&&next;i++){
      let j;try{j=await get(next)}catch(e){if(/404/.test(e.message))break;throw e}
      (j.data||[]).forEach(x=>{const t=mtgTrim(x);t.setName=x.set_name||'';t.lang=x.lang;if(t.im)out.push(t)});
      next=j.has_more?j.next_page:null;
    }
    return out;
  },
  importHelp:'Moxfield : Plus → Exporter → Copier en texte. Archidekt, MTG Arena et MTGO marchent aussi. Les cartes sont cherchées sur Scryfall (connexion nécessaire).',
  importExample:'Commander\n1 Atraxa, Praetors\' Voice\n\nDeck\n1 Sol Ring\n36 Forest',
  exportHelp:'Format MTG Arena / Moxfield : colle-le dans « Importer » sur Moxfield, Archidekt ou Arena.',
  async resolveImport(entries){
    const ids=[],seen=new Map();
    entries.forEach(e=>{const byNum=!e.name&&e.set&&e.num,k=byNum?e.set+'|'+e.num:'n|'+deckIO.norm(e.name);
      if(!seen.has(k)){seen.set(k,ids.length);ids.push(byNum?{set:e.set.toLowerCase(),collector_number:e.num}:{name:e.name.split(/\s+\/\/?\s+/)[0]})}});
    const got=[];
    for(let i=0;i<ids.length;i+=75){
      const j=await window.swdPostJson('https://api.scryfall.com/cards/collection',{identifiers:ids.slice(i,i+75)});
      (j.data||[]).forEach(c=>got.push(mtgTrim(c)));
    }
    const byName=new Map(),bySet=new Map();
    got.forEach(c=>{byName.set(deckIO.norm(c.en),c);byName.set(deckIO.norm(c.en.split(' // ')[0]),c);bySet.set(c.set+'|'+c.num,c)});
    return entries.map(e=>(!e.name&&e.set&&e.num&&bySet.get(e.set+'|'+e.num))||byName.get(deckIO.norm(e.name))||byName.get(deckIO.norm(e.name.split(/\s*\/\/?\s*/)[0]))||null);
  },
  exportText(deck,ctx){
    const fm=MTG_FMT[deck.format],line=(n,c)=>`${n} ${c.en||c.n} (${c.set}) ${c.num}`;
    const z=k=>Object.entries(deck.zones[k]).map(([u,n])=>ctx.card(u)&&line(n,ctx.card(u))).filter(Boolean).join('\n');
    let t='';
    if(fm.cmd&&ctx.slots('cmd').length)t+='Commander\n'+ctx.slots('cmd').map(c=>line(1,c)).join('\n')+'\n\n';
    t+='Deck\n'+z('main');
    if(ctx.sum(deck.zones.side))t+='\n\nSideboard\n'+z('side');
    return t;
  },
  maxCopies:(c,deck)=>{const fm=MTG_FMT[deck.format];return c.basic?null:fm.cmd||c.leg[fm.sf]==='restricted'?1:4},
  issues(c,deck,ctx){
    const fm=MTG_FMT[deck.format],out=[];
    if(!mtgLegal(c,fm))out.push(['Hors format']);
    if(fm.cmd&&ctx.slots('cmd').length){const id=mtgIdentity(ctx);if(c.idn.some(x=>!id.includes(x)))out.push(['Couleurs'])}
    return out;
  },
  zoneStats(deck,ctx){
    const fm=MTG_FMT[deck.format],m=ctx.sum(deck.zones.main),s=ctx.sum(deck.zones.side);
    if(fm.cmd){const t=m+ctx.slots('cmd').length;return [[`🂠 ${t}/${fm.total}`,t===fm.total]]}
    return [[`🂠 ${m}/${fm.min}`,m>=fm.min],[`Sideboard ${s}/${fm.side}`,s<=fm.side]];
  },
  rules(deck,ctx){
    const fm=MTG_FMT[deck.format],p=[],m=ctx.sum(deck.zones.main),s=ctx.sum(deck.zones.side);
    const all=[...Object.keys(deck.zones.main),...Object.keys(deck.zones.side)].map(ctx.card).filter(Boolean);
    if(fm.cmd){
      const cm=ctx.slots('cmd');
      if(!cm.length)p.push('Choisis ton commandant');
      if(m+cm.length!==fm.total)p.push(`Deck : ${m+cm.length}/${fm.total} cartes (commandant compris)`);
      if(s)p.push('Pas de sideboard en Commander');
      const id=mtgIdentity(ctx),out=all.filter(c=>c.idn.some(x=>!id.includes(x)));
      if(cm.length&&out.length)p.push(`Hors des couleurs du commandant : ${uniq(out.map(c=>c.n)).join(', ')}`);
      cm.filter(c=>!mtgLegal(c,fm)).forEach(c=>p.push(`${c.n} n'est pas autorisé comme commandant`));
    }else{
      if(m<fm.min)p.push(`Deck : ${m}/${fm.min} cartes minimum`);
      if(s>fm.side)p.push(`Sideboard : ${s}/${fm.side} cartes maximum`);
    }
    const mx=fm.cmd?1:4,cnt={};
    all.forEach(c=>{if(c.leg[fm.sf]==='restricted'){const n=(deck.zones.main[c.u]||0)+(deck.zones.side[c.u]||0);if(n>1)p.push(`${c.n} est restreinte : 1 exemplaire maximum`)}});
    all.concat(fm.cmd?ctx.slots('cmd'):[]).forEach(c=>{if(!c.basic)cnt[c.key]=(cnt[c.key]||0)+((deck.zones.main[c.u]||0)+(deck.zones.side[c.u]||0)||1)});
    Object.entries(cnt).forEach(([k,n])=>{if(n>mx){const c=all.find(x=>x.key===k)||{n:k};p.push(`${c.n} : ${n} exemplaires (max ${mx})`)}});
    const ill=all.filter(c=>!mtgLegal(c,fm));
    if(ill.length)p.push(`Interdites dans ce format : ${uniq(ill.map(c=>c.n)).join(', ')}`);
    return p;
  }
});

/* ======================= FLESH AND BLOOD (the-fab-cube) ======================= */
const FAB_CLASSES=['Adjudicator','Assassin','Bard','Brute','Guardian','Illusionist','Mechanologist','Merchant','Necromancer','Ninja','Pirate','Ranger','Runeblade','Shapeshifter','Thief','Warrior','Wizard','Generic'];
const FAB_TALENTS=['Chaos','Draconic','Earth','Elemental','Ice','Light','Lightning','Mystic','Revered','Reviled','Royal','Shadow'];
const FAB_FMT={
  blitz:{label:'Blitz',desc:'Héros jeune · 40 cartes · 2 ex.',min:40,max:40,pool:52,copies:2,young:true,lg:'blitz'},
  sage:{label:'Silver Age',desc:'Héros jeune · communes, rares et basiques · 40 cartes · 2 ex.',min:40,max:40,pool:55,copies:2,young:true,lg:'sage'},
  cc:{label:'Classic Constructed',desc:'Héros adulte · 60+ · 3 ex.',min:60,pool:80,copies:3,young:false,lg:'cc'},
  ll:{label:'Living Legend',desc:'Héros adulte · 60+ · 3 ex. · héros Living Legend autorisés',min:60,pool:80,copies:3,young:false,lg:'ll'}
};
let fabLang=load('cdp_fab_lang','fr');
const FAB_PITCH={'1':['#d6402e','Rouge'],'2':['#e9c440','Jaune'],'3':['#3d7fd6','Bleu']};
const fabKind=c=>has(c.ty,'Hero')?'Hero':has(c.ty,'Weapon')?'Weapon':has(c.ty,'Equipment')?'Equipment':'Deck';
function fabTrim(c){
  const pr=(c.printings||[]).find(p=>p.image_url&&p.foiling==='S')||(c.printings||[]).find(p=>p.image_url)||{};
  const ty=c.types||[];
  const t=has(ty,'Hero')?'Hero':has(ty,'Weapon')?'Weapon':has(ty,'Equipment')?'Equipment':has(ty,'Attack')&&has(ty,'Action')?'Attack':has(ty,'Action')?'Action':has(ty,'Instant')?'Instant':has(ty,'Defense Reaction')||(has(ty,'Defense')&&has(ty,'Reaction'))?'DefRe':has(ty,'Attack Reaction')||(has(ty,'Attack')&&has(ty,'Reaction'))?'AtkRe':'Other';
  const pw=c.power!==''?c.power:null,df=c.defense!==''?c.defense:null;
  return {u:c.unique_id,n:c.name,nEn:c.name,tnEn:c.type_text,txtEn:c.functional_text_plain||'',imEn:pr.image_url||'',s:'',ty,t,tn:c.type_text,cols:c.pitch?[c.pitch]:[],c:c.cost===''?null:c.cost,
    stats:[pw!=null?'⚔'+pw:'',df!=null?'🛡'+df:'',c.health?'❤'+c.health:''].filter(Boolean).join(' '),
    txt:c.functional_text_plain||'',im:pr.image_url||'',set:pr.set_id||'',num:pr.id||'',key:norm(c.name)+'|'+c.pitch,
    young:has(ty,'Young'),
    leg:{blitz:c.blitz_legal&&!c.blitz_banned,cc:c.cc_legal&&!c.cc_banned,ll:c.ll_legal&&!c.ll_banned,sage:c.silver_age_legal&&!c.silver_age_banned},
    ll:{blitz:!!c.blitz_living_legend,cc:!!c.cc_living_legend},search:c.type_text};
}
function fabAllowed(c,hero){
  if(!hero)return true;
  const words=[...FAB_CLASSES,...FAB_TALENTS].filter(w=>has(c.ty,w)&&w!=='Generic');
  return words.every(w=>has(hero.ty,w));
}
D.register({
  id:'fab',title:'Flesh and Blood',sym:'⚔',grad:['#3b0d0d','#a3262a'],mode:'download',curveLabel:'Courbe de coût',colorLabel:'Pitch',
  note:'Version de test : cartes depuis la base libre the-fab-cube, en français quand la traduction existe.',size:'Environ 4 à 8 Mo à télécharger une seule fois.',
  formats:FAB_FMT,defaultFormat:'blitz',
  langs:[['fr','Français','Cartes traduites'],['en','English','Texte officiel']],
  lang:()=>fabLang,setLang:l=>{fabLang=l;store('cdp_fab_lang',l)},
  async download(prog){
    prog(0,2);
    const j=await get('https://raw.githubusercontent.com/the-fab-cube/flesh-and-blood-cards/develop/json/english/card.json');
    prog(1,2);
    const list=(Array.isArray(j)?j:[]).filter(c=>!has(c.types,'Token')&&!has(c.types,'Mentor')||has(c.types,'Hero')).map(fabTrim);
    /* Traductions françaises : mêmes identifiants que les cartes anglaises */
    try{
      const fr=await get('https://raw.githubusercontent.com/the-fab-cube/flesh-and-blood-cards/develop/json/french/card.json'),by={};
      list.forEach(c=>by[c.u]=c);
      (Array.isArray(fr)?fr:[]).forEach(f=>{const c=by[f.unique_id];if(!c)return;
        const pr=(f.printings||[]).find(p=>p.image_url)||{};
        c.nFr=f.name;c.tnFr=f.type_text;c.txtFr=f.functional_text_plain||'';c.imFr=pr.image_url||''});
    }catch(e){}
    prog(2,2);
    return list;
  },
  localize(list){list.forEach(c=>{const f=fabLang==='fr';
    c.n=(f&&c.nFr)||c.nEn||c.n;c.tn=(f&&c.tnFr)||c.tnEn||c.tn;c.txt=(f&&c.txtFr)||c.txtEn||c.txt;c.im=(f&&c.imFr)||c.imEn||c.im;
    c.search=[c.nEn,c.nFr,c.tnEn,c.tnFr].filter(Boolean).join(' ')})},
  importHelp:'Fabrary : Exporter → Copier la liste. Les listes « 2x Nom (red) » ou « (2) Nom (red) » marchent aussi.',
  importExample:'Hero: Katsu, the Wanderer\n\n2x Ancestral Empowerment (red)\n1x Mask of Momentum',
  importKeys:c=>[c.nEn+' '+c.cols[0],c.nFr&&c.nFr+' '+c.cols[0],c.nEn,c.nFr].filter(Boolean),
  exportHelp:'Format texte de Fabrary (noms anglais, couleur de pitch entre parenthèses).',
  exportText(deck,ctx){
    const P={'1':'red','2':'yellow','3':'blue'},h=ctx.slots('hero')[0],nm=c=>c.nEn||c.n;
    const line=(n,c)=>`${n}x ${nm(c)}${P[c.cols[0]]?' ('+P[c.cols[0]]+')':''}`;
    const z=k=>Object.entries(deck.zones[k]||{}).map(([u,n])=>ctx.card(u)&&line(n,ctx.card(u))).filter(Boolean).join('\n');
    let t=`Hero: ${h?nm(h):''}\nFormat: ${FAB_FMT[deck.format].label}\n\nArena cards\n${z('arena')}\n\nDeck cards\n${z('main')}`;
    if(ctx.sum(deck.zones.side))t+='\n\nSideboard\n'+z('side');
    return t;
  },
  slots:[{k:'hero',label:'Héros',n:1,accepts:(c,deck)=>c.t==='Hero'&&c.young===FAB_FMT[deck.format].young}],
  subs:[['#Classes'],['Generic','Générique'],['Warrior','Guerrier'],['Ninja','Ninja'],['Guardian','Gardien'],['Brute','Brute'],['Wizard','Sorcier'],['Mechanologist','Mécanologiste'],['Ranger','Ranger'],
    ['Runeblade','Runeblade'],['Illusionist','Illusionniste'],['Assassin','Assassin'],['Necromancer','Nécromancien'],['Thief','Voleur'],['Pirate','Pirate'],['Bard','Barde'],['Merchant','Marchand'],['Shapeshifter','Métamorphe'],['Adjudicator','Adjudicator'],
    ['#Talents'],['Draconic','Draconique'],['Earth','Terre'],['Ice','Glace'],['Lightning','Foudre'],['Elemental','Élémentaire'],['Light','Lumière'],['Shadow','Ombre'],['Mystic','Mystique'],['Royal','Royal'],
    ['#Sous-types'],['Aura','Aura'],['Item','Objet'],['Ally','Allié'],['Arrow','Flèche'],['Off-Hand','Main secondaire'],['Trap','Piège'],['Affliction','Affliction'],['Landmark','Lieu'],['Token','Jeton']]
    .map(([k,l])=>[k,l,c=>has(c.ty,k)])
    .concat([['#Mots-clés'],['goagain','Go again',c=>/go again/i.test((c.txtEn||c.txt||''))],['dominate','Dominate',c=>/dominate/i.test((c.txtEn||c.txt||''))],['ambush','Ambush',c=>/ambush/i.test((c.txtEn||c.txt||''))],['blade','Arcane',c=>/arcane damage/i.test((c.txtEn||c.txt||''))]]),
  types:[['all','Tout'],['Hero','Héros'],['Weapon','Armes'],['Equipment','Équipements'],['Attack','Attaques'],['Action','Actions'],['Instant','Instantanés'],['DefRe','Réactions déf.'],['AtkRe','Réactions att.']],
  colors:[['1','#d6402e','Rouge'],['2','#e9c440','Jaune'],['3','#3d7fd6','Bleu']],
  costMax:4,
  hideInAll:c=>c.t==='Hero',
  deckLabels(deck,ctx){
    const h=ctx.slots('hero')[0],out=[];
    if(h)[...FAB_CLASSES,...FAB_TALENTS].filter(w=>has(h.ty,w)&&w!=='Generic').forEach(w=>out.push([w,'#8a8a96']));
    const cnt={};Object.entries(deck.zones.main).forEach(([u,n])=>{const c=ctx.card(u);if(c&&c.cols[0])cnt[c.cols[0]]=(cnt[c.cols[0]]||0)+n});
    ['1','2','3'].filter(k=>cnt[k]).forEach(k=>out.push([`${FAB_PITCH[k][1]} ${cnt[k]}`,FAB_PITCH[k][0]]));
    return out;
  },
  filterExtra:(c,deck,ctx,sk)=>sk?true:fabAllowed(c,ctx.slots('hero')[0]),
  extraZones:[{k:'arena',label:'Armes et équipements'}],
  groups:[['Attack','Attaques',c=>c.t==='Attack'],['Action','Actions',c=>c.t==='Action'],['Instant','Instantanés',c=>c.t==='Instant'],['DefRe','Réactions',c=>c.t==='DefRe'||c.t==='AtkRe']],
  zoneFor:c=>c.t==='Hero'?null:(c.t==='Weapon'||c.t==='Equipment')?'arena':'main',
  maxCopies:(c,deck)=>FAB_FMT[deck.format].copies,
  issues(c,deck,ctx){
    const fm=FAB_FMT[deck.format],o=[];
    if(!c.leg[fm.lg])o.push(['Hors format']);
    if(c.t==='Hero'&&c.ll[fm.lg])o.push(['Living Legend']);
    if(c.t!=='Hero'&&!fabAllowed(c,ctx.slots('hero')[0]))o.push(['Classe']);
    return o;
  },
  headExtra(deck,ctx){
    const m=Object.keys(deck.zones.main).map(ctx.card).filter(Boolean),q=c=>deck.zones.main[c.u];
    const p=['1','2','3'].map(k=>[k,m.filter(c=>has(c.cols,k)).reduce((a,c)=>a+q(c),0)]).filter(x=>x[1]);
    return p.length?`<div class="dk-zone">${p.map(([k,n])=>`<span class="dk-chip" style="background:${FAB_PITCH[k][0]}">${FAB_PITCH[k][1]} ${n}</span>`).join('')}</div>`:'';
  },
  zoneStats(deck,ctx){
    const fm=FAB_FMT[deck.format],m=ctx.sum(deck.zones.main),a=ctx.sum(deck.zones.arena),s=ctx.sum(deck.zones.side);
    return [[`🂠 ${m}/${fm.max||fm.min+'+'}`,fm.max?m===fm.max:m>=fm.min],[`⚔ ${a}`,true],[`Pool ${m+a+s}/${fm.pool}`,m+a+s<=fm.pool]];
  },
  rules(deck,ctx){
    const fm=FAB_FMT[deck.format],p=[],h=ctx.slots('hero')[0];
    const m=ctx.sum(deck.zones.main),a=ctx.sum(deck.zones.arena),s=ctx.sum(deck.zones.side);
    if(!h)p.push('Choisis ton héros');
    else{if(h.young!==fm.young)p.push(fm.young?'Le Blitz demande un héros jeune':'Ce format demande un héros adulte');
      if(!h.leg[fm.lg]&&!(deck.format==='ll'))p.push(`${h.n} n'est pas autorisé dans ce format`);
      if(h.ll[fm.lg])p.push(`${h.n} est Living Legend : interdit dans ce format`)}
    if(fm.max&&m!==fm.max)p.push(`Deck : ${m}/${fm.max} cartes exactement`);
    if(!fm.max&&m<fm.min)p.push(`Deck : ${m}/${fm.min} cartes minimum`);
    if(m+a+s>fm.pool)p.push(`Pool : ${m+a+s}/${fm.pool} cartes maximum (deck + armes, équipements, réserve)`);
    const all=['main','arena','side'].flatMap(z=>Object.keys(deck.zones[z]).map(u=>[ctx.card(u),deck.zones[z][u]])).filter(x=>x[0]);
    const cnt={};all.forEach(([c,n])=>cnt[c.key]=(cnt[c.key]||0)+n);
    Object.entries(cnt).forEach(([k,n])=>{if(n>fm.copies){const c=all.find(x=>x[0].key===k)[0];p.push(`${c.n} (${(FAB_PITCH[c.cols[0]]||['','—'])[1]}) : ${n} exemplaires (max ${fm.copies})`)}});
    const cls=all.filter(([c])=>!fabAllowed(c,h)).map(([c])=>c.n);if(cls.length)p.push(`Pas de la classe du héros : ${uniq(cls).join(', ')}`);
    const ill=all.filter(([c])=>!c.leg[fm.lg]).map(([c])=>c.n);if(ill.length)p.push(`Interdites dans ce format : ${uniq(ill).join(', ')}`);
    return p;
  }
});

/* ======================= LORCANA (Lorcast) ======================= */
const LOR_INKS=[['Amber','#f0a500','Ambre'],['Amethyst','#7c3e8f','Améthyste'],['Emerald','#2a8934','Émeraude'],['Ruby','#c8102e','Rubis'],['Sapphire','#0089c4','Saphir'],['Steel','#8c9399','Acier']];
const LOR_FMT={core:{label:'Core',desc:'60+ · 2 encres · rotation',lg:'core'},infinity:{label:'Infinity',desc:'60+ · 2 encres · tout',lg:'infinity'}};
function lorTrim(c){
  const im=c.image_uris&&c.image_uris.digital||{},ty=c.type||[];
  return {ty,str:c.strength,wil:c.willpower,lore:c.lore,u:c.id,n:c.name,s:c.version||'',nEn:c.name,sEn:c.version||'',sc:String(c.set&&c.set.code||''),t:ty[0]||'',tn:ty.join(' · ')+(c.classifications&&c.classifications.length?' — '+c.classifications.join(', '):''),
    cols:c.inks&&c.inks.length?c.inks:(c.ink?[c.ink]:[]),c:c.cost,
    stats:[c.strength!=null?'⚔'+c.strength:'',c.willpower!=null?'🛡'+c.willpower:'',c.lore?'◆'+c.lore:''].filter(Boolean).join(' '),
    txt:c.text||'',txtEn:c.text||'',im:im.normal||im.small||'',imEn:im.normal||im.small||'',set:'Set '+(c.set&&c.set.code||''),num:c.collector_number,
    key:norm(c.name)+'|'+norm(c.version),leg:{core:(c.legalities||{}).core==='legal',infinity:(c.legalities||{}).infinity!=='banned'},
    ink:c.inkwell,search0:(c.classifications||[]).join(' ')+' '+(c.keywords||[]).join(' '),search:(c.classifications||[]).join(' ')+' '+(c.keywords||[]).join(' ')};
}
let lorLang=load('cdp_lor_lang','fr');
const lorInks=(deck,ctx)=>uniq(Object.keys(deck.zones.main).map(ctx.card).filter(Boolean).flatMap(c=>c.cols));
D.register({
  id:'lor',title:'Lorcana',sym:'❖',grad:['#0c2430','#1c8fa8'],mode:'download',curveLabel:'Courbe d\'encre',colorLabel:'Encres',
  note:'Version de test : cartes depuis Lorcast, avec les traductions françaises de LorcanaJSON quand elles existent.',size:'Quelques Mo à télécharger une seule fois.',
  formats:LOR_FMT,defaultFormat:'core',
  async download(prog){
    const sets=(await get('https://api.lorcast.com/v0/sets')).results||[],out={};
    for(let i=0;i<sets.length;i++){
      prog(i,sets.length);
      let j=await get('https://api.lorcast.com/v0/sets/'+encodeURIComponent(sets[i].id)+'/cards');
      if(!Array.isArray(j))j=j.results||j.data||[];
      j.forEach(c=>{const t=lorTrim(c),k=t.key;if(!out[k]||(+t.num<+out[k].num&&/^\d/.test(sets[i].code)))out[k]=t});
    }
    /* Traductions françaises (LorcanaJSON) : même extension + même numéro */
    const list=Object.values(out);
    try{
      const fr=await get('https://lorcanajson.org/files/current/fr/allCards.json');
      const arr=Array.isArray(fr)?fr:(fr.cards||[]),by={},byKey={};
      list.forEach(c=>{by[c.sc+'-'+c.num]=c;byKey[c.key]=c});
      /* 2e méthode : la version anglaise du même fichier donne le nom anglais de chaque identifiant */
      const enName={};
      try{const en=await get('https://lorcanajson.org/files/current/en/allCards.json');
        (Array.isArray(en)?en:(en.cards||[])).forEach(e=>{if(e.id!=null)enName[e.id]=norm(e.name)+'|'+norm(e.version||'')})}catch(e){}
      /* Correspondance STRICTE : d'abord par le nom anglais exact (même identifiant LorcanaJSON),
         sinon par extension + numéro seulement si l'encre et le coût sont identiques.
         (Les numéros diffèrent parfois entre les deux bases : sans ces contrôles, une carte
         recevait le nom et l'image d'une autre.) */
      const inksOf=f=>String(f.color||'').split(/[-\/,&]+|\s+and\s+/i).map(x=>x.trim()).filter(Boolean).sort().join('|');
      const same=(f,c)=>(f.cost==null||+f.cost===+c.c)&&(!f.color||inksOf(f)===c.cols.slice().sort().join('|'));
      /* 3e méthode : même extension, même encre, même coût et mêmes caractéristiques, et une seule carte possible */
      const sig=c=>[c.sc,c.cols.slice().sort().join('|'),c.c,c.str,c.wil,c.lore].join('#');
      const bySig={};list.forEach(c=>{const k=sig(c);(bySig[k]=bySig[k]||[]).push(c)});
      const fsig=f=>[String(f.setCode),inksOf(f),f.cost,f.strength,f.willpower,f.lore].join('#');
      arr.forEach(f=>{if(!f.name)return;
        let c=null;
        if(f.id!=null&&enName[f.id])c=byKey[enName[f.id]]||null;
        if(!c){const x=by[String(f.setCode)+'-'+String(f.number)];if(x&&same(f,x))c=x}
        if(!c){const g=bySig[fsig(f)];if(g&&g.length===1)c=g[0]}
        if(!c||c.nFr)return;
        c.nFr=f.name;c.sFr=f.version||'';c.txtFr=f.fullText||f.fullTextSections&&f.fullTextSections.join('\n')||'';
        c.imFr=f.images&&(f.images.full||f.images.thumbnail)||''});
    }catch(e){}
    prog(sets.length,sets.length);
    list.forEach(c=>c.tr2=1);
    const nfr=list.filter(c=>c.nFr).length;
    setTimeout(()=>toast(`🇫🇷 ${nfr} carte${nfr>1?'s':''} sur ${list.length} traduite${nfr>1?'s':''} en français`,3500),2600);
    return list;
  },
  /* Anciennes traductions (avant la correspondance stricte) : on les retire, elles peuvent être fausses */
  migrate(list){if(list.length&&!list[0].tr2)list.forEach(c=>{delete c.nFr;delete c.sFr;delete c.txtFr;delete c.imFr})},
  langs:[['fr','Français','Cartes traduites'],['en','English','Texte officiel']],
  lang:()=>lorLang,setLang:l=>{lorLang=l;store('cdp_lor_lang',l)},
  localize(list){list.forEach(c=>{const f=lorLang==='fr'&&c.nFr;
    c.n=f?c.nFr:(c.nEn||c.n);c.s=f?c.sFr:(c.sEn!=null?c.sEn:c.s);c.txt=(f&&c.txtFr)||c.txtEn||c.txt;c.im=(f&&c.imFr)||c.imEn||c.im;
    c.search=[c.nEn,c.sEn,c.nFr,c.sFr,c.search0||''].filter(Boolean).join(' ')})},
  slots:[],
  importHelp:'Dreamborn, Inkdecks, Lorcanito : Exporter → Copier en texte (« 4 Elsa - Snow Queen »).',
  importExample:'4 Elsa - Snow Queen\n4 Mickey Mouse - Brave Little Tailor',
  importKeys:c=>[c.nEn+' '+c.sEn,c.nFr&&c.nFr+' '+c.sFr,c.nEn].filter(Boolean),
  exportHelp:'Format Dreamborn / Inkdecks (noms anglais).',
  exportText(deck,ctx){return Object.entries(deck.zones.main).map(([u,n])=>{const c=ctx.card(u);return c&&`${n} ${c.nEn||c.n}${(c.sEn||c.s)?' - '+(c.sEn||c.s):''}`}).filter(Boolean).join('\n')+
    (ctx.sum(deck.zones.side)?'\n\nSideboard\n'+Object.entries(deck.zones.side).map(([u,n])=>{const c=ctx.card(u);return c&&`${n} ${c.nEn||c.n}${(c.sEn||c.s)?' - '+(c.sEn||c.s):''}`}).filter(Boolean).join('\n'):'')},
  types:[['all','Tout'],['Character','Personnages'],['Action','Actions'],['Item','Objets'],['Location','Lieux']],
  subs:[['#Cartes'],['song','Chanson',c=>/\bSong\b|Chanson/.test((c.ty||[]).join(' ')+' '+c.tn)],['ink','Encrable',c=>c.ink===true],['noink','Non encrable',c=>c.ink===false],
    ['#Classifications'],...[['Storyborn','Storyborn'],['Dreamborn','Dreamborn'],['Floodborn','Floodborn'],['Hero','Héros'],['Villain','Méchant'],['Princess','Princesse'],['Prince','Prince'],['Queen','Reine'],['King','Roi'],['Ally','Allié'],['Mentor','Mentor'],['Pirate','Pirate'],['Captain','Capitaine'],['Sorcerer','Sorcier'],['Knight','Chevalier'],['Inventor','Inventeur'],['Detective','Détective'],['Fairy','Fée'],['Deity','Divinité'],['Puppy','Chiot'],['Musketeer','Mousquetaire'],['Seven Dwarfs','Sept Nains'],['Alien','Alien'],['Racer','Pilote'],['Broom','Balai'],['Titan','Titan']]
      .map(([k,l])=>[k,l,c=>new RegExp('\\b'+k+'\\b').test(c.search0||c.search||'')]),
    ['#Mots-clés'],...[['Shift','Alter'],['Singer','Chanteur'],['Sing Together','Chanter ensemble'],['Bodyguard','Garde du corps'],['Evasive','Insaisissable'],['Challenger','Challenger'],['Rush','Rush'],['Ward','Ward'],['Reckless','Imprudent'],['Resist','Résistance'],['Support','Soutien'],['Vanish','Vanish'],['Boost','Boost']]
      .map(([k,l])=>['kw'+k,l,c=>new RegExp('\\b'+k+'\\b').test((c.search0||'')+' '+(c.txtEn||c.txt||''))])],
  colors:LOR_INKS,costMax:8,
  groups:[['Character','Personnages',c=>c.t==='Character'],['Action','Actions',c=>c.t==='Action'],['Item','Objets',c=>c.t==='Item'],['Location','Lieux',c=>c.t==='Location']],
  zoneFor:()=> 'main',maxCopies:()=>4,
  deckColors:(deck,ctx)=>lorInks(deck,ctx),
  issues(c,deck,ctx){
    const o=[];if(!c.leg[LOR_FMT[deck.format].lg])o.push(['Hors format']);
    const ink=lorInks(deck,ctx);if(ink.length>=2&&c.cols.some(x=>!ink.includes(x)))o.push(['3e encre']);
    if(c.ink)o.push(['Encrable','info']);
    return o;
  },
  headExtra(deck,ctx){const ink=lorInks(deck,ctx);return ink.length?`<div class="dk-zone">${ink.map(k=>{const x=LOR_INKS.find(y=>y[0]===k)||[k,'#777',k];return `<span class="dk-chip" style="background:${x[1]};color:#fff">${x[2]}</span>`}).join('')}</div>`:''},
  deckInfo(deck,ctx){const m=Object.keys(deck.zones.main).map(ctx.card).filter(Boolean);return 'Encrables : '+m.filter(c=>c.ink).reduce((a,c)=>a+deck.zones.main[c.u],0)},
  zoneStats(deck,ctx){const m=ctx.sum(deck.zones.main);return [[`🂠 ${m}/60`,m>=60]]},
  rules(deck,ctx){
    const fm=LOR_FMT[deck.format],p=[],m=ctx.sum(deck.zones.main);
    if(m<60)p.push(`Deck : ${m}/60 cartes minimum`);
    const ink=lorInks(deck,ctx);
    if(ink.length>2){
      /* Indique quelles cartes apportent les encres en trop (les moins présentes) */
      const m=Object.keys(deck.zones.main).map(ctx.card).filter(Boolean),cnt={};
      m.forEach(c=>c.cols.forEach(k=>cnt[k]=(cnt[k]||0)+deck.zones.main[c.u]));
      const extra=ink.slice().sort((a,b)=>cnt[b]-cnt[a]).slice(2);
      const fr=k=>(LOR_INKS.find(x=>x[0]===k)||[k,'',k])[2];
      p.push(`${ink.length} encres (2 maximum) — en trop : `+extra.map(k=>`${fr(k)} (${m.filter(c=>c.cols.includes(k)).map(c=>c.n+(c.s?' – '+c.s:'')+(c.cols.length>1?' [double encre]':'')).join(', ')})`).join(' ; '));
    }
    const all=Object.keys(deck.zones.main).map(ctx.card).filter(Boolean),cnt={};
    all.forEach(c=>cnt[c.key]=(cnt[c.key]||0)+deck.zones.main[c.u]+(deck.zones.side[c.u]||0));
    Object.entries(cnt).forEach(([k,n])=>{if(n>4){const c=all.find(x=>x.key===k);p.push(`${c.n} – ${c.s} : ${n} exemplaires (max 4)`)}});
    const ill=all.filter(c=>!c.leg[fm.lg]);if(ill.length)p.push(`Interdites dans ce format : ${uniq(ill.map(c=>c.n+' – '+c.s)).join(', ')}`);
    return p;
  }
});

/* ======================= RIFTBOUND (Riftcodex) ======================= */
const RB_DOM=[['Fury','#d6402e','Fureur'],['Calm','#3aa66a','Calme'],['Mind','#2f7ec2','Esprit'],['Body','#e8862c','Corps'],['Chaos','#7d4aa8','Chaos'],['Order','#d9b23a','Ordre']];
function rbTrim(c){
  const cl=c.classification||{},a=c.attributes||{},nm=(c.name||'').split(' - ');
  return {u:c.id,n:nm[0],s:nm.slice(1).join(' - '),t:cl.type||'',sup:cl.supertype||'',tn:[cl.supertype,cl.type].filter(Boolean).join(' '),
    cols:cl.domain||[],c:a.energy,stats:[a.might!=null?'💪'+a.might:'',a.power!=null?'⚡'+a.power:''].filter(Boolean).join(' '),
    txt:(c.text&&c.text.plain)||'',im:(c.media&&c.media.image_url)||'',set:(c.set&&c.set.set_id)||'',num:c.collector_number,
    key:norm(c.name),tags:c.tags||[],search:(c.tags||[]).join(' ')};
}
const rbLegend=ctx=>ctx.slots('legend')[0];
const rbDomOk=(c,L)=>!L||!c.cols.length||c.cols.every(d=>L.cols.includes(d));
D.register({
  id:'rb',title:'Riftbound',sym:'⬢',grad:['#0a1a33','#1f9fb8'],mode:'download',curveLabel:'Courbe d\'énergie',colorLabel:'Domaines',
  note:'Version de test : cartes depuis Riftcodex, la base communautaire de Riftbound (en anglais).',size:'Quelques Mo à télécharger une seule fois.',
  formats:{constructed:{label:'Construit',desc:'40 cartes · 12 runes · 3 champs'}},
  async download(prog){
    let page=1,pages=1;const out={};
    do{
      const j=await get('https://api.riftcodex.com/cards?size=100&page='+page);
      pages=j.pages||1;prog(page,pages);
      (j.items||[]).forEach(c=>{const m=c.metadata||{};if(m.alternate_art||m.overnumbered||m.signature)return;
        const t=rbTrim(c);if(t.sup==='Token'||/token/i.test(t.t))return;
        /* une même carte réimprimée (« Vi - Destructive » OGN-36, « Vi, Destructive » VEN-167…) n'en fait qu'une,
           et garde tous ses codes pour l'import */
        const k=norm(m.clean_name||c.name).replace(/[^a-z0-9]+/g,' ').trim()||t.key,code=t.set+'-'+String(t.num).replace(/^0+(?=\d)/,'');
        if(!out[k]){t.key=k;t.codes=[code];out[k]=t}else if(!out[k].codes.includes(code))out[k].codes.push(code)});
      page++;
    }while(page<=pages);
    return Object.values(out);
  },
  slots:[
    {k:'legend',label:'Légende',n:1,accepts:c=>c.t==='Legend'},
    {k:'champ',label:'Champion choisi',n:1,hint:'unité champion de ta Légende',accepts:(c,deck,ctx)=>{const L=rbLegend(ctx);return c.t==='Unit'&&c.sup==='Champion'&&(!L||c.tags.some(t=>L.tags.includes(t)))}},
    {k:'bf',label:'Champ de bataille',n:3,unique:true,accepts:c=>c.t==='Battlefield'}
  ],
  slotsCountCopies:true,
  /* liste sans rubrique « Champion » : on prend une unité champion de la Légende parmi le deck */
  afterImport(d,ctx){
    if(d.slots.champ.length)return;
    const L=rbLegend(ctx);if(!L)return;
    const u=Object.keys(d.zones.main).find(u=>{const c=ctx.card(u);return c&&c.t==='Unit'&&c.sup==='Champion'&&c.tags.some(t=>L.tags.includes(t))});
    if(!u)return;
    d.slots.champ.push(u);if(--d.zones.main[u]<=0)delete d.zones.main[u];
  },
  importHelp:'Piltover Archive, RiftDecks, Riftbound.gg : Exporter → Copier en texte.',
  importExample:'Legend:\n1 Jinx, Loose Cannon\nChampion:\n1 Jinx, Rebel\nMainDeck:\n3 Get Excited!\nBattlefields:\n1 Zaun Warrens\nRunes:\n6 Fury Rune',
  importKeys:c=>[...(c.codes||[c.set&&c.num!=null&&c.set+'-'+String(c.num).replace(/^0+(?=\d)/,'')]),c.n+' '+c.s,c.n].filter(Boolean),
  exportHelp:'Format Piltover Archive (sections Legend / Champion / MainDeck / Battlefields / Runes).',
  exportText(deck,ctx){
    const nm=c=>c.s?c.n+', '+c.s:c.n,l=(n,c)=>`${n} ${nm(c)}`,z=k=>Object.entries(deck.zones[k]||{}).map(([u,n])=>ctx.card(u)&&l(n,ctx.card(u))).filter(Boolean).join('\n');
    let t=`Legend:\n${ctx.slots('legend').map(c=>l(1,c)).join('\n')}\n\nChampion:\n${ctx.slots('champ').map(c=>l(1,c)).join('\n')}\n\nMainDeck:\n${z('main')}\n\nBattlefields:\n${ctx.slots('bf').map(c=>l(1,c)).join('\n')}\n\nRunes:\n${z('runes')}`;
    if(ctx.sum(deck.zones.side))t+='\n\nSideboard:\n'+z('side');
    return t;
  },
  subs:[['#Cartes'],['champ','Champion',c=>c.sup==='Champion'],['sig','Signature',c=>c.sup==='Signature'],
    ['#Mots-clés'],...['Accelerate','Action','Reaction','Assault','Deflect','Ganking','Hidden','Legion','Shield','Tank','Temporary','Deathknell','Vision','Equip','Weaponmaster','Quick-Draw','Repeat','Level','Mighty']
      .map(k=>['kw'+k,k,c=>new RegExp('\\['+k,'i').test(c.txt||'')])],
  types:[['all','Tout'],['Unit','Unités'],['Spell','Sorts'],['Gear','Équipements'],['Rune','Runes'],['Legend','Légendes'],['Battlefield','Champs de bataille']],
  colors:RB_DOM,costMax:7,
  hideInAll:c=>c.t==='Legend'||c.t==='Battlefield',
  deckColors:(deck,ctx)=>{const L=rbLegend(ctx);return L?L.cols:[]},
  filterExtra:(c,deck,ctx,sk)=>sk&&sk.k!=='champ'?true:rbDomOk(c,rbLegend(ctx)),
  extraZones:[{k:'runes',label:'Runes'}],
  groups:[['Unit','Unités',c=>c.t==='Unit'],['Spell','Sorts',c=>c.t==='Spell'],['Gear','Équipements',c=>c.t==='Gear']],
  zoneFor:c=>(c.t==='Legend'||c.t==='Battlefield')?null:c.t==='Rune'?'runes':'main',
  maxCopies:c=>c.t==='Rune'?null:3,
  issues(c,deck,ctx){const o=[];if(!rbDomOk(c,rbLegend(ctx)))o.push(['Domaine']);if(c.sup==='Signature')o.push(['Signature','info']);return o},
  headExtra(deck,ctx){const L=rbLegend(ctx);return L?`<div class="dk-zone">${L.cols.map(k=>{const x=RB_DOM.find(y=>y[0]===k)||[k,'#777',k];return `<span class="dk-chip" style="background:${x[1]};color:#fff">${x[2]}</span>`}).join('')}</div>`:''},
  zoneStats(deck,ctx){const m=ctx.sum(deck.zones.main)+ctx.slots('champ').length,r=ctx.sum(deck.zones.runes);return [[`🂠 ${m}/40`,m===40],[`Runes ${r}/12`,r===12]]},
  rules(deck,ctx){
    const p=[],L=rbLegend(ctx),ch=ctx.slots('champ')[0],bf=ctx.slots('bf');
    if(!L)p.push('Choisis ta Légende');
    if(!ch)p.push('Choisis ton champion');else if(L&&!ch.tags.some(t=>L.tags.includes(t)))p.push(`${ch.n} ne correspond pas à ta Légende`);
    if(bf.length!==3)p.push(`Champs de bataille : ${bf.length}/3`);
    const m=ctx.sum(deck.zones.main)+(ch?1:0),r=ctx.sum(deck.zones.runes);
    if(m!==40)p.push(`Deck : ${m}/40 cartes (champion compris)`);
    if(r!==12)p.push(`Runes : ${r}/12`);
    const all=['main','side'].flatMap(z=>Object.keys(deck.zones[z]).map(u=>[ctx.card(u),deck.zones[z][u]])).filter(x=>x[0]);
    const cnt={};all.forEach(([c,n])=>cnt[c.key]=(cnt[c.key]||0)+n);if(ch)cnt[ch.key]=(cnt[ch.key]||0)+1;
    Object.entries(cnt).forEach(([k,n])=>{if(n>3){const c=(all.find(x=>x[0].key===k)||[ch])[0];p.push(`${c.n} : ${n} exemplaires (max 3)`)}});
    const sig=all.filter(([c])=>c.sup==='Signature').reduce((a,[,n])=>a+n,0);if(sig>3)p.push(`${sig} cartes Signature (max 3)`);
    if(L){const bad=all.concat(Object.keys(deck.zones.runes).map(u=>[ctx.card(u),1])).filter(([c])=>c&&!rbDomOk(c,L)).map(([c])=>c.n);
      if(bad.length)p.push(`Hors des domaines de ta Légende : ${uniq(bad).join(', ')}`);
      const sg=all.filter(([c])=>c.sup==='Signature'&&!c.tags.some(t=>L.tags.includes(t))).map(([c])=>c.n);
      if(sg.length)p.push(`Signature d'un autre champion : ${uniq(sg).join(', ')}`)}
    return p;
  }
});

/* ======================= ONE PIECE (OPTCG API) ======================= */
const OP_COL=[['Red','#d23b32','Rouge'],['Green','#2e9c5c','Vert'],['Blue','#2a6fc4','Bleu'],['Purple','#7b4aa0','Violet'],['Black','#2b2b30','Noir'],['Yellow','#e9c440','Jaune']];
function opTrim(c){
  const ty=c.card_type||'';
  return {u:c.card_set_id,n:(c.card_name||'').replace(/\s*\(.*$/,''),s:'',t:ty,tn:ty+(c.sub_types?' — '+c.sub_types:''),cols:(c.card_color||'').split(/\s+/).filter(Boolean),
    c:c.card_cost!=null?+c.card_cost:null,stats:[c.card_power?'⚔'+c.card_power:'',c.counter_amount?'+'+c.counter_amount:'',c.life?'❤'+c.life:''].filter(Boolean).join(' '),
    txt:c.card_text||'',im:c.card_image||'',set:c.set_id||'',num:c.card_set_id,key:c.card_set_id,search:(c.sub_types||'')+' '+(c.attribute||'')};
}
const opLeader=ctx=>ctx.slots('leader')[0];
/* Site officiel : liste des extensions puis une page par extension */
async function opOfficial(prog){
  const base='https://en.onepiece-cardgame.com/cardlist/',P=new DOMParser();
  const home=P.parseFromString(await window.swdGetText(base),'text/html');
  const series=[...new Set([...home.querySelectorAll('select[name="series"] option,#series option')].map(o=>o.value).filter(v=>/^\d+$/.test(v)))];
  if(!series.length)throw new Error('extensions introuvables');
  const out={};
  for(let i=0;i<series.length;i++){
    prog(i,series.length);
    let doc;try{doc=P.parseFromString(await window.swdGetText(base+'?series='+series[i]),'text/html')}catch(e){continue}
    doc.querySelectorAll('dl.modalCol').forEach(dl=>{const t=opOfficialCard(dl,base);
      if(t&&(!out[t.u]||(out[t.u].alt&&!t.alt)))out[t.u]=t});
  }
  prog(series.length,series.length);
  return Object.values(out);
}
function opOfficialCard(dl,base){
  const raw=(dl.id||'').trim();if(!raw)return null;
  const code=raw.replace(/_[a-z]+\d*$/i,''),alt=code!==raw;
  const info=[...dl.querySelectorAll('.infoCol span')].map(s=>s.textContent.trim());
  const field=cls=>{const e=dl.querySelector('.'+cls);if(!e)return '';const c=e.cloneNode(true);c.querySelectorAll('h3').forEach(h=>h.remove());return c.textContent.replace(/\s+/g,' ').trim()};
  const TY={LEADER:'Leader',CHARACTER:'Character',EVENT:'Event',STAGE:'Stage'};
  const ty=TY[(info[2]||'').toUpperCase()]||'';if(!ty)return null;
  const img=dl.querySelector('.frontCol img')||dl.querySelector('img');
  let im=img?(img.getAttribute('data-src')||img.getAttribute('src')||''):'';
  if(!im||/dummy/.test(im))im='../images/cardlist/card/'+raw+'.png';
  try{im=new URL(im,base).href}catch(e){}
  const n=v=>/\d/.test(v)?v:'',L=ty==='Leader',cl=field('cost'),pw=field('power'),ct=field('counter'),feat=field('feature'),trig=field('trigger');
  return {u:code,n:((dl.querySelector('.cardName')||{}).textContent||code).trim(),s:'',t:ty,tn:ty+(feat?' — '+feat:''),
    cols:field('color').split(/[\/\s]+/).filter(Boolean),c:!L&&n(cl)?+cl:null,
    stats:[n(pw)?'⚔'+pw:'',n(ct)?'+'+ct:'',L&&n(cl)?'❤'+cl:''].filter(Boolean).join(' '),
    txt:field('text')+(n(trig)||trig.length>2?'\n[Trigger] '+trig:''),im,set:code.split('-')[0],num:code,key:code,alt,search:feat+' '+field('attribute')};
}
const opColOk=(c,L)=>!L||c.cols.some(x=>L.cols.includes(x));
D.register({
  id:'op',title:'One Piece',sym:'☠',grad:['#3a0d0d','#d4402f'],mode:'download',curveLabel:'Courbe de coût',colorLabel:'Couleurs',
  note:'Version de test : cartes depuis le site officiel (version anglaise), toutes les extensions.',size:'Une soixantaine de pages à charger une seule fois (Wi-Fi conseillé).',
  formats:{standard:{label:'Standard',desc:'1 Leader · 50 cartes · 4 ex.'}},
  async download(prog){
    try{const l=await opOfficial(prog);if(l.length>300)return l}catch(e){}
    const urls=['allSetCards','allSTCards','allPromoCards'],out={};
    for(let i=0;i<urls.length;i++){
      prog(i,urls.length);
      let j;try{j=await get('https://optcgapi.com/api/'+urls[i]+'/')}catch(e){if(i===0)throw e;continue}
      (Array.isArray(j)?j:[]).forEach(c=>{if(!c.card_set_id)return;const alt=/\((Parallel|Alternate|Manga|SP|Box)/i.test(c.card_name||'');
        if(!out[c.card_set_id]||(!alt&&out[c.card_set_id].alt)){const t=opTrim(c);t.alt=alt;out[c.card_set_id]=t}});
    }
    prog(urls.length,urls.length);
    return Object.values(out).filter(c=>c.t&&c.t!=='DON!!');
  },
  slots:[{k:'leader',label:'Leader',n:1,accepts:c=>c.t==='Leader'}],
  importHelp:'onepiece.gg, Limitless (Partager → Copier en texte), OPTCG Sim, Egman : les listes « 4xOP01-016 » ou « 4 OP01-016 Nami » marchent.',
  importExample:'1xOP01-001\n4xOP01-016\n4xOP01-013',
  importKeys:c=>[c.num,c.n],
  exportHelp:'Format OPTCG Sim / onepiece.gg (Leader en premier).',
  exportText(deck,ctx){const L=ctx.slots('leader')[0];return (L?`1x${L.num}\n`:'')+Object.entries(deck.zones.main).map(([u,n])=>`${n}x${u}`).join('\n')},
  types:[['all','Tout'],['Leader','Leaders'],['Character','Personnages'],['Event','Événements'],['Stage','Lieux']],
  subs:[['#Cartes'],['trig','Trigger',c=>/\[Trigger\]|Trigger\]/i.test(c.txt||'')],['c1','Contre +1000',c=>/\+1000\b/.test(c.stats||'')],['c2','Contre +2000',c=>/\+2000\b/.test(c.stats||'')],['c0','Sans contre',c=>c.t==='Character'&&!/\+\d/.test(c.stats||'')],
    ['#Effets'],...[['Rush','Rush'],['Blocker','Bloqueur'],['Double Attack','Double attaque'],['Banish','Bannissement'],['Counter','Event Contre'],['On Play','Jouée'],['When Attacking','En attaque'],['On K.O.','K.O.'],['Activate: Main','Activation'],['Unblockable','Imblocable']]
      .map(([k,l])=>['kw'+k,l,c=>(c.txt||'').includes('['+k)]),
    ['#Attributs'],...[['Slash','Tranchant'],['Strike','Frappe'],['Ranged','Distance'],['Special','Spécial'],['Wisdom','Sagesse']].map(([k,l])=>['at'+k,l,c=>new RegExp('\\b'+k+'\\b','i').test(c.search||'')]),
    ['#Équipages et familles'],...['Straw Hat Crew','Navy','Supernovas','Whitebeard Pirates','Big Mom Pirates','Animal Kingdom Pirates','Revolutionary Army','The Seven Warlords of the Sea','CP9','Celestial Dragons','Egghead','Wano Country','Dressrosa','Baroque Works','Red-Haired Pirates','Heart Pirates','Kid Pirates','Thriller Bark Pirates','Impel Down','Alabasta','Sky Island','Fish-Man','Minks','Donquixote Pirates','Blackbeard Pirates','FILM']
      .map(k=>['ft'+k,k,c=>(c.tn||'').includes(k)])],
  colors:OP_COL,costMax:8,
  hideInAll:c=>c.t==='Leader',
  deckColors:(deck,ctx)=>{const L=opLeader(ctx);return L?L.cols:[]},
  filterExtra:(c,deck,ctx,sk)=>sk?true:opColOk(c,opLeader(ctx)),
  groups:[['Character','Personnages',c=>c.t==='Character'],['Event','Événements',c=>c.t==='Event'],['Stage','Lieux',c=>c.t==='Stage']],
  zoneFor:c=>c.t==='Leader'?null:'main',maxCopies:()=>4,
  issues(c,deck,ctx){return opColOk(c,opLeader(ctx))?[]:[['Couleur']]},
  headExtra(deck,ctx){const L=opLeader(ctx);return L?`<div class="dk-zone">${L.cols.map(k=>{const x=OP_COL.find(y=>y[0]===k)||[k,'#777',k];return `<span class="dk-chip" style="background:${x[1]};color:#fff">${x[2]}</span>`}).join('')}<span class="dk-chip" style="background:#e8b84a">DON!! ×10</span></div>`:''},
  deckInfo(deck,ctx){const m=Object.keys(deck.zones.main).map(ctx.card).filter(Boolean);return 'Contre +1000/+2000 : '+m.filter(c=>/\+\d/.test(c.stats)).reduce((a,c)=>a+deck.zones.main[c.u],0)},
  zoneStats(deck,ctx){const m=ctx.sum(deck.zones.main);return [[`🂠 ${m}/50 + Leader`,m===50]]},
  rules(deck,ctx){
    const p=[],L=opLeader(ctx),m=ctx.sum(deck.zones.main);
    if(!L)p.push('Choisis ton Leader');
    if(m!==50)p.push(`Deck : ${m}/50 cartes (sans compter le Leader) — ${m>50?'en retirer '+(m-50):'en ajouter '+(50-m)}`);
    const all=Object.keys(deck.zones.main).map(ctx.card).filter(Boolean);
    all.forEach(c=>{const n=deck.zones.main[c.u]+(deck.zones.side[c.u]||0);if(n>4)p.push(`${c.n} (${c.num}) : ${n} exemplaires (max 4)`)});
    if(L){const bad=all.filter(c=>!opColOk(c,L)).map(c=>c.n);if(bad.length)p.push(`Pas aux couleurs du Leader : ${uniq(bad).join(', ')}`)}
    return p;
  }
});
})();
