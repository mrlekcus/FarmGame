'use strict';
/* 聖誕雪原的像素圖（雪人、雪牆、雪堆、松樹、聖誕樹、雪屋、熱可可攤、拐杖糖柱）。座標單位和其他圖塊一樣（一格 16）。
   全部包在 XMART 裡，避免和別的檔案撞名。 */
const XMART = (() => {
const E = (col,cx,cy,rx,ry)=>{ for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/((ry+0.35)*(ry+0.35)))));r(col,cx-w,cy+y,w*2,1);} };
const ball=(cx,cy,rad)=>{E('#8fb0c8',cx,cy,rad+1,rad+1);E('#dbeaf4',cx,cy,rad,rad);E('#ffffff',cx-1,cy-1,rad-1,rad-1);};
const shadow=(cx,cy,w)=>E('rgba(70,90,130,.18)',cx,cy,w,2);
const face=(cx,cy)=>{r('#3a3348',cx-3,cy-1,2,2);r('#3a3348',cx+2,cy-1,2,2);r('#ff9a3c',cx-1,cy+1,4,2);r('#e0782a',cx+3,cy+2,2,1);r('#ffb3c6',cx-5,cy+2,2,1);r('#ffb3c6',cx+4,cy+1,2,1);};
const arms=(cx,cy)=>{r('#8a5a3a',cx-11,cy,5,1);r('#8a5a3a',cx-12,cy-2,1,2);r('#8a5a3a',cx+7,cy,5,1);r('#8a5a3a',cx+12,cy-2,1,2);};
/* 雪人：(cx, by) = 底部中心 */
function snowman(cx,by,style){
  shadow(cx,by,9);
  ball(cx,by-7,7); ball(cx,by-18,6); const hy=by-18; arms(cx,by-8);
  if(style==='classic'){ face(cx,hy); r('#e5484d',cx-6,by-13,13,3); r('#b8323a',cx+3,by-11,3,6); r('#2f2a3a',cx-6,hy-6,13,2); r('#2f2a3a',cx-4,hy-12,9,6); r('#e5484d',cx-4,hy-8,9,2); r('#3a3348',cx,by-7,2,2); r('#3a3348',cx,by-3,2,2); }
  if(style==='santa'){ face(cx,hy); r('#3fae6a',cx-6,by-13,13,3); r('#2c8a50',cx-5,by-11,3,6); r('#e5484d',cx-5,hy-8,11,3); r('#e5484d',cx-3,hy-11,9,3); r('#e5484d',cx+2,hy-13,6,2); r('#ffffff',cx-6,hy-6,13,2); E('#ffffff',cx+8,hy-11,2,2); r('#ffd34d',cx,by-7,2,2); r('#ffd34d',cx,by-3,2,2); }
  if(style==='bunny'){ [[-4],[3]].forEach(([dx])=>{r('#8fb0c8',cx+dx-1,hy-15,5,11);r('#ffffff',cx+dx,hy-14,3,10);r('#ffb3c6',cx+dx+1,hy-12,1,7);}); ball(cx,hy,6); r('#3a3348',cx-3,hy-1,2,2);r('#3a3348',cx+2,hy-1,2,2);r('#ff7a9b',cx,hy+1,2,1);r('#3a3348',cx-1,hy+3,1,1);r('#3a3348',cx+2,hy+3,1,1);r('#ffb3c6',cx-5,hy+2,2,1);r('#ffb3c6',cx+4,hy+2,2,1); r('#ff8fb0',cx-6,by-13,13,3);r('#ff8fb0',cx-1,by-14,3,5); }
  if(style==='cat'){ [[-6,1],[3,-1]].forEach(([dx])=>{r('#8fb0c8',cx+dx,hy-8,4,4);r('#8fb0c8',cx+dx+1,hy-10,2,2);r('#ffffff',cx+dx+1,hy-8,2,4);r('#ffb3c6',cx+dx+1,hy-6,2,2);}); r('#3a3348',cx-3,hy-1,2,2);r('#3a3348',cx+2,hy-1,2,2);r('#ff7a9b',cx,hy+1,2,1);[-8,5].forEach(d=>{r('#8a8aa0',cx+d,hy+1,3,1);r('#8a8aa0',cx+d,hy+3,3,1)}); r('#4a90d9',cx-6,by-13,13,3); E('#ffd34d',cx,by-9,2,2); }
}
function rollBall(cx,by,rad){shadow(cx,by,rad+2);ball(cx,by-rad,rad);}
function pine(px,py){ shadow(px+8,py+15,8); r('#9a6a4a',px+6,py+11,4,5);
  [[0,16,5],[-5,14,4],[-10,10,4]].forEach(([dy,w,h])=>{for(let i=0;i<h+2;i++){const ww=Math.max(4,Math.round(w*(i+2)/(h+2)));r('#2f6f58',px+8-(ww>>1),py+dy+i+4,ww,1);} r('#3f8a6c',px+8-(w>>1)+2,py+dy+h+3,w-4,1); r('#ffffff',px+6,py+dy+4,4,2); r('#e4f1f8',px+5,py+dy+h+4,3,1); r('#e4f1f8',px+10,py+dy+h+4,3,1);}); }
