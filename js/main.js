import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ================= helpers ================= */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const damp=(c,t,k,dt)=>c+(t-c)*(1-Math.exp(-k*dt));
const rand=(a,b)=>a+Math.random()*(b-a);
const isTouch=matchMedia('(hover: none)').matches;
const small=()=>innerWidth<760;
function shade(hex,amt){const c=new THREE.Color(hex);c.lerp(new THREE.Color(amt>0?'#ffffff':'#000000'),Math.abs(amt));return '#'+c.getHexString();}

/* ================= loader ================= */
if('scrollRestoration' in history)history.scrollRestoration='manual';
if(!location.hash)scrollTo(0,0);
let ldTarget=0, ldVal=0, ldDone=false, ldLast=performance.now();
const setLoad=v=>{ldTarget=Math.max(ldTarget,v);};
(function ldLoop(){const n0=performance.now(),dt=Math.min(.2,(n0-ldLast)/1000);ldLast=n0;ldVal=Math.min(ldTarget,ldVal+Math.max((ldTarget-ldVal)*(1-Math.exp(-dt*7)),dt*40));const n=Math.round(ldVal);$('#ldNum').textContent=String(n).padStart(2,'0');$('#ldBar').style.width=n+'%';
  if(ldTarget>=100&&ldVal>99.4&&!ldDone){ldDone=true;$('#ldNum').textContent='100';setTimeout(()=>{$('#loader').classList.add('done');document.body.classList.remove('loading');$('#hero').classList.add('in');document.documentElement.classList.add('smooth');},250);}
  if(!ldDone)requestAnimationFrame(ldLoop);})();
setLoad(12);

/* ================= data ================= */
const BASES={
  Espresso:{shot:'#3d1a08',milk:'#a8723f',foam:'#8a5226',price:4.2,label:'Latte',sw:'#5a2e14'},
  Matcha:{shot:'#3d6b1f',milk:'#a3c46a',foam:'#7fae45',price:5.0,label:'Matcha Latte',sw:'#7fae45'},
  Cacao:{shot:'#1e0d07',milk:'#6b3a22',foam:'#5a2c17',dust:'#2a1209',price:4.8,label:'Mocha',sw:'#3a1a0c'},
  Chai:{shot:'#6b3b17',milk:'#c49563',foam:'#b07a45',dust:'#7a3f12',price:4.6,label:'Chai Latte',sw:'#b07a45'},
  Ube:{shot:'#4a1f73',milk:'#a07ad0',foam:'#8d62c4',price:5.4,label:'Ube Latte',sw:'#8d62c4'},
};
const MILKS={Whole:{c:'#fbf3e6',p:0},Oat:{c:'#f1e0c4',p:.6},Almond:{c:'#f5e9d9',p:.6},Coconut:{c:'#ffffff',p:.7}};
const SWEETS={None:{p:0},Honey:{p:.4},Vanilla:{p:.5},Caramel:{p:.6,drizzle:'#d0832f'}};
const SIZES={S:{s:.88,p:-.6,ml:'180ml'},M:{s:1,p:0,ml:'240ml'},L:{s:1.12,p:.9,ml:'330ml'}};
const ARTS={Rosetta:'rosetta',Heart:'heart',Tulip:'tulip'};
const GLAZES={Bone:'#efe6d8',Ink:'#24212e',Terracotta:'#c4643c',Celadon:'#8fc2a8',Saffron:'#e8a93a',Cherry:'#8a1023'};
const SIZE_NAME={S:'Small',M:'Medium',L:'Large'};

function resolve(sel){
  const b=BASES[sel.base], m=MILKS[sel.milk];
  return {glaze:GLAZES[sel.glaze], shot:b.shot, milk:b.milk, foam:b.foam, art:ARTS[sel.art]||sel.art, artColor:m.c, dust:b.dust||null,
    drizzle:(SWEETS[sel.sweet]||{}).drizzle||null, size:SIZES[sel.size].s, rot:sel.rot||0};
}

const LINEUP=[
  {n:'Velvet Flat White',tag:'Signature',d:'Double ristretto under silk-textured whole milk. The cup that started it all.',notes:'Espresso · Whole · Rosetta',price:5.2,c1:'#ff2e63',c2:'#2a0612',sel:{base:'Espresso',milk:'Whole',sweet:'None',size:'M',art:'Rosetta',glaze:'Bone',rot:.15}},
  {n:'Ube Cloud Latte',tag:'Cult favourite',d:'Purple yam, coconut milk and a soft vanilla finish. Tastes like a sunset.',notes:'Ube · Coconut · Heart',price:6.4,c1:'#a66bff',c2:'#160634',sel:{base:'Ube',milk:'Coconut',sweet:'Vanilla',size:'M',art:'Heart',glaze:'Ink',rot:-.2}},
  {n:'Ceremonial Matcha',tag:'Uji, Japan',d:'Stone-milled first-flush matcha whisked into oat milk. Grassy, bright, calm.',notes:'Matcha · Oat · Tulip',price:6.0,c1:'#b6f05a',c2:'#0b2a0e',sel:{base:'Matcha',milk:'Oat',sweet:'None',size:'M',art:'Tulip',glaze:'Celadon',rot:.1}},
  {n:'Midnight Mocha',tag:'72% cacao',d:'Single-estate dark chocolate melted into a double shot. Cocoa-dusted.',notes:'Cacao · Whole · Heart',price:5.8,c1:'#ff8a3d',c2:'#2e0f04',sel:{base:'Cacao',milk:'Whole',sweet:'None',size:'M',art:'Heart',glaze:'Terracotta',rot:.3}},
  {n:'Saffron Masala Chai',tag:'House blend',d:'Assam, cardamom, clove, ginger — steeped slowly, finished with cinnamon.',notes:'Chai · Oat · Rosetta',price:5.5,c1:'#ffc23d',c2:'#321d02',sel:{base:'Chai',milk:'Oat',sweet:'Honey',size:'M',art:'Rosetta',glaze:'Saffron',rot:-.35}},
  {n:'Ember Cortado',tag:'Short & strong',d:'Equal parts espresso and warm milk, caramel drizzle. Gone in four sips.',notes:'Espresso · Whole · Caramel',price:4.6,c1:'#ff5a1f',c2:'#300803',sel:{base:'Espresso',milk:'Whole',sweet:'Caramel',size:'S',art:'Heart',glaze:'Cherry',rot:0}},
];

