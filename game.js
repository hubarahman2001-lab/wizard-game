/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const $=s=>document.querySelector(s),clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t;

// ---------- renderer, sky, light ----------
const canvas=$('#gl'),renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x070b24);scene.fog=new THREE.FogExp2(0x101640,.011);
const camera=new THREE.PerspectiveCamera(55,1,.1,600);
let composer,bloom;
function resize(){const w=innerWidth,h=innerHeight;camera.setViewOffset(w,h,0,Math.round(h*.14),w,h);renderer.setSize(w,h,false);if(composer){composer.setSize(w,h);bloom.resolution.set(w/2,h/2);}camera.aspect=w/h;camera.fov=w<h?72:55;camera.updateProjectionMatrix();}
composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth/2,innerHeight/2),.55,.7,.82);composer.addPass(bloom);composer.addPass(new OutputPass());
addEventListener('resize',resize);resize();
const sky=new THREE.Mesh(new THREE.SphereGeometry(300,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 p;void main(){float h=clamp(p.y,0.,1.);vec3 top=vec3(.02,.03,.12),mid=vec3(.09,.09,.30),hor=vec3(.30,.24,.52);vec3 c=mix(hor,mid,smoothstep(0.,.25,h));c=mix(c,top,smoothstep(.2,.9,h));gl_FragColor=vec4(c,1.);}'}));
scene.add(sky);
const starG=new THREE.BufferGeometry(),sp=[];for(let i=0;i<700;i++){const a=rnd(0,6.283),e=rnd(.08,1.4);sp.push(Math.cos(a)*Math.cos(e)*280,Math.sin(e)*280,Math.sin(a)*Math.cos(e)*280);}
starG.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));scene.add(new THREE.Points(starG,new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,fog:false,transparent:true,opacity:.85})));
function glowTex(c0,c1){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,c0);g.addColorStop(.4,c1);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);}
const moon=new THREE.Mesh(new THREE.SphereGeometry(11,24,16),new THREE.MeshBasicMaterial({color:0xfff6d8,fog:false}));moon.position.set(-90,95,-190);scene.add(moon);
const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex('rgba(255,245,210,.9)','rgba(170,170,255,.25)'),fog:false,depthWrite:false,blending:THREE.AdditiveBlending}));halo.scale.set(120,120,1);halo.position.copy(moon.position);scene.add(halo);
scene.add(new THREE.HemisphereLight(0x8fa5ff,0x1a2a22,.85));
const sun=new THREE.DirectionalLight(0xb7c8ff,1.5);sun.position.set(-26,42,6);sun.target.position.set(0,3,-14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-36,right:36,top:30,bottom:-30,near:1,far:120});sun.shadow.bias=-.0006;scene.add(sun,sun.target);

// ---------- ground, grass, flowers, trees ----------
function noiseTex(base,vary,rep,size=256,line){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,size,size);
  for(let i=0;i<size*size/6;i++){x.fillStyle='rgba('+vary+','+rnd(.05,.2)+')';x.fillRect(rnd(0,size),rnd(0,size),rnd(1,3),rnd(1,3));}
  if(line){x.strokeStyle=line;x.lineWidth=5;x.strokeRect(0,0,size,size);}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
const groundMat=new THREE.MeshStandardMaterial({map:noiseTex('#26402f','110,170,120',40),roughness:1}),ground=new THREE.Mesh(new THREE.PlaneGeometry(260,260),groundMat);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const dm=new THREE.Object3D(),GT={value:0};
(function meadow(){
  const n=1500,g=(()=>{const pos=[],nor=[],col=[],B=7,SG=4;for(let b=0;b<B;b++){const a=b/B*6.283+rnd(-.3,.3),dx=Math.cos(a),dz=Math.sin(a),h=.42+rnd(0,.18),lean=rnd(.06,.2),w=rnd(.045,.07);
    for(let s=0;s<SG;s++){const t0=s/SG,t1=(s+1)/SG,p=t=>[dx*(.05+lean*t*t*3),-.275+h*t,dz*(.05+lean*t*t*3)],w0=w*(1-t0),w1=w*(1-t1),A=p(t0),Bp=p(t1),px=-dz,pz=dx;
      const q=[[A[0]-px*w0,A[1],A[2]-pz*w0],[A[0]+px*w0,A[1],A[2]+pz*w0],[Bp[0]-px*w1,Bp[1],Bp[2]-pz*w1],[Bp[0]+px*w1,Bp[1],Bp[2]+pz*w1]];
      [0,1,2,1,3,2].forEach(i=>{pos.push(...q[i]);nor.push(0,1,0);col.push(.55+.45*(i>1?t1:t0),.55+.45*(i>1?t1:t0),.55+.45*(i>1?t1:t0));});}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return geo;})(),m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,vertexColors:true,side:THREE.DoubleSide}),im=(m.onBeforeCompile=sh=>{sh.uniforms.uT=GT;sh.vertexShader=sh.vertexShader.replace(/void main\(\)\s*\{/,'uniform float uT;\nvoid main(){').replace('#include <begin_vertex>','#include <begin_vertex>\nfloat gh=clamp((position.y+.275)/.55,0.,1.);vec4 gw=instanceMatrix*vec4(position,1.);float gs=sin(uT*1.7+gw.x*.55+gw.z*.45)*.16+sin(uT*3.3+gw.x*1.4+gw.z*.7)*.06;transformed.x+=gs*gh*gh;transformed.z+=gs*.55*gh*gh;');},new THREE.InstancedMesh(g,m,n)),c=new THREE.Color();
  for(let i=0;i<n;i++){let x,z;do{x=rnd(-45,45);z=rnd(-40,18);}while(Math.abs(x)<19&&z<-12&&z>-25);dm.position.set(x,.275,z);dm.rotation.set(rnd(-.1,.1),rnd(0,6),rnd(-.1,.1));dm.scale.setScalar(rnd(1,2.3));dm.updateMatrix();im.setMatrixAt(i,dm.matrix);c.setHSL(rnd(.28,.4),rnd(.4,.6),rnd(.2,.34));im.setColorAt(i,c);}
  scene.add(im);
  const fg=new THREE.SphereGeometry(.09,6,5),fm=new THREE.MeshBasicMaterial({color:0xffffff}),fl=new THREE.InstancedMesh(fg,fm,220),cols=[0xffd36b,0xff9ec4,0xb6a0ff,0xffffff];
  for(let i=0;i<220;i++){let x,z;do{x=rnd(-40,40);z=rnd(-34,14);}while(Math.abs(x)<19&&z<-12&&z>-25);dm.position.set(x,.38,z);dm.rotation.set(0,0,0);dm.scale.setScalar(rnd(.8,1.5));dm.updateMatrix();fl.setMatrixAt(i,dm.matrix);fl.setColorAt(i,c.set(cols[i%4]));}
  scene.add(fl);
  const tg=new THREE.ConeGeometry(1,2.6,7),tm=new THREE.MeshStandardMaterial({color:0x14301f,roughness:1}),trunk=new THREE.CylinderGeometry(.18,.25,1,6),trm=new THREE.MeshStandardMaterial({color:0x3a2616,roughness:1});
  for(let i=0;i<34;i++){const a=rnd(0,6.283),r=rnd(30,58),x=Math.cos(a)*r*1.1,z=-Math.abs(Math.sin(a))*r-8,s=rnd(1.6,3),t=new THREE.Group();
    for(let k=0;k<4;k++){const c2=new THREE.Mesh(tg,tm);c2.position.y=1.6+k*1.3*s*.5;c2.scale.set(s*(1.5-k*.28),s*.8,s*(1.5-k*.28));c2.castShadow=true;t.add(c2);}
    const tr=new THREE.Mesh(trunk,trm);tr.scale.y=2*s;tr.position.y=s;t.add(tr);t.position.set(x,0,z);scene.add(t);}
})();
// bats flapping across the moonlit sky
const bats=[];(function(){const bm=new THREE.MeshBasicMaterial({color:0x0b0a18,side:THREE.DoubleSide,fog:false});
  const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0, .9,.25,.1, 1.5,-.1,.35, 0,0,0, 1.5,-.1,.35, .8,-.35,.3, 0,0,0, .8,-.35,.3, .3,-.3,.1],3));
  for(let i=0;i<7;i++){const g=new THREE.Group(),l=new THREE.Mesh(wg,bm),r=new THREE.Mesh(wg,bm),b=new THREE.Mesh(new THREE.SphereGeometry(.16,6,5),bm);r.scale.x=-1;b.scale.set(1,.9,1.6);g.add(l,r,b);g.scale.setScalar(rnd(.8,1.5));scene.add(g);bats.push({g,l,r,ph:rnd(0,6.28),sp:rnd(.12,.25),R:rnd(16,34),cx:rnd(-12,12),cy:rnd(15,24),cz:rnd(-52,-38),f:rnd(9,14)});}})();
// ---------- atmosphere: torches, drifting mist, glowing runes, a moonlit pond ----------
const GL=glowTex('rgba(255,235,170,1)','rgba(255,120,30,.45)'),torches=[];
(function(){const pm=new THREE.MeshStandardMaterial({color:0x3a2a1c,roughness:.9}),bm=new THREE.MeshStandardMaterial({color:0x6b5a46,roughness:.5,metalness:.5});
  [[-6.5,-16],[6.5,-16],[-3.2,-15.4],[3.2,-15.4],[-13,-17],[12,-17]].forEach(([x,z],i)=>{const g=new THREE.Group(),post=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,1.5,6),pm),bowl=new THREE.Mesh(new THREE.CylinderGeometry(.28,.14,.24,8),bm);post.position.y=.75;bowl.position.y=1.55;g.add(post,bowl);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:GL,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));sp.position.y=1.95;sp.scale.set(1.6,2.1,1);g.add(sp);
    const L=new THREE.PointLight(0xff9a40,8,11,1.8);L.position.y=2.1;g.add(L);g.position.set(x,0,z);scene.add(g);torches.push({sp,L,ph:rnd(0,6),x,z});});})();
