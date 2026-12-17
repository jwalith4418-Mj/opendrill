// Procedural 3D land rig built with Three.js (physically based materials, shadows, image-based lighting).
// Educational and generic: not a model of any manufacturer's rig and not to scale for engineering use.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {equipment,byId} from './rig-data.mjs';

const mat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.55,metalness:.6,...o});
const M={
 steel:mat(0x8a929a,{roughness:.45}),dark:mat(0x2b3138,{roughness:.6}),
 red:mat(0xb3261e,{roughness:.5,metalness:.35}),yellow:mat(0xe0a21b,{roughness:.5,metalness:.3}),
 blue:mat(0x1f5f8b,{roughness:.5,metalness:.4}),white:mat(0xdfe5e8,{roughness:.6,metalness:.2}),
 pipe:mat(0xa9b0b7,{roughness:.35,metalness:.85}),rubber:mat(0x15181b,{roughness:.9,metalness:0}),
 ground:new THREE.MeshStandardMaterial({color:0x6d6a60,roughness:1,metalness:0}),
 deck:mat(0x555d65,{roughness:.7,metalness:.5})
};
const box=(w,h,d,m,x=0,y=0,z=0,p)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;(p||null)?.add(o);return o;};
const cyl=(rt,rb,h,m,x=0,y=0,z=0,p,seg=24)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p?.add(o);return o;};
function beam(a,b,r,m,p){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),len=va.distanceTo(vb);
 const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,8),m);o.position.copy(va.clone().add(vb).multiplyScalar(.5));
 o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),vb.clone().sub(va).normalize());o.castShadow=true;p.add(o);return o;}

function buildDerrick(g){
 const h=38,b=4.2,t=1.6,legs=[[-1,-1],[1,-1],[1,1],[-1,1]];
 const at=(sx,sz,y)=>{const k=1-(y/h)*(1-t/b);return [sx*b/2*k,y+6,sz*b/2*k];};
 for(const [sx,sz] of legs)beam(at(sx,sz,0),at(sx,sz,h),.16,M.red,g);
 const levels=10;
 for(let i=0;i<levels;i++){const y0=i*h/levels,y1=(i+1)*h/levels;
  for(let k=0;k<4;k++){const [ax,az]=legs[k],[bx,bz]=legs[(k+1)%4];
   beam(at(ax,az,y0),at(bx,bz,y0),.06,M.red,g);
   beam(at(ax,az,y0),at(bx,bz,y1),.05,M.yellow,g);beam(at(ax,az,y1),at(bx,bz,y0),.05,M.yellow,g);}}
 return g;
}
function buildRig(){
 const rig=new THREE.Group(),nodes={};
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),M.ground);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;rig.add(ground);
 // Pad and substructure
 box(46,.4,30,mat(0x8c8a80,{roughness:1,metalness:0}),2,.2,0,rig);
 const sub=new THREE.Group();rig.add(sub);
 for(const sx of [-1,1])for(const sz of [-1,1]){box(.9,5.6,.9,M.blue,sx*6.5,3,sz*5.5,sub);box(.5,.5,11,M.blue,sx*6.5,1.2,0,sub);}
 for(const sz of [-1,1]){box(13,.5,.5,M.blue,0,1.2,sz*5.5,sub);box(13,.5,.5,M.blue,0,5.3,sz*5.5,sub);}
 for(const sx of [-1,1])box(.5,.5,11,M.blue,sx*6.5,5.3,0,sub);
 box(15,.5,13,M.deck,0,6,0,sub);cyl(1.3,1.3,.3,M.dark,0,.5,0,sub,24);
 // Derrick
 const der=new THREE.Group();buildDerrick(der);rig.add(der);nodes.derrick=der;
 // Crown block
 const crown=new THREE.Group();crown.position.set(0,45,0);box(3.4,1.4,2.6,M.dark,0,0,0,crown);
 for(let i=-1;i<=1;i++)cyl(.7,.7,.35,M.steel,i*.9,1.1,0,crown).rotation.z=Math.PI/2;rig.add(crown);nodes.crown=crown;
 // Travelling block + top drive
 const tb=new THREE.Group();tb.position.set(0,26,0);box(2.4,2.4,1.6,M.yellow,0,0,0,tb);cyl(.15,.15,3.5,M.steel,0,2.6,0,tb);rig.add(tb);nodes.travelling=tb;
 const td=new THREE.Group();td.position.set(0,19.5,0);box(2.2,3.4,2.2,M.blue,0,0,0,td);cyl(.5,.5,1.4,M.dark,0,-2.2,0,td);cyl(.5,.5,6,M.dark,0,-4.8,0,td);rig.add(td);nodes.topdrive=td;
 // Drill string in the hole
 cyl(.17,.17,19,M.pipe,0,-3.5+6,0,rig,16);
 // Rotary table
 const rt=new THREE.Group();rt.position.set(0,6.4,0);cyl(1.5,1.5,.6,M.dark,0,0,0,rt,32);cyl(.7,.7,.7,M.steel,0,.3,0,rt,24);rig.add(rt);nodes.rotary=rt;
 // Setback / racked stands
 const sb=new THREE.Group();sb.position.set(3.5,6.5,-1.5);
 for(let i=0;i<5;i++)for(let j=0;j<3;j++)cyl(.1,.1,26,M.pipe,i*.35,13,j*.35,sb,10);box(2.2,.2,1.5,M.dark,.7,.1,.35,sb);rig.add(sb);nodes.pipe=sb;
 // Drawworks house
 const dw=new THREE.Group();dw.position.set(-9,0,6);box(8,4.2,6,M.white,0,2.3,0,dw);cyl(1.2,1.2,3,M.steel,0,2.4,0,dw).rotation.z=Math.PI/2;box(8.2,.3,6.2,M.dark,0,4.5,0,dw);rig.add(dw);nodes.drawworks=dw;
 // Mud pumps
 const pm=new THREE.Group();pm.position.set(14,0,-4);
 for(let i=0;i<2;i++){const p=new THREE.Group();p.position.set(0,0,i*5);box(6,2.6,2.4,M.red,0,1.5,0,p);for(let k=0;k<3;k++)cyl(.3,.3,2.4,M.steel,-1.8+k*1.8,1.6,1.4,p).rotation.x=Math.PI/2;pm.add(p);}rig.add(pm);nodes.pumps=pm;
 // Mud tanks and shaker
 const tk=new THREE.Group();tk.position.set(16,0,6);
 for(let i=0;i<3;i++)box(4,2.6,10,M.white,i*4.2,1.5,0,tk);box(2.4,1.2,3,M.dark,-3,2.8,0,tk);
 for(let i=0;i<3;i++)box(4.1,.15,10.1,M.deck,i*4.2,2.9,0,tk);rig.add(tk);nodes.tanks=tk;
 // BOP stack below the floor (in the cellar)
 const bop=new THREE.Group();bop.position.set(0,1.0,0);
 box(1.8,.6,1.8,M.steel,0,-.6,0,bop);box(2.6,1.2,1.2,M.red,0,.3,0,bop);box(2.6,1.2,1.2,M.red,0,1.5,0,bop);cyl(.95,1.1,1.4,M.blue,0,2.8,0,bop,24);rig.add(bop);nodes.bop=bop;
 // Generators / electrical house
 const gn=new THREE.Group();gn.position.set(-16,0,-6);
 for(let i=0;i<3;i++){box(3.6,3.2,7,M.yellow,0,1.8,i*7.4,gn);cyl(.16,.16,2,M.dark,1.2,4.4,i*7.4,gn,8);}box(3.8,.3,22,M.dark,0,3.5,7.4,gn);rig.add(gn);nodes.generators=gn;
 // Stairs and railings hint
 const rail=mat(0xe0a21b,{roughness:.5,metalness:.3});
 for(let i=0;i<14;i++)box(.06,1,.06,rail,-6.8+i,6.9,5.9,rig);box(14,.06,.06,rail,0,7.4,5.9,rig);
 return {rig,nodes};
}