const ORIGINS=[
  {c:'Ethiopia',r:'Yirgacheffe',alt:'2,100 MASL',p:'Washed',v:'Heirloom',h:'Oct–Jan',notes:['Jasmine','Bergamot','Peach'],o1:'#ff5f7e',o2:'#5b0f2e',rad:[.9,.8,.4,.6,.85]},
  {c:'Colombia',r:'Huila',alt:'1,800 MASL',p:'Honey',v:'Caturra',h:'Apr–Jun',notes:['Red apple','Panela','Cocoa'],o1:'#ffcf4a',o2:'#7a2f00',rad:[.7,.65,.75,.8,.6]},
  {c:'Guatemala',r:'Huehuetenango',alt:'1,700 MASL',p:'Washed',v:'Bourbon',h:'Jan–Mar',notes:['Toffee','Orange','Almond'],o1:'#2ee6c8',o2:'#06343f',rad:[.6,.7,.8,.55,.7]},
  {c:'Kenya',r:'Nyeri',alt:'1,900 MASL',p:'Washed',v:'SL-28',h:'Nov–Feb',notes:['Blackcurrant','Grapefruit','Tomato leaf'],o1:'#ff4fd8',o2:'#2c0748',rad:[.95,.6,.5,.85,.7]},
  {c:'Sumatra',r:'Aceh Gayo',alt:'1,500 MASL',p:'Wet-hulled',v:'Ateng',h:'Sep–Dec',notes:['Cedar','Dark chocolate','Tobacco'],o1:'#8ee86a',o2:'#123d14',rad:[.35,.9,.95,.4,.6]},
];
const THEMES={
  hero:{bg:'#0e0705',a:'#ff2e63',b:'#ffb547'},
  layers:{bg:'#1a0914',a:'#ff8a3d',b:'#ff2e63'},
  lineup:{bg:'#07120c',a:'#b6f05a',b:'#ffd166'},
  builder:{bg:'#110a24',a:'#ff4fd8',b:'#7cf6ff'},
  roast:{bg:'#160503',a:'#ff5a1f',b:'#ffc23d'},
  numbers:{bg:'#120806',a:'#ffc23d',b:'#ff5a1f'},
  origins:{bg:'#03151a',a:'#2ee6c8',b:'#ffd166'},
  story:{bg:'#14100c',a:'#f2c58a',b:'#ff2e63'},
  reserve:{bg:'#1c0409',a:'#ff2e63',b:'#ffb547'},
};

/* ================= foam art painter ================= */
function paintFoam(cv,f){
  const x=cv.getContext('2d'),S=cv.width,k=S/512;x.save();x.clearRect(0,0,S,S);
  const g=x.createRadialGradient(S/2,S/2,S*.04,S/2,S/2,S/2);
  g.addColorStop(0,shade(f.foam,.12));g.addColorStop(.72,f.foam);g.addColorStop(.93,shade(f.foam,-.3));g.addColorStop(1,shade(f.foam,-.5));
  x.fillStyle=g;x.fillRect(0,0,S,S);
  for(let i=0;i<1400;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*S*.5;x.fillStyle=Math.random()<.5?'rgba(255,240,220,.07)':'rgba(30,10,0,.08)';x.beginPath();x.arc(S/2+Math.cos(a)*r,S/2+Math.sin(a)*r,rand(.6,2.2)*k,0,6.283);x.fill();}
  x.translate(S/2,S/2);x.rotate(f.rot||0);x.scale(k,k);x.translate(-256,-256);
  const milk=f.artColor;x.filter=`blur(${1.4*k}px)`;
  const carve=(cx,cy,rx,ry)=>{x.fillStyle=g;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,6.283);x.fill();};
  if(f.art==='heart'){
    const heart=(s,dy,c)=>{x.save();x.translate(256,262+dy);x.scale(s,s);x.translate(-256,-262);x.fillStyle=c;x.beginPath();x.moveTo(256,384);
      x.bezierCurveTo(140,318,118,196,198,170);x.bezierCurveTo(236,158,256,186,256,212);x.bezierCurveTo(256,186,276,158,314,170);x.bezierCurveTo(394,196,372,318,256,384);x.fill();x.restore();};
    heart(1,0,milk);heart(.62,18,f.foam);heart(.42,26,milk);heart(.22,30,f.foam);
    x.strokeStyle=f.foam;x.lineWidth=4;x.beginPath();x.moveTo(256,150);x.lineTo(256,395);x.stroke();
  } else if(f.art==='rosetta'){
    for(let i=0;i<10;i++){const t=i/9,y=128+t*240,w=150-t*100,h=24-t*9;
      x.fillStyle=milk;x.beginPath();x.ellipse(256,y,w,h,0,0,6.283);x.fill();
      carve(256,y+h*.62,w*.9,h*.78);}
    x.fillStyle=milk;x.beginPath();x.ellipse(256,118,30,22,0,0,6.283);x.fill();
    x.strokeStyle=f.foam;x.lineWidth=5;x.beginPath();x.moveTo(256,100);x.quadraticCurveTo(250,250,256,395);x.stroke();
  } else if(f.art==='tulip'){
    for(let i=0;i<4;i++){const y=332-i*62,r=104-i*18;x.fillStyle=milk;x.beginPath();x.ellipse(256,y,r,r*.64,0,0,6.283);x.fill();
      if(i<3)carve(256,y-r*.5,r*.78,r*.4);}
    x.strokeStyle=f.foam;x.lineWidth=4;x.beginPath();x.moveTo(256,118);x.lineTo(256,392);x.stroke();
  }
  x.filter='none';x.setTransform(1,0,0,1,0,0);
  if(f.dust){for(let i=0;i<2600;i++){const a=Math.random()*6.283,r=Math.pow(Math.random(),.8)*S*.42;x.fillStyle=f.dust;x.globalAlpha=rand(.25,.7);x.beginPath();x.arc(S/2+Math.cos(a)*r,S/2+Math.sin(a)*r,rand(.6,1.9)*k,0,6.283);x.fill();}x.globalAlpha=1;}
  if(f.drizzle){x.strokeStyle=f.drizzle;x.lineWidth=5*k;x.lineCap='round';x.globalAlpha=.9;x.save();x.translate(S/2,S/2);x.rotate(.6);
    for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(-S*.4,i*S*.08);for(let s=-S*.4;s<=S*.4;s+=S*.04)x.lineTo(s,i*S*.08+Math.sin(s*.03+i)*6*k);x.stroke();}
    x.rotate(1.57);for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(-S*.4,i*S*.08);x.lineTo(S*.4,i*S*.08);x.stroke();}x.restore();x.globalAlpha=1;}
  // dark rim ring where foam meets ceramic
  const rg=x.createRadialGradient(S/2,S/2,S*.42,S/2,S/2,S*.5);rg.addColorStop(0,'rgba(0,0,0,0)');rg.addColorStop(1,'rgba(20,6,0,.55)');x.fillStyle=rg;x.fillRect(0,0,S,S);
  x.restore();
}

