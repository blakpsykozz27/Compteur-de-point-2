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
/* ---------- Fonds d'écran des compteurs (à débloquer) ---------- */
const FONDS=[
  {id:'crepuscule',n:'Crépuscule',bg:'linear-gradient(165deg,#ff8a5c 0%,#b2407a 45%,#2a1450 100%)'},
  {id:'foret',n:'Forêt',bg:'radial-gradient(circle at 30% 15%,#7fd88a55,transparent 45%),radial-gradient(circle at 80% 90%,#0e3a1a,transparent 60%),linear-gradient(160deg,#2a7a3a,#0b2a14)'},
  {id:'ocean',n:'Océan',bg:'radial-gradient(circle at 70% 15%,#7fe0ff66,transparent 40%),repeating-radial-gradient(circle at 50% 120%,#ffffff10 0 6px,transparent 6px 22px),linear-gradient(175deg,#1677c2,#052a4f)'},
  {id:'aurore',n:'Aurore',bg:'linear-gradient(115deg,transparent 25%,#38f5a870 42%,#7a5cff60 58%,transparent 75%),radial-gradient(circle at 50% 100%,#0e3a5a,transparent 60%),linear-gradient(180deg,#081028,#141b3d)'},
  {id:'braises',n:'Braises',bg:'radial-gradient(circle at 50% 115%,#ff7a1a,transparent 58%),radial-gradient(circle at 20% 80%,#ffb02e55,transparent 30%),linear-gradient(180deg,#240805,#5a1408)'},
  {id:'glace',n:'Glace',bg:'linear-gradient(120deg,transparent 40%,#ffffff30 48%,transparent 56%),linear-gradient(160deg,#8fd3f0,#3a8fc0 50%,#0f3556)'},
  {id:'damier',n:'Damier',bg:'repeating-conic-gradient(#343a4c 0 25%,#1b1f2a 0 50%) 0 0/36px 36px'},
  {id:'neon',n:'Néon',bg:'repeating-linear-gradient(90deg,#ff2fd02a 0 2px,transparent 2px 26px),repeating-linear-gradient(0deg,#2ff5ff2a 0 2px,transparent 2px 26px),linear-gradient(160deg,#1a0a34,#05050c)'},
  {id:'or',n:'Or royal',bg:'radial-gradient(circle at 50% 25%,#fff1b888,transparent 45%),repeating-linear-gradient(45deg,#ffffff0d 0 8px,transparent 8px 16px),linear-gradient(160deg,#d9a52a,#6b4a08)'},
  {id:'nebuleuse',n:'Nébuleuse',bg:'radial-gradient(circle at 25% 30%,#ff4fd860,transparent 40%),radial-gradient(circle at 75% 65%,#4f9dff60,transparent 45%),radial-gradient(circle,#ffffff40 1px,transparent 1.6px) 0 0/22px 22px,linear-gradient(160deg,#160a2e,#04030c)'},
  {id:'desert',n:'Désert',bg:'radial-gradient(circle at 75% 20%,#fff3c4aa,transparent 22%),repeating-radial-gradient(ellipse at 50% 140%,#00000018 0 10px,transparent 10px 30px),linear-gradient(180deg,#e9a55a,#a4561f 70%,#6b3410)'},
  {id:'cerisier',n:'Cerisier',bg:'radial-gradient(circle at 20% 25%,#ffd1e3 0 3px,transparent 4px) 0 0/34px 34px,radial-gradient(circle at 70% 60%,#ffb3cf 0 2px,transparent 3px) 0 0/26px 26px,linear-gradient(160deg,#c2507e,#4a1a3a)'},
  {id:'volcan',n:'Volcan',bg:'linear-gradient(100deg,transparent 46%,#ff6a1a90 49%,#ffd34d80 50%,#ff6a1a90 51%,transparent 54%),radial-gradient(circle at 50% 110%,#ff3d1a,transparent 55%),linear-gradient(180deg,#1a0c0a,#3a1410)'},
  {id:'arcane',n:'Arcanes',bg:'repeating-conic-gradient(from 0deg at 50% 50%,#ffffff0c 0 10deg,transparent 10deg 30deg),radial-gradient(circle at 50% 50%,#b27cff70,transparent 55%),linear-gradient(160deg,#2a1050,#0a0418)'},
  {id:'hyperespace',n:'Hyperespace',bg:'repeating-conic-gradient(from 0deg at 50% 50%,#bfe4ff55 0 1.5deg,transparent 1.5deg 9deg),radial-gradient(circle at 50% 50%,#ffffff,#7cc4ff 6%,#0a1430 40%),#050814'},
  {id:'abysses',n:'Abysses',bg:'radial-gradient(circle at 30% 70%,#3ff5d040 0 4px,transparent 5px) 0 0/48px 48px,radial-gradient(circle at 50% -10%,#1f6a8a,transparent 55%),linear-gradient(180deg,#05202e,#010509)'},
  {id:'vitrail',n:'Vitrail',bg:'conic-gradient(from 30deg at 30% 40%,#d23b3b88,#f5c54288,#3fa06388,#3d7fd688,#8a4fd688,#d23b3b88),repeating-linear-gradient(60deg,#0d0d14 0 3px,transparent 3px 46px),repeating-linear-gradient(-60deg,#0d0d14 0 3px,transparent 3px 46px),#14141c'},
  {id:'automne',n:'Automne',bg:'radial-gradient(ellipse at 20% 30%,#ffb02e 0 5px,transparent 6px) 0 0/40px 44px,radial-gradient(ellipse at 60% 70%,#e0561c 0 4px,transparent 5px) 0 0/30px 36px,linear-gradient(170deg,#c26a1a,#5a2408)'},
  {id:'marbre',n:'Marbre',bg:'linear-gradient(115deg,transparent 30%,#ffffff22 32%,transparent 36%),linear-gradient(35deg,transparent 55%,#d9b25a30 57%,transparent 60%),linear-gradient(150deg,#3a3f4a,#16181e)'},
  {id:'arcenciel',n:'Arc-en-ciel',bg:'linear-gradient(160deg,#e03a3a,#f0902a 18%,#e9c440 34%,#3fa063 50%,#2f7fd6 66%,#6b3fd0 82%,#b03aa0)'},
  {id:'matrice',n:'Matrice',bg:'repeating-linear-gradient(90deg,#2aff7a22 0 2px,transparent 2px 14px),repeating-linear-gradient(180deg,#2aff7a33 0 6px,transparent 6px 18px),linear-gradient(180deg,#02140a,#000)'},
  {id:'eclipse',n:'Éclipse',bg:'radial-gradient(circle at 50% 42%,#000 0 22%,#ffd34d 23%,#ff7a1a55 27%,transparent 40%),linear-gradient(180deg,#0a0a18,#1a0a20)'},
  {id:'galaxie',n:'Galaxie',bg:'repeating-conic-gradient(from 0deg at 50% 50%,#ffffff10 0 12deg,transparent 12deg 40deg),radial-gradient(circle,#ffffff55 1px,transparent 1.5px) 0 0/18px 18px,radial-gradient(circle at 50% 50%,#ffe0a8,#c2416b 18%,#2a1a6a 45%,#05030f 75%)'},
  {ng:1,id:'diamant',n:'Diamant',bg:'repeating-linear-gradient(60deg,#ffffff1c 0 2px,transparent 2px 30px),repeating-linear-gradient(-60deg,#ffffff1c 0 2px,transparent 2px 30px),linear-gradient(160deg,#9fe4ff,#3f9fd0 40%,#132e5e)'},
  {ng:1,id:'inferno',n:'Inferno',bg:'radial-gradient(circle at 50% 125%,#fff3a0,#ff8a1a 20%,#d2241a 42%,transparent 70%),radial-gradient(circle at 12% 105%,#ff5a1a90,transparent 35%),radial-gradient(circle at 88% 105%,#ff5a1a90,transparent 35%),linear-gradient(180deg,#120202,#3a0606)'},
  {ng:1,id:'supernova',n:'Supernova',bg:'radial-gradient(circle at 50% 45%,#fff 0 3%,#ffe9a8 6%,#ff6ad5 16%,#7a3aff 30%,transparent 55%),repeating-conic-gradient(from 0deg at 50% 45%,#ffffff22 0 2deg,transparent 2deg 15deg),#06020f'},
  {ng:1,id:'cristal',n:'Cristal',bg:'linear-gradient(#00000059,#00000059),repeating-linear-gradient(45deg,#ffffff38 0 1px,transparent 1px 22px),conic-gradient(from 45deg at 50% 50%,#c9f0ff,#7ab8ff,#d6c2ff,#9ff5e0,#c9f0ff)'},
  {ng:1,id:'tsunami',n:'Tsunami',bg:'repeating-radial-gradient(circle at 0% 100%,#7fe0ff45 0 8px,transparent 8px 24px),repeating-radial-gradient(circle at 100% 0%,#ffffff12 0 4px,transparent 4px 20px),linear-gradient(170deg,#0a5a8a,#021a2e)'},
  {ng:1,id:'spectre',n:'Spectre',bg:'radial-gradient(ellipse at 50% 28%,#bff7e090,transparent 42%),repeating-linear-gradient(180deg,#ffffff09 0 3px,transparent 3px 7px),linear-gradient(180deg,#0a2e2e,#020808)'},
  {ng:1,id:'dynastie',n:'Dynastie',bg:'radial-gradient(circle,transparent 25%,#000000b0 95%),repeating-conic-gradient(#d9a52a 0 25%,#7a1a1a 0 50%) 0 0/44px 44px'},
  {ng:1,id:'eternite',n:'Éternité',bg:'repeating-radial-gradient(circle at 50% 50%,#f5c54238 0 2px,transparent 2px 18px),radial-gradient(circle,#2a1a50,#05030f)'},
  {ng:1,id:'monarque',n:'Monarque',bg:'radial-gradient(circle at 50% 0%,#ffe9a8b0,transparent 42%),repeating-linear-gradient(90deg,#6b1a8a 0 20px,#541068 20px 40px)'},
  {ng:1,id:'foudre',n:'Foudre',bg:'linear-gradient(115deg,transparent 45%,#e0f4ff 46%,#7cc4ff 47%,transparent 48.5%),linear-gradient(70deg,transparent 58%,#e0f4ffcc 58.5%,transparent 59.5%),linear-gradient(130deg,transparent 30%,#e0f4ff99 30.5%,transparent 31.3%),radial-gradient(circle at 50% 50%,#3a3fa0,#0a0a24)'},
  {ng:1,id:'hegemonie',n:'Hégémonie',bg:'radial-gradient(circle,#000000cc 0 20%,#00000066 60%,transparent),conic-gradient(from 0deg,#d23b3b,#f5c542,#3fa063,#3d7fd6,#8a4fd6,#d23b3b)'},
  {ng:1,id:'aube',n:'Aube éternelle',bg:'radial-gradient(circle at 50% 72%,#fff1b8 0 8%,transparent 9%),repeating-linear-gradient(0deg,#00000024 0 4px,transparent 4px 12px),linear-gradient(180deg,#ff9a4a,#c2416b 50%,#2a1040)'},
  {ng:1,id:'ultime',n:'Ultime',bg:'radial-gradient(circle,#ffffff66 1px,transparent 1.6px) 0 0/16px 16px,radial-gradient(circle,#05030fd0 15%,#05030f60 60%,transparent 80%),conic-gradient(from 0deg at 50% 50%,#ffd34d,#ff4fd8,#4f9dff,#38f5a8,#ffd34d)'},
  {id:'orage',n:'Orage',bg:'linear-gradient(105deg,transparent 48%,#fff6b0 49%,transparent 50.5%),linear-gradient(75deg,transparent 60%,#fff6b0aa 60.5%,transparent 61.5%),radial-gradient(ellipse at 50% 0%,#5a6680,transparent 60%),linear-gradient(180deg,#2a3142,#0c0f17)'}
];
FONDS.sort((a,b)=>(a.ng?1:0)-(b.ng?1:0));
window.CDP_FONDS=FONDS;
/* ---------- Trophées, avatars et fonds propres à chaque jeu ---------- */
const GAMES=[
 {id:'magic',n:'Magic',sym:'✦',c:['#3a2a12','#b8862e','#f5c542'],
  av:[['🧙','Planeswalker'],['🐲','Dragon ancien'],['🧛','Vampire'],['🧝','Elfe sylvain'],['🔮','Oracle']],
  fd:[['Cinq couleurs','conic-gradient(from 0deg at 50% 50%,#f4ecd2,#3d7fd6,#2a2530,#d6402e,#2e9150,#f4ecd2)',1],['Grimoire','repeating-linear-gradient(90deg,#4a2a12 0 18px,#5a3418 18px 22px,#3a200c 22px 40px)'],['Mana bleu','radial-gradient(circle at 50% 40%,#7fd0ff90,transparent 45%),repeating-radial-gradient(circle at 50% 40%,#ffffff12 0 2px,transparent 2px 16px),linear-gradient(160deg,#1a4f9a,#06142e)'],['Cimetière','radial-gradient(ellipse at 50% 100%,#3a4a3a,transparent 60%),repeating-linear-gradient(90deg,transparent 0 30px,#00000040 30px 34px),linear-gradient(180deg,#1a1d24,#0a0b0f)'],['Plaine dorée','radial-gradient(circle at 50% 20%,#fff6cc,transparent 40%),linear-gradient(180deg,#f0c75a,#b0782a 60%,#5a3a10)']],
  t:['Apprenti mage','Première étincelle','Lanceur de sorts','Enchaînement','Habitué de l\'arène','Archimage','Briseur de bibliothèques','Maître du match','Maître du multivers','Légende du multivers']},
 {id:'fab',n:'Flesh and Blood',sym:'⚔',c:['#3b0d0d','#a3262a','#ff8a5a'],
  av:[['⚔️','Duelliste'],['🛡️','Gardien'],['🏹','Ranger'],['⚙️','Mécanologiste'],['🔥','Pyromancien']],
  fd:[['Arène de sang','radial-gradient(circle at 50% 50%,#a3262a,transparent 60%),repeating-radial-gradient(circle at 50% 50%,#00000030 0 3px,transparent 3px 20px),linear-gradient(160deg,#3b0d0d,#140303)'],['Pitch','linear-gradient(180deg,#d6402e 0 33%,#e9c440 33% 66%,#3d7fd6 66%)',1],['Forge','radial-gradient(circle at 50% 110%,#ffb02e,transparent 55%),repeating-linear-gradient(0deg,#00000030 0 2px,transparent 2px 10px),linear-gradient(180deg,#1a0e0a,#4a1a08)'],['Acier','repeating-linear-gradient(135deg,#ffffff14 0 2px,transparent 2px 9px),linear-gradient(160deg,#8a94a6,#3a404c 60%,#1a1d24)'],['Rathe','radial-gradient(circle at 30% 30%,#c98a3a60,transparent 40%),radial-gradient(circle at 70% 70%,#3a6a2a60,transparent 45%),linear-gradient(160deg,#4a3a20,#1a140a)']],
  t:['Recrue de Rathe','Premier sang','Combattant','Combo parfait','Vétéran de l\'arène','Héros de Rathe','Briseur de héros','Champion de match','Seigneur de guerre','Légende de Rathe']},
 {id:'sw',n:'Star Wars Unlimited',sym:'✧',c:['#0b1530','#2d5bd1','#7cc4ff'],
  av:[['🚀','Pilote'],['🤖','Droïde'],['👽','Contrebandier'],['🪐','Explorateur'],['☄️','Chasseur de primes']],
  fd:[['Champ d\'étoiles','radial-gradient(circle,#ffffff70 1px,transparent 1.5px) 0 0/20px 20px,radial-gradient(circle,#ffffff40 1px,transparent 1.5px) 10px 10px/34px 34px,linear-gradient(180deg,#05081a,#000)'],['Sabre bleu','linear-gradient(100deg,transparent 47%,#bfe4ff 49%,#fff 50%,#bfe4ff 51%,transparent 53%),radial-gradient(ellipse at 50% 50%,#2d5bd160,transparent 50%),#030614'],['Sabre rouge','linear-gradient(80deg,transparent 47%,#ffb3b3 49%,#fff 50%,#ffb3b3 51%,transparent 53%),radial-gradient(ellipse at 50% 50%,#d2241a60,transparent 50%),#0a0303'],['Planète désertique','radial-gradient(circle at 30% 25%,#fff3c4 0 6%,transparent 7%),radial-gradient(circle at 45% 22%,#ffd38a 0 4%,transparent 5%),linear-gradient(180deg,#f0a85a,#a0581a 65%,#5a2a08)'],['Base rebelle','repeating-linear-gradient(90deg,#ffffff0d 0 2px,transparent 2px 24px),repeating-linear-gradient(0deg,#ffb02e18 0 2px,transparent 2px 24px),linear-gradient(160deg,#2a3a2a,#0a120a)']],
  t:['Cadet','Premier saut','Pilote d\'élite','Escadrille','Vétéran de la galaxie','Commandant','Chasseur de bases','Stratège','Amiral','Légende de la galaxie']},
 {id:'naruto',n:'Naruto Mythos',sym:'◎',c:['#3a1a05','#e0701c','#ffd34d'],
  av:[['🍥','Narutomaki'],['🦊','Renard'],['🐸','Crapaud'],['🍃','Feuille'],['🌀','Chakra']],
  fd:[['Chakra','repeating-radial-gradient(circle at 50% 50%,#ffb02e30 0 3px,transparent 3px 16px),radial-gradient(circle,#ff7a1a90,transparent 55%),linear-gradient(160deg,#3a1a05,#120600)'],['Village caché','radial-gradient(ellipse at 50% 100%,#2e9150,transparent 55%),linear-gradient(180deg,#7fc4e8,#3a8fc0 50%,#1a3a20)'],['Rouleau','repeating-linear-gradient(0deg,#00000014 0 2px,transparent 2px 14px),linear-gradient(90deg,#8a2a1a 0 8%,#f0e0b8 8% 92%,#8a2a1a 92%)'],['Lune de sang','radial-gradient(circle at 60% 30%,#ff3a3a 0 14%,#7a0a0a 15%,transparent 26%),linear-gradient(180deg,#1a0505,#000)'],['Feuilles au vent','radial-gradient(ellipse at 20% 30%,#5fbf6a 0 5px,transparent 6px) 0 0/38px 42px,radial-gradient(ellipse at 70% 70%,#3fa063 0 4px,transparent 5px) 0 0/28px 34px,linear-gradient(160deg,#1f5a2a,#0b2412)']],
  t:['Genin','Premier jutsu','Chunin','Enchaînement de jutsus','Ninja assidu','Jonin','Traqueur','Maître du duel','Kage','Légende des ninjas']},
 {id:'ygo',n:'Yu-Gi-Oh!',sym:'◈',c:['#1d0f33','#7b3fd0','#e6c2ff'],
  av:[['🃏','Duelliste'],['🔺','Pyramide'],['🧩','Énigme'],['🗝️','Gardien de clé'],['👁️','Œil mystique']],
  fd:[['Terrain de duel','repeating-linear-gradient(90deg,#ffffff10 0 2px,transparent 2px 40px),repeating-linear-gradient(0deg,#ffffff10 0 2px,transparent 2px 56px),linear-gradient(160deg,#2a1a50,#0a0418)'],['Dos de carte','radial-gradient(ellipse at 50% 50%,#000 0 18%,#c98a3a 19% 22%,transparent 23%),repeating-linear-gradient(45deg,#6b3a1a 0 6px,#5a2a10 6px 12px)'],['Pyramide','conic-gradient(from 150deg at 50% 25%,#f5c542 0 60deg,transparent 60deg),linear-gradient(180deg,#3a1a6a,#0a0418)'],['Royaume des ombres','radial-gradient(circle at 50% 50%,#7b3fd070,transparent 50%),repeating-conic-gradient(from 0deg at 50% 50%,#00000040 0 15deg,transparent 15deg 30deg),#0a0418'],['Éclair de LP','linear-gradient(110deg,transparent 46%,#fff3a0 47%,#ffd34d 48%,transparent 49.5%),linear-gradient(160deg,#4a1a8a,#12062a)']],
  t:['Apprenti duelliste','Premier duel gagné','Duelliste confirmé','Combo dévastateur','Habitué des tournois','Roi des duels','Destructeur de decks','Maître du match','Duelliste légendaire','Roi des jeux légendaire']},
 {id:'lorcana',n:'Lorcana',sym:'❖',c:['#0c2430','#1c8fa8','#9fe8ff'],
  av:[['✨','Illumineur'],['📖','Conteur'],['🎨','Encreur'],['🏰','Château'],['🧚','Fée']],
  fd:[['Encre magique','radial-gradient(circle at 30% 30%,#c06ad690,transparent 40%),radial-gradient(circle at 70% 70%,#1c8fa890,transparent 45%),linear-gradient(160deg,#0c2430,#05101a)'],['Six encres','conic-gradient(from 0deg at 50% 50%,#f4b223,#8a4fd6,#2fa36b,#d6402e,#2f7fd6,#9aa6bd,#f4b223)',1],['Grande illumination','repeating-conic-gradient(from 0deg at 50% 0%,#fff1b830 0 4deg,transparent 4deg 14deg),linear-gradient(180deg,#2a4f7a,#0c1a30)'],['Livre ouvert','linear-gradient(90deg,#e8dcc0 0 48%,#a08a60 49% 51%,#e8dcc0 52%)',1],['Ciel féerique','radial-gradient(circle,#ffffff80 1px,transparent 1.6px) 0 0/24px 24px,linear-gradient(180deg,#3a1a6a,#c2416b 70%,#f0a24b)']],
  t:['Apprenti illumineur','Première histoire','Conteur','Quête enchaînée','Lecteur assidu','Maître illumineur','Rival des histoires','Champion du récit','Gardien de l\'encre','Légende de Lorcana']},
 {id:'riftbound',n:'Riftbound',sym:'⬢',c:['#0a1a33','#1f9fb8','#7cf0e0'],
  av:[['🗺️','Cartographe'],['🔱','Champion'],['🧭','Éclaireur'],['🌋','Seigneur de la faille'],['🏆','Conquérant']],
  fd:[['Faille','linear-gradient(105deg,transparent 46%,#7cf0e0 48%,#fff 49%,#7cf0e0 50%,transparent 52%),radial-gradient(ellipse at 50% 50%,#1f9fb860,transparent 55%),#050c1a'],['Runes','radial-gradient(circle at 50% 50%,#7cf0e050 0 3px,transparent 4px) 0 0/30px 30px,linear-gradient(160deg,#0a2a3a,#02080f)'],['Champ de bataille','repeating-linear-gradient(60deg,#ffffff0c 0 2px,transparent 2px 30px),repeating-linear-gradient(-60deg,#ffffff0c 0 2px,transparent 2px 30px),linear-gradient(180deg,#3a4a2a,#141a0c)'],['Hextech','repeating-linear-gradient(30deg,#5ad1ff22 0 2px,transparent 2px 22px),repeating-linear-gradient(150deg,#f5c54222 0 2px,transparent 2px 22px),linear-gradient(160deg,#0a2a4a,#030a14)'],['Nexus','radial-gradient(circle at 50% 50%,#fff 0 3%,#7cf0e0 6%,#1f9fb8 18%,transparent 40%),#050c1a']],
  t:['Recrue de la faille','Première conquête','Tacticien','Offensive','Vétéran de Runeterra','Champion de la faille','Chasseur de légendes','Maître du match','Seigneur de guerre de la faille','Légende de Runeterra']},
 {id:'cyberpunk',n:'Cyberpunk TCG',sym:'⌬',c:['#1b0b2e','#b8a800','#f3e600'],
  av:[['🕶️','Mercenaire'],['🦾','Chromé'],['💾','Netrunner'],['🏍️','Nomade'],['🎤','Rockerboy']],
  fd:[['Néons de Night City','repeating-linear-gradient(90deg,#f3e60022 0 2px,transparent 2px 30px),linear-gradient(180deg,#ff2fd040,transparent 40%),linear-gradient(160deg,#1b0b2e,#05020c)'],['Circuit','repeating-linear-gradient(0deg,transparent 0 22px,#2ff5ff30 22px 24px),repeating-linear-gradient(90deg,transparent 0 34px,#2ff5ff30 34px 36px),#06121a'],['Pluie acide','repeating-linear-gradient(105deg,#9fff6a1c 0 1px,transparent 1px 9px),linear-gradient(180deg,#0f2a1a,#020805)'],['Jaune samouraï','repeating-linear-gradient(135deg,#1b0b2e 0 14px,transparent 14px 28px),linear-gradient(160deg,#f3e600,#b8a800)',1],['Cyberespace','radial-gradient(circle at 50% 50%,#ff2fd080,transparent 35%),repeating-radial-gradient(circle at 50% 50%,#2ff5ff26 0 2px,transparent 2px 18px),#05020c']],
  t:['Novice de Night City','Premier Gig','Mercenaire','Série de contrats','Habitué de l\'Afterlife','Fixer respecté','Voleur de Gigs','Maître du match','Légende de Night City','Mythe de Night City']}
];
const GLINE=[
  ['Jouer 5 parties.','fd',g=>[g.played,5]],
  ['Gagner une partie.','av',g=>[g.wins,1]],
  ['Gagner 5 parties.','fd',g=>[g.wins,5]],
  ['Gagner 3 parties d\'affilée.','av',g=>[g.best,3]],
  ['Jouer sur 5 jours différents.','fd',g=>[g.days.size,5]],
  ['Gagner 15 parties.','av',g=>[g.wins,15]],
  ['Jouer 15 parties.','fd',g=>[g.played,15]],
  ['Remporter un match en 3 manches (BO3).','av',g=>[g.bo3,1]],
  ['Gagner 30 parties.','av',g=>[g.wins,30]],
  ['Gagner 50 parties.','fd',g=>[g.wins,50]]
];
const GM_TROPHIES=[];
GAMES.forEach(G=>{
  let ai=0,fi=0;
  const svgAv=(em,i)=>`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g${G.id}${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${G.c[1]}"/><stop offset="1" stop-color="${G.c[0]}"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#g${G.id}${i})"/><circle cx="32" cy="32" r="29" fill="none" stroke="${G.c[2]}" stroke-width="2" stroke-dasharray="4 3" opacity=".8"/><text x="32" y="44" font-size="32" text-anchor="middle">${em}</text></svg>`;
  G.av.forEach(([em,n],i)=>BONUS.push({id:G.id+'_av'+i,name:n,gm:G.id,svg:svgAv(em,i)}));
  G.fd.forEach(([n,bg,light],i)=>FONDS.push({id:G.id+'_fd'+i,n,gm:G.id,bg:(light?'linear-gradient(#00000066,#00000066),':'')+bg}));
  GLINE.forEach(([d,kind,fn],i)=>{
    const t={gm:G.id,id:'gm_'+G.id+i,ic:G.sym,n:G.t[i],d,p:s=>fn((s.g&&s.g[G.id])||GZ())};
    if(kind==='av')t.av=G.id+'_av'+(ai++);else t.fond=G.id+'_fd'+(fi++);
    GM_TROPHIES.push(t);
  });
});
function GZ(){return {played:0,wins:0,best:0,streak:0,bo3:0,foes:new Set(),days:new Set()}}
const AV=window.AVATARS||(window.AVATARS=[]);
BONUS.forEach(a=>{if(!AV.some(x=>x.id===a.id))AV.push(a)});

