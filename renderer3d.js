/* Beyond the Moon — original WebGL2 scene renderer. No external runtime or assets. */
(() => {
  'use strict';
  const canvas = document.createElement('canvas');
  canvas.id = 'scene3d'; canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none';
  const overlay = document.getElementById('game');
  overlay.before(canvas); overlay.style.position = 'relative';
  let gl, program, uniforms, worldBuffer, actorBuffer, actorMesh, worldCount=0, worldSource=null, active=false, ready=false, wanted=true;
  const T=Math.PI*2, colCache=new Map();
  const rgb=h=>{if(colCache.has(h))return colCache.get(h);const n=parseInt(h.slice(1,7),16);const a=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];colCache.set(h,a);return a};
  const vs=`#version 300 es
  precision highp float; layout(location=0) in vec3 position; layout(location=1) in vec3 color;
  uniform vec2 center, viewport, jitter; uniform float zoom;
  out vec3 shade; out float distanceToCamera;
  void main(){vec3 v=position-vec3(center,0.0);vec2 screen=vec2(v.x,v.y*.68-v.z)*zoom+jitter;
    gl_Position=vec4(screen.x*2.0/viewport.x,-screen.y*2.0/viewport.y-.06,-(v.y*.733+v.z*.928)/2200.0,1.0);
    shade=color;distanceToCamera=length(v.xy);}`;
  const fs=`#version 300 es
  precision mediump float; in vec3 shade; in float distanceToCamera; out vec4 pixel;
  void main(){float fog=smoothstep(360.0,1200.0,distanceToCamera)*.42;pixel=vec4(mix(shade,vec3(.043,.079,.13),fog),1.0);}`;
  function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
  function init(){try{gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});if(!gl) return;
    program=gl.createProgram();const v=shader(gl.VERTEX_SHADER,vs),f=shader(gl.FRAGMENT_SHADER,fs);gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    uniforms=Object.fromEntries(['center','viewport','jitter','zoom'].map(n=>[n,gl.getUniformLocation(program,n)]));worldBuffer=gl.createBuffer();actorBuffer=gl.createBuffer();actorMesh=mesh();worldSource=null;gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.027,.047,.085,1);ready=true;
  }catch(e){ready=false;console.warn('BTM 3D unavailable; using compatibility view',e)}}
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;active=false;canvas.style.display='none'});
  canvas.addEventListener('webglcontextrestored',init);init();
  function mesh(){let a=new Float32Array(65536),used=0;function reserve(n){if(used+n<=a.length)return;let capacity=a.length;while(capacity<used+n)capacity*=2;const next=new Float32Array(capacity);next.set(a.subarray(0,used));a=next}
    function tri(p,q,r,color,light=true){const c=typeof color==='string'?rgb(color):color;let k=1;
      if(light){const ux=q[0]-p[0],uy=q[1]-p[1],uz=q[2]-p[2],vx=r[0]-p[0],vy=r[1]-p[1],vz=r[2]-p[2];const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;k=.53+.47*Math.max(0,(nx*-.37+ny*-.48+nz*.79)/l);}
      reserve(18);const red=Math.min(1,c[0]*k),green=Math.min(1,c[1]*k),blue=Math.min(1,c[2]*k);for(const pt of [p,q,r]){a[used++]=pt[0];a[used++]=pt[1];a[used++]=pt[2];a[used++]=red;a[used++]=green;a[used++]=blue;}}
    function quad(p,q,r,s,c,light=true){tri(p,q,r,c,light);tri(p,r,s,c,light)}
    function frustum(x,y,z0,z1,rx0,ry0,rx1,ry1,c,n=8,ang=0,cap=true){const low=[],high=[];for(let i=0;i<n;i++){const t=ang+T*i/n;low.push([x+Math.cos(t)*rx0,y+Math.sin(t)*ry0,z0]);high.push([x+Math.cos(t)*rx1,y+Math.sin(t)*ry1,z1])}for(let i=0;i<n;i++){const j=(i+1)%n;quad(low[i],low[j],high[j],high[i],c);if(cap)tri([x,y,z1],high[i],high[j],c)}}
    function box(x,y,z,w,d,h,c,ang=0){const u=Math.cos(ang),v=Math.sin(ang);const pt=(i,j,k)=>[x+i*u-j*v,y+i*v+j*u,z+k];const p=[pt(-w/2,-d/2,0),pt(w/2,-d/2,0),pt(w/2,d/2,0),pt(-w/2,d/2,0)];const q=p.map(v=>[v[0],v[1],v[2]+h]);for(let i=0;i<4;i++){const j=(i+1)%4;quad(p[i],p[j],q[j],q[i],c)}quad(q[0],q[1],q[2],q[3],c)}
    function disc(x,y,z,r,c,n=24){for(let i=0;i<n;i++){const t=T*i/n,u=T*(i+1)/n;tri([x,y,z],[x+r*Math.cos(t),y+r*Math.sin(t),z],[x+r*Math.cos(u),y+r*Math.sin(u),z],c,false)}}
    function ring(x,y,z,r,w,c,n=40){for(let i=0;i<n;i++){const t=T*i/n,u=T*(i+1)/n,p=(v,s)=>[x+s*Math.cos(v),y+s*Math.sin(v),z];quad(p(t,r-w),p(t,r),p(u,r),p(u,r-w),c,false)}}
    function beam(p,q,r,c,n=6){const axis=q.map((v,i)=>v-p[i]),len=Math.hypot(...axis);if(len<.01)return;const d=axis.map(v=>v/len),ref=Math.abs(d[2])>.85?[0,1,0]:[0,0,1];let u=[d[1]*ref[2]-d[2]*ref[1],d[2]*ref[0]-d[0]*ref[2],d[0]*ref[1]-d[1]*ref[0]],l=Math.hypot(...u);u=u.map(v=>v/l);const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];const edge=(o,t)=>o.map((x,i)=>x+r*(u[i]*Math.cos(t)+v[i]*Math.sin(t)));for(let i=0;i<n;i++){const t=T*i/n,s=T*(i+1)/n;quad(edge(p,t),edge(p,s),edge(q,s),edge(q,t),c);tri(q,edge(q,t),edge(q,s),c)}}
    function jewel(x,y,z,r,h,c){frustum(x,y,z,z+h*.5,r*.5,r*.5,r,r,c,6);frustum(x,y,z+h*.5,z+h,r,r,0,0,c,6)}
    return {data:()=>a.subarray(0,used),reset(){used=0},tri,quad,box,frustum,disc,ring,beam,jewel};}
  function buildWorld(s){const m=mesh();for(const f of s.floor){const inside=Math.hypot(f.x/1.05,f.y/1.1)<480;const k=f.v;const c=inside?[.13+k*.043,.19+k*.05,.25+k*.06]:[.065+k*.04,.115+k*.05,.17+k*.05];m.box(f.x+32.5,f.y+32.5,-3,65,65,1,'#111d2a');m.box(f.x+32.5,f.y+32.5,-2,63,63,2,c);if(f.cr>.82){m.box(f.x+25,f.y+35,.05,30,.8,.2,'#192a38',f.v*3)}}
    for(const r of [112,120,225,230,365,475])m.ring(0,0,.4,r,r===120?2.2:1.4,r===120?'#6a9ca9':'#354d60',80);
    for(let i=0;i<12;i++){const t=T*i/12,x=Math.cos(t)*225,y=Math.sin(t)*225;m.box(x,y,.5,8,15,1,'#6d9ba4',t+Math.PI/2)}
    for(const o of s.props){const {x,y,t,size:k,seed}=o;const rot=seed*T; m.disc(x,y,.5,k*.76,'#172431',16);
      if(t==='pillar'){m.box(x,y,0,k*1.35,k*1.35,7,'#405267',rot);m.box(x,y,7,k,k,9,'#516579',rot);m.frustum(x,y,16,k*2.1,k*.39,k*.39,k*.31,k*.31,'#41576b',8,rot);m.box(x,y,k*2.1,k,k,7,'#718697',rot);m.jewel(x,y,k*2.1+7,k*.19,k*.65,'#71c6d4');m.ring(x,y,.7,k*.85,1.5,'#4c7886');}
      else if(t==='tree'){m.frustum(x,y,0,k*2.35,k*.16,k*.16,k*.045,k*.045,'#574d57',6,rot);for(let i=0;i<4;i++){const a=rot+i*T/4;m.beam([x,y,k*.7],[x+Math.cos(a)*k*.65,y+Math.sin(a)*k*.65,k*1.7],k*.065,'#655663');m.frustum(x+Math.cos(a)*k*.3,y+Math.sin(a)*k*.3,k*1.0,k*2.5,k*.5,k*.5,0,0,i%2?'#284c52':'#344e5b',7,a)}m.frustum(x,y,k*1.65,k*3.1,k*.54,k*.54,0,0,'#38636a',7,rot);}
      else if(t==='crystal'){for(let i=0;i<3;i++){const a=rot+i*T/3;m.jewel(x+Math.cos(a)*k*.25,y+Math.sin(a)*k*.25,1,k*(.17+.09*i),k*(.55+.33*i),i===2?'#83c8d6':'#416fa4')}m.ring(x,y,.7,k*.54,1,'#487483')}
      else {m.frustum(x,y,0,k*.46,k*.65,k*.48,k*.42,k*.35,'#415364',7,rot);m.frustum(x,y,k*.46,k*.72,k*.42,k*.35,k*.15,k*.12,'#586878',7,rot)}}
    const data=m.data();gl.bindBuffer(gl.ARRAY_BUFFER,worldBuffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);worldCount=data.length/6;worldSource=s.props;}
  function character(m,e,hero,s){const boss=e.type==='boss',k=hero?1:boss?1.88:e.type==='brute'?1.2:.88,a=e.angle||0,walk=e.z>0?0:e.walk||0,step=Math.sin(walk)*5,atk=hero&&e.action?(e.attackPose||0):hero&&e.attack>0?Math.sin(e.attack/.25*Math.PI):0,bob=walk?Math.abs(Math.sin(walk))*1.6:Math.sin(s.clock*2)*.6;
    const color=hero?e.cloak:boss?'#735481':e.type==='brute'?'#6a4555':e.type==='shade'?'#725184':'#3e5b70',metal=hero?(e.appearance?.armor||'#829daf'):boss?'#b49ad0':e.type==='shade'?'#b698d5':'#52667b',edge=hero?(e.appearance?.trim||'#c2e0e6'):'#be80a5',dark='#202b3b';const co=Math.cos(a),si=Math.sin(a);const P=(forward,side,z)=>[e.x+(co*forward-si*side)*k,e.y+(si*forward+co*side)*k,(z+bob)*k+(e.z||0)];const B=(f,l,z,w,d,h,c)=>{const p=P(f,l,z);m.box(...p,w*k,d*k,h*k,c,a)};const F=(f,l,z0,z1,r0,r1,c,n=8)=>{const p=P(f,l,z0);m.frustum(p[0],p[1],p[2],P(f,l,z1)[2],r0*k,r0*k,r1*k,r1*k,c,n,a)};const L=(p,q,r,c)=>m.beam(P(...p),P(...q),r*k,c);
    m.disc(e.x,e.y,.75,17*k,'#15222d');if(hero)m.ring(e.x,e.y,1,21,1.5,'#8bd7e0');if(e.shield>0)m.ring(e.x,e.y,1,31,2,'#e4ce8d');
    for(const side of [-1,1]){L([0,side*6,17],[step*side,side*7,4],4,dark);B(step*side+2,side*7,1,10,7,5,metal);L([0,side*7,14],[step*side,side*7,6],2.2,metal)}
    // Articulated torso, breastplate, skirt plates and shoulder guards.
    F(0,0,14,24,11,8,color,8);F(0,0,23,36,8,11,metal,8);B(5,0,26,5,13,9,e.hit>0?'#dce8ed':color);B(7,0,23,3,14,3,'#b19b69');B(7.5,0,24,2.4,4,4,'#e5d6a5');
    // Cloak is double-sided triangular geometry; walking and attack change its pose.
    const c1=P(-6,-10,34),c2=P(-6,10,34),c3=P(-13-Math.abs(step)*.7,12,8),c4=P(-13-Math.abs(step)*.7,-12,8),mid=P(-18-Math.abs(step),0,5);m.tri(c1,c2,mid,color,false);m.tri(c2,c3,mid,color,false);m.tri(c4,c1,mid,color,false);
    F(0,0,36,40,5,5,dark);F(0,0,40,49,8,7,metal,8);F(0,0,49,53,7,1.5,metal,8);B(6.7,0,43,2,10,2.5,hero?'#b5f2ff':'#fa91b9');
    if(hero&&e.appearance?.helmet==='Hood'){F(-2,0,37,48,9,10,color,8);F(-2,0,48,55,10,1,color,8);B(6.7,0,43,2,9,2,edge)}if(hero&&e.appearance?.helmet==='Crown')for(const side of [-1,0,1])L([0,side*6,49],[-1,side*7,58],1.7,edge);if(hero&&e.appearance?.helmet==='Halo'){const q=P(0,0,57);m.ring(q[0],q[1],q[2],13*k,1.8*k,edge,24)}
    if(e.type==='shade'){L([-4,-7,44],[-11,-13,56],1.7,'#f0a2ce');L([-4,7,44],[-11,13,56],1.7,'#f0a2ce')}if(boss)for(const side of [-1,1])L([0,side*6,49],[-3,side*12,61],2.6,'#b69ed1');
    for(const side of [-1,1]){F(0,side*10,30,37,5.6,3,metal,6);L([0,side*10,32],[3+atk*7,side*13,23],3.7,dark);L([3+atk*7,side*13,23],[9+atk*9,side*12,24+atk*7],3.2,metal)}
    const hand=[9+atk*9,12,24+atk*7];
    if(hero&&e.kind==='Arcanist'){L([hand[0],hand[1],7],[hand[0],hand[1],59],2.2,'#7f6da1');const j=P(hand[0],hand[1],56);m.jewel(...j,5*k,12*k,'#d7b6ff');}
    else if(hero&&e.kind==='Ranger'){const h=hand[0]+3,l=hand[1];const p1=[h-6,l,10],p2=[h+5,l,24],p3=[h-6,l,40];L(p1,p2,2.3,'#be9c68');L(p2,p3,2.3,'#be9c68');L(p1,p3,.55,'#e4e0ca');if(atk>.1)L([h-12,l,24],[h+20,l,24],.8,'#bdebdc');}
    else {const h=hand[0],l=hand[1],z=hand[2];L([h-5,l,z-4],[h+4,l,z+4],2,'#715b50');L([h+2,l-5,z+3],[h+2,l+5,z+3],2,'#b5a16f');L([h+3,l,z+4],[h+31+atk*7,l-5*atk,z+18-14*atk],3.2,edge,);L([h+5,l,z+5],[h+31+atk*7,l-5*atk,z+18-14*atk],.75,'#eef5ef');}
  }
  function draw(buffer,count){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);gl.drawArrays(gl.TRIANGLES,0,count)}
  function render(s){if(!ready||!wanted){canvas.style.display='none';active=false;return false}try{const w=Math.round(s.W*s.dpr),h=Math.round(s.H*s.dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);const uni=n=>uniforms[n];gl.uniform2f(uni('center'),s.cam.x,s.cam.y);gl.uniform2f(uni('viewport'),s.W,s.H);gl.uniform2f(uni('jitter'),s.sx,s.sy);gl.uniform1f(uni('zoom'),s.scale);if(worldSource!==s.props)buildWorld(s);draw(worldBuffer,worldCount);const m=actorMesh;m.reset();if(s.p)character(m,s.p,true,s);for(const e of s.enemies)if(e.hp>0)character(m,e,false,s);const data=m.data();gl.bindBuffer(gl.ARRAY_BUFFER,actorBuffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);draw(actorBuffer,data.length/6);canvas.style.display='block';active=true;return true}catch(e){console.warn('BTM 3D draw failed',e);ready=false;active=false;canvas.style.display='none';return false}}
  window.BTM3D={render,toggle(){wanted=!wanted;return wanted&&ready},get active(){return active},get available(){return ready},get wanted(){return wanted}};
})();