/* ================= geometry ================= */
const OUT=[[0,0],[.34,0],[.38,.02],[.42,.08],[.52,.3],[.6,.6],[.63,.88],[.64,.99],[.625,1.02],[.6,1.0]];
const INN=[[.6,1.0],[.585,.95],[.56,.62],[.48,.3],[.38,.12],[.3,.09],[0,.09]];
function innerR(y){for(let i=0;i<INN.length-1;i++){const[r1,y1]=INN[i],[r2,y2]=INN[i+1];if(y<=y1&&y>=y2&&y1!==y2)return lerp(r1,r2,(y-y1)/(y2-y1));}return .3;}
function outerR(y){for(let i=1;i<8;i++){const[r1,y1]=OUT[i],[r2,y2]=OUT[i+1];if(y>=y1&&y<=y2)return lerp(r1,r2,(y-y1)/(y2-y1));}return .6;}
const cupGeo=new THREE.LatheGeometry([...OUT,...INN.slice(1)].map(p=>new THREE.Vector2(p[0],p[1])),96);
const SAUCER=[[0,0],[.5,0],[.56,.015],[.9,.085],[1,.13],[1.02,.15],[.99,.165],[.9,.125],[.56,.07],[.46,.075],[0,.075]];
const saucerGeo=new THREE.LatheGeometry(SAUCER.map(p=>new THREE.Vector2(p[0],p[1])),96);
const ARC=Math.PI*1.3;
const handleGeo=new THREE.TorusGeometry(.2,.052,20,48,ARC);handleGeo.rotateZ(-ARC/2);
const LAY={shot:[.09,.42],milk:[.42,.86],foam:[.86,.958]};
const liqGeo=(y0,y1)=>new THREE.CylinderGeometry(innerR(y1)*.965,innerR(y0)*.965,y1-y0,96,1);
function makeBeanGeo(){
  const g=new THREE.SphereGeometry(1,30,22),p=g.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);let x=v.x*.74,y=v.y*.5,z=v.z;
    if(y>0){y*=.62;const off=Math.sin(z*2.4)*.1,d=x-off;y-=.2*Math.exp(-(d*d)/.006)*(1-Math.abs(z)*.55);}
    p.setXYZ(i,x,y,z);}
  g.computeVertexNormals();g.scale(.075,.075,.075);return g;
}
const beanGeo=makeBeanGeo();
function softTex(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);return t;}
function shadowTex(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(.55,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);}
const SOFT=softTex(), SHADOW=shadowTex();

/* ================= drink factory ================= */
function createDrink(cfg,withSteam=false){
  const group=new THREE.Group(), spin=new THREE.Group();group.add(spin);
  const glaze=new THREE.MeshPhysicalMaterial({color:cfg.glaze,roughness:.26,clearcoat:1,clearcoatRoughness:.1,side:THREE.DoubleSide});
  const saucerMat=new THREE.MeshPhysicalMaterial({color:cfg.glaze,roughness:.3,clearcoat:1,clearcoatRoughness:.15,side:THREE.DoubleSide});
  const shotMat=new THREE.MeshPhysicalMaterial({color:cfg.shot,roughness:.22,clearcoat:.8});
  const milkMat=new THREE.MeshPhysicalMaterial({color:cfg.milk,roughness:.5,sheen:.6,sheenColor:new THREE.Color('#ffffff')});
  const foamSide=new THREE.MeshStandardMaterial({color:cfg.foam,roughness:.7});
  const fc=document.createElement('canvas');fc.width=fc.height=512;paintFoam(fc,cfg);
  const ftex=new THREE.CanvasTexture(fc);ftex.colorSpace=THREE.SRGBColorSpace;ftex.anisotropy=4;
  const foamTop=new THREE.MeshStandardMaterial({map:ftex,roughness:.62});
  const saucer=new THREE.Mesh(saucerGeo,saucerMat);spin.add(saucer);
  const body=new THREE.Group();body.position.y=.075;spin.add(body);
  const cupG=new THREE.Group();body.add(cupG);
  cupG.add(new THREE.Mesh(cupGeo,glaze));
  const handle=new THREE.Mesh(handleGeo,glaze);handle.position.set(.66,.55,0);cupG.add(handle);
  const shot=new THREE.Mesh(liqGeo(...LAY.shot),shotMat);shot.userData.y=(LAY.shot[0]+LAY.shot[1])/2;
  const milk=new THREE.Mesh(liqGeo(...LAY.milk),milkMat);milk.userData.y=(LAY.milk[0]+LAY.milk[1])/2;
  const foam=new THREE.Mesh(liqGeo(...LAY.foam),[foamSide,foamTop,foamSide]);foam.userData.y=(LAY.foam[0]+LAY.foam[1])/2;
  [shot,milk,foam].forEach(m=>{m.position.y=m.userData.y;body.add(m);});
  // garnish beans (exploded only)
  const garnish=new THREE.Group();const beanMat=new THREE.MeshStandardMaterial({color:'#4a2412',roughness:.42});
  for(let i=0;i<7;i++){const b=new THREE.Mesh(beanGeo,beanMat);const a=i/7*6.283;b.position.set(Math.cos(a)*.26*(i?1:0),rand(-.05,.08),Math.sin(a)*.26*(i?1:0));b.rotation.set(rand(0,6),rand(0,6),rand(0,6));b.scale.setScalar(1.25);garnish.add(b);}
  body.add(garnish);garnish.scale.setScalar(.001);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshBasicMaterial({map:SHADOW,transparent:true,depthWrite:false,opacity:.8}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=-.005;group.add(shadow);
  // steam
  let steam=null;
  if(withSteam){
    const N=46,pos=new Float32Array(N*3),seed=new Float32Array(N);for(let i=0;i<N;i++){seed[i]=Math.random();pos[i*3]=rand(-.25,.25);pos[i*3+2]=rand(-.25,.25);}
    const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(pos,3));sg.setAttribute('aSeed',new THREE.BufferAttribute(seed,1));
    const sm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:{value:0},uOp:{value:1},uMap:{value:SOFT},uScale:{value:innerHeight}},
      vertexShader:`attribute float aSeed;uniform float uTime;uniform float uScale;varying float vA;
        void main(){float l=fract(uTime*.12+aSeed);vec3 p=position;p.x+=sin(l*5.+aSeed*20.)*.18*l;p.z+=cos(l*4.+aSeed*13.)*.12*l;p.y+=l*1.5;
        vA=smoothstep(0.,.18,l)*(1.-l);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(.5+l*1.6)*uScale*.42/-mv.z;}`,
      fragmentShader:`uniform sampler2D uMap;uniform float uOp;varying float vA;void main(){vec4 t=texture2D(uMap,gl_PointCoord);gl_FragColor=vec4(vec3(1.,.97,.93),t.a*t.a*vA*.09*uOp);}`});
    steam=new THREE.Points(sg,sm);steam.position.y=.98;body.add(steam);
  }
  const api={group,spin,body,saucer,cupG,shot,milk,foam,garnish,shadow,steam,mats:{glaze,saucerMat,shotMat,milkMat,foamSide},ftex,fc,
    explode(e){saucer.position.y=-.6*e;shadow.position.y=-.6*e-.005;shadow.material.opacity=.8*(1-e*.5);
      shot.position.y=shot.userData.y+1.15*e;milk.position.y=milk.userData.y+1.78*e;foam.position.y=foam.userData.y+2.4*e;
      garnish.position.y=1.12+2.85*e;garnish.scale.setScalar(Math.max(.001,smooth(.45,1,e)));garnish.rotation.y+=.004;},
    apply(c){glaze.color.set(c.glaze);saucerMat.color.set(c.glaze);shotMat.color.set(c.shot);milkMat.color.set(c.milk);foamSide.color.set(c.foam);paintFoam(fc,c);ftex.needsUpdate=true;},
    yOf(part,e){return {foam:.075+LAY.foam[1]+2.4*e,milk:.075+.63+1.78*e,shot:.075+.255+1.15*e,cup:.075+.78,saucer:-.6*e+.15,garnish:.075+1.12+2.85*e}[part];},
  };
  return api;
}

