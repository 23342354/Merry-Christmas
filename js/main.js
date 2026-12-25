{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement, landing=$('.landing'), story=$('.story'), logo=$('.logo'), resume=$('.resume');
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const paras=$$('.page p[id]'), scenes=$$('.page section'), lights=$$('.lights li'), shots=$$('.backdrop img'), end=$('.end');
let timer=0;
history.scrollRestoration='manual';

/* 화면 전환 */
const show=(target)=>{
  clearTimeout(timer);
  root.dataset.view='story'; landing.classList.remove('opening'); landing.inert=true; story.inert=false;
  if(target){target.scrollIntoView({block:'start'})}else{scrollTo(0,0)}
  $('h1').focus({preventScroll:true});
  track();
};
const close=()=>{
  const was=root.dataset.view;
  clearTimeout(timer);
  root.dataset.view='landing'; landing.classList.remove('opening'); landing.inert=false; story.inert=true;
  scrollTo(0,0);
  resume.hidden=!(+store.get('star:at')>5);
  if(was==='story')logo.focus({preventScroll:true}); snow();
};
const open=(target)=>{
  if(root.dataset.view==='opening'){show(target);return}
  history.pushState({opened:true},'','#story');
  root.dataset.view='opening'; landing.classList.add('opening');
  timer=setTimeout(()=>show(target),calm.matches?60:3200);
};
const leave=()=>{ if(history.state?.opened){history.back()}else{history.replaceState(null,'',location.pathname+location.search);close()} };
const sync=()=>{ const h=location.hash.slice(1); if(!h){close();return} const el=document.getElementById(h); show(el&&h!=='story'?el:null) };

logo.addEventListener('click',e=>{e.preventDefault();open()});
resume.addEventListener('click',()=>open(paras[+store.get('star:at')]));
$$('[data-leave]').forEach(b=>b.addEventListener('click',leave));
addEventListener('popstate',sync);
addEventListener('keydown',e=>{if(e.key==='Escape'&&root.dataset.view==='story')leave()});

/* 읽은 장면만큼 전구가 켜지고, 별은 끝에서야 켜진다 */
let queued=false;
const track=()=>{
  queued=false;
  if(root.dataset.view!=='story')return;
  const line=innerHeight*.45;
  let now=0; scenes.forEach((s,i)=>{if(s.getBoundingClientRect().top<line)now=i});
  const done=end.getBoundingClientRect().top<innerHeight*.8;
  end.classList.toggle('lit',done);
  lights.forEach((li,i)=>{
    li.classList.toggle('lit',i===lights.length-1?done:i<=now);
    const a=li.firstElementChild; if(i===now)a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current');
  });
  const pic=scenes[now].dataset.bg; shots.forEach(im=>im.classList.toggle('on',im.dataset.name===pic));
  let lo=0,hi=paras.length-1; while(lo<hi){const m=(lo+hi)>>1; if(paras[m].getBoundingClientRect().bottom>80)hi=m; else lo=m+1}
  store.set('star:at',done?0:lo);
};
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(track)}},{passive:true});
addEventListener('resize',track);
lights.forEach(li=>li.firstElementChild.addEventListener('click',e=>{
  e.preventDefault(); const h=e.currentTarget.hash;
  history.replaceState(history.state,'',h); $(h).scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'start'});
}));

/* 글자 크기 */
const setSize=n=>{root.dataset.size=n;$('.size').setAttribute('aria-label',`글자 크기 바꾸기, 현재 ${['보통','크게','아주 크게'][n]}`)};
setSize(Math.min(2,+store.get('star:size')||0));
$('.size').addEventListener('click',()=>{
  const keep=paras.find(p=>p.getBoundingClientRect().bottom>80), y=keep?.getBoundingClientRect().top;
  const n=(+root.dataset.size+1)%3; setSize(n); store.set('star:size',n);
  if(keep)scrollBy(0,keep.getBoundingClientRect().top-y);
});

/* 김 서린 유리를 닦듯, 손끝 자리만 또렷해진다 */
landing.addEventListener('pointermove',e=>{
  landing.classList.add('wiping');
  landing.style.setProperty('--mx',e.clientX+'px'); landing.style.setProperty('--my',e.clientY+'px');
});
landing.addEventListener('pointerleave',()=>landing.classList.remove('wiping'));

/* 눈 */
const cv=$('.snow'), cx=cv.getContext('2d'); let flakes=[], running=false;
const fit=()=>{
  const d=Math.min(devicePixelRatio||1,2); cv.width=innerWidth*d; cv.height=innerHeight*d; cx.setTransform(d,0,0,d,0,0);
  flakes=Array.from({length:Math.min(90,Math.round(innerWidth/13))},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:.7+Math.random()**2*2.8,p:Math.random()*6.3}));
};
const fall=t=>{
  if(root.dataset.view==='story'||calm.matches){running=false;return}
  cx.clearRect(0,0,innerWidth,innerHeight); cx.fillStyle=getComputedStyle(cv).color;
  for(const f of flakes){
    f.y+=.25+f.r*.28; f.x+=Math.sin(t/1700+f.p)*.3;
    if(f.y>innerHeight+5){f.y=-5;f.x=Math.random()*innerWidth}
    cx.globalAlpha=.25+f.r*.16; cx.beginPath(); cx.arc(f.x,f.y,f.r,0,6.3); cx.fill();
  }
  requestAnimationFrame(fall);
};
const snow=()=>{if(!running&&!calm.matches){running=true;requestAnimationFrame(fall)}};
addEventListener('resize',fit); fit();

sync();
}