const mistT=(()=>{const S=256,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.clearRect(0,0,S,S);for(let i=0;i<16;i++){const cx=rnd(0,S),cy=rnd(0,S),r=rnd(30,80);for(const ox of[-S,0,S]){const gr=x.createRadialGradient(cx+ox,cy,0,cx+ox,cy,r);gr.addColorStop(0,'rgba(150,170,255,.16)');gr.addColorStop(1,'rgba(170,185,255,0)');x.fillStyle=gr;x.fillRect(cx+ox-r,cy-r,r*2,r*2);}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;})();
const mists=[];for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(130,70),new THREE.MeshBasicMaterial({map:mistT.clone(),transparent:true,opacity:.1-i*.012,depthWrite:false,fog:false,blending:THREE.NormalBlending}));m.material.map.needsUpdate=true;m.material.map.repeat.set(2.4,1.3);m.rotation.x=-Math.PI/2;m.position.set(0,.15+i*.2,-14);m.renderOrder=2;scene.add(m);mists.push({m,sx:rnd(.004,.012)*(i%2?1:-1),sz:rnd(.002,.006)});}
const runeT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.strokeStyle='#bffcff';x.lineWidth=7;x.lineCap='round';x.shadowColor='#6ff';x.shadowBlur=18;x.beginPath();const n=3+Math.floor(rnd(2,4));let px=64,py=18;x.moveTo(px,py);for(let i=0;i<n;i++){px=rnd(30,98);py=18+(i+1)*(92/n);x.lineTo(px,py);}x.stroke();x.beginPath();x.arc(64,64,52,0,6.3);x.lineWidth=3;x.stroke();return new THREE.CanvasTexture(c);});
const runes=[];for(let i=0;i<14;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:runeT(),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.9}));sp.scale.setScalar(rnd(.9,1.5));scene.add(sp);runes.push({sp,a:i/14*6.283,R:rnd(4.5,7),y:rnd(3,11),sp2:rnd(.18,.34)*(i%2?1:-1),ph:rnd(0,6)});}
const pondM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:GT},vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;uniform float uT;void main(){float r=length(v)*2.;float edge=smoothstep(1.,.78,r);float rip=sin(r*34.-uT*2.)*.5+.5;float sp=pow(max(0.,sin(v.x*70.+uT*1.3)*sin(v.y*60.-uT)),6.);vec3 deep=vec3(.02,.04,.14),lite=vec3(.1,.2,.42);vec3 c=mix(deep,lite,.35+.25*rip);float glint=smoothstep(.22,0.,length(v-vec2(.16,-.2)))*.4;c+=vec3(1.,.95,.78)*glint*(.7+.3*sin(uT*2.+v.x*30.))+vec3(.6,.8,1.)*sp*.55;gl_FragColor=vec4(c,edge*.92);}'});
const pond=new THREE.Mesh(new THREE.CircleGeometry(7,48),pondM);pond.rotation.x=-Math.PI/2;pond.position.set(-15,.04,4);pond.scale.set(1,.7,1);pond.renderOrder=1;scene.add(pond);
function stepAtmos(t){torches.forEach(o=>{const f=.75+Math.sin(t*13+o.ph)*.12+Math.sin(t*23+o.ph*2)*.08+Math.random()*.06;o.sp.scale.set(1.4*f,2.1*f,1);o.L.intensity=8*f;});
  mists.forEach(o=>{const m=o.m.material.map;m.offset.x+=o.sx*.016;m.offset.y+=o.sz*.016;});
  runes.forEach(o=>{o.a+=o.sp2*.016;o.sp.position.set(Math.cos(o.a)*o.R,o.y+Math.sin(t*.9+o.ph)*.6,-19+Math.sin(o.a)*o.R);o.sp.material.opacity=.55+Math.sin(t*2.2+o.ph)*.35;});}
const shoot=[];
for(let i=0;i<3;i++){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0,0],3));const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0,fog:false,blending:THREE.AdditiveBlending}));l.frustumCulled=false;scene.add(l);shoot.push({l,t:-rnd(1,6),p:new THREE.Vector3(),v:new THREE.Vector3()});}
function stepStars(dt){shoot.forEach(s=>{s.t+=dt;if(s.t<0){s.l.material.opacity=0;return;}if(s.t===dt||s.t-dt<0){s.p.set(rnd(-120,120),rnd(90,150),-rnd(150,230));s.v.set(rnd(60,110)*(Math.random()<.5?-1:1),-rnd(25,45),rnd(-10,10));}
  s.p.addScaledVector(s.v,dt);const a=s.l.geometry.attributes.position;a.setXYZ(0,s.p.x,s.p.y,s.p.z);a.setXYZ(1,s.p.x-s.v.x*.14,s.p.y-s.v.y*.14,s.p.z-s.v.z*.14);a.needsUpdate=true;s.l.material.opacity=Math.max(0,1-s.t/1.3);if(s.t>1.3)s.t=-rnd(3,8);});}
