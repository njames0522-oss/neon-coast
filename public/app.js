import * as THREE from 'three';
import init, { Game } from './pkg/neon_coast.js';

const loading = document.querySelector('#loading');
try { await init(); } catch (error) {
  console.error('Neon Coast could not start:', error);
  loading.textContent = 'GAME ENGINE FAILED TO LOAD — REFRESH THE PAGE OR CHECK GITHUB ACTIONS';
  loading.style.padding = '24px'; loading.style.textAlign = 'center';
  throw error;
}
const game = new Game();

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91c9d0);
scene.fog = new THREE.Fog(0x91c9d0, 95, 270);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, .1, 500);
const renderer = new THREE.WebGLRenderer({antialias:true});
let resolutionScale=1;
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
document.querySelector('#game').appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff7ff,0x536b55,2.0));
const sun = new THREE.DirectionalLight(0xffe2b4,2.4);
sun.position.set(-70,110,45); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-210; sun.shadow.camera.right=210; sun.shadow.camera.top=210; sun.shadow.camera.bottom=-210; sun.shadow.bias=-0.00025; scene.add(sun);
const mat=(color,roughness=.85,extra={})=>new THREE.MeshStandardMaterial({color,roughness,...extra});
const windowMat=mat(0x8ebbc1,.28,{metalness:.18});
const darkWindowMat=mat(0x263c43,.35,{metalness:.12});
const trimMat=mat(0xe8d9bd,.72);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(440,440),mat(0x4b987b));ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
const ocean=new THREE.Mesh(new THREE.PlaneGeometry(900,900),mat(0x287d99));ocean.rotation.x=-Math.PI/2;ocean.position.y=-.5;scene.add(ocean);

