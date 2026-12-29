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
    const fontSize = Math.max(8, Math.min(11, w * .027));
    const lineGap = fontSize * 2.15;
    const uniquePhrases = [...new Set(phrases)];
    const rows = [];

    // Find the heart's horizontal bounds at each text row.
    const top = -16 * scale * .82;
    const bottom = 17 * scale * .82;
    for (let y = top; y <= bottom; y += lineGap) {
      const xs = [];
      for (let s = 0; s <= 720; s++) {
        const p = heartPoint((s / 720) * Math.PI * 2, scale);
        if (Math.abs(p.y - y) < lineGap * .48) xs.push(p.x);
      }
      if (xs.length > 1) rows.push({ y, left: Math.min(...xs) + 8, right: Math.max(...xs) - 8 });
    }

    // Fill every horizontal band of the heart, repeating phrases as needed.
    ctx.font = `500 ${fontSize}px Arial, sans-serif`;
    let phraseIndex = 0;
    rows.forEach((row, rowIndex) => {
      const available = row.right - row.left;
      if (available < fontSize * 2.5) return;

      const gap = fontSize * 1.15;
      const chosen = [];
      let used = 0;
      let safety = 0;
      while (safety < 200) {
        const phrase = uniquePhrases[phraseIndex % uniquePhrases.length];
        const width = ctx.measureText(phrase).width;
        const nextWidth = used + (chosen.length ? gap : 0) + width;
        if (nextWidth > available) break;
        chosen.push({ phrase, width });
        used = nextWidth;
        phraseIndex++;
        safety++;
      }

      // Center the packed line inside this row's actual heart width.
      let x = w / 2 + row.left + (available - used) / 2;
      chosen.forEach(item => {
        points.push({
          x,
          y: h / 2 + row.y,
          phrase: item.phrase,
          edge: rowIndex < 2 || rowIndex > rows.length - 3
        });
        x += item.width + gap;
      });
    });
    particles = points.map(p => ({
      x: Math.random() * w, y: Math.random() * h,
      tx: p.x, ty: p.y, phrase: p.phrase, edge: p.edge,
      delay: Math.random() * 500, seed: Math.random() * 6.28
    }));
  }
  function resize() {
    const r=canvas.getBoundingClientRect(); dpr=Math.min(devicePixelRatio||1,2);
    w=r.width; h=r.height; canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0); buildPoints();
  }
  function draw(now) {
    ctx.clearRect(0, 0, w, h);
    const elapsed = now - startTime;
    const progress = Math.min(1, Math.max(0, (elapsed - 150) / 1900));
    const ease = 1 - Math.pow(1 - progress, 3);

    const scale = Math.min(w/38, h/35) * .88;
    ctx.save();
    ctx.beginPath();
    for (let step = 0; step <= 240; step++) {
      const p = heartPoint((step / 240) * Math.PI * 2, scale);
      const x = w / 2 + p.x, y = h / 2 + p.y;
      if (step === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.clip();

    particles.forEach((p, i) => {
      const local = Math.max(0, Math.min(1, (elapsed - p.delay) / 1500));
      const e = 1 - Math.pow(1 - local, 3);
      const x = w / 2 + (p.x - w / 2) * (1 - e) + (p.tx - w / 2) * e;
      const y = h / 2 + (p.y - h / 2) * (1 - e) + (p.ty - h / 2) * e;

      ctx.globalAlpha = .35 + e * .65;
      ctx.font = `500 ${Math.max(8, Math.min(11, w * .027))}px Arial, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = p.edge ? '#ff8ca9' : '#f06b8d';
      ctx.shadowBlur = 0;
      ctx.fillText(p.phrase, x, y);
    });

    ctx.restore();
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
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