export function createRigViewer(container,{onSelect}={}){
 const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.outputColorSpace=THREE.SRGBColorSpace;
 container.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','Interactive 3D drilling rig. Drag to orbit, scroll to zoom, select equipment for details.');
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xb9d3e6);scene.fog=new THREE.Fog(0xb9d3e6,110,260);
 const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;
 const sun=new THREE.DirectionalLight(0xfff1d6,2.6);sun.position.set(40,60,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-45,right:45,top:55,bottom:-35,near:1,far:200});sun.shadow.bias=-.0004;scene.add(sun,new THREE.HemisphereLight(0xcfe6ff,0x6d6a60,.5));
 const camera=new THREE.PerspectiveCamera(45,1,.5,500);camera.position.set(48,24,58);
 const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,16,0);controls.enableDamping=true;controls.maxPolarAngle=Math.PI*.495;controls.minDistance=8;controls.maxDistance=140;
 const {rig,nodes}=buildRig();scene.add(rig);
 // Pickable proxies: each equipment id maps to its node
 const pickables=[];for(const e of equipment){const n=nodes[e.id];if(!n)continue;n.traverse(o=>{if(o.isMesh){o.userData.equipId=e.id;pickables.push(o);}});}
 const selectionBox=new THREE.Box3Helper(new THREE.Box3(),0x00d4d8);selectionBox.visible=false;scene.add(selectionBox);
 const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();let selected=null,down=null;
 function select(id,fly=true){selected=id;const n=id&&nodes[id];if(!n){selectionBox.visible=false;onSelect?.(null);return;}
  const bb=new THREE.Box3().setFromObject(n);selectionBox.box.copy(bb);selectionBox.visible=true;
  if(fly){const c=bb.getCenter(new THREE.Vector3()),s=bb.getSize(new THREE.Vector3()),r=Math.max(s.x,s.y,s.z,6);flyTo(c,r);}
  onSelect?.(byId(id));}
 let tween=null;function flyTo(target,r){const dir=camera.position.clone().sub(controls.target).normalize();
  tween={t:0,fromT:controls.target.clone(),toT:target.clone(),fromP:camera.position.clone(),toP:target.clone().add(dir.multiplyScalar(Math.min(Math.max(r*1.8,18),70)))};}
 renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});
 renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;
  const r=renderer.domElement.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(ptr,camera);
  const hit=ray.intersectObjects(pickables,false)[0];select(hit?hit.object.userData.equipId:null);});
 function resize(){const w=container.clientWidth,h=container.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
 new ResizeObserver(resize).observe(container);resize();
 const clock=new THREE.Clock();let running=true,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function frame(){if(!running)return;requestAnimationFrame(frame);const dt=clock.getDelta();
  if(tween){tween.t=Math.min(1,tween.t+dt*(reduce?10:1.6));const k=tween.t*tween.t*(3-2*tween.t);controls.target.lerpVectors(tween.fromT,tween.toT,k);camera.position.lerpVectors(tween.fromP,tween.toP,k);if(tween.t>=1)tween=null;}
  if(!reduce){const t=clock.elapsedTime;nodes.travelling.position.y=26+Math.sin(t*.35)*2.5;nodes.topdrive.position.y=nodes.travelling.position.y-6.5;}
  controls.update();renderer.render(scene,camera);}
 frame();
 return {select,reset(){select(null);flyTo(new THREE.Vector3(0,16,0),0);tween.toP=new THREE.Vector3(48,24,58);},dispose(){running=false;renderer.dispose();}};
}
