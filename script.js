const $=s=>document.querySelector(s);

/* ===== 1. Звук (Web Audio API, без аудіофайлів) =====
   AudioContext створюється після першого кліку — так браузер дозволяє автозапуск. */
let ac,soundOn=true;
function bell(f,t,d){                       // один м'який «дзвіночок»
  const n=ac.currentTime+t;
  [[f,.11],[f*2.76,.03]].forEach(([fr,v])=>{
    const o=ac.createOscillator(),g=ac.createGain();
    o.frequency.value=fr;g.gain.setValueAtTime(0,n);
    g.gain.linearRampToValueAtTime(v,n+.01);g.gain.exponentialRampToValueAtTime(.0001,n+d);
    o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d+.05)})}
const SCALE=[523,587,659,784,880,1047,1175,1319];
function sfx(kind,i=0){
  if(!soundOn)return;
  ac=ac||new(window.AudioContext||window.webkitAudioContext)();
  if(ac.state==='suspended')ac.resume();
  const f=SCALE[i%8];
  ({open:[523,659,784,1047],close:[1047,784,659],mute:[784,988],toy:[f,f*1.5]})[kind]
    .forEach((x,k)=>bell(x,k*.09,kind==='toy'?1.1:.8))}
$('#mute').onclick=e=>{soundOn=!soundOn;const b=e.currentTarget;
  b.textContent=soundOn?'🔊':'🔇';b.setAttribute('aria-label',soundOn?'Вимкнути звук':'Увімкнути звук');sfx('mute')};

/* ===== 2. Іграшки на ялинці: ряди [y%, ширина%, [x%…]] — 12 іграшок повторюються, щоб рівномірно заповнити всю ялинку ===== */
const ROWS=[[22,10,[50]],[33,11,[41,59]],[44,12,[33,50,67]],[55,12.5,[26,42,58,74]],[66,13,[19,34.5,50,65.5,81]],[77,13,[13,28,43,57,72,87]],[87,13,[12,27,42,58,73,88]]];
let k=0;
ROWS.forEach(([y,w,xs])=>xs.forEach(x=>{
  const o=document.createElement('i');o.className='orn';
  o.style.cssText=`left:${x}%;top:${y-4}%;width:${w}%`;
  o.innerHTML=`<img src="assets/toy-${String((k*5)%12+1).padStart(2,'0')}.webp" alt="" style="animation-delay:${-k*.6}s">`;  // крок 5 → сусіди не збігаються
  $('#tree').append(o);k++}));

/* ===== 3. Вікно конспектів ===== */
const modal=$('#modal'),catalog=$('#catalog'),reader=$('#reader');let lastFocus;
CONSPECTS.forEach((c,i)=>{
  const li=document.createElement('li'),label=`завантажити ${i+1}`;
  li.innerHTML=`<button class="toy" aria-label="Відкрити конспект ${i+1}"><img src="assets/toy-${String(i+1).padStart(2,'0')}.webp" alt=""></button>`+
    (c.file?`<a class="dl" href="${c.file}" download>${label}</a>`:`<span class="dl">${label}</span>`); // ← посилання беруться з conspects.js
  li.firstChild.onclick=()=>openDoc(i);catalog.append(li)});
function showHint(){reader.className='reader empty';
  reader.innerHTML='<p class="hint">Натисніть на відповідну іграшку з каталога, щоб відкрити потрібний конспект ….</p>'}
function openDoc(i){
  catalog.querySelectorAll('.toy').forEach((b,k)=>b.classList.toggle('on',k===i));
  reader.className='reader';reader.scrollTop=0;
  reader.innerHTML=`<article class="doc"><h2>${CONSPECTS[i].title}</h2>${CONSPECTS[i].html||placeholder(i+1)}</article>`;
  reader.scrollIntoView({behavior:'smooth',block:'nearest'});sfx('toy',i)}
function openM(){lastFocus=document.activeElement;modal.hidden=false;document.body.style.overflow='hidden';$('#close').focus();sfx('open')}
function closeM(){modal.hidden=true;document.body.style.overflow='';lastFocus&&lastFocus.focus();sfx('close')}
showHint();$('#open').onclick=openM;$('#close').onclick=closeM;
modal.addEventListener('click',e=>{if(e.target===modal)closeM()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)closeM()});

/* ===== 4. Сніг (canvas) ===== */
const cv=$('#snow'),cx=cv.getContext('2d');let W,H;
const fit=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight};addEventListener('resize',fit);fit();
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
  const fl=Array.from({length:Math.min(110,innerWidth/9)},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2.6+.8,s:Math.random()*.9+.35,p:Math.random()*6.28}));
  (function tick(){cx.clearRect(0,0,W,H);cx.fillStyle='#fff'; // колір задаємо щокадру: зміна розміру канви його скидає (був чорний сніг)
    for(const f of fl){f.y+=f.s;f.p+=.012;f.x+=Math.sin(f.p)*.4;
      if(f.y>H+5){f.y=-5;f.x=Math.random()*W}
      cx.globalAlpha=.4+f.r/5+Math.sin(f.p*4)*.1;   // легке мерехтіння
      cx.beginPath();cx.arc(f.x,f.y,f.r,0,6.283);cx.fill()}
    requestAnimationFrame(tick)})()}