function xtree(cx,by){ shadow(cx,by,24); r('#9a6a4a',cx-4,by-9,8,9);
  [[by-28,46,22],[by-43,36,19],[by-56,26,16]].forEach(([ty,w,h],k)=>{for(let i=0;i<h;i++){const ww=Math.max(4,Math.round(w*(i+3)/(h+2)));r('#2f7a55',cx-(ww>>1),ty+i,ww,1);r('#256345',cx+(ww>>1)-3,ty+i,3,1);} for(let x=-(w>>1)+1;x<(w>>1)-1;x+=6)r('#eef7fb',cx+x,ty+h-2,4,2);
    for(let x=-(w>>1)+5,n=0;x<(w>>1)-4;x+=8,n++){E(['#ff5f6d','#ffd34d','#6fc3ff','#ff9bd0'][(n+k)%4],cx+x,ty+h-7-(n%2)*3,1,1);} });
  const sy=by-61; r('#ffd34d',cx-1,sy-5,3,11); r('#ffd34d',cx-5,sy-1,11,3); r('#fff3b0',cx-2,sy-2,5,5);
  [[-30,'#e5484d'],[18,'#4a90d9'],[28,'#3fae6a']].forEach(([dx,c])=>{ob(c,'#6a4a5a',cx+dx,by-8,11,9);r('#ffd34d',cx+dx+4,by-8,3,9);r('#ffd34d',cx+dx+3,by-10,5,2);}); }