function addLights(scene){
  const hemi=new THREE.HemisphereLight('#ffe9d6','#1a0a05',.7);scene.add(hemi);
  const key=new THREE.DirectionalLight('#fff1e0',2.4);key.position.set(3,5,4);scene.add(key);
  const rim=new THREE.DirectionalLight('#ff2e63',3.2);rim.position.set(-4,2.2,-3);scene.add(rim);
  const fill=new THREE.PointLight('#ffb547',14,12,2);fill.position.set(2.2,.4,2.2);scene.add(fill);
  return {hemi,key,rim,fill};
}

/* ================= main renderer ================= */
const canvas=$('#gl');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});}
catch(err){console.warn('WebGL unavailable',err);}
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(32,innerWidth/innerHeight,.1,100);
let lights;
if(renderer){
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight,false);
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.outputColorSpace=THREE.SRGBColorSpace;
  const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(renderer),.04).texture;
  lights=addLights(scene);
}
setLoad(30);

let sel={...LINEUP[0].sel};
const drink=createDrink(resolve(sel),true);
const root=new THREE.Group();scene.add(root);root.add(drink.group);

/* orbiting ingredients (hero) */
const orbit=new THREE.Group();root.add(orbit);
const beanMat=new THREE.MeshStandardMaterial({color:'#4a2412',roughness:.42});
const cinMat=new THREE.MeshStandardMaterial({color:'#8a4a22',roughness:.8});
const sugarMat=new THREE.MeshPhysicalMaterial({color:'#fffaf2',roughness:.55,sheen:.5});
const orbiters=[];
for(let i=0;i<22;i++){
  let m;
  if(i<17){m=new THREE.Mesh(beanGeo,beanMat);m.scale.setScalar(rand(1.1,1.6));}
  else if(i<19){m=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.55,12),cinMat);}
  else{m=new THREE.Mesh(new THREE.BoxGeometry(.13,.13,.13),sugarMat);}
  const dir=new THREE.Vector3(rand(-1,1),rand(-.4,1),rand(-1,1)).normalize();
  m.userData={a0:i/22*6.283+rand(-.2,.2),r:rand(1.15,1.75),y:rand(.1,1.25),spd:rand(.18,.35),ph:rand(0,6),rs:new THREE.Vector3(rand(-1,1),rand(-1,1),rand(-1,1)),dir,bs:m.scale.x};
  orbit.add(m);orbiters.push(m);
}

/* roast vortex */
const roastG=new THREE.Group();scene.add(roastG);
const NV=small()?150:260;
const vMat=new THREE.MeshStandardMaterial({roughness:.45,metalness:0});
const vortex=new THREE.InstancedMesh(beanGeo,vMat,NV);roastG.add(vortex);
const vData=[];for(let i=0;i<NV;i++)vData.push({a:rand(0,6.283),r:Math.pow(Math.random(),.7)*2.1+.3,y:rand(-1.8,2.3),s:rand(.25,.6),rx:rand(-2,2),ry:rand(-2,2),sc:rand(.95,1.45),c:rand(-.06,.06),ph:rand(0,6)});
const RAMP=[[25,'#6f8a44'],[150,'#b39a52'],[175,'#a0683a'],[196,'#6e3a1b'],[212,'#47230f'],[224,'#2a1309']].map(([t,c])=>[t,new THREE.Color(c)]);
function rampColor(temp,out){for(let i=0;i<RAMP.length-1;i++){if(temp<=RAMP[i+1][0]){const t=(temp-RAMP[i][0])/(RAMP[i+1][0]-RAMP[i][0]);return out.copy(RAMP[i][1]).lerp(RAMP[i+1][1],clamp(t));}}return out.copy(RAMP[RAMP.length-1][1]);}
const NE=small()?160:320, ePos=new Float32Array(NE*3), eSeed=new Float32Array(NE);
for(let i=0;i<NE;i++){eSeed[i]=Math.random();ePos[i*3]=rand(-3.2,3.2);ePos[i*3+1]=-2.2;ePos[i*3+2]=rand(-2.5,2.5);}
const eGeo=new THREE.BufferGeometry();eGeo.setAttribute('position',new THREE.BufferAttribute(ePos,3));eGeo.setAttribute('aSeed',new THREE.BufferAttribute(eSeed,1));
const eMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime:{value:0},uHeat:{value:0},uMap:{value:SOFT},uScale:{value:innerHeight}},
  vertexShader:`attribute float aSeed;uniform float uTime;uniform float uHeat;uniform float uScale;varying float vA;varying float vS;
    void main(){float sp=.08+aSeed*.12+uHeat*.12;float l=fract(uTime*sp+aSeed*7.);vec3 p=position;p.y+=l*5.2;p.x+=sin(uTime*1.3+aSeed*30.)*.25*l;p.z+=cos(uTime+aSeed*20.)*.2*l;
    vA=sin(l*3.14159)*uHeat;vS=aSeed;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(.04+aSeed*.07)*uScale/-mv.z;}`,
  fragmentShader:`uniform sampler2D uMap;varying float vA;varying float vS;void main(){vec4 t=texture2D(uMap,gl_PointCoord);vec3 c=mix(vec3(1.,.35,.05),vec3(1.,.8,.3),vS);gl_FragColor=vec4(c,t.a*vA);}`});
