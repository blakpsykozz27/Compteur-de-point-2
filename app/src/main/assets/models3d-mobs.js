/* =====================================================================
   Compagnons Minecraft en 3D : zombie, Enderman, cochon lutin, renne, Blaze.
   Repère : origine au sol, y vers le haut négatif, z vers l'avant (le visage).
   ===================================================================== */
(function(){
"use strict";
const L=window.CDP_M3;if(!L)return;
const {MODELS,box,pick,rnd,FLAKE,RED,WHITE}=L;
/* clés de textures préfixées : évite de récupérer celles du Creeper (même nom = même image en cache) */
const tex=(k,w,h,draw)=>L.tex('mob_'+k,w,h,draw);
/* ---------- textures ---------- */
const noise=(key,w,h,pal,extra)=>tex(key,w,h,(px)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)px(x,y,pick(pal));extra&&extra(px,w,h)});
const six=(k,w,h,d,pal,ex)=>({f:noise(k+'f',w,h,pal,ex&&ex.f),b:noise(k+'b',w,h,pal,ex&&ex.b),r:noise(k+'r',d,h,pal,ex&&ex.s),l:noise(k+'l',d,h,pal,ex&&ex.s),u:noise(k+'u',w,d,pal,ex&&ex.u),dn:noise(k+'d',w,d,pal,ex&&ex.dn)});
const P={
  zskin:['#4f7a34','#5c8a3c','#6a9a44','#4a7030','#567f36'],shirt:['#e9dfc8','#ddd2b8','#f2ead6','#cfc3a6'],pants:['#6b4526','#5d3c20','#7a5230','#4f331b'],
  ender:['#161018','#1d1420','#120c14','#241a28','#1a121c'],pig:['#f2a3a3','#eb9696','#f5b0ae','#e48c8c'],pigd:['#d47c7c','#c96f70'],
  elf:['#2f8a2a','#3a9c32','#267a22','#44a83a'],cow:['#7a4524','#6b3a1e','#86502c','#5e331a'],gold:['#f6c427','#e9b21c','#ffd54a'],
  bhead:['#2a1a0c','#33200f','#22150a','#3a2412'],ice:['#bfe8ff','#9fd8ff','#d9f2ff','#8ccaf5'],brown:['#6b4224','#7a4e2a','#5c381e'],
  red:RED,white:WHITE,green:['#2e7d2a','#3a9234','#256b22'],dark:['#1c1c1c','#262626','#141414']
};
const darkBottom=(n,col)=>(px,w,h)=>{for(let y=h-n;y<h;y++)for(let x=0;x<w;x++)px(x,y,col||pick(P.dark))};
const flakeBig=(px,w,h)=>{const cx=Math.floor(w/2),cy=Math.floor(h/2),W='#ffffff';
  for(let k=-3;k<=3;k++){px(cx+k,cy,W);px(cx,cy+k,W);px(cx+k,cy+k,W);px(cx+k,cy-k,W)}
  [[-3,-1],[-3,1],[3,-1],[3,1],[-1,-3],[1,-3],[-1,3],[1,3]].forEach(([a,b])=>px(cx+a,cy+b,W))};
/* chapeau de Père Noël (posé sur le dessus d'une tête de 8) */
function santaHat(u,k){
  const rb=(n,w,h,d)=>six(k+n,w,h,d,P.red),wb=(n,w,h,d)=>six(k+n,w,h,d,P.white);
  return box({u,w:10,h:2,d:10,x:0,y:-1,z:0,t:wb('br',10,2,10)})+box({u,w:8,h:3,d:8,x:0,y:-3.5,z:0,t:rb('a',8,3,8)})
    +box({u,w:6,h:3,d:6,x:-.6,y:-6,z:-.6,rz:-8,t:rb('b',6,3,6)})+box({u,w:4,h:3,d:4,x:-2.2,y:-8,z:-1.4,rz:-22,t:rb('c',4,3,4)})
    +box({u,w:3,h:3,d:3,x:-4.6,y:-8.6,z:-2.2,rz:-30,t:wb('p',3,3,3)});
}
const grp=(cls,x,y,z,inner,extra)=>`<b class="grp ${cls}" style="${cls.includes('head')?`--hy:${y}px;`:''}translate:${x}px ${y}px ${z}px${extra?';transform:'+extra.trim():''}">${inner}</b>`;
const scarf=(u,k,y,w,d,tx,ty,tz)=>box({u,w,h:2,d,x:0,y,z:0,t:six(k+'r',w,2,d,P.red)})
  +box({u,w:3,h:7,d:1,x:tx,y:ty,z:tz,rx:-6,t:{f:tex(k+'tf',3,7,(px)=>{for(let y=0;y<7;y++)for(let x=0;x<3;x++)px(x,y,pick(P.red));FLAKE(px,3,7);for(let x=0;x<3;x++)px(x,6,'#8a1018')}),b:'#a31520',r:'#a31520',u:'#b01822'}});
const light=(u,x,y,z,c)=>box({u,w:.9,h:1.1,d:.9,x,y,z,t:{f:c,b:c,r:c,l:c,u:'#222',dn:c},cls:'lite'});

