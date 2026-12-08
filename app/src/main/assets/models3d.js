/* =====================================================================
   Creeper de Noël en vraie 3D (cubes CSS 3D, textures pixel générées).
   Proportions Minecraft : tête 8×8×8, corps 8×12×4, 4 pattes 4×6×4,
   + bonnet de Père Noël et écharpe à flocon.
   ===================================================================== */
(function(){
"use strict";
/* ---------- Textures pixel (canvas → data URL), aléatoire fixe ---------- */
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const GREENS=['#3c8c2c','#4fa83a','#5dbd45','#6fcf52','#4a9a36','#7fdb60','#3a7d2a','#58b442'];
const pick=a=>a[Math.floor(rnd()*a.length)];
const cache={};
function tex(key,w,h,draw){
  if(cache[key])return cache[key];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  const px=(x,y,col)=>{g.fillStyle=col;g.fillRect(x,y,1,1)};
  draw(px,w,h);return cache[key]=c.toDataURL();
}
const skin=(key,w,h,extra)=>tex(key,w,h,(px)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)px(x,y,pick(GREENS));extra&&extra(px,w,h)});
const FACE=(px)=>{const K='#101010',D='#1c3a14';
  [[1,2],[2,2],[1,3],[2,3],[5,2],[6,2],[5,3],[6,3]].forEach(([x,y])=>px(x,y,K));
  [[3,4],[4,4],[3,5],[4,5],[2,5],[5,5],[2,6],[5,6],[3,6],[4,6],[2,7],[5,7]].forEach(([x,y])=>px(x,y,(y===4?K:D)))};
const feet=(px,w,h)=>{for(let x=0;x<w;x++){px(x,h-1,'#141414');if(rnd()<.6)px(x,h-2,'#1f2a18')}};
const RED=['#c8202a','#b01822','#d8343a','#a31520','#c42630'];
const red=(key,w,h,extra)=>tex(key,w,h,(px)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)px(x,y,pick(RED));extra&&extra(px,w,h)});
const WHITE=['#ffffff','#eef2f7','#e2e8f0','#f7f9fc','#d8dee8'];
const white=(key,w,h)=>tex(key,w,h,(px)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)px(x,y,pick(WHITE))});
const FLAKE=(px,w,h)=>{const cx=Math.floor(w/2),cy=Math.floor(h/2);[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].forEach(([a,b])=>{if(Math.abs(a)+Math.abs(b)<2||rnd()<.7)px(cx+a,cy+b,'#ffffff')})};