const embers=new THREE.Points(eGeo,eMat);roastG.add(embers);
const fireA=new THREE.PointLight('#ff5a1f',0,10,2);fireA.position.set(0,-1.6,1.2);roastG.add(fireA);
const fireB=new THREE.PointLight('#ffc23d',0,9,2);fireB.position.set(-1.8,-1,-.6);roastG.add(fireB);
roastG.visible=false;
setLoad(48);

/* ================= thumbnails for line-up ================= */
function buildThumbs(){
  const imgs=[];
  let r;try{r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});}catch(e){return imgs;}
  const W=520,H=560;r.setSize(W,H,false);r.setPixelRatio(1);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.1;r.outputColorSpace=THREE.SRGBColorSpace;
  const sc=new THREE.Scene();const pm=new THREE.PMREMGenerator(r);sc.environment=pm.fromScene(new RoomEnvironment(r),.04).texture;
  const L=addLights(sc);
  const cam=new THREE.PerspectiveCamera(30,W/H,.1,50);cam.position.set(0,3.05,4.25);cam.lookAt(0,.36,0);
  for(const it of LINEUP){
    const d=createDrink(resolve(it.sel));d.spin.rotation.y=-.75;d.spin.scale.setScalar(SIZES[it.sel.size].s);
    L.rim.color.set(it.c1);L.fill.color.set(it.c1);
    sc.add(d.group);r.render(sc,cam);imgs.push(r.domElement.toDataURL('image/png'));sc.remove(d.group);
  }
  r.dispose();try{r.forceContextLoss();}catch(e){}
  return imgs;
}

