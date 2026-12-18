(()=>{const root=document.querySelector('.pp-stage');if(!root)return;const book=root.querySelector('.pp-book'),pages=[...book.querySelectorAll('.pp-page')],dots=[...root.querySelectorAll('.pp-dots i')],status=root.querySelector('.pp-status'),prev=root.querySelector('.pp-prev'),next=root.querySelector('.pp-next'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),label=status?status.dataset.label||'Page {n} of {t}':'';let current=0,timer,visible=false,held=false;
pages.forEach((p,i)=>{p.style.zIndex=pages.length-i});
function render(){pages.forEach((p,i)=>{p.classList.toggle('is-turned',i<current);p.classList.toggle('is-current',i===current);const hide=i!==current;p.setAttribute('aria-hidden',hide?'true':'false');p.inert=hide});dots.forEach((d,i)=>d.classList.toggle('on',i===current));if(status)status.textContent=label.replace('{n}',current+1).replace('{t}',pages.length)}
function go(i){current=(i+pages.length)%pages.length;render()}
function stop(){clearInterval(timer);timer=null}
function start(){stop();if(reduce.matches||held||!visible||document.hidden)return;timer=setInterval(()=>go(current+1),4200)}
next.addEventListener('click',()=>{held=true;stop();go(current+1)});
prev.addEventListener('click',()=>{held=true;stop();go(current-1)});
book.addEventListener('click',()=>{held=true;stop();go(current+1)});
book.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='Enter'||e.key===' '){e.preventDefault();held=true;stop();go(current+1)}else if(e.key==='ArrowLeft'){e.preventDefault();held=true;stop();go(current-1)}});
root.addEventListener('pointerenter',stop);root.addEventListener('pointerleave',start);
document.addEventListener('visibilitychange',start);reduce.addEventListener?.('change',start);
if('IntersectionObserver' in window){new IntersectionObserver(es=>es.forEach(e=>{visible=e.isIntersecting;start()}),{threshold:.45}).observe(book)}
render()})();