function wall(px,py){ shadow(px+8,py+15,8); const brick=(x,y)=>{ob('#f4fbff','#8fb0c8',x,y,9,7);r('#d3e6f2',x+2,y+4,5,1);}; brick(px,py+8);brick(px+7,py+8);brick(px+3,py+2); }
function pile(px,py){ shadow(px+8,py+14,8); E('#8fb0c8',px+8,py+11,8,4);E('#ffffff',px+8,py+11,7,3); ball(px+5,py+9,2);ball(px+11,py+9,2);ball(px+8,py+6,2); }
function igloo(px,py){ shadow(px+24,py+31,24); for(let i=0;i<26;i++){const w=Math.round(23*Math.sqrt(1-Math.pow((26-i)/27,2)));r('#8fb0c8',px+23-w,py+5+i,w*2+2,1);r('#f4fbff',px+24-w,py+6+i,w*2,1);} [12,19,26].forEach((y,k)=>{r('#c4dcec',px+6,py+y,36,1);for(let x=10+k*3;x<40;x+=10)r('#c4dcec',px+x,py+y-6,1,6);}); ob('#5a6a8a','#8fb0c8',px+16,py+18,16,14); r('#ffd98a',px+20,py+24,8,7); }
function stall(px,py){ shadow(px+24,py+31,24); r('#9b6a44',px+4,py+6,3,26); r('#9b6a44',px+41,py+6,3,26); ob('#c98f62','#8c5b3c',px+2,py+18,44,13); for(let x=0;x<48;x+=8){rr(x%16?'#ffffff':'#e5484d',px+x,py,8,10);} r('#ffffff',px,py-2,48,3); [10,22,34].forEach(x=>{ob('#ffffff','#8c5b3c',px+x,py+13,6,6);r('#8a4a30',px+x+1,py+14,4,2);r('rgba(255,255,255,.8)',px+x+2,py+9,1,3);}); }
function cabin(px,py){ shadow(px+32,py+47,32); ob('#c9925f','#8c5b3c',px+4,py+20,56,28); for(let y=25;y<46;y+=5)r('#a8744a',px+5,py+y,54,1); for(let i=0;i<18;i++){const w=8+i*3.4|0;r('#d9667f',px+32-w/2-3|0,py+3+i,w+6,1);} for(let i=0;i<11;i++){const w=8+i*3.4|0;r('#ffffff',px+32-w/2-3|0,py+2+i,w+6,1);} ob('#a8744a','#6a4430',px+25,py+31,14,17); [9,45].forEach(x=>{ob('#ffe39a','#6a4430',px+x,py+28,11,11);r('#6a4430',px+x+5,py+29,1,9);}); E('#3fae6a',px+32,py+27,4,4);E('#c9925f',px+32,py+27,1,1);r('#e5484d',px+31,py+30,3,3); }
function lights(x0,x1,y){ for(let x=x0;x<=x1;x++){const s=Math.round(Math.sin((x-x0)/32*Math.PI)**2*5);r('#4a5a5a',x,y+s,1,1); if((x-x0)%8===4){E(['#ff5f6d','#ffd34d','#6fc3ff','#7ddc8a'][((x-x0)/8|0)%4],x,y+s+2,1,2);}} }
function pole(px,py){ r('#8c5b3c',px,py,3,22); E('#ffd34d',px+1,py-2,2,2); }
function flag(px,py,c){ shadow(px+3,py+15,6); r('#6a4a3a',px+2,py-12,2,28); r(c,px+4,py-12,12,8); r(c,px+4,py-4,8,1); r('#ffffff',px+8,py-10,3,3); }
function splat(x,y){ ball(x,y,3); [[-7,-4],[6,-6],[8,2],[-8,3],[0,-8],[3,6]].forEach(([a,b])=>{r('#8fb0c8',x+a-1,y+b-1,4,4);r('#ffffff',x+a,y+b,2,2)}); }

const cane=(px,y)=>{ shadow(px+8,y+31,8); for(let i=6;i<32;i++)r(((i/4)|0)%2?'#ffffff':'#e5484d',px+4,y+i,7,1);
  [[4,3],[3,1],[1,0],[-2,0],[-4,1],[-5,3],[-5,6]].forEach(([a,b],i)=>r(i%2?'#ffffff':'#e5484d',px+4+a,y+b,5,5));
  r('#c23a45',px+11,y+7,1,25);E('#3fae6a',px+3,y+13,4,2);E('#3fae6a',px+12,y+13,4,2);E('#e5484d',px+7,y+13,2,2); };
const fence=(px,py)=>{r('#9b6a44',px+6,py+4,4,11);r('#c98f62',px+6,py+4,2,11);r('#c98f62',px+7,py+8,2,8);r('#ffffff',px+5,py+2,6,3);};
const ice=(px,py,tx,ty,edge)=>{r('#bfe6f5',px,py,16,16);r('#e6f8ff',px+3+(tx*5+ty)%7,py+4+(tx+ty*3)%7,5,1);r('#d5f1fc',px+2+(tx*3)%6,py+11,7,1);
  if(edge[0])r('#8fb8d4',px,py,16,2);if(edge[1])r('#8fb8d4',px,py+14,16,2);if(edge[2])r('#8fb8d4',px,py,2,16);if(edge[3])r('#8fb8d4',px+14,py,2,16);};
return { E, ball, shadow, snowman, rollBall, pine, xtree, wall, pile, igloo, stall, lights, pole, flag, splat, cane, fence, ice };
})();
