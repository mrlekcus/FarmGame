'use strict';
/* 四季新生。靜態部分只存目前場景一張原生像素圖。動態物件、作物及操作仍由遊戲管理。 */
const RexArt = (() => {
  const R = Math.round, sin = Math.sin, floor = Math.floor;
  const seasons = {
    spring: ['#a5d878','#94ce70','#b0df81','#66af63','#cfec8d','#518b59','#4f9560','#74bb63','#97d765','#c4e879','#f796b0','#ffbcc8','#ffe2d8'],
    summer: ['#93d27a','#83c875','#9cda80','#51a968','#bce777','#367f60','#378564','#55ac60','#80cb5b','#b7e972','#70b547','#9cd456','#daf187'],
    autumn: ['#daca75','#d0bd6d','#e8d785','#ac944c','#f5e799','#80553f','#a35843','#d46a3b','#f19045','#ffbd58','#e19332','#ffb843','#ffe685'],
    winter: ['#deeff3','#cee6ef','#eaf7fa','#a3c8df','#ffffff','#567998','#507f85','#65a6a3','#afd4d9','#e7f4f9','#8fb4d2','#badce8','#fffaff']
  };
  let cache, key='', plants=[], water=[], lights=[], trees=[], steps=[], stepId=-1;
  const motion=typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)');
  let mode='auto';
  try { mode=localStorage.getItem('rex.effects')||'auto'; } catch(e) {}
  const low=()=>mode==='lite'||(mode==='auto'&&motion&&motion.matches);
  const btn=document.getElementById('rex-effects');
  if(btn){
    const label=()=>{btn.textContent=low()?'精簡':'完整';btn.setAttribute('aria-pressed',String(!low()))};
    btn.addEventListener('click',()=>{mode=low()?'full':'lite';label();try{localStorage.setItem('rex.effects',mode)}catch(e){}});
    label();
  }
  const active=()=>scene==='farm'||scene==='town'||scene==='plaza';
  const at=(x,y)=>K[y]&&K[y][x];
  const road=k=>k===P||k===TG||k===FG||k===FW||k===FE||k===GT||k===WL||k===FR||k===SWG;
  const tile=(c,x,y,w,h)=>r(c,R(x),R(y),w,h);
  const dot=(c,x,y)=>tile(c,x,y,1,1);
  const C=()=>seasons[SEA];
  function bush(x,y,rad,a,b,c,d){
    const h=rad*2+1;
    rr(a,x-rad,y-rad+1,h,h-1);rr(b,x-rad+1,y-rad,h-2,h-2);
    rr(c,x-rad+1,y-rad,h-3,rad+1);r(d,x-rad+2,y-rad,rad-1,1);
    r(d,x-rad+1,y-rad+1,2,1);
  }
  function flower(x,y,col){
    r('#528557',x-1,y+1,2,2);r('#72ae52',x+1,y+1,2,1);
    r(col,x-1,y,3,1);r(col,x,y-1,1,3);r('#ffb741',x,y,1,1);
  }
  function meadow(i,j){
    const x=i*T,y=j*T,p=C(),h=hash(i,j,82), t=hash(i,j,83);
    r(p[0],x,y,T,T);
    for(let k=0;k<7;k++){
      const u=x+floor(hash(i,j,7+k)*12),v=y+floor(hash(i,j,17+k)*13);
      rr(p[k%2+1],u,v,4,3);
      r(p[k%2+1],u+(k%2),v+2,3,1);
    }
    if(at(i,j)!==G)return;
    for(let k=0;k<3;k++){
      const u=x+1+floor(hash(i,j,27+k)*12),v=y+3+floor(hash(i,j,37+k)*12);
      r(p[3],u,v,2,1);r(p[4],u+1,v-1,1,1);r(p[4],u+3,v,1,1);
    }
    const field=scene==='farm'&&farmBase(i,j);
    if(field)r('rgba(255,246,170,.12)',x,y,16,16);
    if(h>.49)plants.push([x+3+floor(t*9),y+6+floor(hash(i,j,90)*8),i,j,h*14]);
    if(t>(field ? .92:.74)&&SEA!=='winter'){
      const colors=SEA==='autumn'?['#ffc35e','#fff2c7','#ed8249']:['#fffcec','#ff93aa','#fff386','#bf92e8'];
      const col=colors[floor(h*colors.length)];
      flower(x+5,y+10,col); if(h>.32)flower(x+9,y+5,col); if(h>.66)flower(x+12,y+11,'#fffdeb');
    } else if(t<.09){
      rr(p[3],x+4,y+8,5,3);r(p[4],x+5,y+8,3,1);r(p[3],x+10,y+10,2,1);
    }
  }
  function path(i,j){
    const x=i*T,y=j*T, plaza=scene==='plaza', town=scene==='town';
    const tones=plaza?['#b9a793','#dfcbb2','#f8e2c3','#d8bca3']:town?['#d2aa74','#eeca8e','#ffe7ab','#e3bb81']:['#dfb878','#f2d490','#ffeba9','#ebc483'];
    const [line,mid,hi,lo]=tones;
    r(mid,x,y,16,16);
    if(plaza||town){
      for(let n=0;n<3;n++){
        const v=y+n*5,w=n===1?5:9;
        r(line,x,v,16,1);r(line,x+w,v,1,5);r(hi,x+w+1,v+1,14-w,1);r(hi,x+1,v+1,w-2,1);
        if(hash(i,j,n+10)>.4)r(lo,x+1,v+3,w-1,2);
      }
    }
    for(let k=0;k<5;k++){
      const u=x+1+floor(hash(i,j,30+k)*12),v=y+1+floor(hash(i,j,110+k)*13);
      r(k%2?lo:hi,u,v,2,1);if(!plaza&&!town&&k%2)r(line,u+1,v+1,2,1);
    }
    for(let n=0;n<4;n++){
      const k=at(i+[0,1,0,-1][n],j+[-1,0,1,0][n]);
      if(road(k)||k===DR||k===BR||k===HB||k===NP||k===TS)continue;
      for(let z=0;z<16;z+=2){
        const a=floor(hash(i+z,j,n+61)*3);
        for(let b=0;b<=a;b++){
          const col=b===a?line:b===a-1?C()[3]:C()[0];
          if(n%2)r(col,x+(n===1?15-b:b),y+z,1,2);
          else r(col,x+z,y+(n===2?15-b:b),2,1);
        }
      }
    }
  }
  function tree(i,j){
    const p=C(),v=hash(i,j,63),x=i*T+8,y=j*T+14,h=6+floor(v*4);
    const pink=hash(i,j,12)>(SEA==='spring' ? .6 : .49);
    const [a,b,c,d]=[p[5],...p.slice(pink?10:7,pink?13:10)];
    rr('#46784a55',x-7,y-2,15,4);rr('#37596044',x-4,y,10,2);
    r('#80543c',x-2,y-7,5,8);r('#bf8450',x-1,y-5,2,5);r('#edac63',x-1,y-2,1,2);
    if(v<.25&&SEA!=='spring'){
      for(let l=0;l<3;l++){
        const w=7-l*2;
        for(let f=0;f<w;f++)r(f===0?a:f<3?b:c,x-w+f,y-3-l*4-f,2*(w-f)+1,1);
        r(SEA==='winter'?'#fff':d,x-2,y-7-l*3,4,2);
      }
    }else{
      rr(a,x-7,y-h-1,15,h-1);
      bush(x-4,y-5,4,a,b,c,d);bush(x+4,y-6,4,a,b,c,d);bush(x,y-h-1,5,a,b,c,d);
      r(c,x-4,y-5,5,1);r(b,x+1,y-4,3,1);r(d,x-3,y-6,2,1);
      if(pink&&SEA==='spring'){r('#fff2ef',x+2,y-7,2,1);r('#fff2ef',x-4,y-4,1,1)}
      if(SEA==='summer'&&v>.7){r('#fd8253',x+4,y-5,2,2);r('#ffda64',x-3,y-7,2,2)}
    }
    if(SEA==='winter'){rr('#f9fdff',x-4,y-h-5,9,4);r('#eefaff',x-6,y-8,4,2)}
    trees.push([x,y-h,v,pink]);
  }
  // 取鄰格決定岸線。小幅度的曲線全部留在水格內，釣點及碰撞格不變。
  function lake(i,j){
    const x=i*T,y=j*T,p=C();
    const edge=[!isWater(i-1,j),!isWater(i+1,j),!isWater(i,j-1),!isWater(i,j+1)];
    const deep=!edge.includes(true);
    const ice=SEA==='winter',pal=ice?['#d5fafa','#a1e0ef','#78c3e1','#64acd4']:['#aff5e0','#6cdac9','#4fc5c2','#3eb2c0'];
    const shore=[p[0],ice?'#aacbda':'#699f58',ice?'#f9fdff':'#e7bc77',ice?'#c6fbff':'#ffe6a4',pal[0],pal[1]];
    for(let b=0;b<16;b++){
      let start=0,prev;
      for(let a=0;a<=16;a++){
        const u=x+a,v=y+b;
        let h=100;
        if(!deep){
          const l=edge[0]?a:50,rt=edge[1]?15-a:50,t=edge[2]?b:50,bt=edge[3]?15-b:50;
          const dx=Math.min(l,rt),dy=Math.min(t,bt);
          h=Math.min(dx,dy)-.95*sin((dx<dy?v:u)*.32)-.5*sin((dx<dy?v:u)*.88);
          if(dx<7&&dy<7)h-=Math.max(0,4-(dx+dy)*.5);
        }
        const col=h<4?shore[Math.max(0,Math.min(5,floor(h)+2))]:h<6?pal[1]:sin(v/3+sin(u/8))+sin(u/19)>.15?pal[2]:pal[3];
        if(a&&(col!==prev||a===16)){r(prev,x+start,y+b,a-start,1);start=a}
        prev=col;
      }
    }
    const q=hash(i,j,40);
    water.push([x+8,y+8,q,deep]);
    if(deep&&q>.78&&!ice){
      rr('#287f7c',x+3,y+5,10,7);rr('#83cd67',x+3,y+4,10,7);r('#bef083',x+4,y+5,6,1);
      r('#3bb9b4',x+10,y+7,3,1);flower(x+7,y+4,'#ffcee0');
    }else if(edge[0]&&q<.6){for(let z=0;z<3;z++){r('#428959',x+z*2,y+7-z*2,1,6);r('#a6ce6d',x+1+z*2,y+6-z*2,1,4)}}
  }
  function makeMap(){
    const c=document.createElement('canvas');c.width=W*T;c.height=H*T;
    const save=g;g=c.getContext('2d');
    plants=[];water=[];trees=[];lights=[];steps=[];stepId=pl.step;
    try{
      for(let j=0;j<H;j++)for(let i=0;i<W;i++){
        const k=at(i,j);
        if(k===WA) {if(scene!=='plaza'||i!==PXO+10||j!==PYO+7)lake(i,j)}
        else if(road(k))path(i,j);
        else meadow(i,j);
      }
      for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(at(i,j)===TR)tree(i,j);
    }finally{g=save}
    cache=c;key=scene+'/'+SEA;
  }
  function horizon(now,dark){
    const c=rgbS(mixC(SEA==='winter'?[154,185,197]:[78,142,132],[34,38,74],dark));
    for(let i=0;i<80;i++){
      let x=i*4,h=3+floor(hash(i,2,3)*6);
      r(c,x,-h+3,5,h-3);r(c,x+1,-h+1,3,3);r(c,x+2,-h,1,1);
    }
    if(dark>.6||low())return;
    for(let i=0;i<5;i++){
      const x=R((now/95)%460-70+i*8),y=R(-37+sin(now/1200)*4+Math.abs(i-2)*3);
      const f=R(sin(now/120+i));
      r('#476587',x,y,3,1);r('#476587',x-1,y+f,1,1);r('#476587',x+3,y+f,1,1);
    }
  }
  function pondMotion(t,w,dark){
    const l=low();
    for(const [x,y,q,deep] of water){
      const phase=t/670+q*32;
      const u=x+R(3*sin(phase*.5)),v=y+R(3*sin(phase*.72));
      if(q<.75)r(dark>.5?'#c1efff99':'#dbfffaad',u-2,v,3+R(2*sin(phase)),1);
      if(!l&&deep&&q<.13){
        const fx=x+R(6*sin(phase*.48)),fy=y+R(3*sin(phase*.91));
        const s=Math.cos(phase*.48)>0?-1:1;
        rr('#13667b8c',fx-2,fy,5,3);r('#14658188',fx+s*3,fy+(sin(phase*4)>0?0:1),1,2);
        r('#adf5dc',fx-s,fy,1,1);
      }
      if(!l&&w.wet&&!w.snow){
        const p=(t/900+q*9)%1,n=floor(p*5);
        if(p<.75){r('#f2ffffbb',u-n,v,1,1);r('#f2ffffbb',u+n,v,1,1);r('#e1ffffa6',u-1,v+1,3,1)}
      }else if(q>.2&&q<.75&&sin(phase*1.4)>.92){r('#fffde9',u-1,v,3,1);r('#fffde9',u,v-1,1,3)}
    }
  }
  // 生長期透過枝葉、花形和小果區分作物，成熟仍使用原本的笑臉和金色進度。
  function crop(x,y,type,progress,now){
    const t=low()?0:now;
    const sw=R(Math.sin(t/720+x*.11+y*.03)*.76);
    rr('#60332555',x+3,y+10,10,4);
    if(progress>=1){drawCrop(x,y,{t:type,p:1},t);return}
    const frost=type==='frost',leaf=frost?'#5cb6c3':'#478f4a',mid=frost?'#a8edec':'#8cd862',hi=frost?'#ffffff':'#daf89b';
    const root=type==='radish'||type==='beet'||frost;
    const far=progress>=.5, height=far?9:4+floor(progress*6);
    r(leaf,x+7,y+13-height,2,height);r(mid,x+7,y+13-height,1,height-1);
    for(const d of [-1,1]){
      const w=far?6:4,u=x+8+(d<0?-w:0),v=y+13-height+(d===1?-1:0)+(far?2:0);
      rr(leaf,u,v,w,4);rr(mid,u+sw,v-1,w,4);r(hi,u+1+sw,v,w-3,1);
      r(leaf,u+(d===1?0:w-2),v+2,2,1);
    }
    if(!far)return;
    const col=CROPS[type].c;
    if(root){
      rr(leaf,x+6+sw,y+2,4,6);r(mid,x+7+sw,y+2,2,4);
      rr('#894331',x+4,y+9,8,5);rr(col,x+5,y+9,6,4);r('#fff2c9',x+6,y+10,2,1);
    }else if(type==='corn'){
      ob('#ffd567','#ae702f',x+6+sw,y+2,5,9);r('#fff2a9',x+7+sw,y+3,1,5);
      r(leaf,x+4,y+8,3,3);r(mid,x+5,y+9,3,3);
    }else if(type==='lotus'){
      for(const k of [-1,1,0])rr(k?'#ffc7d3':'#fa83aa',x+6+sw+k*3,y+1+Math.abs(k)*2,4,5);
      r('#fff9d7',x+7+sw,y+3,1,2);
    }else if(type==='melon'||type==='pumpkin'){
      flower(x+7+sw,y+3,'#ffdb58');
      rr('#7e4c32',x+8,y+8,7,6);rr(col,x+9,y+8,5,5);r(type==='melon'?'#5b9d50':'#df783f',x+11,y+8,1,5);
    }else{
      flower(x+7+sw,y+3,type==='berry'?'#ffe8ff':'#ffe495');
      for(const k of [0,1]){rr('#763952',x+3+6*k,y+9-k,4,4);rr(col,x+3+6*k,y+8-k,4,4);r('#ffe7df',x+4+6*k,y+9-k,1,1)}
    }
  }
  function cast(x,y,w,h,s){
    rr('#39425c23',x+s,y+h-4,w,7);rr('#38355026',x+1,y+h-3,w-1,5);
  }
  function ground(now,w,dark){
    if(key!==scene+'/'+SEA)makeMap();
    ctx.drawImage(cache,0,0);const lite=low(),t=lite?900:now;
    const p=C(),s=R(5*Math.sin((w.min-720)*.0043));
    if(scene==='farm'){cast(34,16,77,48,s);cast(192,16,63,32,s);cast(145,48,31,32,s)}
    if(scene==='town')TOWN_BLD.forEach(b=>cast(b.x*T+2,b.y*T,b.w*T-4,b.h*T,s));
    if(scene==='plaza')for(const b of [CFB,GSB,CHB,TPB,STB])cast(b.x*T+2,b.y*T,b.w*T-4,b.h*T,s);
    for(const [x,y,i,j,q] of plants){
      if(scene==='farm'&&(plots.has(pk(i,j))||yardMap.has(pk(i,j))))continue;
      const lean=R(sin(t/630+x*.07+y*.014)*(w.wet?2:1));
      if(SEA==='winter'){r('#f7fcff',x,y,3,1);continue}
      r(p[3],x,y,3,1);r(p[3],x+1,y-1,1,2);r(p[3],x+lean+1,y-2,1,1);r(p[4],x+3+lean,y-1,1,1);
      if(q>12)dot(p[4],x+1+lean,y-3);
    }
    if(!lite){
      for(const [x,y,q,pink] of trees){
        if(q<.25&&SEA!=='spring')continue;
        const d=R(sin(t/560+x*.047+y*.04));
        r(SEA==='winter'?'#fff':p[pink?12:9],x+d-2,y-2,3,1);
        r(p[pink?11:8],x+d+3,y+1,2,1);
      }
      if(pl.step!==stepId){
        stepId=pl.step;
        if(ready&&pl.prog<1&&Math.abs(pl.x-pl.sx)+Math.abs(pl.y-pl.sy)===1)
          steps.push([pl.sx*T+8,pl.sy*T+14,now,stepId%2?2:-2]);
      }
      const snow=SEA==='winter',age=snow?4200:w.wet?420:300;
      steps=steps.filter(a=>now-a[2]<age).slice(-18);
      for(const [x,y,start,o] of steps){
        let d=(now-start)/age;
        g.globalAlpha=(1-d)*.78;
        if(snow)rr('#91b8d1',x+o,y-1,3,2);
        else if(w.wet){tile('#d6f7ff',x-4*d,y-2*sin(d*3),2,1);tile('#e9ffff',x+5*d,y-3*sin(d*3),1,2)}
        else rr('#f6e4bd',x+o-1,y-R(4*d),3,3);
      }
      g.globalAlpha=1;
    }
    pondMotion(t,w,dark);
  }
  // 屋頂由瓦片、簷口及斜脊組成，位置仍以各棟門口為準。
  function roof(x,y,w,h,pal){
    const [edge,base,light,shine]=pal;
    for(let z=0;z<h;z++){
      const inset=floor((h-1-z)*.5);
      r(edge,x+inset,y+z,w-inset*2,1);
      r(z%5===0?light:base,x+inset+2,y+z,w-inset*2-4,1);
      if(z%5===4)r('#63245835',x+inset+1,y+z,w-inset*2-2,1);
    }
    for(let j=2;j<h-1;j+=5){
      const inset=floor((h-j)*.5);
      for(let i=inset+4+(j%2)*3;i<w-inset-5;i+=7){
        r('#63304f42',x+i,y+j-1,1,3);r(light,x+i+1,y+j-1,1,2);r(shine,x+i+2,y+j-1,2,1);
      }
    }
    ob(light,edge,x+floor(h/2)-2,y-2,w-h+4,4);
    r(shine,x+floor(h/2)+1,y-1,w-h-3,1);
    r(edge,x,y+h,w,2);r('#5a264932',x+2,y+h+2,w-4,2);
    if(SEA==='winter'){
      rr('#f8fdff',x+floor(h/2)-2,y-3,w-h+4,4);r('#d2eaf4',x,y+h-1,w,2);
      for(let i=2;i<w-3;i+=5)r('#ffffff',x+i,y+h-2,4,2+floor(hash(i,y,9)*3));
    }
  }
  const rose=['#914063','#da607d','#f98996','#ffb9b1'],wine=['#773b42','#aa4f43','#dc7354','#f59c6d'];
  function pane(x,y,lit){
    ob('#fcdeb2','#965234',x-1,y-1,16,14);
    r(lit?'#ffca68':'#70b3cd',x+1,y+1,12,10);
    r(lit?'#fff4a5':'#bcebf6',x+1,y+4,12,7);
    r('#fffcec',x+6,y+1,2,10);r('#fffcec',x+1,y+5,12,1);
    for(let i=0;i<3;i++){r('#fff1d4',x+1,y+i+1,4-i,1);r('#fff1d4',x+9+i,y+i+1,4-i,1)}
    ob('#b96d48','#7d4438',x-2,y+12,18,5);r('#df9454',x,y+13,15,1);
    for(let i=0;i<4;i++)flower(x+i*4,y+11-(i%2),['#f15c65','#fffcb8','#ff8aaa','#f9a141'][i]);
  }
  function lantern(x,y){
    r('#613c42',x,y-3,1,3);ob('#ffbd48','#864045',x-2,y,5,6);
    r('#ffffab',x-1,y+1,2,3);r('#a95f42',x-1,y+6,3,1);
    lights.push([x,y+3,13]);
  }
  function porch(x,y,w,h,lit,roofColors,sign){
    const mx=x+w/2,bot=y+h, line='#8d4d46';
    r('#f5bb82',x+3,bot-24,w-6,24);
    for(let i=0;i<5;i++){r('#ffe1a6',x+4,bot-23+i*4,w-8,3);r('#fff1c8',x+4,bot-23+i*4,w-8,1)}
    for(let a of [x+3,x+25,x+w-28,x+w-6]){r(line,a,bot-24,3,23);r('#cf7e57',a+1,bot-22,1,21)}
    r('#8e5352',x+3,bot-3,w-6,3);
    roof(x,y+1,w,h-26,roofColors);
    for(let a of [x+8,x+w-22]){pane(a,bot-20,lit);lights.push([a+7,bot-14,24])}
    ob('#ab5940','#733a42',mx-8,bot-18,16,18);
    r('#d8884c',mx-6,bot-16,12,15);for(let i=-5;i<5;i+=3)r('#b66b46',mx+i,bot-14,1,12);
    ob(lit?'#ffdf78':'#ade3f7','#935448',mx-5,bot-15,10,7);
    r('#ffe8ba',mx-1,bot-14,2,5);r('#fff598',mx+3,bot-7,2,2);
    rr('#8e504b',mx-10,bot-2,20,3);r('#f28b7c',mx-8,bot-2,16,2);
    for(let i=0;i<10;i++){
      r(line,mx-2-i,bot-32+i,4+2*i,1);
      if(i>1)r('#fff2cb',mx-i+1,bot-32+i,2*i-2,1);
    }
    ob('#ffe2ab',line,mx-10,bot-23,20,6);
    if(sign==='farm'){
      r('#e6566a',mx-3,bot-22,2,2);r('#e6566a',mx,bot-22,2,2);r('#e6566a',mx-2,bot-21,3,2);r('#e6566a',mx-1,bot-19,1,1);
    }else if(sign==='chief'){
      r(line,mx,bot-22,1,5);r('#637689',mx-3,bot-22,7,2);
    }else{r('#b45980',mx-4,bot-22,8,2);r('#b45980',mx-2,bot-21,4,3);r('#fff',mx-1,bot-22,2,1)}
    lantern(mx-11,bot-16);lantern(mx+11,bot-16);
    for(let u of [x+2,x+w-3]){
      bush(u,bot-4,4,'#3a7151','#5b9d58','#83bb4e','#cbe25f');
      flower(u,bot-6,SEA==='winter'?'#fff':'#ff967e');
    }
  }
  function farm(now,lit){
    // 煙囪在新屋脊後，避免舊屋簷從兩邊穿出。
    ob('#d68e66','#82464a',86,9,10,16);
    ob('#eeae71','#82464a',85,8,12,5);
    for(let i=0;i<3;i++){
      const f=(now/2350+i/3)%1;
      g.globalAlpha=.85*(1-f);
      rr('#fffcf4',89+R(4*sin(f*6)),5-R(f*11),4+R(f*4),3+R(f*2));
    }
    g.globalAlpha=1;
    porch(32,16,80,48,lit,rose,'farm');
    // 紅色穀倉與糧倉
    ob('#df7160','#7c423c',193,25,46,23);
    ob('#c9c3b8','#8d877c',241,24,14,23);
    rr('#8d877c',240,19,16,7);
    for(const k of [32,39])r('#8d877c',241,k,14,1);
    r('#7a8590',245,41,6,6);
    for(let i=2;i<47;i+=4){r('#ad4844',192+i,28,1,19);r('#f18b67',193+i,29,1,17)}
    roof(192,14,48,13,['#593b4a','#854447','#b36d50','#dd986c']);
    ob('#fbd6a6','#743c43',206,31,20,17);r('#a84239',208,33,16,13);
    for(let z=0;z<12;z++){r('#ffebbe',208+floor(z*1.25),33+z,2,1);r('#ffebbe',222-floor(z*1.25),33+z,2,1)}
    r('#ffebbe',215,32,2,15);
    ob('#9c4146','#653843',209,14,14,12);ob(lit?'#ffcd70':'#694043','#ffd2a3',211,16,10,8);
    r('#ffda90',215,17,1,6);r('#ffda90',212,20,8,1);
    r('#86444d',215,7,1,7);r('#e96954',216,7,6,3);r('#ffbb79',216,7,6,1);
    for(let k=0;k<3;k++){
      let x=192+[1,7,4][k],y=42-(k===2?5:0);
      ob('#f2ba4a','#97502f',x,y,7,6);r('#ffe49b',x+2,y+1,4,1);r('#b77944',x+3,y+1,1,4);
    }
    r('#e0e6d0',244,27,2,12);r('#90869a',251,26,2,14);lantern(230,32);
    lights.push([216,20,21]);
    // 柴犬保留原本的搖尾巴
    drawShop(false,now);
    for(let a=0;a<8;a++){
      r(a%2?'#d4ebe6':'#3a8eba',144+4*a,55,4,2);r(a%2?'#fff0db':'#5eb7c9',145+4*a,56,2,2);
    }
    for(let a of [144,174]){r('#956546',a,58,2,21);r('#f5c381',a,58,1,21);lantern(a+1,60)}
    r('#7c4946',145,78,30,2);r('#fcce7b',145,73,30,1);
    for(let a of [149,152,167,170]){rr(a%2?'#f06058':'#fbb530',a,69,4,4);r('#71ac42',a+1,68,2,1)}
    lights.push([160,69,23]);
    if(SEA==='winter'){rr('#faffff',146,48,27,3);rr('#fff',241,18,14,3)}
  }
  function town(now,lit){
    for(const b of TOWN_BLD){
      const x=b.x*T,y=b.y*T,w=b.w*T,h=b.h*T;
      if(!['cottage','chief','ranch'].includes(b.t))drawBldg(b,now,lit);
      if(b.t==='chief'||b.t==='cottage'){
        porch(x,y,w,h,lit,b.t==='chief'?['#5a4143','#906244','#b28255','#f4c47e']:rose,b.t);
      }else{
        if(b.t==='ranch'){
          ob('#e6775a','#884139',x+2,y+22,76,26);
          for(let i=4;i<76;i+=5)r('#bf5642',x+i,y+24,1,22);
          roof(x,y+1,80,24,wine);
          ob('#ffdeb2','#894644',x+30,y+29,20,19);
          r('#ae493e',x+32,y+31,16,15);
          for(let i=0;i<14;i++){
            r('#ffeece',x+32+i,y+31+i,2,1);r('#ffeece',x+46-i,y+31+i,2,1);
          }
          r('#fff5cb',x+39,y+31,2,15);
          ob('#facb85','#753f3f',x+32,y+3,16,14);
          ob('#ac6540','#fff4ad',x+34,y+5,12,10);
          r('#ffd892',x+39,y+6,2,8);r('#ffd892',x+35,y+9,10,2);
          r('#824844',x+39,y-10,2,12);r('#dc4847',x+41,y-10,8,4);
          r('#ffc545',x+47,y-10+R(sin(now/480)),3,4);
          for(let u of [x+6,x+60])pane(u,y+29,lit);
        }
        if(b.t!=='pet'||petBuilt()){
          for(let u of [x+4,x+w-5]){lantern(u,y+h-18);flower(u,y+h-4,'#fff7bb')}
          lights.push([x+w/2,y+h-4,25]);
          if(SEA==='winter'&&b.t!=='ranch')rr('#f7fcff',x+8,y,64,3);
        }
      }
    }
    // 村心井架、石階與兩側的花槽
    const x=15*T,y=12*T;
    rr('#997753',x,y+13,16,3);r('#f8ddaf',x+2,y+13,12,1);
    roof(x-2,y-4,20,7,wine);lights.push([x+8,y+8,17]);
    for(const a of [x-4,x+19])flower(a,y+9,'#ff9a9d');
  }
  function fountain(t){
    const x=(PXO+10)*T+8,y=(PYO+7)*T+9;
    for(let j=-21;j<=21;j++){
      const a=floor(Math.sqrt(22*22-j*j));
      r('#887989',x-a,y+j,2*a,1);
      if(Math.abs(j)<20){
        const b=floor(Math.sqrt(400-j*j));r(j>11?'#dfbc9e':'#fff1d5',x-b,y+j-1,b*2,1);
      }
      if(Math.abs(j)<17){
        const b=floor(Math.sqrt(289-j*j));r(j<-10?'#388baa':'#58c8d6',x-b,y+j-1,b*2,1);
      }
    }
    for(let k=0;k<10;k++){
      const a=t/1800+k*.63;
      tile('#aceedd',x+12*Math.cos(a)-1,y+11*sin(a),3,1);
    }
    ob('#c6a990','#936578',x-7,y+1,15,6);r('#ffebbf',x-6,y+1,13,2);
    ob('#efd9b5','#957987',x-4,y-10,9,14);
    ob('#ffeacb','#897187',x-10,y-10,21,6);r('#61c9e2',x-8,y-9,17,2);
    for(let k=-1;k<=1;k+=2)for(let a=0;a<12;a++){
      const p=(t/840+a/12)%1;
      tile(a%3?'#acf9ff':'#fff',x+k*(p*9)-1,y-8-11*sin(p*3.14),2,2);
      if(a<9)tile('#d4faff',x+k*(8+3*p),y-6+11*p,1,3);
    }
    for(let k of [-1,1]){lantern(x+20*k,y+7);flower(x+20*k,y+14,'#f37e99')}
    lights.push([x,y-6,33,'108,230,255']);
  }
  function bunting(x,y,end,t){
    const z=end-x;
    for(let k=0;k<z;k+=2){
      const v=y+R(5*sin(k/z*Math.PI));r('#905844',x+k,v,2,1);
      if(k%8===4){
        const c=['#fd826e','#ffbc42','#57b8a9','#fbede1'][(k>>3)%4];
        r(c,x+k-2,v+1,5,2);r(c,x+k-1,v+3,3,1);dot(c,x+k+sin(t/390+k),v+4);
      }
    }
  }
  function architecture(now,dark){
    const t=low()?600:now;lights=[];
    if(scene==='farm')farm(t,dark>.15);
    if(scene==='town')town(t,dark>.15);
    if(scene==='plaza'){
      fountain(t);
      bunting(193,88,232,t);bunting(264,88,301,t);
      for(const a of [GSB,CFB,CHB,TPB,STB]){
        const left=a.x*T,y=(a.y+a.h)*T-5;
        for(const x of [left+4,left+a.w*T-5]){lantern(x,y-11);flower(x,y,'#fff3bf')}
        lights.push([left+a.w*8,y-7,28]);
      }
      lights.push([248,58,37,'193,143,255'],[248,9,29,'247,204,160']);
    }
    if(scene==='farm'||scene==='town'){
      const y=scene==='farm'?80:176;
      for(const x of [0,(W-1)*T]){
        const west=x===0;
        const c=west?'#298376':'#94508c';
        ob(c,'#724146',x,y-4,16,9);
        for(let i=0;i<3;i++)r('#ffefbb',x+(west?3+i:11-i),y-i,2,2*i+1);
        r('#fff7cd',x+5,y,7,1);lights.push([x+8,y+2,17]);
      }
    }
  }
  const glows=new Map();
  function glow(x,y,size,rgb='255,185,77',a=.8){
    let c=glows.get(rgb);
    if(!c){
      c=document.createElement('canvas');c.width=c.height=72;
      const b=c.getContext('2d'),f=b.createRadialGradient(36,36,0,36,36,36);
      for(let [p,k] of [[0,.86],[.18,.53],[.52,.21],[1,0]])f.addColorStop(p,'rgba('+rgb+','+k+')');
      b.fillStyle=f;b.fillRect(0,0,72,72);glows.set(rgb,c);
    }
    ctx.globalAlpha=a;ctx.drawImage(c,R(x-size),R(y-size),size*2,size*2);ctx.globalAlpha=1;
  }
  function air(now,w,dark,rx,ry){
    g.save();
    const lite=low(),t=lite?0:now,ww=W*T,hh=H*T,sky=scene==='farm'?64:0;
    if(!w.wet&&dark<.6&&scene!=='plaza'){
      const dawn=Math.max(0,1-Math.abs(w.min-415)/125),sunset=Math.max(0,1-Math.abs(w.min-1100)/115);
      if(dawn+sunset>0){
        const fill=g.createLinearGradient(0,0,0,hh);
        fill.addColorStop(0,'rgba(255,209,125,'+((dawn+sunset)*.26)+')');fill.addColorStop(1,'rgba(255,213,163,0)');
        g.fillStyle=fill;g.fillRect(0,0,ww,hh);
        if(!lite)for(let i=0;i<5;i++){
          const x=i*95-95+R(8*sin(t/4500));
          g.fillStyle='rgba(255,250,187,'+(.10*(dawn+sunset))+')';g.beginPath();g.moveTo(x,0);g.lineTo(x+22,0);g.lineTo(x+148,hh);g.lineTo(x+94,hh);g.fill();
        }
      }
    }
    if(dark>.04){
      g.globalCompositeOperation='screen';
      for(const [x,y,radius,col] of lights){
        if(lite&&radius<16)continue;
        glow(x,y,radius,col,Math.min(.79,dark*1.12)*(.94+.05*sin(t/480+x)));
      }
      if(ready)glow(rx*T+8,ry*T+11,31,'255,216,158',.39*dark);
      if(!w.wet&&!lite&&scene!=='plaza')for(let i=0;i<18;i++){
        const x=R(12+hash(i,12,5)*(ww-24)+7*sin(t/1200+i)),y=R(hh*.38+hash(i,6,7)*hh*.58+4*sin(t/840+i*2));
        const a=dark*(.45+.44*sin(t/510+i*3));glow(x,y,6,'221,255,99',a);
        g.globalAlpha=a;r('#fffec4',x,y,1,1);g.globalAlpha=1;
      }
      g.globalCompositeOperation='source-over';
    }
    if(!lite&&!w.wet&&(SEA==='spring'||SEA==='autumn')){
      for(let i=0;i<17;i++){
        const x=(t*.016+hash(i,3,22)*ww+7*sin(t/920+i))%ww;
        const y=(t*.010+hash(i,9,12)*hh+3*sin(t/690+i))%hh;
        g.globalAlpha=.74-dark*.25;
        tile(SEA==='spring'?'#fff2f4':'#ffda66',x,y,2,1);
        if(sin(i+t/210)>-.3)dot(SEA==='spring'?'#ff93b7':'#e56629',x+1,y+1);
      }
    }
    if(w.wet){
      g.globalAlpha=1;
      r(w.snow?'#d5ecff1c':'#455e8c26',0,-sky,ww,hh+sky);
      const n=lite?34:floor(ww*hh/650);
      for(let i=0;i<n;i++){
        const q=hash(i,9,32),z=hash(i,5,6);
        const y=(z*(hh+sky)+now*(w.snow ? .018:.128)*(1+q))%(hh+sky)-sky;
        const x=(ww+q*ww+ (w.snow?6*sin(now/920+i)-.006*now:-.032*now) % ww)%ww;
        if(w.snow)tile(i%2?'#fff':'#f1faffcb',x,y,i%4?1:2,i%4?1:2);
        else{tile('#d6edffa0',x,y,1,3);tile('#e8f8ff87',x-1,y+3,1,2)}
      }
      if(!lite&&!w.snow)for(let i=0;i<35;i++){
        const x=R(4+hash(i,0,2)*(ww-8)),y=R(hash(i,4,5)*hh),p=(now/850+hash(i,3,8))%1;
        if(p>.48||!([G,P].includes(at(x>>4,y>>4))))continue;
        g.globalAlpha=.75-p;
        tile('#eefffc',x-p*7,y-3*sin(p*6),1,1);tile('#ffffff',x+p*8,y-2*sin(p*6),1,1);
        r('#d9faff',x-1,y+1,3,1);
      }
    }
    g.restore();
  }
  return {active,ground,architecture,horizon,air,low,crop};
})();