/* ---------- Pavé 3D : 6 faces ---------- */
function box(o){/* o:{w,h,d,x,y,z,rx,ry,rz,t:{f,b,l,r,u,dn},cls} en unités pixel Minecraft */
  const u=o.u,W=o.w*u,H=o.h*u,D=o.d*u,f=(t,ww,hh,tr,extra)=>`<i class="fc ${extra||''}" style="width:${ww}px;height:${hh}px;left:${(W-ww)/2}px;top:${(H-hh)/2}px;transform:${tr};${t[0]==='#'||t==='transparent'?'background:'+t:'background-image:url('+t+')'}"></i>`;
  const T=o.t;
  return `<b class="bx ${o.cls||''}" style="width:${W}px;height:${H}px;margin:${-H/2}px 0 0 ${-W/2}px;transform:translate3d(${o.x*u}px,${o.y*u}px,${o.z*u}px) rotateX(${o.rx||0}deg) rotateY(${o.ry||0}deg) rotateZ(${o.rz||0}deg)${o.origin?';transform-origin:'+o.origin:''}">
    ${f(T.f,W,H,`translateZ(${D/2}px)`,'sf')}${f(T.b||T.f,W,H,`rotateY(180deg) translateZ(${D/2}px)`,'sb')}
    ${f(T.r||T.f,D,H,`rotateY(90deg) translateZ(${W/2}px)`,'sr')}${f(T.l||T.r||T.f,D,H,`rotateY(-90deg) translateZ(${W/2}px)`,'sl')}
    ${f(T.u||T.f,W,D,`rotateX(90deg) translateZ(${H/2}px)`,'su')}${f(T.dn||T.u||T.f,W,D,`rotateX(-90deg) translateZ(${H/2}px)`,'sd')}${o.inner||''}</b>`;
}
/* ---------- Modèle ---------- */
function creeper(u){
  const sk=(k,w,h)=>skin('c'+k,w,h);
  const head={f:skin('hf',8,8,FACE),b:sk('hb',8,8),r:sk('hr',8,8),l:sk('hl',8,8),u:sk('hu',8,8),dn:sk('hd',8,8)};
  const body={f:sk('bf',8,12),b:sk('bb',8,12),r:sk('br',4,12),l:sk('bl',4,12),u:sk('bu',8,4),dn:sk('bd',8,4)};
  const leg=k=>({f:skin('lf'+k,4,6,feet),b:skin('lb'+k,4,6,feet),r:skin('lr'+k,4,6,feet),l:skin('ll'+k,4,6,feet),u:sk('lu'+k,4,4),dn:tex('ldn',4,4,px=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++)px(x,y,'#141414')})});
  const R=(k,w,h,e)=>red('r'+k,w,h,e),Wt=k=>white('w'+k,10,3);
  const rbox=(k,w,h,d)=>({f:R(k+'f',w,h),b:R(k+'b',w,h),r:R(k+'r',d,h),l:R(k+'l',d,h),u:R(k+'u',w,d),dn:R(k+'d',w,d)});
  const wbox=(k,w,h,d)=>({f:white(k+'f',w,h),b:white(k+'b',w,h),r:white(k+'r',d,h),l:white(k+'l',d,h),u:white(k+'u',w,d),dn:white(k+'d',w,d)});
  /* repère : y vers le bas, origine au centre du corps ; sol à y=+12 */
  const legs=[[-2,-2,'a'],[2,-2,'b'],[-2,2,'c'],[2,2,'d']].map(([x,z,k],n)=>box({u,w:4,h:6,d:4,x,y:9,z,t:leg(k),cls:'leg lg'+n,origin:'50% 0'})).join('');
  const hat=box({u,w:10,h:2,d:10,x:0,y:-1,z:0,t:wbox('brim',10,2,10)})
    +box({u,w:8,h:3,d:8,x:0,y:-3.5,z:0,t:rbox('h1',8,3,8)})
    +box({u,w:6,h:3,d:6,x:.6,y:-6,z:.6,rz:8,t:rbox('h2',6,3,6)})
    +box({u,w:4,h:3,d:4,x:2.2,y:-8,z:1.4,rz:22,t:rbox('h3',4,3,4)})
    +box({u,w:3,h:3,d:3,x:4.6,y:-8.6,z:2.2,rz:30,t:wbox('pom',3,3,3),cls:'pom'});
  const headG=`<b class="grp head" style="--hy:${-10*u}px;transform:translate3d(0,${-10*u}px,0)">${box({u,w:8,h:8,d:8,x:0,y:0,z:0,t:head})}<b class="grp hat" style="transform:translate3d(0,${-4*u}px,0)">${hat}</b></b>`;
  const scarf=box({u,w:10,h:2,d:6,x:0,y:-5.2,z:0,t:rbox('sc',10,2,6)})
    +box({u,w:3,h:7,d:1,x:2.2,y:-1.3,z:3.3,rx:-6,t:{f:R('tail',3,7,FLAKE),b:R('tailb',3,7),r:R('tailr',1,7),u:R('tailu',3,1)},cls:'tail'});
  const bodyB=box({u,w:8,h:12,d:4,x:0,y:0,z:0,t:body});
  return `<b class="m3">${bodyB}${scarf}${legs}${headG}</b>`;
}
const MODELS={creeper:{units:37,ground:12,build:creeper}};
window.CDP_M3={MODELS,box,tex,skin,red,white,pick,rnd,FLAKE,GREENS,RED,WHITE};
window.cdpModel3d=function(kind,h){
  const M=MODELS[kind];if(!M)return '';
  const u=h/M.units,top=(h*.96-M.ground*u)/h*100;
  return `<div class="fl"><div class="scn"><div class="sp3 m3-${kind}" style="top:${top}%">${M.build(u)}</div></div></div><div class="gs3"></div>`;
};
const css=document.createElement('style');css.textContent=`
.cmp .fl{position:absolute;inset:0}
.cmp .scn{position:absolute;inset:0;perspective:520px;perspective-origin:50% 35%}
.cmp .sp3{position:absolute;left:50%;top:62%;transform-style:preserve-3d}
.cmp .m3{position:absolute;left:0;top:0;transform-style:preserve-3d;animation:c3turn 9s ease-in-out infinite}
.cmp .m3 b{display:block;position:absolute;left:0;top:0;transform-style:preserve-3d}
.cmp .m3 .grp{width:0;height:0}
.cmp .m3 .fc{position:absolute;display:block;background-size:100% 100%;image-rendering:pixelated;image-rendering:crisp-edges;backface-visibility:hidden}
.cmp .m3 .sr,.cmp .m3 .sl{filter:brightness(.78)}.cmp .m3 .sb{filter:brightness(.7)}.cmp .m3 .su{filter:brightness(1.12)}.cmp .m3 .sd{filter:brightness(.5)}
.cmp .m3 .head{animation:c3head 4.5s ease-in-out infinite}
.cmp .m3 .hat{animation:c3hat 4.5s ease-in-out infinite}
.cmp .gs3{position:absolute;left:18%;right:18%;bottom:1%;height:8%;border-radius:50%;background:radial-gradient(#000b,transparent 70%);pointer-events:none}
@keyframes c3turn{0%,100%{transform:rotateX(-14deg) rotateY(-38deg)}50%{transform:rotateX(-14deg) rotateY(38deg)}}
@keyframes c3head{0%,100%{rotate:y 0deg}30%{rotate:y 22deg}70%{rotate:y -18deg}}
@keyframes c3hat{0%,100%{rotate:0deg}50%{rotate:0 0 1 4deg}}
@keyframes c3leg{0%,100%{rotate:1 0 0 26deg}50%{rotate:1 0 0 -26deg}}
/* les pattes marchent quand il bouge */
.cmp:is(.walk,.win,.tap,.heal,.hop2,.spin) :is(.lg0,.lg3,.am1){animation:c3leg .45s ease-in-out infinite}
.cmp:is(.walk,.win,.tap,.heal,.hop2,.spin) :is(.lg1,.lg2,.am0){animation:c3leg .45s ease-in-out infinite reverse}
.cmp.blazeup .fl{animation:cmpGlow 2s ease-in-out}
.cmp.blazeup .rt{animation-duration:.6s!important}
.cmp.win .m3{animation:c3spin 1.6s linear infinite}
/* tour sur lui-même en vraie 3D (au lieu du retournement à plat) */
.cmp.is3d.spin .ci{animation:cmpJump .6s cubic-bezier(.3,.7,.4,1) 2}
.cmp.is3d.spin .m3{animation:c3spin2 1.2s ease-in-out}
@keyframes c3spin2{from{transform:rotateX(-14deg) rotateY(-38deg)}to{transform:rotateX(-14deg) rotateY(682deg)}}
@keyframes c3spin{from{transform:rotateX(-14deg) rotateY(0)}to{transform:rotateX(-14deg) rotateY(360deg)}}
/* éclairs blancs (touché, mèche, explosion) sur le calque .fl : la 3D reste intacte */
.cmp.hurt .fl{animation:cmpFlash .5s steps(2)}
.cmp.fuse .fl{animation:cmpFlash .28s steps(2) 4}
.cmp.xpl .fl{animation:cmpFlash .2s steps(2) 8}
.cmp.sad .fl{filter:grayscale(.55) brightness(.8)}
.cmp.ko .fl{filter:grayscale(.7) brightness(.75)}
.cmp.sad .m3,.cmp.ko .m3{animation:none;transform:rotateX(-14deg) rotateY(-20deg)}
.cmp.sad .m3 .head{animation:none;rotate:x -18deg}
`;document.head.appendChild(css);
})();
