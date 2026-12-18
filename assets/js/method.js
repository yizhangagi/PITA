(() => {
'use strict';
const $=id=>document.getElementById(id);
const topics=[
 ['Pixel space',[
  ['Image','Raw RGB input','PITA processes RGB pixels directly, without an external visual encoder or decoder.',2100],
  ['Patch','Patch embedding','Bi-PiT maps each image patch to a visual token for the Transformer.',2900],
  ['RGB','Pixel prediction','Bi-PiT predicts the red, green and blue channels of each patch.',3000]
 ]],
 ['Unified flow',[
  ['Generate','Image generation','A text prompt guides the flow from Gaussian noise to RGB patches.',3000],
  ['Answer','Visual question answering','Given an image and a question, PITA denoises the answer embeddings in parallel.',3800],
  ['Edit','Local image editing','PITA edits the masked region according to the instruction and preserves the surrounding pixels.',3500],
  ['Plan','Spatial planning','PITA jointly predicts a route on the map and the corresponding moves.',3200]
 ]],
 ['Dual Bi-REPA',[
  ['Teachers','Teacher features','PITA combines normalized features from DINOv2 and SigLIP2 into a shared target for each patch.',3400],
  ['Alignment','Feature alignment','A cosine loss aligns patch features from clean and noisy images with the same target.',3500],
  ['Inference','Inference','PITA runs without the visual teachers or the alignment head at inference.',3000]
 ]]
];
const tabs=$('fig-tabs'),steps=$('fig-options'),stage=$('fig-art'),play=$('method-play'),panel=stage.closest('.diagram-live');
const pref=matchMedia('(prefers-reduced-motion: reduce)');
const photo=window.PITA.gallery[3].url,sample=window.PITA.edits[0],plan=window.PITA.plans[0],qa=window.PITA.qa.find(q=>q.task==='Photographer')||window.PITA.qa[0];
const cleanImage=window.PITA_RESEARCH.scenes[0].url;
const blue='var(--accent)',teal='var(--jade)',muted='var(--muted)';
const escapeXML=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const text=(s,x,y,size=22,fill='currentColor',weight=500)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+fill+'" font-size="'+size+'" font-weight="'+weight+'">'+escapeXML(s)+'</text>';
const picture=(url,x,y,w)=>'<image href="'+escapeXML(url)+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+w+'"/>';
const path=(d,c=blue)=>'<path d="'+d+'" stroke-width="1.8" stroke="'+c+'" opacity=".32"/><path class="lesson-pulse" d="'+d+'" stroke="'+c+'" stroke-width="3.5" pathLength="100"/>';
const arrow=(x,y,end,c=blue)=>path('M'+x+' '+y+'H'+end,c)+'<path d="M'+(end-8)+' '+(y-7)+'l8 7-8 7" stroke="'+c+'" stroke-width="2"/>';
function box(label,content){
 stage.innerHTML='<svg viewBox="0 0 680 356" role="group" aria-label="'+escapeXML(label)+'" fill="none" stroke="none">'+content+'</svg>';
}
let topic=0,step=0,playing=false,visible=false,elapsed=0,last=0,raf=0;
let duration=topics[0][1][0][3];
function animate(el,frames,ms=460,delay=0){
 if(pref.matches||!el)return;
 el.animate(frames,{duration:ms,delay,fill:'backwards',easing:'cubic-bezier(.2,.72,.22,1)'});
}
function appear(el,delay=0){
 animate(el,[{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],460,delay);
}

// The selected patch and pixel persist across steps. Values come from the source PNG.
let col=12,row=2,pixelX=6,pixelY=5;
const patchSize=16,gridSize=24,side=gridSize*patchSize;
const original=new Image();
const pixels=new Promise(resolve=>{
 original.onload=()=>{
  const c=document.createElement('canvas');
  c.width=c.height=side;
  const ctx=c.getContext('2d');
  ctx.drawImage(original,0,0,side,side);
  try{resolve(ctx.getImageData(0,0,side,side).data)}catch{resolve(null)}
 };
 original.onerror=()=>resolve(null);
});
original.src=photo;
const rgbAt=(data,x,y)=>{
 const k=((row*patchSize+y)*side+col*patchSize+x)*4;
 return [data[k],data[k+1],data[k+2]];
};
const grid=(x,y,w,n,opacity=.55)=>'<path stroke="white" stroke-opacity="'+opacity+'" stroke-width="1" d="'+Array.from({length:n-1},(_,i)=>'M'+(x+w*(i+1)/n)+' '+y+'v'+w+'M'+x+' '+(y+w*(i+1)/n)+'h'+w).join('')+'"/>';
const marker=(id,w)=>'<g id="'+id+'" pointer-events="none"><rect x="-1.2" y="-1.2" width="'+(w+2.4)+'" height="'+(w+2.4)+'" stroke="#101722" stroke-width="2.4"/><rect width="'+w+'" height="'+w+'" stroke="white" stroke-width="2.1"/></g>';
const target=(id,x,y,w,label,n)=>'<rect id="'+id+'" class="pixel-picker" x="'+x+'" y="'+y+'" width="'+w+'" height="'+w+'" fill="transparent" role="slider" tabindex="0" aria-label="'+label+'" aria-valuemin="1" aria-valuemax="'+(n*n)+'"/>';
function picker(el,n,x0,y0,onChange){
 let x=x0,y=y0,locked=false;
 function choose(x1,y1){
  x=Math.max(0,Math.min(n-1,x1));y=Math.max(0,Math.min(n-1,y1));
  el.setAttribute('aria-valuenow',1+x+y*n);
  el.setAttribute('aria-valuetext','Row '+(y+1)+', column '+(x+1));
  onChange(x,y);
 }
 function locate(e){
  const b=el.getBoundingClientRect(),cx=Math.floor((e.clientX-b.left)*n/b.width),cy=Math.floor((e.clientY-b.top)*n/b.height);
  if(cx!==x||cy!==y)choose(cx,cy);
 }
 el.onpointermove=e=>{if(!locked&&e.pointerType==='mouse')locate(e)};
 el.onclick=e=>{if(e.detail)locate(e);locked=true;pause()};
 el.onkeydown=e=>{
  const dir={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1],Home:[-x,-y],End:[n-1-x,n-1-y]}[e.key];
  if(dir){e.preventDefault();locked=true;pause();choose(x+dir[0],y+dir[1])}
  else if(e.key==='Escape')locked=false;
 };
 choose(x,y);
}
function openStep(i){pause();show(i)}
function showImage(wasPixel){
 box('Full RGB image. Select a location to inspect its patch.',
  '<g id="whole-image">'+picture(photo,172,10,336)+
  '<g id="incoming-grid">'+grid(172,10,336,24,.6)+'</g>'+
  '<rect x="172" y="10" width="336" height="336" fill="transparent" class="pixel-picker" tabindex="0" role="button" id="open-patch" aria-label="Inspect a patch"/></g>');
 const mask=$('incoming-grid');
 const gridFade=()=>animate(mask,[{opacity:0,strokeDasharray:'0 338'},{opacity:1,strokeDasharray:'338 338',offset:.76},{opacity:.6,strokeDasharray:'338 338'}],1020,390);
 if(visible||!playing)gridFade();else enterImage=gridFade;
 if(wasPixel)animate($('whole-image'),[{opacity:0,transform:'scale(.97)',transformOrigin:'340px 178px'},{opacity:1,transform:'none',transformOrigin:'340px 178px'}],360);
 const hit=$('open-patch');
 hit.onclick=e=>{
  if(e.detail){
   const b=hit.getBoundingClientRect();
   col=Math.max(0,Math.min(23,Math.floor(24*(e.clientX-b.left)/b.width)));
   row=Math.max(0,Math.min(23,Math.floor(24*(e.clientY-b.top)/b.height)));
  }
  openStep(1);
 };
 hit.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();openStep(1)}};
}
// Render each sample as one square, with no interpolation between neighbouring pixels.
function plane(data,channel=-1){
 let cells='';
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  const values=rgbAt(data,x,y);
  if(channel!==-1)for(let k=0;k<3;k++)if(k!==channel)values[k]=0;
  cells+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="rgb('+values.join(',')+')"/>';
 }
 return cells;
}
const patchBlock=x=>'<g transform="translate('+x+' 12) scale(18)" shape-rendering="crispEdges" id="patch-samples"></g>'+grid(x,12,288,16,.34);
function showPatch(previous){
 box('The patch grid and a magnified view of the selected patch.',
  '<g id="patch-source">'+picture(photo,12,12,288)+grid(12,12,288,24)+
  marker('focus-patch',12)+target('pick-patch',12,12,288,'Image patch',24)+'</g>'+
  '<path id="guides" stroke="'+blue+'" stroke-dasharray="4 4" stroke-opacity=".7" stroke-width="1.65"/>'+
  '<g id="enlargement">'+patchBlock(380)+'<rect x="380" y="12" width="288" height="288" tabindex="0" role="button" aria-label="Inspect the RGB channels" id="open-rgb" fill="transparent" class="pixel-picker"/></g>'+
  '<g id="patch-labels">'+text('Patch grid',156,342,23,muted)+text('Selected patch',524,342,23,muted)+'</g>');
 const frame=$('focus-patch'),line=$('guides'),zoom=$('enlargement'),samples=$('patch-samples');
 let rgba;
 picker($('pick-patch'),24,col,row,(c,r)=>{
  col=c;row=r;
  const x=12+12*c,y=12+12*r;
  frame.setAttribute('transform','translate('+x+' '+y+')');
  line.setAttribute('d','M'+(x+12)+' '+y+'L380 12 M'+(x+12)+' '+(y+12)+'L380 300');
  if(rgba)samples.innerHTML=plane(rgba);
 });
 const open=$('open-rgb');
 open.onclick=()=>openStep(2);
 open.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();openStep(2)}};
 if(previous===0)animate($('patch-source'),[{transform:'translate(158px,-4px) scale(1.166667)'},{transform:'none'}],480);
 else appear($('patch-source'));
 animate(line,[{opacity:0},{opacity:1}],410,165);appear($('patch-labels'),155);
 pixels.then(data=>{
  if(!samples.isConnected)return;
  if(!data){unavailable();return}
  rgba=data;samples.innerHTML=plane(data);
  const x=12+col*12-380/24,y=12+row*12-.5;
  const from=previous===2?'translate(-368px,22px)':'translate('+x+'px,'+y+'px) scale(.041667)';
  animate(zoom,[{transform:from,opacity:.12},{transform:'none',opacity:1}],545,previous===0?195:20);
 });
}
function unavailable(){
 box('The interactive channel view requires the local preview server.',text('Open the local preview to inspect RGB values.',340,183,23,muted));
}
function showRGB(previous){
 const names=['Red','Green','Blue'],positions=[339,455,571];
 const planes=positions.map((x,k)=>'<g id="plane-'+k+'">'+
  text(names[k],x+48,242,23,muted)+
  '<g transform="translate('+x+' 110) scale(6)" shape-rendering="crispEdges" id="channel-map-'+k+'"></g>'+
  marker('cell-'+k,6)+'</g>').join('');
 box('The selected patch and its red, green and blue channels.',
  '<g transform="translate(0 22)"><g id="pixel-zoom">'+patchBlock(12)+marker('picked-cell',18)+target('pick-pixel',12,12,288,'Pixel in the selected patch',16)+'</g></g>'+planes);
 const samples=$('patch-samples'),hit=$('pick-pixel');
 pixels.then(data=>{
  if(!samples.isConnected)return;
  if(!data){unavailable();return}
  samples.innerHTML=plane(data);
  if(previous===1)animate($('pixel-zoom'),[{transform:'translate(368px,-22px)'},{transform:'none'}],490);
  positions.forEach((x,k)=>{
   $('channel-map-'+k).innerHTML=plane(data,k);
   animate($('plane-'+k),[{opacity:0,transform:'translateX(-32px)'},{opacity:1,transform:'none'}],420,170+85*k);
  });
  picker(hit,16,pixelX,pixelY,(x,y)=>{
   pixelX=x;pixelY=y;
   const values=rgbAt(data,x,y);
   $('picked-cell').setAttribute('transform','translate('+(12+18*x)+' '+(12+18*y)+')');
   hit.setAttribute('aria-valuetext','Red '+values[0]+', green '+values[1]+', blue '+values[2]);
   positions.forEach((p,k)=>{
    $('cell-'+k).setAttribute('transform','translate('+(p+6*x)+' '+(110+6*y)+')');
   });
  });
 });
}

