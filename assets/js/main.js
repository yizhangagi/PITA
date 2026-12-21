(() => {
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const {gallery, edits, qa, plans} = window.PITA;
const icon = (id,cls='') => '<svg aria-hidden="true" class="'+cls+'"><use href="#'+id+'"/></svg>';
const tag = (el, cls, text) => {
  const node = document.createElement(el);
  if(cls) node.className = cls;
  if(text) node.textContent = text;
  return node;
};
const press = (parent,index) => [...parent.children].forEach((b,i)=> b.setAttribute('aria-pressed',i===index));
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tween = (el, duration=450) => {if(!reduced) el.animate([{opacity:.25,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration,easing:'cubic-bezier(.2,.75,.2,1)'})};
const dark = () => root.dataset.theme==='dark';
function refreshTheme(){
  $('#theme').innerHTML=icon(dark()?'sun':'moon');
  $('#theme').setAttribute('aria-pressed',dark());
}
refreshTheme();
$('#theme').onclick=()=>{
  root.dataset.theme=dark()?'light':'dark';
  try{localStorage.setItem('pita-theme',root.dataset.theme)}catch{}
  refreshTheme();
};
function menu(show){
  $('#links').classList.toggle('open',show);
  $('#menu').setAttribute('aria-expanded',show);
}
$('#menu').onclick=()=>menu(!$('#links').classList.contains('open'));
document.addEventListener('click',e=>{
  if(!e.target.closest('#menu')) menu(false);
  // Smooth only the native anchor jump. Leave wheel and trackpad scrolling alone.
  if(e.target.closest('a[href^="#"]')&&!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
    root.classList.add('follow-anchor');
    requestAnimationFrame(()=>root.classList.remove('follow-anchor'));
  }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
const links=$$('#links a'), sections=links.map(a=>$(a.hash));
const bar=$('#read-progress'),nav=$('.nav');
const nativeBar=CSS.supports('animation-timeline:scroll(root block)');
let starts=[],end=0,cutoff=0,highlight=links[0],raised=false;
function progress(){
  const y=scrollY;
  if(raised!==(y>12))nav.classList.toggle('elevated',raised=y>12);
  if(!nativeBar)bar.style.transform='scaleX('+(end>0?Math.min(1,y/end):0)+')';
  let i=links.length-1;
  if(y<end-3)while(i>0&&starts[i]>y+cutoff)i--;
  if(highlight!==links[i]){
    highlight.removeAttribute('aria-current');
    highlight=links[i];
    highlight.setAttribute('aria-current','location');
  }
}
// Read section geometry when the layout changes, never on each scroll tick.
function measure(){
  const y=scrollY;
  starts=sections.map(el=>el.getBoundingClientRect().top+y);
  cutoff=Math.max(88,innerHeight*.25);
  end=Math.max(0,root.scrollHeight-innerHeight);
  progress();
}
const layoutObserver=new ResizeObserver(measure);
for(const el of [document.body,nav,...sections])layoutObserver.observe(el);
addEventListener('scroll',progress,{passive:true});
addEventListener('load',measure);
measure();

// Ease discrete mouse notches. Touch, trackpad, keyboard, native overflow and
// reduced-motion scrolling stay with the browser. Do not transform the page.
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let job=0,watch=0,position=0,goal=0,velocity=0,previous=0,written=0,preciseUntil=0;
function stopWheel(){
  if(job)cancelAnimationFrame(job);
  if(watch)clearTimeout(watch);
  watch=0;
  job=0;velocity=0;
}
function interrupted(){
  return Math.abs(scrollY-written)>1||document.hidden||document.fullscreenElement||document.querySelector('dialog:modal');
}
function handOff(){
  stopWheel();
  if(!interrupted())window.scrollTo({top:goal,behavior:reduceMotion.matches?'instant':'smooth'});
}
// If animation frames are throttled, hand the remaining animation to the browser.
// This check never writes a second delta or runs after a user interruption.
function checkFrames(){
  watch=0;
  if(!job)return;
  const remaining=72-(performance.now()-previous);
  if(remaining<=0)handOff();
  else watch=setTimeout(checkFrames,Math.ceil(remaining));
}
function glide(now){
  job=0;
  if(interrupted())return stopWheel();
  if(now-previous>72)return handOff();
  const dt=Math.min(40,Math.max(1,now-previous))/1000;
  previous=now;
  // Critically damped motion integrated in seconds, independent of refresh rate.
  const w=24,decay=Math.exp(-w*dt),offset=position-goal;
  const term=(velocity+w*offset)*dt;
  position=goal+(offset+term)*decay;
  velocity=(velocity-w*term)*decay;
  if(Math.abs(position-goal)<.5||reduceMotion.matches)position=goal;
  const next=position===goal?goal:Math.round(position);
  if(next!==written)window.scrollTo({top:next,behavior:'instant'});
  written=next;
  if(position===goal)return stopWheel();
  job=requestAnimationFrame(glide);
  if(!watch)watch=setTimeout(checkFrames,72);
}
function onWheel(e){
  if(!e.cancelable||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||
     !e.deltaY||reduceMotion.matches||document.hidden||document.fullscreenElement||
     e.target.closest?.('dialog,textarea,select,pre,[contenteditable=true]'))return stopWheel();
  const now=performance.now(),unit=e.deltaMode,amount=e.deltaY;
  if(e.deltaX||(!unit&&Math.abs(amount)<40)){
    preciseUntil=now+180;
    return stopWheel();
  }
  if(now<preciseUntil)return stopWheel();
  const delta=amount*(unit===1?32:unit===2?innerHeight:1);
  const y=scrollY;
  if(!job||Math.abs(y-written)>1||Math.sign(delta)!==Math.sign(goal-position)){
    stopWheel();
    written=position=goal=y;
    previous=now-8;
  }
  goal=Math.max(0,Math.min(end,goal+delta));
  if(goal===y&&!job)return;
  if(!job)glide(now);
  e.preventDefault();
}
document.body.addEventListener('wheel',onWheel,{passive:false});
for(const event of ['pointerdown','keydown','hashchange','resize','pagehide','blur']){
  addEventListener(event,stopWheel,{passive:true,capture:true});
}
document.addEventListener('visibilitychange',stopWheel);


function random(seed){
  return ()=>{ seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296 };
}
const rand=random(78);
const darkTiles=["assets/brand/tiles/0.png","assets/brand/tiles/1.png","assets/brand/tiles/2.png","assets/brand/tiles/4.png","assets/brand/tiles/5.png","assets/generation/mount-fuji.png","assets/brand/tiles/7.png","assets/brand/tiles/9.png","assets/brand/tiles/10.png","assets/brand/tiles/12.png","assets/brand/tiles/13.png","assets/brand/tiles/14.png","assets/brand/tiles/15.png","assets/brand/tiles/16.png","assets/brand/tiles/17.png","assets/brand/tiles/19.png","assets/brand/tiles/21.png","assets/brand/tiles/22.png","assets/brand/tiles/24.png","assets/brand/tiles/26.png","assets/brand/tiles/27.png","assets/brand/tiles/29.png","assets/brand/tiles/30.png","assets/brand/tiles/32.png","assets/brand/tiles/34.png","assets/brand/tiles/35.png","assets/brand/tiles/36.png","assets/brand/tiles/38.png","assets/brand/tiles/39.png","assets/brand/tiles/40.png","assets/brand/tiles/41.png","assets/brand/tiles/42.png","assets/brand/tiles/43.png","assets/brand/tiles/44.png","assets/brand/tiles/45.png","assets/brand/tiles/46.png","assets/resolution/sleeping-fox-384.png","assets/brand/tiles/48.png","assets/brand/tiles/49.png","assets/brand/tiles/51.png","assets/brand/tiles/52.png","assets/brand/tiles/53.png","assets/brand/tiles/54.png","assets/brand/tiles/57.png","assets/brand/tiles/58.png"];
for(let y=0;y<8;y++) for(let x=0;x<27;x++){
  const tile=document.createElementNS('http://www.w3.org/2000/svg','image');
  const tileUrl=darkTiles[Math.floor(rand()*darkTiles.length)];
  tile.setAttribute('href',tileUrl);
  tile.setAttribute('x',x*17);tile.setAttribute('y',y*17);
  tile.setAttribute('width',16.85);tile.setAttribute('height',16.85);
  $('#tiles').append(tile);
  if(!reduced)tile.animate([{opacity:0,transform:'translate('+((x-13)*14)+'px,'+((y-4)*18)+'px)'},{opacity:1,transform:'none'}],{duration:850,delay:(x*31+y*59)%210,fill:'backwards',easing:'cubic-bezier(.24,.8,.2,1)'});
}
function scatter(){
  const c=$('#pixels'), g=c.getContext('2d'), w=c.clientWidth,h=c.clientHeight;
  const d=Math.min(2,devicePixelRatio||1);
  c.width=w*d;c.height=h*d;g.scale(d,d);
  const r=random(422);
  const edge=$('#logo').getBoundingClientRect().width/2;
  const pitch=Math.max(7,edge/14);
  const colors=['#6d69f6','#f9956e','#9682fd','#f485ab','#5ebdec','#ffc34c','#4cd9c4'];
  for(let dir of [-1,1]){
    for(let x=1;x*pitch<w/2-edge;x++)for(let y=-7;y<=7;y++){
      const t=(x*pitch)/(w/2-edge), a=y/7;
      if(r()>.42*(1-.83*t)*(1-Math.abs(a)**1.65))continue;
      const size=pitch*(.28+.67*r());
      g.globalAlpha=(.14+.5*r())*(1-t*.93)*(1-Math.abs(a)*.52);
      g.fillStyle=colors[Math.floor(r()*colors.length)];
      g.fillRect(w/2+dir*(edge+pitch*(x+1))-size/2,h*.5+y*pitch-size/2,size,size);
    }
  }
}
scatter();
addEventListener('resize',()=>{scatter();measure()});

const modal=$('#modal');
$('#dismiss').onclick=()=>modal.close();
modal.onclick=e=>{
  if(e.target!==modal)return;
  const rect=modal.getBoundingClientRect();
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)modal.close();
};
async function copy(button,text,source){
  const label=button.innerHTML;
  button.disabled=true;
  try{await navigator.clipboard.writeText(text);button.textContent='Copied'}
  catch{
    const sel=getSelection(), part=document.createRange();
    part.selectNodeContents(source);sel.removeAllRanges();sel.addRange(part);
    button.textContent=document.execCommand('copy')?'Copied':'Press Ctrl+C';
  }
  setTimeout(()=>{button.innerHTML=label;button.disabled=false},1500);
}
$('#copy-cite').onclick=e=>copy(e.currentTarget,$('#bib').textContent,$('#bib'));

// Project film. Respect manual pause, reduced motion and page visibility.
function mountFilm(){
  const frame=$('#film'),video=frame.querySelector('video'),controls=$('.film-controls');
  const play=$('#film-play'),sound=$('#film-sound'),full=$('#film-full'),seek=$('#film-seek');
  let visible=false,allow=!reduced,dragging=false,hideTimer,raf=0,preparing=false;
  const stamp=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
  const label=(b,s)=>{b.title=s;b.setAttribute('aria-label',s)};
  const display=$('.film-clock');
  let shown='',lastTick=0;
  // Preserve links shared with a film timestamp before the chapter bar was removed.
  const offsets={overview:0,method:6,examples:26,generation:26,resolution:32,understanding:38,editing:44,planning:50,pca:56,grounding:68,helmet:68,pretraining:74,scaling:74,controlled:82,ablation:82,speed:90,mosaic:96};
  let startAt=offsets[new URLSearchParams(location.search).get('chapter')];
  function clock(){
    const t=video.currentTime,duration=Number.isFinite(video.duration)?video.duration:Number(seek.max);
    if(+seek.max!==duration)seek.max=duration;
    if(!dragging&&!video.seeking)seek.value=t;
    seek.style.setProperty('--pct',100*(+seek.value)/duration+'%');
    const t0=stamp(+seek.value);
    if(shown!==t0){
      display.textContent=shown=t0;
      seek.setAttribute('aria-valuetext',t0+' of '+stamp(duration));
    }
  }
  function run(now=performance.now()){
    raf=0;
    if(video.paused||!visible||document.hidden||!frame.classList.contains('show-controls')){
      clock();return;
    }
    if(now-lastTick>=32){clock();lastTick=now}
    raf=requestAnimationFrame(run);
  }
  function sync(){
    const paused=video.paused;
    frame.classList.toggle('playing',!paused);
    frame.classList.toggle('audible',audible());
    label(play,paused?'Play film':'Pause film');label(sound,audible()?'Mute film':'Turn sound on');
    play.querySelector('use').setAttribute('href',paused?'#play':'#pause');
    if(!raf)run();
  }
  function activity(){
    frame.classList.add('show-controls');
    if(!raf)run();
    clearTimeout(hideTimer);
    hideTimer=setTimeout(()=>frame.classList.remove('show-controls'),2350);
  }
  function start(){
    if(preparing)return;
    video.play().catch(()=>{sync();activity()});
  }
  function toggle(){
    allow=video.paused;
    if(allow)start();else video.pause();
    activity();
  }
  function visibility(){
    if(document.hidden||(!visible&&document.fullscreenElement!==frame))video.pause();
    else if(allow&&!dragging)start();
  }
  function expand(){
    if(document.fullscreenElement)document.exitFullscreen();
    else if(frame.requestFullscreen)frame.requestFullscreen().catch(()=>{if(video.webkitEnterFullscreen)video.webkitEnterFullscreen()});
    else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();
    activity();
  }
  function failed(){
    controls.hidden=true;$('#film-file').hidden=false;
    frame.classList.add('film-failed');
  }
  video.addEventListener('error',failed);
  if(video.error){failed();return}
  function metadata(){
    if(preparing)return;
    if(Number.isFinite(startAt)){video.currentTime=startAt;startAt=null}
    $('.film-duration').textContent=stamp(video.duration);
    clock();
  }
  video.addEventListener('loadedmetadata',metadata);
  video.controls=false;video.muted=true;controls.hidden=false;
  // Simple local file servers can return status 200 even for a byte range.
  // Load that response just once and let the media element seek in the Blob.
  if(['127.0.0.1','localhost','[::1]'].includes(location.hostname)){
    preparing=true;
    fetch(video.querySelector('source').src,{headers:{Range:'bytes=0-1'}}).then(async response=>{
      if(response.status===200){
        const objectURL=URL.createObjectURL(await response.blob());
        video.src=objectURL;
        addEventListener('pagehide',e=>{if(!e.persisted)URL.revokeObjectURL(objectURL)});
      }else if(response.body)await response.body.cancel();
    }).catch(()=>{}).finally(()=>{
      preparing=false;video.preload='metadata';if(video.readyState>=1)metadata();visibility();
    });
  }else{video.preload='metadata';if(video.readyState>=1)metadata()}
  frame.classList.add('has-film');
  if(!frame.requestFullscreen&&!video.webkitEnterFullscreen)full.hidden=true;
  play.onclick=toggle;video.onclick=toggle;
// Keep the score running across the video element's native loop seek.
  // Fetch only after a sound gesture. The MP4 carries the same track as fallback.
  const AudioEngine=window.AudioContext||window.webkitAudioContext;
  let ctx,track,loadTrack,voice,enabled=false,manualSeek=false,waiting=false;
  let embedded=!AudioEngine||location.protocol==='file:';
  const audible=()=>embedded?!video.muted:enabled;
  function stopTrack(){
    if(!voice)return;
    const now=ctx.currentTime,{node,gain}=voice;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0,now,.004);
    node.stop(now+.03);
    voice=null;
  }
  function startTrack(){
    if(embedded||!enabled||voice||!track||video.paused||document.hidden||video.seeking||waiting)return;
    const when=ctx.currentTime,pos=video.currentTime;
    const node=ctx.createBufferSource(),gain=ctx.createGain();
    node.buffer=track;node.loop=video.loop;
    node.loopStart=Math.max(0,track.duration-video.duration);
    node.loopEnd=track.duration;
    const rate=video.playbackRate;
    node.playbackRate.value=rate;
    gain.gain.setValueAtTime(0,when);
    gain.gain.linearRampToValueAtTime(1,when+.018);
    node.connect(gain);gain.connect(ctx.destination);
    node.onended=()=>{gain.disconnect();node.disconnect()};
    node.start(when,node.loopStart+pos);
    voice={node,gain,when,pos,rate};
  }
  function phaseError(){
    const d=video.duration;
    const played=voice.pos+(ctx.currentTime-voice.when)*voice.rate;
    return ((played-video.currentTime+d*1.5)%d)-d*.5;
  }
  function restartTrack(){
    stopTrack();startTrack();
  }
  function wrapped(){
    return voice&&video.loop&&!manualSeek&&video.currentTime<.35&&Math.abs(phaseError())<.32;
  }
  function alignTrack(){
    if(!voice||video.seeking||waiting||video.paused)return;
    const error=phaseError();
    if(Math.abs(error)>.3){restartTrack();return}
    // Recover small differences in the two media clocks without skipping a beat.
    const now=ctx.currentTime;
    voice.pos=(voice.pos+(now-voice.when)*voice.rate)%video.duration;
    voice.when=now;
    const adjust=Math.abs(error)<.022?0:Math.max(-.003,Math.min(.003,error*.07));
    voice.rate=video.playbackRate*(1-adjust);
    voice.node.playbackRate.value=voice.rate;
  }
  async function changeSound(){
    if(embedded){video.muted=!video.muted;sync();activity();return}
    enabled=!enabled;sync();activity();
    if(!enabled){stopTrack();return}
    try{
      ctx=ctx||new AudioEngine({sampleRate:48000});
      const ready=ctx.resume();
      loadTrack=loadTrack||fetch('assets/media/pita-score.m4a?v=1426fa815a')
        .then(r=>{if(!r.ok)throw Error('Score unavailable');return r.arrayBuffer()})
        .then(bytes=>ctx.decodeAudioData(bytes));
      const [,buffer]=await Promise.all([ready,loadTrack]);
      if(Math.abs(buffer.duration-video.duration)>.04)throw Error('Score length mismatch');
      track=buffer;
      startTrack();
    }catch{
      if(embedded)return;
      stopTrack();embedded=true;
      if(ctx)ctx.close().catch(()=>{});
      video.muted=!enabled;sync();
    }
  }
  sound.onclick=changeSound;
  video.addEventListener('playing',()=>{waiting=false;startTrack()});
  video.addEventListener('pause',()=>{waiting=false;stopTrack()});
  video.addEventListener('waiting',()=>{if(!wrapped()){waiting=true;stopTrack()}});
  video.addEventListener('seeking',()=>{if(!wrapped())stopTrack()});
  video.addEventListener('seeked',()=>{
    manualSeek=false;
    if(video.readyState>=3)waiting=false;
    startTrack();
  });
  video.addEventListener('ratechange',restartTrack);
  video.addEventListener('timeupdate',alignTrack);
  video.addEventListener('error',stopTrack);
  window.addEventListener('pagehide',stopTrack);
  video.addEventListener('volumechange',()=>{
    if(!embedded&&!video.muted){
      stopTrack();embedded=true;sync();
    }
  });

  full.onclick=expand;
  document.addEventListener('fullscreenchange',()=>{
    const open=document.fullscreenElement===frame;
    label(full,open?'Exit full screen':'Full screen');full.querySelector('use').setAttribute('href',open?'#close':'#expand');
    if(open)visible=true;
    activity();
  });
  seek.onpointerdown=()=>{dragging=true;video.pause();activity()};
  function finish(){
    if(!dragging)return;
    dragging=false;
    if(allow&&visible)start();
  }
  seek.onpointerup=seek.onpointercancel=seek.onlostpointercapture=finish;
  seek.oninput=()=>{manualSeek=true;video.currentTime=+seek.value;clock();activity()};
  for(const ev of ['play','pause','volumechange','loadedmetadata','seeked'])video.addEventListener(ev,sync);
  frame.onpointermove=frame.onfocusin=activity;
  video.addEventListener('timeupdate',()=>{if(!raf&&visible)clock()});
  frame.onpointerleave=()=>frame.classList.remove('show-controls');
  new IntersectionObserver(([e])=>{
    visible=e.isIntersecting&&e.intersectionRatio>=.16;
    visibility();
  },{threshold:[0,.16,.45]}).observe(frame);
  document.addEventListener('visibilitychange',visibility);
  sync();
}
mountFilm();

function toggleIcon(btn,playing,start,stop){
  btn.innerHTML=icon(playing?'pause':'play');
  btn.setAttribute('aria-label',playing?stop:start);
  btn.title=btn.getAttribute('aria-label');
}
function choices(selector,labels,change,initial=0){
  const node=$(selector);
  node.replaceChildren();
  labels.forEach((v,i)=>{
    const b=tag('button','',v);
    b.onclick=()=>{press(node,i);change(i)};
    node.append(b);
  });
  press(node,initial);
}

// Populate each URL when the resource is public. Empty entries stay disabled.
const releases={paper:'https://arxiv.org/abs/2612.30448',hfPaper:'https://huggingface.co/papers/2612.30448',code:'https://github.com/yizhangagi/PITA',model:null};
for(const button of $$('.hero-buttons [data-release]')){
  const url=releases[button.dataset.release];
  if(!url)continue;
  const link=tag('a',button.className);
  link.href=url;link.target='_blank';link.rel='noopener';
  link.replaceChildren(...button.childNodes);button.replaceWith(link);
}
const groups=window.PITA.resolutions;
function sizeSet(n){
 const item=groups[n],grid=$('#size-grid');
 const parts=item.urls.map((url,k)=>{
  const size=[384,448,512][k],name=size+' × '+size;
  const col=tag('figure'),photo=imageNode(url,item.name+' · '+name);
  photo.loading='lazy';photo.decoding='async';
  photo.width=photo.height=size;
  const cap=tag('figcaption','',name);
  cap.append(tag('span','',k?'Zero-shot':'Native'));
  col.append(photo,cap);return col;
 });
 grid.replaceChildren(...parts);
 if(!reduced)grid.animate([{opacity:.48,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'});
}
choices('#size-choices',groups.map(g=>g.name),sizeSet);
sizeSet(0);

// Display each native image exactly once.
for(const item of gallery){
 const photo=imageNode(item.url,item.name);
 photo.loading='lazy';photo.decoding='async';
 photo.width=photo.height=item.size;
 $('#prints').append(photo);
}
if(!reduced){
 const enter=new IntersectionObserver(entries=>{
  let delay=0;
  for(const e of entries)if(e.isIntersecting){
   enter.unobserve(e.target);
   e.target.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],
    {duration:660,delay:delay++*68,easing:'cubic-bezier(.2,.7,.23,1)',fill:'backwards'});
  }
 },{rootMargin:'0px 0px 35px'});
 $$('#prints img').forEach(el=>enter.observe(el));
}
// Use the same 384 px input in the picker and the question.
const picker=$('#benchmarks');
let qIndex=0;
function ask(n){
  qIndex=(n+qa.length)%qa.length;
  const q=qa[qIndex],photo=imageNode(q.url,q.name);
  press(picker,qIndex);
  $('#question-image').replaceChildren(photo);
  $('#ask-text').textContent=q.question;
  const output=$('#answer');
  output.textContent=q.answer;
  tween(output,300);
  $('#case-number').textContent=String(qIndex+1).padStart(2,'0')+'  /  '+String(qa.length).padStart(2,'0');
  tween(photo,360);tween($('#ask-text'),320);
}
qa.forEach((q,i)=>{
  const button=tag('button'),thumb=imageNode(q.url,'');
  button.type='button';
  button.setAttribute('aria-label',q.task);
  button.setAttribute('aria-controls','ask');
  thumb.loading='lazy';
  thumb.decoding='async';
  button.append(thumb);
  button.onclick=()=>ask(i);
  picker.append(button);
});
picker.addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  e.preventDefault();
  ask(qIndex+(e.key==='ArrowLeft'?-1:1));
  picker.children[qIndex].focus({preventScroll:true});
});
$('#prev-q').onclick=()=>ask(qIndex-1);
$('#next-q').onclick=()=>ask(qIndex+1);
ask(0);


// These are recorded outputs, including at the mask boundary.
let scene=0,editMode=0,split=50;
function imageNode(url,alt){const im=tag('img');im.src=url;im.alt=alt;return im}
function renderEdit(){
 const item=edits[scene],box=$('#compare');
 press($('#scenes'),scene);press($('#editmode'),editMode);
 box.className=editMode===1?'slide-pair':'';
 box.replaceChildren();
 const pairs=[['Photograph','PITA'],['Photograph / PITA']];
 for(const [k,name] of pairs[editMode].entries()){
  const col=tag('figure','comparison'),label=tag('figcaption','compare-label',name),frame=tag('div','edit-frame');
  col.append(label,frame);
  const url=editMode||k?item.result:item.url;
  frame.append(imageNode(url,name+' · '+item.title));
  if(editMode===1){
   const before=imageNode(item.url,'Input photograph');before.className='before';
   const handle=tag('div','handle'),slider=tag('input');
   slider.type='range';slider.min=0;slider.max=100;slider.value=split;
   frame.style.setProperty('--split',split+'%');
   slider.setAttribute('aria-label','Show more or less of the input photograph');
   frame.append(before,handle,slider);
   slider.oninput=()=>{split=Number(slider.value);frame.style.setProperty('--split',split+'%')};
  }
  box.append(col);
 }
 tween(box,340);
 $('#instruction').textContent=item.label;
}
choices('#scenes',edits.map(e=>e.title),i=>{if(scene!==i){scene=i;renderEdit()}});
// Decode the original and its final edit together.
const readyPairs=new Set();
function warmEdit(i){
 if(readyPairs.has(i))return;
 readyPairs.add(i);
 const item=edits[i];
 for(const url of [item.url,item.result]){
  const img=new Image();
  img.fetchPriority='low';img.src=url;
  img.decode().catch(()=>readyPairs.delete(i));
 }
}
$$('#scenes button').forEach((b,i)=>{
 b.onpointerenter=b.onfocus=()=>warmEdit(i);
});
$$('#editmode button').forEach((b,i)=>b.onclick=()=>{if(editMode===i)return;editMode=i;renderEdit()});
renderEdit();

// Animate the final directions on top of the complete path.
const arrows={L:'←',R:'→',U:'↑',D:'↓'},directions={L:'left',R:'right',U:'up',D:'down'};
const vectors={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]};
const moves=$('#moves'),follow=$('#follow'),inputGrid=$('#plan-input');
const pathline=$('#pathline'),marker=$('#marker'),arrival=$('#arrival');
let maps,walkVisible=false,walking=false,walkFrame=0,lastTime=0;
let points=[],chips=[],positionOnPath=0,lastMove=-1;
function syncWalk(){
 cancelAnimationFrame(walkFrame);lastTime=0;
 toggleIcon(follow,walking,'Play route','Pause route');
 if(walking&&walkVisible&&!document.hidden&&!modal.open)walkFrame=requestAnimationFrame(walk);
}
function drawRoute(){
 const n=chips.length,distance=Math.max(0,Math.min(n,positionOnPath));
 const j=Math.min(n-1,Math.floor(distance)),f=distance-j;
 const u=reduced?Math.floor(f):f*.42+f*f*(3-2*f)*.58;
 const [a,b]=points[j],[x,y]=points[j+1];
 const tip=[a+(x-a)*u,b+(y-b)*u];
 marker.setAttribute('transform','translate('+tip.join(' ')+')');
 pathline.setAttribute('points',points.slice(0,j+1).concat([tip]).join(' '));
 const reached=distance===n;
 const pulse=Math.max(0,Math.min(1,(positionOnPath-n)/1.6));
 arrival.setAttribute('r',6+10*pulse);
 arrival.style.opacity=reached&&!reduced ? .85*(1-pulse) : 0;
 const move=reduced?Math.floor(distance):Math.ceil(distance);
 if(move===lastMove&&marker.classList.contains('arrived')===reached)return;
 lastMove=move;marker.classList.toggle('arrived',reached);
 chips.forEach((c,i)=>{
  c.classList.toggle('passed',i<move);
  c.classList.toggle('now',i===move-1);
  if(i===move-1)c.setAttribute('aria-current','step');else c.removeAttribute('aria-current');
 });
 $('#count').textContent=reached?'Goal reached':move?'Move '+move+' / '+n:'Follow route';
}
function walk(now){
 if(lastTime)positionOnPath+=Math.min(now-lastTime,80)/(reduced?520:400);
 lastTime=now;
 if(positionOnPath>=chips.length+8)positionOnPath=-.8;
 if(positionOnPath<=chips.length+1.7)drawRoute();
 if(reduced&&positionOnPath>=chips.length){walking=false;syncWalk();return}
 walkFrame=requestAnimationFrame(walk);
}
follow.onclick=()=>{
 walking=!walking;
 if(walking&&positionOnPath>=chips.length){positionOnPath=0;drawRoute()}
 syncWalk();
};
function selectMap(i){
 const p=maps[i];
 $('#map-title').textContent=p.family;
 inputGrid.src=p.image;
 inputGrid.alt=p.family+' input grid '+(i+1);
 points=[p.start];lastMove=-1;
 chips=p.steps.map((s,k)=>{
  const [x,y]=points[k],[dx,dy]=vectors[s];
  points.push([x+dx*p.stride,y+dy*p.stride]);
  const b=tag('button','',arrows[s]);
  b.type='button';b.setAttribute('aria-label','Move '+(k+1)+' '+directions[s]);
  b.onclick=()=>{walking=false;positionOnPath=k+1;drawRoute();syncWalk()};
  return b;
 });
 $('#full-path').setAttribute('points',points.join(' '));
 moves.replaceChildren(...chips);
 positionOnPath=reduced?chips.length:-.8;
 walking=!reduced;drawRoute();syncWalk();
}
function family(k){
 maps=plans.filter(p=>p.family===(k?'Joint Maze':'FrozenLake'));
 choices('#maps',maps.map((p,i)=>'Map '+(i+1)),selectMap);
 selectMap(0);
}
choices('#families',['FrozenLake','Joint Maze'],family);family(0);
new IntersectionObserver(([e])=>{
 walkVisible=e.isIntersecting&&e.intersectionRatio>=.15;syncWalk();
},{threshold:[0,.15]}).observe($('#board'));
document.addEventListener('visibilitychange',syncWalk);
new MutationObserver(syncWalk).observe(modal,{attributes:true,attributeFilter:['open']});

const tables=window.PITA_TABLES;
choices('#metrics',tables.map(row=>row[0]),renderScores);
function renderScores(i){
 const [title,note,heads,...rows]=tables[i];
 const table=$('#scores');
 press($('#metrics'),i);
 table.setAttribute('aria-label',title);
 const head=tag('thead'),body=tag('tbody'),tr=tag('tr');
 heads.forEach(s=>{const th=tag('th','',s);th.scope='col';tr.append(th)});
 head.append(tr);
 rows.forEach((row,j)=>{
  const mark=row[0].startsWith('PITA');
  const r=tag('tr',mark?'ours':'');
  row.forEach(s=>r.append(tag('td','',s)));
  body.append(r);
 });
 table.replaceChildren(head,body);
 $('.table-scroll').scrollLeft=0;
 $('#note').hidden=!note;
 $('#note').textContent=note;
}
renderScores(0);

})();