// Layered coastal scenery gives the horizon real distance and scale.
const mediumScenery=new THREE.Group();
const highScenery=new THREE.Group();
function addIsland(x,z,sx,sy,sz,color){
  const land=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),mat(color,.98));
  land.scale.set(sx,sy,sz);land.position.set(x,sy*.55-0.4,z);mediumScenery.add(land);
  const ridge=new THREE.Mesh(new THREE.ConeGeometry(sy*.9,sy*2.1,9),mat(0x526e68,.98));
  ridge.position.set(x+sx*.25,sy*.82,z);ridge.scale.z=sz/Math.max(sy*.9,1);mediumScenery.add(ridge);
}
addIsland(-265,-175,62,22,38,0x668b82);
addIsland(275,-80,78,28,46,0x66877c);
addIsland(-245,145,54,19,34,0x78958a);
addIsland(250,190,68,24,42,0x607f78);
for(let i=0;i<18;i++){
  const cloud=new THREE.Group();
  const cx=(i%6-2.5)*105+(Math.floor(i/6)%2)*30;
  const cz=(Math.floor(i/6)-1)*115-80;
  for(let j=0;j<4;j++){
    const puff=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({color:0xf0f5ef,transparent:true,opacity:.32,depthWrite:false}));
    puff.scale.set(8+((i+j)%3)*3,2.8,5+((i*2+j)%3)*2);puff.position.set((j-1.5)*7,(j%2)*1.5,Math.sin(j)*4);cloud.add(puff);
  }
  cloud.position.set(cx,58+(i%3)*8,cz);highScenery.add(cloud);
}
// Subtle coastal haze and distant cloud layers are quality-controlled below.
scene.add(mediumScenery,highScenery);
function slab(w,d,x,z,color,y=.02){const m=new THREE.Mesh(new THREE.BoxGeometry(w,.12,d),mat(color));m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m}
slab(380,24,0,0,0x343e43,.0);slab(24,380,0,0,0x343e43,.0);
// Raised concrete sidewalks, pale curb edges, and painted lane markings.
const sidewalkMat=mat(0xb8b5a7,.96),curbMat=mat(0xd6d0bd,.9),lineMat=mat(0xe8e3d2,.9),centerLineMat=mat(0xe5c45d,.85);
function surface(w,h,d,x,y,z,material){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);mesh.receiveShadow=true;scene.add(mesh);return mesh;}
for(const side of [-1,1]){
 surface(380,.22,4,0,.10,side*15,sidewalkMat);
 surface(4,.22,380,side*15,.10,0,sidewalkMat);
 surface(380,.18,.22,0,.13,side*12.9,curbMat);
 surface(.22,.18,380,side*12.9,.13,0,curbMat);
}
// Dashed yellow center lines and white lane-edge guides.
for(let p=-178;p<=178;p+=12){
 surface(5,.025,.16,p,.075,0,centerLineMat);
 surface(.16,.025,5,0,.075,p,centerLineMat);
}
for(const side of [-1,1]){
 surface(380,.025,.12,0,.075,side*10.5,lineMat);
 surface(.12,.025,380,side*10.5,.075,0,lineMat);
}
let seed=90210;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const buildingBounds=[];
for(let gx=-8;gx<=8;gx++)for(let gz=-8;gz<=8;gz++){
 if(Math.abs(gx)<=1||Math.abs(gz)<=1)continue;
 const x=gx*19+(rand()-.5)*3,z=gz*19+(rand()-.5)*3;if(Math.abs(x)>175||Math.abs(z)>175)continue;
 const w=8+rand()*6,d=8+rand()*6,h=7+rand()*33,colors=[0xd9b58d,0xc8d4cf,0xd68b72,0x8aa9ad,0xe2d7b9,0x9c9caa];
 const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(colors[Math.floor(rand()*colors.length)]));b.position.set(x,h/2,z);b.castShadow=true;b.receiveShadow=true;scene.add(b);
 buildingBounds.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
 const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.2,.35,d+.2),mat(0xeee0c4));roof.position.set(x,h+.12,z);scene.add(roof);
 // Repeating inset windows and facade trim make each block read as a real building.
 const floors=Math.max(2,Math.floor(h/4.2));
 const columns=Math.max(2,Math.floor(w/2.5));
 for(let floor=0;floor<floors;floor++)for(let col=0;col<columns;col++){
   const wy=2.1+floor*3.7,wx=x-w/2+1.25+col*((w-2.5)/Math.max(1,columns-1));
   for(const side of [-1,1]){
     const pane=new THREE.Mesh(new THREE.BoxGeometry(.92,1.45,.055),rand()>.18?windowMat:darkWindowMat);
     pane.position.set(wx,wy,z+side*(d/2+.035));scene.add(pane);
   }
   const pane2=new THREE.Mesh(new THREE.BoxGeometry(.055,1.45,.92),rand()>.18?windowMat:darkWindowMat);
   pane2.position.set(x+w/2+.035,wy,z-d/2+1.25+col*((d-2.5)/Math.max(1,columns-1)));scene.add(pane2);
 }
 const belt=new THREE.Mesh(new THREE.BoxGeometry(w+.12,.16,d+.12),trimMat);belt.position.set(x,Math.max(2.8,h*.55),z);scene.add(belt);
 // Small rooftop service equipment breaks up the repeated roof silhouettes.
 const roofUnit=new THREE.Mesh(new THREE.BoxGeometry(1.35,.8,1.1),mat(0x777e7c,.92));
 roofUnit.position.set(x+(rand()-.5)*w*.45,h+.68,z+(rand()-.5)*d*.45);roofUnit.castShadow=true;scene.add(roofUnit);
 if(rand()>.55){const aerial=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,2.2,6),mat(0x263238,.45,{metalness:.55}));aerial.position.set(x+w*.28,h+1.35,z-d*.25);scene.add(aerial);}
}
for(let i=0;i<70;i++){const x=(rand()-.5)*330,z=(rand()-.5)*330;if(Math.abs(x)<20&&Math.abs(z)<20)continue;
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.35,4,7),mat(0x8a6545));trunk.position.set(x,2,z);scene.add(trunk);
 const leaves=new THREE.Mesh(new THREE.SphereGeometry(2.2,10,8),mat(0x28764e));leaves.scale.set(1.4,.55,1.4);leaves.position.set(x,4.5,z);leaves.castShadow=true;scene.add(leaves);
}
// Street lamps and painted pedestrian crossings add scale and street detail.
const lampMat=mat(0x263238,.45,{metalness:.55});
const lampGlow=mat(0xffe4a8,.25,{emissive:0xffc76b,emissiveIntensity:.55});
for(let p=-150;p<=150;p+=30){
 for(const side of [-1,1]){
   const lx=p, lz=side*15;
   const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,6,8),lampMat);pole.position.set(lx,3,lz);pole.castShadow=true;scene.add(pole);
   const arm=new THREE.Mesh(new THREE.BoxGeometry(.9,.1,.1),lampMat);arm.position.set(lx+.35,5.8,lz);scene.add(arm);
   const bulb=new THREE.Mesh(new THREE.BoxGeometry(.42,.12,.32),lampGlow);bulb.position.set(lx+.72,5.72,lz);scene.add(bulb);
 }
}
const stripeMat=mat(0xe8e2ca,.9);
for(let i=-8;i<=8;i++){
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(1.1,.025,5.5),stripeMat);stripe.position.set(i*1.8,.09,13.5);scene.add(stripe);
 const stripe2=new THREE.Mesh(new THREE.BoxGeometry(5.5,.025,1.1),stripeMat);stripe2.position.set(13.5,.09,i*1.8);scene.add(stripe2);
}
// A complete stylized human character with separate limbs and a readable face.
const avatar=new THREE.Group();
const skinMat=mat(0xc98f68,.9),shirtMat=mat(0x263e59,.82),pantsMat=mat(0x303b49,.92);
const shoeMat=mat(0x20272d,.8),hairMat=mat(0x292321,.95),eyeMat=mat(0x171b20,.55);
function capsulePart(parent,radius,length,material,x,y,z){
 const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(radius,length,5,10),material);
 mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