const FF=60,ffPos=new Float32Array(FF*3),ffPh=[];for(let i=0;i<FF;i++){ffPos.set([rnd(-24,24),rnd(.6,4),rnd(-30,8)],i*3);ffPh.push(rnd(0,6.28));}
const ffGeo=new THREE.BufferGeometry();ffGeo.setAttribute('position',new THREE.BufferAttribute(ffPos,3));
const ff=new THREE.Points(ffGeo,new THREE.PointsMaterial({map:glowTex('rgba(255,250,170,1)','rgba(255,220,90,.35)'),size:.7,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(ff);

// ---------- the ruin: unit blocks ----------
function stoneTex(){const S=256,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,S,S);g.addColorStop(0,'#9aa0b8');g.addColorStop(1,'#7c829c');x.fillStyle=g;x.fillRect(0,0,S,S);
  for(let i=0;i<5200;i++){x.fillStyle='rgba('+(Math.random()<.5?'255,255,255':'20,24,50')+','+rnd(.04,.16)+')';x.fillRect(rnd(0,S),rnd(0,S),rnd(1,4),rnd(1,4));}
  for(let k=0;k<9;k++){const cx=rnd(0,S),cy=rnd(0,S),r=rnd(14,40),gr=x.createRadialGradient(cx,cy,0,cx,cy,r);gr.addColorStop(0,'rgba(60,150,90,.38)');gr.addColorStop(1,'rgba(60,150,90,0)');x.fillStyle=gr;x.fillRect(cx-r,cy-r,r*2,r*2);}
  x.strokeStyle='rgba(18,20,40,.55)';x.lineWidth=1.6;for(let k=0;k<3;k++){x.beginPath();let px=rnd(20,S-20),py=rnd(20,S-20);x.moveTo(px,py);for(let j=0;j<7;j++){px+=rnd(-18,18);py+=rnd(6,20);x.lineTo(px,py);}x.stroke();}
  x.lineWidth=9;x.strokeStyle='rgba(25,28,52,.8)';x.strokeRect(0,0,S,S);x.lineWidth=3;x.strokeStyle='rgba(255,255,255,.18)';x.strokeRect(6,6,S-12,S-12);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
const stoneMap=stoneTex();
const blockGeo=new THREE.BoxGeometry(.97,.97,.97),blockMat=new THREE.MeshStandardMaterial({map:stoneMap,bumpMap:stoneMap,bumpScale:2.2,roughness:.88,color:0xffffff});
// Real photo-scanned textures (ambientCG, CC0). The painted textures above show until these finish loading.
const texL=new THREE.TextureLoader(),loadT=(f,srgb,rep)=>{const t=texL.load('textures/'+f+'.jpg',()=>{blockMat.needsUpdate=true;groundMat.needsUpdate=true});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(rep,rep);return t;};
{const rc=loadT('rock_color',true,.5),rn=loadT('rock_normal',false,.5),rr=loadT('rock_rough',false,.5);
 Object.assign(blockMat,{map:rc,normalMap:rn,roughnessMap:rr,bumpMap:null,color:new THREE.Color(0xe4e9ff),roughness:1});blockMat.normalScale.set(1.2,1.2);}
{const gc=loadT('ground_color',true,26),gn=loadT('ground_normal',false,26),gr=loadT('ground_rough',false,26);
 Object.assign(groundMat,{map:gc,normalMap:gn,roughnessMap:gr,color:new THREE.Color(0x9fb6b4),roughness:1});}
let blocks=[],heights=new Map(),mesh=null;
function layout(){
  const L=[],add=(x,y,z)=>L.push([x,y,z]);
  for(let y=0;y<12;y++)for(let x=-2;x<=2;x++)for(let z=-21;z<=-17;z++){if(Math.abs(x)===2||z===-21||z===-17)add(x,y,z);}
  for(let x=-2;x<=2;x++)for(let z=-21;z<=-17;z++){if((Math.abs(x)===2||z===-21||z===-17)&&(x+z)%2===0)add(x,12,z);}
  for(let y=0;y<5;y++)for(let x=-14;x<=-3;x++)for(const z of[-19,-20])add(x,y,z);
  for(let y=0;y<4;y++)for(let x=3;x<=12;x++)for(const z of[-19,-20])add(x,y,z);
  for(let y=0;y<8;y++)for(let x=-17;x<=-15;x++)for(let z=-21;z<=-19;z++){if(x!==-16||z!==-20)add(x,y,z);}
  for(let y=5;y<7;y++)for(let x=-3;x<=-3;x++)add(x,y,-20);
  return L;
}
function buildBlocks(){
  if(mesh){scene.remove(mesh);mesh.dispose();}
  const L=layout();blocks=L.map(([x,y,z],i)=>{const b={i,x,y:y+.5,z,ox:x,oy:y+.5,oz:z,vx:0,vy:0,vz:0,rx:0,ry:0,rz:0,wx:0,wy:0,wz:0,st:0,t:0,ix:x,iz:z,px:x,pz:z,base:new THREE.Color(),col:new THREE.Color(),ice:0,lift:0};
    const l=rnd(.62,.95)-(y>9?.0:0);b.base.setHSL(.64+rnd(-.02,.02),.12,l*1.05);if(Math.random()<.14){b.base.setHSL(.3,.35,rnd(.25,.4));}b.col.copy(b.base);return b;});
  mesh=new THREE.InstancedMesh(blockGeo,blockMat,blocks.length);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(mesh);rebuildHeights();blocks.forEach((b,i)=>mesh.setColorAt(i,b.col));
}
function rebuildHeights(){heights=new Map();blocks.forEach(b=>{if(b.st===0){const k=b.ix+','+b.iz,t=Math.round(b.y+.5);if((heights.get(k)||0)<t)heights.set(k,t);}});}
function wake(b,vx,vy,vz){if(b.st===4)return;b.st=1;b.t=0;b.ice=0;b.vx+=vx;b.vy+=vy;b.vz+=vz;const s=Math.hypot(vx,vy,vz);b.wx=(Math.random()-.5)*s*.5;b.wy=(Math.random()-.5)*s*.5;b.wz=(Math.random()-.5)*s*.5;}
function wakeAbove(){ // anything resting on a block that left must fall too
  let changed=true,guard=0;while(changed&&guard++<30){changed=false;const lowest=new Map();
    blocks.forEach(b=>{if(b.st!==0){const k=b.ix+','+b.iz;if(b.st===4||b.st===1||b.st===2||b.st===3){const y=b.st===4?-1:b.y;if(!lowest.has(k)||lowest.get(k)>y)lowest.set(k,y);}}});
    const sup=new Map();blocks.forEach(b=>{if(b.st===0){const k=b.ix+','+b.iz;(sup.get(k)||sup.set(k,[]).get(k)).push(b);}});
    sup.forEach((arr,k)=>{arr.sort((a,c)=>a.y-c.y);let expect=.5;for(const b of arr){if(Math.abs(b.y-expect)>.6){/* gap below: this block and the rest of the column fall */const idx=arr.indexOf(b);for(let j=idx;j<arr.length;j++){wake(arr[j],rnd(-.5,.5),0,rnd(-.5,.5));changed=true;}break;}expect=b.y+1;}});}
  rebuildHeights();
}
const dummy=new THREE.Object3D();let colorsDirty=false;
function writeBlocks(){
  for(let i=0;i<blocks.length;i++){const b=blocks[i];dummy.position.set(b.x,b.y,b.z);dummy.rotation.set(b.rx,b.ry,b.rz);dummy.scale.setScalar(b.st===4?0.0001:1);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
    if(b.ice>0||b.dirty){b.col.copy(b.base).lerp(ICE,b.ice);mesh.setColorAt(i,b.col);colorsDirty=true;b.dirty=b.ice>0;}}
  mesh.instanceMatrix.needsUpdate=true;if(colorsDirty){mesh.instanceColor.needsUpdate=true;colorsDirty=false;}
}
const ICE=new THREE.Color(0xbfe8ff);
function physics(dt){
  let moved=false;
  for(const b of blocks){
    if(b.st===0||b.st===4)continue;
    if(b.st===2){b.t+=dt;b.ice=Math.min(1,b.t*3);if(b.t>b.shatter){shatter(b);moved=true;}continue;}
    if(b.st===3){b.lift+=dt;b.y+=(b.lt-b.y)*dt*2.4+Math.sin(b.lift*3+b.i)*dt*.6;b.rx+=b.wx*dt*.4;b.ry+=b.wy*dt*.4;b.rz+=b.wz*dt*.4;
      if(Math.random()<dt*10)emit(b.x,b.y,b.z,1,{sp:.4,col:[.7,.55,1],s:.28,life:.7,grav:-.5});
      if(b.lift>b.hold){b.st=1;b.t=0;b.vy=1;b.vx=rnd(-1,1);b.vz=rnd(-1,1);}continue;}
    b.t+=dt;b.px=b.x;b.pz=b.z;b.vy-=22*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.rx+=b.wx*dt;b.ry+=b.wy*dt;b.rz+=b.wz*dt;
    const nx=Math.round(b.x),nz=Math.round(b.z);
    if(nx!==b.ix||nz!==b.iz){const th=heights.get(nx+','+nz)||0;if(th>b.y-.45){if(nx!==b.ix){b.x=b.px;b.vx*=-.35;}if(nz!==b.iz){b.z=b.pz;b.vz*=-.35;}}else{b.ix=nx;b.iz=nz;}}
    const top=heights.get(b.ix+','+b.iz)||0,floor=top+.5;
    if(b.y<=floor){b.y=floor;
      if(b.vy<-3){if(Math.random()<.35)emit(b.x,floor-.4,b.z,3,{sp:1.6,col:[.5,.5,.45],s:.5,life:.8,grav:-1});b.vy*=-.26;b.vx*=.72;b.vz*=.72;b.wx*=.5;b.wy*=.6;b.wz*=.5;}
      else{b.vy=0;const f=1-dt*7;b.vx*=f;b.vz*=f;b.wx*=f;b.wy*=f;b.wz*=f;
        if(Math.hypot(b.vx,b.vz)<.7||b.t>7){b.st=0;b.x=b.ix;b.z=b.iz;b.y=floor;b.rx=b.ry=b.rz=0;b.vx=b.vz=0;b.wx=b.wy=b.wz=0;heights.set(b.ix+','+b.iz,top+1);}}}
  }
  if(moved)wakeAbove();
}
function shatter(b){b.st=4;emit(b.x,b.y,b.z,14,{sp:6,col:[.7,.9,1],s:.45,life:1,grav:1});tone(2000+Math.random()*900,.06,'triangle',.03);wakeAbove();}

// ---------- particles (one draw call) ----------
const MAXP=3200,pPos=new Float32Array(MAXP*3),pCol=new Float32Array(MAXP*4),pSz=new Float32Array(MAXP),P=[];
const pGeo=new THREE.BufferGeometry();pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3).setUsage(THREE.DynamicDrawUsage));pGeo.setAttribute('aColor',new THREE.BufferAttribute(pCol,4).setUsage(THREE.DynamicDrawUsage));pGeo.setAttribute('aSize',new THREE.BufferAttribute(pSz,1).setUsage(THREE.DynamicDrawUsage));
const pMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uScale:{value:700}},
  vertexShader:'attribute vec4 aColor;attribute float aSize;varying vec4 vC;uniform float uScale;void main(){vC=aColor;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aSize*uScale/-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying vec4 vC;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;float a=smoothstep(.5,0.,r);gl_FragColor=vec4(vC.rgb*a*vC.a,1.);}'});
const pts=new THREE.Points(pGeo,pMat);pts.frustumCulled=false;scene.add(pts);
function emit(x,y,z,n,o){for(let i=0;i<n;i++){if(P.length>=MAXP)P.shift();const a=rnd(0,6.283),e=rnd(-1,1),r=Math.sqrt(1-e*e),sp=(o.sp||3)*rnd(.3,1),up=o.up||0;
  const c=o.col;P.push({x,y,z,vx:Math.cos(a)*r*sp+(o.dx||0),vy:e*sp+up+(o.dy||0),vz:Math.sin(a)*r*sp+(o.dz||0),l:o.life*rnd(.6,1),ml:o.life,r:c[0]*rnd(.8,1.1),g:c[1]*rnd(.8,1.1),b:c[2]*rnd(.8,1.1),s:o.s*rnd(.6,1.2),grav:o.grav||0,drag:o.drag===undefined?1.2:o.drag,fade:o.fade||0});}}
function updateParticles(dt){
  let n=0;for(let i=P.length-1;i>=0;i--){const p=P[i];p.l-=dt;if(p.l<=0){P[i]=P[P.length-1];P.pop();}}
  for(const p of P){p.vy-=p.grav*9*dt;const d=1-p.drag*dt;p.vx*=d;p.vy*=d;p.vz*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const k=p.l/p.ml;
    pPos[n*3]=p.x;pPos[n*3+1]=p.y;pPos[n*3+2]=p.z;pCol[n*4]=p.r;pCol[n*4+1]=p.g;pCol[n*4+2]=p.b;pCol[n*4+3]=k;pSz[n]=p.s*(.4+k*.6);n++;}
  for(let i=n;i<Math.min(MAXP,n+40);i++)pSz[i]=0;
  pGeo.attributes.position.needsUpdate=pGeo.attributes.aColor.needsUpdate=pGeo.attributes.aSize.needsUpdate=true;pGeo.setDrawRange(0,Math.min(MAXP,n+40));
}

// ---------- sound, all made in code ----------
let AC=null,master=null,muted=false;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.8;const c=AC.createDynamicsCompressor();master.connect(c);c.connect(AC.destination);}catch(e){return null;}}if(AC.state==='suspended')AC.resume();return AC;}
function tone(f,d,type='sine',v=.1,delay=0,f2){if(muted||!ac())return;const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.05);}
function noise(d,f1,f2,v,type='lowpass',delay=0){if(muted||!ac())return;const t=AC.currentTime+delay,n=AC.sampleRate*d,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;
  const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+d);const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(master);s.start(t);}