/* ---------- Statistiques par joueur ---------- */
const key=n=>String(n||'').trim().toLowerCase();
const TCG_OF=[['Cyberpunk','cyberpunk'],['Flesh and Blood','fab'],['Lorcana','lorcana'],['Riftbound','riftbound'],['Naruto','naruto'],['Yu-Gi-Oh','ygo'],['Star Wars','sw'],['Magic','magic']];
const tcgOf=e=>e.tcg||(TCG_OF.find(([p])=>(e.label||'').startsWith(p))||[])[1]||'magic';
const LIFE_GAMES={magic:3,fab:3,sw:3,ygo:1000};
/* Remise à zéro : par joueur (tous ses trophées) ou par trophée (il faut le regagner) */
const RKEY='cdp_trophy_reset',LKEY='cdp_trophy_relock';
let MEMO={};
function stats(since){
  const resets=load(RKEY,{}),memoKey=(since||0)+'|'+load('cdp_history',[]).length+'|'+JSON.stringify(resets);
  if(MEMO[memoKey])return MEMO[memoKey];
  const h=load('cdp_history',[]).slice().reverse(),S={};
  h.forEach(e=>{
    const winners=String(e.winner||'').split(' & ').map(key),t=tcgOf(e),n=(e.players||[]).length;
    (e.players||[]).forEach(p=>{
      const k=key(p.name);if(!k)return;
      if(e.date<Math.max(resets[k]||0,since||0)){if(!since&&!S[k])S[k]=emptyS({k,name:p.name});return}
      const s=S[k]||(S[k]={k,name:p.name,played:0,wins:0,games:new Set(),streak:0,best:0,close:0,flawless:0,big:0,bo3:0,one:0,sweep:0,foes:new Set(),perGame:{},perDay:{},tcgs:new Set(),days:new Set(),duo:0,multi:0,dz:{}});
      s.name=p.name;s.played++;s.tcgs.add(t);s.days.add(new Date(e.date).toDateString());
      s.g=s.g||{};const g=s.g[t]||(s.g[t]=GZ());g.played++;g.days.add(new Date(e.date).toDateString());
      s.dz=s.dz||{};const inDz=(e.dz||[]).map(key).includes(k),Z=s.dz[t]||(s.dz[t]={n:0,w:0});if(inDz)Z.n++;if(inDz&&winners.includes(k))Z.w++;
      if(winners.includes(k)){
        s.wins++;s.games.add(t);s.streak++;s.best=Math.max(s.best,s.streak);s.lst=0;
        g.wins++;g.streak++;g.best=Math.max(g.best,g.streak);if(/BO3/.test(e.label||''))g.bo3++;
        (e.players||[]).forEach(o=>{const ok=key(o.name);if(ok&&!winners.includes(ok))g.foes.add(ok)});
        if(n>=4)s.big++;
        if(n===2)s.duo++;else if(n>=3)s.multi++;
        if(/BO3/.test(e.label||''))s.bo3++;
        if(/BO3 \((2-0|0-2)\)/.test(e.label||''))s.sweep++;
        (e.players||[]).forEach(o=>{const ok=key(o.name);if(ok&&!winners.includes(ok))s.foes.add(ok)});
        s.perGame[t]=(s.perGame[t]||0)+1;
        const day=new Date(e.date).toDateString();s.perDay[day]=(s.perDay[day]||0)+1;
        const lim=LIFE_GAMES[t];
        if(lim!=null){const v=e.wl!=null?e.wl:parseInt(p.score,10);if(!isNaN(v)&&v>0&&v<=lim)s.close++;if(!isNaN(v)&&v>0&&v<=(t==='ygo'?100:1))s.one++;
          if(e.wl!=null&&e.ws!=null&&e.wl>=e.ws)s.flawless++}
      }else{s.streak=0;g.streak=0;s.lst=(s.lst||0)+1;s.lbest=Math.max(s.lbest||0,s.lst)}
    });
  });
  if(Object.keys(MEMO).length>30)MEMO={};
  MEMO[memoKey]=S;return S;
}
function emptyS(s){return {dz:{},k:s.k,name:s.name,played:0,wins:0,games:new Set(),streak:0,best:0,close:0,flawless:0,big:0,bo3:0,one:0,sweep:0,foes:new Set(),perGame:{},perDay:{},tcgs:new Set(),days:new Set(),duo:0,multi:0,g:{}}}
function relockTs(t,s){const m=load(LKEY,{});return m[s.k]&&m[s.k][t.id]||0}
function prog(t,s){const ts=relockTs(t,s);if(!ts)return t.p(s);return t.p(stats(ts)[s.k]||emptyS(s))}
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
  {ng:1,id:'ngall',ic:'🌐',n:'Maître de tous les jeux',d:'Gagner au moins une partie dans les 8 jeux.',av:'archimage',p:s=>[s.games.size,8]},
  {ng:1,id:'ngfoes',ic:'🎯',n:'Pilier de la table',d:'Jouer 150 parties.',av:'chasseur',p:s=>[s.played,150]},
  {ng:1,id:'ngone',ic:'😇',n:'Miraculé',d:'Gagner avec exactement 1 PV (100 LP ou moins à Yu-Gi-Oh!).',av:'ange',p:s=>[s.one,1]},
  {ng:1,id:'ngflaw',ic:'🏰',n:'Forteresse',d:'Gagner 5 parties en finissant avec au moins autant de PV qu\'au départ.',av:'tortue',p:s=>[s.flawless,5]},
  {ng:1,id:'ngbig',ic:'🐉',n:'Seigneur de guerre',d:'Gagner 10 parties à 4 joueurs ou plus.',av:'hydre',p:s=>[s.big,10]},
  {ng:1,id:'ngsweep',ic:'🌩️',n:'Balayage',d:'Remporter 3 matchs BO3 en 2-0.',av:'tempete',p:s=>[s.sweep,3]},
  {ng:1,id:'ngday',ic:'🌙',n:'Nuit blanche',d:'Gagner 10 parties dans la même journée.',av:'lune',p:s=>[Math.max(0,...Object.values(s.perDay)),10]},
  {ng:1,id:'ng200',ic:'🏔️',n:'Infatigable',d:'Jouer 200 parties.',av:'yeti',p:s=>[s.played,200]},
  {ng:1,id:'ngrate',ic:'👁️',n:'Œil du maître',d:'Avoir au moins 75 % de victoires après 40 parties ou plus.',av:'cyclope',p:s=>[s.played>=40?Math.floor(s.wins/s.played*100):0,75]},
  {ng:1,id:'ngspec',ic:'🦅',n:'Spécialiste',d:'Gagner 25 parties dans un même jeu.',av:'griffon',p:s=>[Math.max(0,...Object.values(s.perGame)),25]},
  /* ---- Trophées qui débloquent des fonds d'écran ---- */
  {fd:1,id:'fdplay',ic:'🌇',n:'Premiers pas',d:'Jouer 3 parties.',fond:'crepuscule',p:s=>[s.played,3]},
  {fd:1,id:'fdwin3',ic:'🌲',n:'Bon départ',d:'Gagner 3 parties.',fond:'foret',p:s=>[s.wins,3]},
  {fd:1,id:'fdcoll',ic:'🌊',n:'Collectionneur',d:'Obtenir 5 trophées.',fond:'ocean',p:s=>[TROPHIES.filter(x=>!x.fd&&done(x,s)).length,5]},
  {fd:1,id:'fdtcg',ic:'🌌',n:'Explorateur',d:'Jouer à 4 jeux différents.',fond:'aurore',p:s=>[s.tcgs.size,4]},
  {fd:1,id:'fdduo',ic:'🔥',n:'Duelliste',d:'Gagner 10 parties en 1 contre 1.',fond:'braises',p:s=>[s.duo,10]},
  {fd:1,id:'fdmulti',ic:'❄️',n:'Diplomate',d:'Gagner 5 parties à 3 joueurs ou plus.',fond:'glace',p:s=>[s.multi,5]},
  {fd:1,id:'fddays',ic:'♟️',n:'Fidèle',d:'Jouer sur 7 jours différents.',fond:'damier',p:s=>[s.days.size,7]},
  {fd:1,id:'fdwin20',ic:'💡',n:'Électrique',d:'Gagner 20 parties.',fond:'neon',p:s=>[s.wins,20]},
  {fd:1,id:'fdng',ic:'✨',n:'Prestige',d:'Ouvrir la série New Game +.',fond:'or',p:s=>[ngOpen(s)?1:0,1]},
  {fd:1,id:'fdmyth',ic:'🪐',n:'Mythique',d:'Obtenir 10 trophées New Game +.',fond:'nebuleuse',p:s=>[TROPHIES.filter(x=>x.ng&&done(x,s)).length,10]},
  {fd:1,id:'fd25',ic:'🏜️',n:'Nomade',d:'Jouer 25 parties.',fond:'desert',p:s=>[s.played,25]},
  {fd:1,id:'fdlor',ic:'🌸',n:'Conteur',d:'Gagner 5 parties de Lorcana.',fond:'cerisier',p:s=>[s.perGame.lorcana||0,5]},
  {fd:1,id:'fdfab',ic:'🌋',n:'Forgé dans le feu',d:'Gagner 5 parties de Flesh and Blood.',fond:'volcan',p:s=>[s.perGame.fab||0,5]},
  {fd:1,id:'fdmtg',ic:'🔮',n:'Arpenteur',d:'Gagner 10 parties de Magic.',fond:'arcane',p:s=>[s.perGame.magic||0,10]},
  {fd:1,id:'fdsw',ic:'🚀',n:'As du pilotage',d:'Gagner 5 parties de Star Wars Unlimited.',fond:'hyperespace',p:s=>[s.perGame.sw||0,5]},
  {fd:1,id:'fdygo',ic:'🐚',n:'Roi des jeux',d:'Gagner 5 parties de Yu-Gi-Oh!.',fond:'abysses',p:s=>[s.perGame.ygo||0,5]},
  {fd:1,id:'fdrb',ic:'⛪',n:'Conquérant',d:'Gagner 5 parties de Riftbound.',fond:'vitrail',p:s=>[s.perGame.riftbound||0,5]},
  {fd:1,id:'fdnar',ic:'🍂',n:'Ninja confirmé',d:'Gagner 5 parties de Naruto Mythos.',fond:'automne',p:s=>[s.perGame.naruto||0,5]},
  {fd:1,id:'fdfoes',ic:'🌈',n:'Face à face',d:'Gagner 3 parties en 1 contre 1.',fond:'arcenciel',p:s=>[s.duo,3]},
  {fd:1,id:'fdstreak',ic:'🟩',n:'Programmé pour gagner',d:'Gagner 5 parties d\'affilée.',fond:'matrice',p:s=>[s.best,5]},
  {fd:1,id:'fdclose',ic:'🌑',n:'Funambule',d:'Gagner 3 fois avec 3 PV ou moins (1000 LP ou moins à Yu-Gi-Oh!).',fond:'eclipse',p:s=>[s.close,3]},
  {fd:1,id:'fdbo3',ic:'⛈️',n:'Tacticien',d:'Remporter 5 matchs BO3.',fond:'orage',p:s=>[s.bo3,5]},
  {fd:1,id:'fddays30',ic:'🗿',n:'Pilier du club',d:'Jouer sur 30 jours différents.',fond:'marbre',p:s=>[s.days.size,30]},
  {fd:1,id:'fd100',ic:'🌠',n:'Voyageur des étoiles',d:'Jouer 100 parties.',fond:'galaxie',p:s=>[s.played,100]},
  /* ---- Fonds New Game + (série New Game + ouverte obligatoire) ---- */
  {fd:1,ngf:1,id:'nf150',ic:'💎',n:'Diamant brut',d:'Gagner 150 parties.',fond:'diamant',p:s=>[s.wins,150]},
  {fd:1,ngf:1,id:'nfstreak',ic:'🔥',n:'Inferno',d:'Gagner 10 parties d\'affilée.',fond:'inferno',p:s=>[s.best,10]},
  {fd:1,ngf:1,id:'nffoes',ic:'💥',n:'Supernova',d:'Gagner 75 parties.',fond:'supernova',p:s=>[s.wins,75]},
  {fd:1,ngf:1,id:'nfflaw',ic:'🔷',n:'Cristal',d:'Gagner 10 parties en finissant avec au moins autant de PV qu\'au départ.',fond:'cristal',p:s=>[s.flawless,10]},
  {fd:1,ngf:1,id:'nfbig',ic:'🌊',n:'Raz-de-marée',d:'Gagner 25 parties à 4 joueurs ou plus.',fond:'tsunami',p:s=>[s.big,25]},
  {fd:1,ngf:1,id:'nfone',ic:'👻',n:'Revenant',d:'Gagner 3 fois avec exactement 1 PV (100 LP ou moins à Yu-Gi-Oh!).',fond:'spectre',p:s=>[s.one,3]},
  {fd:1,ngf:1,id:'nfspec',ic:'🏯',n:'Dynastie',d:'Gagner 50 parties dans un même jeu.',fond:'dynastie',p:s=>[Math.max(0,...Object.values(s.perGame)),50]},
  {fd:1,ngf:1,id:'nfdays',ic:'♾️',n:'Éternel',d:'Jouer sur 100 jours différents.',fond:'eternite',p:s=>[s.days.size,100]},
  {fd:1,ngf:1,id:'nf5x10',ic:'🎖️',n:'Monarque des jeux',d:'Gagner au moins 10 parties dans 5 jeux différents.',fond:'monarque',p:s=>[Object.values(s.perGame).filter(v=>v>=10).length,5]},
  {fd:1,ngf:1,id:'nfsweep',ic:'⚡',n:'Foudroyant',d:'Remporter 10 matchs BO3 en 2-0.',fond:'foudre',p:s=>[s.sweep,10]},
  {fd:1,ngf:1,id:'nfrate',ic:'🌀',n:'Hégémonie',d:'Avoir au moins 85 % de victoires après 60 parties ou plus.',fond:'hegemonie',p:s=>[s.played>=60?Math.floor(s.wins/s.played*100):0,85]},
  {fd:1,ngf:1,id:'nfday',ic:'🌅',n:'Jusqu\'à l\'aube',d:'Gagner 15 parties dans la même journée.',fond:'aube',p:s=>[Math.max(0,...Object.values(s.perDay)),15]},
  {fd:1,ngf:1,id:'nfall',ic:'🏳️‍🌈',n:'Ultime',d:'Obtenir tous les autres fonds New Game +.',fond:'ultime',p:s=>[TROPHIES.filter(x=>x.ngf&&x.id!=='nfall'&&done(x,s)).length,TROPHIES.filter(x=>x.ngf).length-1]},
  {ng:1,id:'ngking',ic:'💎',n:'Roi des rois',d:'Obtenir tous les autres trophées New Game +.',p:s=>[TROPHIES.filter(t=>t.ng&&t.id!=='ngking'&&baseDone(t,s)).length,TROPHIES.filter(t=>t.ng).length-1]}
];
TROPHIES.push(...GM_TROPHIES);
/* ---------- Zone critique (ex. 10 PV ou moins à Magic) ---------- */
const DZ={
  magic:{life:10,txt:'tomber à 10 PV ou moins'},fab:{life:10,txt:'tomber à 10 PV ou moins'},sw:{life:10,txt:'tomber à 10 PV ou moins sur ta base'},
  ygo:{life:2000,txt:'tomber à 2000 LP ou moins'},
  lorcana:{near:15,txt:'qu\'un adversaire atteigne 15 lore ou plus avant toi'},riftbound:{nearOff:2,txt:'qu\'un adversaire arrive à 2 points de la victoire avant toi'},
  cyberpunk:{near:5,txt:'que ton Rival ait 5 Gigs ou plus avant toi'},naruto:{gap:5,txt:'avoir 5 points de retard ou plus'}
};
function inDanger(g,i){
  const Z=DZ[g.tcg],p=g.players[i];if(!Z||!p)return false;
  if(Z.life)return p.life>0&&p.life<=Z.life;
  const others=g.players.filter((x,k)=>k!==i);
  if(Z.gap)return others.some(o=>(o.life||0)-(p.life||0)>=Z.gap);
  const near=Z.near||((g.goal||8)-Z.nearOff),v=x=>g.tcg==='cyberpunk'?(x.gigs||0):x.life;
  return v(p)<near&&others.some(o=>v(o)>=near);
}
const FX=[
  {id:'pulse',n:'Cœur battant',d:'Le compteur pulse en rouge comme un cœur.'},
  {id:'eclairs',n:'Éclairs',d:'Des éclairs traversent le compteur.'},
  {id:'flammes',n:'Flammes',d:'Le bas du compteur s\'embrase.'}
];
const DZ_T=[];
GAMES.forEach(G=>{const Z=DZ[G.id];if(!Z)return;
  const nm={magic:['Zone rouge','Remontada','Increvable'],fab:['Dos au mur','Retour de flamme','Indestructible'],sw:['Base en péril','Contre-attaque','Dernier rempart'],
    ygo:['Sur la corde raide','Carte du destin','Cœur des cartes'],lorcana:['Sous pression','Fin inattendue','Le meilleur pour la fin'],
    riftbound:['Acculé','Renversement','Imprenable'],cyberpunk:['Dos au mur, choomba','Coup de maître','Légende increvable'],naruto:['En difficulté','Retournement','Volonté du feu']}[G.id];
  DZ_T.push({dz:G.id,id:'dz_'+G.id+'1',ic:'🚨',n:nm[0],d:`Être en zone critique dans 3 parties (${Z.txt}).`,fx:'pulse',p:s=>[((s.dz||{})[G.id]||{}).n||0,3]});
  DZ_T.push({dz:G.id,id:'dz_'+G.id+'2',ic:'⚡',n:nm[1],d:`Gagner une partie après être passé en zone critique (${Z.txt}).`,fx:'eclairs',p:s=>[((s.dz||{})[G.id]||{}).w||0,1]});
  DZ_T.push({dz:G.id,id:'dz_'+G.id+'3',ic:'🔥',n:nm[2],d:`Gagner 3 parties après être passé en zone critique.`,fx:'flammes',p:s=>[((s.dz||{})[G.id]||{}).w||0,3]});
});
TROPHIES.push(...DZ_T);
/* ---------- Boutons + et − personnalisés ---------- */
const BTNS=[
  {id:'carre',n:'Carré',g:['−','+']},{id:'neon',n:'Néon',g:['−','+']},{id:'or',n:'Doré',g:['−','+']},
  {id:'coeur',n:'Cœurs',g:['💔','❤️']},{id:'fleches',n:'Flèches',g:['▼','▲']},{id:'epees',n:'Épée & bouclier',g:['⚔️','🛡️']},
  {id:'gemmes',n:'Gemmes',g:['−','+']},{id:'pixel',n:'Rétro',g:['-','+']},{id:'fantome',n:'Fantôme',g:['−','+']},
  {id:'feu',n:'Feu & glace',g:['❄️','🔥']},{id:'bulle',n:'Bulles',g:['−','+']},{id:'cosmique',n:'Cosmique',g:['−','+']}
];
const BT_T=[
  {bt:'carre',id:'bt1',ic:'🔲',n:'Nouveau look',d:'Jouer 2 parties.',p:s=>[s.played,2]},
  {bt:'neon',id:'bt2',ic:'💡',n:'Doigts de fée',d:'Gagner 2 parties.',p:s=>[s.wins,2]},
  {bt:'fantome',id:'bt3',ic:'👻',n:'En rythme',d:'Gagner 2 parties d\'affilée.',p:s=>[s.best,2]},
  {bt:'fleches',id:'bt4',ic:'🧭',n:'Globe-trotteur',d:'Jouer à 3 jeux différents.',p:s=>[s.tcgs.size,3]},
  {bt:'coeur',id:'bt5',ic:'❤️',n:'Assidu',d:'Jouer sur 3 jours différents.',p:s=>[s.days.size,3]},
  {bt:'epees',id:'bt6',ic:'⚔️',n:'Bagarreur',d:'Gagner 3 parties à 3 joueurs ou plus.',p:s=>[s.multi,3]},
  {bt:'pixel',id:'bt7',ic:'👾',n:'Old school',d:'Jouer 12 parties.',p:s=>[s.played,12]},
  {bt:'bulle',id:'bt8',ic:'🫧',n:'Pétillant',d:'Jouer 15 parties.',p:s=>[s.played,15]},
  {bt:'feu',id:'bt9',ic:'🔥',n:'Chaud et froid',d:'Gagner une partie après être passé en zone critique (n\'importe quel jeu).',p:s=>[Object.values(s.dz||{}).reduce((a,z)=>a+(z.w||0),0),1]},
  {bt:'or',id:'bt10',ic:'🪙',n:'Touche d\'or',d:'Gagner 10 parties.',p:s=>[s.wins,10]},
  {bt:'gemmes',id:'bt11',ic:'💎',n:'Joaillier',d:'Gagner 15 parties.',p:s=>[s.wins,15]},
  {bt:'cosmique',id:'bt12',ic:'🌌',n:'Au-delà des étoiles',d:'Ouvrir la série New Game +.',p:s=>[ngOpen(s)?1:0,1]}
];
TROPHIES.push(...BT_T);
/* Cadres dessinés gagnés avec les trophées */
const CD_T=[
  {cdx:'cf_pixel',id:'cdx1',ic:'👾',n:'Cadre 8-bit',d:'Jouer 3 parties.',p:s=>[s.played,3]},
  {cdx:'cf_neon',id:'cdx2',ic:'💡',n:'Cadre néon',d:'Gagner 3 parties.',p:s=>[s.wins,3]},
  {cdx:'cf_givre',id:'cdx3',ic:'❄️',n:'Cadre givre',d:'Jouer sur 4 jours différents.',p:s=>[s.days.size,4]},
  {cdx:'cf_runes',id:'cdx4',ic:'🔮',n:'Cadre runes',d:'Jouer à 3 jeux différents.',p:s=>[s.tcgs.size,3]},
  {cdx:'cf_braises',id:'cdx5',ic:'🔥',n:'Cadre braises',d:'Gagner 3 parties d\'affilée.',p:s=>[s.best,3]},
  {cdx:'cf_or',id:'cdx6',ic:'🥇',n:'Liseré d\'or',d:'Gagner 20 parties.',p:s=>[s.wins,20]}
];
TROPHIES.push(...CD_T);
window.cdpCdTrophy=(id,name)=>{const t=CD_T.find(x=>x.cdx===id);if(!t)return null;const s=name&&stats()[key(name)];return {ok:!!(s&&done(t,s)),n:t.n,d:'Trophée : '+t.d.replace(/\.$/,'')}};
/* ---------- Animations au toucher des boutons + et − ---------- */
const ANIMS=[
  {id:'rebond',n:'Rebond'},{id:'secousse',n:'Secousse'},{id:'onde',n:'Onde'},{id:'eclats',n:'Éclats'},{id:'coeurs',n:'Cœurs'},
  {id:'flash',n:'Flash'},{id:'etoiles',n:'Étoiles'},{id:'pixels',n:'Pixels'},{id:'fumee',n:'Fumée & lumière'},{id:'confettis',n:'Confettis'}
];
window.CDP_ANIMS=ANIMS;
const AN_T=[
  {an:'rebond',id:'an1',ic:'🏀',n:'Premier geste',d:'Jouer une partie.',p:s=>[s.played,1]},
  {an:'onde',id:'an2',ic:'🌊',n:'Vagues',d:'Jouer 5 parties.',p:s=>[s.played,5]},
  {an:'secousse',id:'an3',ic:'🫨',n:'Secoué',d:'Perdre 3 parties (ça forge le caractère).',p:s=>[s.played-s.wins,3]},
  {an:'pixels',id:'an4',ic:'🕹️',n:'Rétro gamer',d:'Jouer à 2 jeux différents.',p:s=>[s.tcgs.size,2]},
  {an:'flash',id:'an5',ic:'📸',n:'Flash',d:'Gagner 2 parties en 1 contre 1.',p:s=>[s.duo,2]},
  {an:'eclats',id:'an6',ic:'💥',n:'Éclatant',d:'Gagner 3 parties.',p:s=>[s.wins,3]},
  {an:'coeurs',id:'an7',ic:'💗',n:'Cœur tendre',d:'Jouer 8 parties.',p:s=>[s.played,8]},
  {an:'fumee',id:'an8',ic:'💨',n:'Fumigène',d:'Passer 2 fois en zone critique (n\'importe quel jeu).',p:s=>[Object.values(s.dz||{}).reduce((a,z)=>a+(z.n||0),0),2]},
  {an:'etoiles',id:'an9',ic:'🌟',n:'Étoile montante',d:'Gagner 6 parties.',p:s=>[s.wins,6]},
  {an:'confettis',id:'an10',ic:'🎉',n:'C\'est la fête',d:'Gagner 20 parties.',p:s=>[s.wins,20]}
];
TROPHIES.push(...AN_T);
/* ---------- Style des chiffres du compteur ---------- */
const NUMS=[
  {id:'contour',n:'Contour'},{id:'neon',n:'Néon'},{id:'relief',n:'3D'},{id:'retro',n:'Rétro'},{id:'manuscrit',n:'Manuscrit'},
  {id:'glace',n:'Glace'},{id:'feu',n:'Feu'},{id:'gothique',n:'Gothique'},{id:'or',n:'Doré'},{id:'arc',n:'Arc-en-ciel'}
];
window.CDP_NUMS=NUMS;
const NB_T=[
  {nb:'contour',id:'nb1',ic:'✏️',n:'Premier trait',d:'Jouer 3 parties.',p:s=>[s.played,3]},
  {nb:'neon',id:'nb2',ic:'🔆',n:'Lumineux',d:'Gagner 4 parties.',p:s=>[s.wins,4]},
  {nb:'relief',id:'nb3',ic:'🧊',n:'En relief',d:'Jouer 10 parties.',p:s=>[s.played,10]},
  {nb:'retro',id:'nb4',ic:'📟',n:'Calculatrice',d:'Jouer à 4 jeux différents.',p:s=>[s.tcgs.size,4]},
  {nb:'manuscrit',id:'nb5',ic:'🖋️',n:'Belle plume',d:'Jouer sur 5 jours différents.',p:s=>[s.days.size,5]},
  {nb:'glace',id:'nb6',ic:'❄️',n:'Sang-froid',d:'Gagner 5 parties à 3 joueurs ou plus.',p:s=>[s.multi,5]},
  {nb:'feu',id:'nb7',ic:'🔥',n:'En feu',d:'Gagner 3 parties d\'affilée.',p:s=>[s.best,3]},
  {nb:'gothique',id:'nb8',ic:'🦇',n:'Ténébreux',d:'Jouer sur 8 jours différents.',p:s=>[s.days.size,8]},
  {nb:'or',id:'nb9',ic:'🥇',n:'Chiffres d\'or',d:'Gagner 25 parties.',p:s=>[s.wins,25]},
  {nb:'arc',id:'nb10',ic:'🌈',n:'Grand collectionneur',d:'Obtenir 30 trophées (hors trophées de personnalisation).',p:s=>[TROPHIES.filter(x=>!x.nb&&!x.nm&&!x.ew&&!x.el&&!x.sn&&!x.fd&&!x.bt&&!x.an&&done(x,s)).length,30]}
];
TROPHIES.push(...NB_T);
/* ---------- Style du nom du joueur ---------- */
const NAMES=[
  {id:'gras',n:'Majuscules'},{id:'etoile',n:'Étoilé'},{id:'manuscrit',n:'Signature'},{id:'glitch',n:'Glitch'},{id:'neon',n:'Néon'},
  {id:'badge',n:'Étiquette'},{id:'flamme',n:'Enflammé'},{id:'couronne',n:'Couronné'},{id:'dore',n:'Doré'},{id:'legende',n:'Légendaire'}
];
const NM_T=[
  {nm:'gras',id:'nm1',ic:'🔠',n:'Présentations',d:'Jouer 2 parties.',p:s=>[s.played,2]},
  {nm:'etoile',id:'nm2',ic:'✨',n:'Célébrité locale',d:'Gagner 3 parties.',p:s=>[s.wins,3]},
  {nm:'manuscrit',id:'nm3',ic:'✍️',n:'Autographe',d:'Jouer sur 4 jours différents.',p:s=>[s.days.size,4]},
  {nm:'glitch',id:'nm4',ic:'📺',n:'Bug dans la matrice',d:'Jouer à 5 jeux différents.',p:s=>[s.tcgs.size,5]},
  {nm:'neon',id:'nm5',ic:'🌃',n:'Star du club',d:'Jouer 20 parties.',p:s=>[s.played,20]},
  {nm:'badge',id:'nm6',ic:'🏷️',n:'Nom connu',d:'Gagner 6 parties.',p:s=>[s.wins,6]},
  {nm:'flamme',id:'nm7',ic:'🔥',n:'Brûlant',d:'Gagner 4 parties d\'affilée.',p:s=>[s.best,4]},
  {nm:'couronne',id:'nm8',ic:'👑',n:'Majesté',d:'Gagner 12 parties.',p:s=>[s.wins,12]},
  {nm:'dore',id:'nm9',ic:'🏅',n:'Nom en or',d:'Gagner 30 parties.',p:s=>[s.wins,30]},
  {nm:'legende',id:'nm10',ic:'🌠',n:'Légendaire',d:'Gagner 60 parties.',p:s=>[s.wins,60]}
];
TROPHIES.push(...NM_T);
/* ---------- Animations de fin de partie (gagnant / perdant) ---------- */
const ENDW=[{id:'warp',n:'Distorsion stellaire'},{id:'feux',n:'Feu d\'artifice'},{id:'pieces',n:'Pluie de pièces'},{id:'rayons',n:'Rayons de gloire'},{id:'couronne',n:'Couronnement'},{id:'trophee',n:'Trophée géant'},{id:'aurore',n:'Aurore'}];
const ENDL=[{id:'nuage',n:'Nuage de pluie'},{id:'drapeau',n:'Drapeau blanc'},{id:'fantome',n:'Fantôme'},{id:'fissure',n:'Écran fissuré'},{id:'tombe',n:'Pierre tombale'},{id:'fondu',n:'Fondu au gris'}];
const EW_T=[
  {ew:'feux',id:'ew1',ic:'🎆',n:'Bouquet final',d:'Gagner 2 parties.',p:s=>[s.wins,2]},
  {ew:'rayons',id:'ew2',ic:'🌞',n:'Heure de gloire',d:'Gagner 2 parties d\'affilée.',p:s=>[s.best,2]},
  {ew:'pieces',id:'ew3',ic:'🪙',n:'Jackpot',d:'Gagner 8 parties.',p:s=>[s.wins,8]},
  {ew:'couronne',id:'ew4',ic:'👑',n:'Sacre',d:'Gagner 3 parties à 3 joueurs ou plus.',p:s=>[s.multi,3]},
  {ew:'aurore',id:'ew5',ic:'🌌',n:'Ciel en fête',d:'Gagner dans 4 jeux différents.',p:s=>[s.games.size,4]},
  {ew:'trophee',id:'ew6',ic:'🏆',n:'Trophée géant',d:'Gagner 20 parties.',p:s=>[s.wins,20]},
  {el:'nuage',id:'el1',ic:'🌧️',n:'Mauvais perdant',d:'Perdre 2 parties.',p:s=>[s.played-s.wins,2]},
  {el:'drapeau',id:'el2',ic:'🏳️',n:'Fair-play',d:'Perdre 5 parties.',p:s=>[s.played-s.wins,5]},
  {el:'fissure',id:'el3',ic:'💔',n:'Brisé',d:'Perdre 3 parties d\'affilée.',p:s=>[s.lbest||0,3]},
  {el:'fantome',id:'el4',ic:'👻',n:'Revenant des défaites',d:'Perdre 10 parties.',p:s=>[s.played-s.wins,10]},
  {el:'fondu',id:'el5',ic:'🌫️',n:'Évanoui',d:'Jouer 30 parties.',p:s=>[s.played,30]},
  {el:'tombe',id:'el6',ic:'🪦',n:'R.I.P.',d:'Perdre 20 parties.',p:s=>[s.played-s.wins,20]}
];
TROPHIES.push(...EW_T);
/* ---------- Sons (synthétisés, aucun fichier) ---------- */
let AC=null;
const ac=()=>{try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}};
function tone(f,dur,type='sine',vol=.25,at=0,to=null){const c=ac();if(!c)return;const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur+.05)}
function noise(dur,vol=.3,freq=1200,at=0){const c=ac();if(!c)return;const t=c.currentTime+at,n=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const src=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();
  src.buffer=b;fl.type='lowpass';fl.frequency.value=freq;g.gain.value=vol;src.connect(fl).connect(g).connect(c.destination);src.start(t)}