/* ---------- ZOMBIE ---------- */
function zombie(u){
  const face=(px)=>{for(let x=0;x<8;x++){px(x,3,'#141414');px(x,4,'#141414')}px(1,3,'#4a4a4a');px(5,3,'#4a4a4a');px(3,6,'#2f4a1f');px(4,6,'#2f4a1f')};
  const head={f:noise('zhf',8,8,P.zskin,face),b:noise('zhb',8,8,P.zskin),r:noise('zhr',8,8,P.zskin,(px)=>{px(0,3,'#141414');px(1,3,'#141414')}),l:noise('zhl',8,8,P.zskin,(px)=>{px(6,3,'#141414');px(7,3,'#141414')}),u:noise('zhu',8,8,P.zskin),dn:noise('zhd',8,8,P.zskin)};
  const torn=(px,w,h)=>{for(let x=0;x<w;x++){const n=Math.floor(rnd()*3);for(let y=h-n;y<h;y++)px(x,y,pick(P.zskin))}};
  const body=six('zb',8,12,4,P.shirt,{f:torn,b:torn,s:torn});
  const pants=(px,w,h)=>{for(let k=0;k<3;k++)px(Math.floor(rnd()*w),Math.floor(rnd()*(h-3)),pick(P.zskin));darkBottom(2,'#2a1d12')(px,w,h)};
  const leg=k=>six('zl'+k,4,12,4,P.pants,{f:pants,b:pants,s:pants,dn:darkBottom(4,'#2a1d12')});
  const sleeve=(px,w,h)=>{for(let y=0;y<4;y++)for(let x=0;x<w;x++)px(x,y,pick(P.shirt))};
  const arm=k=>six('za'+k,4,12,4,P.zskin,{f:sleeve,b:sleeve,s:sleeve});
  const legs=[[-2,'lg0'],[2,'lg1']].map(([x,c])=>box({u,w:4,h:12,d:4,x,y:-6,z:0,t:leg(c),cls:'leg '+c,origin:'50% 0'})).join('');
  const arms=[[-6,'am0'],[6,'am1']].map(([x,c])=>grp('',x*u,-24*u,0,box({u,w:4,h:12,d:4,x:0,y:6,z:0,t:arm(c),cls:'arm '+c,origin:'50% 0',rx:88}))).join('');
  const lights=[[-3,-21,'#ff3b3b'],[-1,-19,'#3bff6a'],[1.5,-17.5,'#3ba0ff'],[3,-15,'#ffd23b'],[-2.5,-15,'#ff8a3b'],[0,-13.5,'#d23bff']].map(([x,y,c])=>light(u,x,y,2.3,c)).join('');
  const headG=grp('head',0,-28*u,0,box({u,w:8,h:8,d:8,x:0,y:0,z:0,t:head})+grp('hat',0,-4*u,0,santaHat(u,'zh')));
  return `<b class="m3">${legs}${box({u,w:8,h:12,d:4,x:0,y:-18,z:0,t:body})}${scarf(u,'zs',-24.6,10,6,1.6,-20.6,3.1)}${lights}${arms}${headG}</b>`;
}
/* ---------- ENDERMAN ---------- */
function ender(u){
  const eyes=(px)=>{[0,1,2,5,6,7].forEach(x=>px(x,4,'#c42ee8'));px(1,4,'#f6a6ff');px(6,4,'#f6a6ff');[0,1,2,5,6,7].forEach(x=>px(x,5,'#4a1258'))};
  const head={f:noise('ehf',8,8,P.ender,eyes),b:noise('ehb',8,8,P.ender),r:noise('ehr',8,8,P.ender),l:noise('ehl',8,8,P.ender),u:noise('ehu',8,8,P.ender),dn:noise('ehd',8,8,P.ender)};
  const limb=k=>six('el'+k,2,30,2,P.ender);
  const legs=[[-2,'lg0'],[2,'lg1']].map(([x,c])=>box({u,w:2,h:30,d:2,x,y:-15,z:0,t:limb(c),cls:'leg '+c,origin:'50% 0'})).join('');
  const arms=[[-5,'am0'],[5,'am1']].map(([x,c])=>box({u,w:2,h:30,d:2,x,y:-27,z:.6,t:limb('a'+c),cls:'arm '+c,origin:'50% 0'})).join('');
  const capeT=(k,w,h,ex)=>noise(k,w,h,P.red,ex);
  const cape=box({u,w:12,h:26,d:1,x:0,y:-29,z:-2.8,t:{f:'#8a1018',b:capeT('ecb',12,26,flakeBig),r:'#a31520',u:'#a31520'}})
    +[-1,1].map(s=>box({u,w:6,h:26,d:1,x:s*6.3,y:-29,z:0,ry:90,t:{f:capeT('ecs'+s,6,26,(px)=>{if(s>0)FLAKE(px,6,14)}),b:'#8a1018',r:'#a31520',u:'#a31520'}})
      +box({u,w:3,h:26,d:1,x:s*4.8,y:-29,z:2.7,t:{f:capeT('ecf'+s,3,26),b:'#8a1018',r:'#a31520',u:'#a31520'}})
      +box({u,w:1.2,h:26,d:1.4,x:s*3.4,y:-29,z:2.9,t:six('efr'+s,1,26,1,P.white)})).join('')
    +box({u,w:12.6,h:2.2,d:1.6,x:0,y:-16,z:-2.8,t:six('ebt',12,2,2,P.white)})
    +[-1,1].map(s=>box({u,w:6.6,h:2.2,d:1.6,x:s*6.3,y:-16,z:0,ry:90,t:six('est'+s,6,2,2,P.white)})+box({u,w:3.4,h:2.2,d:1.6,x:s*4.8,y:-16,z:2.8,t:six('eft'+s,3,2,2,P.white)})).join('');
  const collar=box({u,w:12,h:2.4,d:7,x:0,y:-41.6,z:0,t:six('eco',12,2,7,P.white)})+box({u,w:2,h:2,d:.6,x:0,y:-41.6,z:3.6,t:six('ebk',2,2,1,P.gold)});
  const headG=grp('head',0,-46*u,0,box({u,w:8,h:8,d:8,x:0,y:0,z:0,t:head})+grp('hat',0,-4*u,0,santaHat(u,'eh')));
  return `<b class="m3">${legs}${box({u,w:8,h:12,d:4,x:0,y:-36,z:0,t:six('eb',8,12,4,P.ender)})}${arms}${cape}${collar}${headG}</b>`;
}
/* ---------- COCHON LUTIN ---------- */
function cochon(u){
  const face=(px)=>{px(1,3,'#ffffff');px(2,3,'#141414');px(5,3,'#141414');px(6,3,'#ffffff')};
  const head={f:noise('phf',8,8,P.pig,face),b:noise('phb',8,8,P.pig),r:noise('phr',8,8,P.pig),l:noise('phl',8,8,P.pig),u:noise('phu',8,8,P.pig),dn:noise('phd',8,8,P.pig)};
  const snout={f:noise('psn',4,3,P.pigd,(px)=>{px(0,1,'#8a4646');px(3,1,'#8a4646')}),b:'#c96f70',r:'#c96f70',u:'#d47c7c',dn:'#b86262'};
  const leg=k=>six('pl'+k,4,6,4,P.pig,{f:darkBottom(1,'#6b3e2a'),b:darkBottom(1,'#6b3e2a'),s:darkBottom(1,'#6b3e2a'),dn:darkBottom(4,'#6b3e2a')});
  const legs=[[-3,5,'lg0'],[3,5,'lg1'],[-3,-5,'lg2'],[3,-5,'lg3']].map(([x,z,c])=>box({u,w:4,h:6,d:4,x,y:-3,z,t:leg(c),cls:'leg '+c,origin:'50% 0'})).join('');
  const zig=(px,w,h)=>{for(let x=0;x<w;x++){const t=(x%3===1)?0:1;for(let y=0;y<h;y++)px(x,y,y<t?'transparent':pick(P.red))}};
  const elfHat=box({u,w:9,h:2,d:9,x:0,y:-1,z:0,t:six('pzb',9,2,9,P.red,{f:zig,b:zig,s:zig})})
    +box({u,w:7,h:3,d:7,x:0,y:-3.5,z:0,t:six('pea',7,3,7,P.elf)})+box({u,w:5,h:3,d:5,x:.8,y:-6,z:-.4,rz:14,t:six('peb',5,3,5,P.elf)})
    +box({u,w:3,h:3,d:3,x:2.8,y:-7.6,z:-.8,rz:34,t:six('pec',3,3,3,P.elf)})+box({u,w:2.2,h:2.2,d:2.2,x:5,y:-6.8,z:-1,rz:20,t:six('pbl',2,2,2,P.gold)});
  const headG=grp('head',0,-14.5*u,11*u,box({u,w:8,h:8,d:8,x:0,y:0,z:0,t:head})+box({u,w:4,h:3,d:1,x:0,y:1.5,z:4.5,t:snout})+grp('hat',0,-4*u,0,elfHat),' scale3d(1.45,1.45,1.45)');
  const tunic=box({u,w:11,h:6,d:9,x:0,y:-11,z:3.5,t:six('ptu',11,6,9,P.elf,{f:(px,w,h)=>{for(let x=0;x<w;x++)px(x,h-1,pick(P.red))},s:(px,w,h)=>{for(let x=0;x<w;x++)px(x,h-1,pick(P.red))}})})
    +box({u,w:11.4,h:1.2,d:9.4,x:0,y:-9,z:3.5,t:six('pbe',11,1,9,P.brown)})
    +box({u,w:11.6,h:1.6,d:9.6,x:0,y:-14.2,z:3.5,t:six('pco',11,2,9,P.red,{f:zig,s:zig})})
    +[-4,4].map(x=>box({u,w:1.4,h:1.4,d:1.4,x,y:-13,z:8.4,t:six('pbe'+x,1,1,1,P.gold)})).join('');
  const tail=box({u,w:1.5,h:1.5,d:1.5,x:0,y:-11,z:-8.6,t:six('pta',2,2,2,P.pigd)});
  return `<b class="m3">${legs}${box({u,w:10,h:8,d:16,x:0,y:-10,z:0,t:six('pb',10,8,16,P.pig)})}${tunic}${tail}${headG}</b>`;
}
/* ---------- RENNE (vache) ---------- */
function vache(u){
  const patches=(px,w,h)=>{for(let k=0;k<Math.max(2,w*h/30);k++){const x0=Math.floor(rnd()*w),y0=Math.floor(rnd()*h),s=1+Math.floor(rnd()*3);for(let y=y0;y<Math.min(h,y0+s);y++)for(let x=x0;x<Math.min(w,x0+s+1);x++)px(x,y,pick(['#efe7e0','#e2d8cf']))}};
  const face=(px)=>{for(let y=0;y<3;y++){px(3,y,'#efe7e0');px(4,y,'#efe7e0')}px(1,3,'#ffffff');px(2,3,'#141414');px(5,3,'#141414');px(6,3,'#ffffff');for(let x=1;x<7;x++)px(x,2,x===3||x===4?'#efe7e0':pick(P.cow))};
  const head={f:noise('chf',8,8,P.cow,face),b:noise('chb',8,8,P.cow),r:noise('chr',6,8,P.cow,patches),l:noise('chl',6,8,P.cow),u:noise('chu',8,6,P.cow),dn:noise('chd',8,6,P.cow)};
  const muzzle={f:noise('cmz',6,3,['#e8b0a8','#dfa49c'],(px)=>{px(1,1,'#6b3a3a');px(4,1,'#6b3a3a')}),b:'#d89a92',r:'#d89a92',u:'#e8b0a8',dn:'#c98a82'};
  const leg=k=>six('cl'+k,4,12,4,P.cow,{f:(px,w,h)=>{patches(px,w,h-2);darkBottom(2)(px,w,h)},b:darkBottom(2),s:(px,w,h)=>{patches(px,w,h-2);darkBottom(2)(px,w,h)},dn:darkBottom(4)});
  const legs=[[-4,6,'lg0'],[4,6,'lg1'],[-4,-6,'lg2'],[4,-6,'lg3']].map(([x,z,c])=>box({u,w:4,h:12,d:4,x,y:-6,z,t:leg(c),cls:'leg '+c,origin:'50% 0'})).join('');
  const body=six('cb',12,10,18,P.cow,{f:patches,b:patches,s:patches});
  const drip=(px,w,h)=>{for(let x=0;x<w;x++){const n=rnd()<.5?h:Math.floor(rnd()*h);for(let y=n;y<h;y++)px(x,y,'transparent')}};
  const snow=box({u,w:12.4,h:1.2,d:18.4,x:0,y:-22.4,z:0,t:six('csn',12,1,18,P.white)})+[-1,1].map(sx=>box({u,w:.3,h:2.4,d:18.4,x:sx*6.2,y:-21.2,z:0,ry:0,t:{f:'transparent',b:'transparent',r:tex('cdr'+sx,18,3,(px,w,h)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)px(x,y,pick(P.white));drip(px,w,h)}),l:tex('cdl'+sx,18,3,(px,w,h)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)px(x,y,pick(P.white));drip(px,w,h)}),u:'transparent',dn:'transparent'}})).join('');
  const ant=s=>{const b=(w,h,d,x,y,z,k)=>box({u,w,h,d,x:s*x,y,z,t:six('ca'+k+s,w,h,d,P.brown)});
    const cap=(x,y,k)=>box({u,w:2.2,h:1,d:2.2,x:s*x,y,z:0,t:six('cc'+k+s,2,1,2,P.white)});
    const lan=(x,y)=>box({u,w:1.6,h:2.4,d:1.6,x:s*x,y,z:0,t:{f:'#ffcf4a',b:'#ffcf4a',r:'#ffb52a',l:'#ffb52a',u:'#3a2a1a',dn:'#3a2a1a'},cls:'lite'});
    return b(2,4,2,2.5,-6,0,'a')+b(6,2,2,5,-9,0,'b')+b(2,3,2,7,-11.5,0,'c')+b(2,3,2,4,-11.5,0,'d')+cap(7,-13.5,'e')+cap(4,-13.5,'f')+lan(8,-6.6)
      +light(u,s*5.5,-10.4,1.2,'#ffe27a')+light(u,s*3.5,-10.4,1.2,'#ffe27a')+light(u,s*7.5,-9.6,1.2,'#ffe27a')};
  const holly=box({u,w:2.4,h:1,d:1.6,x:-2.2,y:-4.6,z:1.6,t:six('cho',2,1,2,P.green)})+[[-2.6,-5.3],[-1.6,-5.4],[-2.1,-6]].map(([x,y],i)=>box({u,w:.9,h:.9,d:.9,x,y,z:2.2,t:{f:'#d8242a',b:'#d8242a',r:'#b81c22',l:'#b81c22',u:'#ff4a4a',dn:'#a01418'}})).join('');
  const headG=grp('head',0,-24.5*u,13.5*u,box({u,w:8,h:8,d:6,x:0,y:0,z:0,t:head})+box({u,w:6,h:3,d:1,x:0,y:2,z:3.5,t:muzzle})
    +[-1,1].map(s=>box({u,w:2,h:1.2,d:1,x:s*5,y:-2.6,z:0,t:six('cer'+s,2,1,1,P.cow)})).join('')+ant(-1)+ant(1)+holly,' scale3d(1.5,1.5,1.5)');
  const plaid=(px,w,h)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)px(x,y,(x%3===0||y%3===0)?'#8a1018':pick(P.red))};
  const scarfC=box({u,w:10,h:3,d:5,x:0,y:-19.5,z:9.2,t:six('csc',10,3,5,P.red,{f:plaid,s:plaid,b:plaid})})
    +[-1,1].map(sx=>box({u,w:3,h:8,d:1,x:sx*2.6,y:-14.5,z:11.9,rz:sx*-4,t:{f:tex('cst'+sx,3,8,(px)=>{plaid(px,3,8);FLAKE(px,3,8);for(let x=0;x<3;x++)px(x,7,'#f2e8e0')}),b:'#8a1018',r:'#a31520',u:'#a31520'}})).join('')
    +box({u,w:2.6,h:2.6,d:2.2,x:-1.2,y:-16.4,z:12,t:six('cbl',3,3,2,P.gold)});
  return `<b class="m3">${legs}${box({u,w:12,h:10,d:18,x:0,y:-17,z:0,t:body})}${snow}${scarfC}${headG}</b>`;
}
/* ---------- BLAZE GIVRÉ ---------- */
function blaze(u){
  const eyes=(px)=>{[[1,3],[2,3],[1,4],[2,4],[5,3],[6,3],[5,4],[6,4]].forEach(([x,y])=>px(x,y,'#ffd23b'));px(1,3,'#fff3a0');px(5,3,'#fff3a0')};
  const head={f:noise('bhf',8,8,P.bhead,eyes),b:noise('bhb',8,8,P.bhead),r:noise('bhr',8,8,P.bhead),l:noise('bhl',8,8,P.bhead),u:noise('bhu',8,8,P.bhead),dn:noise('bhd',8,8,P.bhead)};
  const rodT=k=>{const g=(px,w,h)=>{const C=['#fff0a0','#ffe46a','#ffd23b','#ffc02a','#ffa81e','#f59a1a','#ef8a14','#e57a10'];for(let y=0;y<h;y++)for(let x=0;x<w;x++)px(x,y,C[Math.min(C.length-1,y)])};
    const t=tex('brt',2,8,g);return {f:t,b:t,r:t,l:t,u:'#fff0a0',dn:'#e57a10'}};
  const rod=(k)=>box({u,w:2,h:8,d:2,x:0,y:0,z:0,t:rodT(k)})+box({u,w:2.6,h:1,d:2.6,x:0,y:-4.4,z:0,t:six('bsc',2,1,2,P.white)})+box({u,w:.9,h:2.6,d:.9,x:.4,y:5.2,z:.3,t:six('bic',1,2,1,P.ice)});
  const tier=(n,r,y,cls,off)=>`<b class="grp rt ${cls}" style="translate:0 ${y*u}px 0">${Array.from({length:n},(_,k)=>`<b class="grp" style="transform:rotateY(${k*360/n+off}deg) translateZ(${r*u}px)">${rod(cls+k)}</b>`).join('')}</b>`;
  const crown=box({u,w:10,h:2.4,d:10,x:0,y:-5.2,z:0,t:six('bcr',10,2,10,P.white)})
    +[[-4,4],[0,4.4],[4,4],[4.4,0],[-4.4,0],[-4,-4],[0,-4.4],[4,-4]].map(([x,z],i)=>box({u,w:1,h:2.2,d:1,x,y:-3,z,t:six('bic'+i,1,2,1,P.ice)})).join('')
    +[[0,-9,0,2.2,5,0],[-2.6,-8,1.2,1.6,4,-14],[2.6,-8,1.2,1.6,4,14],[0,-8,-2.6,1.6,4,8],[-1.4,-7.4,-1.8,1.3,3,-24],[1.6,-7.6,2.4,1.3,3,22]].map(([x,y,z,w,h,rz],i)=>box({u,w,h,d:w,x,y,z,ry:45,rz,t:six('bcy'+i,2,5,2,P.ice),cls:'ice'})).join('');
  const headG=grp('head',0,-24*u,0,box({u,w:8,h:8,d:8,x:0,y:0,z:0,t:head})+crown);
  const embers=Array.from({length:6},(_,k)=>`<b class="emb" style="transform:translate3d(${(rnd()*6-3)*u}px,${-8*u}px,${(rnd()*6-3)*u}px);animation-delay:${(k*.35).toFixed(2)}s;--fall:${(7*u).toFixed(1)}px">${box({u,w:1,h:1,d:1,x:0,y:0,z:0,t:{f:'#ffd23b',b:'#ffd23b',r:'#ffb52a',l:'#ffb52a',u:'#fff0a0',dn:'#ffb52a'}})}</b>`).join('');
  return `<b class="m3"><b class="grp flo">${tier(4,6.4,-21,'rt1',0)}${tier(4,5,-13,'rt2',45)}${tier(3,3.2,-6,'rt3',20)}${scarf(u,'bs',-19.4,10,8,1.6,-15.4,4.1)}${headG}${embers}</b></b>`;
}
/* ---------- CHAT SAUVETEUR : chibi assis (grosse tête, casque rond, petites pattes) ---------- */
function chat(u){
  const W=['#ffffff','#f6f6f8','#ededf1'],G=['#7c7c84','#8c8c94','#6e6e76'];
  const tabby=(k,w,h,every,dens)=>tex(k,w,h,(px)=>{for(let y=0;y<h;y++){const st=(y%(every||3)===0);for(let x=0;x<w;x++)px(x,y,st&&rnd()<(dens||.9)?pick(G):pick(W))}});
  const whiteT=(k,w,h,ex)=>noise(k,w,h,W,ex);
  const FUR='#f6f6f8',FURS='#e4e4ea',PINK='#f2a0ac';
  /* visage 10×9 : joues rayées, grands yeux marron, petit nez, bouche ouverte qui sourit */
  const face=(px)=>{
    [[0,3],[0,5],[9,3],[9,5],[1,4],[8,4]].forEach(([x,y])=>px(x,y,pick(G)));
    [[2,3],[3,3],[2,4],[3,4],[2,5],[3,5],[6,3],[7,3],[6,4],[7,4],[6,5],[7,5]].forEach(([x,y])=>px(x,y,'#8a5420'));
    px(2,3,'#ffffff');px(6,3,'#ffffff');px(3,5,'#4a2a0e');px(7,5,'#4a2a0e');px(3,4,'#6a3c14');px(7,4,'#6a3c14');
    px(4,5,'#f08a9a');px(5,5,'#f08a9a');
    px(3,6,'#5a5a62');px(6,6,'#5a5a62');px(4,6,'#c8485a');px(5,6,'#c8485a');px(4,7,'#ef7f8e');px(5,7,'#ef7f8e');
    px(1,6,'#f7c9d0');px(8,6,'#f7c9d0')};
  const head={f:whiteT('ch2f',10,9,face),b:tabby('ch2b',10,9,2),r:tabby('ch2r',9,9,3,.7),l:tabby('ch2l',9,9,3,.7),u:tabby('ch2u',10,9,2),dn:whiteT('ch2d',10,9)};
  const Y=['#f6c62a','#e9b81e','#ffd23f','#f0bd22'],GR='#3f7a1e';
  const yN=(k,w,h)=>noise(k,w,h,Y);
  const bandT=k=>tex(k,11,2,(px)=>{for(let x=0;x<11;x++){px(x,0,pick(Y));px(x,1,GR)}});
  const crossT=tex('cy2c',10,2,(px)=>{for(let y=0;y<2;y++)for(let x=0;x<10;x++)px(x,y,pick(Y));px(4,0,GR);px(5,0,GR);px(3,1,GR);px(4,1,GR);px(5,1,GR);px(6,1,GR)});
  const crossT2=tex('cy2d',8,2,(px)=>{for(let y=0;y<2;y++)for(let x=0;x<8;x++)px(x,y,pick(Y));px(3,1,GR);px(4,1,GR)});
  const yb=(k,w,h,d,f)=>({f:f||yN(k+'f',w,h),b:yN(k+'b',w,h),r:yN(k+'r',d,h),l:yN(k+'l',d,h),u:yN(k+'u',w,d),dn:'#b8901a'});
  const helmet=box({u,w:11.6,h:1,d:10.8,x:0,y:-2.5,z:.6,t:yb('cyA',11,1,10)})
    +box({u,w:10.8,h:1.8,d:9.8,x:0,y:-3.9,z:.1,t:{f:bandT('cyB'),b:bandT('cyB2'),r:bandT('cyB3'),l:bandT('cyB4'),u:yN('cyBu',10,9),dn:'#b8901a'}})
    +box({u,w:9.8,h:1.6,d:8.8,x:0,y:-5.6,z:0,t:yb('cyC',10,2,9,crossT)})
    +box({u,w:7.8,h:1.2,d:6.8,x:0,y:-7,z:0,t:yb('cyD',8,2,7,crossT2)})
    +box({u,w:5,h:.8,d:4.2,x:0,y:-8,z:0,t:yb('cyE',5,1,4)});
  const earT=tex('cer2',3,3,(px)=>{for(let y=0;y<3;y++)for(let x=0;x<3;x++)px(x,y,(x===1&&y>0)?PINK:FUR);px(1,1,'#f7b8c2')});
  const ears=[-1,1].map(s=>box({u,w:2.8,h:3.2,d:1.4,x:s*3.7,y:-7.6,z:-.6,rz:s*16,t:{f:earT,b:FURS,r:FURS,l:FURS,u:FUR,dn:FURS}})).join('');
  const strap=[-1,1].map(s=>box({u,w:.6,h:4.6,d:.6,x:s*5.2,y:-1.4,z:1.6,t:{f:'#6b4224',b:'#5c381e',r:'#6b4224',l:'#6b4224',u:'#7a4e2a',dn:'#5c381e'}})).join('');
  const whisk=[-1,1].map(s=>[0,1,2].map(i=>box({u,w:2.6,h:.22,d:.22,x:s*6.2,y:1.2+i*.7,z:3.6,rz:s*(8-i*8),t:{f:'#ffffff',b:'#dddddd',r:'#ffffff',u:'#ffffff'}})).join('')).join('');
  const headG=grp('head',0,-12.6*u,1*u,box({u,w:10,h:8.5,d:8.5,x:0,y:0,z:0,t:head})+ears+helmet+strap+whisk);
  /* corps assis */
  const torso=box({u,w:6,h:6.4,d:5.4,x:0,y:-5.2,z:.2,t:{f:whiteT('ct2f',6,6),b:tabby('ct2b',6,6),r:tabby('ct2r',5,6),l:tabby('ct2l',5,6),u:tabby('ct2u',6,5),dn:FUR}});
  const haunch=[-1,1].map(s=>box({u,w:3,h:4.4,d:6,x:s*3.1,y:-2.2,z:-.8,t:{f:tabby('chf'+s,3,4,2),b:tabby('chb'+s,3,4,2),r:tabby('chr'+s,6,4,2),l:tabby('chl'+s,6,4,2),u:tabby('chu'+s,3,6,2),dn:FURS}})).join('');
  const pad=tex('cpd',2,2,(px)=>{px(0,0,PINK);px(1,0,PINK);px(0,1,FUR);px(1,1,PINK)});
  const hfeet=[-1,1].map(s=>box({u,w:2.4,h:1.2,d:2.8,x:s*3.2,y:-.6,z:2.6,t:{f:whiteT('hft'+s,2,1,(px)=>px(0,0,'#f6d0d6')),b:FUR,r:FURS,l:FURS,u:FUR,dn:pad}})).join('');
  const fl=k=>tex('cfl'+k,2,5,(px)=>{for(let y=0;y<5;y++)for(let x=0;x<2;x++)px(x,y,y===1?pick(G):pick(W));px(0,4,'#f6d0d6');px(1,4,'#f6d0d6')});
  const legs=[[-1.5,'lg0'],[1.5,'lg1']].map(([x,c])=>box({u,w:2.2,h:4.6,d:2.2,x,y:-2.3,z:2.8,t:{f:fl(c),b:fl(c+'b'),r:fl(c+'r'),l:fl(c+'l'),u:FUR,dn:pad},cls:'leg '+c,origin:'50% 0'})).join('');
  const collar=box({u,w:6.4,h:1,d:5.8,x:0,y:-8.6,z:.4,t:{f:'#6b4224',b:'#5c381e',r:'#6b4224',l:'#6b4224',u:'#7a4e2a',dn:'#4f331b'}})
    +box({u,w:2,h:2,d:1.8,x:0,y:-7.6,z:3.5,t:{f:tex('cbe2',2,2,(px)=>{px(0,0,'#ffe27a');px(1,0,'#f6c427');px(0,1,'#e9b21c');px(1,1,'#3a2a0a')}),b:'#e9b21c',r:'#e9b21c',l:'#e9b21c',u:'#ffe27a',dn:'#b8901a'}});
  const bagT=tex('cbg2',3,3,(px)=>{for(let y=0;y<3;y++)for(let x=0;x<3;x++)px(x,y,'#7a4e2a');px(1,1,'#f2d8a8');px(0,0,'#f2d8a8');px(2,0,'#f2d8a8');px(1,2,'#5c381e')});
  const bag=box({u,w:1.6,h:3.2,d:3.4,x:4.2,y:-3.6,z:.8,t:{f:'#6b4224',b:'#5c381e',r:bagT,l:'#5c381e',u:'#7a4e2a',dn:'#4f331b'}})
    +box({u,w:1,h:1.6,d:1,x:4.2,y:-5.8,z:1.6,t:{f:'#e8d6a8',b:'#d8c698',r:'#e8d6a8',l:'#e8d6a8',u:'#f2e2b8'}})
    +box({u,w:.6,h:8,d:.6,x:.6,y:-5.4,z:2.9,rz:-36,t:{f:'#6b4224',b:'#5c381e',r:'#6b4224',l:'#6b4224',u:'#7a4e2a'}});
  const tT=k=>tex(k,2,6,(px)=>{for(let y=0;y<6;y++)for(let x=0;x<2;x++)px(x,y,y%2?pick(G):pick(W))});
  const tail=`<b class="grp tail3" style="translate:${-2.2*u}px ${-1.4*u}px ${-3.4*u}px">${box({u,w:1.8,h:4,d:1.8,x:-1,y:-1.2,z:0,rz:30,t:{f:tT('ct3'),b:tT('ct3'),r:tT('ct3'),l:tT('ct3'),u:'#7c7c84',dn:FUR}})+box({u,w:1.8,h:5,d:1.8,x:-2.6,y:-5,z:0,rz:6,t:{f:tT('ct4'),b:tT('ct4'),r:tT('ct4'),l:tT('ct4'),u:FUR,dn:FUR}})}</b>`;
  return `<b class="m3">${haunch}${hfeet}${torso}${legs}${collar}${bag}${tail}${headG}</b>`;
}
/* ---------- DRAGON ROUGE : écailles, ventre crème, ailes qui battent, cornes, queue enroulée, souffle de feu ---------- */
function dragon(u){
  const R=['#b8201c','#c42a20','#a81a18','#d0362a','#9c1614'],C=['#f0d2a0','#e8c48e','#f5dcb0'],H=['#3a2a1e','#4a3624','#2e2016'];
  const scales=(k,w,h)=>tex(k,w,h,(px)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)px(x,y,((x+y*2)%4===0)?'#8a1210':pick(R))});
  const sc=(k,w,h,d,belly)=>({f:scales(k+'f',w,h),b:scales(k+'b',w,h),r:scales(k+'r',d,h),l:scales(k+'l',d,h),u:scales(k+'u',w,d),dn:belly?noise(k+'d',w,d,C):scales(k+'d',w,d)});
  const cream=(k,w,h,d)=>({f:noise(k+'f',w,h,C),b:noise(k+'b',w,h,C),r:noise(k+'r',d,h,C),l:noise(k+'l',d,h,C),u:noise(k+'u',w,d,C),dn:noise(k+'d',w,d,C)});
  const horn=(k,w,h,d)=>({f:noise(k+'f',w,h,H),b:noise(k+'b',w,h,H),r:noise(k+'r',d,h,H),l:noise(k+'l',d,h,H),u:'#5a4630',dn:'#2a1c12'});
  /* pattes : cuisse, jambe, pied griffu */
  const claw=tex('dclaw',4,1,(px)=>{for(let x=0;x<4;x++)px(x,0,x%2?'#e8dcc0':'#2a1c12')});
  const leg=(x,z,k,c)=>`<b class="grp leg ${c}" style="translate:${x*u}px ${-9.8*u}px ${z*u}px">`
    +box({u,w:3,h:6.6,d:3.4,x:0,y:3.3,z:0,t:sc('dt'+k,3,7,3)})+box({u,w:2.2,h:4.2,d:2.4,x:0,y:7.2,z:.3,t:sc('ds'+k,2,4,2)})
    +box({u,w:3,h:1,d:4,x:0,y:9.3,z:.9,t:{f:claw,b:'#8a1210',r:'#a81a18',l:'#a81a18',u:'#b8201c',dn:'#2a1c12'}})+`</b>`;
  const legs=leg(-3,4.5,'a','lg0')+leg(3,4.5,'b','lg1')+leg(-3.2,-4,'c','lg2')+leg(3.2,-4,'d','lg3');
  /* corps, poitrail, ventre */
  const body=box({u,w:7,h:6.4,d:12,x:0,y:-10.2,z:0,t:sc('dbo',7,6,12,true)})+box({u,w:5,h:.8,d:10,x:0,y:-6.9,z:.5,t:cream('dbe',5,1,10)})
    +box({u,w:6,h:6.4,d:4,x:0,y:-11.4,z:6.6,t:{...sc('dch',6,6,4),f:noise('dchf',6,6,C)}});
  /* cou (3 segments qui montent vers l'avant) */
  const neck=box({u,w:4.2,h:4.4,d:4,x:0,y:-15,z:8.6,rx:-22,t:{...sc('dn1',4,4,4),f:noise('dn1f',4,4,C)}})
    +box({u,w:3.8,h:4,d:3.6,x:0,y:-18.4,z:10,rx:-30,t:{...sc('dn2',4,4,4),f:noise('dn2f',4,4,C)}})
    +box({u,w:3.6,h:3.6,d:3.4,x:0,y:-21.4,z:11.2,rx:-14,t:{...sc('dn3',4,4,3),f:noise('dn3f',4,4,C)}});
  /* tête : crâne, museau, mâchoire, yeux jaunes, cornes, crête */
  const eye=(px,w,h)=>{px(1,1,'#ffd23b');px(2,1,'#ffb000');px(1,2,'#1a0a04')};
  const skull={f:scales('dskf',5,4),b:scales('dskb',5,4),r:scales('dskr',5,4).replace?tex('dskr2',5,4,(px)=>{for(let y=0;y<4;y++)for(let x=0;x<5;x++)px(x,y,pick(R));eye(px)}):'',l:tex('dskl2',5,4,(px)=>{for(let y=0;y<4;y++)for(let x=0;x<5;x++)px(x,y,pick(R));px(3,1,'#ffd23b');px(2,1,'#ffb000');px(3,2,'#1a0a04')}),u:scales('dsku',5,5),dn:noise('dskd',5,5,C)};
  const snout={f:tex('dsnf',4,2,(px)=>{for(let y=0;y<2;y++)for(let x=0;x<4;x++)px(x,y,pick(R));px(0,0,'#3a0806');px(3,0,'#3a0806')}),b:'#a81a18',r:scales('dsnr',4,2),l:scales('dsnl',4,2),u:scales('dsnu',4,4),dn:'#8a1210'};
  const teeth=tex('dteeth',4,1,(px)=>{for(let x=0;x<4;x++)px(x,0,x%2?'#fff6e0':'#e8dcc0')});
  const jaw=box({u,w:3.4,h:1,d:3.8,x:0,y:2.3,z:3.4,t:{f:teeth,b:'#e8c48e',r:noise('djr',4,1,C),l:noise('djl',4,1,C),u:'#8a1210',dn:noise('djd',3,4,C)},cls:'jaw'});
  const horns=[-1,1].map(s=>box({u,w:1,h:1,d:5.4,x:s*1.7,y:-2.6,z:-3.2,rx:28,ry:s*-12,t:horn('dh'+s,1,1,5)})+box({u,w:.8,h:.8,d:2.6,x:s*2.4,y:-1.2,z:-2.6,rx:14,ry:s*-30,t:horn('dh2'+s,1,1,3)})).join('');
  const crest=[0,1,2].map(i=>box({u,w:.6,h:1.4,d:1,x:0,y:-2.6+i*.2,z:-1-i*1.4,rx:-20,t:horn('dcr'+i,1,1,1)})).join('');
  const fire=`<b class="grp fire3" style="translate:0 ${1.6*u}px ${6.6*u}px">${[0,1,2,3,4].map(i=>box({u,w:1.8+i*1.7,h:1.6+i*1.5,d:3,x:0,y:0,z:1.8+i*3.2,t:{f:i<2?'#fff2a0':'#ffb02e',b:'#ff7a1a',r:i<2?'#ffd23b':'#ff8a1a',l:i<2?'#ffd23b':'#ff8a1a',u:'#ffe46a',dn:'#ff6a10'},cls:'flm flm'+i})).join('')}</b>`;
  const headG=grp('head',0,-24.4*u,12.8*u,box({u,w:3.8,h:4,d:3.6,x:0,y:2.2,z:-1.8,t:{...sc('dnj',4,4,4),f:noise('dnjf',4,4,C)}})+box({u,w:5,h:4,d:5,x:0,y:0,z:0,t:skull})+box({u,w:3.8,h:2.2,d:4.2,x:0,y:.6,z:4.4,t:snout})+jaw+horns+crest+fire);
  /* épines du dos */
  const spikes=[6,3.6,1.2,-1.2,-3.6,-6].map((z,i)=>box({u,w:.7,h:1.6,d:1.4,x:0,y:-13.9,z,rx:-25,t:horn('dsp'+i,1,2,1)})).join('');
  /* queue qui s'enroule */
  const T=[[4,4,4,0,-9.4,-7.6,0],[3.4,3.4,3.4,0,-8.4,-10.8,0],[3,3,3,.8,-7.4,-13.4,-14],[2.6,2.6,2.6,2.4,-6.4,-15.4,-34],[2.2,2.2,2.2,4.4,-5.6,-16.6,-56],[1.8,1.8,1.8,6.4,-5,-17,-74]];
  const tail=`<b class="grp tail3 dtail" style="transform:translate3d(0,0,0)">${T.map(([w,h,d,x,y,z,ry],i)=>box({u,w,h,d,x,y,z,ry,t:sc('dta'+i,Math.ceil(w),Math.ceil(h),Math.ceil(d))})+box({u,w:.6,h:1.2,d:1,x,y:y-h/2-.4,z,rx:-25,ry,t:horn('dts'+i,1,1,1)})).join('')
    +box({u,w:2.6,h:.8,d:2.6,x:8,y:-4.8,z:-17,ry:-45,t:sc('dtip',3,1,3)})}</b>`;
  /* ailes : os + membrane translucide qui battent */
  const memb=tex('dmemb',24,18,(px,w,h)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const edge=h-1-Math.floor(3*Math.abs(Math.sin(x*Math.PI/6)));if(y>edge)continue;
      const t=y/h;px(x,y,t<.3?'#c42a20':t<.7?'#d8482a':'#e8702e')}
    for(let x=0;x<w;x++){[0,6,12,18].forEach(c=>{const yy=Math.round((x-c)*.6);if(x>=c&&yy>=0&&yy<h-2)px(x,yy,'#7a1210')})}});
  const wing=s=>`<b class="grp wing wg${s>0?'r':'l'}" style="translate:${s*3.2*u}px ${-13.4*u}px ${3.4*u}px">`
    +box({u,w:19,h:1.1,d:1.1,x:s*9.4,y:-8.6,z:-1,rz:s*-26,t:sc('dwb'+s,12,1,1)})
    +box({u,w:9,h:.8,d:.8,x:s*14.5,y:-9.2,z:-2.4,rz:s*-60,ry:s*-14,t:sc('dwc'+s,8,1,1)})
    +box({u,w:19,h:14,d:.25,x:s*8.4,y:-4.8,z:-2,rz:s*-14,ry:s*-12,t:{f:memb,b:memb,r:'#a81a18',l:'#a81a18',u:'#a81a18',dn:'#a81a18'},cls:'memb'})+`</b>`;
  return `<b class="m3 dragon3">${legs}${body}${spikes}${neck}${tail}${wing(-1)}${wing(1)}${headG}</b>`;
}
/* ---------- RAPTOR DE GIVRE (original) : bipède, cristaux de glace sur le dos, souffle glacé ---------- */
function raptor(u){
  const B=['#4a8cc8','#5a9ad4','#3e7cb8','#6aa8de'],S='#2a4e86',W=['#eaf6ff','#d8eeff','#f4fbff'],K=['#bfe8ff','#9fd8ff','#e0f6ff','#8ccaf5'];
  const skin=(k,w,h)=>tex(k,w,h,(px)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)px(x,y,((x+y)%5===0)?S:pick(B))});
  const sk=(k,w,h,d,belly)=>({f:skin(k+'f',w,h),b:skin(k+'b',w,h),r:skin(k+'r',d,h),l:skin(k+'l',d,h),u:skin(k+'u',w,d),dn:belly?noise(k+'d',w,d,W):skin(k+'d',w,d)});
  const ice=(k,w,h,d)=>({f:noise(k+'f',w,h,K),b:noise(k+'b',w,h,K),r:noise(k+'r',d,h,K),l:noise(k+'l',d,h,K),u:'#ffffff',dn:'#8ccaf5'});
  const claw=tex('rclaw',3,1,(px)=>{for(let x=0;x<3;x++)px(x,0,x%2?'#1a2a44':'#e8f4ff')});
  /* jambes : cuisse épaisse, tibia, pied à griffes */
  const leg=(x,c)=>`<b class="grp rleg ${c}" style="translate:${x*u}px ${-11*u}px 0">`
    +box({u,w:3.2,h:5,d:4.4,x:0,y:2,z:0,t:sk('rt'+c,3,5,4)})
    +`<b class="grp rknee" style="translate:0 ${4.2*u}px ${-.4*u}px">`+box({u,w:1.8,h:5.4,d:1.8,x:0,y:2.5,z:-.6,rx:12,t:sk('rs'+c,2,5,2)})
    +`<b class="grp rankle" style="translate:0 ${5.6*u}px ${-1.2*u}px">`+box({u,w:2.6,h:1,d:4,x:0,y:.6,z:1.4,t:{f:claw,b:S,r:skin('rfr'+c,4,1),l:skin('rfl'+c,4,1),u:skin('rfu'+c,3,4),dn:'#1a2a44'}})+`</b></b></b>`;
  const body=box({u,w:6,h:6,d:11,x:0,y:-14,z:.5,rx:-8,t:sk('rbo',6,6,11,true)})+box({u,w:4.4,h:.8,d:8,x:0,y:-10.8,z:1.4,rx:-8,t:{f:noise('rbe',4,1,W),b:'#d8eeff',r:noise('rber',8,1,W),l:noise('rbel',8,1,W),u:'#d8eeff',dn:noise('rbed',4,8,W)}});
  const neck=box({u,w:3.6,h:6,d:3.6,x:0,y:-19.4,z:5.8,rx:-28,t:{...sk('rn',4,6,4),f:noise('rnf',4,6,W)}});
  const arms=[-1,1].map(s=>box({u,w:1.2,h:3.2,d:1.2,x:s*2.4,y:-13.4,z:5.6,rx:-40,t:sk('ra'+s,1,3,1)})+box({u,w:1.4,h:.6,d:1.4,x:s*2.4,y:-12,z:7,t:{f:claw,b:S,r:S,l:S,u:'#e8f4ff',dn:S}})).join('');
  /* tête allongée, yeux cyan lumineux, mâchoire, crête de cristaux */
  const eyeR=tex('reyR',6,4,(px)=>{for(let y=0;y<4;y++)for(let x=0;x<6;x++)px(x,y,((x+y)%5===0)?S:pick(B));px(1,1,'#7ff6ff');px(2,1,'#e0ffff');px(1,2,'#0a2a4a')});
  const eyeL=tex('reyL',6,4,(px)=>{for(let y=0;y<4;y++)for(let x=0;x<6;x++)px(x,y,((x+y)%5===0)?S:pick(B));px(4,1,'#7ff6ff');px(3,1,'#e0ffff');px(4,2,'#0a2a4a')});
  const skull={f:tex('rskf',4,4,(px)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++)px(x,y,pick(B));px(0,3,'#0a1a33');px(3,3,'#0a1a33')}),b:skin('rskb',4,4),r:eyeR,l:eyeL,u:skin('rsku',4,6),dn:noise('rskd',4,6,W)};
  const teeth=tex('rteeth',3,1,(px)=>{for(let x=0;x<3;x++)px(x,0,x%2?'#ffffff':'#d8eeff')});
  const jaw=box({u,w:3,h:1.2,d:5,x:0,y:2.4,z:1.6,t:{f:teeth,b:'#d8eeff',r:noise('rjr',5,1,W),l:noise('rjl',5,1,W),u:'#7a1a2a',dn:noise('rjd',3,5,W)},cls:'jaw'});
  const crest=[0,1,2].map(i=>box({u,w:.8,h:2.4-i*.5,d:.8,x:0,y:-3-i*.1,z:-.6-i*1.6,rx:-30,ry:45,t:ice('rcr'+i,1,2,1),cls:'ice'})).join('');
  const frost=`<b class="grp fire3" style="translate:0 ${1.4*u}px ${4.6*u}px">${[0,1,2,3,4].map(i=>box({u,w:1.6+i*1.6,h:1.4+i*1.4,d:3,x:0,y:0,z:1.8+i*3,t:{f:i<2?'#ffffff':'#bfefff',b:'#8ad8ff',r:i<2?'#e0f8ff':'#9fe0ff',l:i<2?'#e0f8ff':'#9fe0ff',u:'#ffffff',dn:'#7ac8f0'},cls:'flm'})).join('')}</b>`;
  const headG=grp('head',0,-23.4*u,8.2*u,box({u,w:3.2,h:3.6,d:3,x:0,y:1.4,z:-2,t:{...sk('rhj',3,4,3),f:noise('rhjf',3,4,W)}})+box({u,w:4,h:4,d:6,x:0,y:0,z:0,t:skull})+jaw+crest+frost);
  /* cristaux sur le dos et la queue */
  const spikes=[[3,-17.6,2.2],[0,-17.4,1.8],[-3,-16.6,1.6],[-6,-15.4,1.4]].map(([z,y,h],i)=>box({u,w:1,h,d:1,x:0,y,z,rx:-20,ry:45,t:ice('rsp'+i,1,2,1),cls:'ice'})).join('');
  const T=[[3.6,3.6,4,0,-13.4,-6.4,0],[3,3,4,0,-12.6,-10,6],[2.4,2.4,4,0,-11.8,-13.6,10],[1.8,1.8,4,0,-11.2,-17,14]];
  const tail=`<b class="grp tail3 rtail">${T.map(([w,h,d,x,y,z,rx],i)=>box({u,w,h,d,x,y,z,rx,t:sk('rta'+i,Math.ceil(w),Math.ceil(h),Math.ceil(d))})+box({u,w:.8,h:1.4,d:.8,x,y:y-h/2-.5,z,rx:-20,ry:45,t:ice('rts'+i,1,1,1),cls:'ice'})).join('')}</b>`;
  return `<b class="m3 raptor3">${leg(-2,'lg0')}${leg(2,'lg1')}${body}${spikes}${arms}${neck}${tail}${headG}</b>`;
}
Object.assign(MODELS,{
  zombie:{units:45,ground:0,build:zombie},ender:{units:62,ground:0,build:ender},cochon:{units:38,ground:0,build:cochon},
  vache:{units:48,ground:0,build:vache},blaze:{units:36,ground:0,build:blaze},chat:{units:22.5,ground:0,build:chat},dragon:{units:38,ground:0,build:dragon},raptor:{units:30,ground:0,build:raptor}
});
const css=document.createElement('style');css.textContent=`
.cmp .m3 .lite .fc{filter:brightness(1.25)!important}
.cmp .m3 .rt{animation:c3rot 4s linear infinite}
.cmp .m3 .rt2{animation-duration:3s;animation-direction:reverse}
.cmp .m3 .rt3{animation-duration:2.2s}
@keyframes c3rot{from{rotate:y 0deg}to{rotate:y 360deg}}
.cmp .m3 .flo{animation:c3float 2.6s ease-in-out infinite}
@keyframes c3float{0%,100%{translate:0 0}50%{translate:0 -6%}}
.cmp .m3 .emb{animation:c3emb 2.1s linear infinite}
@keyframes c3emb{0%{translate:0 0;opacity:1}100%{translate:0 var(--fall);opacity:0}}
.cmp .m3 .ice .fc{filter:brightness(1.1) saturate(1.1)}
.cmp .m3 .arm{transform-origin:50% 0}
.cmp .m3 .wing{animation:c3flap 1.8s ease-in-out infinite}
.cmp .m3 .wgr{animation-name:c3flapR}
@keyframes c3flap{0%,100%{rotate:z 14deg}50%{rotate:z -22deg}}
@keyframes c3flapR{0%,100%{rotate:z -14deg}50%{rotate:z 22deg}}
.cmp .m3 .memb .fc{opacity:.93}
.cmp .m3 .dtail{animation:c3dtail 3s ease-in-out infinite;transform-origin:0 0}
@keyframes c3dtail{0%,100%{rotate:y -8deg}50%{rotate:y 8deg}}
.cmp .m3 .fire3{scale:0}
.cmp.breath .m3 .fire3{animation:c3fire 1.8s ease-out}
.cmp.breath .m3 .jaw{rotate:x 28deg}
.cmp.breath .m3 .head{animation:none;rotate:x -8deg}
.cmp.breath .m3 .wing{animation-duration:.5s}
.cmp.breath .m3{animation:none;transform:rotateX(-12deg) rotateY(-75deg);transition:transform .35s ease-out}
@keyframes c3fire{0%{scale:0}12%{scale:1}35%{scale:1.15 .9 1}55%{scale:.95 1.1 1.05}80%{scale:1.15}100%{scale:0}}
.cmp .m3 .flm .fc{filter:brightness(1.3)!important}
.cmp .m3.raptor3 .head{animation-name:c3headD}
.cmp .m3 .rtail{animation:c3dtail 1.4s ease-in-out infinite}
.cmp.running .m3{animation:c3run 4.4s linear}
.cmp .m3 .rleg{animation:none}
/* cycle de pas du raptor : hanche, genou, cheville */
.cmp:is(.walk,.win,.tap,.heal,.hop2,.spin,.running) .m3 .rleg{animation:c3rhip .5s linear infinite}
.cmp:is(.walk,.win,.tap,.heal,.hop2,.spin,.running) .m3 .rleg .rknee{animation:c3rknee .5s linear infinite}
.cmp:is(.walk,.win,.tap,.heal,.hop2,.spin,.running) .m3 .rleg .rankle{animation:c3rankle .5s linear infinite}
.cmp:is(.walk,.win,.tap,.heal,.hop2,.spin,.running) .m3 .rleg.lg1,.cmp:is(.walk,.win,.tap,.heal,.hop2,.spin,.running) .m3 .rleg.lg1 :is(.rknee,.rankle){animation-delay:-.25s}
.cmp.running .m3 .rleg,.cmp.running .m3 .rleg :is(.rknee,.rankle){animation-duration:.3s!important}
.cmp.running .m3 .rleg.lg1,.cmp.running .m3 .rleg.lg1 :is(.rknee,.rankle){animation-delay:-.15s!important}
@keyframes c3rhip{0%{rotate:x 34deg}50%{rotate:x -30deg}75%{rotate:x 0deg}100%{rotate:x 34deg}}
@keyframes c3rknee{0%{rotate:x -6deg}40%{rotate:x -12deg}60%{rotate:x -62deg}85%{rotate:x -40deg}100%{rotate:x -6deg}}
@keyframes c3rankle{0%{rotate:x -26deg}45%{rotate:x 30deg}65%{rotate:x 50deg}90%{rotate:x 0deg}100%{rotate:x -26deg}}
.cmp.running .m3.raptor3 .sp0,.cmp.running .m3.raptor3{}

.cmp.running .m3 .rtail{animation-duration:.4s}
.cmp.running .ci{animation:none}
@keyframes c3run{0%{transform:rotateX(-14deg) rotateY(-38deg)}12%{transform:rotateX(-10deg) rotateY(-90deg) rotateZ(4deg)}40%{transform:rotateX(-10deg) rotateY(-110deg)}
  55%{transform:rotateX(-10deg) rotateY(-200deg)}75%{transform:rotateX(-10deg) rotateY(-280deg)}92%{transform:rotateX(-12deg) rotateY(-330deg)}100%{transform:rotateX(-14deg) rotateY(-398deg)}}
.cmp.flying .m3{animation:c3fly 5s ease-in-out}
.cmp.flying .m3 .wing{animation-duration:.38s}
.cmp.flying .m3 .leg{animation:none;rotate:x 38deg}
.cmp .m3.dragon3 .head{animation-name:c3headD}
@keyframes c3headD{0%,100%{rotate:y 0deg}30%{rotate:y 14deg}70%{rotate:y -12deg}}
.cmp.flying .m3 .head{animation:none}
.cmp.flying .gs3{opacity:0;transition:opacity .3s}
.cmp.flying .ci{animation:none}
@keyframes c3fly{0%{transform:rotateX(-14deg) rotateY(-38deg)}10%{transform:rotateX(-20deg) rotateY(-80deg) rotateZ(6deg)}32%{transform:rotateX(-16deg) rotateY(-100deg) rotateZ(-14deg)}
  48%{transform:rotateX(-10deg) rotateY(-160deg) rotateZ(-18deg)}62%{transform:rotateX(-12deg) rotateY(-260deg) rotateZ(-12deg)}80%{transform:rotateX(-16deg) rotateY(-300deg) rotateZ(10deg)}
  92%{transform:rotateX(-14deg) rotateY(-340deg)}100%{transform:rotateX(-14deg) rotateY(-398deg)}}
.cmp .m3 .tail3{animation:c3tail 1.6s ease-in-out infinite;transform-origin:0 100%}
@keyframes c3tail{0%,100%{rotate:z -10deg}50%{rotate:z 14deg}}
`;document.head.appendChild(css);
})();