const SFX={boom:()=>{noise(1.5,1200,50,.8);tone(110,.9,'sine',.5,0,30);},zap:()=>{tone(2400,.25,'sawtooth',.12,0,160);noise(.3,6000,800,.35,'highpass');noise(1.6,500,40,.6,'lowpass',.18);},whoosh:()=>noise(1.2,300,2800,.5,'bandpass'),
  crystal:()=>{[1760,2349,2960].forEach((f,i)=>tone(f,.9,'sine',.1,i*.05));noise(.4,5000,9000,.12,'highpass');},rumble:()=>{noise(2.2,160,40,.9);tone(48,2,'sine',.4,0,28);},
  chime:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,1.1,'sine',.1,i*.09));},charge:()=>tone(110,1.1,'sawtooth',.08,0,1100),nova:()=>{noise(2,1500,40,1,'lowpass');tone(80,1.4,'sine',.6,0,25);[523,784,1047,1568].forEach((f,i)=>tone(f,1.8,'sine',.1,i*.06));},
  lift:()=>{tone(300,.8,'triangle',.1,0,900);tone(450,.8,'sine',.06,.1,1350);},cast:()=>tone(660,.18,'triangle',.06,0,990)};

// ---------- wizard ----------
const wiz=new THREE.Group();wiz.position.set(0,0,5);scene.add(wiz);
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,...o});
// hero character: robe with folds, shoulders and arms, face, long beard, bent hat; every moving part is its own joint
const ROBE=0x3c2a9a,ROBE2=0x5a43d6,GOLD=0xffd36b,SKIN=0xf0c9a4,WHITE=0xeeeaf8;
const robeG=(()=>{const pr=[[.8,0],[.7,.35],[.5,.75],[.36,1.05],[.4,1.3],[.36,1.52],[.2,1.66]],pts=pr.map(p=>new THREE.Vector2(p[0],p[1])),g=new THREE.LatheGeometry(pts,28,0,Math.PI*2),p=g.attributes.position,col=new Float32Array(p.count*3),a=new THREE.Color(ROBE),b=new THREE.Color(ROBE2);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),an=Math.atan2(z,x),f=1+Math.sin(an*9+y*1.5)*.05*(1-y/1.7)+Math.sin(an*5)*.02;p.setX(i,x*f);p.setZ(i,z*f);const t=Math.min(1,Math.max(0,y/1.7))*.55+Math.max(0,Math.sin(an*9+y*1.5))*.12;col[i*3]=a.r+(b.r-a.r)*t;col[i*3+1]=a.g+(b.g-a.g)*t;col[i*3+2]=a.b+(b.b-a.b)*t;}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();return g;})();
const robe=new THREE.Mesh(robeG,M(0xffffff,{vertexColors:true,side:THREE.DoubleSide}));robe.castShadow=true;wiz.add(robe);
const trim=new THREE.Mesh(new THREE.TorusGeometry(.78,.045,6,36),M(GOLD,{metalness:.5,roughness:.4}));trim.rotation.x=Math.PI/2;trim.position.y=.05;wiz.add(trim);
const belt=new THREE.Mesh(new THREE.TorusGeometry(.4,.05,6,24),M(0x7a4a22));belt.rotation.x=Math.PI/2;belt.position.y=1.08;wiz.add(belt);
const buckle=new THREE.Mesh(new THREE.BoxGeometry(.13,.13,.04),M(GOLD,{metalness:.6,roughness:.3}));buckle.position.set(0,1.08,-.41);wiz.add(buckle);
const sash=new THREE.Mesh(new THREE.BoxGeometry(.1,.5,.025),M(0xd94a6a));sash.geometry.translate(0,-.25,0);sash.position.set(.12,1.06,-.42);wiz.add(sash);
for(let i=0;i<5;i++){const st=new THREE.Mesh(new THREE.OctahedronGeometry(.055),new THREE.MeshBasicMaterial({color:GOLD}));const a=-1.0+i*.5;st.position.set(Math.sin(a)*(.6-.05*i%2),.36+(i%2)*.22,-Math.cos(a)*(.6-.05*i%2));st.scale.z=.4;st.lookAt(st.position.x*3,st.position.y,st.position.z*3);wiz.add(st);}
const capeTex=(()=>{const W=256,H=512,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c;},c1=mk(),c2=mk(),x=c1.getContext('2d'),e=c2.getContext('2d');
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#3b2bb0');g.addColorStop(.6,'#2a1d86');g.addColorStop(1,'#170f55');x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let k=0;k<26;k++){x.strokeStyle='rgba(120,100,255,'+rnd(.05,.12)+')';x.lineWidth=rnd(6,16);x.beginPath();x.moveTo(rnd(0,W),0);x.lineTo(rnd(0,W),H);x.stroke();}
  e.fillStyle='#000';e.fillRect(0,0,W,H);
  const star=(cx,cy,r,ctx,col)=>{ctx.fillStyle=col;ctx.beginPath();for(let i=0;i<10;i++){const a=i/10*6.283-1.57,rr=i%2?r*.42:r;ctx.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}ctx.closePath();ctx.fill();};
  const pts=[[128,130,22],[70,200,11],[190,190,13],[100,290,9],[160,320,15],[128,230,9],[60,360,8],[196,370,10]];
  e.strokeStyle='#ffe9a0';e.lineWidth=3;e.beginPath();[[70,200],[128,130],[190,190],[160,320],[100,290],[70,200]].forEach(([a,b],k)=>k?e.lineTo(a,b):e.moveTo(a,b));e.stroke();
  pts.forEach(([a,b,r])=>{star(a,b,r,e,'#ffe9a0');star(a,b,r,x,'#ffd36b');});
  for(let k=0;k<50;k++){const a=rnd(10,W-10),b=rnd(20,H-40);star(a,b,rnd(1.5,3.5),e,'#bfd0ff');x.fillStyle='rgba(200,215,255,.7)';x.fillRect(a,b,2,2);}
  x.strokeStyle='#ffd36b';x.lineWidth=10;x.strokeRect(5,0,W-10,H-5);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;x.strokeRect(14,0,W-28,H-14);
  e.strokeStyle='#ffd36b';e.lineWidth=10;e.strokeRect(5,0,W-10,H-5);
  const t=new THREE.CanvasTexture(c1);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const t2=new THREE.CanvasTexture(c2);t2.colorSpace=THREE.SRGBColorSpace;return [t,t2];})();
const CU=11,CV=16,capeG=new THREE.PlaneGeometry(1,1,CU,CV),capeBase=[];
const cape=new THREE.Mesh(capeG,new THREE.MeshStandardMaterial({map:capeTex[0],emissiveMap:capeTex[1],emissive:0xffffff,emissiveIntensity:.9,roughness:.75,side:THREE.DoubleSide}));cape.castShadow=true;wiz.add(cape);
const WZC={lag:0,lagV:0};
function capeShape(t,mv,lag){const p=capeG.attributes.position;for(let j=0;j<=CV;j++)for(let i=0;i<=CU;i++){const u=i/CU-.5,v=j/CV,k=j*(CU+1)+i,th=u*2.3,r=.42+.46*Math.pow(v,1.35),w=Math.sin(t*2.3+v*4+u*3)*.035*v+Math.sin(t*5.1+v*7+u*5)*mv*.045*v,fold=Math.sin(u*14)*.035*v;
  p.setXYZ(k,Math.sin(th)*(r+w+fold),1.62-1.52*v+Math.sin(t*1.7+u*2)*.01*v,Math.cos(th)*(r+w+fold)+(lag*v*v)*1.1+mv*.22*v*v);}
  p.needsUpdate=true;capeG.computeVertexNormals();}
capeShape(0,0,0);
const headG=new THREE.Group();headG.position.y=1.84;headG.scale.setScalar(1.35);wiz.add(headG);
const head=new THREE.Mesh(new THREE.SphereGeometry(.26,18,14),M(SKIN,{roughness:.6}));head.castShadow=true;headG.add(head);
const nose=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),M(0xe8b392));nose.scale.set(1,1.1,1.5);nose.position.set(0,-.02,-.27);headG.add(nose);
const cheek=[-1,1].map(sd=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),new THREE.MeshBasicMaterial({color:0xe0807a,transparent:true,opacity:.45}));m.scale.set(1.3,.7,.4);m.position.set(sd*.15,-.03,-.215);headG.add(m);return m;});
const mouth=new THREE.Mesh(new THREE.TorusGeometry(.05,.012,6,14,Math.PI),new THREE.MeshBasicMaterial({color:0x5a2a2a}));mouth.rotation.z=Math.PI;mouth.position.set(0,-.115,-.255);headG.add(mouth);
const eyes=new THREE.Group();headG.add(eyes);[-1,1].forEach(sd=>{const w=new THREE.Mesh(new THREE.SphereGeometry(.052,10,8),new THREE.MeshBasicMaterial({color:0xffffff}));w.position.set(sd*.1,.05,-.22);w.scale.z=.6;const pu=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),new THREE.MeshBasicMaterial({color:0x2a1a50}));pu.position.set(sd*.1,.05,-.255);const sp=new THREE.Mesh(new THREE.SphereGeometry(.01,6,4),new THREE.MeshBasicMaterial({color:0xffffff}));sp.position.set(sd*.1+.012,.065,-.275);eyes.add(w,pu,sp);
  const br=new THREE.Mesh(new THREE.BoxGeometry(.13,.035,.05),M(WHITE));br.position.set(sd*.1,.13,-.225);br.rotation.z=-sd*.28;headG.add(br);});