/* ================= UI: line-up cards ================= */
const bag={n:0};
function toast(t){$('#toastT').textContent=t;const el=$('#toast');el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),2200);}
function addBag(name,price){bag.n++;$('#bagN').textContent=bag.n;toast(`${name} added · $${price.toFixed(2)}`);const b=$('#bag');b.animate([{transform:'scale(1)'},{transform:'scale(1.15)'},{transform:'scale(1)'}],{duration:400});}
function buildGrid(imgs){
  $('#grid').innerHTML=LINEUP.map((it,i)=>`<article class="card fade" style="--d:${i%3};--c1:${it.c1};--c2:${it.c2}">
    <div class="card-art">${imgs[i]?`<img src="${imgs[i]}" alt="${it.n}">`:''}<span class="card-no">0${i+1}</span><span class="card-tag mono">${it.tag}</span></div>
    <div class="card-body"><h3>${it.n}</h3><p class="desc">${it.d}</p><div class="notes mono">${it.notes}</div>
    <div class="card-foot"><span class="price">$${it.price.toFixed(2)}</span><button class="add" data-i="${i}">+ ADD</button></div></div></article>`).join('');
  $$('.add').forEach(b=>b.addEventListener('click',()=>{const it=LINEUP[+b.dataset.i];addBag(it.n,it.price);}));
  if(!isTouch)$$('.card').forEach(c=>{
    c.addEventListener('mousemove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`rotateY(${x*12}deg) rotateX(${-y*10}deg) translateZ(0)`;});
    c.addEventListener('mouseleave',()=>{c.style.transform='';});
  });
}

/* ================= UI: builder ================= */
const OPTS=[
  {k:'base',t:'Base',o:Object.keys(BASES),sw:k=>BASES[k].sw,p:k=>'$'+BASES[k].price.toFixed(2)},
  {k:'milk',t:'Milk',o:Object.keys(MILKS),sw:k=>MILKS[k].c,p:k=>MILKS[k].p?'+$'+MILKS[k].p.toFixed(2):''},
  {k:'sweet',t:'Sweetener',o:Object.keys(SWEETS),p:k=>SWEETS[k].p?'+$'+SWEETS[k].p.toFixed(2):''},
  {k:'size',t:'Size',o:Object.keys(SIZES),label:k=>`${k} · ${SIZES[k].ml}`},
  {k:'art',t:'Latte art',o:Object.keys(ARTS)},
  {k:'glaze',t:'Cup glaze',o:Object.keys(GLAZES),sw:k=>GLAZES[k]},
];
let pop=0, popSpin=0;
function price(){return BASES[sel.base].price+MILKS[sel.milk].p+SWEETS[sel.sweet].p+SIZES[sel.size].p;}
function renderOpts(){
  $('#opts').innerHTML=OPTS.map(g=>`<div class="opt"><div class="opt-h mono"><span>${g.t}</span><span>${g.p?g.p(sel[g.k]):sel[g.k]}</span></div><div class="chips">${g.o.map(o=>`<button class="chip${sel[g.k]===o?' on':''}" data-k="${g.k}" data-v="${o}">${g.sw?`<i class="sw" style="background:${g.sw(o)}"></i>`:''}${g.label?g.label(o):o}</button>`).join('')}</div></div>`).join('');
  $$('.chip').forEach(c=>c.addEventListener('click',()=>{sel[c.dataset.k]=c.dataset.v;sel.rot=rand(-.4,.4);drink.apply(resolve(sel));pop=1;popSpin+=Math.PI*2;renderOpts();summary();}));
  hookCursor();
}
function summary(){
  const b=BASES[sel.base];
  $('#bName').textContent=`${SIZE_NAME[sel.size]} ${b.label}`;
  $('#bSpec').textContent=`${sel.milk} milk · ${sel.sweet==='None'?'Unsweetened':sel.sweet} · ${sel.art} · ${sel.glaze} cup`;
  $('#bPrice').textContent='$'+price().toFixed(2);
}
$('#bAdd').addEventListener('click',()=>addBag(`${SIZE_NAME[sel.size]} ${BASES[sel.base].label}`,price()));

/* ================= UI: origins ================= */
function topo(seed){let s='';const cx=rand(.2,.8)*440,cy=rand(.2,.8)*560;const ph=[rand(0,6),rand(0,6),rand(0,6)];
  for(let k=1;k<16;k++){const R=k*34;let d='';for(let i=0;i<=72;i++){const a=i/72*6.283;const r=R*(1+.16*Math.sin(3*a+ph[0]+k*.2)+.08*Math.sin(5*a+ph[1])+.05*Math.sin(7*a+ph[2]-k*.1));d+=(i?'L':'M')+(cx+Math.cos(a)*r).toFixed(1)+' '+(cy+Math.sin(a)*r).toFixed(1);}s+=`<path d="${d}Z"/>`;}
  return `<svg class="topo" viewBox="0 0 440 560" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#fff" stroke-width="1">${s}</svg>`;}
function radar(v){const pts=v.map((x,i)=>{const a=-Math.PI/2+i/v.length*6.283;return `${(60+Math.cos(a)*x*50).toFixed(1)},${(60+Math.sin(a)*x*50).toFixed(1)}`;}).join(' ');
  const ax=v.map((x,i)=>{const a=-Math.PI/2+i/v.length*6.283;return `<line x1="60" y1="60" x2="${(60+Math.cos(a)*50).toFixed(1)}" y2="${(60+Math.sin(a)*50).toFixed(1)}"/>`;}).join('');
  return `<svg class="radar" viewBox="0 0 120 120"><g stroke="rgba(255,255,255,.3)" fill="none"><circle cx="60" cy="60" r="50"/><circle cx="60" cy="60" r="25"/>${ax}</g><polygon points="${pts}" fill="rgba(255,255,255,.28)" stroke="#fff" stroke-width="1.5"/></svg>`;}
$('#track').innerHTML=ORIGINS.map((o,i)=>`<article class="ori" style="--o1:${o.o1};--o2:${o.o2}">${topo(i)}
  <div class="top mono"><span>0${i+1} / 05</span><span>${o.h}</span></div>${radar(o.rad)}
  <div><h3>${o.c}<span class="serif">${o.r}</span></h3>
  <div class="facts mono"><div><span>Altitude</span>${o.alt}</div><div><span>Process</span>${o.p}</div><div><span>Varietal</span>${o.v}</div><div><span>Harvest</span>${o.h}</div></div>
  <div class="notes">${o.notes.map(n=>`<i>${n}</i>`).join('')}</div></div></article>`).join('')+
  `<div class="ori-end"><p>Tasted, scored and roasted <span class="acc">right here</span> — never more than seven days before it reaches your cup.</p><a class="btn ghost" href="#reserve" style="align-self:flex-start">Book a cupping <span class="arr">→</span></a></div>`;

/* ================= labels (exploded view) ================= */
const LBL=[
  {part:'garnish',r:.34,t:'Single-origin beans',s:'Huila, Colombia · Medium'},
  {part:'foam',r:.58,t:'Rosetta pour',s:'Free-poured · 4mm foam'},
  {part:'milk',r:.55,t:'Velvet microfoam',s:'62°C · whole or oat'},
  {part:'shot',r:.45,t:'Double ristretto',s:'18g → 36ml · 27s'},
  {part:'cup',r:.63,t:'Hand-thrown stoneware',s:'Pre-heated · 240ml'},
  {part:'saucer',r:1.02,t:'Porcelain saucer',s:'Kiln-fired · 1280°C'},
];
const lsvg=$('#lsvg'), lblLayer=$('#labels');
LBL.forEach(l=>{l.el=document.createElement('div');l.el.className='lbl';l.el.innerHTML=`<b>${l.t}</b><span>${l.s}</span>`;lblLayer.appendChild(l.el);
  l.line=document.createElementNS('http://www.w3.org/2000/svg','path');l.line.setAttribute('fill','none');l.line.setAttribute('stroke-width','1');lsvg.appendChild(l.line);
  l.dot=document.createElementNS('http://www.w3.org/2000/svg','circle');l.dot.setAttribute('r','3.5');lsvg.appendChild(l.dot);});

/* ================= theme + nav ================= */
const SECS=$$('main > section');
const rootEl=document.documentElement;
let curSec=null, themeA=new THREE.Color(THEMES.hero.a), themeB=new THREE.Color(THEMES.hero.b);
function applyTheme(name){const t=THEMES[name]||THEMES.hero;rootEl.style.setProperty('--bg',t.bg);rootEl.style.setProperty('--a',t.a);rootEl.style.setProperty('--b',t.b);themeA.set(t.a);themeB.set(t.b);
  $('meta[name="theme-color"]')?.setAttribute('content',t.bg);}
const navMap={hero:'#hero',layers:'#layers',lineup:'#lineup',builder:'#builder',roast:'#roast',numbers:'#roast',origins:'#origins',story:'#story',reserve:'#reserve'};
$('#menuBtn').addEventListener('click',()=>$('#mnav').classList.toggle('on'));
$$('#mnav a').forEach(a=>a.addEventListener('click',()=>$('#mnav').classList.remove('on')));
$('#bag').addEventListener('click',()=>toast(bag.n?`${bag.n} item${bag.n>1?'s':''} in your bag · pickup in 6 min`:'Your bag is empty — try the line-up'));

/* reveal on view */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in');}),{threshold:0,rootMargin:'0px 0px -22% 0px'});
SECS.forEach(s=>{if(s.id!=='hero')io.observe(s);});
/* count-ups */
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cio.unobserve(e.target);const el=e.target,to=+el.dataset.count,t0=performance.now();
  (function st(n){const p=clamp((n-t0)/1400);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(st);})(t0);}),{threshold:.6});
$$('[data-count]').forEach(e=>cio.observe(e));

/* reserve form */
const fd=$('#fDate');const today=new Date();fd.min=today.toISOString().slice(0,10);fd.value=new Date(today.getTime()+864e5).toISOString().slice(0,10);
$('#form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);const d=new Date(f.get('d')+'T00:00');
  $('#ok').textContent=`✦ Table for ${f.get('g')} · ${d.toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})} at ${f.get('t')} — see you soon, ${String(f.get('n')).split(' ')[0]}.`;toast('Reservation held');});
