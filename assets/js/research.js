(() => {
'use strict';
const {attention}=window.PITA_RESEARCH;
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const set=(q,text)=>{$(q).textContent=text};
const pressed=(sel,v)=>Array.from($(sel).children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===v)));
function makeButtons(sel,names,action,urls){
  names.forEach((name,i)=>{
    const b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);
    if(urls){const im=new Image();im.loading='lazy';im.src=urls[i];im.alt='';b.append(im)}
    else b.textContent=name;
    b.onclick=()=>action(i);$(sel).append(b);
  });
}
function reveal(el){
  if(!reduced)el.animate([{opacity:.4,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'});
}
function watch(sel,fn,threshold=0){
  new IntersectionObserver(([e])=>fn(e.isIntersecting&&e.intersectionRatio>=threshold),{threshold:[0,threshold]}).observe($(sel));
}
function progress(sel,value,max){$(sel).style.setProperty('--at',100*value/max+'%')}
// The attention sweep uses four controlled 199M checkpoints.
let question=0;
const sigma=[.5,1,2,3],photo=(q,n)=>attention[q].images[n];
function noise(i){
  $('#sigma').value=i;progress('#sigma',i,3);
  const label=sigma[i].toFixed(1);
  set('#sigma-value',label);
  $('#heat').src=photo(question,i+1);pressed('#sigmas',i);reveal($('#heat'));
}
function grounding(i){
  question=i;pressed('#questions',i);set('#query',attention[i].question);
  $('#qa-photo').src=photo(i,0);$('#qa-photo').alt=attention[i].question;
  noise(+$('#sigma').value);
}
makeButtons('#questions',attention.map(v=>v.question),grounding,attention.map((q,i)=>photo(i,0)));
makeButtons('#sigmas',sigma.map(n=>n.toFixed(1)),noise);
$('#sigma').oninput=e=>noise(+e.target.value);
grounding(0);

// Default-budget wall time, in seconds and milliseconds.
const baselines=[['JUICE-2B-DINO',2.52,2429],['JUICE-2B-SigLIP2',2.57,2474],['MF-1',13.49,1446]];
const pita=['PITA 2.1B',1.59,373];
const plots=all('.timings>div');
for(const plot of plots){
  for(let i=0;i<2;i++){
    const row=document.createElement('div');
    row.className='time-row';
    row.innerHTML='<span></span><div><i></i></div><b></b>';
    plot.append(row);
  }
}
function compareTime(index){
  pressed('#baselines',index);
  const other=baselines[index];
  plots.forEach((plot,i)=>{
    const speed=other[i+1]/pita[i+1];
    plot.querySelector('strong').textContent=speed.toFixed(1)+'× faster';
    plot.querySelectorAll('.time-row').forEach((row,j)=>{
      const values=j?other:pita;
      row.querySelector('span').textContent=values[0];
      row.querySelector('b').textContent=values[i+1]+(i?' ms':' s');
      row.querySelector('i').style.transform='scaleX('+values[i+1]/other[i+1]+')';
    });
  });
}
makeButtons('#baselines',baselines.map(r=>r[0]),compareTime);
compareTime(0);
watch('.latency',visible=>{if(visible)$('.latency').classList.add('drawn')},.18);
})();