function networkMark(){
 // A schematic of shared computation. The columns illustrate mixing, not layer counts.
 const cols=[4,6,7,6,4].map((n,i)=>Array.from({length:n},(_,j)=>[12+46*i,80+22*(j-(n-1)/2)]));
 const cool='var(--net-blue,#2556b1)',warm='var(--net-green,#078371)';
 const color=y=>y<80?cool:y>80?warm:'var(--net-ink,#18375c)';
 const wire=([x,y],[u,v])=>'M'+x+' '+y+'C'+(x+19)+' '+y+' '+(u-19)+' '+v+' '+u+' '+v;
 let edges='',nodes='',tracks='';
 cols.forEach((row,i)=>row.forEach(([x,y],j)=>{
  if(i)for(const p of cols[i-1]){
   if(Math.abs(p[1]-y)>39)continue;
   edges+='<path d="'+wire(p,[x,y])+'" stroke="'+color((y+p[1])/2)+'" stroke-width="1.36" opacity="'+(Math.abs(p[1]-y)<20?.41:.23)+'"/>';
  }
  const end=i===0||i===4;
  nodes+='<circle cx="'+x+'" cy="'+y+'" r="'+(end?6.2:5.8)+'" fill="var(--net-bg,#fff)" stroke="var(--net-bg,#fff)" stroke-width="3"/>'+
    '<circle cx="'+x+'" cy="'+y+'" r="'+(end?5.4:5.1)+'" fill="'+(end?'var(--net-bg,#fff)':color(y))+'" stroke="'+color(y)+'" stroke-width="'+(end?2.6:1.25)+'"/>';
 }));
 for (const [row,c] of [[[1,1,3,1,1],cool],[[2,4,3,4,2],warm]]){
  const p=row.map((r,i)=>cols[i][r]);
  const d=p.slice(1).map((v,i)=>wire(p[i],v)).join('');
  tracks+='<path d="'+d+'" stroke="'+c+'" stroke-width="2.25" opacity=".72"/><path class="signal-path" d="'+d+'" stroke="'+c+'" stroke-width="3.5" pathLength="1" stroke-dasharray=".23 1.5" stroke-dashoffset=".23"/>';
 }
 return '<g class="network-mark" role="img" aria-label="PITA shared Transformer" stroke-linecap="round" fill="none">'+edges+tracks+nodes+'</g>';
}
function networkSignal(root){
 const signals=Array.from(root.querySelectorAll('.signal-path'));
 return (s,film=false)=>signals.forEach((p,i)=>{
  const time=film?s-1.36-i*2.05:s-.18-i*.6;
  const progress=time<0?0:Math.min(1,(time%(film?4.15:2.5))/(film?.67:1.32));
  p.setAttribute('stroke-dashoffset',.23-progress*1.23);
 });
}
let pulseNetwork=()=>{};
function core(x,y){
 return '<g transform="translate('+x+' '+y+')"><g transform="scale(.704) translate(-104 -80)">'+networkMark()+'</g>'+text('PITA',0,87,23,'currentColor',600)+'</g>';
}