$('#nl').addEventListener('submit',e=>{e.preventDefault();e.target.reset();toast('You\'re on the list');});

/* clock */
setInterval(()=>{const d=new Date();$('#clock').textContent=d.toTimeString().slice(0,8)+' · Local';},1000);

/* cursor */
const curDot=$('#cur'),curR=$('#curR');let mx=innerWidth/2,my=innerHeight/2,rx=mx,ry=my,nmx=0,nmy=0;
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;nmx=mx/innerWidth*2-1;nmy=my/innerHeight*2-1;});
function hookCursor(){$$('a,button,.card,.chip,input,select').forEach(el=>{if(el._h)return;el._h=1;el.addEventListener('mouseenter',()=>curR.classList.add('hov'));el.addEventListener('mouseleave',()=>curR.classList.remove('hov'));});}

/* ================= scroll helpers ================= */
const hero=$('#hero'),laySec=$('#layers'),roastSec=$('#roast'),oriSec=$('#origins'),track=$('#track');
function stickyProg(el){const r=el.getBoundingClientRect(),d=r.height-innerHeight;return d>0?clamp(-r.top/d):0;}
const steps=$$('#steps li');
const STAGES=[[25,'Charge','Green beans drop into a 200°C drum.'],[150,'Drying','Moisture leaves the bean. Grassy, hay-like aromas.'],[175,'Maillard','Sugars and amino acids turn golden — bread, caramel.'],[196,'First crack','Beans pop like popcorn. This is where flavour is born.'],[210,'Development','We stretch this 90 seconds for sweetness and body.'],[222,'Drop','Out to the cooling tray. Rested 72 hours before brewing.']];
let lastStage=-1, crackFired=false;

/* ================= state & loop ================= */
const S={scale:1,e:0,D:6.2,ox:0,oy:0,ty:.55,tilt:0,elev:.2,orbit:1,burst:0,vortex:0,size:1,camX:0};
const tmpV=new THREE.Vector3(),tmpS=new THREE.Vector3(),tmpE=new THREE.Euler(),tmpC=new THREE.Color();
let last=performance.now(),T=0,rendered=true;
const mat4=new THREE.Matrix4();