const torso=capsulePart(avatar,.39,.56,shirtMat,0,1.28,0);
const neck=new THREE.Mesh(new THREE.CylinderGeometry(.13,.15,.22,10),skinMat);neck.position.y=1.76;avatar.add(neck);
const headGroup=new THREE.Group();headGroup.position.set(0,2.02,0);avatar.add(headGroup);
const head=new THREE.Mesh(new THREE.SphereGeometry(.29,18,14),skinMat);head.scale.set(.88,1.08,.9);head.castShadow=true;headGroup.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.295,16,10,0,Math.PI*2,0,Math.PI*.52),hairMat);hair.position.y=.075;hair.scale.set(.91,1.02,.94);headGroup.add(hair);
for(const side of [-1,1]){
 const ear=new THREE.Mesh(new THREE.SphereGeometry(.075,8,8),skinMat);ear.position.set(side*.265,-.015,0);headGroup.add(ear);
 const eye=new THREE.Mesh(new THREE.SphereGeometry(.027,8,8),eyeMat);eye.position.set(side*.09,.035,.251);headGroup.add(eye);
}
const nose=new THREE.Mesh(new THREE.SphereGeometry(.045,8,8),skinMat);nose.position.set(0,-.045,.27);headGroup.add(nose);
const armPivots=[],legPivots=[];
for(const side of [-1,1]){
 const shoulder=new THREE.Group();shoulder.position.set(side*.48,1.56,0);avatar.add(shoulder);armPivots.push(shoulder);
 capsulePart(shoulder,.145,.38,shirtMat,0,-.27,0);
 const elbow=new THREE.Group();elbow.position.y=-.52;shoulder.add(elbow);
 capsulePart(elbow,.115,.32,skinMat,0,-.23,0);
 const hand=new THREE.Mesh(new THREE.SphereGeometry(.12,9,8),skinMat);hand.position.y=-.48;elbow.add(hand);
 const hip=new THREE.Group();hip.position.set(side*.205,.91,0);avatar.add(hip);legPivots.push(hip);
 capsulePart(hip,.19,.43,pantsMat,0,-.28,0);
 const knee=new THREE.Group();knee.position.y=-.53;hip.add(knee);
 capsulePart(knee,.145,.34,pantsMat,0,-.22,0);
 const shoe=new THREE.Mesh(new THREE.BoxGeometry(.29,.16,.43),shoeMat);shoe.position.set(0,-.48,.075);shoe.castShadow=true;knee.add(shoe);
}
const belt=new THREE.Mesh(new THREE.CylinderGeometry(.29,.31,.12,12),mat(0x222b33,.8));belt.position.y=.91;avatar.add(belt);
const car=new THREE.Group();
const shell=new THREE.Mesh(new THREE.BoxGeometry(2.2,.75,4.1),mat(0xd84f55));shell.position.y=.85;shell.castShadow=true;car.add(shell);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.65,.75,1.9),mat(0x9fc4c8));cabin.position.set(0,1.55,-.15);car.add(cabin);
for(const x of [-.85,.85])for(const z of [-1.35,1.35]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,12),mat(0x202428));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.45,z);car.add(wheel)}
scene.add(avatar,car);car.visible=false;

