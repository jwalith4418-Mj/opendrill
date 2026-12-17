export const descriptions={
 vertical:'A vertical well extends approximately downward from the surface.',
 directional:'A directional well changes inclination and azimuth to reach a laterally offset target.',
 horizontal:'A horizontal well turns from a downward path into an approximately horizontal section within the target interval.',
 multilateral:'A multilateral well has multiple wellbore branches connected to a main bore.'
};
const P=(x,y,z)=>[x,y,z];
export function wellPaths(type){
 const main=[P(-1.6,0,0),P(-1.6,0,-.65)];
 if(type==='vertical')return [[...main,P(-1.6,0,-3.3)]];
 if(type==='directional')return [[...main,P(-1.5,.05,-1.1),P(-1.2,.12,-1.55),P(-.6,.3,-2.25),P(.5,.6,-3.0)]];
 const curve=[...main];
 for(let i=1;i<=18;i++){const t=i/18*Math.PI/2;curve.push(P(-1.6+1.45*(1-Math.cos(t)),.12*Math.sin(t),-.65-2.25*Math.sin(t)));}
 curve.push(P(1.8,.12,-2.9));
 if(type==='horizontal')return [curve];
 if(type==='multilateral')return [curve,[curve[15],P(.2,.6,-2.76),P(.9,1.1,-2.85),P(1.8,1.25,-2.9)]];
 throw Error('Unknown well type');
}
export function projection(azimuth,elevation,zoom,width,height){
 const a=azimuth*Math.PI/180,b=elevation*Math.PI/180,s=Math.min(width/7.5,height/6.4)*zoom/100;
 return ([x,y,z])=>{const u=Math.cos(a)*x-Math.sin(a)*y,v=Math.sin(a)*x+Math.cos(a)*y,h=z+1.45;
 return [width/2+s*u,height/2-s*(h*Math.cos(b)-v*Math.sin(b)),v*Math.cos(b)+h*Math.sin(b)];};
}
function init(){
 const canvas=document.getElementById('well3d-canvas');if(!canvas)return;
 const c=canvas.getContext('2d');if(!c)return;
 const type=document.getElementById('well3d-type'),az=document.getElementById('well3d-azimuth'),el=document.getElementById('well3d-elevation'),zoom=document.getElementById('well3d-zoom');
 function draw(){
  const width=canvas.width,height=canvas.height,project=projection(+az.value,+el.value,+zoom.value,width,height);
  c.clearRect(0,0,width,height);const bg=c.createLinearGradient(0,0,width,height);bg.addColorStop(0,'#eff5f8');bg.addColorStop(1,'#bfcdd7');c.fillStyle=bg;c.fillRect(0,0,width,height);
  const faces=[];
  function face(v,fill,stroke){const q=v.map(project);faces.push({q,fill,stroke,d:q.reduce((s,p)=>s+p[2],0)/q.length});}
  function cuboid(x0,x1,y0,y1,z0,z1,colors){const p=[P(x0,y0,z0),P(x1,y0,z0),P(x1,y1,z0),P(x0,y1,z0),P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1)];[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]].forEach((idx,i)=>face(idx.map(j=>p[j]),colors[i%colors.length],'#56657055'));}
  const strata=[[-.65,0,'rgba(194,163,112,.22)'],[-1.25,-.65,'rgba(143,109,81,.24)'],[-1.95,-1.25,'rgba(172,135,97,.24)'],[-2.6,-1.95,'rgba(109,121,128,.24)'],[-3.18,-2.6,'rgba(28,136,133,.24)'],[-3.5,-3.18,'rgba(119,147,159,.23)']];
  strata.forEach(([z0,z1,col])=>cuboid(-2.25,2.25,-1.65,1.65,z0,z1,[col,col,col,col,col,col]));
  // Depth sorting of translucent faces is approximate and intentionally reveals the trajectory.
  faces.sort((a,b)=>a.d-b.d);
  for(const f of faces){c.beginPath();f.q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=f.fill;c.fill();c.strokeStyle=f.stroke;c.lineWidth=1.3;c.stroke();}
  function line(points,color,w,dash=[]){c.beginPath();points.map(project).forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=color;c.lineWidth=w;c.setLineDash(dash);c.lineJoin='round';c.lineCap='round';c.stroke();c.setLineDash([]);}
  // Three-dimensional mast: four tapered legs and cross bracing.
  const corners=[[-.23,-.23],[.23,-.23],[.23,.23],[-.23,.23]];
  corners.forEach(([x,y])=>line([P(-1.6+x,y,0),P(-1.6+x*.28,y*.28,1.1)],'#40586b',5));
  for(let k=0;k<4;k++){const z=k*.34,r=1-z*.65;for(let j=0;j<4;j++){const [x,y]=corners[j],[u,v]=corners[(j+1)%4];line([P(-1.6+x*r,y*r,z),P(-1.6+u*r,v*r,z)],'#718797',3);}}
  line([P(-1.6,0,1.05),P(-1.6,0,0)],'#40586b',3);
  for(const path of wellPaths(type.value)){line(path,'#263d50',13);line(path,'#90fff0',5);const p=project(path.at(-1));c.beginPath();c.arc(p[0],p[1],7,0,Math.PI*2);c.fillStyle='#e4a64a';c.fill();}
  c.font='600 24px system-ui';c.fillStyle='#16394d';c.fillText(type.options[type.selectedIndex].text+' well · 3D conceptual view',26,38);
  c.font='18px system-ui';c.fillText('Teal stratum = illustrative reservoir interval',26,height-28);
  document.getElementById('well3d-description').textContent=descriptions[type.value];
 }
 [type,az,el,zoom].forEach(x=>x.addEventListener('input',draw));document.getElementById('well3d-reset').addEventListener('click',()=>{type.value='horizontal';az.value=30;el.value=28;zoom.value=100;draw();});draw();
 const btn=document.getElementById('load-derrick');btn.addEventListener('click',()=>{const target=document.getElementById('derrick-viewer');if(target.firstChild)return;const frame=document.createElement('iframe');frame.title='External Sketchfab 3D derrick model by Zeneric';frame.src='https://sketchfab.com/models/d27add4251634bb48ef34c5fa0785972/embed';frame.allow='autoplay; fullscreen; xr-spatial-tracking';frame.referrerPolicy='no-referrer';frame.allowFullscreen=true;target.append(frame);btn.disabled=true;btn.textContent='External viewer loaded';});
}
if(typeof document!=='undefined')init();
