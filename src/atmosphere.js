// All paths use a 540 x 304 layout. Each window is masked separately so
// fast foreground trees and distant lights never cross the wooden mullions.
const glass=[
  [[337,85,351,77,349,149,339,149],[368,68,408,50,405,159,368,150],[448,33,506,10,531,148,451,156]],
  [[139,63,170,10,200,3,184,148,133,143],[202,4,305,0,302,151,191,151],[318,0,449,0,454,132,315,152],[462,9,502,29,504,112,465,115]],
  [[227,92,274,88,265,135,230,122],[391,104,422,77,422,151,395,146],[437,76,468,58,468,143,437,151],[485,42,532,16,530,144,483,141]],
  [[268,53,302,47,315,130,256,126],[348,43,386,38,410,132,346,133],[449,31,479,21,498,70,448,128]],
  [[267,75,305,72,308,158,254,158],[337,74,404,64,409,160,337,164],[450,60,488,54,503,95,450,100]],
  [[371,74,386,68,396,146,370,143],[451,43,506,22,524,143,450,146]]
];
const lights=[[[222,138],[291,52],[477,47]],[[30,194],[457,167],[121,32]],[[340,36],[328,90],[232,104]],[[125,98],[263,115],[225,100]],[[402,123],[42,72]],[[218,92],[392,78]]];
let raf=0,paused=false,observer;
export function pauseSky(value){paused=value}
const mod=(n,m)=>((n%m)+m)%m;
// Stable particle seeds and soft light stamps can be shared between scenes.
const seeds=[],halos=new Map();
const random=n=>seeds[n]??=mod(Math.sin(826.93*n+37.3)*3976,1);
function halo(color){
  if(!halos.has(color)){
    const stamp=document.createElement('canvas');
    stamp.width=stamp.height=192;
    const brush=stamp.getContext('2d'),g=brush.createRadialGradient(96,96,0,96,96,96);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    brush.fillStyle=g;brush.fillRect(0,0,192,192);
    halos.set(color,stamp);
  }
  return halos.get(color);
}
const places=[[31,188],[76,221],[178,163],[193,186],[215,130],[243,168],[279,144],[291,158],[388,156],[403,174],[464,193],[506,183],[492,212],[161,235]];
export function atmosphere(canvas,room,reduced,restored){
  cancelAnimationFrame(raf);
  observer?.disconnect();
  const ctx=canvas.getContext('2d'),w=540,h=304,title=room<0,platform=room===6;
  function fit(){
    // Cap the transparent effects layer near HD even on a 4K display.
    const scale=Math.min(3.5,Math.max(2.5,canvas.clientWidth*(window.devicePixelRatio||1)/w));
    const width=Math.round(w*scale),height=Math.round(h*scale);
    if(canvas.width===width&&canvas.height===height)return;
    canvas.width=width;canvas.height=height;ctx.setTransform(width/w,0,0,height/h,0,0);
  }
  const mask=new Path2D();
  for(const p of glass[room]||[]){
    mask.moveTo(p[0],p[1]);
    for(let j=2;j<p.length;j+=2)mask.lineTo(p[j],p[j+1]);
    mask.closePath();
  }
  const dot=(x,y,r,color)=>{
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  };
  function glow(x,y,r,color,opacity){
    ctx.globalAlpha=opacity;ctx.drawImage(halo(color),x-r,y-r,r*2,r*2);ctx.globalAlpha=1;
  }
  function trees(t){
    ctx.save();ctx.clip(mask);
    for(let k=0;k<2;k++)for(let i=0;i<27;i++){
      const x=mod(610*random(i*7+k)-t*(k?39:8),610)-20;
      const base=[167,160,165,147,162,165][room];
      const height=(k?48:22)*(.3+random(i+40)*.65),b=base-height;
      ctx.globalAlpha=k?.35:.23;ctx.fillStyle=['#02142b','#13263c','#122933','#292038','#493347','#7a4947'][room];
      ctx.beginPath();ctx.moveTo(x,b);
      for(let j=1;j<=4;j++){ctx.lineTo(x+height*(.07+j*.025),b+height*j/4);ctx.lineTo(x+height*.03,b+height*j/4)}
      for(let j=4;j>0;j--){ctx.lineTo(x-height*(.07+j*.025),b+height*j/4);ctx.lineTo(x-height*.03,b+height*(j-.9)/4)}
      ctx.closePath();ctx.fill();
      if(!k) dot(x,base-19-random(i*3)*6,.95,'#ffe4a7');
    }
    if(room<=2)flakes(t,115,165);
    if(room===2&&(!restored||t<2)){
      ctx.globalAlpha=.22*(restored?1-t/2:1);ctx.fillStyle='#b4e5ff';ctx.fillRect(0,0,540,180);
      for(let i=0;i<90;i++)dot(random(i)*535,random(i+34)*156,random(i+22)*3,'#e6f0ff');
    }
    ctx.restore();
  }
  function flakes(t,n,bottom){
    for(let i=0;i<n;i++){
      const layer=random(i+31),x=mod(random(i+81)*580-t*(layer*25+6)+Math.sin(t+i)*1.8,580)-10;
      const y=mod(random(i*3)*bottom+t*(layer*12+4),bottom);
      ctx.globalAlpha=.22+.53*layer;dot(x,y,.22+layer*layer*.81,'#edf8ff');
    }ctx.globalAlpha=1;
  }
  function bloom(t){
    ctx.save();
    for(let i=0;i<56;i++){
      const [cx,cy]=places[i%places.length],scale=(.35+random(i)*.55)*Math.min(1,Math.max(0,(t-random(i+1)*1.6)*1.3));
      ctx.save();ctx.translate(cx+random(i*2)*22-11,cy+random(i+1)*19-10);
      ctx.scale(scale,scale);ctx.rotate(i*1.5+.06*Math.sin(t+i));
      for(let j=0;j<5;j++){
        ctx.rotate(Math.PI*2/5);ctx.beginPath();ctx.ellipse(0,-3.3,2.6,4,0,0,Math.PI*2);
        ctx.fillStyle=['#e8b199','#ffe8bf','#ffe6d3','#e2a7a2'][i%4];ctx.fill();ctx.strokeStyle='#a9694c';ctx.lineWidth=.4;ctx.stroke();
      }
      dot(0,0,1.68,'#c87d26');dot(.4,-.4,.75,'#fff09d');ctx.restore()
    }
    glow(175,181,103,'#ffffbf',.14);glow(421,137,88,'#fffacc',.18);
    ctx.restore();
  }
  function exterior(t){
    ctx.save();
    for(let j=0;j<19;j++){
      const progress=mod(t*.19+j/19,1);
      const x=408-progress*144,y=114-48*Math.sqrt(progress)+Math.sin(progress*12)*6;
      glow(x,y,7+progress*24,'#c4d6ee',.13*(1-progress));
    }
    glow(427,156,28,'#ffb447',.46+Math.sin(t*5)*.04);glow(427,156,8,'#ffffdd',.9);
    for(let i=0;i<28;i++){
      const age=mod(t*.78+random(i),1);
      ctx.globalAlpha=.8*(1-age);dot(404-age*(random(i+77)*80+35),225+age*(random(i)*28-18),.54,'#ffca76')
    }
    ctx.restore();
    // Low branches pass at different speeds below the viaduct.
    for(let layer=0;layer<2;layer++){
      for(let j=0;j<12;j++){
        const x=mod(j*187-t*(layer?43:18),760)-80;
        const height=(layer?51:33)*(.42+.84*random(j+layer*8));
        ctx.save();ctx.translate(x,321-height);ctx.scale(height/60,height/60);
        ctx.globalAlpha=layer?.84:.64;
        ctx.fillStyle=layer?'#031320':'#12283d';
        for(let k=0;k<9;k++){
          const y=k*6,reach=k*1.74+3;
          ctx.beginPath();ctx.moveTo(0,y-6);
          for(let q=0;q<2;q++){
            const d=q?-1:1;
            ctx.quadraticCurveTo(d*reach*.3,y+2,d*reach,y+9);
            ctx.lineTo(d*reach*.36,y+7);ctx.lineTo(0,y+12);
          }
          ctx.closePath();ctx.fill();
          ctx.strokeStyle=layer?'#3e5971':'#526983';ctx.lineWidth=1;
          ctx.beginPath();ctx.moveTo(0,y-4);ctx.quadraticCurveTo(reach*.4,y+4,reach*.9,y+8);ctx.stroke();
        }
        ctx.restore();
      }
    }
    flakes(t,200,h);
  }
  function dawn(t){
    glow(113,125,39,'#ffdb8a',.13+.025*Math.sin(t*.94));
    glow(425,209,31,'#ffdb8a',.095+.023*Math.sin(t*1.1));
    for(let i=0;i<6;i++){
      const x=mod(100*i+t*3,630)-45;
      ctx.save();ctx.translate(x,168+Math.sin(i)*11);ctx.scale(3.5,.4);glow(0,0,45,'#fff5dc',.2);ctx.restore()
    }
    for(let i=0;i<7;i++){
      const x=mod(58+t*7+i*13,620)-34,y=67+Math.abs(i-3)*6+Math.cos(i*2)*4+4*Math.sin(.6*t);
      const wing=Math.sin(t*4+i*.46)*2;
      ctx.beginPath();ctx.moveTo(x-5,y-wing);ctx.quadraticCurveTo(x-2,y-1,x,y+1);ctx.quadraticCurveTo(x+2,y-1,x+5,y-wing);ctx.lineWidth=.9;ctx.strokeStyle='#664032';ctx.stroke()
    }
    // A few petals drift away from the bouquet, clear of the wax seal.
    ctx.save();
    for(let i=0;i<5;i++){
      const age=mod(t*(.069+random(i)*.022)+i/5,1);
      const x=438-52*age+Math.sin(t*.74+i)*4,y=187+38*age+random(i+7)*8;
      ctx.globalAlpha=.7*Math.sin(age*Math.PI);
      ctx.fillStyle=i%2?'#ffdb9f':'#f9a18a';
      ctx.beginPath();ctx.ellipse(x,y,1.78,.84+.3*Math.sin(t+i),i+t*.71,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  let last,next=0,t=reduced?5:0;
  function draw(time){
    if(!canvas.isConnected)return;
    raf=requestAnimationFrame(draw);
    if(paused||document.hidden){last=undefined;next=0;return}
    // Carry fractional frame time forward to avoid dropping alternating
    // frames at 59.94 Hz or drawing twice as often on high-refresh panels.
    if(time+.8<next)return;
    if(last!==undefined)t+=Math.min(70,time-last)/1000;
    next=(last===undefined||time-next>=1000/60?time:next)+1000/60;last=time;
    paint();
  }
  function paint(){
    ctx.clearRect(0,0,w,h);
    if(title)exterior(t);
    else if(platform)dawn(t);
    else {
      trees(t);
      for(const [x,y] of lights[room])glow(x,y,44,'#ffba57',.2+.03*Math.sin(t*3+x)+.025*Math.sin(t*5+y));
      if(room===2&&restored){
        bloom(t);
        for(let k=0;k<14;k++) {
          const r=mod(t*12+k*2,25);
          ctx.beginPath();ctx.ellipse(135,223,r,r*.29,0,0,Math.PI*2);
          ctx.globalAlpha=.4*(1-r/25);ctx.strokeStyle='#ffe0a4';ctx.lineWidth=.5;ctx.stroke();
        }
        ctx.globalAlpha=1;
      }
      if(room===5&&restored){
        const strength=Math.min(1,t*.7);
        glow(236,119,96,'#ffd791',.58*strength);
        ctx.fillStyle='#fff2c1';ctx.globalAlpha=strength*.86;ctx.fillRect(235,63,2.5,126);ctx.globalAlpha=1;
      }
      if(room===4&&restored){
        ctx.save();ctx.translate(102,77);ctx.rotate(t*.105);ctx.fillStyle='#3a2518';ctx.fillRect(-.65,-27,1.3,33);dot(0,0,2.4,'#f2bb58');ctx.restore()
      }
      for(let i=0;i<56;i++){
        ctx.globalAlpha=.18+.16*Math.sin(t+i);dot(mod(i*67+Math.sin(t*.3+i)*7,540),mod(320*random(i+9)-t*(random(i)*3+.4),320),.38+random(i)*.56,'#ffe9b6');
      }ctx.globalAlpha=1;
    }
  }
  fit();paint();
  if(typeof ResizeObserver!=='undefined'){
    observer=new ResizeObserver(()=>{fit();if(reduced||paused)paint()});
    observer.observe(canvas);
  }
  if(!reduced)raf=requestAnimationFrame(draw);
}
