(() => {
const tg=window.Telegram?.WebApp;if(tg){tg.ready();tg.expand();}
const intro=document.getElementById('intro'),screen=document.getElementById('heartScreen'),msg=document.getElementById('message'),canvas=document.getElementById('heartCanvas'),ctx=canvas.getContext('2d');
const phrases=['Я тебя люблю','I love you','Te amo','Je t’aime','Ich liebe dich','Ti amo','愛してる','사랑해','我爱你','أحبك','Seni seviyorum','Kocham cię','Eu te amo','Ik hou van jou','Mahal kita','Te iubesc'];
let labels=[],raf=0,started=false,start=0,w=0,h=0,dpr=1;
function point(t){return{x:16*Math.sin(t)**3,y:-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))};}
function build(){
 labels=[];const s=Math.min(w/38,h/34)*.88,n=2400,curve=[],lens=[0];
 for(let i=0;i<=n;i++){const p=point(i/n*Math.PI*2);curve.push({x:w/2+p.x*s,y:h/2+p.y*s});if(i){const a=curve[i-1],b=curve[i];lens.push(lens[i-1]+Math.hypot(b.x-a.x,b.y-a.y));}}
 const perimeter=lens[n],fs=Math.max(9,Math.min(12,w*.027)),gap=7;ctx.font=`600 ${fs}px Arial,sans-serif`;
 let d=0,k=0;
 while(d<perimeter){
  const phrase=phrases[k%phrases.length],tw=ctx.measureText(phrase).width,at=d+tw/2;let lo=1,hi=lens.length-1;
  while(lo<hi){const m=(lo+hi)>>1;if(lens[m]<at)lo=m+1;else hi=m;}
  const i=lo,a=curve[i-1],b=curve[i],f=(at-lens[i-1])/Math.max(1,lens[i]-lens[i-1]);
  let angle=Math.atan2(b.y-a.y,b.x-a.x);if(angle>Math.PI/2)angle-=Math.PI;if(angle< -Math.PI/2)angle+=Math.PI;
  labels.push({phrase,x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,angle,fs,sx:Math.random()*w,sy:Math.random()*h,delay:Math.random()*450});
  d+=tw+gap;k++;
 }
}
function resize(){const r=canvas.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);build();}
function draw(now){
 ctx.clearRect(0,0,w,h);const elapsed=now-start;
 const g=ctx.createRadialGradient(w/2,h/2,8,w/2,h/2,Math.min(w,h)*.46);g.addColorStop(0,'rgba(255,0,35,.07)');g.addColorStop(1,'rgba(255,0,35,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 labels.forEach(p=>{const v=Math.max(0,Math.min(1,(elapsed-p.delay)/1750)),e=1-(1-v)**3,x=p.sx+(p.x-p.sx)*e,y=p.sy+(p.y-p.sy)*e;
 ctx.save();ctx.translate(w/2+(x-w/2),h/2+(y-h/2));ctx.rotate(p.angle);ctx.globalAlpha=.12+.88*e;ctx.font=`600 ${p.fs}px Arial,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ff1838';ctx.shadowColor='#ff001e';ctx.shadowBlur=7;ctx.fillText(p.phrase,0,0);ctx.restore();});
 raf=requestAnimationFrame(draw);
}
document.getElementById('openBtn').addEventListener('click',()=>{intro.classList.add('hidden');screen.classList.remove('hidden');if(!started){started=true;resize();start=performance.now();raf=requestAnimationFrame(draw);}});
const show=()=>{msg.classList.remove('hidden');if(tg)tg.HapticFeedback?.impactOccurred('light');},hide=()=>msg.classList.add('hidden');
canvas.addEventListener('click',show);document.getElementById('closeBtn').addEventListener('click',hide);msg.addEventListener('click',e=>{if(e.target===msg)hide();});window.addEventListener('resize',()=>{if(started)resize();});window.addEventListener('beforeunload',()=>cancelAnimationFrame(raf));
})();
