(() => {
'use strict';
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const nav=$('#links'),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
for(let n=0;n<24;n++)$('.ruler').append(document.createElement('i'));
all('#links a').forEach((a,i)=>a.style.setProperty('--order',i));
function underline(){
  const a=nav.querySelector('[aria-current]');
  if(!a||!a.offsetWidth)return;
  nav.style.setProperty('--start',a.offsetLeft+'px');
  nav.style.setProperty('--length',a.offsetWidth);
  nav.classList.add('tracking');
}
new MutationObserver(underline).observe(nav,{subtree:true,attributes:true,attributeFilter:['aria-current']});
new ResizeObserver(underline).observe(nav);
underline();
const stage=$('.diagram-live');
new IntersectionObserver(([e])=>stage.classList.toggle('offstage',!e.isIntersecting)).observe(stage);
if(reduced)return;
const ease='cubic-bezier(.2,.74,.22,1)';
const rise=(el,delay=0,distance=15,duration=660)=>{
  if(!el)return;
  el.animate([{opacity:0,transform:'translate3d(0,'+distance+'px,0)'},{opacity:1,transform:'none'}],{delay,duration,easing:ease,fill:'backwards'});
};
const mast=$('.mast');
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  mast.addEventListener('pointermove',e=>{
    const box=mast.getBoundingClientRect();
    $('#pixels').style.transform='translateY(-50%) translate('+((e.clientX-box.left)/box.width-.5)*18+'px,'+((e.clientY-box.top)/box.height-.5)*12+'px)';
  });
  mast.onpointerleave=()=>$('#pixels').style.transform='';
}
let themeTimer;
$('#theme').addEventListener('click',()=>{
  document.documentElement.classList.add('theme-change');
  clearTimeout(themeTimer);themeTimer=setTimeout(()=>document.documentElement.classList.remove('theme-change'),450);
  $('#theme svg').animate([{transform:'rotate(-65deg) scale(.6)'},{transform:'none'}],{duration:480,easing:ease});
},true);
const intro=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting)continue;
    const el=entry.target;intro.unobserve(el);
    if(el.matches('.kicker'))rise(el,0,8,510);
    else if(el.matches('h2'))rise(el,50,14,650);
    else if(el.matches('.lead'))rise(el,115,11,660);
    else if(el.matches('.ground,.showcase,.timings'))[...el.children].forEach((c,i)=>rise(c,i*95,19,720));
    else rise(el,38);
  }
},{rootMargin:'0px 0px 48px'});
all('.section .kicker,.section h2,.section .lead,.gallery-head,.showcase,.table-scroll,.diagram-live>.bar,.ground,.timings,.probe-header,#compare,.editline,#bib').forEach(e=>intro.observe(e));
new MutationObserver(()=>all('#scores tbody tr').forEach((r,i)=>rise(r,Math.min(i,8)*26,5,380))).observe($('#scores'),{childList:true});

})();
