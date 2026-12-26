'use strict';
/* 動作只使用畫面時間，不阻擋連續操作，也不傳送新網路訊息。 */
const RexMotion = (() => {
  let work=null,lastMove=0,lastScene='',lastDir='';
  const R=Math.round, sin=Math.sin;
  function start(kind,crop){
    const now=performance.now();
    if(work&&work.kind===kind&&now-work.at<34)return; // 升級工具一排只播一次
    work={kind,crop,at:now,dir:pl.face,x:pl.x,y:pl.y,scene};
    lastMove=now;
  }
  function expression(x,y,face,m,skin){
    if(!m||face==='up')return;
    const id=m.id,front=face==='down',left=face==='left';
    const happy=['happy','heart','laugh','clap','star','music','like','harvest'].includes(id);
    const oh=['wow','what','idea','yawn'].includes(id);
    const sad=id==='sad',angry=id==='angry';
    const eyes=front?[5,9]:left?[4]:[10];
    const lip=front?7:left?6:8;
    const ink='#492e3c';
    for(const u of eyes){
      const a=x+u,b=y+7;
      if(happy||id==='sleepy'||id==='yawn'||sad||m.blink){
        r(skin,a,b,2,2);r(ink,a,b+1,2,1);
        if(happy){r(ink,a,b,2,1);r(skin,a,b+1,2,1);r(ink,a+(u<7?-1:2),b+1,1,1)}
      }
      if(sad){r('#75c2e0',a,b+2,1,2);r('#e5ffff',a,b+2,1,1)}
      if(angry){r(ink,a+(u<7?0:1),b-1,1,1);r(ink,a+(u<7?1:0),b,1,1)}
      if(oh||id==='star'){r(ink,a,b-1,2,3);r('#fff',a,b,1,1)}
    }
    if(oh||id==='laugh'){
      r('#9c3b51',x+lip,y+9,2,2);r('#ff9e90',x+lip,y+10,2,1);
    }else if(happy){
      r('#993d48',x+lip,y+10,2,1);r('#ab5050',x+lip-1,y+9,1,1);r('#ab5050',x+lip+2,y+9,1,1);
    }else if(sad||angry){
      r('#983c49',x+lip,y+9,2,1);r(skin,x+lip,y+10,2,1);
    }
  }
  function stroke(x,y,u,v,col,width){
    const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
    for(let i=0;i<=n;i++)r(col,R(x+(u-x)*i/n),R(y+(v-y)*i/n),width,width);
  }
  function tools(x,y,a,k,skin){
    const f=a.dir,sign=f==='left'?-1:1,s=f==='down'?1:f==='up'?-1:0;
    const h=x+8+sign*(s?4:6),v=y+9+s*2;
    const arc=sin(Math.PI*k),endx=h+R(sign*(s?1:7)*arc),endy=v+R((s?11*s:7)*arc);
    if(a.kind==='hoe'){
      const u=endx+R(3*sign*arc),w=endy-R(10*(1-arc));
      stroke(h,v,u,w,'#673c38',2);stroke(h,v,u,w,'#eead61',1);
      ob('#8d9fb8','#526078',u-3,w-1,7,5);r('#e4fbff',u-2,w,5,1);
      if(k>.33&&k<.78)for(let i=0;i<4;i++)r('#a96642',u-5+i*3,w-R((i%2+2)*sin(k*5-1)),2,2);
    }else if(a.kind==='water'){
      const u=h+sign*2,w=v-2+R(arc*2);
      ob('#3ca4b8','#305778',u-3,w-2,8,7);r('#9fefff',u-2,w-1,6,2);
      const dx=u+sign*6,dy=w+R(s*3*arc);
      stroke(u,w,dx,dy,'#347d9e',2);r('#b6edf8',dx-1,dy-1,3,2);
      for(let i=0;i<6;i++){
        const p=(k*2+i/6)%1;
        const xx=x+8+(s?0:sign*16)+i%3-1,yy=y+9+s*16;
        r(i%2?'#f9ffff':'#86ddff',R(dx+(xx-dx)*p),R(dy+(yy-dy)*p-5*sin(p*Math.PI)),1,2);
      }
    }else if(a.kind==='plant'){
      ob('#ffecab','#a75f41',h-2,v-2,6,7);r('#639a45',h,v,2,2);
      for(let i=0;i<3;i++){
        const p=Math.max(0,Math.min(1,(k-i*.1)*1.3));
        r('#fff8ad',R(h+(x+7+(s?0:16*sign)-h)*p)+i,R(v+(y+8+s*16-v)*p-5*sin(p*Math.PI)),2,1);
      }
    }else if(a.kind==='harvest'){
      const py=y-8-R(10*arc);
      g.save();g.globalAlpha=1-Math.max(0,(k-.75)*4);
      drawCrop(x,py,{t:a.crop,p:1},500);g.restore();
    }
    rr(skin,h-1,v-1,3,3);
  }
  function shadeRain(x,y){
    r('#5f4752',x+15,y-6,1,16);
    for(let i=0;i<6;i++){
      const w=[4,7,9,11,12,13][i];
      r('#874449',x+8-w,y-14+i,w*2,1);r('#ec6955',x+9-w,y-14+i,2*w-2,1);
      r('#ffc15a',x+7-floorHalf(i),y-14+i,3+2*floorHalf(i),1);
    }
    for(let i=0;i<5;i++)r(i%2?'#db5d56':'#ffb35a',x-4+5*i,y-8,4,1);
    r('#ffe7af',x+4,y-13,3,1);r('#8c504a',x+7,y-16,2,2);
  }
  const floorHalf=i=>Math.floor(i/2);
  function draw(x,y,face,moving,phase,ch,fx,now,emo,local,w){
    ch=ch||DEF_CHAR;
    const reduce=RexArt.low();
    if(local){
      if(lastScene!==scene||moving||fx||face!==lastDir||fishing||cooking||paused()){
        lastMove=now;lastScene=scene;lastDir=face;
        if(work&&(moving||fx||work.scene!==scene||face!==work.dir||work.x!==pl.x||work.y!==pl.y))work=null;
      }
    }
    const a=local&&work&&now-work.at<540?work:null;
    const k=a?clamp((now-a.at)/540,0,1):0;
    const idle=local&&!moving&&!fx&&!a&&!paused()&&!fishing&&!cooking;
    const cycle=(now-lastMove)%19000;
    const stretch=idle&&!reduce&&cycle>9900&&cycle<11500;
    const tick=now+((ch.name||'').charCodeAt(0)||0)*29;
    const emoting=emo&&now-emo.at>=0&&now-emo.at<3200;
    const id=emoting?emo.id:stretch?'yawn':a?a.kind:'';
    const move={id,blink:!reduce&&tick%4010<145,lift:0,stride:0};
    if(!reduce&&!fx){
      if(moving){
        const stride=local?sin(Math.PI*pl.prog)*(pl.step%2?1:-1):sin(now/88);
        move.stride=R(2*stride);move.lift=-R(Math.abs(stride));
      }else if(a)move.lift=R(sin(k*Math.PI)*(a.kind==='harvest'?-2:2));
      else move.lift=stretch?-1:(sin(tick/510)>.6?-1:0);
    }
    const skin=SKINS[ch.skin]||SKINS[0];
    const umbrella=RexArt.active()&&w.wet&&!w.snow&&!emoting&&!a&&!fx&&!reduce&&!stretch&&(!local||(!fishing&&!cooking));
    if(a&&face==='up'&&!reduce)tools(x,y,a,k,skin);
    drawPlayerFx(x,y,face,moving,phase,ch,fx,move);
    if(a&&face!=='up'&&!reduce)tools(x,y,a,k,skin);
    if(stretch){
      const h=R(6*sin(Math.PI*(cycle-9900)/1600));
      for(const s of [-1,1]){
        const u=x+8+s*6;
        stroke(u,y+10,u+3*s,y+8-h,skin,2);rr(skin,u+3*s-1,y+7-h,3,3);
      }
    }
    if(umbrella)shadeRain(x,y);
    return umbrella?-18:emoting?-24:a&&a.kind==='harvest'?-21:fx?Math.min(-6,R(fx.dy)-6):-6;
  }
  return {draw,start,expression,cancel(){work=null}};
})();
