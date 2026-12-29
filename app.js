(() => {
  const tg = window.Telegram?.WebApp;
  if (tg) { tg.ready(); tg.expand(); }

  const intro = document.getElementById('intro');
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
