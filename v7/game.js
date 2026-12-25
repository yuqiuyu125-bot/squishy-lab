let toy,ready=false,broken=false
const rand=Math.random,clamp=x=>Math.max(0,Math.min(1,x))
function asset(n){return typeof assets==='undefined'?n+'.webp':assets[n]}
const engine=(()=>{
let kind=0,ctx,buffers=[],last={}
let trackBus,loadingTrack=false,trackStarted=false
function level(duck=false){
 if(!trackBus)return
 const time=ctx.currentTime,g=trackBus.gain,v=data.audio&&data.music&&!document.hidden?data.musicVol/100:0
 g.cancelScheduledValues(time)
 g.setTargetAtTime(duck?v*.46:v,time,duck?.022:.095)
 if(duck)g.setTargetAtTime(v,time+.27,.2)
}
function bgm(){
 if(!data.music||!data.audio||document.hidden||trackStarted||loadingTrack){level();return}
 loadingTrack=true
 fetch('./music.mp3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(buf=>{
 const src=ctx.createBufferSource()
 trackBus=ctx.createGain();trackBus.gain.value=0
 src.buffer=buf;src.loop=true;src.connect(trackBus).connect(ctx.destination)
 src.start();trackStarted=true;level()
 }).catch(()=>{loadingTrack=false})
}
document.addEventListener('visibilitychange',()=>{
 if(!ctx)return
 if(document.hidden)ctx.suspend()
 else if(data.audio){ctx.resume().catch(()=>{});level()}
})
function unlock(){
 if(!data.audio||!(window.AudioContext||window.webkitAudioContext))return
 if(!ctx){
 ctx=new (window.AudioContext||window.webkitAudioContext)()
 // Generate short bursts of filtered noise for cracks, filling and soft dough.
 for(let i=0;i<10;i++){
  const rate=ctx.sampleRate, hard=i<4, wet=i>=4&&i<6
  const buf=ctx.createBuffer(1,Math.floor(rate*(hard?.26:.34)),rate)
  const pcm=buf.getChannelData(0)
  for(let j=0;j<(hard?20:8);j++){
   const start=j===0?0:Math.floor(rand()*rate*.19)
   const span=Math.floor(rate*(hard?.008+rand()*.035:.095))
   let y=0,phase=0
   const f=180+rand()*180
   for(let t=0;t<span;t++){
    const u=t/span
    y+=(rand()*2-1-y)*(hard?.8:.08)
    phase+=6.283*f*(1.7-u)/rate
    const env=hard?Math.exp(-u*6):Math.sin(Math.PI*u)**2
    pcm[start+t]+=env*(hard?.43*y:wet?.09*Math.sin(phase)+.24*y:.39*y)
   }
  }
  buffers.push(buf)
 }
 }
 if(ctx.state!='running')ctx.resume().catch(()=>{});if(!trackStarted)bgm()
}
function play(type,volume=1){
 if(!data.audio||!ctx)return
 const t=performance.now()
 if(t-(last[type]??-1000)<[122,230,155][type])return
 const b=buffers[[0,4,6][type]+Math.floor(Math.random()*[3,2,4][type])]
 if(!b)return
 last[type]=t;level(true)
 const src=ctx.createBufferSource(),gain=ctx.createGain()
 src.buffer=b;src.playbackRate.value=(type===2?.74:1)*(.91+Math.random()*.17)
 gain.gain.value=data.vol/80*volume*[.76,.63,.38][type]
 src.connect(gain).connect(ctx.destination);src.start()
}
const canvas=$('canvas'),gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true})
if(!gl||!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float')){$('#sub').textContent='请用支持 WebGL 2 的浏览器打开';throw Error('WebGL2')}
const common=`#version 300 es
precision highp float;
in vec2 p;
out vec4 outColor;
uniform sampler2D field,artwork;
uniform int art;
uniform vec3 sauce,core;
uniform vec2 feel;
uniform float angle;
uniform int mode,count,init;
uniform vec4 finger[2];
uniform vec2 pressure;
uniform float dt;
`
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function program(src){
 let pr=gl.createProgram();gl.attachShader(pr,shader(gl.VERTEX_SHADER,`#version 300 es
 out vec2 p;void main(){p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`))
 gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,common+src));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));return pr
}
// Transport material coordinates, relief and irreversible damage with the fingers.
const evolve=program(`
void main(){
 if(init==1){outColor=vec4(p,0.,0.);return;}
 vec2 u=p;float indent=0.,tear=0.;
 for(int i=0;i<2;i++){
 if(i>=count)break;
 vec2 r=p-finger[i].xy;
 float t=dot(r,r)/.011, w=exp(-t*.55),force=pressure[i];
 float move=length(finger[i].zw);
 float push=dt*force+move*18.;
 u-=finger[i].zw*w*(feel.x)+r*exp(-t)*push*.058;
 indent+=(.95*t-1.)*exp(-t)*push*.065;
 tear+=feel.y*exp(-t*.84)*push*(mode==1?.098:.14);
 }
 float wall=max(abs(p.x-.5),abs(p.y-.5));
 u=mix(u,p,smoothstep(.38,.47,wall));
 vec4 a=texture(field,u);
 a.xy=mix(a.xy,p,(art==10?.012:.00045)*dt);a.z=clamp(a.z*pow(.968,dt)+indent,-.105,.072);
 a.w=min(1.,a.w+tear);
 outColor=a;
}`)
const render=program(`
vec2 hash(vec2 a){vec3 b=fract(a.xyx*vec3(.1031,.103,.0973));b+=dot(b,b.yzx+33.33);return fract((b.xx+b.yz)*b.zy);}
float noise(vec2 v){
 vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
 return mix(mix(hash(i).x,hash(i+vec2(1,0)).x,f.x),mix(hash(i+vec2(0,1)).x,hash(i+1.).x,f.x),f.y);
}
float box(vec2 a,vec2 h,float r){vec2 d=abs(a)-h+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float fill(float d){return 1.-smoothstep(-.0016,.0016,d);}
vec3 chips(vec2 pos){
 vec2 grid=floor(pos),f=fract(pos);
 float a=5.,b=5.,seed=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 vec2 g=vec2(i,j),s=hash(grid+g);
 vec2 delta=g+.08+.84*s-f;
 float d=dot(delta,delta);if(d<a){b=a;a=d;seed=s.x;}else b=min(b,d);
 }
 return vec3(sqrt(b)-sqrt(a),seed,a);
}
void main(){
 vec4 state=texture(field,vec2(p.x,1.-p.y));
 vec2 q=state.xy-.5;
 float wear=state.w,r=length(q),n=noise(q*19.),fine=noise(q*135.),salt=hash(floor(q*550.)).x;
 float d,h,gloss=.16,wet=0.,face=1.,crack=0.,rad=r;
 vec3 col,cream=vec3(1.,.937,.807);
 if(art>=0){
 vec2 uv=q/.724+.5;
 vec4 pic=texture(artwork,uv);
 vec3 c=pic.rgb;
 float lum=dot(c,vec3(.213,.715,.072));
 vec3 rot=vec3(dot(c,vec3(-.213,-.715,.928)),dot(c,vec3(.143,.14,-.283)),dot(c,vec3(-.787,.715,.072)));
 col=lum+(c-lum)*cos(angle)+rot*sin(angle);
 if(art>=12&&angle>0.)col=1.12*(lum+(col-lum)*1.16);
 d=(.5-pic.a)*.005+max(0.,max(abs(q.x),abs(q.y))-.36);
 if(max(abs(q.x),abs(q.y))>.362)d=.01;
 h=.075-.29*r*r+.008*lum;
 cream=core;face=0.;gloss=.07;
 if(mode>=2)col=mix(col,core,.63*smoothstep(.18,1.,wear));
 if(art==4)rad=abs(r-.238);
 }else if(mode==0){
 vec2 a=vec2(abs(q.x)-.138,q.y-clamp(round(q.y/.225),-1.,1.)*.225);
 float tile=box(a,vec2(.13,.104),.024);
 d=box(q,vec2(.277,.345),.043);
 float bevel=smoothstep(.0,.032,-tile);
 h=.054*smoothstep(0.,.035,-d)+.032*bevel+.003*n;
 col=mix(vec3(.34,.71,.77),vec3(.37,.171,.102),fill(tile));
 col+=.07*bevel+smoothstep(.945,.99,noise(q*100.))*.48;
 cream=vec3(.78,.94,.945);gloss=.29;
 face=0.;
 }else if(mode==1){
 rad=length(vec2(q.x*(1.15-.39*q.y),q.y));
 d=rad-.355;h=.185*sqrt(max(0.,1.-pow(rad/.355,2.)));
 col=vec3(.56,.815,.769)+.025*n-.12*smoothstep(.84,.92,fine);gloss=.105;
 }else if(mode==2){
 vec2 a=vec2(q.x-clamp(round(q.x/.208),-1.,1.)*.208,q.y);
 d=box(a,vec2(.107,.31),.105)-.002*n;
 float valley=smoothstep(.025,.135,wear);
 d=mix(d,box(q,vec2(.313,.31),.103),valley);
 h=.108*sqrt(max(0.,-d/.107))+.003*n;
 col=mix(vec3(1.,.928,.806),vec3(1.,.982,.923),smoothstep(.0,.08,-d));gloss=.065;
 }else{
 d=r-.327+.021*sin(atan(q.y,q.x)*5.+.5)+.034*(n-.5);
 h=.046*smoothstep(0.,.036,-d)+.006*n+.002*fine;
 col=mix(vec3(.93,.677,.347),vec3(1.,.975,.90),smoothstep(0.,.016,-d));
 gloss=.1;
 }
 if(mode<2){
 vec3 cell=chips(q*(mode==0?20.:24.)+.026*fine);
 float broken=smoothstep(.032,.14,wear+cell.y*.032);
 float remain=mix(.019,.27+.34*cell.y,smoothstep(.14,.83,wear));
 crack=broken*(1.-smoothstep(remain,remain+.038,cell.x));
 float shard=broken*(1.-crack);
 col=mix(col,cream,crack)+shard*(cell.y-.5)*.18;
 h=mix(h,.063+.056*(1.-rad)+.006*n,crack*.83)+shard*.011*cell.y;
 col*=1.-.33*broken*(1.-smoothstep(.004,.047,cell.x))*(1.-smoothstep(.1,.26,wear));
 }
 if(mode==1||mode==3){
 float leak=smoothstep(mode==1?.28:.17,.82,wear);
 float pocket=art==4?abs(r-.24)+.09:art==10?length(vec2(q.x*.73,q.y+.15)):art==7?length(q-vec2(.018,.026)):r;
 float edge=pocket-.145-leak*(.035+.073*n+.014*fine);
 wet=fill(edge)*(art>=0?smoothstep(.21,.67,wear):mode==1?smoothstep(.25,.70,wear):1.);
 float dome=sqrt(max(0.,1.-pow(min(1.,pocket/.146),2.)));
 float top=.053+.094*dome*(1.-leak)+leak*(.019+.012*n+.006*fine);
 h=mix(h,top+(mode==1?.065:0.),wet);
 col=mix(col,mix(vec3(.99,.39,.015),vec3(1.,.715,.046),.3+.55*dome+.23*n),wet);
 if(art>=0){
 vec3 filling=art==2?.56+.43*cos(vec3(0,2,4)+q.x*29.+n*5.):sauce;
 col=mix(col,filling*(.85+.24*n)+.045*fine,wet);
 }
 gloss=mix(gloss,.68,wet);
 }
 h+=state.z*(1.-.68*wet)+.0013*(fine-.5);
 vec2 grad=vec2(dFdx(h),-dFdy(h))*440.;
 vec3 normal=normalize(vec3(-grad,1.));
 vec3 light=normalize(vec3(-.46,-.62,.9));
 float diff=dot(normal,light),spec=max(0.,dot(normal,normalize(light+vec3(0,0,1))));
 col*=.73+.34*diff+state.z*1.38;
 col+=gloss*(pow(spec,40.)+.45*pow(spec,9.))+.04*(salt-.5);
 col+=.12*pow(1.-normal.z,3.);
 if(mode==2)q.x-=clamp(round(q.x/.208),-1.,1.)*.208;
 if(mode==2)q*=1.58;
 face*=1.-smoothstep(.025,.23,wear);
 vec2 eye=vec2(abs(q.x)-.062,q.y+.002);
 col=mix(col,vec3(1.,.37,.36),face*.54*exp(-dot((eye-vec2(.019,.026))*vec2(34,54),(eye-vec2(.019,.026))*vec2(34,54))));
 float smile=abs(length(q-vec2(0.,.009))-.014)-.0038;
 col=mix(col,vec3(.26,.113,.069),face*max(fill(length(eye)-.014),fill(max(smile,.01-q.y))));
 col=mix(col,vec3(1.),face*fill(length(eye+vec2(.004))-.0038));
 outColor=vec4(col,fill(d));
}`)
const N=512
function target(){
 const tex=gl.createTexture(),fb=gl.createFramebuffer()
 gl.bindTexture(gl.TEXTURE_2D,tex)
 for(let a of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,a,gl.LINEAR)
 for(let a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,N,N,0,gl.RGBA,gl.HALF_FLOAT,null)
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!=gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer')
 return {tex,fb}
}
let front=target(),back=target()
function draw(pr,reset=0,dt=1,f=[0,0,0,0,0,0,0,0],press=[0,0]){
 const step=pr===evolve,size=step?N:canvas.width
 gl.useProgram(pr);gl.bindFramebuffer(gl.FRAMEBUFFER,step?back.fb:null)
 gl.viewport(0,0,size,size);gl.bindTexture(gl.TEXTURE_2D,front.tex)
 const loc=k=>gl.getUniformLocation(pr,k)
 gl.uniform1i(loc('mode'),kind)
 gl.uniform1i(loc('artwork'),1);gl.uniform1i(loc('art'),toy.art>=18?-1:toy.art)
 const fill=fillings[toy.fill]
 gl.uniform3fv(loc('sauce'),fill.sauce);gl.uniform3fv(loc('core'),fill.cream)
 gl.uniform1f(loc('angle'),toy.hue*Math.PI/180)
 gl.uniform2f(loc('feel'),toy.art>=18?(kind===2?1.03:.93):.94*toy.stretch,1/toy.time)
 if(step){
 gl.uniform1i(loc('init'),reset);gl.uniform1i(loc('count'),points.size)
 gl.uniform4fv(loc('finger[0]'),f);gl.uniform2fv(loc('pressure'),press);gl.uniform1f(loc('dt'),dt)
 }
 gl.drawArrays(gl.TRIANGLES,0,3)
 if(step)[front,back]=[back,front]
}
const points=new Map()
let raf=0,prev=0,tail=0
function wake(){if(!raf){prev=performance.now()-16;raf=requestAnimationFrame(frame)}}
function frame(now){
 raf=0
 const dt=Math.min(1.65,Math.max(.25,(now-prev)*.06));prev=now
 let f=Array(8).fill(0),press=[0,0],i=0
 for(let a of points.values()){
 let dx=a.x-a.u,dy=a.y-a.v,len=Math.hypot(dx,dy),limit=Math.min(1,.036/(len||1))
 dx*=limit;dy*=limit;a.u+=dx;a.v+=dy
 press[i]=Math.min(1,.34+a.age*.14)*Math.max(.04,1-a.age/22)
 a.age+=dt
 f.splice(i*4,4,a.u,a.v,dx,dy);i++
 a.path+=len*limit
 if(a.path>.047||a.first||a.age>=6&&!a.deep){
 gl.bindFramebuffer(gl.FRAMEBUFFER,front.fb)
 const pix=new Float32Array(4)
 gl.readPixels(Math.floor(a.u*N),Math.floor(a.v*N),1,1,gl.RGBA,gl.FLOAT,pix)
 const x=pix[0]-.5,y=pix[1]-.5,r=Math.hypot(x,y),damage=pix[3]
 const inside=toy.art<18?hit(x,y):kind===0?Math.abs(x)<.278&&Math.abs(y)<.345:kind===1?Math.hypot(x*(1.15-.39*y),y)<.355:kind===2?Math.abs(x)<.31&&Math.abs(y)<.31:r<.323
 if(inside){
 if(!broken){
 broken=true;onPop()
 if(!mode)tip.innerHTML=icon('reset')+'重新捏'
 }
 if(kind<2&&damage<.13)play(0)
 else if((kind===1||kind===3)&&(toy.art===4?Math.abs(r-.24)<.095:toy.art===10?Math.hypot(x*.73,y+.15)<.2:r<.194)&&damage>.15)play(1)
 else if(a.first||a.path>.047)play(2,a.first?.65:1)
 }
 a.first=false;a.deep=a.age>=6;a.path=0
 }
 }
 if(mode==='rush'&&points.size&&[...points.values()].some(a=>a.age>48)){
 draw(evolve,1);broken=false
 for(const a of points.values()){a.first=true;a.deep=false;a.age=0}
 }
 if(points.size)tail=32
 else tail-=dt
 draw(evolve,0,dt,f,press);draw(render)
 for(const [id,a] of points)if(a.released&&a.age>3&&Math.hypot(a.x-a.u,a.y-a.v)<.002)points.delete(id)
 if(points.size||tail>0)raf=requestAnimationFrame(frame)
}
function pos(e){
 let b=canvas.getBoundingClientRect(),cl=x=>Math.max(.04,Math.min(.96,x))
 return {x:cl((e.clientX-b.left)/b.width),y:cl((e.clientY-b.top)/b.height)}
}
canvas.onpointerdown=e=>{
 if(!ready)return; if(points.size>=2&&!points.has(e.pointerId))return
 unlock();canvas.setPointerCapture(e.pointerId)
 let a=pos(e);points.set(e.pointerId,{...a,u:a.x,v:a.y,age:0,path:0,first:true});wake()
}
canvas.onpointermove=e=>{const a=points.get(e.pointerId);if(a){Object.assign(a,pos(e));wake()}}
canvas.onpointerup=canvas.onlostpointercapture=e=>{let a=points.get(e.pointerId);if(a)a.released=true}
canvas.onpointercancel=e=>points.delete(e.pointerId)
window.onblur=()=>points.clear()