const must=new THREE.Group();headG.add(must);[-1,1].forEach(sd=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),M(WHITE));m.scale.set(1.5,.55,.8);m.position.set(sd*.07,-.1,-.26);m.rotation.z=sd*.35;must.add(m);});
const beard=new THREE.Group();beard.position.set(0,-.12,-.12);headG.add(beard);
{const g=new THREE.LatheGeometry([[.0,0],[.2,-.05],[.22,-.25],[.16,-.55],[.08,-.85],[.0,-1.05]].map(p=>new THREE.Vector2(p[0],p[1])),16),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),an=Math.atan2(p.getZ(i),p.getX(i));p.setX(i,p.getX(i)*(1+Math.sin(an*5+y*7)*.12));p.setZ(i,p.getZ(i)*.7);}g.computeVertexNormals();const bm=new THREE.Mesh(g,M(WHITE,{roughness:.9}));bm.scale.set(1,.7,1);beard.add(bm);}
const hat=new THREE.Group();hat.position.set(0,.2,0);headG.add(hat);
const brimG=new THREE.CylinderGeometry(.62,.62,.05,40);{const p=brimG.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(Math.hypot(x,z)>.3){const an=Math.atan2(z,x);p.setY(i,p.getY(i)+Math.sin(an*2+.6)*.1+.07);}}brimG.computeVertexNormals();}
const hatTex=(()=>{const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#4a38c8');g.addColorStop(1,'#241880');x.fillStyle=g;x.fillRect(0,0,256,256);for(let k=0;k<14;k++){const a=rnd(10,246),b=rnd(10,246),r=rnd(5,10);x.fillStyle='#ffd36b';x.beginPath();for(let i=0;i<10;i++){const an=i/10*6.283-1.57,rr=i%2?r*.42:r;x.lineTo(a+Math.cos(an)*rr,b+Math.sin(an)*rr);}x.closePath();x.fill();}x.fillStyle='#ffe9a0';x.beginPath();x.arc(128,150,26,0,7);x.fill();x.fillStyle='#3a2aa8';x.beginPath();x.arc(140,144,24,0,7);x.fill();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;return t;})();
const brim=new THREE.Mesh(brimG,M(0x2a1d7a));brim.position.y=.02;brim.geometry.translate(0,0,0);hat.add(brim);
{const g=new THREE.CylinderGeometry(.03,.35,1.15,16,10,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)+.575,k=y/1.15;p.setZ(i,p.getZ(i)+k*k*.55);p.setY(i,p.getY(i)-k*k*.15);p.setX(i,p.getX(i)+Math.sin(k*3)*.04);}g.computeVertexNormals();const c=new THREE.Mesh(g,M(0xffffff,{map:hatTex,side:THREE.DoubleSide}));c.position.y=.6;c.castShadow=true;hat.add(c);}
const band=new THREE.Mesh(new THREE.TorusGeometry(.35,.04,6,24),M(GOLD,{metalness:.5,roughness:.4}));band.rotation.x=Math.PI/2;band.position.y=.1;hat.add(band);
const star=new THREE.Mesh(new THREE.OctahedronGeometry(.085),new THREE.MeshBasicMaterial({color:GOLD}));star.position.set(0,.1,-.37);star.scale.z=.4;hat.add(star);
// arms: a sleeve from shoulder to hand, hand on the staff; the other arm swings and rises when casting
const sleeveMat=M(ROBE2),handMat=M(SKIN),SH_R=new THREE.Vector3(.42,1.5,-.02);
const armR=new THREE.Mesh(new THREE.CylinderGeometry(.15,.085,1,14),sleeveMat);armR.geometry.translate(0,.5,0);armR.castShadow=true;wiz.add(armR);
const handR=new THREE.Mesh(new THREE.SphereGeometry(.085,12,10),handMat);wiz.add(handR);
const cuffMat=M(GOLD,{metalness:.5,roughness:.35}),cuffR=new THREE.Mesh(new THREE.TorusGeometry(.15,.025,6,18),cuffMat);cuffR.geometry.rotateX(Math.PI/2);wiz.add(cuffR);
const armLg=new THREE.Group();armLg.position.set(-.42,1.5,-.02);wiz.add(armLg);
const armL=new THREE.Mesh(new THREE.CylinderGeometry(.085,.15,.62,14),sleeveMat);armL.position.y=-.31;armL.castShadow=true;armLg.add(armL);
const handL=new THREE.Mesh(new THREE.SphereGeometry(.085,12,10),handMat);handL.position.y=-.68;armLg.add(handL);
const cuffL=new THREE.Mesh(new THREE.TorusGeometry(.15,.025,6,18),cuffMat);cuffL.geometry.rotateX(Math.PI/2);cuffL.position.y=-.62;armLg.add(cuffL);
const staff=new THREE.Group();staff.position.set(.58,.15,-.3);wiz.add(staff);
const rod=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,2.5,6),M(0x5a3a1e));rod.position.y=1.1;staff.add(rod);
for(let k=0;k<4;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(.058,.017,6,12),M(GOLD,{metalness:.5,roughness:.35}));r.rotation.x=Math.PI/2;r.position.y=.5+k*.5;staff.add(r);}
for(let k=0;k<4;k++){const a=k*1.5708,pr=new THREE.Mesh(new THREE.ConeGeometry(.03,.4,5),M(GOLD,{metalness:.6,roughness:.3}));pr.position.set(Math.cos(a)*.14,2.3,Math.sin(a)*.14);pr.rotation.set(Math.sin(a)*.4,0,-Math.cos(a)*.4);staff.add(pr);}
const orbMat=new THREE.MeshBasicMaterial({color:0xb79bff}),orb=new THREE.Mesh(new THREE.SphereGeometry(.14,14,10),orbMat);orb.position.y=2.4;staff.add(orb);
const orbGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex('rgba(190,160,255,1)','rgba(130,90,255,.4)'),depthWrite:false,blending:THREE.AdditiveBlending}));orbGlow.scale.set(1.3,1.3,1);orbGlow.position.y=2.4;staff.add(orbGlow);
const orbLight=new THREE.PointLight(0x9a7bff,2.5,12,2);orbLight.position.y=2.4;staff.add(orbLight);
const rimL=new THREE.PointLight(0x9fc0ff,9,7,1.6);rimL.position.set(.5,2.4,-2.2);wiz.add(rimL);
// hero model: an AI-made wizard (Qwen-Image picture, TRELLIS.2 model) fitted to the KayKit Mage's skeleton (CC0, Kay Lousberg), with its real idle, walk, run and spell moves.
// The code-built wizard shows until the file loads, and stays as the fallback if it can't load.
const MS=1.2,A={},LOW={},UP=/spine|chest|arm|wrist|hand|head/,grip=new THREE.Group(),TILT=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.1,0,-.12)),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion();
let mage=null,mixer=null,castA=null,castW=0;
new GLTFLoader().load('models/wizard-ai.glb',g=>{
  mage=g.scene;mage.scale.setScalar(MS);mage.rotation.y=Math.PI;mage.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;}});
  wiz.children.forEach(o=>{if(o!==staff&&o!==rimL)o.visible=false;});wiz.add(mage);mage.updateMatrixWorld(true);
  const off=new THREE.Group();off.position.set(-.58/MS,-1.1/MS,.3/MS);off.scale.setScalar(1/MS);off.add(staff);grip.add(off);mage.getObjectByName('2H_Staff').add(grip); // staff grip in his right hand
  if(!mage.getObjectByName('Wizard_AI')){ // the KayKit Mage wears the code beard and constellation cape; the AI wizard brings his own
  const head=mage.getObjectByName('head'),chin=new THREE.Group(),inv=head.matrixWorld.clone().invert().multiply(mage.matrixWorld);
  chin.applyMatrix4(inv.multiply(new THREE.Matrix4().compose(new THREE.Vector3(0,1.58,0),new THREE.Quaternion(0,1,0,0),new THREE.Vector3(1.73,1.73,1.73))));
  beard.scale.y=.5;beard.position.z=-.25;chin.add(beard,must);head.add(chin);mage.getObjectByName('Mage_Hat').scale.setScalar(.9);
  {const kc=mage.getObjectByName('Mage_Cape'),p=kc.geometry.attributes.position,uv=new Float32Array(p.count*2); // the glowing constellation cape, mapped onto his cape
    for(let i=0;i<p.count;i++){uv[i*2]=(p.getX(i)+.49)/.98;uv[i*2+1]=(p.getY(i)+1.16)/1.18;}kc.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));kc.material=cape.material;}}
  mixer=new THREE.AnimationMixer(mage);
  g.animations.forEach(c=>{const part=up=>new THREE.AnimationClip(c.name+(up?'':'_low'),c.duration,c.tracks.filter(t=>UP.test(t.name)===up));
    if(/^(Idle|Walking_A|Running_A)$/.test(c.name)){A[c.name]=mixer.clipAction(c).play();LOW[c.name]=mixer.clipAction(part(false)).play();}
    else A[c.name]=mixer.clipAction(part(true)); // spells move only the upper body, so the legs keep walking
  });
});
const flashL=new THREE.PointLight(0xffffff,0,70,1.6);scene.add(flashL);
let flashI=0;
function flashAt(x,y,z,col,i){flashL.position.set(x,y,z);flashL.color.set(col);flashI=i;}
// rune circle under the wizard
function runeTex(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.translate(256,256);x.strokeStyle='#ffd36b';x.fillStyle='#ffd36b';x.lineWidth=5;x.shadowColor='#ffb347';x.shadowBlur=14;
  [240,214,150].forEach((r,i)=>{x.beginPath();x.arc(0,0,r,0,7);x.lineWidth=i===1?2.5:5;x.stroke();});
  for(let i=0;i<24;i++){x.save();x.rotate(i/24*6.283);x.translate(0,-227);x.lineWidth=4;x.beginPath();const k=i%4;if(k===0){x.moveTo(-8,8);x.lineTo(0,-8);x.lineTo(8,8);}else if(k===1){x.moveTo(-7,-8);x.lineTo(-7,8);x.moveTo(-7,0);x.lineTo(7,0);x.moveTo(7,-8);x.lineTo(7,8);}else if(k===2){x.arc(0,0,7,0,7);x.moveTo(0,-12);x.lineTo(0,12);}else{x.moveTo(-8,-8);x.lineTo(8,8);x.moveTo(8,-8);x.lineTo(-8,8);}x.stroke();x.restore();}
  x.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*4*Math.PI/5;i?x.lineTo(Math.cos(a)*150,Math.sin(a)*150):x.moveTo(Math.cos(a)*150,Math.sin(a)*150);}x.closePath();x.lineWidth=4;x.stroke();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
