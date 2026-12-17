// 3D wellbore viewer (Three.js). Educational: tube radii are exaggerated for visibility; depth and offsets use one true scale.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {sampleWell,pointAtMd,toScene,extents,dlsColourValue,defaultFormations} from './well-data.mjs';

const heat=t=>{const c=new THREE.Color();c.setHSL((1-t)*.38,.85,.5);return c;};
export function createWellViewer(container){
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.shadowMap.enabled=true;
 container.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','Interactive 3D wellbore. Drag to orbit, scroll to zoom.');
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x0e1a26);
 scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;
 const sun=new THREE.DirectionalLight(0xffffff,2);sun.position.set(30,60,40);scene.add(sun,new THREE.AmbientLight(0x8899aa,.5));
 const camera=new THREE.PerspectiveCamera(45,1,.1,2000),controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;
 const root=new THREE.Group();scene.add(root);
 let state=null,bit=null;
 function clear(){while(root.children.length){const o=root.children.pop();o.traverse(x=>{x.geometry?.dispose();if(x.material)[].concat(x.material).forEach(m=>m.dispose());});}}
 function tube(points,radius,material,colors){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'centripetal');
  const segs=Math.min(points.length*2,2400),g=new THREE.TubeGeometry(curve,segs,radius,12,false);
  if(colors){const pos=g.attributes.position,col=new Float32Array(pos.count*3),ring=13;
   for(let i=0;i<pos.count;i++){const s=Math.floor(i/ring)/segs,c=colors[Math.min(colors.length-1,Math.round(s*(colors.length-1)))];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
   g.setAttribute('color',new THREE.BufferAttribute(col,3));}
  const m=new THREE.Mesh(g,material);m.castShadow=true;return m;}
 function setWell(stations,o={}){
  clear();const pts=sampleWell(stations),ext=extents(pts),span=Math.max(ext.size[0],ext.size[1],ext.size[2],5);
  const r=span*.006,sceneP=pts.map(p=>toScene(p));
  const colours=pts.map(p=>heat(dlsColourValue(p.dls)));
  const wellMat=new THREE.MeshStandardMaterial({color:o.colourByDls?0xffffff:0x2fd0d4,vertexColors:!!o.colourByDls,roughness:.35,metalness:.5});
  root.add(tube(sceneP,r,wellMat,o.colourByDls?colours:null));
  const maxTvd=Math.max(...pts.map(p=>p.tvd));
  for(const c of o.casing||[]){const sub=pts.filter(p=>p.md<=c.shoeMd);if(sub.length<2)continue;
   root.add(tube(sub.map(p=>toScene(p)),r*(1.2+c.od/13.375*1.2),new THREE.MeshStandardMaterial({color:0xb0b7bd,roughness:.4,metalness:.9,transparent:true,opacity:.35}),null));
   const e=toScene(sub[sub.length-1]),shoe=new THREE.Mesh(new THREE.SphereGeometry(r*2.2,16,12),new THREE.MeshStandardMaterial({color:0xe0a21b}));shoe.position.set(...e);root.add(shoe);}
  if(o.showFormations!==false){const f=o.formations||defaultFormations(maxTvd),w=span*1.4,cx=(ext.min[0]+ext.max[0])/2,cz=(ext.min[2]+ext.max[2])/2;
   const pal=[0x8a7d5a,0x5d6670,0xc9a36b,0x7f8f8a,0x9a5a43];
   f.forEach((l,i)=>{const h=(l.baseTvd-l.topTvd)/100,m=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),new THREE.MeshStandardMaterial({color:pal[i%pal.length],transparent:true,opacity:.14,depthWrite:false}));
    m.position.set(cx,-(l.topTvd/100)-h/2,cz);root.add(m);
    const edge=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),new THREE.LineBasicMaterial({color:pal[i%pal.length],transparent:true,opacity:.5}));edge.position.copy(m.position);root.add(edge);});}
  const grid=new THREE.GridHelper(span*1.6,16,0x3b5568,0x24384a);grid.position.set((ext.min[0]+ext.max[0])/2,0,(ext.min[2]+ext.max[2])/2);root.add(grid);
  bit=new THREE.Group();const cone=new THREE.Mesh(new THREE.ConeGeometry(r*3,r*8,16),new THREE.MeshStandardMaterial({color:0xe0a21b,metalness:.8,roughness:.3}));cone.rotation.x=Math.PI;bit.add(cone);root.add(bit);
  state={stations,pts,span,ext,r,bhaLen:o.bhaLength||0};
  const c=new THREE.Vector3((ext.min[0]+ext.max[0])/2,(ext.min[1]+ext.max[1])/2,(ext.min[2]+ext.max[2])/2);
  controls.target.copy(c);camera.position.set(c.x+span*1.3,c.y+span*.5,c.z+span*1.6);controls.update();setMd(stations[stations.length-1].md);}
 function setMd(md){if(!state)return null;const p=pointAtMd(state.stations,Math.max(state.stations[0].md,Math.min(md,state.stations[state.stations.length-1].md)));
  bit.position.set(...toScene(p));const ahead=pointAtMd(state.stations,Math.min(p.md+1,state.stations[state.stations.length-1].md)),back=pointAtMd(state.stations,Math.max(p.md-1,state.stations[0].md));
  const dir=new THREE.Vector3(...toScene(ahead)).sub(new THREE.Vector3(...toScene(back)));if(dir.lengthSq()>0)bit.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),dir.normalize());return p;}
 function resize(){const w=container.clientWidth,h=container.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
 new ResizeObserver(resize).observe(container);resize();
 let on=true;(function loop(){if(!on)return;requestAnimationFrame(loop);controls.update();renderer.render(scene,camera);})();
 return {setWell,setMd,dispose(){on=false;clear();renderer.dispose();}};
}
