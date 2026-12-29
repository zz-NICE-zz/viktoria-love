(() => {
  const tg = window.Telegram?.WebApp;
  if (tg) { tg.ready(); tg.expand(); }

  const intro = document.getElementById('int(() => {
  const tg=window.Telegram?.WebApp;
  if(tg){tg.ready();tg.expand();}
  const intro=document.getElementById('intro'), screen=document.getElementById('heartScreen');
  const message=document.getElementById('message'), canvas=document.getElementById('heartCanvas');
  const ctx=canvas.getContext('2d');
  const phrases=['Я тебя люблю','I love you','Je t’aime','Te amo','Ich liebe dich','Ti amo','愛してる','사랑해','我爱你','أحبك','Σ’ αγαπώ','Seni seviyorum','Я кохаю тебе','אני אוהב אותך','मैं तुमसे प्यार करता हूँ','ผมรักคุณ','Kocham cię','Eu te amo','Ik hou van jou','Jeg elsker deg','Jag älskar dig','Mahal kita','Nakupenda','Te iubesc','Volim te','Miluji tě','愛してるよ','আমি তোমাকে ভালোবাসি','Люблю тебя'];
  let dots=[],raf=0,started=false,start=0,w=0,h=0,dpr=1,path;
  function curve(t){return {x:16*Math.sin(t)**3,y:-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))};}
  function outline(scale){
    const p=new Path2D(),n=720;
    for(let i=0;i<=n;i++){const q=curve(i/n*Math.PI*2),x=w/2+q.x*scale,y=h/2+q.y*scale;i?p.lineTo(x,y):p.moveTo(x,y);}
    p.closePath();return p;
  }
  function inside(x,y,s){
    let hit=false,prev=curve(0),x1=w/2+prev.x*s,y1=h/2+prev.y*s;
    for(let i=1;i<=360;i++){const q=curve(i/360*Math.PI*2),x2=w/2+q.x*s,y2=h/2+q.y*s;
      if((y1>y)!==(y2>y) && x<(x2-x1)*(y-y1)/(y2-y1)+x1)hit=!hit;
      x1=x2;y1=y2;
    }return hit;
  }
  function build(){
    dots=[];const s=Math.min(w/36,h/31)*.88;path=outline(s);
    const gap=Math.max(10,Math.min(14,w*.027));let row=0;
    for(let y=h/2-14*s;y<=h/2+14*s;y+=gap){
      for(let x=w/2-17*s+(row%2)*gap/2;x<=w/2+17*s;x+=gap){
        if(inside(x,y,s))dots.push({x,y,phrase:phrases[dots.length%phrases.length],sx:Math.random()*w,sy:Math.random()*h,delay:Math.random()*500,seed:Math.random()*6.28,edge:!inside(x,y,s*.91)});
      }row++;
    }
  }
  function resize(){
    const r=canvas.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);build();
  }
  function draw(now){
    ctx.clearRect(0,0,w,h);const elapsed=now-start,pulse=1+Math.sin(now*.0017)*.009;
    const glow=ctx.createRadialGradient(w/2,h/2,8,w/2,h/2,Math.min(w,h)*.48);
    glow.addColorStop(0,'rgba(255,20,78,.12)');glow.addColorStop(1,'rgba(255,20,78,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    ctx.save();ctx.clip(path);
    dots.forEach((p,i)=>{
      const v=Math.max(0,Math.min(1,(elapsed-p.delay)/1900)),e=1-(1-v)**3;
      const x=p.sx+(p.x-p.sx)*e+Math.sin(now*.00055+p.seed)*1.1*e;
      const y=p.sy+(p.y-p.sy)*e+Math.cos(now*.0006+p.seed)*1.1*e;
      const size=Math.max(6,Math.min(9,w*.020));
      ctx.globalAlpha=.22+e*.78;ctx.font=`${p.edge?'600':'400'} ${size}px Arial,sans-serif`;
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=p.edge?'#ff91ad':(i%4===0?'#ff477e':'#df5279');
      ctx.shadowColor='#ff174f';ctx.shadowBlur=p.edge?8:3;
      ctx.fillText(p.phrase,w/2+(x-w/2)*pulse,h/2+(y-h/2)*pulse,size*8.5);
    });
    ctx.restore();ctx.save();ctx.strokeStyle='rgba(255,91,132,.48)';ctx.lineWidth=1.1;ctx.shadowColor='#ff174f';ctx.shadowBlur=15;ctx.stroke(path);ctx.restore();
    ctx.globalAlpha=1;ctx.shadowBlur=0;raf=requestAnimationFrame(draw);
  }
  document.getElementById('openBtn').addEventListener('click',()=>{
    intro.classList.add('hidden');screen.classList.remove('hidden');
    if(!started){started=true;resize();start=performance.now();raf=requestAnimationFrame(draw);}
  });
  const show=()=>{message.classList.remove('hidden');if(tg)tg.HapticFeedback?.impactOccurred('light');};
  const hide=()=>message.classList.add('hidden');
  canvas.addEventListener('click',show);document.getElementById('closeBtn').addEventListener('click',hide);
  message.addEventListener('click',e=>{if(e.target===message)hide();});
  window.addEventListener('resize',()=>{if(started)resize();});
  window.addEventListener('beforeunload',()=>cancelAnimationFrame(raf));
})();ro');
  const heartScreen = document.getElementById('heartScreen');
  const message = document.getElementById('message');
  const canvas = document.getElementById('heartCanvas');
  const ctx = canvas.getContext('2d');
  const phrases = [
    'Я тебя люблю','I love you','Je t’aime','Te amo','Ich liebe dich','Ti amo',
    '愛してる','사랑해','我爱你','أحبك','Σ’ αγαπώ','Seni seviyorum',
    'Я кохаю тебе','אני אוהב אותך','मैं तुमसे प्यार करता हूँ','ผมรักคุณ',
    'Kocham cię','Eu te amo','Ik hou van jou','Jeg elsker deg',
    'Jag älskar dig','Mahal kita','Nakupenda','אני אוהבת אותך',
    'Люблю тебя','Amo-te','אני אוהב אותך','আমি তোমাকে ভালোবাসি',
    'Te iubesc','Volim te','Miluji tě','愛してるよ','Я тебя обожаю'
  ];
  let points = [], particles = [], raf = 0, started = false, startTime = 0;
  let w = 0, h = 0, dpr = 1;

  function heartPoint(t, scale) {
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));
    return {x:x*scale, y:y*scale};
  }
  function buildPoints() {
    points = [];
    const scale = Math.min(w/38, h/35) * .88;
    // Dense interior sampling plus a brighter outer contour.
    for (let i=0;i<1900;i++) {
      const t = Math.random()*Math.PI*2;
      const p = heartPoint(t,1);
      const shrink = Math.sqrt(Math.random()) * .96;
      points.push({x:w/2+p.x*scale*shrink, y:h/2+p.y*scale*shrink,
        phrase:phrases[Math.floor(Math.random()*phrases.length)], edge:shrink>.88});
    }
    for (let i=0;i<440;i++) {
      const t = Math.random()*Math.PI*2, p=heartPoint(t,1);
      points.push({x:w/2+p.x*scale, y:h/2+p.y*scale,
        phrase:phrases[Math.floor(Math.random()*phrases.length)], edge:true});
    }
    particles = points.map(p=>({x:Math.random()*w,y:Math.random()*h,tx:p.x,ty:p.y,
      phrase:p.phrase,edge:p.edge,delay:Math.random()*900,seed:Math.random()*6.28}));
  }
  function resize() {
    const r=canvas.getBoundingClientRect(); dpr=Math.min(devicePixelRatio||1,2);
    w=r.width; h=r.height; canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0); buildPoints();
  }
  function draw(now) {
    ctx.clearRect(0,0,w,h);
    const elapsed=now-startTime;
    const progress=Math.min(1,Math.max(0,(elapsed-150)/2300));
    const ease=1-Math.pow(1-progress,3);
    const pulse=1+Math.sin(now*.0018)*.012;
    // faint halo
    const glow=ctx.createRadialGradient(w/2,h/2,10,w/2,h/2,Math.min(w,h)*.48);
    glow.addColorStop(0,'rgba(255,20,78,.10)');glow.addColorStop(1,'rgba(255,20,78,0)');
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    particles.forEach((p,i)=>{
      const local=Math.max(0,Math.min(1,(elapsed-p.delay)/1900));
      const e=1-Math.pow(1-local,3);
      const driftX=Math.sin(now*.0005+p.seed)*2.5;
      const driftY=Math.cos(now*.0006+p.seed)*2.5;
      const x=(Math.random()<0 ? 0 : (w*.5+(p.x-w*.5)*(1-e)+ (p.tx-w*.5)*e*pulse))+driftX*e;
      const y=(h*.5+(p.y-h*.5)*(1-e)+(p.ty-h*.5)*e*pulse)+driftY*e;
      const alpha=.25+e*.75;
      ctx.globalAlpha=alpha;
      ctx.font=`${p.edge?'500':'400'} ${Math.max(6,Math.min(10,w*.022))}px Arial, sans-serif`;
      ctx.fillStyle=p.edge?'#ff8ca9':(i%4===0?'#ff477e':'#d94b73');
      ctx.shadowColor='#ff174f';ctx.shadowBlur=p.edge?8:3;
      ctx.fillText(p.phrase,x,y);
    });
    ctx.globalAlpha=1;ctx.shadowBlur=0;
    raf=requestAnimationFrame(draw);
  }
  document.getElementById('openBtn').addEventListener('click',()=>{
    intro.classList.add('hidden');heartScreen.classList.remove('hidden');
    if(!started){started=true;resize();startTime=performance.now();raf=requestAnimationFrame(draw);}
  });
  function showMessage(){message.classList.remove('hidden');if(tg)tg.HapticFeedback?.impactOccurred('light');}
  function hideMessage(){message.classList.add('hidden');}
  canvas.addEventListener('click',showMessage);
  document.getElementById('closeBtn').addEventListener('click',hideMessage);
  message.addEventListener('click',e=>{if(e.target===message)hideMessage();});
  window.addEventListener('resize',()=>{if(started)resize();});
  window.addEventListener('beforeunload',()=>cancelAnimationFrame(raf));
})();
