(() => {
  const tg=window.Telegram?.WebApp;
  if(tg){tg.ready();tg.expand();}
  const intro=document.getElementById('intro');
  const screen=document.getElementById('heartScreen');
  const message=document.getElementById('message');
  const canvas=document.getElementById('heartCanvas');
  const ctx=canvas.getContext('2d');

  const phrases=[
    'Я тебя люблю','I love you','Te amo','Je t’aime','Ich liebe dich','Ti amo',
    'Seni seviyorum','Kocham cię','Eu te amo','Ik hou van jou','Mahal kita',
    'Nakupenda','Te iubesc','Volim te','Miluji tě','愛してる','사랑해',
    '我爱你','أحبك','Σ’ αγαπώ','Anh yêu em','Aku cinta kamu','Я тебе кохаю'
  ];

  let rows=[], raf=0, started=false, startTime=0, w=0, h=0, dpr=1, heartPath;

  // Heart silhouette; each row is clipped to this exact shape.
  function heartPoint(t){
    return {
      x:16*Math.pow(Math.sin(t),3),
      y:-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))
    };
  }
  function makePath(scale){
    const p=new Path2D(),n=720;
    for(let i=0;i<=n;i++){
      const q=heartPoint(i/n*Math.PI*2);
      const x=w/2+q.x*scale, y=h/2+q.y*scale;
      if(i===0)p.moveTo(x,y);else p.lineTo(x,y);
    }
    p.closePath();return p;
  }
  function buildRows(){
    rows=[];
    const scale=Math.min(w/36,h/31)*.88;
    heartPath=makePath(scale);
    const lineH=Math.max(15,Math.min(20,w*.041));
    const fontSize=Math.max(9,Math.min(12,w*.026));
    ctx.font=`600 ${fontSize}px Arial,sans-serif`;

    // Use a horizontal scanline and the heart path to find the left/right
    // limits for each row. This creates the broad top and tapered point.
    const top=h/2-14*scale, bottom=h/2+14*scale;
    let rowIndex=0;
    for(let y=top+lineH*.55;y<bottom;y+=lineH){
      const spans=[];
      let inSpan=false, startX=0;
      const step=2;
      for(let x=w/2-17*scale;x<=w/2+17*scale;x+=step){
        const inside=ctx.isPointInPath(heartPath,x,y);
        if(inside&&!inSpan){startX=x;inSpan=true;}
        if(!inside&&inSpan){spans.push([startX,x-step]);inSpan=false;}
      }
      if(inSpan)spans.push([startX,w/2+17*scale]);
      if(!spans.length){rowIndex++;continue;}

      const line=[];
      for(const [left,right] of spans){
        let x=left+2;
        let k=rowIndex*7;
        while(x<right-4){
          const phrase=phrases[(k+line.length*3)%phrases.length];
          const tw=ctx.measureText(phrase).width;
          if(x+tw>right)break;
          line.push({
            text:phrase,x:x+tw/2,y,
            sx:Math.random()*w,sy:Math.random()*h,
            delay:Math.random()*850,
            fs:fontSize,
            seed:Math.random()*6.28
          });
          x+=tw+Math.max(7,fontSize*.65);
          k++;
        }
      }
      rows.push(line);
      rowIndex++;
    }
  }
  function resize(){
    const r=canvas.getBoundingClientRect();
    dpr=Math.min(window.devicePixelRatio||1,2);
    w=r.width;h=r.height;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    buildRows();
  }
  function draw(now){
    ctx.clearRect(0,0,w,h);
    const elapsed=now-startTime;
    const glow=ctx.createRadialGradient(w/2,h/2,5,w/2,h/2,Math.min(w,h)*.48);
    glow.addColorStop(0,'rgba(255,0,25,.07)');
    glow.addColorStop(1,'rgba(255,0,25,0)');
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);

    ctx.save();
    ctx.clip(heartPath);
    rows.forEach((line,ri)=>{
      line.forEach((p,i)=>{
        const v=Math.max(0,Math.min(1,(elapsed-p.delay)/2100));
        const e=1-Math.pow(1-v,3);
        const x=p.sx+(p.x-p.sx)*e;
        const y=p.sy+(p.y-p.sy)*e;
        ctx.save();
        ctx.globalAlpha=.18+.82*e;
        ctx.font=`600 ${p.fs}px Arial,sans-serif`;
        ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillStyle=(ri%4===0)?'#ff263f':'#e5092b';
        ctx.shadowColor='#ff001e';ctx.shadowBlur=5;
        ctx.fillText(p.text,x,y);
        ctx.restore();
      });
    });
    ctx.restore();

    // Subtle red silhouette glow, without a hard outline.
    ctx.save();
    ctx.strokeStyle='rgba(255,25,48,.22)';
    ctx.lineWidth=1;
    ctx.shadowColor='#ff001e';ctx.shadowBlur=12;
    ctx.stroke(heartPath);
    ctx.restore();

    raf=requestAnimationFrame(draw);
  }

  document.getElementById('openBtn').addEventListener('click',()=>{
    intro.classList.add('hidden');
    screen.classList.remove('hidden');
    if(!started){
      started=true;resize();startTime=performance.now();
      raf=requestAnimationFrame(draw);
    }
  });
  const show=()=>{message.classList.remove('hidden');if(tg)tg.HapticFeedback?.impactOccurred('light');};
  const hide=()=>message.classList.add('hidden');
  canvas.addEventListener('click',show);
  document.getElementById('closeBtn').addEventListener('click',hide);
  message.addEventListener('click',e=>{if(e.target===message)hide();});
  window.addEventListener('resize',()=>{if(started)resize();});
  window.addEventListener('beforeunload',()=>cancelAnimationFrame(raf));
})();