function caption(lines,x,y,size=23,color='currentColor',dy=29){
 return lines.map((s,i)=>text(s,x,y+i*dy,size,color)).join('');
}
function wrap(s,n){
 const lines=[''];
 for(const word of s.split(' ')){
  const i=lines.length-1,current=lines[i];
  if(current&&current.length+1+word.length>n)lines.push(word);
  else lines[i]=current?current+' '+word:word;
 }
 return lines;
}

function caption(lines,x,y,size=23,color='currentColor',dy=29){
 return lines.map((s,i)=>text(s,x,y+i*dy,size,color)).join('');
}
function wrap(s,n){
 const lines=[''];
 for(const word of s.split(' ')){
  const i=lines.length-1,current=lines[i];
  if(current&&current.length+1+word.length>n)lines.push(word);
  else lines[i]=current?current+' '+word:word;
 }
 return lines;
}
function flow(i){
 
 let input,output;
 if(i===0){
  input=caption(['A paper','hummingbird'],121,174,25);
  output=picture(photo,468,90,180);
 }else if(i===1){
  const question=wrap(qa.question,15),answer=wrap(qa.answer,17);
  input=picture(qa.url,49,53,146)+caption(question,122,236,22);
  output=caption(answer,559,178-(answer.length-1)*14.5,22,teal);
 }else if(i===2){
  input=picture(sample.url,35,53,176)+caption(wrap(sample.label,19),122,258,20,'currentColor',26);
  output=picture(sample.result,468,86,180);
 }else{
  input=picture(plan.image,31,85,184);
  output=picture(plan.output,477,57,164)+caption([plan.steps.slice(0,5).join(' '),plan.steps.slice(5).join(' ')],559,259,21,teal);
 }
 const center=[180,169,176,174][i];
 box('Task conditions and predictions of the shared Transformer',
   text('Condition',122,32,24,muted)+text('Prediction',558,32,24,teal)+input+arrow(221,center,255)+core(340,center)+arrow(425,center,459,teal)+
   '<g class="predicted">'+output+'</g>');
}
function features(x,y){
 const cells=Array.from({length:12},(_,k)=>'<rect x="'+(x-70+12*k)+'" y="'+(y-25)+'" width="9" height="50" rx="1.6" fill="'+(k<6?blue:teal)+'" opacity="'+(.55+.4*Math.abs(Math.cos(k)))+'"/>').join('');
 return '<g class="target-bars">'+cells+'</g>'+text('Patch target',x,y+65,23);
}
function align(i){
 if(i===2){flow(1);return}
 if(i===0){
  box('Two frozen visual encoders supply a joint target for each patch.',
   picture(cleanImage,13,92,148)+text('Clean image',87,277,22,muted)+
   path('M161 157C203 157 195 76 239 76')+path('M161 177C203 177 195 259 239 259',teal)+
   '<g id="geometry">'+text('DINOv2',302,83,29,blue,600)+text('Structure',302,117,22,muted)+'</g>'+
   '<g id="semantics">'+text('SigLIP2',302,266,29,teal,600)+text('Semantics',302,300,22,muted)+'</g>'+
   path('M364 76 C447 76 406 151 499 151')+path('M364 259 C447 259 406 182 499 182',teal)+features(579,167));
  appear($('geometry'),80);appear($('semantics'),230);
 }else{
  const blocks=Array.from({length:24},(_,k)=>'<rect x="274" y="'+(71+8*k)+'" width="109" height="'+(k===9?7:5.1)+'" rx="1" fill="'+(k===9?blue:'currentColor')+'" opacity="'+(k===9?1:.2)+'"/>').join('');
  box('Intermediate features from noisy and clean inputs align with a shared target.',
   picture('assets/features/space-noisy.png',34,6,118)+text('Noisy image',93,153,21,muted)+
   picture(cleanImage,34,189,118)+text('Clean image',93,337,21,muted)+
   path('M152 65 C219 65 200 146 274 146')+path('M152 248 C219 248 200 146 274 146',teal)+
   '<g id="stack">'+text('PITA',328,46,25,'currentColor',580)+blocks+text('Middle layer',328,297,22,blue,540)+'</g>'+
   path('M383 146 H506')+text('Cosine loss',445,125,19,muted)+features(587,146));
  appear($('stack'),80);
 }
 const bars=stage.querySelector('.target-bars');
 animate(bars,[{opacity:0,transform:'translateX(-12px)'},{opacity:1,transform:'none'}],530,310);
}