const rune=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:runeTex(),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));rune.rotation.x=-Math.PI/2;rune.position.set(0,.05,5);scene.add(rune);
const rings=[];function ring(x,z,col,speed,max,w=1.2){const m=new THREE.Mesh(new THREE.RingGeometry(.9,1,48),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.12,z);m.scale.setScalar(.5);scene.add(m);rings.push({m,r:.5,speed,max,w});}
const bolts=[];function bolt(from,to){const pts=[from.clone()];const n=16;for(let i=1;i<n;i++){const t=i/n,p=from.clone().lerp(to,t);const j=(1-t)*1.6+.15;p.x+=rnd(-j,j);p.z+=rnd(-j,j);pts.push(p);}pts.push(to.clone());
  const cur=new THREE.CatmullRomCurve3(pts),g1=new THREE.Mesh(new THREE.TubeGeometry(cur,48,.08,5),new THREE.MeshBasicMaterial({color:0xffffff,fog:false})),g2=new THREE.Mesh(new THREE.TubeGeometry(cur,48,.3,6),new THREE.MeshBasicMaterial({color:0x7fb2ff,transparent:true,opacity:.4,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
  scene.add(g1,g2);bolts.push({a:g1,b:g2,l:.32});}

// ---------- spells ----------
const SP=[
 {n:'Fireball',c:'#ff7a2a',cd:.5,svg:'<path d="M12 2c1 4.5 6 6 6 11a6 6 0 0 1-12 0c0-2.4 1.2-3.8 2.6-5 .2 2 1.2 3 2.2 3-.2-3.4-1.2-6 1.2-9z"/>'},
 {n:'Frost',c:'#7fdcff',cd:.5,svg:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5"/>'},
 {n:'Lightning',c:'#c9d8ff',cd:.6,svg:'<path d="M13.5 2 5 13.5h6L9.5 22 19 9.5h-6.5z"/>'},
 {n:'Gale',c:'#a8ffd8',cd:.7,svg:'<path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7"/>'},
 {n:'Quake',c:'#d9a066',cd:1.2,svg:'<path d="M2 18h20M3 12l4-2 3 4 3-6 3 4 5-3"/>'},
 {n:'Levitate',c:'#d19bff',cd:.8,svg:'<path d="M12 21V6M6.5 11.5 12 6l5.5 5.5M7 21h10"/>'},
 {n:'Arcane Nova',c:'#ffd36b',cd:2.4,svg:'<path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z"/>'}];
let cur=0,cool=0,coolMax=1,casting=null,shake=0,shakeT=0;
const bar=$('#bar');SP.forEach((s,i)=>{const b=document.createElement('button');b.className='sp'+(i===0?' on':'');b.style.setProperty('--c',s.c);b.setAttribute('aria-label',s.n);b.innerHTML='<i>'+(i+1)+'</i><svg viewBox="0 0 24 24" fill="none" stroke="'+s.c+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+s.svg+'</svg><u></u>';
  b.onclick=e=>{e.stopPropagation();pick(i);};bar.appendChild(b);});
function pick(i){cur=i;[...bar.children].forEach((b,k)=>b.classList.toggle('on',k===i));tip(SP[i].n);}
let tipT=0;function tip(t){const e=$('#tip');e.textContent=t;e.classList.remove('hide');e.style.opacity=1;clearTimeout(tipT);tipT=setTimeout(()=>e.style.opacity=0,1700);}
addEventListener('keydown',e=>{if(e.key>='1'&&e.key<='7')pick(+e.key-1);});

const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(0,.1),target=new THREE.Vector3(0,1,-12),projs=[];
const reticle=new THREE.Mesh(new THREE.RingGeometry(.55,.7,32),new THREE.MeshBasicMaterial({color:0xffd36b,transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));scene.add(reticle);
function aim(){
  ray.setFromCamera(ndc,camera);let best=null;
  const hits=ray.intersectObjects([mesh,ground],false);if(hits.length)best=hits[0];
  if(best){target.copy(best.point);const n=best.face?best.face.normal.clone():new THREE.Vector3(0,1,0);if(best.object===mesh)n.transformDirection(mesh.matrixWorld);reticle.position.copy(best.point).addScaledVector(n,.05);reticle.lookAt(reticle.position.clone().add(n));}
  else{ray.ray.at(40,target);reticle.position.copy(target);reticle.lookAt(camera.position);}
}
function nearBlocks(c,r,f){const r2=r*r;for(const b of blocks){if(b.st===4)continue;const dx=b.x-c.x,dy=b.y-c.y,dz=b.z-c.z,d2=dx*dx+dy*dy+dz*dz;if(d2<r2)f(b,Math.sqrt(d2),dx,dy,dz);}}
const staffTip=()=>{const v=new THREE.Vector3(0,2.4,0);staff.localToWorld(v);return v;};
function cast(){
  if(cool>0||casting)return;const s=SP[cur];cool=coolMax=s.cd;staff.userData.kick=1;mageCast(cur);
  const dir=target.clone().sub(wiz.position);wiz.userData.yaw=Math.atan2(dir.x,dir.z)+Math.PI;
  ac();SFX.cast();
  if(cur===0||cur===1)projs.push({k:cur,p:staffTip(),to:target.clone(),v:cur===0?46:54});
  else if(cur===2)lightning(target.clone());
  else if(cur===3)gale(target.clone());
  else if(cur===4)quake();
  else if(cur===5)levitate(target.clone());
  else nova();
}
function updateProj(dt){
  for(let i=projs.length-1;i>=0;i--){const p=projs[i],d=p.to.clone().sub(p.p),L=d.length(),step=p.v*dt;
    const col=p.k===0?[1,.55,.15]:[.5,.85,1];emit(p.p.x,p.p.y,p.p.z,4,{sp:1.2,col,s:.9,life:.45,grav:p.k===0?-.4:.2});
    if(L<=step+.3){hit(p);projs.splice(i,1);}else p.p.addScaledVector(d.normalize(),step);}
}
function hit(p){
  const t=p.to;
  if(p.k===0){ // fireball
    emit(t.x,t.y,t.z,260,{sp:13,col:[1,.5,.12],s:1.5,life:1.1,grav:-.5,drag:1.6});emit(t.x,t.y,t.z,120,{sp:7,col:[.5,.35,.2],s:2.1,life:1.8,grav:-.8,drag:.9});emit(t.x,t.y,t.z,50,{sp:20,col:[1,.9,.5],s:.5,life:.8,grav:1.2});
    flashAt(t.x,t.y+1,t.z,0xff8a30,40);shake=Math.max(shake,1.2);SFX.boom();ring(t.x,t.z,0xff8a30,16,6);ring(t.x,t.z,0xffd36b,26,10,.6);
    emit(t.x,t.y+.4,t.z,160,{sp:4,up:16,col:[1,.6,.18],s:1.4,life:1.5,grav:-.8,drag:1});emit(t.x,t.y+.2,t.z,90,{sp:10,col:[1,.85,.4],s:.45,life:2,grav:1.6,drag:.4});
    nearBlocks(t,4.8,(b,d,dx,dy,dz)=>{const f=(1-d/4.8),m=Math.hypot(dx,dy,dz)||1;wake(b,dx/m*18*f+rnd(-1,1),dy/m*12*f+6*f+rnd(0,2),dz/m*18*f+rnd(-1,1));b.base.multiplyScalar(.6);b.dirty=true;});
    wakeAbove();
  }else{ // frost
    emit(t.x,t.y,t.z,200,{sp:9,col:[.6,.9,1],s:1,life:1.2,grav:.4});emit(t.x,t.y+.5,t.z,60,{sp:3,col:[1,1,1],s:.6,life:2,grav:.2,drag:.5});flashAt(t.x,t.y+1,t.z,0x8fdcff,26);shake=Math.max(shake,.5);SFX.crystal();ring(t.x,t.z,0x9fe4ff,12,5);ring(t.x,t.z,0xffffff,22,9,.5);emit(t.x,t.y+.3,t.z,140,{sp:3,up:12,col:[.75,.95,1],s:.8,life:1.6,grav:1,drag:.8});
    nearBlocks(t,4.2,(b,d)=>{if(b.st===0||b.st===1){const was=b.st;b.st=2;b.t=0;b.shatter=.9+d*.18+rnd(0,.5);b.vx=b.vy=b.vz=0;b.dirty=true;}});
  }
}
function lightning(t){
  const top=t.clone();top.y=48;bolt(top,t);flashAt(t.x,t.y+3,t.z,0xcfe0ff,30);$('#flash').style.opacity=.55;shake=Math.max(shake,.6);SFX.zap();
  emit(t.x,t.y,t.z,150,{sp:12,col:[.75,.85,1],s:.7,life:.8,grav:.6});
  const c=[];nearBlocks(t,2.8,(b,d,dx,dy,dz)=>{const m=Math.hypot(dx,dz)||1;wake(b,dx/m*9+rnd(-2,2),10+rnd(0,5),dz/m*9+rnd(-2,2));});
  const arcs=[];nearBlocks(t,8,(b,d)=>{if(b.st===0&&d>2.8)arcs.push([d,b]);});arcs.sort((a,b)=>a[0]-b[0]);
  [0,Math.floor(arcs.length/3),Math.floor(arcs.length*.7)].forEach((k,i)=>{const a=arcs[k];if(!a)return;const p=new THREE.Vector3(a[1].x,a[1].y,a[1].z);setTimeout(()=>{bolt(t.clone().add(new THREE.Vector3(0,1,0)),p);emit(p.x,p.y,p.z,40,{sp:8,col:[.75,.85,1],s:.6,life:.6});nearBlocks(p,1.8,(b,d,dx,dy,dz)=>wake(b,dx*3,8,dz*3));wakeAbove();SFX.zap();},110*(i+1));});
  wakeAbove();
}
function gale(t){
  const o=wiz.position.clone();o.y=1.5;const dir=t.clone().sub(o);dir.y=0;dir.normalize();SFX.whoosh();shake=Math.max(shake,.25);
  for(let i=0;i<7;i++)setTimeout(()=>{for(let k=0;k<60;k++){const s=rnd(-.5,.5),p=o.clone().addScaledVector(dir,2).add(new THREE.Vector3(-dir.z*s*7,rnd(0,5),dir.x*s*7));emit(p.x,p.y,p.z,1,{sp:1,dx:dir.x*34,dz:dir.z*34,dy:rnd(-1,1),col:[.6,1,.85],s:.7,life:.9,drag:.3});}},i*70);
  setTimeout(()=>{blocks.forEach(b=>{if(b.st===4)return;const dx=b.x-o.x,dz=b.z-o.z,d=Math.hypot(dx,dz),dot=(dx*dir.x+dz*dir.z)/(d||1);if(dot>.86&&d<34){const f=Math.max(.25,1-d/34);wake(b,dir.x*16*f,2+rnd(0,3)*f,dir.z*16*f);}});wakeAbove();},330);
}
function quake(){
  SFX.rumble();shake=Math.max(shake,1);shakeT=1.8;const o=wiz.position;ring(o.x,o.z,0xd9a066,22,44);casting={t:0,fn:(dt,s)=>{const R=s.t*22;
    blocks.forEach(b=>{if(b.st!==0||b.q)return;const d=Math.hypot(b.x-o.x,b.z-o.z);if(Math.abs(d-R)<1.4&&b.y<4.5){b.q=1;wake(b,rnd(-1,1),rnd(5,9),rnd(-1,1));emit(b.x,0,b.z,5,{sp:3,col:[.55,.45,.3],s:.8,life:1.1,grav:-.4});}});
    for(let k=0;k<14;k++){const a=rnd(0,6.283);emit(o.x+Math.cos(a)*R,.2,o.z+Math.sin(a)*R,1,{sp:2,up:2,col:[.45,.38,.28],s:.7,life:.9,grav:.3});}
    if(s.t>1.9){blocks.forEach(b=>b.q=0);wakeAbove();return true;}wakeAbove();}};
}
function levitate(t){
  SFX.lift();let any=0;nearBlocks(t,5,(b,d)=>{if(b.st===4)return;b.st=3;b.lift=0;b.hold=2.1+rnd(0,.8);b.lt=b.y+rnd(2.5,5.5)*(1-d/6);b.wx=rnd(-1,1);b.wy=rnd(-1,1);b.wz=rnd(-1,1);any++;});
  emit(t.x,t.y,t.z,120,{sp:5,up:3,col:[.8,.6,1],s:.8,life:1.5,grav:-.5});flashAt(t.x,t.y+2,t.z,0xb98cff,8);ring(t.x,t.z,0xc7a0ff,9,5);wakeAbove();
}
function nova(){
  casting={t:0,fired:false,fn:(dt,s)=>{const k=Math.min(1,s.t/1.1);
    rune.material.opacity=Math.min(1,s.t*2.4);rune.scale.setScalar(5+k*7);rune.rotation.z+=dt*2;orbGlow.scale.setScalar(1.3+k*3);orbLight.intensity=2.5+k*10;
    emit(wiz.position.x+rnd(-3,3)*k,.2,wiz.position.z+rnd(-3,3)*k,4,{sp:.5,up:4+k*5,col:[1,.82,.4],s:.7,life:1.2,drag:.4});
    if(s.t<.05)SFX.charge();
    if(s.t>=1.1&&!s.fired){s.fired=true;blast();}
    if(s.t>1.9){rune.material.opacity=0;orbLight.intensity=2.5;orbGlow.scale.setScalar(1.3);return true;}
    if(s.fired)rune.material.opacity=Math.max(0,1-(s.t-1.1)*1.4);}};
}
function blast(){
  const o=wiz.position;SFX.nova();shake=Math.max(shake,1.5);shakeT=1;$('#flash').style.opacity=.7;flashAt(o.x,3,o.z,0xffe7a0,40);
  ring(o.x,o.z,0xffd36b,34,56,2);setTimeout(()=>ring(o.x,o.z,0xb18cff,26,48,1.6),140);
  emit(o.x,1.5,o.z,500,{sp:26,col:[1,.85,.4],s:1.3,life:1.8,grav:.3,drag:1.2});emit(o.x,1.5,o.z,300,{sp:16,col:[.65,.45,1],s:1.6,life:2.2,grav:-.2,drag:.8});
  blocks.forEach(b=>{if(b.st===4)return;const dx=b.x-o.x,dz=b.z-o.z,d=Math.hypot(dx,dz);if(d<46){const f=1-d/60,m=d||1;wake(b,dx/m*24*f+rnd(-2,2),9*f+rnd(0,5),dz/m*24*f+rnd(-2,2));}});wakeAbove();
}
let cdAnim=0;
// ---------- walking: stick or W A S D / arrows ----------
const MV={x:0,z:0,jx:0,jz:0,keys:{},vx:0,vz:0,step:0,dust:0};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if('wasd'.includes(k)&&k.length===1||k.startsWith('arrow'))MV.keys[k]=1;});
addEventListener('keyup',e=>{delete MV.keys[e.key.toLowerCase()];});
{const joy=$('#joy'),knob=joy.querySelector('i');let id=null;
  const set=e=>{const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/(r.width/2),dz=(e.clientY-cy)/(r.height/2);const l=Math.hypot(dx,dz);if(l>1){dx/=l;dz/=l;}
    MV.jx=Math.abs(dx)<.12?0:dx;MV.jz=Math.abs(dz)<.12?0:dz;knob.style.transform='translate('+dx*34+'px,'+dz*34+'px)';};
  joy.addEventListener('pointerdown',e=>{id=e.pointerId;joy.setPointerCapture(id);set(e);e.stopPropagation();});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===id)set(e);});
  const end=e=>{if(e.pointerId!==id)return;id=null;MV.jx=MV.jz=0;knob.style.transform='';};
  joy.addEventListener('pointerup',end);joy.addEventListener('pointercancel',end);}
