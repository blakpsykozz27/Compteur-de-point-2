/* =====================================================================
   Trophées par joueur (calculés depuis l'historique des parties)
   Chaque trophée peut débloquer un avatar (dessins maison, originaux).
   ===================================================================== */
(function(){
"use strict";

/* ---------- Avatars à débloquer ---------- */
const BONUS=[
{id:'couronne',name:'Souverain',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#5b2a86"/>
<path d="M14 42 L12 20 L23 30 L32 14 L41 30 L52 20 L50 42 Z" fill="#f5c542" stroke="#c9961c" stroke-width="2" stroke-linejoin="round"/>
<rect x="14" y="42" width="36" height="7" rx="2" fill="#e0ad2a"/>
<circle cx="32" cy="34" r="3.5" fill="#d23b55"/><circle cx="22" cy="37" r="2.5" fill="#3d8bd6"/><circle cx="42" cy="37" r="2.5" fill="#3fb36b"/>
<circle cx="12" cy="20" r="2.5" fill="#ffe08a"/><circle cx="32" cy="14" r="2.5" fill="#ffe08a"/><circle cx="52" cy="20" r="2.5" fill="#ffe08a"/></svg>`},
{id:'chat',name:'Chat',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#2f6b6b"/>
<path d="M16 26 L18 10 L28 20 Z" fill="#f0a24b"/><path d="M48 26 L46 10 L36 20 Z" fill="#f0a24b"/>
<ellipse cx="32" cy="36" rx="18" ry="16" fill="#f0a24b"/>
<path d="M19 15 L20 22 L25 19 Z" fill="#f7c8c8"/><path d="M45 15 L44 22 L39 19 Z" fill="#f7c8c8"/>
<ellipse cx="25" cy="33" rx="3" ry="4" fill="#1f2a1a"/><ellipse cx="39" cy="33" rx="3" ry="4" fill="#1f2a1a"/>
<circle cx="26" cy="32" r="1" fill="#fff"/><circle cx="40" cy="32" r="1" fill="#fff"/>
<path d="M30 40 L34 40 L32 42.5 Z" fill="#d9636e"/>
<path d="M32 42.5 Q29 46 26 44 M32 42.5 Q35 46 38 44" stroke="#7a4a22" stroke-width="1.4" fill="none"/>
<path d="M14 38 L23 39 M14 42 L23 41 M50 38 L41 39 M50 42 L41 41" stroke="#fff4e0" stroke-width="1.2"/></svg>`},
{id:'loup',name:'Loup',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#28324a"/>
<path d="M14 28 L16 8 L28 20 Z" fill="#8a94a6"/><path d="M50 28 L48 8 L36 20 Z" fill="#8a94a6"/>
<path d="M14 26 Q14 18 32 17 Q50 18 50 26 L46 42 L32 56 L18 42 Z" fill="#a9b2c2"/>
<path d="M24 40 L32 56 L40 40 Q32 36 24 40 Z" fill="#e8ecf2"/>
<path d="M21 30 L28 31 L24 34 Z" fill="#ffd34d"/><path d="M43 30 L36 31 L40 34 Z" fill="#ffd34d"/>
<ellipse cx="32" cy="45" rx="3.5" ry="2.5" fill="#1d2230"/></svg>`},
{id:'phenix',name:'Phénix',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#4a1410"/>
<path d="M32 50 Q10 44 8 22 Q18 32 26 32 Q16 22 20 10 Q26 24 32 28 Q38 24 44 10 Q48 22 38 32 Q46 32 56 22 Q54 44 32 50 Z" fill="#f26b1d"/>
<path d="M32 46 Q20 42 18 30 Q24 36 32 36 Q40 36 46 30 Q44 42 32 46 Z" fill="#ffb02e"/>
<circle cx="32" cy="30" r="6" fill="#ffd34d"/>
<path d="M32 30 L37 32 L32 34 Z" fill="#c2410c"/><circle cx="30" cy="29" r="1.2" fill="#3a0d05"/>
<path d="M28 50 Q32 60 36 50" fill="#ffb02e"/></svg>`},
{id:'licorne',name:'Licorne',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#3b2f7a"/>
<path d="M34 6 L37 22 L31 22 Z" fill="#ffd34d" stroke="#e0a81c" stroke-width="1"/>
<path d="M18 52 Q16 30 30 22 Q46 20 48 34 Q50 44 42 46 L36 42 Q34 52 30 56 Z" fill="#f6f2ff"/>
<path d="M30 22 Q22 18 16 26 Q20 24 22 30 Q14 32 16 42 Q20 36 24 38 Z" fill="#ff7ab8"/>
<path d="M24 30 Q22 24 28 22" stroke="#7bd3ff" stroke-width="3" fill="none"/>
<circle cx="39" cy="31" r="2" fill="#2a1f55"/>
<ellipse cx="45" cy="40" rx="2" ry="1.4" fill="#d9c9f2"/></svg>`},
{id:'sorciere',name:'Sorcière',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#1f4d3a"/>
<path d="M18 52 Q14 36 22 30 L42 30 Q50 36 46 52 Z" fill="#6b2fa3"/>
<circle cx="32" cy="37" r="10" fill="#bfe0a8"/>
<circle cx="28.5" cy="36" r="1.5" fill="#1d2a14"/><circle cx="35.5" cy="36" r="1.5" fill="#1d2a14"/>
<path d="M28 41 Q32 44 36 41" stroke="#1d2a14" stroke-width="1.4" fill="none"/>
<path d="M10 30 Q32 24 54 30 Q32 34 10 30 Z" fill="#2a1840"/>
<path d="M20 29 L34 4 Q38 12 44 28 Z" fill="#2a1840"/>
<rect x="21" y="24" width="22" height="4" fill="#ffb02e"/></svg>`},
{id:'samourai',name:'Samouraï',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#7a1f24"/>
<path d="M12 34 Q12 14 32 14 Q52 14 52 34 L46 34 Q46 22 32 22 Q18 22 18 34 Z" fill="#1f1f24"/>
<path d="M22 16 L16 4 L28 14 Z M42 16 L48 4 L36 14 Z" fill="#e0b13a"/>
<rect x="18" y="28" width="28" height="22" rx="8" fill="#f2c9a0"/>
<rect x="18" y="33" width="28" height="5" fill="#1f1f24"/>
<circle cx="26" cy="35.5" r="1.5" fill="#fff"/><circle cx="38" cy="35.5" r="1.5" fill="#fff"/>
<path d="M18 44 L46 44 L42 54 L22 54 Z" fill="#1f1f24"/>
<circle cx="32" cy="16" r="3" fill="#e0b13a"/></svg>`},
{id:'squelette',name:'Squelette',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#2b2b38"/>
<path d="M14 30 Q14 12 32 12 Q50 12 50 30 Q50 40 44 42 L44 50 L20 50 L20 42 Q14 40 14 30 Z" fill="#ece6d6"/>
<ellipse cx="25" cy="30" rx="5" ry="5.5" fill="#1b1b24"/><ellipse cx="39" cy="30" rx="5" ry="5.5" fill="#1b1b24"/>
<circle cx="25" cy="30" r="1.6" fill="#7bd3ff"/><circle cx="39" cy="30" r="1.6" fill="#7bd3ff"/>
<path d="M32 36 L29 41 L35 41 Z" fill="#1b1b24"/>
<path d="M24 46 L24 50 M28 46 L28 50 M32 46 L32 50 M36 46 L36 50 M40 46 L40 50" stroke="#9a937f" stroke-width="1.5"/></svg>`},
{id:'golem',name:'Golem',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#3f5a3a"/>
<path d="M16 22 L22 12 L42 12 L48 22 L50 44 L42 54 L22 54 L14 44 Z" fill="#8f8a7e" stroke="#6b675d" stroke-width="2"/>
<path d="M20 28 L28 26 M44 28 L36 26" stroke="#4a463e" stroke-width="3" stroke-linecap="round"/>
<rect x="21" y="30" width="7" height="5" rx="1.5" fill="#7cf0c8"/><rect x="36" y="30" width="7" height="5" rx="1.5" fill="#7cf0c8"/>
<rect x="24" y="43" width="16" height="4" rx="2" fill="#4a463e"/>
<path d="M30 14 L28 22 M44 40 L48 44" stroke="#6b675d" stroke-width="1.5"/>
<circle cx="20" cy="20" r="2" fill="#6fae5c"/><circle cx="45" cy="17" r="2.5" fill="#6fae5c"/></svg>`},
{id:'kraken',name:'Kraken',svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#0f3d5c"/>
<ellipse cx="32" cy="26" rx="15" ry="16" fill="#c2416b"/>
<path d="M18 34 Q8 44 14 54 Q16 46 22 42 M24 38 Q20 50 26 58 Q28 48 30 42 M34 42 Q36 50 38 58 Q44 50 40 38 M42 42 Q48 46 50 54 Q56 44 46 34" stroke="#c2416b" stroke-width="5" fill="none" stroke-linecap="round"/>
<circle cx="26" cy="26" r="4" fill="#fff"/><circle cx="38" cy="26" r="4" fill="#fff"/>
<circle cx="27" cy="27" r="2" fill="#1b1b24"/><circle cx="39" cy="27" r="2" fill="#1b1b24"/>
<circle cx="24" cy="16" r="1.6" fill="#e989a8"/><circle cx="36" cy="13" r="2" fill="#e989a8"/><circle cx="41" cy="18" r="1.4" fill="#e989a8"/></svg>`}
,
{id:'titan',name:'Titan',ng:1,svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#2b2140"/>
<path d="M14 40 Q14 14 32 12 Q50 14 50 40 L46 54 L18 54 Z" fill="#e0b13a" stroke="#9c7412" stroke-width="2"/>
<path d="M32 6 L36 14 L32 12 L28 14 Z" fill="#d23b3b"/><path d="M28 12 Q32 2 36 12" fill="#d23b3b"/>
<rect x="20" y="28" width="24" height="6" rx="3" fill="#2a1f08"/><rect x="30" y="34" width="4" height="16" fill="#2a1f08"/>
<circle cx="25" cy="31" r="1.8" fill="#7cf0ff"/><circle cx="39" cy="31" r="1.8" fill="#7cf0ff"/>
<path d="M18 22 Q32 16 46 22" stroke="#fff1b8" stroke-width="2" fill="none"/>
<circle cx="32" cy="32" r="30.5" fill="none" stroke="#f5c542" stroke-width="3"/></svg>`},
{id:'wyverne',name:'Wyverne d\'or',ng:1,svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#3a1e05"/>
<path d="M8 30 Q16 14 26 22 Q22 10 32 8 Q42 10 38 22 Q48 14 56 30 Q46 26 40 32 L24 32 Q18 26 8 30 Z" fill="#c98a12"/>
<path d="M22 32 Q22 52 32 56 Q42 52 42 32 Q32 26 22 32 Z" fill="#f5c542"/>
<path d="M26 22 L22 12 L30 18 Z M38 22 L42 12 L34 18 Z" fill="#fff1b8"/>
<circle cx="28" cy="38" r="2.4" fill="#b3262e"/><circle cx="36" cy="38" r="2.4" fill="#b3262e"/>
<path d="M28 47 Q32 50 36 47" stroke="#7a4a05" stroke-width="1.6" fill="none"/>
<circle cx="32" cy="32" r="30.5" fill="none" stroke="#f5c542" stroke-width="3"/></svg>`},
{id:'archimage',name:'Archimage',ng:1,svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#0d1a3d"/>
<path d="M16 56 Q14 40 24 34 L40 34 Q50 40 48 56 Z" fill="#1e3d8f"/>
<circle cx="32" cy="36" r="9" fill="#f2c9a0"/>
<path d="M22 40 Q32 62 42 40 Q36 46 32 45 Q28 46 22 40 Z" fill="#e8e8f0"/>
<circle cx="28.5" cy="35" r="1.4" fill="#1d1d2a"/><circle cx="35.5" cy="35" r="1.4" fill="#1d1d2a"/>
<path d="M20 30 L32 2 L44 30 Z" fill="#1e3d8f"/><rect x="16" y="28" width="32" height="5" rx="2.5" fill="#f5c542"/>
<circle cx="32" cy="14" r="3" fill="#7cf0ff"/><circle cx="26" cy="22" r="1.4" fill="#fff"/><circle cx="38" cy="24" r="1.2" fill="#fff"/>
<circle cx="32" cy="32" r="30.5" fill="none" stroke="#f5c542" stroke-width="3"/></svg>`},
{id:'chasseur',name:'Chasseur',ng:1,svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#1d2a1a"/>
<path d="M12 56 Q12 22 32 12 Q52 22 52 56 Z" fill="#2f4a2a"/>
<path d="M20 56 Q20 30 32 26 Q44 30 44 56 Z" fill="#1a1a20"/>
<ellipse cx="32" cy="40" rx="9" ry="10" fill="#c99a74"/>
<path d="M22 36 L42 36 L40 40 L24 40 Z" fill="#1a1a20"/>
<circle cx="28" cy="38" r="1.3" fill="#ffd34d"/><circle cx="36" cy="38" r="1.3" fill="#ffd34d"/>
<path d="M44 14 L54 50" stroke="#8a5a2b" stroke-width="2.5"/><path d="M42 12 L46 10 L46 16 Z" fill="#c9d0d8"/>
<circle cx="32" cy="32" r="30.5" fill="none" stroke="#f5c542" stroke-width="3"/></svg>`},
{id:'ange',name:'Ange',ng:1,svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#6a8fd6"/>
<path d="M6 34 Q14 18 26 28 Q16 30 12 40 Q10 36 6 34 Z" fill="#fff"/><path d="M58 34 Q50 18 38 28 Q48 30 52 40 Q54 36 58 34 Z" fill="#fff"/>
<ellipse cx="32" cy="14" rx="10" ry="3" fill="none" stroke="#f5c542" stroke-width="2.5"/>
<path d="M20 58 Q20 40 32 38 Q44 40 44 58 Z" fill="#e8f0ff"/>
<circle cx="32" cy="30" r="9" fill="#f6dcc0"/>
<path d="M23 28 Q24 18 32 19 Q40 18 41 28 Q36 22 32 24 Q28 22 23 28 Z" fill="#f5d36b"/>
<path d="M28.5 31 Q29.5 32 30.5 31 M33.5 31 Q34.5 32 35.5 31" stroke="#3a2a10" stroke-width="1.3" fill="none"/>
<circle cx="32" cy="32" r="30.5" fill="none" stroke="#f5c542" stroke-width="3"/></svg>`},
{id:'tortue',name:'Tortue-forteresse',ng:1,svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#1d3a4a"/>
<ellipse cx="32" cy="40" rx="22" ry="14" fill="#3f6b3a"/>
<path d="M14 40 Q14 20 32 18 Q50 20 50 40 Z" fill="#8f8a7e" stroke="#5c584f" stroke-width="2"/>
<path d="M24 22 L24 14 L28 14 L28 18 L36 18 L36 14 L40 14 L40 22" fill="#8f8a7e" stroke="#5c584f" stroke-width="2"/>
<path d="M20 30 L44 30 M26 22 L26 40 M38 22 L38 40" stroke="#5c584f" stroke-width="1.6"/>
<circle cx="54" cy="40" r="6" fill="#5f9a54"/><circle cx="56" cy="38" r="1.3" fill="#111"/>
<rect x="30" y="32" width="4" height="8" rx="2" fill="#2a2620"/>
<circle cx="32" cy="32" r="30.5" fill="none" stroke="#f5c542" stroke-width="3"/></svg>`},
{id:'hydre',name:'Hydre',ng:1,svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#3a1414"/>
<path d="M18 58 Q18 44 32 42 Q46 44 46 58 Z" fill="#2f7a4a"/>
<path d="M24 44 Q14 34 14 22" stroke="#3fa063" stroke-width="7" fill="none" stroke-linecap="round"/>
<path d="M32 42 Q32 28 32 16" stroke="#3fa063" stroke-width="7" fill="none" stroke-linecap="round"/>
<path d="M40 44 Q50 34 50 22" stroke="#3fa063" stroke-width="7" fill="none" stroke-linecap="round"/>
<ellipse cx="14" cy="20" rx="6" ry="5" fill="#3fa063"/><ellipse cx="32" cy="14" rx="6" ry="5" fill="#3fa063"/><ellipse cx="50" cy="20" rx="6" ry="5" fill="#3fa063"/>
<circle cx="12" cy="19" r="1.3" fill="#ffd34d"/><circle cx="30" cy="13" r="1.3" fill="#ffd34d"/><circle cx="34" cy="13" r="1.3" fill="#ffd34d"/><circle cx="52" cy="19" r="1.3" fill="#ffd34d"/>
<circle cx="32" cy="32" r="30.5" fill="none" stroke="#f5c542" stroke-width="3"/></svg>`},
{id:'tempete',name:'Tempête',ng:1,svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#1a2740"/>
<path d="M14 30 Q12 18 24 18 Q28 8 40 12 Q52 12 50 26 Q58 30 52 38 L16 38 Q8 36 14 30 Z" fill="#9aa6bd"/>
<path d="M34 34 L24 48 L32 48 L26 60 L42 42 L34 42 L40 34 Z" fill="#ffd34d"/>
<circle cx="26" cy="28" r="2" fill="#1d2230"/><circle cx="38" cy="28" r="2" fill="#1d2230"/>
<path d="M28 33 Q32 31 36 33" stroke="#1d2230" stroke-width="1.6" fill="none"/>
<circle cx="32" cy="32" r="30.5" fill="none" stroke="#f5c542" stroke-width="3"/></svg>`},
{id:'lune',name:'Esprit lunaire',ng:1,svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#1b1f3d"/>
<circle cx="34" cy="30" r="17" fill="#f3efd6"/><circle cx="42" cy="24" r="15" fill="#1b1f3d"/>
<circle cx="24" cy="26" r="1.6" fill="#1b1f3d"/><path d="M22 34 Q25 37 28 34" stroke="#1b1f3d" stroke-width="1.5" fill="none"/>
<circle cx="46" cy="44" r="1.5" fill="#fff"/><circle cx="16" cy="46" r="1.2" fill="#fff"/><circle cx="50" cy="14" r="1.2" fill="#fff"/><circle cx="36" cy="52" r="1" fill="#fff"/>
<path d="M44 48 L45 51 L48 52 L45 53 L44 56 L43 53 L40 52 L43 51 Z" fill="#ffd34d"/>
<circle cx="32" cy="32" r="30.5" fill="none" stroke="#f5c542" stroke-width="3"/></svg>`},
{id:'yeti',name:'Yéti',ng:1,svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#3d6a8f"/>
<path d="M12 40 Q10 14 32 12 Q54 14 52 40 Q52 56 32 58 Q12 56 12 40 Z" fill="#eef3f8"/>
<ellipse cx="32" cy="36" rx="13" ry="11" fill="#8fb3d9"/>
<circle cx="27" cy="33" r="2" fill="#1d2230"/><circle cx="37" cy="33" r="2" fill="#1d2230"/>
<path d="M26 40 Q32 45 38 40 Z" fill="#fff"/><path d="M28 40 L29 42.5 L30 40 M34 40 L35 42.5 L36 40" fill="#1d2230"/>
<path d="M16 20 L12 12 L20 16 Z M48 20 L52 12 L44 16 Z" fill="#c9d6e3"/>
<circle cx="32" cy="32" r="30.5" fill="none" stroke="#f5c542" stroke-width="3"/></svg>`},
{id:'cyclope',name:'Cyclope',ng:1,svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#2a1840"/>
<path d="M14 58 Q12 26 32 20 Q52 26 50 58 Z" fill="#8a5bc7"/>
<circle cx="32" cy="34" r="10" fill="#fff"/><circle cx="32" cy="34" r="5.5" fill="#2fb36b"/><circle cx="32" cy="34" r="2.5" fill="#111"/><circle cx="34" cy="32" r="1.2" fill="#fff"/>
<path d="M24 22 Q32 18 40 22" stroke="#5a3a8a" stroke-width="3" fill="none"/>
<path d="M24 48 Q32 52 40 48" stroke="#3a2260" stroke-width="2" fill="none"/>
<path d="M26 20 L24 10 L30 18 Z M38 20 L40 10 L34 18 Z" fill="#e6d3ff"/>
<circle cx="32" cy="32" r="30.5" fill="none" stroke="#f5c542" stroke-width="3"/></svg>`},
{id:'griffon',name:'Griffon',ng:1,svg:`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<circle cx="32" cy="32" r="32" fill="#4a2a10"/>
<path d="M10 40 Q10 22 24 26 Q20 14 30 10 L30 26 Z" fill="#c98a3a"/><path d="M54 40 Q54 22 40 26 Q44 14 34 10 L34 26 Z" fill="#c98a3a"/>
<path d="M20 58 Q18 36 32 30 Q46 36 44 58 Z" fill="#d9a35a"/>
<circle cx="32" cy="28" r="10" fill="#f3efe6"/>
<path d="M32 30 L40 33 L33 38 Z" fill="#f5c542"/>
<circle cx="29" cy="26" r="1.8" fill="#1d1d24"/>
<path d="M24 20 L22 14 L27 18 Z M40 20 L42 14 L37 18 Z" fill="#f3efe6"/>
<circle cx="32" cy="32" r="30.5" fill="none" stroke="#f5c542" stroke-width="3"/></svg>`}
];
const AV=window.AVATARS||(window.AVATARS=[]);
BONUS.forEach(a=>{if(!AV.some(x=>x.id===a.id))AV.push(a)});

/* ---------- Statistiques par joueur ---------- */
const key=n=>String(n||'').trim().toLowerCase();
const TCG_OF=[['Flesh and Blood','fab'],['Lorcana','lorcana'],['Riftbound','riftbound'],['Naruto','naruto'],['Yu-Gi-Oh','ygo'],['Star Wars','sw'],['Magic','magic']];
const tcgOf=e=>e.tcg||(TCG_OF.find(([p])=>(e.label||'').startsWith(p))||[])[1]||'magic';
const LIFE_GAMES={magic:3,fab:3,sw:3,ygo:1000};
function stats(){
  const h=load('cdp_history',[]).slice().reverse(),S={};
  h.forEach(e=>{
    const winners=String(e.winner||'').split(' & ').map(key),t=tcgOf(e),n=(e.players||[]).length;
    (e.players||[]).forEach(p=>{
      const k=key(p.name);if(!k)return;
      const s=S[k]||(S[k]={name:p.name,played:0,wins:0,games:new Set(),streak:0,best:0,close:0,flawless:0,big:0,bo3:0,one:0,sweep:0,foes:new Set(),perGame:{},perDay:{}});
      s.name=p.name;s.played++;
      if(winners.includes(k)){
        s.wins++;s.games.add(t);s.streak++;s.best=Math.max(s.best,s.streak);
        if(n>=4)s.big++;
        if(/BO3/.test(e.label||''))s.bo3++;
        if(/BO3 \((2-0|0-2)\)/.test(e.label||''))s.sweep++;
        (e.players||[]).forEach(o=>{const ok=key(o.name);if(ok&&!winners.includes(ok))s.foes.add(ok)});
        s.perGame[t]=(s.perGame[t]||0)+1;
        const day=new Date(e.date).toDateString();s.perDay[day]=(s.perDay[day]||0)+1;
        const lim=LIFE_GAMES[t];
        if(lim!=null){const v=e.wl!=null?e.wl:parseInt(p.score,10);if(!isNaN(v)&&v>0&&v<=lim)s.close++;if(!isNaN(v)&&v>0&&v<=(t==='ygo'?100:1))s.one++;
          if(e.wl!=null&&e.ws!=null&&e.wl>=e.ws)s.flawless++}
      }else s.streak=0;
    });
  });
  return S;
}
/* ---------- Trophées ---------- */
const TROPHIES=[
  {id:'first',ic:'🥇',n:'Première victoire',d:'Gagner une partie.',av:'couronne',p:s=>[s.wins,1]},
  {id:'reg',ic:'🎟️',n:'Habitué',d:'Jouer 10 parties.',av:'chat',p:s=>[s.played,10]},
  {id:'vet',ic:'🛡️',n:'Vétéran',d:'Gagner 5 parties.',av:'loup',p:s=>[s.wins,5]},
  {id:'champ',ic:'🏆',n:'Champion',d:'Gagner 10 parties.',av:'phenix',p:s=>[s.wins,10]},
  {id:'legend',ic:'🌟',n:'Légende',d:'Gagner 25 parties.',av:'licorne',p:s=>[s.wins,25]},
  {id:'multi',ic:'🎴',n:'Touche-à-tout',d:'Gagner dans 3 jeux différents.',av:'sorciere',p:s=>[s.games.size,3]},
  {id:'streak',ic:'🔥',n:'Inarrêtable',d:'Gagner 3 parties d\'affilée.',av:'samourai',p:s=>[s.best,3]},
  {id:'close',ic:'💀',n:'Sur le fil',d:'Gagner avec 3 PV ou moins (1000 LP ou moins à Yu-Gi-Oh!).',av:'squelette',p:s=>[s.close,1]},
  {id:'flaw',ic:'🪨',n:'Intouchable',d:'Gagner en finissant avec au moins autant de PV qu\'au départ.',av:'golem',p:s=>[s.flawless,1]},
  {id:'big',ic:'🐙',n:'Roi de la table',d:'Gagner une partie à 4 joueurs ou plus.',av:'kraken',p:s=>[s.big,1]},
  {id:'bo3',ic:'⚔️',n:'Maître du match',d:'Remporter un match en 3 manches (BO3).',p:s=>[s.bo3,1]},
  {id:'fifty',ic:'👑',n:'Immortel',d:'Gagner 50 parties.',p:s=>[s.wins,50]},
  /* ---- New Game + : se débloque après 8 trophées classiques ---- */
  {ng:1,id:'ng100',ic:'💯',n:'Centurion',d:'Gagner 100 parties.',av:'titan',p:s=>[s.wins,100]},
  {ng:1,id:'ngstreak',ic:'☄️',n:'Invaincu',d:'Gagner 7 parties d\'affilée.',av:'wyverne',p:s=>[s.best,7]},
  {ng:1,id:'ngall',ic:'🌐',n:'Maître de tous les jeux',d:'Gagner au moins une partie dans les 7 jeux.',av:'archimage',p:s=>[s.games.size,7]},
  {ng:1,id:'ngfoes',ic:'🎯',n:'Chasseur de têtes',d:'Battre 15 adversaires différents.',av:'chasseur',p:s=>[s.foes.size,15]},
  {ng:1,id:'ngone',ic:'😇',n:'Miraculé',d:'Gagner avec exactement 1 PV (100 LP ou moins à Yu-Gi-Oh!).',av:'ange',p:s=>[s.one,1]},
  {ng:1,id:'ngflaw',ic:'🏰',n:'Forteresse',d:'Gagner 5 parties en finissant avec au moins autant de PV qu\'au départ.',av:'tortue',p:s=>[s.flawless,5]},
  {ng:1,id:'ngbig',ic:'🐉',n:'Seigneur de guerre',d:'Gagner 10 parties à 4 joueurs ou plus.',av:'hydre',p:s=>[s.big,10]},
  {ng:1,id:'ngsweep',ic:'🌩️',n:'Balayage',d:'Remporter 3 matchs BO3 en 2-0.',av:'tempete',p:s=>[s.sweep,3]},
  {ng:1,id:'ngday',ic:'🌙',n:'Nuit blanche',d:'Gagner 10 parties dans la même journée.',av:'lune',p:s=>[Math.max(0,...Object.values(s.perDay)),10]},
  {ng:1,id:'ng200',ic:'🏔️',n:'Infatigable',d:'Jouer 200 parties.',av:'yeti',p:s=>[s.played,200]},
  {ng:1,id:'ngrate',ic:'👁️',n:'Œil du maître',d:'Avoir au moins 75 % de victoires après 40 parties ou plus.',av:'cyclope',p:s=>[s.played>=40?Math.floor(s.wins/s.played*100):0,75]},
  {ng:1,id:'ngspec',ic:'🦅',n:'Spécialiste',d:'Gagner 25 parties dans un même jeu.',av:'griffon',p:s=>[Math.max(0,...Object.values(s.perGame)),25]},
  {ng:1,id:'ngking',ic:'💎',n:'Roi des rois',d:'Obtenir tous les autres trophées New Game +.',p:s=>[TROPHIES.filter(t=>t.ng&&t.id!=='ngking'&&baseDone(t,s)).length,TROPHIES.filter(t=>t.ng).length-1]}
];
const NG_NEED=8;
const ngOpen=s=>TROPHIES.filter(t=>!t.ng&&baseDone(t,s)).length>=NG_NEED;
function baseDone(t,s){const [v,g]=t.p(s);return v>=g}
const done=(t,s)=>baseDone(t,s)&&(!t.ng||ngOpen(s));
function unlockedFor(name){const s=stats()[key(name)];return s?TROPHIES.filter(t=>done(t,s)).map(t=>t.id):[]}
const LOCK={};TROPHIES.forEach(t=>{if(t.av)LOCK[t.av]=t});
const avUnlocked=(id,name)=>!LOCK[id]||(name&&unlockedFor(name).includes(LOCK[id].id));

/* ---------- Styles ---------- */
const css=document.createElement('style');
css.textContent=`
.avpick.lock{opacity:.45;position:relative}.avpick.lock::after{content:'🔒';position:absolute;top:2px;right:6px;font-size:14px}
.trp-pl{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;border-radius:14px;background:var(--panel);margin-bottom:8px;text-align:left}
.trp-pl b{display:block;font-size:16px}.trp-pl small{color:var(--muted);font-weight:600}
.trp-pl .cnt{margin-left:auto;font-weight:900;color:var(--gold);font-size:18px;white-space:nowrap}
.trp-list{display:flex;flex-direction:column;gap:8px;max-height:60vh;overflow:auto;margin-bottom:10px}
.trp{display:flex;gap:10px;align-items:center;padding:10px;border-radius:12px;background:var(--panel)}
.trp.off{opacity:.55}
.trp-ng{margin:10px 0 2px;padding:12px;border-radius:12px;background:linear-gradient(135deg,#4a1a0a,#7a3a0a);text-align:center}
.trp-ng b{display:block;font-size:17px;color:#ffd34d}.trp-ng small{color:#ffe9c2;font-weight:600}
.avpick.ngav .av{box-shadow:0 0 0 2px #f5c542}
.trp .ic{font-size:26px;width:36px;text-align:center;flex:none}
.trp .tx{flex:1;min-width:0}.trp .tx b{display:block}.trp .tx small{color:var(--muted);font-weight:600;display:block}
.trp .bar{height:6px;border-radius:3px;background:rgba(255,255,255,.1);margin-top:5px;overflow:hidden}.trp .bar i{display:block;height:100%;background:var(--gold)}
.trp .av{width:40px;height:40px;flex:none;position:relative}
.trp.off .av{filter:grayscale(1) brightness(.6)}
`;
document.head.appendChild(css);

/* ---------- Écran Trophées ---------- */
document.body.insertAdjacentHTML('beforeend',`<section class="screen" id="trophies">
  <div class="top"><button class="back" id="trpBack">‹</button><b style="font-size:18px">Trophées & avatars</b></div>
  <div class="scroll" style="padding-top:4px">
    <p class="note">Les trophées se gagnent avec les parties enregistrées dans l'historique (tous les joueurs doivent avoir entré leur nom). Certains débloquent de nouveaux avatars pour ce joueur.</p>
    <div id="trpBody"></div>
  </div></section>`);
document.getElementById('trpBack').onclick=()=>show('home');
const hb=document.getElementById('histBtn');
if(hb)hb.insertAdjacentHTML('afterend','<button class="histbtn" id="trpBtn">🏆 Trophées & avatars<small id="trpCount"></small></button>');
const tb=document.getElementById('trpBtn');if(tb)tb.onclick=()=>show('trophies');

function renderTrophies(){
  const S=stats(),list=Object.values(S).sort((a,b)=>b.wins-a.wins||b.played-a.played);
  $('#trpBody').innerHTML=list.length?list.map(s=>{const n=TROPHIES.filter(t=>done(t,s)).length;
    return `<button class="trp-pl" data-pl="${esc(key(s.name))}"><span><b>${esc(s.name)}</b><small>${s.wins} victoire${s.wins>1?'s':''} · ${s.played} partie${s.played>1?'s':''}</small></span><span class="cnt">🏆 ${n}/${TROPHIES.length}</span></button>`}).join('')
    :'<div class="empty">Aucune partie enregistrée pour l\'instant.<br>Joue une partie en entrant le nom des joueurs !</div>';
  document.querySelectorAll('#trpBody [data-pl]').forEach(b=>b.onclick=()=>playerModal(S[b.dataset.pl]));
}
function playerModal(s){
  const avT=id=>{const a=AV.find(x=>x.id===id);return a?`<span class="av">${a.svg}</span>`:''};
  openModal(`<h3>🏆 ${esc(s.name)}</h3><p class="m">${s.wins} victoire${s.wins>1?'s':''} sur ${s.played} partie${s.played>1?'s':''} · meilleure série : ${s.best}</p>
    <div class="trp-list">${TROPHIES.map((t,ix)=>{const [v,g]=t.p(s),ok=done(t,s),lockedNg=t.ng&&!ngOpen(s);
      const head=t.ng&&!TROPHIES[ix-1].ng?`<div class="trp-ng"><b>🔥 New Game +</b><small>${ngOpen(s)?'Débloqué ! Des défis bien plus durs.':`Se débloque après ${NG_NEED} trophées classiques (${TROPHIES.filter(x=>!x.ng&&baseDone(x,s)).length}/${NG_NEED}).`}</small></div>`:'';
      if(lockedNg)return head+`<div class="trp off"><span class="ic">❔</span><span class="tx"><b>${t.n}</b><small>${t.d}</small></span>${t.av?avT(t.av):''}</div>`;
      return head+(()=>{
      return `<div class="trp ${ok?'':'off'}"><span class="ic">${t.ic}</span><span class="tx"><b>${t.n}${ok?' ✓':''}</b><small>${t.d}${t.av?` · débloque l'avatar ${esc((AV.find(a=>a.id===t.av)||{}).name||'')}`:''}</small>${ok?'':`<span class="bar"><i style="width:${Math.min(100,v/g*100)}%"></i></span><small>${Math.min(v,g)} / ${g}${t.id==='ngrate'?' %':''}</small>`}</span>${t.av?avT(t.av):''}</div>`})()}).join('')}</div>
    <button class="btn ghost" id="trpX">Fermer</button>`);
  $('#trpX').onclick=closeModal;
}
function updCount(){const c=$('#trpCount');if(!c)return;const S=stats();let n=0;Object.values(S).forEach(s=>n+=TROPHIES.filter(t=>done(t,s)).length);c.textContent=n?n+' trophée'+(n>1?'s':'')+' gagné'+(n>1?'s':''):''}
updCount();

/* ---------- Branchements ---------- */
const _show=window.show;
window.show=function(id){_show.apply(this,arguments);if(id==='trophies')renderTrophies();if(id==='home')updCount()};
const _back=window.handleBack;
if(_back)window.handleBack=function(){
  if(current==='trophies'&&!modalOv.classList.contains('show')){show('home');return true}
  return _back.apply(this,arguments);
};
/* Choix d'avatar : les avatars à débloquer dépendent du nom du joueur */
window.bindAv=function(box,S,save,rerender){
  document.querySelectorAll(box+' [data-av]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.av,nm=((S.names||[])[i]||'').trim();
    avatarModal(S.avatars[i],id=>{S.avatars[i]=id;save();rerender()},nm);
  });
};
window.avatarModal=function(cur,onPick,name){
  openModal(`<h3>Choisis ton avatar</h3><p class="m">Il s'affiche à côté de ton nom pendant la partie. Les avatars 🔒 se débloquent avec les trophées${name?` de ${esc(name)}`:' (entre d\'abord ton nom)'}.</p>
    <div class="avgrid">${AV.map(a=>{const ok=avUnlocked(a.id,name);return `<button class="avpick ${a.id===cur?'on':''} ${ok?'':'lock'} ${a.ng?'ngav':''}" data-id="${a.id}">${avTag(a.id)}${a.name}</button>`}).join('')}</div>
    <button class="btn ghost" id="avNo">Annuler</button>`);
  document.querySelectorAll('#modal .avpick').forEach(b=>b.onclick=()=>{
    const id=b.dataset.id;
    if(!avUnlocked(id,name)){const t=LOCK[id];toast(`🔒 ${esc(t.n)} : ${esc(t.d)}${name?'':'<br><small>Entre d\'abord le nom du joueur.</small>'}`,3200);return}
    vibrate(6);closeModal();onPick(id);
  });
  $('#avNo').onclick=closeModal;
};
/* Victoire enregistrée : infos en plus pour les trophées + annonce des nouveaux trophées */
const _rec=window.recordWin;
if(_rec)window.recordWin=function(w){
  const names=game?game.players.map(p=>p.name):[],before={};names.forEach(n=>before[key(n)]=unlockedFor(n));
  const len=load('cdp_history',[]).length;
  _rec.apply(this,arguments);
  const h=load('cdp_history',[]);
  if(h.length&&(h.length>len||h.length===300)&&h[0]&&!h[0].tcg&&Date.now()-h[0].date<5000){
    const p=game.players[w];h[0].tcg=game.tcg;if(p){h[0].wl=p.life;h[0].ws=p.start}store('cdp_history',h);
  }
  const news=[];
  names.forEach(n=>{const now=unlockedFor(n);now.filter(id=>!before[key(n)].includes(id)).forEach(id=>news.push([n,TROPHIES.find(t=>t.id===id)]))});
  news.forEach(([n,t],i)=>setTimeout(()=>{vibrate(60);toast(`${t.ic} Nouveau trophée pour ${esc(n)} : <b>${esc(t.n)}</b>${t.av?`<br><small>Avatar ${esc((AV.find(a=>a.id===t.av)||{}).name||'')} débloqué !</small>`:''}`,3400)},2800+i*3600));
};
})();
