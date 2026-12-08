/* =====================================================================
   Thèmes des écrans de configuration : chaque jeu prend le style
   de son illustration (couleurs, cadres, boutons, titres).
   ===================================================================== */
(function(){
"use strict";
const SERIF="Georgia,'Times New Roman',serif";
const T={
  setupCp:{acc:'#f5e60a',acc2:'#19e3f0',glow:'#ff2fa8',pan:'rgba(8,4,22,.78)',bd:'#19e3f055',on:'rgba(255,47,168,.16)',hd:'#19e3f0',hs:'2px 0 #ff2fa8,-1px 0 #f5e60a88',
    cta:'#f5e60a',ctat:'#0a0414',ctabd:'none',hf:"'Arial Black',Impact,sans-serif",rad:'3px',extra:`
    #setupCp h2{font-style:italic;letter-spacing:3px}
    #setupCp .fmt,#setupCp .toggle,#setupCp .field{border-left:3px solid #19e3f0}
    #setupCp .fmt.on{border-left-color:#ff2fa8}
    #setupCp .fmt.on b{color:#f5e60a;font-style:italic}
    #setupCp .cta{clip-path:polygon(16px 0,100% 0,100% calc(100% - 16px),calc(100% - 16px) 100%,0 100%,0 16px);border-radius:0;font-style:italic;text-transform:uppercase;letter-spacing:2px;box-shadow:none;background:linear-gradient(90deg,#f5e60a 0 92%,#19e3f0 92% 96%,#ff2fa8 96%)}
    #setupCp .note{color:#bfe9f0;border-left:2px solid #ff2fa8;padding-left:9px}
    #setupCp .cpbanner{height:min(17vh,130px)}
    #setupCp .sw{background:#2a1838;box-shadow:inset 0 0 0 1px #19e3f066}#setupCp .sw.on{background:#ff2fa8;box-shadow:0 0 10px #ff2fa8}`},
  setup:{acc:'#e9c46a',acc2:'#f3ead2',glow:'#e9c46a66',pan:'rgba(28,22,14,.78)',bd:'#c9a24a55',on:'rgba(233,196,106,.15)',hd:'#f3ead2',hs:'0 1px 6px #000',
    cta:'linear-gradient(180deg,#f3d68a,#c9962c)',ctat:'#2a1a06',ctabd:'1px solid #fff3c8',hf:SERIF,rad:'10px',extra:`
    #setup h2{font-variant:small-caps;text-transform:none;font-size:17px;letter-spacing:1.5px}
    #setup .fmt b,#setup .cta{font-family:${SERIF}}`},
  setupYgo:{acc:'#ffcf4a',acc2:'#ff5a2a',glow:'#ffb02e77',pan:'rgba(34,10,4,.8)',bd:'#d8282a66',on:'linear-gradient(160deg,rgba(255,207,74,.2),rgba(216,40,42,.22))',hd:'#ffd76a',hs:'0 0 8px #ff7a1a',
    cta:'linear-gradient(180deg,#ffe07a,#e0a020 55%,#b06a10)',ctat:'#2a0e02',ctabd:'2px solid #7a1a0a',hf:"'Arial Black',Impact,sans-serif",rad:'6px',extra:`
    #setupYgo .fmt.on b{color:#ffcf4a}
    #setupYgo .cta{text-transform:uppercase;letter-spacing:1px}`},
  setupSw:{acc:'#5ec2ff',acc2:'#e8333a',glow:'#5ec2ff88',pan:'rgba(4,10,26,.8)',bd:'#5ec2ff40',on:'rgba(94,194,255,.14)',hd:'#cfe8ff',hs:'0 0 8px #2a7fd6',
    cta:'linear-gradient(180deg,#8fd6ff,#2a7fd6)',ctat:'#fff',ctabd:'1px solid #cfeeff',hf:"'Arial Black',Arial,sans-serif",rad:'8px',extra:`
    #setupSw h2{letter-spacing:4px}
    #setupSw .cta{text-transform:uppercase;letter-spacing:3px;text-shadow:0 0 8px #fff8}
    #setupSw .histbtn{background:rgba(4,10,26,.8);border:1px solid #5ec2ff40}`},
  setupLor:{acc:'#f3d27a',acc2:'#b78cff',glow:'#f3d27a77',pan:'rgba(26,14,56,.78)',bd:'#b78cff55',on:'linear-gradient(160deg,rgba(243,210,122,.2),rgba(122,76,220,.25))',hd:'#f6e2a8',hs:'0 0 10px #b78cff',
    cta:'linear-gradient(180deg,#fbe7a8,#d8a83a)',ctat:'#24104a',ctabd:'1px solid #fff6d8',hf:SERIF,rad:'16px',extra:`
    #setupLor h2{font-variant:small-caps;text-transform:none;font-size:17px;letter-spacing:1.5px}
    #setupLor .chip.on,#setupLor .fmt.on b{color:#f3d27a}
    #setupLor .cta{font-family:${SERIF}}`},
  setupFab:{acc:'#e6b04a',acc2:'#d6283a',glow:'#d6283a88',pan:'rgba(30,12,10,.8)',bd:'#e6b04a44',on:'linear-gradient(160deg,rgba(214,40,58,.3),rgba(90,14,20,.4))',hd:'#f0cf8a',hs:'0 1px 6px #000',
    cta:'linear-gradient(180deg,#e2384a,#8e1420)',ctat:'#fff3dc',ctabd:'2px solid #e6b04a',hf:SERIF,rad:'6px',extra:`
    #setupFab h2{font-variant:small-caps;text-transform:none;font-size:17px;letter-spacing:1.5px}
    #setupFab .fmt.on b{color:#f0cf8a}
    #setupFab .cta{font-family:${SERIF};letter-spacing:1px}`},
  setupNaruto:{acc:'#ff8a1a',acc2:'#ff6fae',glow:'#ff8a1a88',pan:'rgba(36,12,10,.78)',bd:'#ff8a1a44',on:'linear-gradient(160deg,rgba(255,138,26,.22),rgba(255,111,174,.18))',hd:'#ffc08a',hs:'0 0 8px #d2241a',
    cta:'linear-gradient(180deg,#ffa43a,#e0441a)',ctat:'#fff',ctabd:'2px solid #2a0a06',hf:"'Arial Black',Impact,sans-serif",rad:'10px',extra:`
    #setupNaruto h2{font-style:italic;letter-spacing:2px}
    #setupNaruto .fmt.on b{color:#ffb35a}
    #setupNaruto .cta{font-style:italic;text-transform:uppercase;letter-spacing:1px;text-shadow:2px 2px 0 #2a0a06}`},
  setupRb:{acc:'#f2c04a',acc2:'#3fd0d8',glow:'#3fd0d888',pan:'rgba(16,14,44,.78)',bd:'#3fd0d84a',on:'linear-gradient(160deg,rgba(242,192,74,.2),rgba(63,208,216,.2))',hd:'#ffe3a0',hs:'0 0 8px #3fd0d8',
    cta:'linear-gradient(180deg,#ffd970,#d89420)',ctat:'#1a1040',ctabd:'1px solid #9ff5f8',hf:"'Arial Black',Arial,sans-serif",rad:'12px',extra:`
    #setupRb .chip.on,#setupRb .fmt.on b{color:#f2c04a}
    #setupRb .cta{text-transform:uppercase;letter-spacing:2px}`}
};
let css='';
Object.entries(T).forEach(([id,t])=>{const S='#'+id;css+=`
${S} h2{color:${t.hd};font-family:${t.hf};text-shadow:${t.hs};font-weight:800}
${S} .fmt,${S} .chip,${S} .toggle,${S} .field{background:${t.pan};border:1px solid ${t.bd};border-radius:${t.rad};-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}
${S} .fmt.on,${S} .chip.on{border-color:${t.acc};background:${t.on};box-shadow:0 0 0 1px ${t.acc},0 0 16px ${t.glow}}
${S} .chip.on{color:${t.acc}}
${S} .fmt small,${S} .toggle small{color:#ffffffa8!important}
${S} .field:focus{border-color:${t.acc};box-shadow:0 0 12px ${t.glow}}
${S} .field::placeholder{color:#ffffff70}
${S} .sw.on{background:${t.acc};box-shadow:0 0 10px ${t.glow}}
${S} .note{color:#ffffffb8;text-shadow:0 1px 3px #000}
${S} .back{background:${t.pan};border:1px solid ${t.bd};color:${t.acc}}
${S} .avbtn{box-shadow:0 0 12px ${t.glow}}
${S} .cta{background:${t.cta};color:${t.ctat};border:${t.ctabd};border-radius:${t.rad};font-family:${t.hf};box-shadow:0 0 20px ${t.glow},0 8px 24px #000a}
${t.extra||''}`});
const c=document.createElement('style');c.textContent=css;document.head.appendChild(c);
})();