// Ambient pedestrians and simple traffic give the city life.
const pedestrians=[];
for(let i=0;i<18;i++){
 const npc=new THREE.Group();
 const shirt=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.72,3,7),mat([0x416b83,0xb66e52,0x647c55,0x8a6a9e,0xc1a36c][i%5]));
 shirt.position.y=1.0;npc.add(shirt);
 const face=new THREE.Mesh(new THREE.SphereGeometry(.23,8,7),mat(0xc58c69));face.position.y=1.65;npc.add(face);
 npc.position.set((rand()-.5)*250,0,(rand()-.5)*250);npc.userData={angle:rand()*Math.PI*2,turnAt:0.8+rand()*2.5};scene.add(npc);pedestrians.push(npc);
}
const traffic=[];
for(let i=0;i<8;i++){
 const vehicle=new THREE.Group();
 const paint=mat([0xe0b84f,0x4d8b9c,0xd66d60,0xd6d9d2][i%4]);
 const base=new THREE.Mesh(new THREE.BoxGeometry(1.8,.7,3.4),paint);base.position.y=.65;vehicle.add(base);
 const glass=new THREE.Mesh(new THREE.BoxGeometry(1.35,.6,1.45),mat(0x8db5bd,.22,{metalness:.15}));glass.position.set(0,1.25,-.1);vehicle.add(glass);
 const wheels=[];
 for(const wx of [-.72,.72])for(const wz of [-1.12,1.12]){const tire=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.18,14),mat(0x202428));tire.rotation.z=Math.PI/2;tire.position.set(wx,.38,wz);vehicle.add(tire);wheels.push(tire);}
 const headlightMat=mat(0xfff1c9,.3,{emissive:0xffd98b,emissiveIntensity:.8});
 const tailMat=mat(0xb52f35,.35,{emissive:0x9d1820,emissiveIntensity:.45});
 for(const side of [-1,1]){
   const headlamp=new THREE.Mesh(new THREE.BoxGeometry(.34,.18,.08),headlightMat);headlamp.position.set(side*.58,.83,-1.72);vehicle.add(headlamp);
   const tailLamp=new THREE.Mesh(new THREE.BoxGeometry(.32,.2,.08),tailMat);tailLamp.position.set(side*.58,.78,1.72);vehicle.add(tailLamp);
 }
 const bumper=new THREE.Mesh(new THREE.BoxGeometry(1.88,.18,.12),lampMat);bumper.position.set(0,.52,1.72);vehicle.add(bumper);
 vehicle.userData={axis:i%2,dir:i%4<2?1:-1,lane:i%2===0?-5:5,offset:(i*43)%340-170,pace:9+(i%3)*2,wheels};
 scene.add(vehicle);traffic.push(vehicle);
}
const keys=new Set();
let isPlaying=false;
const titleScreen=document.querySelector('#title-screen');
const pauseScreen=document.querySelector('#pause-screen');
const controlsPanel=document.querySelector('#menu-controls');
const startButton=document.querySelector('#start-game');
const settingsPanel=document.querySelector('#settings-panel');
let settingsReturn='title';
let mouseSensitivity=0.0026;
let cameraDistance=11;
function applyGraphics(){
 const quality=document.querySelector('#quality-setting').value;
 const scale=Number(document.querySelector('#resolution-setting').value);
 const shadows=document.querySelector('#shadow-setting').value==='on';
 const fogEnabled=document.querySelector('#fog-setting').value==='on';
 const pixelCap=quality==='low'?1:quality==='high'?2:1.5;
 resolutionScale=scale;
 renderer.setPixelRatio(Math.min(devicePixelRatio*resolutionScale,pixelCap));
 renderer.shadowMap.enabled=shadows && quality!=='low';
 sun.castShadow=renderer.shadowMap.enabled;
 const shadowSize=quality==='high'?2048:quality==='medium'?1024:512;
 sun.shadow.mapSize.set(shadowSize,shadowSize);
 sun.intensity=quality==='high'?2.8:quality==='medium'?2.4:1.85;
 renderer.toneMappingExposure=quality==='high'?1.22:quality==='medium'?1.12:1.0;
 mediumScenery.visible=quality!=='low';
 highScenery.visible=quality==='high';
 const fogNear=quality==='low'?35:quality==='medium'?90:155;
 const fogFar=quality==='low'?145:quality==='medium'?285:470;
 scene.fog=fogEnabled?new THREE.Fog(0x91c9d0,fogNear,fogFar):null;
 camera.fov=Number(document.querySelector('#fov-setting').value);camera.updateProjectionMatrix();
 mouseSensitivity=Number(document.querySelector('#sensitivity-setting').value);
 cameraDistance=Number(document.querySelector('#camera-distance-setting').value);
 document.querySelector('#minimap').classList.toggle('ui-hidden',document.querySelector('#minimap-setting').value==='hide');
 document.querySelectorAll('.brand,.mission,.hud,.help').forEach(el=>el.classList.toggle('ui-hidden',document.querySelector('#hud-setting').value==='hide'));
 const note=document.querySelector('.settings-note');
 if(note)note.textContent=quality==='low'?'LOW: shorter view distance, simpler lighting and no distant scenery for smoother play.':quality==='high'?'HIGH: longest view distance, layered islands and clouds, sharper shadows and brighter lighting.':'MEDIUM: balanced view distance, distant coastal islands and balanced shadows.';
}
function openSettings(from){settingsReturn=from;titleScreen.classList.add('hidden');pauseScreen.classList.add('hidden');settingsPanel.classList.remove('hidden');}
document.querySelector('#open-settings').addEventListener('click',()=>openSettings('title'));
document.querySelector('#open-settings-pause').addEventListener('click',()=>openSettings('pause'));
document.querySelector('#close-settings').addEventListener('click',()=>{settingsPanel.classList.add('hidden');(settingsReturn==='pause'?pauseScreen:titleScreen).classList.remove('hidden');});
for(const id of ['quality-setting','resolution-setting','shadow-setting','fog-setting','fov-setting','sensitivity-setting','invert-y-setting','camera-distance-setting','minimap-setting','hud-setting'])document.querySelector('#'+id).addEventListener('change',applyGraphics);
applyGraphics();
function beginGame(){
  isPlaying=true;titleScreen.classList.add('hidden');pauseScreen.classList.add('hidden');
  requestMouseCapture();
}
function pauseGame(){
  if(!isPlaying)return;
  isPlaying=false;pauseScreen.classList.remove('hidden');keys.clear();
}
startButton.addEventListener('click',beginGame);
document.querySelector('#show-controls').addEventListener('click',()=>controlsPanel.classList.toggle('hidden'));
document.querySelector('#resume-game').addEventListener('click',()=>{
  pauseScreen.classList.add('hidden');isPlaying=true;requestMouseCapture();
});
document.querySelector('#main-menu').addEventListener('click',()=>{
  pauseScreen.classList.add('hidden');titleScreen.classList.remove('hidden');isPlaying=false;keys.clear();
});
let mouseLocked=false;
let cameraPitch=0.42;
const mouseHint=document.querySelector('#mouse-hint');
const canvas=renderer.domElement;
function requestMouseCapture(){
  if(!canvas.requestPointerLock || matchMedia('(pointer: coarse)').matches)return;
  try { const result=canvas.requestPointerLock(); if(result?.catch)result.catch(()=>{}); } catch {}
}
canvas.addEventListener('click',requestMouseCapture);
document.addEventListener('pointerlockchange',()=>{
  const wasLocked=mouseLocked;
  mouseLocked=document.pointerLockElement===canvas;
  if(wasLocked&&!mouseLocked&&isPlaying)pauseGame();
  mouseHint.classList.toggle('hidden',mouseLocked);
  mouseHint.textContent=mouseLocked?'':'CLICK GAME TO CAPTURE MOUSE · ESC TO RELEASE';
});
document.addEventListener('pointerlockerror',()=>{
  mouseHint.textContent='MOUSE CAPTURE UNAVAILABLE — USE A / D TO TURN';
});
document.addEventListener('mousemove',e=>{
  if(mouseLocked){game.look(-e.movementX*mouseSensitivity);const verticalSign=document.querySelector('#invert-y-setting').value==='invert'?-1:1;cameraPitch=Math.max(-0.18,Math.min(1.0,cameraPitch+e.movementY*mouseSensitivity*verticalSign));}
});
let jumpVelocity=0,jumpHeight=0;
function tryJump(){if(isPlaying&&!game.in_car&&jumpHeight<=0.001&&jumpVelocity<=0)jumpVelocity=8.2;}
addEventListener('keydown',e=>{const key=e.key.toLowerCase();keys.add(key);if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(key))e.preventDefault();if(key===' '||key==='j')tryJump();if(key==='e')game.toggle_vehicle();if(key==='m')game.start_mission()});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
document.querySelectorAll('[data-key]').forEach(btn=>{const k=btn.dataset.key;btn.addEventListener('pointerdown',()=>keys.add(k));for(const ev of ['pointerup','pointerleave','pointercancel'])btn.addEventListener(ev,()=>keys.delete(k))});
document.querySelector('[data-action="vehicle"]').addEventListener('click',()=>game.toggle_vehicle());
document.querySelector('[data-action="jump"]').addEventListener('click',tryJump);
const objective=document.querySelector('#objective'),detail=document.querySelector('#objective-detail');
let last=performance.now();
function frame(now){const dt=Math.min((now-last)/1000,.05);last=now;
 if(!isPlaying){renderer.render(scene,camera);requestAnimationFrame(frame);return;}
 let f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0);
 let t=(keys.has('a')||keys.has('arrowleft')?1:0)-(keys.has('d')||keys.has('arrowright')?1:0);
 if(keys.has('shift')&&!game.in_car)f*=1.5;
 const oldX=game.x,oldZ=game.z;
 game.update(f,t,dt);
 const proposedX=game.x,proposedZ=game.z;
 const radius=game.in_car?1.35:.62;
 const blocked=(px,pz)=>buildingBounds.some(b=>px+radius>b.minX&&px-radius<b.maxX&&pz+radius>b.minZ&&pz-radius<b.maxZ);
 // Resolve one axis at a time, rechecking the combined position to prevent diagonal corner clipping.
 let resolvedX=oldX,resolvedZ=oldZ,collided=false;
 if(!blocked(proposedX,oldZ))resolvedX=proposedX;else collided=true;
 if(!blocked(resolvedX,proposedZ))resolvedZ=proposedZ;else collided=true;
 if(collided){game.set_position(resolvedX,resolvedZ);game.stop();}
 if(!game.in_car){
   if(jumpVelocity!==0||jumpHeight>0){
     jumpVelocity-=20*dt;
     jumpHeight+=jumpVelocity*dt;
     if(jumpHeight<=0){jumpHeight=0;jumpVelocity=0;}
   }
 }else{jumpHeight=0;jumpVelocity=0;}
 const x=game.x,z=game.z;
 const walking=!game.in_car&&Math.abs(f)>.01;
 const walkPhase=now*.009*(Math.abs(f)>0?Math.sign(f):1);
 const stride=walking?Math.sin(walkPhase)*.48:0;
 for(let i=0;i<2;i++){
   armPivots[i].rotation.x=walking?-stride*(i===0?1:-1)*.85:0;
   legPivots[i].rotation.x=walking?stride*(i===0?-1:1):0;
 }
 torso.rotation.z=walking?Math.sin(walkPhase*2)*.025:0;
 headGroup.rotation.y=mouseLocked?0:Math.sin(now*.0007)*.035;
 for(const npc of pedestrians){
   npc.userData.turnAt-=dt;
   if(npc.userData.turnAt<=0){npc.userData.angle+=(rand()-.5)*1.7;npc.userData.turnAt=1+rand()*3;}
   npc.position.x+=Math.sin(npc.userData.angle)*1.25*dt;
   npc.position.z+=Math.cos(npc.userData.angle)*1.25*dt;
   if(Math.abs(npc.position.x)>165||Math.abs(npc.position.z)>165)npc.userData.angle+=Math.PI;
   npc.rotation.y=npc.userData.angle;
 }
 for(const v of traffic){
   for(const wheel of v.userData.wheels)wheel.rotation.x+=v.userData.dir*v.userData.pace*dt/.32;
   v.userData.offset+=v.userData.dir*v.userData.pace*dt;
   if(v.userData.offset>175)v.userData.offset=-175;
   if(v.userData.offset< -175)v.userData.offset=175;
   if(v.userData.axis===0){v.position.set(v.userData.offset,0,v.userData.lane);v.rotation.y=v.userData.dir>0?Math.PI/2:-Math.PI/2;}
   else{v.position.set(v.userData.lane,0,v.userData.offset);v.rotation.y=v.userData.dir>0?0:Math.PI;}
 }
 const target=game.in_car?car:avatar;target.visible=true;(game.in_car?avatar:car).visible=false;
 target.position.set(x,jumpHeight,z);target.rotation.y=game.heading;
 const camTarget=new THREE.Vector3(x,2.1,z),horizontal=Math.cos(cameraPitch)*cameraDistance,behind=new THREE.Vector3(-Math.sin(game.heading)*horizontal,Math.sin(cameraPitch)*cameraDistance,-Math.cos(game.heading)*horizontal);
 camera.position.lerp(camTarget.clone().add(behind),1-Math.pow(.001,dt));camera.lookAt(camTarget);
 document.querySelector('#mode').textContent=game.in_car?'DRIVING':'ON FOOT';
 document.querySelector('#speed').textContent=Math.round(Math.abs(game.speed)*3.6);
 document.querySelector('#alert').textContent=game.heat>.05?'★'.repeat(Math.max(1,Math.ceil(game.heat*3))):'—';
 if(game.mission===0){objective.textContent='Explore the coast';detail.textContent='Press M to begin the waterfront run.'}
 else if(game.mission===1){objective.textContent='Waterfront run';detail.textContent='Reach the waterfront plaza at the far side of downtown.'}
 else{objective.textContent='Objective complete';detail.textContent='Press M to replay the city run.'}
 renderer.render(scene,camera);
 const map=document.querySelector('#minimap'),ctx=map.getContext('2d');
 ctx.clearRect(0,0,180,180);ctx.fillStyle='#102a32';ctx.fillRect(0,0,180,180);
 ctx.fillStyle='#53656a';ctx.fillRect(0,78,180,24);ctx.fillRect(78,0,24,180);
 ctx.fillStyle='#d2c29b';
 for(let gx=-140;gx<=140;gx+=38)for(let gz=-140;gz<=140;gz+=38){
   if(Math.abs(gx)<20||Math.abs(gz)<20)continue;
   const mx=90+gx*.42,mz=90+gz*.42;ctx.fillRect(mx-3,mz-3,6,6);
 }
 ctx.fillStyle='#e2b45a';for(const v of traffic){const mx=90+v.position.x*.42,mz=90+v.position.z*.42;ctx.fillRect(mx-2,mz-2,4,4)}
 ctx.fillStyle='#5ce3c5';ctx.beginPath();ctx.arc(90+x*.42,90+z*.42,4,0,Math.PI*2);ctx.fill();
 renderer.render(scene,camera);requestAnimationFrame(frame);
}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
loading.remove();requestAnimationFrame(frame);