let mask,revision=0
const tex=gl.createTexture(),images=new Map()
function hit(x,y){
 if(!mask||Math.max(Math.abs(x),Math.abs(y))>=.362)return false
 return mask[4*(Math.floor((x/.724+.5)*128)+128*Math.floor((y/.724+.5)*128))+3]>80
}
function upload(){
 const id=++revision
 cancelAnimationFrame(raf);raf=0;points.clear();ready=false;broken=false;last={};kind=toy.type
 canvas.style.opacity='0'
 function start(img){
 if(id!==revision)return
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
 gl.activeTexture(gl.TEXTURE0)
 let c=document.createElement('canvas');c.width=c.height=128
 let g=c.getContext('2d');g.drawImage(img,0,0,128,128);mask=g.getImageData(0,0,128,128).data
 ready=true;draw(evolve,1);draw(render);canvas.style.opacity='1'
 }
 const k=toy.art
 if(images.has(k))start(images.get(k))
 else{let img=new Image();img.onload=()=>{images.set(k,img);start(img)};img.onerror=()=>toast('加载失败，请点下方提示重试');img.src=asset(k)}
}
function assist(){
 if(!ready||points.size>=2)return
 unlock()
 const x=toy.art===4?.27:.44
 points.set(-2,{x:.61,y:.54,u:x,v:.45,age:0,path:0,first:true,released:true});wake()
}
canvas.onwebglcontextlost=e=>e.preventDefault()
canvas.onwebglcontextrestored=()=>location.reload()
function pop(rare=false,small=false){
 if(!data.audio||!ctx)return
 level(true);const t=ctx.currentTime
 for(const [start,end,delay,amp,len] of [[370,97,0,.31,.095],[rare?1760:1030,rare?1290:690,.034,.15,.14],[2530,2070,.08,rare?.09:.026,.19]]){
 const o=ctx.createOscillator(),g=ctx.createGain(),at=t+delay
 o.frequency.setValueAtTime(start,at);o.frequency.exponentialRampToValueAtTime(end,at+len)
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(amp*data.vol/100*(small?.6:1),at+.007);g.gain.exponentialRampToValueAtTime(.0001,at+len)
 o.connect(g).connect(ctx.destination);o.start(at);o.stop(at+len+.005)
 }
}
return {level,pop,upload,assist,stop:()=>points.clear(),unlock,play,mute:()=>ctx?.suspend()}
})()
const upload=engine.upload,enable=engine.unlock,crack=()=>{enable();engine.play(0,.48)},sound=()=>{enable();engine.play(2,.5)}
