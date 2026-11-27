// Stonework is drawn once per room at the world's native pixel resolution.
const floors = new WeakMap();
const rooms = [
  {stone:['#414548','#484b4a','#464a4a','#4b4e49'], seam:'#303638', lip:'#595b51', metal:'#9a8052', inlay:'#716349', cloth:'#64412d', light:'#ffaf62'},
  {stone:['#414147','#48444a','#49464b','#4a464a'], seam:'#302e37', lip:'#5c5254', metal:'#ad895e', inlay:'#756150', cloth:'#653638', light:'#fb9558'},
  {stone:['#39464a','#3b494b','#40504f','#414c4f'], seam:'#28363b', lip:'#53605b', metal:'#a88e59', inlay:'#697058', cloth:'#3d5653', light:'#f9bb68'},
  {stone:['#364152','#394758','#3c495e','#394657'], seam:'#293343', lip:'#4b5970', metal:'#9c9ab0', inlay:'#5d6d86', cloth:'#343f68', light:'#7de1ff'},
];
function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle=color;
  ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
// Bresenham lines keep inscriptions and diagonal stone bevels crisp.
function line(ctx,c,x,y,ex,ey) {
  x=Math.round(x); y=Math.round(y); ex=Math.round(ex); ey=Math.round(ey);
  const dx=Math.abs(ex-x),dy=-Math.abs(ey-y),sx=x<ex?1:-1,sy=y<ey?1:-1;
  let error=dx+dy;
  for (;;) {
    rect(ctx,c,x,y,1,1);
    if(x===ex && y===ey) break;
    const twice=2*error;
    if(twice>=dy){error+=dy;x+=sx;}
    if(twice<=dx){error+=dx;y+=sy;}
  }
}
function path(ctx,c,points) {
  for(let i=1;i<points.length;i++) line(ctx,c,...points[i-1],...points[i]);
}
function diamond(ctx,c,x,y,w,h) {
  path(ctx,c,[[x,y-h],[x+w,y],[x,y+h],[x-w,y],[x,y-h]]);
}
function band(ctx,c,x,y,w,h) {
  rect(ctx,c,x,y,w,1);rect(ctx,c,x,y+h-1,w,1);
  rect(ctx,c,x,y,1,h);rect(ctx,c,x+w-1,y,1,h);
}
function bevel(ctx,x,y,w,h,body,top,shade) {
  rect(ctx,shade,x,y,w,h);rect(ctx,body,x+1,y+1,w-2,h-3);
  rect(ctx,top,x+1,y,w-2,1);rect(ctx,top,x,y+1,1,h-3);
}
function glow(ctx,x,y,r,color) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color+'52');g.addColorStop(.44,color+'1c');g.addColorStop(1,color+'00');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function stamp(ctx,rows,palette,x,y,scale=1) {
  rows.forEach((row,j)=>{for(let i=0;i<row.length;i++) {
    const color=palette[row[i]];
    if(color)rect(ctx,color,x+i*scale,y+j*scale,scale,scale);
  }});
}
const flame=['.....t...','....to...','..t.tot..','..ottfo..','..oftffo.','.tofffyo.','.offyyfo.','..oyyyyo.','...offo..','..mmmmm..','...sbs...','....b....','...mnm...','...m.m...'];
function torch(ctx,x,y,vault) {
  glow(ctx,x+4,y+3,36,vault?'#79d5ff':'#ffb15d');
  stamp(ctx,flame,vault?{t:'#3478ab',o:'#4b9cd6',f:'#7ae8f6',y:'#d9ffff',m:'#a5a2ab',s:'#59627a',b:'#343a4e',n:'#d8d3ba'}:
    {t:'#b95633',o:'#e77538',f:'#ffab46',y:'#ffe597',m:'#a19079',s:'#59545a',b:'#3b3538',n:'#d8bd8b'},x,y);
}
function column(ctx,x,y,w,h,p) {
  const dark='#272d38',shadow='#333844',body=p.stone[2],light=p.lip;
  rect(ctx,'#171e294d',x+4,y+5,w+2,h);
  bevel(ctx,x,y+h-6,w,6,body,light,dark);
  bevel(ctx,x+2,y+h-10,w-4,4,light,p.metal,shadow);
  bevel(ctx,x+4,y+4,w-8,h-14,body,light,dark);
  for(let a=6;a<w-6;a+=4){rect(ctx,shadow,x+a,y+5,2,h-16);rect(ctx,light,x+a+2,y+5,1,h-16);}
  bevel(ctx,x+2,y+1,w-4,5,body,light,dark);
  bevel(ctx,x,y-3,w,5,light,p.metal,shadow);
}
function standard(ctx,x,y,theme) {
  const colors=theme===1?['#502d34','#80494a','#bb8763']:['#343651','#505885','#b4ac88'];
  rect(ctx,'#2a2b34',x-2,y+1,17,2);
  for(let i=0;i<13;i++) rect(ctx,colors[i%5===0?0:1],x+i,y+2,1,17+Math.min(i,12-i));
  rect(ctx,colors[2],x-2,y,17,1);
  diamond(ctx,colors[2],x+6,y+10,4,5);line(ctx,colors[2],x+6,y+6,x+6,y+17);
}
function crate(ctx,x,y,w,h) {
  bevel(ctx,x,y,w,h,'#6c5038','#a08258','#352d2a');
  for(let i=3;i<w;i+=5){rect(ctx,'#4f3b2f',x+i,y+2,1,h-4);rect(ctx,'#836044',x+i+1,y+2,1,h-4);}
  bevel(ctx,x,y+1,w,3,'#896c49','#ac8d5b','#514035');
  bevel(ctx,x,y+h-4,w,3,'#765b40','#96734a','#49392e');
  line(ctx,'#af8a5b',x+2,y+h-5,x+w-4,y+4);
  line(ctx,'#795d40',x+3,y+h-5,x+w-3,y+4);
  [2,w-3].forEach(i=>[2,h-3].forEach(j=>rect(ctx,'#34323a',x+i,y+j,1,1)));
}
function crest(ctx,x,y,r,idx,p) {
  const co=p.inlay,gl=p.metal;
  diamond(ctx,co,x,y,r,r*.7); diamond(ctx,co,x,y,r-4,(r-4)*.7);
  for(const dx of [-1,1]) for(const dy of [-1,1]) {
    const ax=x+dx*r*.42,ay=y+dy*r*.29;
    diamond(ctx,co,ax,ay,5,3);
  }
  if(idx===0){ // Two curved leaves on the old forest road.
    path(ctx,gl,[[x-10,y+8],[x-9,y-3],[x-2,y-9],[x-3,y+1],[x-10,y+8],[x+6,y-6],[x+11,y-8],[x+8,y],[x-4,y+6]]);
  } else if(idx===1) {
    for(const d of [-1,1]){
      path(ctx,gl,[[x+d*11,y-10],[x+d*9,y-4],[x-d*9,y+10],[x+d*5,y-7],[x+d*11,y-10]]);
      line(ctx,gl,x-d*8,y+4,x-d*3,y+10);
    }
  } else if(idx===2) {
    diamond(ctx,gl,x,y,9,6);diamond(ctx,gl,x,y,3,3);
    for(const d of [-1,1])path(ctx,co,[[x+d*9,y],[x+d*16,y],[x+d*20,y-4],[x+d*24,y-4]]);
  } else {
    diamond(ctx,gl,x,y,8,13);
    path(ctx,co,[[x-8,y],[x-2,y-3],[x,y-13],[x+3,y-3],[x+8,y],[x+3,y-3],[x,y+13],[x-2,y-3]]);
  }
}
export function buildFloor(index,blueprint) {
  if(floors.has(blueprint))return floors.get(blueprint);
  const p=rooms[index],canvas=document.createElement('canvas');
  const [w,h]=blueprint.size_tiles.map(n=>n*8);
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
  let seed=317+index;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  rect(ctx,p.seam,0,0,w,h);
  for(let row=0,y=2;y<h;row++,y+=9) {
    let x=-(row%2)*9;
    while(x<w) {
      const width=14+Math.floor(random()*9),tone=p.stone[Math.floor(random()*4)];
      rect(ctx,tone,x,y,width-1,8);rect(ctx,p.lip,x+1,y,width-3,1);
      rect(ctx,'#ffffff0a',x+2,y+1,Math.floor(random()*(width-3)),1);
      if(random()<.6)rect(ctx,'#151b251c',x+3+random()*8,y+2+random()*4,random()*4+1,1);
      if(random()<.13)path(ctx,p.seam,[[x+3,y],[x+4,y+2],[x+3,y+3],[x+5,y+4]]);
      x+=width;
    }
  }
  // Inlaid processional paths unite the entrances while identifying each hall.
  const middle=w/2;
  for(const side of [-1,1]){
    const x=middle+side*(index===3?34:23);
    rect(ctx,p.inlay,x,21,1,h-35);rect(ctx,'#1e29313b',x+side*2,21,1,h-35);
    for(let y=30;y<h-18;y+=18)diamond(ctx,p.inlay,x,y,2,3);
  }
  for(const offset of [19,22])band(ctx,p.inlay,offset,offset,w-offset*2,h-offset*2);
  for(const side of [-1,1]) {
    for(const end of [-1,1]) {
      const x=side<0?29:w-30,y=end<0?30:h-30;
      diamond(ctx,p.inlay,x,y,6,5);
      line(ctx,p.inlay,x,y-end*8,x-side*8,y);
    }
  }
  const centerY=Math.round(h*.51);
  if(index===3){
    for(const radius of [63,68,73]){
      const points=Array.from({length:9},(_,i)=>[middle+Math.cos(i*Math.PI/4)*radius,centerY+Math.sin(i*Math.PI/4)*radius*.71]);
      path(ctx,p.inlay,points);
    }
    for(let i=0;i<8;i++){const a=i*Math.PI/4;diamond(ctx,p.metal,middle+Math.cos(a)*68,centerY+Math.sin(a)*48,3,3);}
  }
  crest(ctx,middle,centerY,index===3?53:35,index,p);
  for(let x=0;x<w;x+=16){
    bevel(ctx,x,0,16,7,p.stone[1],p.lip,'#212833');
    bevel(ctx,x-8,7,16,7,p.stone[2],p.lip,'#262c32');
    bevel(ctx,x,14,16,5,p.stone[0],p.lip,'#20242c');
    bevel(ctx,x,h-9,16,9,p.stone[1],p.lip,'#242a32');
  }
  rect(ctx,'#1419234a',12,19,w-24,4);
  for(let y=0;y<h;y+=15) for(const x of [0,w-12]){
    bevel(ctx,x,y,12,15,p.stone[0],p.lip,'#262c39');
    bevel(ctx,x+(x===0?8:0),y,4,15,p.stone[1],p.lip,'#292d39');
  }
  for(let x=25;x<w-16;x+=46){
    if(Math.abs(x-middle)<20)continue;
    column(ctx,x,1,12,20,p);
    if((x-25)%92===0)torch(ctx,x+2,5,index===3);
    else if(index===1||index===3)standard(ctx,x+10,8,index);
  }
  for(let y=54;y<h-32;y+=68){
    for(const x of [0,w-14]){
      column(ctx,x,y,14,25,p);
      torch(ctx,x+2,y+3,index===3);
    }
  }
  for(const o of blueprint.obstacles||[]){
    const [x,y,width,height]=o.rect_tile_xywh.map(n=>n*8);
    if(o.type==='pillar')column(ctx,x,y-9,width,height+9,p);
    else {
      rect(ctx,'#12182455',x+1,y+height-2,width+3,4);
      crate(ctx,x,y+2,Math.floor(width*.55),height-2);
      crate(ctx,x+Math.floor(width*.55)-1,y+4,Math.ceil(width*.45)+1,height-4);
      stamp(ctx,['......l.','.....ll.','....ls..','...ls...','..sh....','.hh.....'],{l:'#c4c6a4',s:'#738582',h:'#b89159'},x+6,y+4,2);
    }
  }
  if(index===1)for(const x of [43,w-63]){
    for(let i=0;i<3;i++){
      const px=x+6*i;
      line(ctx,'#a28860',px,18,px+2,2);
      stamp(ctx,['..l','.ls','ls.'],{l:'#c6c7ad',s:'#718386'},px+1,1);
    }
    bevel(ctx,x-2,12,19,3,'#795539','#a7774e','#3e3531');
  }
  floors.set(blueprint,canvas);return canvas;
}
export function roomTorches(index, blueprint) {
  if (!blueprint?.size_tiles) return [];
  const [w, h] = blueprint.size_tiles.map((n) => n * 8);
  const middle = w / 2;
  const list = [];
  for (let x = 25; x < w - 16; x += 46) {
    if (Math.abs(x - middle) < 20) continue;
    if ((x - 25) % 92 === 0) list.push([x + 6, 8]);
  }
  for (let y = 54; y < h - 32; y += 68) {
    for (const x of [0, w - 14]) list.push([x + 6, y + 6]);
  }
  return list;
}
const gemRows=[
  '.......o.......','......olo......','.....olhto.....','....ollhtto....','...olllhtmmo...',
  '..ohllhhtmmmo..','.ohhllhhttmmmo.','ohhllhhhtttmmdo','.ohhlhhhtttmdo.',
  '..ohllhhtmmdo..','...ollhttmdo...','....olhtmdo....','.....ohtdo.....','......odo......','.......o.......',
];
const ice={o:'#203859',l:'#67e0ff',h:'#b9f9ff',t:'#42afd8',m:'#3676b8',d:'#4e598e'};
const violet={o:'#3b3155',l:'#bb95f1',h:'#e2d5ff',t:'#9277d3',m:'#7357a8',d:'#574876'};
function plinth(ctx,x,y,bright=false) {
  rect(ctx,'#101a244f',x-13,y-1,28,6);
  bevel(ctx,x-12,y-5,24,9,'#535866','#898a8a','#2e3342');
  bevel(ctx,x-9,y-8,18,6,'#4b5064',bright?'#b9cfce':'#908799','#36394b');
  rect(ctx,bright?'#79e8db':'#9f865f',x-5,y-3,10,1);
}
function portal(ctx,x,y,open,entry) {
  const stone='#545b65',highlight='#9a9992',shadow='#2c3342';
  for(let i=0;i<3;i++)bevel(ctx,x-15-i,y+i*2,30+i*2,3,stone,highlight,shadow);
  rect(ctx,'#171d28',x-11,y-17,22,17);rect(ctx,'#1c202a',x-8,y-21,16,6);
  if(open) {
    for(let j=0;j<4;j++){
      rect(ctx,['#313c47','#3c4951','#48565a','#5e6868'][j],x-9,y-9+j*3,18,1);
    }
    glow(ctx,x,y-7,16,'#79d8c9');
  } else {
    bevel(ctx,x-9,y-16,18,17,'#5e483b','#736453','#362e33');
    for(let i=-7;i<10;i+=4)rect(ctx,'#322e32',x+i,y-15,1,15);
    for(const y1 of [y-14,y-4])bevel(ctx,x-9,y1,18,3,'#5d6267','#92928a','#363b42');
    stamp(ctx,['.ll.','l..l','mmmm','mddm','mmmm'],{l:'#dbbf7b',m:'#b59660',d:'#4d4840'},x-2,y-10);
  }
  for(let i=0;i<4;i++)for(const d of [-1,1])bevel(ctx,x+(d<0?-16:11),y-21+i*5,6,5,stone,highlight,shadow);
  for(const d of [-1,1]){
    bevel(ctx,x+(d<0?-13:7),y-24,6,5,stone,highlight,shadow);
    bevel(ctx,x+(d<0?-9:2),y-26,7,5,stone,highlight,shadow);
  }
  bevel(ctx,x-3,y-28,6,8,'#757d81',open?'#b7e1d7':'#cca978',shadow);
  if(entry)diamond(ctx,'#b7ac8f',x,y+4,3,1);
}
export function drawFixture(ctx,kind,x,y,on=false,time=0) {
  x=Math.round(x);y=Math.round(y);
  if(kind==='exit'||kind==='entry'){portal(ctx,x,y,on,kind==='entry');return;}
  if(kind==='switch'){
    const c=on?'#74d8b0':'#edb968';
    bevel(ctx,x-10,y-4,20,9,'#505153','#949082','#2e3137');
    bevel(ctx,x-7,y-5,14,6,'#5f5648','#af9876','#353238');
    line(ctx,'#2c2e36',x,y-4,x+(on?5:-5),y-13);
    line(ctx,'#a3977e',x+1,y-4,x+(on?6:-4),y-13);
    bevel(ctx,x+(on?3:-7),y-14,6,4,c,on?'#bdffe3':'#ffe3a2','#494039');
    rect(ctx,c,x-4,y+1,8,1);return;
  }
  if(kind==='seal'||kind==='quest_item'||kind==='altar'){
    const disabled=kind==='seal'&&on,empty=kind==='altar'&&!on;
    plinth(ctx,x,y,on&&!disabled);
    if(empty)return;
    if(disabled){
      stamp(ctx,['....h...','..ld...m','.lmd..mm','dmmd.mmd'],{h:'#b6a9c9',l:'#83799c',m:'#675f7c',d:'#484356'},x-4,y-11);return;
    }
    const seal=kind==='seal',lit=kind==='altar'||seal||on;
    const amplitude=lit?2:1, lift=Math.round(Math.sin(time*3+x)*amplitude);
    const radius=kind==='quest_item'?30:21,color=seal?'#b692ff':'#65e2ff';
    if(lit){
      glow(ctx,x,y-15,radius,color);
      for(let i=0;i<4;i++){
        const u=(time*.48+i*.25)%1;
        rect(ctx,i%2?color:'#d8eaf4',x+Math.sin(time*.7+i*2)*10,y-8-u*22,1,1);
      }
    }
    stamp(ctx,gemRows,seal?violet:ice,x-7,y-24+lift);
    if(!lit){
      for(let i=-1;i<=1;i++)line(ctx,'#9c9184',x-8,y-24+i*4,x+8,y-13+i*4);
    }
  }
}
export function drawSpikes(ctx,rectPx,phase,time=0) {
  const [x,y,w,h]=rectPx;
  const active=phase==='active',warning=phase==='warn';
  const rim=active?'#c99d76':warning?(Math.floor(time*8)%2?'#e6b46d':'#aa764f'):'#7d8077';
  bevel(ctx,x,y,w,h,'#42484a',rim,'#262d32');
  band(ctx,'#2d3438',x+2,y+2,w-4,h-4);
  for(let j=4;j<h-2;j+=7)for(let i=4;i<w-4;i+=8){
    const px=x+i+(j%2),py=y+j;
    rect(ctx,'#222930',px,py,5,3);
    rect(ctx,warning?'#cd845b':'#626965',px+1,py+3,3,1);
    if(active)stamp(ctx,['...h.','..hs.','..hs.','.hhs.','.hms.','hmmsd'],{h:'#eee7ce',m:'#a5b2b3',s:'#74858c',d:'#414957'},px,py-4);
  }
  for(const xx of [x+1,x+w-3])for(const yy of [y+1,y+h-3])rect(ctx,rim,xx,yy,2,2);
}
