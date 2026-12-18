// Point sprites use a shared perspective camera for rendering and hit testing.
(() => {
'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const scenes=[...window.PITA_RESEARCH.scenes,...window.PITA_RESEARCH.probes], count=576;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=$('#cloud'), floor=$('#floor'), pad=$('.point-pad'), ring=$('.point-ring');
const grid=floor.getContext('2d'), map=$('#pca').getContext('2d');
const limit=(v,min,max)=>Math.min(max,Math.max(min,v)),mix=(a,b,t)=>a+(b-a)*t;
const press=(sel,i)=>all(sel+' button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
function choices(sel,labels,click,images){
  labels.forEach((label,i)=>{
    const b=document.createElement('button');b.title=label;b.setAttribute('aria-label',label);
    if(images){const im=new Image();im.alt='';im.src=images[i];b.append(im)}else b.textContent=label;
    b.onclick=()=>click(i);$(sel).append(b);
  });
}
const gl=el.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:true});
const verts=new Float32Array(count*7);
function program(){
  const p=gl.createProgram();
  function compile(type,source){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(p,shader);gl.deleteShader(shader);
  }
  compile(gl.VERTEX_SHADER,`
    attribute vec3 pos, tint;
    attribute float radius;
    uniform vec2 viewport;
    varying vec3 shade;
    void main(){
      gl_Position=vec4(2.0*pos.x/viewport.x-1.0,1.0-2.0*pos.y/viewport.y,-pos.z*0.12,1.);
      gl_PointSize=radius*2.35;
      shade=tint;
    }`);
  compile(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec3 shade;
    void main(){
      vec2 uv=(gl_PointCoord-.5)*2.35;
      float r=length(uv);
      if(r>1.0)discard;
      vec3 n=vec3(uv,sqrt(max(0.,1.-r*r)));
      float light=max(0.,dot(n,vec3(-.38,-.53,.76)));
      float shine=pow(max(0.,dot(n,vec3(-.28,-.42,.86))),19.);
      vec3 c=shade*(.74+.39*light)+.16*shine+(.08*r*r);
      float a=1.-smoothstep(.79,1.,r);
      gl_FragColor=vec4(c*a,a);
    }`);
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(const [key,n,offset] of [['pos',3,0],['tint',3,3],['radius',1,6]]){
    const id=gl.getAttribLocation(p,key);
    gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,n,gl.FLOAT,false,28,offset*4);
  }
  const viewport=gl.getUniformLocation(p,'viewport');
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  return ()=>{
    gl.viewport(0,0,el.width,el.height);gl.uniform2f(viewport,el.width,el.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.bufferData(gl.ARRAY_BUFFER,verts,gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.POINTS,0,count);
  };
}
// The lower canvas also renders the points on devices without WebGL.
const sorted=Array.from({length:count},(_,i)=>i*7);
function paintCPU(){
  sorted.sort((a,b)=>verts[a+2]-verts[b+2]);
  for(const k of sorted){
    const x=verts[k],y=verts[k+1],r=verts[k+6]*.91;
    const color=j=>Math.min(255,Math.round(255*verts[k+j]));
    grid.fillStyle='rgb('+color(3)+','+color(4)+','+color(5)+')';
    grid.beginPath();grid.arc(x,y,r,0,Math.PI*2);grid.fill();
    grid.fillStyle='#ffffff50';grid.beginPath();grid.arc(x-r*.29,y-r*.33,r*.27,0,Math.PI*2);grid.fill();
  }
}
let paint=paintCPU;
function startGPU(){
  if(!gl)return;
  try{paint=program()}catch(e){console.warn('Using canvas point renderer',e.message);paint=paintCPU}
}
startGPU();
el.addEventListener('webglcontextlost',e=>{e.preventDefault();paint=paintCPU;request()});
el.addEventListener('webglcontextrestored',()=>{startGPU();request()});
let scene=0,layer=10,layout=1,playing=0,visible=false,started=false;
let yaw=-.56,pitch=.21,spin=!reduced,zoom=1,zoomTarget=1,velocityX=0,velocityY=0;
let hovered=-1,pinned=-1,current=-1,drag=null,frame=0,last=0,ratio=1;
let from=new Float32Array(count*6),to=from.slice(),state=from.slice();
let transition=0,duration=0,volume=0,priorVolume=0;
const img=map.createImageData(24,24),slot=$('#explorer-slot'),dialog=$('#full-lab'),lab=$('#explorer');
const urls=scenes.map(s=>s.url);
const timeline=$('#layers');
function update(ms){
  const s=scenes[scene],d=s.layers[layer-1];
  from.set(state);priorVolume=volume;
  press('.view-options',layout);press('#probes',scene);
  $('#spin').disabled=!layout;
  $('#spin').setAttribute('aria-pressed',layout===1&&spin);
  $('#layer-number').textContent='L'+String(layer).padStart(2,'0')+' / 24';
  timeline.value=layer;timeline.style.setProperty('--at',100*(layer-1)/23+'%');
  all('#milestones button').forEach(b=>b.classList.toggle('current',+b.dataset.l===layer));
  for(let i=0;i<count;i++){
    for(let j=0;j<3;j++){
      const v=d.xyz[3*i+j],c=limit((v-d.lo[j])/(d.hi[j]-d.lo[j]),0,1);
      img.data[4*i+j]=Math.round(255*c);
      to[i*6+j]=layout?v/d.radius:j===0?(i%24-11.5)/12:j===1?(11.5-Math.floor(i/24))/12:0;
      to[i*6+3+j]=c;
    }
    img.data[4*i+3]=255;
  }
  map.putImageData(img,0,0);
  duration=reduced?0:ms;transition=performance.now();
  describe();request();
}
function interpolate(t){
  const f=duration?limit((t-transition)/duration,0,1):1;
  const u=f*f*(3-2*f);
  volume=mix(priorVolume,layout,u);
  for(let i=0;i<state.length;i++)state[i]=mix(from[i],to[i],u);
  if(f<1)request();else duration=0;
}
function describe(){
  current=pinned>=0?pinned:hovered;
  $('.probes').classList.toggle('marked',current>=0);
  $('#unpin').hidden=pinned<0;
  if(current>=0){
    const col=current%24,row=Math.floor(current/24);
    $('.probes').style.setProperty('--x',col*100/24+'%');
    $('.probes').style.setProperty('--y',row*100/24+'%');
  }
}
function mark(i){if(i===hovered)return;hovered=i;describe();request()}
function pin(i){
  pinned=pinned===i?-1:i;hovered=-1;
  if(pinned>=0){velocityX=velocityY=0;setSpin(false)}
  describe();request();
}
function changeScene(i){
  scene=i;pause();pinned=hovered=-1;
  $('#clean').src=urls[i];$('#clean').alt=scenes[i].name;
  update(0);
  if(!reduced&&started){
    for(const e of all('.patch-pad, .point-pad canvas'))e.animate([{opacity:.25},{opacity:1}],{duration:420});
  }
}
function setLayout(i){
  if(i===layout)return;
  layout=i;zoomTarget=1;velocityX=velocityY=0;hovered=-1;
  update(950);
}
function pause(){
  clearInterval(playing);playing=0;
  $('#layers-play use').setAttribute('href','#play');$('#layers-play').setAttribute('aria-label','Play layers');
}
function seek(v,ms=500){pause();layer=v;update(ms)}
$('#layers-play').onclick=()=>{
  if(playing){pause();return}
  if(layer===24)seek(1);
  $('#layers-play use').setAttribute('href','#pause');$('#layers-play').setAttribute('aria-label','Pause layers');
  playing=setInterval(()=>{layer++;update(640);if(layer===24)pause()},780);
};
timeline.oninput=()=>seek(+timeline.value,140);
all('#milestones button').forEach(b=>b.onclick=()=>seek(+b.dataset.l));
choices('#probes',scenes.map(s=>s.name),changeScene,urls);
choices('.view-options',['Patch grid','3D cloud'],setLayout);
$('#unpin').onclick=()=>pin(-1);
function request(){if(!frame&&!document.hidden)frame=requestAnimationFrame(draw)}

// Perspective and stage. All quantities below use drawing-buffer pixels.
const xs=new Float32Array(count),ys=xs.slice(),photoDialog=$('#modal');
function draw(t){
  frame=0;
  const w=el.width,h=el.height;
  if(!w||!h||!visible||document.hidden||photoDialog.open)return;
  const dt=limit(t-last,0,40);last=t;
  interpolate(t);
  if(!drag&&layout){
    const inertia=Math.abs(velocityX)+Math.abs(velocityY);
    if(inertia>.00003){
      yaw+=velocityX*dt;pitch=limit(pitch+velocityY*dt,-1.48,1.48);
      velocityX*=Math.exp(-dt/260);velocityY*=Math.exp(-dt/260);request();
    }else if(spin&&(hovered<0||pinned>=0)){
      yaw+=.00018*dt;request();
    }
  }
  if(reduced||Math.abs(zoomTarget-zoom)<.001)zoom=zoomTarget;
  else {zoom=mix(zoom,zoomTarget,1-Math.exp(-dt/95));request()}
  const a=yaw*volume,b=pitch*volume,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  const rot=(x,y,z)=>{
    const u=x*ca+z*sa,v=z*ca-x*sa;
    return [u,y*cb-v*sb,y*sb+v*cb];
  };
  for(let i=0;i<count;i++){
    const index=6*i,k=7*i;
    const x=state[index],y=state[index+1],z=state[index+2];
    const u=x*ca+z*sa,v=z*ca-x*sa,depth=y*sb+v*cb;
    const scale=5/Math.max(2,5-depth);
    xs[i]=verts[k]=u*scale;ys[i]=verts[k+1]=(v*sb-y*cb)*scale;verts[k+2]=depth;
  }
  xs.sort();ys.sort();
  // Frame the main group. Outliers and zoomed selections remain accessible by zooming out.
  const l=Math.min(xs[3],pinned<0?Infinity:verts[pinned*7]),r=Math.max(xs[count-4],pinned<0?-Infinity:verts[pinned*7]);
  const top=Math.min(ys[3],pinned<0?Infinity:verts[pinned*7+1]),bottom=Math.max(ys[count-4],pinned<0?-Infinity:verts[pinned*7+1]);
  const usableH=h-ratio*(w/ratio<600?98:88);
  const fit=Math.min(.83*w/Math.max(.2,r-l),usableH*.91/Math.max(.2,bottom-top),h*.86);
  const scale=Math.max(1,fit)*zoom,ox=w*.5-(r+l)*scale/2,oy=h*.5-(top+bottom)*scale/2;
  const radius=limit(Math.min(w,h)/ratio*.0125,3.3,8)*ratio;
  grid.clearRect(0,0,w,h);
  if(volume>.02){
    const proj=(x,y,z)=>{
      const [u,v,d]=rot(x,y,z),k=5/Math.max(2,5-d);
      return [ox+u*scale*k,oy-v*scale*k];
    };
    // A fading floor provides a frame of reference while rotating.
    grid.save();
    const fade=grid.createRadialGradient(w*.5,h*.59,0,w*.5,h*.59,w*.52);
    fade.addColorStop(0,'#66717d53');fade.addColorStop(.65,'#66717d25');fade.addColorStop(1,'#66717d00');
    grid.strokeStyle=fade;grid.lineWidth=ratio*.75;grid.globalAlpha=volume*.76;
    grid.beginPath();
    for(let i=-14;i<=14;i++){
      const v=i*.16;
      grid.moveTo(...proj(v,-.84,-2.2));grid.lineTo(...proj(v,-.84,2.2));
      grid.moveTo(...proj(-2.2,-.84,v));grid.lineTo(...proj(2.2,-.84,v));
    }
    grid.stroke();grid.restore();
  }
  for(let i=0;i<count;i++){
    const k=i*7,depth=verts[k+2];
    verts[k]=ox+verts[k]*scale;verts[k+1]=oy+verts[k+1]*scale;
    const light=(current<0||i===current?1:.48)*limit(1+depth*.22,.58,1.25);
    for(let j=0;j<3;j++)verts[k+3+j]=(.046+.954*state[6*i+j+3])*light;
    verts[k+6]=mix(Math.max(1.5*ratio,scale/34),radius*limit(1+depth*.23,.64,1.38)*Math.sqrt(zoom),volume)*(i===current?1.32:1);
  }
  paint();
  if(volume>.02&&w/ratio>555){
    grid.save();grid.scale(ratio,ratio);grid.translate(46,h/ratio-46);
    grid.globalAlpha=volume;grid.font='10px Inter, sans-serif';grid.textAlign='center';grid.textBaseline='middle';
    for(let j=0;j<3;j++){
      const [x,y]=rot(+(j===0),+(j===1),+(j===2));
      grid.beginPath();grid.moveTo(0,0);grid.lineTo(21*x,-21*y);
      grid.strokeStyle=grid.fillStyle=['#b05d3c','#21827b','#496ba3'][j];
      grid.lineWidth=1.5;grid.stroke();
      if(Math.hypot(x,y)>.32)grid.fillText('PC'+(j+1),32*x,-32*y);
    }
    grid.restore();
  }
  if(ring.hidden!==(current<0))ring.hidden=current<0;
  if(current>=0){
    const x=verts[current*7]/ratio,y=verts[current*7+1]/ratio;
    const off=x<10||x>w/ratio-10||y<10||y>h/ratio-10;
    ring.classList.toggle('outside',off);
    ring.style.transform='translate3d('+limit(x,11,w/ratio-11)+'px,'+limit(y,11,h/ratio-11)+'px,0)';
    ring.style.setProperty('--point','rgb('+[3,4,5].map(j=>Math.round(verts[current*7+j]*255)).join(',')+')');
  }
}
function resize(){
  ratio=Math.min(devicePixelRatio||1,2);
  el.width=floor.width=Math.round(el.clientWidth*ratio);el.height=floor.height=Math.round(el.clientHeight*ratio);request();
}
new ResizeObserver(resize).observe(pad);
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(!visible){if(!dialog.open)pause();return}
  if(!started&&entry.intersectionRatio>=.22){
    started=true;
    if(!reduced&&layout){
      layout=0;update(0);interpolate(performance.now());
      layout=1;update(1840);
    }
  }
  request();
},{threshold:[0,.22]}).observe(pad);
function setSpin(v){
  spin=v;$('#spin').setAttribute('aria-pressed',spin&&layout===1);request();
}
function zoomBy(factor){zoomTarget=limit(zoomTarget*factor,.18,3.5);request()}
$('#spin').onclick=()=>setSpin(!spin);
const controls=all('.zooms button');
controls[1].onclick=()=>zoomBy(.79);
controls[2].onclick=()=>{
  velocityX=velocityY=0;zoomTarget=1;yaw=-.56;pitch=.21;pin(-1);setSpin(!reduced);
};
controls[3].onclick=()=>zoomBy(1/.79);
function nearest(e){
  const b=el.getBoundingClientRect(),x=(e.clientX-b.left)*ratio,y=(e.clientY-b.top)*ratio;
  let best=Infinity,id=-1;
  for(let i=0;i<count;i++){
    const k=i*7,d=(verts[k]-x)**2+(verts[k+1]-y)**2;
    if(d<best&&d<Math.max(11*ratio,verts[k+6]*1.45)**2){best=d;id=i}
  }
  return id;
}
const touches=new Map();
const separation=()=>{const [a,b]=touches.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
el.onpointerdown=e=>{
  if(e.pointerType==='touch')touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  el.setPointerCapture(e.pointerId);velocityX=velocityY=0;
  if(!e.isPrimary){if(drag)drag.moved=true;return}
  drag={x:e.clientX,y:e.clientY,t:e.timeStamp,moved:false};request();
};
el.onpointermove=e=>{
  if(touches.has(e.pointerId)&&touches.size===2){
    const before=separation();
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    zoomBy(separation()/before);drag=null;return;
  }
  if(touches.has(e.pointerId))touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(!e.isPrimary)return;
  if(!drag){if(e.pointerType!=='touch')mark(nearest(e));return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<4)return;
  drag.moved=true;
  if(!layout)return;
  setSpin(false);mark(-1);
  const dt=limit(e.timeStamp-drag.t,8,50);
  yaw+=dx*.009;pitch=limit(pitch-dy*.009,-1.48,1.48);
  if(!reduced){
    velocityX=limit(dx*.009/dt,-.004,.004);velocityY=limit(-dy*.009/dt,-.004,.004);
  }
  Object.assign(drag,{x:e.clientX,y:e.clientY,t:e.timeStamp});request();
};
el.onpointerup=e=>{
  touches.delete(e.pointerId);
  if(!drag||!e.isPrimary)return;
  if(!drag.moved)pin(nearest(e));
  if(e.timeStamp-drag.t>80)velocityX=velocityY=0;
  drag=null;request();
};
el.onlostpointercapture=el.onpointercancel=e=>{touches.delete(e.pointerId);drag=null;request()};
el.onpointerleave=()=>mark(-1);
// Only the expanded viewer owns wheel zoom. The inline canvas has no wheel handler.
dialog.addEventListener('wheel',e=>{
  if(e.target!==el||!dialog.open||e.ctrlKey||e.metaKey||!e.deltaY)return;
  if(dialog.scrollHeight>dialog.clientHeight+1)return;
  e.preventDefault();
  zoomBy(Math.exp(-e.deltaY*.002));
},{passive:false});
el.onkeydown=e=>{
  if(e.key==='Enter')pin(current<0?300:current);
  else if(e.key==='Escape')pin(-1);
  else if(e.key==='+'||e.key==='=')zoomBy(1.2);
  else if(e.key==='-')zoomBy(1/1.2);
  else if(e.key.startsWith('Arrow')){
    if(layout&&!e.shiftKey){
      setSpin(false);yaw+=({ArrowLeft:-.13,ArrowRight:.13}[e.key]||0);
      pitch=limit(pitch+({ArrowUp:.13,ArrowDown:-.13}[e.key]||0),-1.48,1.48);
    }else{
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-24,ArrowDown:24}[e.key];
      const next=limit((current<0?300:current)+delta,0,count-1);
      if(next!==pinned)pin(next);
    }
  }else return;
  e.preventDefault();request();
};
for(const p of all('.patch-pad')){
  const hit=e=>{
    const b=p.getBoundingClientRect();
    return limit(Math.floor((e.clientY-b.top)/b.height*24),0,23)*24+limit(Math.floor((e.clientX-b.left)/b.width*24),0,23);
  };
  p.onpointermove=e=>{if(e.pointerType!=='touch')mark(hit(e))};
  p.onpointerleave=()=>mark(-1);p.onclick=e=>pin(hit(e));
}
const expand=$('#expand-cloud');
function fullLabel(open){
  expand.title=open?'Close expanded view':'Expand feature explorer';expand.setAttribute('aria-label',expand.title);
  expand.querySelector('use').setAttribute('href',open?'#close':'#expand');
}
expand.onclick=()=>{
  if(dialog.open){dialog.close();return}
  slot.style.height=slot.offsetHeight+'px';dialog.append(lab);dialog.showModal();fullLabel(true);expand.focus({preventScroll:true});resize();
};
dialog.onclose=()=>{
  slot.append(lab);slot.style.height='';fullLabel(false);expand.focus({preventScroll:true});resize();
};
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else request()});
$('#modal').addEventListener('close',request);
changeScene(0);
})();