const SND={
  sd:[{id:'tic',n:'Tic',f:()=>tone(1400,.05,'square',.12)},
      {id:'coup',n:'Coup sourd',f:()=>{tone(320,.16,'triangle',.4,0,110);tone(160,.18,'square',.12,0,70);noise(.1,.35,1400)}},
      {id:'goutte',n:'Goutte',f:()=>tone(1200,.15,'sine',.3,0,300)},
      {id:'laser',n:'Laser',f:()=>tone(1600,.22,'sawtooth',.12,0,120)},
      {id:'boing',n:'Boing',f:()=>{tone(420,.25,'triangle',.3,0,140)}}],
  su:[{id:'ding',n:'Ding',f:()=>tone(1318,.35,'sine',.25)},
      {id:'piece',n:'Pièce',f:()=>{tone(988,.08,'square',.12);tone(1319,.3,'square',.12,.08)}},
      {id:'bulle',n:'Bulle',f:()=>tone(300,.12,'sine',.35,0,1200)},
      {id:'magie',n:'Magie',f:()=>[1047,1319,1568,2093].forEach((x,i)=>tone(x,.25,'triangle',.15,i*.05))},
      {id:'cloche',n:'Clochette',f:()=>{tone(1760,.6,'sine',.18);tone(2637,.4,'sine',.08)}}],
  sw:[{id:'fanfare',n:'Fanfare',f:()=>[523,659,784,1047].forEach((x,i)=>tone(x,i===3?.7:.18,'sawtooth',.12,i*.15))},
      {id:'8bit',n:'Victoire 8-bit',f:()=>[[784,.1],[784,.1],[784,.1],[1047,.5]].forEach(([x,d],i)=>tone(x,d,'square',.12,i*.12))},
      {id:'carillon',n:'Carillon',f:()=>[1568,1319,1047,1568,2093].forEach((x,i)=>tone(x,.6,'sine',.18,i*.18))},
      {id:'orgue',n:'Accord d\'orgue',f:()=>[262,330,392,523].forEach(x=>{tone(x,1.4,'triangle',.1);tone(x*2,1.4,'sine',.04)})},
      {id:'jingle',n:'Jingle',f:()=>[659,784,988,784,1319].forEach((x,i)=>tone(x,.2,'triangle',.2,i*.11))}],
  sl:[{id:'trombone',n:'Trombone triste',f:()=>[[392,370],[370,349],[349,330],[330,220]].forEach(([a,b],i)=>tone(a,i===3?.9:.38,'sawtooth',.13,i*.42,b))},
      {id:'gameover',n:'Game over 8-bit',f:()=>[523,392,330,262,196].forEach((x,i)=>tone(x,.22,'square',.12,i*.2))},
      {id:'chute',n:'Chute',f:()=>tone(900,1.1,'triangle',.25,0,60)},
      {id:'glas',n:'Cloche grave',f:()=>[0,.9].forEach(at=>{tone(392,1.8,'triangle',.3,at);tone(784,1.4,'sine',.16,at);tone(941,1.1,'sine',.12,at);tone(1176,.8,'sine',.08,at);tone(196,1.6,'triangle',.22,at)})},
      {id:'buzz',n:'Buzzer',f:()=>{tone(120,.6,'sawtooth',.18);tone(124,.6,'square',.1)}}]
};
const SN_T=[
  {sn:'sd',v:'tic',id:'sd1',ic:'🔈',n:'Premier bruit',d:'Jouer une partie.',p:s=>[s.played,1]},
  {sn:'sd',v:'coup',id:'sd2',ic:'🥊',n:'Encaisseur',d:'Jouer 4 parties.',p:s=>[s.played,4]},
  {sn:'sd',v:'goutte',id:'sd3',ic:'💧',n:'Goutte à goutte',d:'Perdre 4 parties.',p:s=>[s.played-s.wins,4]},
  {sn:'sd',v:'laser',id:'sd4',ic:'🔫',n:'Pew pew',d:'Jouer à 3 jeux différents.',p:s=>[s.tcgs.size,3]},
  {sn:'sd',v:'boing',id:'sd5',ic:'🪀',n:'Boing boing',d:'Jouer sur 6 jours différents.',p:s=>[s.days.size,6]},
  {sn:'su',v:'ding',id:'su1',ic:'🔔',n:'Ding !',d:'Gagner une partie.',p:s=>[s.wins,1]},
  {sn:'su',v:'bulle',id:'su2',ic:'🫧',n:'Pop',d:'Jouer 6 parties.',p:s=>[s.played,6]},
  {sn:'su',v:'piece',id:'su3',ic:'🪙',n:'Collectionneur de pièces',d:'Gagner 5 parties.',p:s=>[s.wins,5]},
  {sn:'su',v:'magie',id:'su4',ic:'🪄',n:'Tour de magie',d:'Gagner 2 parties d\'affilée.',p:s=>[s.best,2]},
  {sn:'su',v:'cloche',id:'su5',ic:'🛎️',n:'Clochette',d:'Gagner 2 parties à 3 joueurs ou plus.',p:s=>[s.multi,2]},
  {sn:'sw',v:'fanfare',id:'sw1',ic:'🎺',n:'Fanfare',d:'Gagner 3 parties.',p:s=>[s.wins,3]},
  {sn:'sw',v:'jingle',id:'sw2',ic:'🎶',n:'Petit air de victoire',d:'Gagner 3 parties d\'affilée.',p:s=>[s.best,3]},
  {sn:'sw',v:'8bit',id:'sw3',ic:'🎮',n:'Niveau terminé',d:'Gagner 7 parties.',p:s=>[s.wins,7]},
  {sn:'sw',v:'carillon',id:'sw4',ic:'🎐',n:'Carillon',d:'Gagner dans 3 jeux différents.',p:s=>[s.games.size,3]},
  {sn:'sw',v:'orgue',id:'sw5',ic:'⛪',n:'Grand orgue',d:'Gagner 15 parties.',p:s=>[s.wins,15]},
  {sn:'sl',v:'trombone',id:'sl1',ic:'🎷',n:'Wah wah wah',d:'Perdre une partie.',p:s=>[s.played-s.wins,1]},
  {sn:'sl',v:'chute',id:'sl2',ic:'📉',n:'Dégringolade',d:'Perdre 2 parties d\'affilée.',p:s=>[s.lbest||0,2]},
  {sn:'sl',v:'gameover',id:'sl3',ic:'👾',n:'Game over',d:'Perdre 3 parties.',p:s=>[s.played-s.wins,3]},
  {sn:'sl',v:'glas',id:'sl4',ic:'🔕',n:'Glas',d:'Perdre 8 parties.',p:s=>[s.played-s.wins,8]},
  {sn:'sl',v:'buzz',id:'sl5',ic:'📢',n:'Buzzer',d:'Jouer 25 parties.',p:s=>[s.played,25]}
];
TROPHIES.push(...SN_T);
window.CDP_SND=SND;
const NG_NEED=8;
const ORDER=[...TROPHIES.filter(t=>!t.ng&&!t.fd&&!t.gm&&!t.dz&&!t.bt&&!t.cdx&&!t.an&&!t.nb&&!t.nm&&!t.ew&&!t.el&&!t.sn),...TROPHIES.filter(t=>t.fd&&!t.ngf),...TROPHIES.filter(t=>t.ng),...TROPHIES.filter(t=>t.ngf)];
const FLOCK={};TROPHIES.forEach(t=>{if(t.fond)FLOCK[t.fond]=t});
const ngOpen=s=>TROPHIES.filter(t=>!t.ng&&!t.fd&&!t.gm&&!t.dz&&!t.bt&&!t.cdx&&!t.an&&!t.nb&&!t.nm&&!t.ew&&!t.el&&!t.sn&&baseDone(t,s)).length>=NG_NEED;
function baseDone(t,s){const [v,g]=prog(t,s);return v>=g}
const done=(t,s)=>baseDone(t,s)&&(!(t.ng||t.ngf)||ngOpen(s));
function unlockedFor(name){const s=stats()[key(name)];return s?TROPHIES.filter(t=>done(t,s)).map(t=>t.id):[]}
const LOCK={};TROPHIES.forEach(t=>{if(t.av)LOCK[t.av]=t});
const avUnlocked=(id,name)=>{const x=window.cdpLock&&window.cdpLock('av',id,name);return x?x.ok:avU0(id,name)};
const avU0=(id,name)=>!LOCK[id]||(name&&unlockedFor(name).includes(LOCK[id].id));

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
.trp-snh{background:linear-gradient(135deg,#0a3a3a,#3a0a5a)!important}.trp-snh b{color:#9ff5ff!important}
.trp-ewh{background:linear-gradient(135deg,#4a3a0a,#1a2a5a)!important}.trp-ewh b{color:#ffe08a!important}
.ewstage{justify-content:center;height:150px}
.ew-layer{position:absolute;inset:0;pointer-events:none;z-index:8;overflow:hidden;font-style:normal}
.ew-layer i{position:absolute;font-style:normal;line-height:1}
.ew-spark{width:7px;height:7px;border-radius:50%;margin:-3px;opacity:0;animation:ewSpark 1.1s ease-out forwards}
@keyframes ewSpark{0%{transform:translate(0,0) scale(.3);opacity:1}80%{opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(1);opacity:0}}
.ew-fall{top:-12%;animation:ewFall 2.2s ease-in forwards}
@keyframes ewFall{0%{transform:translateY(0) rotate(0);opacity:1}100%{transform:translateY(140cqh) rotate(540deg);opacity:1}}
.ew-warpbg{inset:0!important;background:radial-gradient(circle at 50% 50%,#1a2a6a 0,#05051a 70%);animation:ewWbg 4.6s ease-in-out forwards}
@keyframes ewWbg{0%{opacity:0}15%{opacity:.85}80%{opacity:.85}100%{opacity:0}}
.ew-streak{left:50%;top:50%;height:2px;border-radius:2px;transform-origin:0 50%;opacity:0;box-shadow:0 0 6px currentColor;animation:ewStreak 1.1s ease-in infinite}
@keyframes ewStreak{0%{transform:rotate(var(--a)) translateX(4px) scaleX(.1);opacity:0}20%{opacity:1}100%{transform:rotate(var(--a)) translateX(70cqmax) scaleX(1.6);opacity:0}}
.ew-warpstar{left:50%;top:50%;font-size:min(30cqmin,70px);color:#e0f0ff;text-shadow:0 0 20px #9fe8ff,0 0 40px #6a8aff;animation:ewPop 1.2s cubic-bezier(.3,1.6,.5,1) forwards;transform:translate(-50%,-50%)}
.ew-rays{inset:-50%!important;background:repeating-conic-gradient(from 0deg at 50% 50%,#ffe08a55 0 10deg,transparent 10deg 30deg);animation:ewSpin 4.5s linear forwards}
@keyframes ewSpin{0%{transform:rotate(0);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:rotate(120deg);opacity:0}}
.ew-big{left:50%;top:50%;font-size:min(30cqmin,70px);transform:translate(-50%,-50%);animation:ewPop 1.2s ease-out}
.ew-crown{left:50%;top:6%;font-size:min(26cqmin,64px);animation:ewDrop 1s cubic-bezier(.3,1.6,.5,1) forwards;transform:translateX(-50%)}
@keyframes ewDrop{0%{transform:translate(-50%,-150%)}100%{transform:translate(-50%,0)}}
.ew-trophy{left:50%;top:50%;font-size:min(40cqmin,110px);animation:ewPop 1.3s cubic-bezier(.3,1.6,.5,1) forwards;transform:translate(-50%,-50%)}
@keyframes ewPop{0%{transform:translate(-50%,-50%) scale(0) rotate(-30deg)}100%{transform:translate(-50%,-50%) scale(1) rotate(0)}}
.ew-aurora{inset:0!important;background:linear-gradient(115deg,transparent 15%,#38f5a870 35%,#7a5cff70 55%,#ff4fd860 70%,transparent 85%);background-size:250% 100%;animation:ewAur 4.5s ease-in-out forwards;mix-blend-mode:screen}
@keyframes ewAur{0%{background-position:100% 0;opacity:0}20%{opacity:1}80%{opacity:1}100%{background-position:-100% 0;opacity:0}}
.ew-cloud{left:50%;top:4%;font-size:min(24cqmin,60px);transform:translateX(-50%);animation:ewFadeIn .6s ease-out}
.ew-drop{top:18%;width:2px;height:16px;border-radius:2px;background:#7cc4ff;opacity:0;animation:ewDrop2 .9s linear infinite}
@keyframes ewDrop2{0%{transform:translateY(0);opacity:0}10%{opacity:.9}100%{transform:translateY(80cqh);opacity:0}}
.ew-flag{left:50%;bottom:6%;font-size:min(26cqmin,64px);transform:translateX(-50%);animation:ewWave 1s ease-in-out infinite alternate,ewRise .8s ease-out}
@keyframes ewWave{0%{transform:translateX(-50%) rotate(-8deg)}100%{transform:translateX(-50%) rotate(8deg)}}
@keyframes ewRise{0%{bottom:-30%}100%{bottom:6%}}
.ew-ghost{left:50%;bottom:10%;font-size:min(28cqmin,70px);animation:ewGhost 4.5s ease-in-out forwards}
@keyframes ewGhost{0%{transform:translate(-50%,0);opacity:0}15%{opacity:.95}100%{transform:translate(-30%,-160%);opacity:0}}
.ew-crack{inset:0!important;opacity:0;animation:ewFadeIn .15s ease-out forwards;background:
  linear-gradient(62deg,transparent 49.3%,#fff 49.6%,#fff 50.1%,transparent 50.4%) 0 0/60% 55% no-repeat,
  linear-gradient(-35deg,transparent 49.3%,#fff 49.6%,#fff 50.1%,transparent 50.4%) 100% 0/55% 60% no-repeat,
  linear-gradient(15deg,transparent 49.3%,#ffffffcc 49.6%,#ffffffcc 50.1%,transparent 50.4%) 0 100%/70% 50% no-repeat}
.ew-crack.b{transform:scale(-1,1);animation-delay:.25s}
.ew-tomb{left:50%;bottom:4%;font-size:min(30cqmin,76px);transform:translateX(-50%);animation:ewRise2 1s ease-out}
@keyframes ewRise2{0%{transform:translate(-50%,120%)}100%{transform:translate(-50%,0)}}
@keyframes ewFadeIn{0%{opacity:0}100%{opacity:1}}
.inner.ew-fondu,.anstage.ew-fondu{filter:grayscale(1) brightness(.7);transition:filter 1.2s}
.trp-nmh{background:linear-gradient(135deg,#1a3a2a,#5a1a4a)!important}.trp-nmh b{color:#ffc2ea!important}
.nmgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:10px}
.nmpick{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px 8px;border-radius:12px;background:linear-gradient(160deg,#c0392b,#5a1414);border:2px solid transparent;font-size:11.5px;font-weight:800;position:relative;color:rgba(255,255,255,.75)}
.nmpick.on{border-color:var(--gold)}.nmpick.lock{opacity:.45}.nmpick.lock::after{content:'🔒';position:absolute;top:3px;right:5px;font-size:12px}
.nmprev .nm{display:inline-block;font-size:17px;font-weight:700;color:#fff;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.trp .nmprev{flex:none;width:64px;height:40px;border-radius:10px;background:linear-gradient(160deg,#c0392b,#5a1414);display:grid;place-items:center;overflow:hidden}.trp .nmprev .nm{font-size:13px}
.inner.nms-gras .pname .nm,.nmprev.nms-gras .nm{text-transform:uppercase;letter-spacing:.12em;font-weight:900}
.inner.nms-etoile .pname .nm::before,.nmprev.nms-etoile .nm::before{content:'✨ '}.inner.nms-etoile .pname .nm::after,.nmprev.nms-etoile .nm::after{content:' ✨'}
.inner.nms-etoile .pname .nm,.nmprev.nms-etoile .nm{color:#fff6c4!important;text-shadow:0 0 8px rgba(255,230,120,.7)}
.inner.nms-manuscrit .pname .nm,.nmprev.nms-manuscrit .nm{font-family:'Dancing Script','Brush Script MT',cursive!important;font-style:italic;font-size:1.2em;font-weight:700}
.inner.nms-glitch .pname .nm,.nmprev.nms-glitch .nm{text-shadow:2px 0 #ff2fd0,-2px 0 #2ff5ff;animation:nmGlitch 2.2s steps(1) infinite}
@keyframes nmGlitch{0%,100%{text-shadow:2px 0 #ff2fd0,-2px 0 #2ff5ff;translate:0 0}46%{text-shadow:-3px 1px #ff2fd0,3px -1px #2ff5ff;translate:1px 0}48%{translate:-2px 0}50%{text-shadow:2px 0 #ff2fd0,-2px 0 #2ff5ff;translate:0 0}}
.inner.nms-neon .pname .nm,.nmprev.nms-neon .nm{color:#ffe6fb!important;text-shadow:0 0 6px #ff2fd0,0 0 16px #ff2fd0,0 0 30px #a02fff}
.inner.nms-badge .pname .nm,.nmprev.nms-badge .nm{background:linear-gradient(180deg,#ffe08a,#e0ad2a);color:#2a1c00!important;padding:.1em .6em;border-radius:999px;text-shadow:none;box-shadow:0 2px 6px rgba(0,0,0,.4)}
.inner.nms-flamme .pname .nm::before,.nmprev.nms-flamme .nm::before{content:'🔥 ';-webkit-text-fill-color:initial}
.inner.nms-flamme .pname .nm,.nmprev.nms-flamme .nm{background:linear-gradient(0deg,#ff3d1a,#ffb02e 60%,#fff3a0);-webkit-background-clip:text;background-clip:text;color:transparent!important;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 6px rgba(255,122,26,.7))}
.inner.nms-couronne .pname .nm::before,.nmprev.nms-couronne .nm::before{content:'👑 '}
.inner.nms-couronne .pname .nm,.nmprev.nms-couronne .nm{color:#fff1b8!important;font-weight:900}
.inner.nms-dore .pname .nm,.nmprev.nms-dore .nm{background:linear-gradient(180deg,#fff6cc,#f5c542 45%,#b07a12 60%,#ffe08a);-webkit-background-clip:text;background-clip:text;color:transparent!important;-webkit-text-fill-color:transparent;font-weight:900;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}
.inner.nms-legende .pname .nm::before,.nmprev.nms-legende .nm::before{content:'⭐ ';-webkit-text-fill-color:initial}
.inner.nms-legende .pname .nm,.nmprev.nms-legende .nm{background:linear-gradient(90deg,#ff4f4f,#ffb02e,#f5e642,#3fd06b,#3fa0ff,#9a5cff,#ff4f4f);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent!important;-webkit-text-fill-color:transparent;font-weight:900;animation:nbArc 3s linear infinite}
.trp-nbh{background:linear-gradient(135deg,#2a2a10,#5a4a1a)!important}.trp-nbh b{color:#ffe69a!important}
.avtabs{display:grid!important;grid-template-columns:repeat(3,1fr);gap:6px}
.nbgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}
.nbpick{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 4px 8px;border-radius:12px;background:linear-gradient(160deg,#c0392b,#5a1414);border:2px solid transparent;font-size:11.5px;font-weight:800;position:relative}
.nbpick.on{border-color:var(--gold)}.nbpick.lock{opacity:.45}.nbpick.lock::after{content:'🔒';position:absolute;top:3px;right:5px;font-size:12px}
.nbprev b{display:block;font-size:34px;font-weight:900;line-height:1.1;color:#fff}
.trp .nbprev{flex:none;width:56px;height:40px;border-radius:10px;background:linear-gradient(160deg,#c0392b,#5a1414);display:grid;place-items:center}.trp .nbprev b{font-size:24px}
.inner.nbs-contour .life,.nbprev.nbs-contour b{color:transparent!important;-webkit-text-stroke:max(2px,.6cqmin) #fff}
.nbprev.nbs-contour b{-webkit-text-stroke:1.6px #fff}
.inner.nbs-neon .life,.nbprev.nbs-neon b{color:#e9fbff!important;text-shadow:0 0 6px #2ff5ff,0 0 18px #2ff5ff,0 0 36px #2fa0ff!important}
.inner.nbs-relief .life,.nbprev.nbs-relief b{color:#fff!important;text-shadow:1px 1px 0 #c9c9c9,2px 2px 0 #aaa,3px 3px 0 #888,4px 4px 0 #666,6px 6px 10px rgba(0,0,0,.6)!important}
.inner.nbs-retro .life,.nbprev.nbs-retro b{font-family:'Courier New',monospace!important;color:#7cff8a!important;letter-spacing:-.04em;text-shadow:0 0 10px #2aff5a90!important}
.inner.nbs-manuscrit .life,.nbprev.nbs-manuscrit b{font-family:'Dancing Script','Brush Script MT',cursive!important;font-weight:700!important;font-style:italic}
.inner.nbs-glace .life,.nbprev.nbs-glace b{background:linear-gradient(180deg,#ffffff,#bfe8ff 45%,#4fb3ff);-webkit-background-clip:text;background-clip:text;color:transparent!important;filter:drop-shadow(0 2px 6px rgba(79,179,255,.6))}
.inner.nbs-feu .life,.nbprev.nbs-feu b{background:linear-gradient(0deg,#ff3d1a,#ff9a1a 45%,#fff3a0);-webkit-background-clip:text;background-clip:text;color:transparent!important;filter:drop-shadow(0 0 10px rgba(255,122,26,.7))}
.inner.nbs-gothique .life,.nbprev.nbs-gothique b{font-family:'Noto Serif',Georgia,serif!important;font-style:italic;color:#e8e0ff!important;text-shadow:0 0 12px #6b2fa3,0 3px 0 #2a1040!important}
.inner.nbs-or .life,.nbprev.nbs-or b{background:linear-gradient(180deg,#fff6cc,#f5c542 40%,#b07a12 60%,#ffe08a);-webkit-background-clip:text;background-clip:text;color:transparent!important;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5))}
.inner.nbs-arc .life,.nbprev.nbs-arc b{background:linear-gradient(90deg,#ff4f4f,#ffb02e,#f5e642,#3fd06b,#3fa0ff,#9a5cff,#ff4f4f);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent!important;animation:nbArc 3s linear infinite}
@keyframes nbArc{to{background-position:200% 0}}
.trp-anh{background:linear-gradient(135deg,#3a1a4a,#1a4a4a)!important}.trp-anh b{color:#a8ffe8!important}
.avtabs button{font-size:12.5px;padding:9px 2px}
.angrid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}
.anpick{padding:10px 4px;border-radius:12px;background:#2a2e3a;border:2px solid transparent;font-size:12px;font-weight:800;position:relative}
.anpick.on{border-color:var(--gold)}.anpick.lock{opacity:.5}.anpick.lock::after{content:'🔒';position:absolute;top:2px;right:4px;font-size:11px}
.anstage{position:relative;display:flex;align-items:center;justify-content:space-between;padding:18px 16px;border-radius:14px;background:linear-gradient(160deg,#c0392b,#5a1414);margin-bottom:10px;overflow:hidden}
.anstage .anbtn{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;font-size:30px;font-weight:900;color:#fff;background:rgba(0,0,0,.38);box-shadow:0 0 0 2px rgba(255,255,255,.55);cursor:pointer}
.anstage .annum{font-size:46px;font-weight:900;color:#fff;display:inline-block}
.an-box{position:absolute;width:0;height:0;pointer-events:none;z-index:7;font-style:normal}
.an-p{position:absolute;left:-5px;top:-5px;width:10px;height:10px;border-radius:50%;animation:anP .75s cubic-bezier(.2,.8,.3,1) forwards}
.an-p.sq{border-radius:1px;width:9px;height:9px}.an-p.conf{border-radius:2px;width:7px;height:12px}
.an-p.em{background:none!important;width:auto;height:auto;left:-10px;top:-12px;font-size:20px;line-height:1}
@keyframes anP{0%{transform:translate(0,0) scale(.4) rotate(0);opacity:1}70%{opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(1) rotate(var(--rot));opacity:0}}
.an-ring{position:absolute;left:-30px;top:-30px;width:60px;height:60px;border-radius:50%;border:4px solid #b9ffc4;animation:anRing .6s ease-out forwards}
.an-ring.down{border-color:#ffb3b3}
@keyframes anRing{0%{transform:scale(.5);opacity:1}100%{transform:scale(2.6);opacity:0}}
.an-puff{position:absolute;left:-14px;top:-14px;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle,#cfd3dccc,transparent 70%);animation:anPuff .9s ease-out forwards}
.an-puff.up{background:radial-gradient(circle,#fff6b0ee,#ffd34d55 50%,transparent 70%)}
@keyframes anPuff{0%{transform:translate(0,0) scale(.5);opacity:.9}100%{transform:translate(var(--dx),var(--dy)) scale(2.2);opacity:0}}
.an-flash{position:absolute;inset:0;pointer-events:none;z-index:7;animation:anFlash .45s ease-out forwards;background:rgba(255,60,60,.45)}
.an-flash.up{background:rgba(80,255,140,.4)}
@keyframes anFlash{0%{opacity:1}100%{opacity:0}}
.an-bounce{animation:anBounce .4s cubic-bezier(.2,1.6,.4,1)}
@keyframes anBounce{0%{transform:scale(1)}40%{transform:scale(1.18)}100%{transform:scale(1)}}
.an-jump{animation:anJump .4s ease-out}
@keyframes anJump{0%,100%{transform:translateY(0)}40%{transform:translateY(-14%)}}
.an-shake{animation:anShake .35s linear}
@keyframes anShake{0%,100%{translate:0 0}20%{translate:-6px 0}40%{translate:6px 0}60%{translate:-4px 0}80%{translate:4px 0}}
.trp-bth{background:linear-gradient(135deg,#1a2a4a,#4a2a7a)!important}.trp-bth b{color:#c9b8ff!important}
.pmprev{display:flex;gap:6px;justify-content:center;align-items:center;padding:4px 0}
.pmprev>span{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:17px;font-weight:900;line-height:1;color:#fff;background:rgba(0,0,0,.38);box-shadow:0 0 0 2px rgba(255,255,255,.55);background-color:rgba(0,0,0,.38)}
.trp .pmprev{flex:none;width:64px;padding:0}
.btgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}
.btpick{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px 8px;border-radius:12px;background:linear-gradient(160deg,#c0392b,#5a1414);border:2px solid transparent;font-size:11.5px;font-weight:800;position:relative}
.btpick.on{border-color:var(--gold)}.btpick.lock{opacity:.45}.btpick.lock::after{content:'🔒';position:absolute;top:3px;right:5px;font-size:12px}
.inner.pmb-carre .zone span,.pmprev.pmb-carre>span{border-radius:24%!important}
.inner.pmb-neon .zone span,.pmprev.pmb-neon>span{background:rgba(0,0,0,.25)!important;color:#d9ffff!important;box-shadow:0 0 0 2px #2ff5ff,0 0 14px #2ff5ff,inset 0 0 10px #2ff5ff80!important;text-shadow:0 0 8px #2ff5ff!important}
.inner.pmb-neon .zone.minus span,.pmprev.pmb-neon>.mi{color:#ffd9f6!important;box-shadow:0 0 0 2px #ff2fd0,0 0 14px #ff2fd0,inset 0 0 10px #ff2fd080!important;text-shadow:0 0 8px #ff2fd0!important}
.inner.pmb-or .zone span,.pmprev.pmb-or>span{background:linear-gradient(145deg,#fff1b8,#e0ad2a 55%,#9c7412)!important;color:#3a2a00!important;text-shadow:none!important;box-shadow:0 0 0 2px #fff3c4,0 4px 12px rgba(0,0,0,.5)!important}
.inner.pmb-coeur .zone span,.pmprev.pmb-coeur>span{background:rgba(255,255,255,.16)!important;box-shadow:0 0 0 2px rgba(255,180,200,.7)!important}
.inner.pmb-coeur .zone span,.inner.pmb-epees .zone span,.inner.pmb-feu .zone span{font-size:max(24px,9cqmin)}
.inner.pmb-fleches .zone span,.pmprev.pmb-fleches>span{border-radius:16px!important;background:rgba(0,0,0,.5)!important;box-shadow:0 0 0 2px rgba(255,255,255,.7)!important}
.inner.pmb-epees .zone span,.pmprev.pmb-epees>span{border-radius:30%!important;background:linear-gradient(160deg,#5a5f70,#22252e)!important;box-shadow:0 0 0 2px #c9d0d8,0 3px 10px rgba(0,0,0,.5)!important}
.inner.pmb-gemmes .zone span,.pmprev.pmb-gemmes>span{border-radius:0!important;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);background:linear-gradient(135deg,#9ff5ff,#4f9dff 45%,#7a3aff)!important;box-shadow:none!important}
.inner.pmb-gemmes .zone.minus span,.pmprev.pmb-gemmes>.mi{background:linear-gradient(135deg,#ffb3c9,#ff4f7a 45%,#a3123a)!important}
.inner.pmb-pixel .zone span,.pmprev.pmb-pixel>span{border-radius:0!important;font-family:monospace!important;background:#1b1b24!important;color:#7cff8a!important;box-shadow:0 0 0 3px #fff,5px 5px 0 3px #000!important;text-shadow:none!important}
.inner.pmb-fantome .zone span,.pmprev.pmb-fantome>span{background:none!important;box-shadow:none!important;opacity:.8;text-shadow:0 2px 10px rgba(0,0,0,.8)!important}
.inner.pmb-feu .zone.minus span,.pmprev.pmb-feu>.mi{background:radial-gradient(circle at 35% 30%,#d9f6ff,#3a8fc0 60%,#123a5a)!important;box-shadow:0 0 0 2px #bfe8ff,0 0 14px #4fb3ff!important}
.inner.pmb-feu .zone.plus span,.pmprev.pmb-feu>.pl{background:radial-gradient(circle at 35% 30%,#fff3a0,#ff7a1a 55%,#8a1a05)!important;box-shadow:0 0 0 2px #ffd34d,0 0 14px #ff7a1a!important}
.inner.pmb-bulle .zone span,.pmprev.pmb-bulle>span{background:radial-gradient(circle at 30% 28%,#ffffffd0 0 12%,#7cc4ff66 35%,#2f7fd640 70%)!important;box-shadow:0 0 0 1.5px #ffffffaa,inset -4px -6px 10px rgba(0,40,80,.35)!important}
.inner.pmb-cosmique .zone span,.pmprev.pmb-cosmique>span{background:conic-gradient(#ff4fd8,#4f9dff,#38f5a8,#ffd34d,#ff4fd8)!important;box-shadow:0 0 0 2px #fff,0 0 16px #b27cff!important;animation:pmHue 4s linear infinite}
@keyframes pmHue{to{filter:hue-rotate(360deg)}}
.trp-list>*{flex:none}
.trp-dzh{background:linear-gradient(135deg,#5a0a0a,#2a0a2a)!important}.trp-dzh b{color:#ff9a9a!important}
.fxgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px}
.fxpick{display:flex;flex-direction:column;align-items:center;gap:5px;padding:6px 4px;border-radius:12px;background:var(--panel);border:2px solid transparent;font-size:11.5px;font-weight:800;position:relative}
.fxpick.on{border-color:var(--gold)}.fxpick.lock{opacity:.45}.fxpick.lock::after{content:'🔒';position:absolute;top:3px;right:5px;font-size:12px}
.fxprev{display:block;width:100%;aspect-ratio:3/4;border-radius:8px;background:linear-gradient(160deg,#c0392b,#5a1414);position:relative;overflow:hidden}
.inner.dzfx-pulse,.fxprev.dzfx-pulse{animation:dzPulse 1.1s ease-in-out infinite}
@keyframes dzPulse{0%,100%{box-shadow:inset 0 0 0 0 rgba(255,40,40,0)}15%{box-shadow:inset 0 0 0 6px rgba(255,40,40,.95),inset 0 0 40px rgba(255,0,0,.55)}30%{box-shadow:inset 0 0 0 2px rgba(255,40,40,.4)}45%{box-shadow:inset 0 0 0 6px rgba(255,40,40,.9),inset 0 0 30px rgba(255,0,0,.45)}}
.inner.dzfx-eclairs::after,.fxprev.dzfx-eclairs::after{content:'';position:absolute;inset:0;pointer-events:none;z-index:1;
  background:linear-gradient(110deg,transparent 44%,#d8f2ff 46%,#7cc4ff 47%,transparent 49%),linear-gradient(65deg,transparent 62%,#d8f2ffcc 63%,transparent 64.5%),linear-gradient(135deg,transparent 22%,#d8f2ff99 23%,transparent 24%);
  opacity:0;animation:dzFlash 2.6s steps(1) infinite}
@keyframes dzFlash{0%,100%{opacity:0}6%{opacity:1}9%{opacity:0}12%{opacity:.8}15%{opacity:0}55%{opacity:0}58%{opacity:.9}61%{opacity:0}}
.inner.dzfx-flammes::after,.fxprev.dzfx-flammes::after{content:'';position:absolute;left:0;right:0;bottom:0;height:55%;pointer-events:none;z-index:1;
  background:radial-gradient(ellipse at 20% 100%,#ffd34dcc,transparent 45%),radial-gradient(ellipse at 55% 100%,#ff7a1acc,transparent 55%),radial-gradient(ellipse at 85% 100%,#ffb02ecc,transparent 45%),linear-gradient(0deg,#ff3d1a99,transparent 70%);
  transform-origin:bottom;animation:dzFire .9s ease-in-out infinite alternate;mix-blend-mode:screen}
@keyframes dzFire{0%{transform:scaleY(.85) skewX(-2deg);opacity:.75}100%{transform:scaleY(1.08) skewX(2deg);opacity:1}}
.trp-gmh{background:linear-gradient(135deg,#1a3a2a,#1a2a4a)!important}.trp-gmh b{color:#9ff5c8!important}
.trp-gd{border-radius:12px;overflow:hidden;background:var(--panel)}
.trp-gd summary{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;font-weight:900;cursor:pointer;list-style:none;background:linear-gradient(135deg,var(--g1),var(--g2))}
.trp-gd summary::-webkit-details-marker{display:none}.trp-gd summary b{color:#fff}
.trp-gd[open] summary{margin-bottom:6px}.trp-gd .trp{margin:0 6px 6px}
.avgrid{grid-template-columns:repeat(5,minmax(0,1fr))!important}.avpick{min-width:0;overflow:hidden;overflow-wrap:anywhere;text-align:center;line-height:1.15}
.avgh{grid-column:1/-1;font-size:12px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;color:var(--gold);margin:8px 0 0}
.trp-fd{background:linear-gradient(135deg,#0d3a4a,#3a1a6a)!important}
.trp-ngf{background:linear-gradient(135deg,#5a1a0a,#3a1a6a 50%,#0d3a4a)!important}.trp-ngf b{color:#ffd34d!important}
.fdpick.ngfd{box-shadow:inset 0 0 0 2px #f5c542}.trp-fd b{color:#9fe8ff!important}
.fdsw{width:40px;height:40px;border-radius:10px;flex:none;box-shadow:inset 0 0 0 2px rgba(255,255,255,.2)}
.trp.off .fdsw{filter:grayscale(1) brightness(.6)}
.fdgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px}
.fdpick{position:relative;aspect-ratio:3/4;border-radius:12px;border:2px solid transparent;overflow:hidden;display:flex;align-items:flex-end;justify-content:center;padding:4px;font-size:10.5px;font-weight:800;color:#fff;text-shadow:0 1px 3px #000}
.fdpick.on{border-color:var(--gold)}.fdpick.lock{filter:grayscale(.8) brightness(.55)}.fdpick.lock::after{content:'🔒';position:absolute;top:4px;right:5px;font-size:13px}
.avtabs{display:flex;gap:6px;margin-bottom:10px}.avtabs button{flex:1;padding:9px;border-radius:12px;background:var(--panel);font-weight:800}.avtabs button.on{background:var(--gold);color:#111}
.inner.fonded:not(.win){box-shadow:inset 0 0 0 4px var(--c1)}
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

/* Joueurs : ceux de l'historique + ceux ajoutés à la main + ceux entrés dans les configurations */
const PKEY='cdp_trophy_players';
function knownPlayers(){
  const S=stats(),out={};
  Object.values(S).forEach(s=>out[s.k]=s);
  const add=n=>{n=String(n||'').trim();const k=key(n);if(k&&!out[k])out[k]=emptyS({k,name:n})};
  load(PKEY,[]).forEach(add);
  ['cdp_setup','cdp_fab_setup','cdp_lor_setup','cdp_nar_setup','cdp_naruto_setup','cdp_ygo_setup','cdp_sw_setup','cdp_rb_setup'].forEach(k=>{const v=load(k,null);if(v&&Array.isArray(v.names))v.names.forEach(add)});
  return out;
}
window.cdpKnownPlayers=()=>knownPlayers();window.cdpTabs=(on)=>TABS(on);window.cdpBindTabs=(n,b)=>bindTabs(n,b);
function renderTrophies(){
  const S=knownPlayers(),list=Object.values(S).sort((a,b)=>b.wins-a.wins||b.played-a.played||a.name.localeCompare(b.name));
  $('#trpBody').innerHTML=`<button class="histbtn" id="trpAdd" style="margin-bottom:10px">➕ Ajouter un joueur<small>pour suivre ses trophées</small></button>`+(list.length?list.map(s=>{const n=TROPHIES.filter(t=>done(t,s)).length;
    return `<button class="trp-pl" data-pl="${esc(s.k)}"><span><b>${esc(s.name)}</b><small>${s.played?`${s.wins} victoire${s.wins>1?'s':''} · ${s.played} partie${s.played>1?'s':''}`:'Pas encore de partie enregistrée'}</small></span><span class="cnt">🏆 ${n}/${TROPHIES.length}</span></button>`}).join('')
    :'<div class="empty">Aucun joueur pour l\'instant.<br>Ajoute un joueur ou joue une partie en entrant le nom des joueurs !</div>');
  document.querySelectorAll('#trpBody [data-pl]').forEach(b=>b.onclick=()=>playerModal(S[b.dataset.pl]));
  $('#trpAdd').onclick=()=>{
    openModal(`<h3>➕ Nouveau joueur</h3><p class="m">Entre son nom exactement comme il l'écrira en début de partie : ses victoires compteront pour ses trophées.</p>
      <input class="field" id="npName" maxlength="18" placeholder="Nom du joueur"><button class="btn" id="npOk">Ajouter</button><button class="btn ghost" id="npNo">Annuler</button>`);
    const go=()=>{const n=$('#npName').value.trim();if(!n){toast('Entre un nom',1500);return}
      const l=load(PKEY,[]);if(!l.some(x=>key(x)===key(n)))l.push(n);store(PKEY,l);closeModal();renderTrophies();toast(`👤 ${esc(n)} ajouté`,1800)};
    $('#npOk').onclick=go;$('#npName').onkeydown=e=>{if(e.key==='Enter')go()};$('#npNo').onclick=closeModal;
    setTimeout(()=>$('#npName').focus(),100);
  };
}

function fdT(id){const f=FONDS.find(x=>x.id===id);return f?`<span class="fdsw" style="background:${f.bg}"></span>`:''}
function gmRow(t,s,avT){const [v,g]=prog(t,s),ok=done(t,s);
  return `<div class="trp ${ok?'':'off'}" data-tid="${t.id}"><span class="ic">${t.ic}</span><span class="tx"><b>${t.n}${ok?' ✓':''}</b><small>${t.d}${t.fx?` · effet ${esc((FX.find(x=>x.id===t.fx)||{}).n||'')}`:''}${t.bt?` · boutons ${esc((BTNS.find(x=>x.id===t.bt)||{}).n||'')}`:''}${t.an?` · animation ${esc((ANIMS.find(x=>x.id===t.an)||{}).n||'')}`:''}${t.nb?` · chiffres ${esc((NUMS.find(x=>x.id===t.nb)||{}).n||'')}`:''}${t.nm?` · nom ${esc((NAMES.find(x=>x.id===t.nm)||{}).n||'')}`:''}${t.sn?` · son ${({sd:'points perdus',su:'points gagnés',sw:'victoire',sl:'défaite'})[t.sn]} : ${esc((SND[t.sn].find(x=>x.id===t.v)||{}).n||'')}`:''}${t.ew?` · victoire : ${esc((ENDW.find(x=>x.id===t.ew)||{}).n||'')}`:''}${t.el?` · défaite : ${esc((ENDL.find(x=>x.id===t.el)||{}).n||'')}`:''}${t.av?` · avatar ${esc((AV.find(a=>a.id===t.av)||{}).name||'')}`:''}${t.fond?` · fond ${esc((FONDS.find(f=>f.id===t.fond)||{}).n||'')}`:''}</small>${ok?'':`<span class="bar"><i style="width:${Math.min(100,v/g*100)}%"></i></span><small>${Math.min(v,g)} / ${g}</small>`}</span>${t.av?avT(t.av):''}${t.fond?fdT(t.fond):''}${t.bt?btPrev(t.bt):''}${t.nb?`<span class="nbprev nbs-${t.nb}"><b>20</b></span>`:''}${t.nm?`<span class="nmprev nms-${t.nm}"><span class="nm">Nom</span></span>`:''}</div>`}
function btPrev(id){const b=BTNS.find(x=>x.id===id);return b?`<span class="pmprev pmb-${id}"><span class="mi">${b.g[0]}</span><span class="pl">${b.g[1]}</span></span>`:''}
function playerModal(s){
  const avT=id=>{const a=AV.find(x=>x.id===id);return a?`<span class="av">${a.svg}</span>`:''};
  openModal(`<h3>🏆 ${esc(s.name)}</h3><p class="m">${s.wins} victoire${s.wins>1?'s':''} sur ${s.played} partie${s.played>1?'s':''} · meilleure série : ${s.best}</p>
    <div class="trp-list">${ORDER.map((t,ix)=>{const [v,g]=prog(t,s),ok=done(t,s),lockedNg=(t.ng||t.ngf)&&!ngOpen(s);
      const prev=ORDER[ix-1]||{};
      const head=(t.ngf&&!prev.ngf?`<div class="trp-ng trp-fd trp-ngf"><b>🔥🎨 Fonds New Game +</b><small>${ngOpen(s)?'Débloqué ! Les fonds les plus difficiles à obtenir.':`Se débloquent avec la série New Game + (${TROPHIES.filter(x=>!x.ng&&!x.fd&&!x.gm&&!x.dz&&!x.bt&&!x.an&&!x.nb&&!x.nm&&!x.ew&&!x.el&&!x.sn&&baseDone(x,s)).length}/${NG_NEED} trophées classiques).`}</small></div>`:'')+(t.fd&&!t.ngf&&!prev.fd?`<div class="trp-ng trp-fd"><b>🎨 Fonds d'écran</b><small>Chaque trophée débloque un fond pour ton compteur de points de vie.</small></div>`:'')+(t.ng&&!prev.ng?`<div class="trp-ng"><b>🔥 New Game +</b><small>${ngOpen(s)?'Débloqué ! Des défis bien plus durs.':`Se débloque après ${NG_NEED} trophées classiques (${TROPHIES.filter(x=>!x.ng&&!x.fd&&!x.gm&&!x.dz&&!x.bt&&!x.an&&!x.nb&&!x.nm&&!x.ew&&!x.el&&!x.sn&&baseDone(x,s)).length}/${NG_NEED}).`}</small></div>`:'');
      if(lockedNg)return head+`<div class="trp off"><span class="ic">❔</span><span class="tx"><b>${t.n}</b><small>${t.d}</small></span>${t.av?avT(t.av):''}</div>`;
      return head+(()=>{
      return `<div class="trp ${ok?'':'off'}" data-tid="${t.id}"><span class="ic">${t.ic}</span><span class="tx"><b>${t.n}${ok?' ✓':''}</b><small>${t.d}${t.av?` · débloque l'avatar ${esc((AV.find(a=>a.id===t.av)||{}).name||'')}`:''}</small>${ok?'':`<span class="bar"><i style="width:${Math.min(100,v/g*100)}%"></i></span><small>${Math.min(v,g)} / ${g}${t.id==='ngrate'?' %':''}</small>`}</span>${t.av?avT(t.av):''}${t.fond?fdT(t.fond):''}</div>`})()}).join('')}
      <div class="trp-ng trp-bth"><b>🔘 Boutons + et −</b><small>Chaque trophée débloque un style de boutons pour ton compteur.</small></div>
      <details class="trp-gd" style="--g1:#2a1a4a;--g2:#1a4a5a"><summary><span>🖼️ Cadres</span><b>${CD_T.filter(t=>done(t,s)).length}/${CD_T.length}</b></summary>${CD_T.map(t=>gmRow(t,s,avT)).join('')}</details>
      <details class="trp-gd" style="--g1:#1a2a4a;--g2:#4a2a7a"><summary><span>🔘 Boutons</span><b>${BT_T.filter(t=>done(t,s)).length}/${BT_T.length}</b></summary>${BT_T.map(t=>gmRow(t,s,avT)).join('')}</details>
      <div class="trp-ng trp-snh"><b>🎵 Sons</b><small>Des sons pour ton compteur : points perdus, points gagnés, victoire et défaite.</small></div>
      <details class="trp-gd" style="--g1:#0a3a3a;--g2:#3a0a5a"><summary><span>🎵 Sons</span><b>${SN_T.filter(t=>done(t,s)).length}/${SN_T.length}</b></summary>${SN_T.map(t=>gmRow(t,s,avT)).join('')}</details>
      <div class="trp-ng trp-ewh"><b>🎬 Fin de partie</b><small>Une animation sur ton compteur quand tu gagnes… ou quand tu perds.</small></div>
      <details class="trp-gd" style="--g1:#4a3a0a;--g2:#1a2a5a"><summary><span>🎬 Fin de partie</span><b>${EW_T.filter(t=>done(t,s)).length}/${EW_T.length}</b></summary>${EW_T.map(t=>gmRow(t,s,avT)).join('')}</details>
      <div class="trp-ng trp-nmh"><b>🏷️ Nom</b><small>Le style de ton nom sur le compteur.</small></div>
      <details class="trp-gd" style="--g1:#1a3a2a;--g2:#5a1a4a"><summary><span>🏷️ Nom</span><b>${NM_T.filter(t=>done(t,s)).length}/${NM_T.length}</b></summary>${NM_T.map(t=>gmRow(t,s,avT)).join('')}</details>
      <div class="trp-ng trp-nbh"><b>🔢 Chiffres</b><small>Le style des chiffres de ton compteur.</small></div>
      <details class="trp-gd" style="--g1:#2a2a10;--g2:#5a4a1a"><summary><span>🔢 Chiffres</span><b>${NB_T.filter(t=>done(t,s)).length}/${NB_T.length}</b></summary>${NB_T.map(t=>gmRow(t,s,avT)).join('')}</details>
      <div class="trp-ng trp-anh"><b>✨ Animations</b><small>Une animation quand tu touches + ou − sur ton compteur.</small></div>
      <details class="trp-gd" style="--g1:#3a1a4a;--g2:#1a4a4a"><summary><span>✨ Animations</span><b>${AN_T.filter(t=>done(t,s)).length}/${AN_T.length}</b></summary>${AN_T.map(t=>gmRow(t,s,avT)).join('')}</details>
      <div class="trp-ng trp-dzh"><b>🚨 Zone critique</b><small>3 défis par jeu quand tout va mal (ex. 10 PV ou moins à Magic). Ils débloquent des effets pour ton compteur.</small></div>
      ${GAMES.filter(G=>DZ[G.id]).map(G=>{const L=DZ_T.filter(t=>t.dz===G.id),n=L.filter(t=>done(t,s)).length;
        return `<details class="trp-gd" style="--g1:#3a0a0a;--g2:${G.c[1]}"><summary><span>${G.sym} ${esc(G.n)}</span><b>${n}/3</b></summary>${L.map(t=>gmRow(t,s,avT)).join('')}</details>`}).join('')}
      <div class="trp-ng trp-gmh"><b>🎮 Trophées par jeu</b><small>10 défis par jeu, avec des avatars et des fonds à son image. Touche un jeu pour l'ouvrir.</small></div>
      ${GAMES.map(G=>{const L=GM_TROPHIES.filter(t=>t.gm===G.id),n=L.filter(t=>done(t,s)).length;
        return `<details class="trp-gd" style="--g1:${G.c[0]};--g2:${G.c[1]}"><summary><span>${G.sym} ${esc(G.n)}</span><b>${n}/10</b></summary>${L.map(t=>gmRow(t,s,avT)).join('')}</details>`}).join('')}</div>
    <p class="m" style="margin-top:8px">Touche un trophée obtenu (✓) pour le rebloquer : il faudra le regagner avec les prochaines parties.</p>
    <button class="btn ghost" id="trpRs">♻️ Réinitialiser tous les trophées de ${esc(s.name)}</button>
    <button class="btn ghost" id="trpX">Fermer</button>`);
  $('#trpX').onclick=closeModal;
  const reopen=()=>{MEMO={};const n=knownPlayers()[s.k];if(n)playerModal(n);else{closeModal();renderTrophies()}};
  document.querySelectorAll('#modal .trp[data-tid]').forEach(el=>el.onclick=()=>{
    const t=TROPHIES.find(x=>x.id===el.dataset.tid);if(!t||!done(t,s))return;
    openModal(`<h3>🔒 Rebloquer « ${esc(t.n)} » ?</h3><p class="m">${esc(s.name)} devra regagner ce trophée : seules les parties jouées à partir de maintenant compteront pour lui.${t.av||t.fond?' L\'avatar ou le fond qu\'il débloque sera de nouveau verrouillé.':''}</p>
      <button class="btn danger" id="rlOk">Rebloquer</button><button class="btn ghost" id="rlNo">Annuler</button>`);
    $('#rlOk').onclick=()=>{const m=load(LKEY,{});(m[s.k]=m[s.k]||{})[t.id]=Date.now();store(LKEY,m);toast(`🔒 « ${esc(t.n)} » rebloqué`,2000);reopen()};
    $('#rlNo').onclick=reopen;
  });
  $('#trpRs').onclick=()=>{
    openModal(`<h3>♻️ Réinitialiser les trophées de ${esc(s.name)} ?</h3><p class="m">Tous ses trophées, avatars et fonds débloqués seront de nouveau verrouillés. Les parties déjà jouées ne compteront plus pour ses trophées (l'historique des parties, lui, est conservé).</p>
      <button class="btn danger" id="rsOk">Tout réinitialiser</button><button class="btn ghost" id="rsNo">Annuler</button>`);
    $('#rsOk').onclick=()=>{const r=load(RKEY,{});r[s.k]=Date.now();store(RKEY,r);const m=load(LKEY,{});delete m[s.k];store(LKEY,m);MEMO={};toast(`♻️ Trophées de ${esc(s.name)} réinitialisés`,2200);closeModal();renderTrophies()};
    $('#rsNo').onclick=reopen;
  };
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
/* L'avatar suit le nom du joueur (comme le fond et le cadre), pas la place :
   si « Paul » passe de joueur 1 à joueur 5, il garde son avatar. */
const AVKEY='cdp_avnames';
const avOfName=name=>{const k=key(name);if(!k)return null;const id=load(AVKEY,{})[k];return id&&AV.some(a=>a.id===id)&&avUnlocked(id,name)?id:null};
function setAvName(name,id){const k=key(name);if(!k)return;const m=load(AVKEY,{});m[k]=id;store(AVKEY,m)}
window.bindAv=function(box,S,save,rerender){
  if(!Array.isArray(S.avatars))S.avatars=[];
  const btnOf=i=>document.querySelector(box+' [data-av="'+i+'"]');
  const sync=i=>{
    const nm=((S.names||[])[i]||'').trim();if(!nm)return false;
    const id=avOfName(nm);
    if(!id){setAvName(nm,S.avatars[i]);return false}   // 1re fois : on retient l'avatar actuel
    if(S.avatars[i]===id)return false;
    S.avatars[i]=id;const b=btnOf(i);if(b)b.innerHTML=avatarSvg(id);return true;
  };
  let ch=false;
  document.querySelectorAll(box+' [data-av]').forEach(b=>{if(sync(+b.dataset.av))ch=true});
  if(ch)save();
  document.querySelectorAll(box+' input[data-i]').forEach(inp=>inp.addEventListener('input',()=>{
    const i=+inp.dataset.i;if(!S.names)S.names=[];S.names[i]=inp.value;
    const nm=inp.value.trim(),id=nm&&avOfName(nm);
    if(id&&S.avatars[i]!==id){S.avatars[i]=id;const b=btnOf(i);if(b)b.innerHTML=avatarSvg(id);save()}
  }));
  document.querySelectorAll(box+' [data-av]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.av,nm=((S.names||[])[i]||'').trim();
    avatarModal(S.avatars[i],id=>{S.avatars[i]=id;if(nm)setAvName(nm,id);save();rerender()},nm);
  });
};
const FKEY='cdp_fonds';
const fondOf=name=>{const k=key(name);if(!k)return null;const id=load(FKEY,{})[k];return id&&FONDS.find(f=>f.id===id)&&fdUnlocked(id,name)?id:null};
function fdUnlocked(id,name){const x=window.cdpLock&&window.cdpLock('fd',id,name);if(x)return x.ok;const t=FLOCK[id];if(!t)return true;const s=stats()[key(name)];return !!(s&&done(t,s))}
function setFond(name,id){const m=load(FKEY,{});if(id)m[key(name)]=id;else delete m[key(name)];store(FKEY,m)}
const BKEY='cdp_pmbtn';
function btUnlocked(id,name){const t=BT_T.find(x=>x.bt===id);if(!t)return true;const s=stats()[key(name)];return !!(s&&done(t,s))}
const btOf=name=>{const id=load(BKEY,{})[key(name)];return id&&btUnlocked(id,name)?id:null};
const TABS=(on)=>`<div class="avtabs">${[['tAv3','Avatar'],['tFd3','Fond'],['tFx3','Effet'],['tBt3','Boutons'],['tAn3','Anim'],['tNb3','Chiffres'],['tNm3','Nom'],['tEw3','Fin'],['tSn3','Sons'],['tCd3','Cadre'],['tCp3','Compagnon']].map(([id,l])=>l===on?`<button class="on">${l}</button>`:`<button id="${id}">${l}</button>`).join('')}</div>`;
function bindTabs(name,back){
  const t=(id,f)=>{const b=document.getElementById(id);if(b)b.onclick=f};
  t('tAv3',back);t('tFd3',()=>fondModal(name,back));t('tFx3',()=>fxModal(name,back));t('tBt3',()=>btModal(name,back));t('tAn3',()=>anModal(name,back));t('tNb3',()=>nbModal(name,back));t('tNm3',()=>nmModal(name,back));t('tEw3',()=>ewModal(name,back));t('tSn3',()=>snModal(name,back));t('tCd3',()=>window.cdpCadreModal&&window.cdpCadreModal(name,back));t('tCp3',()=>window.cdpCompModal&&window.cdpCompModal(name,back));
}
const SKEY='cdp_sounds';
const soundOn=()=>load('cdp_sound_on',true);
function snUnlocked(kind,id,name){const xl=window.cdpLock&&window.cdpLock('sn',kind+':'+id,name);if(xl)return xl.ok;const t=SN_T.find(x=>x.sn===kind&&x.v===id);if(!t)return true;const s=stats()[key(name)];return !!(s&&done(t,s))}
const snOf=(kind,name)=>{const v=(load(SKEY,{})[key(name)]||{})[kind];return v&&snUnlocked(kind,v,name)?v:null};
function playSnd(kind,id){if(!soundOn())return;const x=(SND[kind]||[]).find(y=>y.id===id);if(x)try{x.f()}catch(e){}}
function snModal(name,back){
  const TT={sd:'🔉 Quand tu perds des points',su:'🔊 Quand tu gagnes des points',sw:'🏆 Quand tu gagnes la partie',sl:'💀 Quand tu perds la partie'};
  openModal(`<h3>Sons${name?' de '+esc(name):''}</h3>${TABS('Sons')}
    <p class="m">Touche un son pour l'écouter. Les sons 🔒 se débloquent avec les trophées 🎵 Sons.</p>
    <button class="btn ${soundOn()?'':'ghost'}" id="snAll">${soundOn()?'🔊 Sons activés (pour tout le monde)':'🔇 Sons coupés (pour tout le monde)'}</button>
    ${Object.keys(TT).map(k=>{const cur=snOf(k,name);return `<h2 style="margin:8px 0 6px">${TT[k]}</h2><div class="angrid"><button class="anpick ${cur?'':'on'}" data-sk="${k}" data-sv="">Aucun</button>${SND[k].map(x=>`<button class="anpick ${cur===x.id?'on':''} ${snUnlocked(k,x.id,name)?'':'lock'}" data-sk="${k}" data-sv="${x.id}">${esc(x.n)}</button>`).join('')}</div>`}).join('')}
    <button class="btn ghost" id="snNo">Fermer</button>`);
  bindTabs(name,back);
  $('#snAll').onclick=()=>{store('cdp_sound_on',!soundOn());snModal(name,back)};
  document.querySelectorAll('#modal [data-sk]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.sk,id=b.dataset.sv;
    if(id){const x=SND[k].find(y=>y.id===id);if(x)try{x.f()}catch(e){}}
    if(!name){toast('Entre d\'abord le nom du joueur.',2200);return}
    if(id&&!snUnlocked(k,id,name)){const t=SN_T.find(x=>x.sn===k&&x.v===id)||window.cdpLock('sn',k+':'+id,name);toast(`🔒 ${esc(t.n)} : ${esc(t.d)}`,3000);return}
    const m=load(SKEY,{}),kk=key(name);m[kk]=m[kk]||{};if(id)m[kk][k]=id;else delete m[kk][k];store(SKEY,m);
    document.querySelectorAll(`#modal [data-sk="${k}"]`).forEach(x=>x.classList.toggle('on',x.dataset.sv===(id||'')));
  });
  $('#snNo').onclick=closeModal;
}
/* Bouton Sons dans le menu de chaque partie */
const _rmS=window.renderMenu;
window.renderMenu=function(){
  _rmS.apply(this,arguments);
  const g=$('#menuGrid');if(!g||!game)return;
  const b=document.createElement('button');b.className='act';b.dataset.a='sound';
  const lbl=()=>`<i>${soundOn()?'🔊':'🔇'}</i>Sons : ${soundOn()?'oui':'non'}`;b.innerHTML=lbl();
  const r=g.querySelector('[data-a="reset"]');if(r)g.insertBefore(b,r);else g.appendChild(b);
  b.onclick=()=>{store('cdp_sound_on',!soundOn());b.innerHTML=lbl();toast(soundOn()?'🔊 Sons activés':'🔇 Sons coupés',1500)};
};
const lastSnd={};
function soundFor(i,d){
  if(typeof game==='undefined'||!game||!game.players[i]||!d||!soundOn())return;
  const now=Date.now();if(lastSnd[i]&&now-lastSnd[i]<90)return;lastSnd[i]=now;
  const kind=d>0?'su':'sd',id=snOf(kind,game.players[i].name);if(id)playSnd(kind,id);
}
const EKEY='cdp_endanim';
function ewUnlocked(kind,id,name){const x=window.cdpLock&&window.cdpLock(kind,id,name);if(x)return x.ok;const t=EW_T.find(x=>x[kind]===id);if(!t)return true;const s=stats()[key(name)];return !!(s&&done(t,s))}
const ewOf=(kind,name)=>{const v=(load(EKEY,{})[key(name)]||{})[kind];return v&&ewUnlocked(kind,v,name)?v:null};
function ewModal(name,back){
  const cw=ewOf('ew',name),cl=ewOf('el',name);
  const grid=(kind,list,cur)=>`<div class="angrid"><button class="anpick ${cur?'':'on'}" data-${kind}="">Aucune</button>${list.map(a=>`<button class="anpick ${cur===a.id?'on':''} ${ewUnlocked(kind,a.id,name)?'':'lock'}" data-${kind}="${a.id}">${esc(a.n)}</button>`).join('')}</div>`;
  openModal(`<h3>Fin de partie${name?' de '+esc(name):''}</h3>${TABS('Fin')}
    <p class="m">Une animation sur ton compteur à la fin de la partie. Touche un choix pour le voir ci-dessous. Les animations 🔒 se débloquent avec les trophées 🎬 Fin de partie.</p>
    <h2 style="margin:6px 0">🏆 Quand tu gagnes</h2>${grid('ew',ENDW,cw)}
    <h2 style="margin:6px 0">💀 Quand tu perds</h2>${grid('el',ENDL,cl)}
    <div class="anstage ewstage"><b class="annum">20</b></div>
    <button class="btn ghost" id="ewNo">Fermer</button>`);
  bindTabs(name,back);
  const stage=document.querySelector('#modal .ewstage');
  const choose=(kind,id)=>{
    if(id)playEnd(kind,id,stage);
    if(!name){toast('Entre d\'abord le nom du joueur.',2200);return}
    if(id&&!ewUnlocked(kind,id,name)){const t=EW_T.find(x=>x[kind]===id)||window.cdpLock(kind,id,name);toast(`🔒 ${esc(t.n)} : ${esc(t.d)}`,3000);return}
    const m=load(EKEY,{}),k=key(name);m[k]=m[k]||{};if(id)m[k][kind]=id;else delete m[k][kind];store(EKEY,m);vibrate(6);
    document.querySelectorAll(`#modal [data-${kind}]`).forEach(b=>b.classList.toggle('on',b.dataset[kind]===(id||'')));
  };
  document.querySelectorAll('#modal [data-ew]').forEach(b=>b.onclick=()=>choose('ew',b.dataset.ew));
  document.querySelectorAll('#modal [data-el]').forEach(b=>b.onclick=()=>choose('el',b.dataset.el));
  $('#ewNo').onclick=closeModal;
}
/* Joue une animation de fin dans « host » (le compteur du joueur ou l'aperçu) */
function playEnd(kind,id,host,ms=4800){
  host.querySelectorAll('.ew-layer').forEach(x=>x.remove());host.classList.remove('ew-fondu');
  const L=document.createElement('i');L.className='ew-layer ew-'+id;host.appendChild(L);
  const add=(cls,txt,css)=>{const e=document.createElement('i');e.className=cls;if(txt)e.textContent=txt;if(css)Object.entries(css).forEach(([k,v])=>k.startsWith('--')?e.style.setProperty(k,v):e.style[k]=v);L.appendChild(e);return e};
  const R=(a,b)=>a+Math.random()*(b-a);
  if(id==='feux'){for(let b=0;b<5;b++){const cx=R(15,85),cy=R(15,60),col=['#ff4fd8','#4f9dff','#38f5a8','#ffd34d','#ff7a1a'][b];
      for(let k=0;k<14;k++){const a=Math.PI*2*k/14,d=R(40,80);add('ew-spark',null,{left:cx+'%',top:cy+'%',background:col,animationDelay:(b*450)+'ms','--dx':Math.cos(a)*d+'px','--dy':Math.sin(a)*d+'px'})}}}
  else if(id==='warp'){add('ew-warpbg');for(let k=0;k<46;k++){const a=R(0,360);add('ew-streak',null,{'--a':a+'deg',animationDelay:R(0,1400)+'ms',width:R(40,110)+'px',background:['#ffffff','#9fe8ff','#c8b8ff'][k%3]})}add('ew-warpstar','✦')}
  else if(id==='pieces'){for(let k=0;k<22;k++)add('ew-fall','🪙',{left:R(2,92)+'%',animationDelay:R(0,1800)+'ms',fontSize:R(16,28)+'px'})}
  else if(id==='rayons'){add('ew-rays');add('ew-big','✨')}
  else if(id==='couronne'){add('ew-crown','👑')}
  else if(id==='trophee'){add('ew-trophy','🏆')}
  else if(id==='aurore'){add('ew-aurora')}
  else if(id==='nuage'){add('ew-cloud','🌧️');for(let k=0;k<16;k++)add('ew-drop',null,{left:R(20,80)+'%',animationDelay:R(0,1500)+'ms'})}
  else if(id==='drapeau'){add('ew-flag','🏳️')}
  else if(id==='fantome'){add('ew-ghost','👻')}
  else if(id==='fissure'){add('ew-crack');add('ew-crack b')}
  else if(id==='tombe'){add('ew-tomb','🪦')}
  else if(id==='fondu'){host.classList.add('ew-fondu')}
  setTimeout(()=>{L.remove();host.classList.remove('ew-fondu')},ms);
}
/* Déclenchement à la fin de la partie */
function endWinner(){
  if(typeof game==='undefined'||!game||game.players.length<2)return -1;
  const G=goalOf(game);
  if(G)return game.players.findIndex(p=>p.life>=G);
  if(['magic','fab','sw','ygo'].includes(game.tcg)){const alive=game.players.map((p,i)=>p.life>0?i:-1).filter(i=>i>=0);if(alive.length===1)return alive[0]}
  return -1;
}
function endAnims(w){
  if(!game||game.endAnimated)return;game.endAnimated=true;
  try{const W=game.players[w];const sw=W&&snOf('sw',W.name);if(sw)setTimeout(()=>playSnd('sw',sw),250);
    game.players.forEach((p,i)=>{if(i===w)return;const sl=snOf('sl',p.name);if(sl)setTimeout(()=>playSnd('sl',sl),sw?1900+i*150:300+i*150)})}catch(e){}
  setTimeout(()=>game.players.forEach((p,i)=>{
    const kind=i===w?'ew':'el',id=ewOf(kind,p.name);if(!id)return;
    document.querySelectorAll(`#board .cell[data-p="${i}"] .inner`).forEach(el=>playEnd(kind,id,el,5200));
  }),300);
}
const MKEY='cdp_namestyle';
function nmUnlocked(id,name){const t=NM_T.find(x=>x.nm===id);if(!t)return true;const s=stats()[key(name)];return !!(s&&done(t,s))}
const nmOf=name=>{const id=load(MKEY,{})[key(name)];return id&&nmUnlocked(id,name)?id:null};
function nmModal(name,back){
  const cur=nmOf(name),nm=esc(name||'Joueur');
  openModal(`<h3>Nom${name?' de '+esc(name):''}</h3>${TABS('Nom')}
    <p class="m">Le style de ton nom sur le compteur. Les styles 🔒 se débloquent avec les trophées 🏷️ Nom.</p>
    <div class="nmgrid"><button class="nmpick ${cur?'':'on'}" data-nm=""><span class="nmprev"><span class="nm">${nm}</span></span>Classique</button>${NAMES.map(x=>`<button class="nmpick ${cur===x.id?'on':''} ${nmUnlocked(x.id,name)?'':'lock'}" data-nm="${x.id}"><span class="nmprev nms-${x.id}"><span class="nm">${nm}</span></span>${esc(x.n)}</button>`).join('')}</div>
    <button class="btn ghost" id="nmNo">Fermer</button>`);
  bindTabs(name,back);
  document.querySelectorAll('#modal [data-nm]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.nm;if(!name){toast('Entre d\'abord le nom du joueur.',2200);return}
    if(id&&!nmUnlocked(id,name)){const t=NM_T.find(x=>x.nm===id);toast(`🔒 ${esc(t.n)} : ${esc(t.d)}`,3000);return}
    const m=load(MKEY,{});if(id)m[key(name)]=id;else delete m[key(name)];store(MKEY,m);vibrate(6);nmModal(name,back);
  });
  $('#nmNo').onclick=closeModal;
}
const NKEY='cdp_nums';
function nbUnlocked(id,name){const x=window.cdpLock&&window.cdpLock('nb',id,name);if(x)return x.ok;const t=NB_T.find(x=>x.nb===id);if(!t)return true;const s=stats()[key(name)];return !!(s&&done(t,s))}
const nbOf=name=>{const id=load(NKEY,{})[key(name)];return id&&nbUnlocked(id,name)?id:null};
function nbModal(name,back){
  const cur=nbOf(name);
  openModal(`<h3>Chiffres${name?' de '+esc(name):''}</h3>${TABS('Chiffres')}
    <p class="m">Le style des chiffres de ton compteur. Les styles 🔒 se débloquent avec les trophées 🔢 Chiffres.</p>
    <div class="nbgrid"><button class="nbpick ${cur?'':'on'}" data-nb=""><span class="nbprev"><b>20</b></span>Classique</button>${NUMS.map(x=>`<button class="nbpick ${cur===x.id?'on':''} ${nbUnlocked(x.id,name)?'':'lock'}" data-nb="${x.id}"><span class="nbprev nbs-${x.id}"><b>20</b></span>${esc(x.n)}</button>`).join('')}</div>
    <button class="btn ghost" id="nbNo">Fermer</button>`);
  bindTabs(name,back);
  document.querySelectorAll('#modal [data-nb]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.nb;if(!name){toast('Entre d\'abord le nom du joueur.',2200);return}
    if(id&&!nbUnlocked(id,name)){const t=NB_T.find(x=>x.nb===id)||window.cdpLock('nb',id,name);toast(`🔒 ${esc(t.n)} : ${esc(t.d)}`,3000);return}
    const m=load(NKEY,{});if(id)m[key(name)]=id;else delete m[key(name)];store(NKEY,m);vibrate(6);nbModal(name,back);
  });
  $('#nbNo').onclick=closeModal;
}
const AKEY='cdp_anim';
function anUnlocked(id,name){const x=window.cdpLock&&window.cdpLock('an',id,name);if(x)return x.ok;const t=AN_T.find(x=>x.an===id);if(!t)return true;const s=stats()[key(name)];return !!(s&&done(t,s))}
const anOf=name=>{const id=load(AKEY,{})[key(name)];return id&&anUnlocked(id,name)?id:null};
function anModal(name,back){
  const cur=anOf(name);
  openModal(`<h3>Animation${name?' de '+esc(name):''}</h3>${TABS('Anim')}
    <p class="m">Elle se joue quand tu touches + ou − sur ton compteur. Touche − ou + ci-dessous pour l'essayer. Les animations 🔒 se débloquent avec les trophées ✨ Animations.</p>
    <div class="angrid"><button class="anpick ${cur?'':'on'}" data-an="">Aucune</button>${ANIMS.map(a=>`<button class="anpick ${cur===a.id?'on':''} ${anUnlocked(a.id,name)?'':'lock'}" data-an="${a.id}">${esc(a.n)}</button>`).join('')}</div>
    <div class="anstage"><span class="anbtn mi">−</span><b class="annum">20</b><span class="anbtn pl">+</span></div>
    <button class="btn ghost" id="anNo">Fermer</button>`);
  bindTabs(name,back);
  const stage=document.querySelector('#modal .anstage');let v=20,sel=cur;
  stage.querySelectorAll('.anbtn').forEach(b=>b.onclick=()=>{const d=b.classList.contains('pl')?1:-1;v+=d;stage.querySelector('.annum').textContent=v;if(sel)playAnim(sel,stage,b,stage.querySelector('.annum'),d)});
  document.querySelectorAll('#modal [data-an]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.an;if(!name){toast('Entre d\'abord le nom du joueur.',2200);return}
    if(id&&!anUnlocked(id,name)){const t=AN_T.find(x=>x.an===id)||window.cdpLock('an',id,name);toast(`🔒 ${esc(t.n)} : ${esc(t.d)}`,3000);sel=id;const pb=stage.querySelector(Math.random()<.5?'.mi':'.pl');playAnim(id,stage,pb,stage.querySelector('.annum'),pb.classList.contains('pl')?1:-1);return}
    const m=load(AKEY,{});if(id)m[key(name)]=id;else delete m[key(name)];store(AKEY,m);vibrate(6);anModal(name,back);
  });
  $('#anNo').onclick=closeModal;
}
/* Joue l'animation : host = conteneur, btn = bouton touché, num = chiffre, d = sens */
function playAnim(id,host,btn,num,d){
  const up=d>0,cls=up?'up':'down';
  const re=(el,c)=>{if(!el)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c);setTimeout(()=>el.classList.remove(c),700)};
  if(id==='rebond'){re(num,'an-bounce');return}
  if(id==='secousse'){re(up?num:host,up?'an-jump':'an-shake');return}
  if(id==='flash'){const f=document.createElement('i');f.className='an-flash '+cls;host.appendChild(f);setTimeout(()=>f.remove(),500);return}
  if(!btn)return;
  /* position du bouton dans le conteneur (repère non tourné) */
  let x=0,y=0,el=btn;while(el&&el!==host){x+=el.offsetLeft;y+=el.offsetTop;el=el.offsetParent}
  x+=btn.offsetWidth/2;y+=btn.offsetHeight/2;
  const box=document.createElement('i');box.className='an-box';box.style.left=x+'px';box.style.top=y+'px';host.appendChild(box);
  setTimeout(()=>box.remove(),1300);
  if(id==='onde'){const r=document.createElement('i');r.className='an-ring '+cls;box.appendChild(r);return}
  if(id==='fumee'){for(let k=0;k<6;k++){const p=document.createElement('i');p.className='an-puff '+cls;p.style.setProperty('--dx',(rnd(80)-40)+'px');p.style.setProperty('--dy',(up?-1:1)*(30+rnd(40))+'px');p.style.animationDelay=(k*40)+'ms';box.appendChild(p)}return}
  const sets={eclats:{n:10,txt:null,col:up?['#7ee29a','#b9ffc4','#fff']:['#ff5a5a','#ffb3b3','#fff']},
    coeurs:{n:6,txt:up?['❤️','💖','💗']:['💔','🖤']},
    ...Object.fromEntries(Object.entries(window.CDP_PACK_ANIMS||{}).map(([k,a])=>[k,{n:9,txt:up?a.up:a.down}])),etoiles:{n:8,txt:up?['⭐','✨','🌟']:['💫','✦']},
    pixels:{n:12,txt:null,col:up?['#7cff8a','#2ff5ff','#fff']:['#ff2fd0','#ff5a5a','#ffd34d'],sq:1},
    confettis:{n:16,txt:null,col:['#ff4fd8','#4f9dff','#38f5a8','#ffd34d','#ff7a1a'],conf:1}}[id];
  if(!sets)return;
  for(let k=0;k<sets.n;k++){
    const p=document.createElement('i'),a=(Math.PI*2*k/sets.n)+Math.random()*.5,dist=40+rnd(45);
    p.className='an-p'+(sets.sq?' sq':'')+(sets.conf?' conf':'');
    if(sets.txt){p.textContent=sets.txt[rnd(sets.txt.length)];p.classList.add('em')}else p.style.background=sets.col[rnd(sets.col.length)];
    const dy=id==='coeurs'?(up?-(50+rnd(40)):30+rnd(40)):Math.sin(a)*dist;
    p.style.setProperty('--dx',(id==='coeurs'?(rnd(60)-30):Math.cos(a)*dist)+'px');p.style.setProperty('--dy',dy+'px');
    p.style.setProperty('--rot',(rnd(720)-360)+'deg');box.appendChild(p);
  }
}
const lastAn={};
function animFor(i,d,k){
  if(typeof game==='undefined'||!game||!game.players[i]||!d)return;
  const id=anOf(game.players[i].name);if(!id)return;
  const now=Date.now();if(lastAn[i]&&now-lastAn[i]<110)return;lastAn[i]=now;
  const sel=k&&k!=='life'?`[data-k="${k}"]`:'';
  const zone=document.querySelector(`#board .cell[data-p="${i}"] .zone.${d>0?'plus':'minus'}${sel}`)||document.querySelector(`#board .zone.${d>0?'plus':'minus'}[data-i="${i}"]`);
  const inner=zone?zone.closest('.inner')||zone.parentElement:document.querySelector(`#board .cell[data-p="${i}"] .inner`);
  if(!inner)return;
  const num=document.getElementById((k&&k!=='life'?k:'life')+i);
  playAnim(id,inner,zone?zone.querySelector('span'):null,num,d);
}
function btModal(name,back){
  const cur=btOf(name);
  openModal(`<h3>Boutons + et −${name?' de '+esc(name):''}</h3>${TABS('Boutons')}
    <p class="m">Le style des boutons + et − de ton compteur. Les styles 🔒 se débloquent avec les trophées 🔘 Boutons.</p>
    <div class="btgrid"><button class="btpick ${cur?'':'on'}" data-bt=""><span class="pmprev"><span class="mi">−</span><span class="pl">+</span></span>Classique</button>${BTNS.map(b=>`<button class="btpick ${cur===b.id?'on':''} ${btUnlocked(b.id,name)?'':'lock'}" data-bt="${b.id}">${btPrev(b.id)}${esc(b.n)}</button>`).join('')}</div>
    <button class="btn ghost" id="btNo">Fermer</button>`);
  bindTabs(name,back);
  document.querySelectorAll('#modal [data-bt]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.bt;if(!name){toast('Entre d\'abord le nom du joueur.',2200);return}
    if(id&&!btUnlocked(id,name)){const t=BT_T.find(x=>x.bt===id);toast(`🔒 ${esc(t.n)} : ${esc(t.d)}`,3000);return}
    const m=load(BKEY,{});if(id)m[key(name)]=id;else delete m[key(name)];store(BKEY,m);vibrate(6);btModal(name,back);
  });
  $('#btNo').onclick=closeModal;
}
const XKEY='cdp_dzfx';
function fxUnlocked(id,name){const s=stats()[key(name)];return !!(s&&DZ_T.some(t=>t.fx===id&&done(t,s)))}
const fxOf=name=>{const id=load(XKEY,{})[key(name)];return id&&fxUnlocked(id,name)?id:null};
function fxModal(name,back){
  const cur=fxOf(name);
  openModal(`<h3>Effet en zone critique${name?' de '+esc(name):''}</h3>
    ${TABS('Effet')}
    <p class="m">S'affiche sur ton compteur quand tu es en zone critique (ex. 10 PV ou moins à Magic). Les effets 🔒 se débloquent avec les trophées 🚨 Zone critique, dans n'importe quel jeu.</p>
    <div class="fxgrid"><button class="fxpick ${cur?'':'on'}" data-fx=""><span class="fxprev"></span>Aucun</button>${FX.map(x=>`<button class="fxpick ${cur===x.id?'on':''} ${fxUnlocked(x.id,name)?'':'lock'}" data-fx="${x.id}"><span class="fxprev dzfx-${x.id}"></span>${esc(x.n)}</button>`).join('')}</div>
    <button class="btn ghost" id="fxNo">Fermer</button>`);
  bindTabs(name,back);
  document.querySelectorAll('#modal [data-fx]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.fx;if(!name){toast('Entre d\'abord le nom du joueur.',2200);return}
    if(id&&!fxUnlocked(id,name)){const x=FX.find(f=>f.id===id),t=DZ_T.find(t=>t.fx===id);toast(`🔒 ${esc(x.n)} : obtiens un trophée « ${t.ic} » de la zone critique (par exemple « ${esc(t.n)} » à ${esc((GAMES.find(g=>g.id===t.dz)||{}).n||'')}).`,3400);return}
    const m=load(XKEY,{});if(id)m[key(name)]=id;else delete m[key(name)];store(XKEY,m);vibrate(6);fxModal(name,back);
  });
  $('#fxNo').onclick=closeModal;
}
function fondModal(name,back){
  const cur=fondOf(name);
  openModal(`<h3>Fond d'écran${name?' de '+esc(name):''}</h3>
    ${TABS('Fond')}
    <p class="m">Le fond du compteur de points de vie de ${name?esc(name):'ce joueur'}. Les fonds 🔒 se débloquent avec les trophées 🎨.</p>
    <div class="fdgrid"><button class="fdpick ${cur?'':'on'}" data-fd="" style="background:linear-gradient(160deg,#5a5f70,#2a2e3a)">Couleur du joueur</button>${FONDS.map((f,ix)=>{const ok=fdUnlocked(f.id,name),pg=(FONDS[ix-1]||{}).gm,G=f.gm&&f.gm!==pg&&GAMES.find(x=>x.id===f.gm);return (G?`<div class="avgh">${G.sym} ${esc(G.n)}</div>`:'')+ `<button class="fdpick ${cur===f.id?'on':''} ${ok?'':'lock'} ${f.ng?'ngfd':''}" data-fd="${f.id}" style="background:${f.bg}">${esc(f.n)}</button>`}).join('')}</div>
    <button class="btn ghost" id="fdNo">Fermer</button>`);
  bindTabs(name,back);
  document.querySelectorAll('#modal [data-fd]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.fd;
    if(!name){toast('Entre d\'abord le nom du joueur.',2200);return}
    if(id&&!fdUnlocked(id,name)){const t=FLOCK[id]||window.cdpLock('fd',id,name);toast(`🔒 ${esc(t.n)} : ${esc(t.d)}${t.ngf?'<br><small>Fond New Game + : la série New Game + doit être ouverte.</small>':''}`,3200);return}
    setFond(name,id);vibrate(6);fondModal(name,back);
  });
  $('#fdNo').onclick=closeModal;
}
window.avatarModal=function(cur,onPick,name){
  openModal(`<h3>Choisis ton avatar</h3>${name?TABS('Avatar'):''}<p class="m">Il s'affiche à côté de ton nom pendant la partie. Les avatars 🔒 se débloquent avec les trophées${name?` de ${esc(name)}`:' (entre d\'abord ton nom)'}.</p>
    <div class="avgrid">${AV.map((a,ix)=>{const ok=avUnlocked(a.id,name),pg=(AV[ix-1]||{}).gm,G=a.gm&&a.gm!==pg&&GAMES.find(x=>x.id===a.gm);return (G?`<div class="avgh">${G.sym} ${esc(G.n)}</div>`:'')+ `<button class="avpick ${a.id===cur?'on':''} ${ok?'':'lock'} ${a.ng?'ngav':''}" data-id="${a.id}">${avTag(a.id)}${a.name}</button>`}).join('')}</div>
    <button class="btn ghost" id="avNo">Annuler</button>`);
  document.querySelectorAll('#modal .avpick').forEach(b=>b.onclick=()=>{
    const id=b.dataset.id;
    if(!avUnlocked(id,name)){const t=LOCK[id]||window.cdpLock('av',id,name);toast(`🔒 ${esc(t.n)} : ${esc(t.d)}${name?'':'<br><small>Entre d\'abord le nom du joueur.</small>'}`,3200);return}
    vibrate(6);closeModal();onPick(id);
  });
  $('#avNo').onclick=closeModal;
  if(name)bindTabs(name,()=>window.avatarModal(cur,onPick,name));
};
/* Fond appliqué au compteur de chaque joueur */
function applyFonds(){
  if(typeof game==='undefined'||!game||!game.players)return;
  game.players.forEach((p,i)=>{const id=fondOf(p.name),f=id&&FONDS.find(x=>x.id===id);
    document.querySelectorAll(`#board .cell[data-p="${i}"] .inner`).forEach(el=>{
      if(f){el.style.background=`var(--art,none) center/cover no-repeat,${f.bg}`;el.classList.add('fonded')}
      else{el.style.background='';el.classList.remove('fonded')}
    });
  });
}
function applyButtons(){
  if(typeof game==='undefined'||!game||!game.players)return;
  game.players.forEach((p,i)=>{const id=btOf(p.name),b=id&&BTNS.find(x=>x.id===id);
    document.querySelectorAll(`#board .cell[data-p="${i}"] .inner`).forEach(el=>{
      BTNS.forEach(x=>el.classList.remove('pmb-'+x.id));if(b)el.classList.add('pmb-'+id);
      el.querySelectorAll('.zone.minus > span').forEach(sp=>sp.textContent=b?b.g[0]:'−');
      el.querySelectorAll('.zone.plus > span').forEach(sp=>sp.textContent=b?b.g[1]:'+');
    });
  });
}
function applyNames(){
  if(typeof game==='undefined'||!game||!game.players)return;
  game.players.forEach((p,i)=>{const id=nmOf(p.name);
    document.querySelectorAll(`#board .cell[data-p="${i}"] .inner`).forEach(el=>{NAMES.forEach(x=>el.classList.remove('nms-'+x.id));if(id)el.classList.add('nms-'+id)});
  });
}
function applyNums(){
  if(typeof game==='undefined'||!game||!game.players)return;
  game.players.forEach((p,i)=>{const id=nbOf(p.name);
    document.querySelectorAll(`#board .cell[data-p="${i}"] .inner`).forEach(el=>{NUMS.forEach(x=>el.classList.remove('nbs-'+x.id));if(id)el.classList.add('nbs-'+id)});
  });
}
function applyDanger(){
  if(typeof game==='undefined'||!game||!game.players||!DZ[game.tcg])return;
  let ch=false;
  game.players.forEach((p,i)=>{const on=inDanger(game,i);if(on&&!p.dz){p.dz=true;ch=true}
    const fx=on?fxOf(p.name):null;
    document.querySelectorAll(`#board .cell[data-p="${i}"] .inner`).forEach(el=>{FX.forEach(x=>el.classList.remove('dzfx-'+x.id));if(fx)el.classList.add('dzfx-'+fx)});
  });
  if(ch)saveGame();
}
const _cl=window.changeLife;
window.changeLife=function(i,d,k){const before=game&&game.players[i]?game.players[i][k||'life']:0;const r=_cl.apply(this,arguments);try{const ww=endWinner();if(ww>=0)endAnims(ww);else if(game)game.endAnimated=false;}catch(e){}try{applyDanger();const now=game&&game.players[i]?game.players[i][k||'life']:0;animFor(i,now-before,k);soundFor(i,now-before)}catch(e){}return r};
const _rbs=window.resetBoardState;
if(_rbs)window.resetBoardState=function(){const r=_rbs.apply(this,arguments);try{if(game)game.players.forEach(p=>{delete p.dz})}catch(e){}return r};
const _rb=window.renderBoard;
if(_rb)window.renderBoard=function(){const r=_rb.apply(this,arguments);try{applyFonds();applyDanger();applyButtons();applyNums();applyNames()}catch(e){}return r};
/* Victoire enregistrée : infos en plus pour les trophées + annonce des nouveaux trophées */
const _rec=window.recordWin;
if(_rec)window.recordWin=function(w){
  const names=game?game.players.map(p=>p.name):[],before={};names.forEach(n=>before[key(n)]=unlockedFor(n));
  const len=load('cdp_history',[]).length;
  _rec.apply(this,arguments);
  try{endAnims(w)}catch(e){}
  const h=load('cdp_history',[]);
  if(h.length&&(h.length>len||h.length===300)&&h[0]&&!h[0].tcg&&Date.now()-h[0].date<5000){
    const p=game.players[w];h[0].tcg=game.tcg;if(p){h[0].wl=p.life;h[0].ws=p.start}
    h[0].dz=game.players.filter(x=>x.dz).map(x=>x.name);store('cdp_history',h);
  }
  const news=[];
  names.forEach(n=>{const now=unlockedFor(n);now.filter(id=>!before[key(n)].includes(id)).forEach(id=>news.push([n,TROPHIES.find(t=>t.id===id)]))});
  news.forEach(([n,t],i)=>setTimeout(()=>{vibrate(60);toast(`${t.ic} Nouveau trophée pour ${esc(n)} : <b>${esc(t.n)}</b>${t.av?`<br><small>Avatar ${esc((AV.find(a=>a.id===t.av)||{}).name||'')} débloqué !</small>`:''}${t.fond?`<br><small>Fond « ${esc((FONDS.find(f=>f.id===t.fond)||{}).n||'')} » débloqué !</small>`:''}${t.fx?`<br><small>Effet « ${esc((FX.find(x=>x.id===t.fx)||{}).n||'')} » débloqué !</small>`:''}${t.bt?`<br><small>Boutons « ${esc((BTNS.find(x=>x.id===t.bt)||{}).n||'')} » débloqués !</small>`:''}${t.an?`<br><small>Animation « ${esc((ANIMS.find(x=>x.id===t.an)||{}).n||'')} » débloquée !</small>`:''}${t.nb?`<br><small>Chiffres « ${esc((NUMS.find(x=>x.id===t.nb)||{}).n||'')} » débloqués !</small>`:''}${t.nm?`<br><small>Nom « ${esc((NAMES.find(x=>x.id===t.nm)||{}).n||'')} » débloqué !</small>`:''}${t.sn?`<br><small>Son « ${esc((SND[t.sn].find(x=>x.id===t.v)||{}).n||'')} » débloqué !</small>`:''}${t.ew||t.el?`<br><small>Animation de fin « ${esc(((t.ew?ENDW:ENDL).find(x=>x.id===(t.ew||t.el))||{}).n||'')} » débloquée !</small>`:''}`,3400)},2800+i*3600));
};
})();
