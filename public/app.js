import * as THREE from 'three';
import init, { Game } from './pkg/neon_coast.js';

const loading = document.querySelector('#loading');
await init();
const game = new Game();

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91c9d0);
scene.fog = new THREE.Fog(0x91c9d0, 95, 270);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, .1, 500);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.querySelector('#game').appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff7ff,0x536b55,2.0));
const sun = new THREE.DirectionalLight(0xffe2b4,2.4);
sun.position.set(-70,110,45); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);
const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(440,440),mat(0x4b987b));ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
const ocean=new THREE.Mesh(new THREE.PlaneGeometry(900,900),mat(0x287d99));ocean.rotation.x=-Math.PI/2;ocean.position.y=-.5;scene.add(ocean);
function slab(w,d,x,z,color,y=.02){const m=new THREE.Mesh(new THREE.BoxGeometry(w,.12,d),mat(color));m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m}
slab(380,24,0,0,0x343e43,.0);slab(24,380,0,0,0x343e43,.0);
for(let i=-160;i<=160;i+=20){slab(8,8,i,0,0xe7d7a4,.09);slab(8,8,0,i,0xe7d7a4,.09)}
let seed=90210;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
for(let gx=-8;gx<=8;gx++)for(let gz=-8;gz<=8;gz++){
 if(Math.abs(gx)<=1||Math.abs(gz)<=1)continue;
 const x=gx*19+(rand()-.5)*3,z=gz*19+(rand()-.5)*3;if(Math.abs(x)>175||Math.abs(z)>175)continue;
 const w=8+rand()*6,d=8+rand()*6,h=7+rand()*33,colors=[0xd9b58d,0xc8d4cf,0xd68b72,0x8aa9ad,0xe2d7b9,0x9c9caa];
 const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(colors[Math.floor(rand()*colors.length)]));b.position.set(x,h/2,z);b.castShadow=true;b.receiveShadow=true;scene.add(b);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.2,.35,d+.2),mat(0xeee0c4));roof.position.set(x,h+.12,z);scene.add(roof);
}
for(let i=0;i<70;i++){const x=(rand()-.5)*330,z=(rand()-.5)*330;if(Math.abs(x)<20&&Math.abs(z)<20)continue;
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.35,4,7),mat(0x8a6545));trunk.position.set(x,2,z);scene.add(trunk);
 const leaves=new THREE.Mesh(new THREE.SphereGeometry(2.2,7,5),mat(0x28764e));leaves.scale.set(1.4,.45,1.4);leaves.position.set(x,4.5,z);scene.add(leaves);
}
const avatar=new THREE.Group();
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.9,4,8),mat(0x263e59));body.position.y=1.25;body.castShadow=true;avatar.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.32,12,10),mat(0xc98f68));head.position.y=2.05;avatar.add(head);
const car=new THREE.Group();
const shell=new THREE.Mesh(new THREE.BoxGeometry(2.2,.75,4.1),mat(0xd84f55));shell.position.y=.85;shell.castShadow=true;car.add(shell);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.65,.75,1.9),mat(0x9fc4c8));cabin.position.set(0,1.55,-.15);car.add(cabin);
for(const x of [-.85,.85])for(const z of [-1.35,1.35]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,12),mat(0x202428));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.45,z);car.add(wheel)}
scene.add(avatar,car);car.visible=false;
const keys=new Set();
let mouseLocked=false;
const mouseHint=document.querySelector('#mouse-hint');
const canvas=renderer.domElement;
function requestMouseCapture(){
  if(!canvas.requestPointerLock || matchMedia('(pointer: coarse)').matches)return;
  try { const result=canvas.requestPointerLock(); if(result?.catch)result.catch(()=>{}); } catch {}
}
canvas.addEventListener('click',requestMouseCapture);
document.addEventListener('pointerlockchange',()=>{
  mouseLocked=document.pointerLockElement===canvas;
  mouseHint.classList.toggle('hidden',mouseLocked);
  mouseHint.textContent=mouseLocked?'':'CLICK GAME TO CAPTURE MOUSE · ESC TO RELEASE';
});
document.addEventListener('pointerlockerror',()=>{
  mouseHint.textContent='MOUSE CAPTURE UNAVAILABLE — USE A / D TO TURN';
});
document.addEventListener('mousemove',e=>{
  if(mouseLocked)game.look(-e.movementX*0.0026);
});
addEventListener('keydown',e=>{keys.add(e.key.toLowerCase());if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase()))e.preventDefault();if(e.key.toLowerCase()==='e')game.toggle_vehicle();if(e.key.toLowerCase()==='m')game.start_mission()});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
document.querySelectorAll('[data-key]').forEach(btn=>{const k=btn.dataset.key;btn.addEventListener('pointerdown',()=>keys.add(k));for(const ev of ['pointerup','pointerleave','pointercancel'])btn.addEventListener(ev,()=>keys.delete(k))});
document.querySelector('[data-action="vehicle"]').addEventListener('click',()=>game.toggle_vehicle());
const objective=document.querySelector('#objective'),detail=document.querySelector('#objective-detail');
let last=performance.now();
function frame(now){const dt=Math.min((now-last)/1000,.05);last=now;
 let f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0);
 let t=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
 if(keys.has('shift')&&!game.in_car)f*=1.5;
 game.update(f,t,dt);const x=game.x,z=game.z;
 const target=game.in_car?car:avatar;target.visible=true;(game.in_car?avatar:car).visible=false;
 target.position.set(x,0,z);target.rotation.y=game.heading;
 const camTarget=new THREE.Vector3(x,2,z),behind=new THREE.Vector3(-Math.sin(game.heading)*10,7.2,-Math.cos(game.heading)*10);
 camera.position.lerp(camTarget.clone().add(behind),.12);camera.lookAt(camTarget);
 document.querySelector('#mode').textContent=game.in_car?'DRIVING':'ON FOOT';
 document.querySelector('#speed').textContent=Math.round(Math.abs(game.speed)*3.6);
 document.querySelector('#alert').textContent=game.heat>.05?'★'.repeat(Math.max(1,Math.ceil(game.heat*3))):'—';
 if(game.mission===0){objective.textContent='Explore the coast';detail.textContent='Press M to begin the waterfront run.'}
 else if(game.mission===1){objective.textContent='Waterfront run';detail.textContent='Reach the waterfront plaza at the far side of downtown.'}
 else{objective.textContent='Objective complete';detail.textContent='Press M to replay the city run.'}
 renderer.render(scene,camera);requestAnimationFrame(frame);
}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
loading.remove();requestAnimationFrame(frame);