function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
  const vw=innerWidth,vh=innerHeight,wide=vw/vh>1.05;

  // current section
  let cur=SECS[0];for(const s of SECS){const r=s.getBoundingClientRect();if(r.top<=vh*.5&&r.bottom>vh*.5){cur=s;break;}}
  if(window.scrollY+vh>=document.documentElement.scrollHeight-4)cur=SECS[SECS.length-1];
  if(cur!==curSec){curSec=cur;applyTheme(cur.dataset.theme);$('#secName').innerHTML=`<i>//</i> ${cur.dataset.name}`;
    const href=navMap[cur.dataset.theme];$$('#links a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')===href));}
  const name=cur.dataset.theme;
  const docH=document.documentElement.scrollHeight-vh;$('#progBar').style.transform=`scaleX(${clamp(scrollY/docH)})`;

  const pH=stickyProg(hero),pL=stickyProg(laySec),pR=stickyProg(roastSec),pO=stickyProg(oriSec);
  hero.style.setProperty('--p',pH.toFixed(3));

  // layers UI
  if(name==='layers'){const tmp=Math.round(lerp(20,93,smooth(.04,.8,pL)));$('#lTemp').innerHTML=`${tmp}<sup>°C</sup>`;
    const si=Math.min(4,Math.floor(smooth(.05,.85,pL)*5));steps.forEach((li,i)=>li.classList.toggle('on',i<=si));}
  // roast UI
  const rTempV=lerp(25,224,smooth(.04,.9,pR));
  if(name==='roast'||name==='numbers'){
    $('#rTemp').innerHTML=`${Math.round(rTempV)}°<small>Bean temp · °C</small>`;$('#rTube').style.height=(clamp((rTempV-25)/205)*100)+'%';
    const secs=Math.round(pR*840);$('#rTime').textContent=`${String(Math.floor(secs/60)).padStart(2,'0')}:${String(secs%60).padStart(2,'0')}`;
    let si=0;STAGES.forEach((s,i)=>{if(rTempV>=s[0])si=i;});
    if(si!==lastStage){lastStage=si;$('#stName').textContent=STAGES[si][1];$('#stDesc').textContent=STAGES[si][2];
      $('#stName').animate([{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:500,easing:'cubic-bezier(.2,.8,.2,1)'});
      if(si===3&&!crackFired){crackFired=true;const c=$('#crack');c.classList.add('on');setTimeout(()=>c.classList.remove('on'),120);}
      if(si<3)crackFired=false;}
  }
  // origins horizontal
  const tw=track.scrollWidth-vw;track.style.transform=`translate3d(${-tw*smooth(.03,.97,pO)}px,0,0)`;

  // cursor
  if(!isTouch){rx=lerp(rx,mx,.18);ry=lerp(ry,my,.18);curDot.style.transform=`translate(${mx}px,${my}px) translate(-50%,-50%)`;curR.style.transform=`translate(${rx}px,${ry}px) translate(-50%,-50%)`;}

  if(!renderer)return;

  // ---- 3D targets ----
  const tanH=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
  const G={scale:0,e:0,D:6.2,ox:0,oy:0,ty:.55,tilt:0,elev:.2,orbit:0,burst:0,vortex:0,size:1};
  if(name==='hero'){
    G.scale=1;G.D=wide?6.2:10.5;const hh=tanH*G.D,hw=hh*camera.aspect;G.ox=wide?hw*.33:0;G.oy=wide?-.15:-hh*.66;G.orbit=1;G.burst=pH;G.elev=.38;
  }else if(name==='layers'){
    G.scale=1;G.e=smooth(.03,.42,pL);G.D=lerp(6.2,11,G.e)*(wide?1:1.3);const hh=tanH*G.D,hw=hh*camera.aspect;
    G.ty=.55+1.2*G.e;G.ox=wide?hw*.24:-hw*.3*G.e;G.oy=wide?0:hh*.2;G.tilt=.1*G.e;G.elev=.15;
  }else if(name==='builder'){
    G.scale=1;G.D=wide?5.6:8.6;const hh=tanH*G.D,hw=hh*camera.aspect;G.ox=wide?hw*.3:0;G.oy=wide?-.05:hh*.48;G.elev=.48;G.size=SIZES[sel.size].s;
  }else if(name==='roast'){G.vortex=1;G.D=7.5;G.elev=.12;G.ty=.3;}
  else if(name==='numbers'){G.D=7.5;G.ty=.3;}
  const k=3.2;
  for(const key in G)S[key]=damp(S[key],G[key],key==='e'?5:k,dt);
  pop=damp(pop,0,5,dt);popSpin=damp(popSpin,0,2.6,dt);

  // apply drink
  root.visible=S.scale>.01;
  root.position.set(S.ox,S.oy,0);root.scale.setScalar(Math.max(.001,S.scale*(1+pop*.08)));root.rotation.x=S.tilt+(isTouch?0:nmy*.05);
  drink.spin.scale.setScalar(S.size);
  drink.spin.rotation.y=-.62+Math.sin(T*.35)*.45*(1-S.e*.6)+(isTouch?0:nmx*.35)+popSpin;
  drink.spin.rotation.z=Math.sin(T*.5)*.02+S.burst*.12;
  drink.group.position.y=S.burst*.25+Math.sin(T*.9)*.03;
  drink.explode(S.e);
  if(drink.steam){drink.steam.material.uniforms.uTime.value=T;drink.steam.material.uniforms.uOp.value=(1-S.e)*(1-S.burst*.8);drink.steam.material.uniforms.uScale.value=vh;}

  // orbiters
  orbit.visible=S.orbit>.01;
  if(orbit.visible)for(const m of orbiters){const u=m.userData;const a=u.a0+T*u.spd;
    m.position.set(Math.cos(a)*u.r,u.y+Math.sin(T*.8+u.ph)*.07,Math.sin(a)*u.r).addScaledVector(u.dir,S.burst*4.2);
    m.rotation.x+=u.rs.x*dt*(.6+S.burst*3);m.rotation.y+=u.rs.y*dt*(.6+S.burst*3);m.scale.setScalar(u.bs*Math.max(.001,S.orbit));}

  // vortex
  roastG.visible=S.vortex>.01;
  if(roastG.visible){
    roastG.scale.setScalar(Math.max(.001,S.vortex));roastG.position.set(wide?tanH*S.D*camera.aspect*.3:0,.3,wide?-1.2:-2);roastG.rotation.y=T*.05;
    const heat=smooth(.0,.9,pR),sp=.35+heat*1.4;
    for(let i=0;i<NV;i++){const d=vData[i];d.a+=dt*d.s*sp*(1.6-d.r*.25);const y=d.y+Math.sin(T*1.2+d.ph)*.12;
      tmpV.set(Math.cos(d.a)*d.r,y,Math.sin(d.a)*d.r);tmpE.set(T*d.rx,T*d.ry,d.ph);mat4.makeRotationFromEuler(tmpE);mat4.scale(tmpS.setScalar(d.sc));mat4.setPosition(tmpV);vortex.setMatrixAt(i,mat4);
      rampColor(rTempV+d.c*60,tmpC);vortex.setColorAt(i,tmpC);}
    vortex.instanceMatrix.needsUpdate=true;if(vortex.instanceColor)vortex.instanceColor.needsUpdate=true;
    const fl=.75+Math.sin(T*13)*.12+Math.sin(T*7.3)*.1;fireA.intensity=(8+heat*26)*fl*S.vortex;fireB.intensity=(4+heat*14)*(1.6-fl)*S.vortex;
    eMat.uniforms.uTime.value=T;eMat.uniforms.uHeat.value=(.25+heat*.9)*S.vortex;eMat.uniforms.uScale.value=vh;
  }

  // lights follow theme
  lights.rim.color.lerp(themeA,.05);lights.fill.color.lerp(themeB,.05);

  // camera
  const camY=S.ty+S.D*Math.sin(S.elev),camZ=S.D*Math.cos(S.elev);
  camera.position.set((isTouch?0:nmx*.25),camY+(isTouch?0:-nmy*.15),camZ);camera.lookAt(0,S.ty,0);camera.updateMatrixWorld();

  // glow follows cup
  root.updateMatrixWorld();
  tmpV.set(0,.6+S.e*1.4,0).applyMatrix4(root.matrixWorld).project(camera);
  const gx=(tmpV.x*.5+.5)*vw,gy=(-tmpV.y*.5+.5)*vh;
  const glow=$('#glow');glow.style.transform=`translate(${gx}px,${gy}px) translate(-50%,-50%) scale(${.5+S.scale*.5+S.vortex*.6})`;glow.style.opacity=(.35+S.scale*.45+S.vortex*.5).toFixed(2);

  // labels
  const showL=name==='layers'&&S.e>.25&&S.scale>.5;
  lblLayer.style.display=showL?'block':'none';
  if(showL){
    const colX=0, acc=getComputedStyle(rootEl).getPropertyValue('--a');
    LBL.forEach((l,i)=>{
      const y=drink.yOf(l.part,S.e);
      tmpV.set(l.r*S.size,y*S.size,0).applyMatrix4(root.matrixWorld).project(camera);
      const ax=(tmpV.x*.5+.5)*vw,ay=(-tmpV.y*.5+.5)*vh;
      const op=smooth(.5+i*.06,.72+i*.06,S.e);
      const lw=l.el.offsetWidth||160;
      let lx=Math.max(ax+(wide?110:28),colX);lx=Math.min(lx,vw-lw-(wide?40:12));
      l.el.style.opacity=op;l.el.style.transform=`translate(${lx}px,${ay-10}px)`;
      l.line.setAttribute('d',`M${ax} ${ay} L${ax+16} ${ay} L${lx-10} ${ay}`);l.line.setAttribute('stroke',acc);l.line.style.opacity=op*.8;
      l.dot.setAttribute('cx',ax);l.dot.setAttribute('cy',ay);l.dot.setAttribute('fill',acc);l.dot.style.opacity=op;
    });
  }

  if(root.visible||roastG.visible){renderer.render(scene,camera);rendered=true;}
  else if(rendered){renderer.clear();rendered=false;}
}

addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer&&renderer.setSize(innerWidth,innerHeight,false);});

/* ================= boot ================= */
renderOpts();summary();
setLoad(60);
setTimeout(()=>{
  let imgs=[];try{imgs=buildThumbs();}catch(e){console.warn(e);}
  buildGrid(imgs);hookCursor();setLoad(88);
  if(renderer){renderer.compile(scene,camera);}
  (document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{setLoad(100);});
  requestAnimationFrame(frame);
},60);
