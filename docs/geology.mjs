// Original conceptual petroleum-system mesh. No external dependencies.
export function poreVolumes(bulk,phi,sw){
 if(!Number.isFinite(bulk)||bulk<=0||!Number.isFinite(phi)||phi<0||phi>100||!Number.isFinite(sw)||sw<0||sw>100)throw Error('Enter a positive bulk volume and percentages from 0 to 100.');
 const pore=bulk*phi/100,water=pore*sw/100;return {pore,water,hydrocarbon:pore-water};
}
export function fold(x,y){return .85*Math.exp(-((x/1.45)**2+(y/2.4)**2));}
export function fluidAt(z){return z> -1.34?'gas':z> -1.62?'oil':'water';}
const colors={over:'#b7a18b',seal:'#777b87',reservoir:'#d8bb88',base:'#a99176',source:'#303c43',gas:'#efb747',oil:'#9a5829',water:'#4189a5'};
const strata=[[-.45,0,'over'],[-.85,-.45,'seal'],[-1.75,-.85,'reservoir'],[-2.45,-1.75,'base'],[-2.8,-2.45,'source'],[-3.1,-2.8,'base']];
export function projectPoint(p,az,el){const a=az*Math.PI/180,b=el*Math.PI/180,[x,y,z]=p;const u=Math.cos(a)*x-Math.sin(a)*y,v=Math.sin(a)*x+Math.cos(a)*y;return [u,z*Math.cos(b)-v*Math.sin(b),v*Math.cos(b)+z*Math.sin(b)];}
function draw(canvas,az,el,stage){
 const c=canvas.getContext('2d');if(!c)return;const W=canvas.width,H=canvas.height,S=Math.min(W/8.9,H/5.7);
 const proj=p=>{const [x,y,d]=projectPoint([p[0],p[1],p[2]+1.35],az,el);return [W/2+x*S,H/2-y*S,d]};
 const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#f3f7fa');bg.addColorStop(1,'#b9cbd5');c.fillStyle=bg;c.fillRect(0,0,W,H);
 const faces=[];function face(points,key,shade){const q=points.map(proj);faces.push({q,key,shade,d:q.reduce((s,p)=>s+p[2],0)/q.length});}
 const X=2.5,Y=1.6,n=36,m=20;
 const z=(x,y,h)=>h+(h===0?0:fold(x,y));
 // Draw four curved sidewalls, with fine vertical subdivisions inside the reservoir.
 for(const [lo,hi,key] of strata){
  const steps=key==='reservoir'?12:3;
  for(let side=0;side<4;side++){const N=side%2===0?n:m;for(let i=0;i<N;i++)for(let j=0;j<steps;j++){
   const point=(t,h)=>{const a=-X+2*X*t,b=-Y+2*Y*t;const [x,y]=side===0?[a,-Y]:side===1?[X,b]:side===2?[-a,Y]:[-X,-b];return [x,y,z(x,y,h)];};
   const t=i/N,u=(i+1)/N,h=lo+(hi-lo)*j/steps,k=lo+(hi-lo)*(j+1)/steps;
   const pts=[point(t,h),point(u,h),point(u,k),point(t,k)],avg=pts.reduce((s,p)=>s+p[2],0)/4;
   face(pts,key==='reservoir'&&stage>=2?fluidAt(avg):key,[.93,.75,.86,.68][side]);
  }}
 }
 // Flat land surface and a cutaway slice through the crest on top of the front-facing block.
 face([[-X,-Y,0],[X,-Y,0],[X,Y,0],[-X,Y,0]],'over',1.13);
 faces.sort((a,b)=>a.d-b.d);
 const color=(hex,k)=>{const n=parseInt(hex.slice(1),16);return 'rgb('+[n>>16,(n>>8)&255,n&255].map(x=>Math.min(255,Math.round(x*k))).join(',')+')';};
 for(const f of faces){c.beginPath();f.q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=color(colors[f.key],f.shade);c.fill();c.strokeStyle=c.fillStyle;c.lineWidth=Math.max(1,W/1280);c.stroke();}
 // A separate centered cutaway curtain clearly shows the anticline, even when rotating the block.
 function line(points,col,w){c.beginPath();points.map(proj).forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=col;c.lineWidth=w*W/1280;c.lineJoin='round';c.lineCap='round';c.stroke();}
 if(stage===1){for(const x of [-1.55,-.75,.75,1.55]){const side=x<0?-1:1;const points=[[x,-1.61,-2.45+fold(x,-Y)],[x*.8,-1.61,-2.05+fold(x*.8,-Y)],[x*.55,-1.61,-1.66+fold(x*.55,-Y)]];line(points,'#f7d879',4);const end=points.at(-1);line([[end[0]+side*.09,end[1],end[2]-.13],end,[end[0]-side*.09,end[1],end[2]-.13]],'#f7d879',3);}}
 if(stage===3){const well=[[0,-Y-.02,.05],[0,-Y-.02,-1.2]];line(well,'#1b3445',10);line(well,'#f2f8fa',3);line([[-.25,-Y,0],[0,-Y, .9],[.25,-Y,0]],'#344c60',5);for(let z=.2;z<.85;z+=.2){const x=.25*(1-z/.9);line([[-x,-Y,z],[x,-Y,z]],'#344c60',2);}}
 c.fillStyle='#17394b';c.font='600 '+Math.round(W/45)+'px system-ui';c.fillText('Petroleum system · conceptual 3D view',W*.025,H*.065);c.font=Math.round(W/72)+'px system-ui';c.fillText(['Layered source, reservoir and seal','Illustrative migration paths','Dominant fluids within reservoir pores','Exploration well through the structure'][stage],W*.025,H*.11);c.fillText('Not to scale · pore fluids are not open cavities',W*.025,H*.965);
}
function init(){const get=id=>document.getElementById(id),canvas=get('geo-canvas');if(!canvas)return;const az=get('geo-rotate'),el=get('geo-elev'),stage=get('geo-stage');const desc=['Buried organic-rich source, reservoir and seal intervals form part of a possible petroleum system.','Arrows show conceptual movement from source toward the reservoir, not computed flow paths.','The colored reservoir interval illustrates dominant pore-fluid zones in a simplified folded trap.','A fictional exploration well samples a prospect; drilling does not guarantee commercial discovery.'];
 function render(){draw(canvas,+az.value,+el.value,+stage.value);get('geo-description').textContent=desc[+stage.value];}
 [az,el,stage].forEach(e=>e.addEventListener('input',render));get('geo-reset').addEventListener('click',()=>{az.value=28;el.value=25;stage.value=2;render();});render();
 get('geo-download').addEventListener('click',()=>{const out=document.createElement('canvas');out.width=3840;out.height=2160;draw(out,+az.value,+el.value,+stage.value);out.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='opendrill-petroleum-system-4k.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},'image/png');});
 const bulk=get('geo-volume'),phi=get('geo-porosity'),sw=get('geo-water'),output=get('geo-pore-result');function lab(){try{if(bulk.value.trim()==='')throw Error('Enter bulk volume.');const v=poreVolumes(+bulk.value,+phi.value,+sw.value);const f=n=>Number(n.toFixed(4)).toString();output.textContent='Step 1: Porosity = '+phi.value+' ÷ 100. Pore volume = '+bulk.value+' × '+phi.value+' ÷ 100 = '+f(v.pore)+' cm³. Step 2: Water volume = '+f(v.pore)+' × '+sw.value+' ÷ 100 = '+f(v.water)+' cm³. Step 3: Hydrocarbon pore volume = '+f(v.pore)+' − '+f(v.water)+' = '+f(v.hydrocarbon)+' cm³.';}catch(e){output.textContent=e.message;}}[bulk,phi,sw].forEach(e=>e.addEventListener('input',lab));lab();
}
if(typeof document!=='undefined')init();
