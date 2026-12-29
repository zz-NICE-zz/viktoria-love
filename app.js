(() => {
  const tg = window.Telegram?.WebApp;
  if (tg) { tg.ready(); tg.expand(); }

  const intro = document.getElementById('intro');
  const heartScreen = document.getElementById('heartScreen');
  const message = document.getElementById('message');
  const canvas = document.getElementById('heartCanvas');
  const ctx = canvas.getContext('2d');

  const phrases = [
    'Я тебя люблю', 'I love you', 'Te amo', 'Je t’aime',
    'Ich liebe dich', 'Ti amo', '愛してる', '사랑해',
    '我爱你', 'أحبك', 'Seni seviyorum', 'Kocham cię',
    'Eu te amo', 'Ik hou van jou', 'Mahal kita', 'Te iubesc',
    'Volim te', 'Miluji tě', 'Nakupenda', 'Anh yêu em'
  ];

  let rows = [];
  let heartPath = null;
  let raf = 0;
  let started = false;
  let startTime = 0;
  let w = 0, h = 0, dpr = 1;

  function heartPoint(t) {
    return {
      x: 16 * Math.pow(Math.sin(t), 3),
      y: -(13 * Math.cos(t) - 5 * Math.cos(2*t) -
           2 * Math.cos(3*t) - Math.cos(4*t))
    };
  }

  function makeHeartPath(scale) {
    const path = new Path2D();
    const steps = 1000;
    for (let i = 0; i <= steps; i++) {
      const p = heartPoint(i / steps * Math.PI * 2);
      const x = w / 2 + p.x * scale;
      const y = h / 2 + p.y * scale;
      if (i === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
    path.closePath();
    return path;
  }

  // Finds the exact horizontal span of the heart at a given y.
  function getHorizontalSpan(y, scale) {
    let left = Infinity, right = -Infinity;
    const steps = 800;
    for (let i = 0; i <= steps; i++) {
      const p = heartPoint(i / steps * Math.PI * 2);
      const px = w / 2 + p.x * scale;
      const py = h / 2 + p.y * scale;
      if (Math.abs(py - y) < 100000) {
        // Use the path hit test below to avoid relying on curve sample crossings.
      }
    }
    const scanLeft = w / 2 - 17 * scale;
    const scanRight = w / 2 + 17 * scale;
    let inSpan = false;
    const step = 1.5;
    for (let x = scanLeft; x <= scanRight; x += step) {
      const inside = ctx.isPointInPath(heartPath, x, y);
      if (inside) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        inSpan = true;
      }
    }
    return inSpan ? { left, right } : null;
  }

  function buildRows() {
    rows = [];
    const scale = Math.min(w / 36, h / 31) * 0.88;
    heartPath = makeHeartPath(scale);

    const fontSize = Math.max(9, Math.min(12, w * 0.026));
    const rowGap = Math.max(16, Math.min(21, fontSize * 1.75));
    const phraseGap = Math.max(9, fontSize * 0.9);
    ctx.font = `600 ${fontSize}px Arial, sans-serif`;

    const top = h / 2 - 14 * scale;
    const bottom = h / 2 + 14 * scale;
    let rowIndex = 0;

    for (let y = top + rowGap * 0.55; y < bottom; y += rowGap) {
      const span = getHorizontalSpan(y, scale);
      if (!span) { rowIndex++; continue; }

      // Keep every row centered and fit complete phrases inside the heart.
      const usableWidth = Math.max(0, span.right - span.left - 8);
      const rowItems = [];
      let used = 0;
      let phraseIndex = rowIndex % phrases.length;

      while (true) {
        const phrase = phrases[phraseIndex % phrases.length];
        const width = ctx.measureText(phrase).width;
        const next = used === 0 ? width : used + phraseGap + width;
        if (next > usableWidth) break;
        rowItems.push({ text: phrase, width });
        used = next;
        phraseIndex++;
        if (rowItems.length > 30) break;
      }

      if (rowItems.length) {
        let x = (span.left + span.right - used) / 2;
        const items = rowItems.map((item, index) => {
          const obj = {
            text: item.text,
            x: x + item.width / 2,
            y,
            width: item.width,
            sx: w / 2,
            sy: h + 30,
            delay: rowIndex * 75 + index * 24,
            fontSize
          };
          x += item.width + phraseGap;
          return obj;
        });
        rows.push(items);
      }
      rowIndex++;
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildRows();
  }

  function draw(now) {
    ctx.clearRect(0, 0, w, h);
    const elapsed = now - startTime;

    const glow = ctx.createRadialGradient(
      w / 2, h / 2, 8, w / 2, h / 2, Math.min(w, h) * 0.46
    );
    glow.addColorStop(0, 'rgba(255, 0, 25, .075)');
    glow.addColorStop(1, 'rgba(255, 0, 25, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.clip(heartPath);

    rows.forEach((row, rowIndex) => {
      row.forEach((p, index) => {
        const progress = Math.max(0, Math.min(1, (elapsed - p.delay) / 1300));
        const ease = 1 - Math.pow(1 - progress, 3);
        const y = p.sy + (p.y - p.sy) * ease;

        ctx.save();
        ctx.globalAlpha = 0.12 + 0.88 * ease;
        ctx.font = `600 ${p.fontSize}px Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = rowIndex % 3 === 0 ? '#ff263f' : '#ed102f';
        ctx.shadowColor = '#ff001e';
        ctx.shadowBlur = 5;
        ctx.fillText(p.text, p.x, y);
        ctx.restore();
      });
    });

    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 25, 48, .25)';
    ctx.lineWidth = 1;
    ctx.shadowColor = '#ff001e';
    ctx.shadowBlur = 12;
    ctx.stroke(heartPath);
    ctx.restore();

    raf = requestAnimationFrame(draw);
  }

  document.getElementById('openBtn').addEventListener('click', () => {
    intro.classList.add('hidden');
    heartScreen.classList.remove('hidden');
    if (!started) {
      started = true;
      resize();
      startTime = performance.now();
      raf = requestAnimationFrame(draw);
    }
  });

  function showMessage() {
    message.classList.remove('hidden');
    if (tg) tg.HapticFeedback?.impactOccurred('light');
  }
  function hideMessage() { message.classList.add('hidden'); }

  canvas.addEventListener('click', showMessage);
  document.getElementById('closeBtn').addEventListener('click', hideMessage);
  message.addEventListener('click', e => {
    if (e.target === message) hideMessage();
  });
  window.addEventListener('resize', () => {
    if (started) resize();
  });
  window.addEventListener('beforeunload', () => cancelAnimationFrame(raf));
})();