function walk(dt){
  const K=MV.keys;let ix=MV.jx+((K.d||K.arrowright)?1:0)-((K.a||K.arrowleft)?1:0),iz=MV.jz+((K.s||K.arrowdown)?1:0)-((K.w||K.arrowup)?1:0);
  const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l;}
  const sp=7.5;MV.vx=lerp(MV.vx,ix*sp,clamp(dt*9,0,1));MV.vz=lerp(MV.vz,iz*sp,clamp(dt*9,0,1));
  wiz.position.x=clamp(wiz.position.x+MV.vx*dt,-34,34);wiz.position.z=clamp(wiz.position.z+MV.vz*dt,-6,17);
  const spd=Math.hypot(MV.vx,MV.vz);
  if(spd>.6){wiz.userData.yaw=Math.atan2(MV.vx,MV.vz)+Math.PI;MV.step+=dt*spd*1.5;MV.dust-=dt;
    if(MV.dust<=0){MV.dust=.09;emit(wiz.position.x,.12,wiz.position.z,2,{sp:1.6,col:[.55,.6,.9],s:.7,life:.7,grav:0,drag:2});emit(wiz.position.x,.15,wiz.position.z,1,{sp:.8,col:[1,.85,.45],s:.5,life:1,grav:-.2,drag:1.5});}}
  wiz.position.y=mage?0:Math.abs(Math.sin(MV.step))*.16*clamp(spd/7,0,1)+Math.sin(t0*1.6)*.04;
  robe.rotation.z=lerp(robe.rotation.z,-MV.vx*.012*Math.cos(wiz.rotation.y)+Math.sin(MV.step)*.05*clamp(spd/7,0,1),clamp(dt*8,0,1));
  robe.rotation.x=lerp(robe.rotation.x,MV.vz*.012,clamp(dt*8,0,1));
  staff.position.y=.15+Math.abs(Math.sin(MV.step))*.05;
}
// ---------- input ----------
function setPtr(e){ndc.x=e.clientX/innerWidth*2-1;ndc.y=-(e.clientY/innerHeight)*2+1;}
canvas.addEventListener('pointermove',setPtr);
canvas.addEventListener('pointerdown',e=>{if(!started)return;setPtr(e);aim();cast();});
$('#reset').onclick=()=>{buildBlocks();P.length=0;projs.length=0;casting=null;tip('The ruins rise again');};
$('#snd').onclick=()=>{muted=!muted;$('#sndw').style.opacity=muted?0:1;if(master)master.gain.value=muted?0:.8;ac();};
let started=false;
$('#begin').onclick=()=>{started=true;ac();$('#intro').classList.add('hide');$('#hud').classList.remove('hide');$('#joy').classList.remove('hide');bar.classList.remove('hide');tip('Walk with the stick, pick a spell, tap the ruin');};

// ---------- loop ----------
buildBlocks();
const clock=new THREE.Clock();let t0=0;