let enterImage=null;
function choose(group,id){[...group.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===id))}
function nav(node,labels,fn){
 node.replaceChildren(...labels.map((s,i)=>{
  const b=document.createElement('button');b.type='button';b.textContent=s;b.onclick=()=>fn(i);return b;
 }));
}
function show(i){
 const previous=stage.dataset.scene||'';
 const old=previous.startsWith('0-')?Number(previous[2]):-1;
 const keyboard=stage.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
 step=i;elapsed=0;last=0;enterImage=null;
 const [,heading,body,ms]=topics[topic][1][i];
 duration=ms;
 choose(steps,i);panel.style.setProperty('--progress','0');
 $('fig-title').textContent=heading;
 $('fig-copy').textContent=body;
 stage.dataset.scene=topic+'-'+i;
 if(topic===0){
  if(i===0)showImage(old>=1);
  if(i===1)showPatch(old);
  if(i===2)showRGB(old);
 }else if(topic===1)flow(i);
 else align(i);
 pulseNetwork=networkSignal(stage);
 for(const el of [$('fig-title'),$('fig-copy'),stage])el.getAnimations().forEach(a=>a.cancel());
 appear($('fig-title'));appear($('fig-copy'),45);
 if(topic!==0||old<0)appear(stage);
 if(keyboard)stage.querySelector('[tabindex="0"]')?.focus({preventScroll:true});
}
function tick(now){
 if(last)elapsed+=Math.min(now-last,125);
 last=now;
 if(elapsed>=duration)show((step+1)%steps.children.length);
 pulseNetwork(elapsed/1000);
 panel.style.setProperty('--progress',String(elapsed/duration));
 raf=requestAnimationFrame(tick);
}
function sync(){
 cancelAnimationFrame(raf);last=0;
 const run=playing&&visible&&!document.hidden&&!document.querySelector('dialog[open]');
 panel.classList.toggle('is-playing',run);
 play.innerHTML='<svg aria-hidden="true"><use href="#'+(playing?'pause':'play')+'"/></svg>';
 play.setAttribute('aria-label',playing?'Pause explanation':'Play explanation');
 if(visible&&enterImage){enterImage();enterImage=null}
 if(run)raf=requestAnimationFrame(tick);
}
function pause(){playing=false;sync()}
function select(i,first=0,hold=false){
 topic=i;choose(tabs,i);
 nav(steps,topics[i][1].map(s=>s[0]),openStep);
 playing=!pref.matches&&!hold;
 show(first);sync();
}
nav(tabs,topics.map(t=>t[0]),i=>select(i));
const entry=new URLSearchParams(location.search).get('method');
const routes={image:[0,0],patch:[0,1,true],rgb:[0,2,true],flow:[1,0],repa:[2,0]};
select(...(Object.hasOwn(routes,entry)?routes[entry]:[0,0]));
play.onclick=()=>{playing=!playing;sync()};
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()},{rootMargin:'0px 0px -8%'}).observe(panel);
document.addEventListener('visibilitychange',sync);
new MutationObserver(sync).observe($('modal'),{attributes:true,attributeFilter:['open']});
pref.addEventListener('change',()=>{playing=!pref.matches;sync()});
})();
