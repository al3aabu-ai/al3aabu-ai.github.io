{
const R=document.documentElement,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],ar=()=>R.lang==='ar';
/* the logo leans as ONE piece; its dots must never leave it, move apart or load later */
const logo=$('#mark');$('.hero').onpointermove=e=>{if(e.pointerType==='mouse')logo.style.transform=`translate(-50%,-50%) perspective(1400px) rotateY(${((e.clientX/innerWidth-.5)*9).toFixed(2)}deg) rotateX(${((.5-e.clientY/innerHeight)*7).toFixed(2)}deg)`};$('.hero').onpointerleave=()=>logo.style.transform='';

/* the game keeps its Sadu */
const cv=$('#cloth'),Q=15,P=28,fold=v=>{v%=P;return v<Q?v:P-v},cloth=Cloth(cv,{cell:7,fold:.7});
if(cloth)cloth.pattern(P,P,(x,y)=>{const m=fold(x)+fold(y);return m<2?'r':m<4?'c':m<7?'k':m<9?'c':m<13?'r':m<15?'k':m<17?'c':m<21?'k':m<23?'o':m<26?'c':'r'});

/* 3 */
const cards=$$('.card'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let wait=false;
const slide=()=>{wait=false;if(calm)return;const H=innerHeight;cards.forEach((c,i)=>{const n=cards[i+1],own=Math.max(0,Math.min(1,c.getBoundingClientRect().top/H)),cov=n?Math.max(0,Math.min(1,1-n.getBoundingClientRect().top/H)):0,b=c.firstElementChild.className==='in'?c.firstElementChild:c.querySelector('.in');b.style.transform=cov?`scale(${1-cov*.07})`:'';b.style.opacity=1-cov*.55;c.style.setProperty('--in',own*110+'px')})};
addEventListener('scroll',()=>{if(!wait){wait=true;requestAnimationFrame(slide)}},{passive:true});addEventListener('resize',slide);

/* the game's round: the board, the question (it waits for the visitor to press the buzzer), the answer, the winner */
const rd=$('.round'),rows=['.tv','.ph'].map(q=>[...rd.querySelector(q).querySelectorAll('img')]),bz=$('.buzz'),LEN=[2600,7000,2300,3000,3800];let at=0,tm=0,live=false,ready=false;
const step=i=>{at=i%5;rows.forEach(r=>r.forEach((m,j)=>m.classList.toggle('on',j===at)));bz.classList.toggle('live',at===1);clearTimeout(tm);if(live&&ready&&!(calm&&(at===1||at===4)))tm=setTimeout(()=>step(at+1),LEN[at])};
bz.onclick=()=>step(2);
const seen=()=>{const r=$('.card[data-k=th]').getBoundingClientRect(),n=cards[1].getBoundingClientRect().top,v=r.top<innerHeight*.5&&n>innerHeight*.35&&!document.hidden;if(v!==live){live=v;v?step(at):clearTimeout(tm)}};
addEventListener('load',async()=>{const m=rows.flat();m.forEach(i=>{if(i.dataset.src)i.src=i.dataset.src});await Promise.all(m.map(i=>i.decode().catch(()=>{})));ready=true;if(calm)step(1);else if(live)step(at)});
addEventListener('scroll',seen,{passive:true});document.addEventListener('visibilitychange',seen);addEventListener('resize',seen);seen();
if(cloth){$('.card[data-k=th]').prepend(cv);cloth.show(true);cloth.start()}

const help=k=>{$$('#who button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));$$('.ans').forEach(a=>a.hidden=a.dataset.k!==k)};
$$('#who button').forEach(b=>b.onclick=()=>help(b.dataset.k));help('th');

const lang=l=>{R.lang=l;R.dir=l==='ar'?'rtl':'ltr'};let s=null;try{s=localStorage.getItem('lang')}catch(e){}
lang(s==='ar'||s==='en'?s:(navigator.language||'ar').toLowerCase().startsWith('ar')?'ar':'en');
slide();
$('#lang').onclick=()=>{const l=ar()?'en':'ar';lang(l);try{localStorage.setItem('lang',l)}catch(e){}};
}