// wizard animation: breathing, blinking, walk swing, a wind-up and follow-through on every cast, hat and beard that lag behind
const WZ={blink:0,bt:2.5,hatV:0,beardV:0,prevVx:0,prevVz:0,w:0};
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_u=new THREE.Vector3(0,1,0);
function animWiz(dt){
  const spd=Math.hypot(MV.vx,MV.vz),mv=clamp(spd/7,0,1),k=staff.userData.kick||0,br=Math.sin(t0*1.7);
  WZ.bt-=dt;if(WZ.bt<=0){WZ.blink=.14;WZ.bt=1.8+Math.random()*3;}WZ.blink=Math.max(0,WZ.blink-dt);eyes.scale.y=WZ.blink>0?.1:1;mouth.scale.y=1+(staff.userData.kick||0)*2.5;
  capeShape(t0,mv,hat.rotation.x*.5);robe.scale.set(1+br*.008,1+br*.012,1+br*.008);headG.position.y=1.84+br*.012;
  headG.rotation.x=lerp(headG.rotation.x,-.08*mv+k*.25,clamp(dt*8,0,1));headG.rotation.z=lerp(headG.rotation.z,Math.sin(t0*.8)*.04,clamp(dt*4,0,1));
  // lag: the hat tip and beard are pushed the opposite way to how he accelerates, then spring back
  const ax=(MV.vx-WZ.prevVx)/Math.max(dt,.001),az=(MV.vz-WZ.prevVz)/Math.max(dt,.001);WZ.prevVx=MV.vx;WZ.prevVz=MV.vz;
  const lx=-(ax*Math.cos(wiz.rotation.y)-az*Math.sin(wiz.rotation.y))*.0035,lz=(ax*Math.sin(wiz.rotation.y)+az*Math.cos(wiz.rotation.y))*.0035;
  WZ.hatV+=((lz-hat.rotation.x)*60-WZ.hatV*7)*dt;hat.rotation.x+=WZ.hatV*dt;hat.rotation.x=clamp(hat.rotation.x,-.6,.6);
  WZ.beardV+=((lz*.7-beard.rotation.x)*50-WZ.beardV*6)*dt;beard.rotation.x+=WZ.beardV*dt;beard.rotation.x=clamp(beard.rotation.x,-.7,.7);beard.rotation.z=lerp(beard.rotation.z,lx*1.2+Math.sin(t0*1.3)*.03,clamp(dt*6,0,1));
  hat.rotation.z=lerp(hat.rotation.z,lx+Math.sin(t0*1.1)*.03,clamp(dt*6,0,1));
  // arms: right hand holds the staff, left arm swings with the steps and flings up when casting
  _a.copy(SH_R);_b.set(0,.95,0).applyEuler(staff.rotation).add(staff.position);
  const d=_b.clone().sub(_a),len=d.length();armR.position.copy(_a);armR.scale.set(1,len,1);armR.quaternion.setFromUnitVectors(_u,d.normalize());handR.position.copy(_b);cuffR.position.copy(_b).addScaledVector(d,-.05);cuffR.quaternion.copy(armR.quaternion);
  armLg.rotation.x=lerp(armLg.rotation.x,Math.sin(MV.step)*.7*mv+Math.sin(t0*1.7)*.03-k*1.9,clamp(dt*14,0,1));armLg.rotation.z=lerp(armLg.rotation.z,.12+k*.5,clamp(dt*10,0,1));
  const lean=lerp(0,-.12,Math.min(1,k*1.5));wiz.children.forEach(()=>{});robe.rotation.x+=lean*clamp(dt*12,0,1)*0;
}
// hero moves: idle, walk and run blend by speed; a spell plays on the upper body over them, then fades out
function animMage(dt){
  const spd=Math.hypot(MV.vx,MV.vz),w=clamp(spd/2.5,0,1),r=clamp((spd-3)/3.5,0,1),W=[1-w,w*(1-r),w*r];
  if(castA){castA.t+=dt;castW=castA.t<castA.d-.25?Math.min(1,castW+dt*10):Math.max(0,castW-dt*4);castA.a.weight=castW;if(castW===0){castA.a.stop();castA=null;}}
  ['Idle','Walking_A','Running_A'].forEach((n,i)=>{A[n].weight=W[i]*(1-castW);LOW[n].weight=W[i]*castW;LOW[n].time=A[n].time;});
  A.Walking_A.timeScale=LOW.Walking_A.timeScale=clamp(spd/3,.6,1.5);A.Running_A.timeScale=LOW.Running_A.timeScale=clamp(spd/7,.6,1.3);
  staff.position.set(.58,.15,-.3);staff.rotation.x=0;beard.rotation.x=lerp(beard.rotation.x,-.35*r,clamp(dt*6,0,1));
  mixer.update(dt);
  // the moves hold the staff like a wand; keep it upright like a walking staff, and let spells point it
  _q2.copy(wiz.quaternion).multiply(TILT);grip.parent.getWorldQuaternion(_q).invert().multiply(_q2);grip.quaternion.identity().slerp(_q,1-castW);
}
function mageCast(i){if(!mixer)return;if(castA)castA.a.stop();
  const a=A[['Spellcast_Shoot','Spellcast_Shoot','Spellcast_Raise','Spellcast_Shoot','2H_Melee_Attack_Chop','Spellcast_Raise','Spellcast_Long'][i]];
  a.reset().setLoop(THREE.LoopOnce,1).play();a.clampWhenFinished=true;a.timeScale=i===6?a.getClip().duration/1.9:1.3;a.weight=castW;castA={a,t:0,d:a.getClip().duration/a.timeScale};}
function frame(){
  const dt=Math.min(.033,clock.getDelta());t0+=dt;
  cool=Math.max(0,cool-dt);[...bar.children].forEach((b,i)=>{b.lastChild.style.transform='scaleY('+(i===cur?cool/coolMax:0)+')';});
  if(casting&&casting.fn(dt,casting)){casting=null;}else if(casting)casting.t+=dt;
  GT.value=t0;stepAtmos(t0);bats.forEach(b=>{const t=t0*b.sp+b.ph,x=b.cx+Math.cos(t)*b.R,z=b.cz+Math.sin(t*1.3)*6,y=b.cy+Math.sin(t*2.1)*2.2;b.g.position.set(x,y,z);b.g.rotation.y=-Math.atan2(-Math.sin(t)*b.R,-Math.sin(t*1.3)*7.8)+Math.PI/2;const f=Math.sin(t0*b.f+b.ph)*.8;b.l.rotation.z=f;b.r.rotation.z=-f;});
  stepStars(dt);physics(dt);physics(dt);updateProj(dt);updateParticles(dt);aim();
  reticle.scale.setScalar(1+Math.sin(t0*6)*.08);reticle.material.color.set(SP[cur].c);
  {let d=(wiz.userData.yaw??Math.PI)-wiz.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));wiz.rotation.y+=d*clamp(dt*8,0,1);}walk(dt);
  {const k=staff.userData.kick||0;staff.userData.kick=Math.max(0,k-dt*3);const e=k>.7?(1-k)/.3:k;staff.rotation.x=-(k>.7?-.35*(1-e):k*.9);staff.position.z=-.3-k*.18;}mixer?animMage(dt):animWiz(dt);
  orbMat.color.setHSL(.72,.9,.7+Math.sin(t0*4)*.08);
  if(!casting||cur!==6){rune.material.opacity=Math.max(0,rune.material.opacity-dt*1.5);}
  rings.forEach((r,i)=>{r.r+=r.speed*dt;r.m.scale.setScalar(r.r);r.m.material.opacity=Math.max(0,1-r.r/r.max);if(r.r>=r.max){scene.remove(r.m);rings.splice(i,1);}});
  bolts.forEach((b,i)=>{b.l-=dt;b.a.material.opacity=1;b.b.material.opacity=Math.max(0,b.l*1.4);if(b.l<=0){scene.remove(b.a,b.b);bolts.splice(i,1);}});
  flashI=Math.max(0,flashI-dt*60);flashL.intensity=flashI;
  const fl=$('#flash');if(+fl.style.opacity>0)fl.style.opacity=Math.max(0,+fl.style.opacity-dt*2.4);
  ff.material.opacity=1;for(let i=0;i<FF;i++){ffPh[i]+=dt;ffPos[i*3]+=Math.sin(ffPh[i]*.7+i)*dt*.5;ffPos[i*3+1]+=Math.cos(ffPh[i]*.9+i)*dt*.3;}ffGeo.attributes.position.needsUpdate=true;
  shakeT=Math.max(0,shakeT-dt);shake=Math.max(0,shake-dt*(shakeT>0?.15:1.6));
  // camera follows directly behind the wizard and aims at it, so the wizard is always centered and can never walk off-screen
  const portrait=innerWidth<innerHeight,bx=wiz.position.x,by=portrait?5:3.6,bz=(portrait?15:11.5)+(wiz.position.z-5)*.55;
  camera.position.set(bx+Math.sin(t0*.2)*.6+rnd(-shake,shake)*.35,by+rnd(-shake,shake)*.35,bz);camera.lookAt(wiz.position.x,portrait?3.4:2.2,-12);if(window.__free)window.__free(camera);
  pMat.uniforms.uScale.value=innerHeight*.9;
  writeBlocks();
  let fallen=0;for(const b of blocks)if(b.st!==0||Math.abs(b.x-b.ox)>.5||Math.abs(b.y-b.oy)>.5||Math.abs(b.z-b.oz)>.5)fallen++;$('#fallen').textContent='Fallen '+Math.round(fallen/blocks.length*100)+'%';
  bloom.strength=.5+Math.min(.55,flashI/60);composer.render();requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__wiz={cast:(i,x,y)=>{pick(i);ndc.set(x,y);aim();cool=0;cast();},blocks:()=>blocks.length};
