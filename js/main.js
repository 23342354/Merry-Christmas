{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const root=document.documentElement, landing=$('.landing'), story=$('.story'), tag=$('.tag'), sheet=$('.sheet'), resume=$('.resume');
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const paras=$$('.page p[id]'), scenes=$$('.page section'), links=$$('.bar li a'), shots=$$('.photos img');
let timer=0;
history.scrollRestoration='manual';

/* 화면 전환 */
const show=target=>{
  clearTimeout(timer);
  root.dataset.view='story'; landing.inert=true; story.inert=false;
  if(target)target.scrollIntoView(); else scrollTo(0,0);
  $('h1').focus({preventScroll:true}); track();
};
const close=()=>{
  clearTimeout(timer);
  const was=root.dataset.view;
  root.dataset.view='landing'; landing.inert=false; story.inert=true; scrollTo(0,0);
  resume.hidden=!(+store.get('star:at')>5);
  if(was==='story')tag.focus({preventScroll:true});
};
const open=target=>{
  if(root.dataset.view==='opening'){show(target);return}
  history.pushState({opened:true},'','#story');
  const b=tag.getBoundingClientRect();
  for(const [k,v] of [['--t',b.top],['--r',innerWidth-b.right],['--b',innerHeight-b.bottom],['--l',b.left]])sheet.style.setProperty(k,Math.max(0,v)+'px');
  sheet.getBoundingClientRect();
  root.dataset.view='opening';
  timer=setTimeout(()=>show(target),calm.matches?0:900);
};
const leave=()=>{if(history.state?.opened)history.back(); else{history.replaceState(null,'',location.pathname+location.search);close()}};
const sync=()=>{const h=location.hash.slice(1); if(!h){close();return} show(h==='story'?null:document.getElementById(h))};
tag.addEventListener('click',e=>{e.preventDefault();open()});
resume.addEventListener('click',()=>open(paras[+store.get('star:at')]));
$$('[data-leave]').forEach(b=>b.addEventListener('click',leave));
addEventListener('popstate',sync);
addEventListener('keydown',e=>{if(e.key==='Escape'&&root.dataset.view==='story')leave()});

/* 읽은 만큼 리본이 내려오고, 장면에 맞춰 사진이 바뀐다 */
let queued=false;
const track=()=>{
  queued=false;
  if(root.dataset.view!=='story')return;
  const p=Math.min(1,scrollY/Math.max(1,root.scrollHeight-innerHeight)); root.style.setProperty('--p',p.toFixed(4));
  let now=0; scenes.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.45)now=i});
  links.forEach((a,i)=>i===now?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  shots.forEach(im=>im.classList.toggle('on',im.dataset.name===scenes[now].dataset.bg));
  let lo=0,hi=paras.length-1; while(lo<hi){const m=(lo+hi)>>1; if(paras[m].getBoundingClientRect().bottom>70)hi=m; else lo=m+1}
  store.set('star:at',p>.995?0:lo);
};
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(track)}},{passive:true});
addEventListener('resize',track);
links.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();history.replaceState(history.state,'',a.hash);$(a.hash).scrollIntoView()}));

/* 글자 크기 */
const setSize=n=>{root.dataset.size=n;$('.size').setAttribute('aria-label',`글자 크기 바꾸기, 현재 ${['보통','크게','아주 크게'][n]}`)};
setSize(Math.min(2,+store.get('star:size')||0));
$('.size').addEventListener('click',()=>{
  const keep=paras.find(p=>p.getBoundingClientRect().bottom>70), y=keep?.getBoundingClientRect().top, n=(+root.dataset.size+1)%3;
  setSize(n); store.set('star:size',n); if(keep)scrollBy(0,keep.getBoundingClientRect().top-y);
});
sync();
}
