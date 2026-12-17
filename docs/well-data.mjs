// Pure geometry helpers for the 3D wellbore view. Built on the minimum-curvature survey model in survey.mjs.
// Educational only: interpolation assumes a circular arc between stations; no uncertainty, no grid/magnetic correction.
import {trajectory} from './survey.mjs';
const rad=x=>x*Math.PI/180,deg=x=>x*180/Math.PI;
const tangent=(inc,azi)=>{const s=inc===0||inc===180?0:Math.sin(rad(inc));return [s*Math.cos(rad(azi)),s*Math.sin(rad(azi)),Math.cos(rad(inc))];};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=v=>Math.hypot(...v);
const angle=(u,v)=>Math.atan2(norm(cross(u,v)),dot(u,v));
const rfOf=b=>b<1e-6?1+b*b/12:2*Math.tan(b/2)/b;

// Position and orientation at any measured depth inside the surveyed interval (circular-arc interpolation).
export function pointAtMd(stations,md){
 if(!Array.isArray(stations)||stations.length<2)throw Error('Need at least two computed stations.');
 const first=stations[0].md,last=stations[stations.length-1].md;
 if(!Number.isFinite(md)||md<first||md>last)throw Error('MD outside the surveyed interval.');
 let k=stations.findIndex((s,i)=>i<stations.length-1&&md>=s.md&&md<=stations[i+1].md);
 if(k<0)k=stations.length-2;
 const a=stations[k],b=stations[k+1],u=tangent(a.inc,a.azi),v=tangent(b.inc,b.azi),beta=angle(u,v);
 const f=(md-a.md)/(b.md-a.md);
 let t;
 if(beta<1e-9)t=u.slice();else{const w1=Math.sin((1-f)*beta)/Math.sin(beta),w2=Math.sin(f*beta)/Math.sin(beta);t=[0,1,2].map(i=>w1*u[i]+w2*v[i]);}
 const rf=rfOf(f*beta),ds=md-a.md;
 const north=a.north+ds/2*(u[0]+t[0])*rf,east=a.east+ds/2*(u[1]+t[1])*rf,tvd=a.tvd+ds/2*(u[2]+t[2])*rf;
 const inc=deg(Math.acos(Math.max(-1,Math.min(1,t[2]/norm(t)))));
 let azi=deg(Math.atan2(t[1],t[0]));if(azi<0)azi+=360;if(inc<1e-9)azi=a.azi;
 return {md,north,east,tvd,inc,azi,dls:b.dls};
}

// Evenly spaced points along the well, always including the final station.
export function sampleWell(stations,maxPoints=1200){
 const first=stations[0].md,last=stations[stations.length-1].md;
 const n=Math.max(2,Math.min(maxPoints,Math.ceil((last-first)/25)+1)),pts=[];
 for(let i=0;i<n;i++)pts.push(pointAtMd(stations,i===n-1?last:first+(last-first)*i/(n-1)));
 return pts;
}

export function computeWell(rows){return trajectory(rows);}

// Scene mapping: x = east, y = up (negative TVD), z = -north; scaled to scene units.
export function toScene(p,scale=1/100){return [p.east*scale,-p.tvd*scale,-p.north*scale];}

export function extents(points){
 const v=points.map(p=>toScene(p)),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const q of v)for(let i=0;i<3;i++){min[i]=Math.min(min[i],q[i]);max[i]=Math.max(max[i],q[i]);}
 return {min,max,size:max.map((m,i)=>m-min[i])};
}

// Fictional teaching defaults. Not a casing design: shoe depths are simple fractions of total depth.
export function defaultCasing(totalMd){
 return [{name:'Surface casing',od:13.375,shoeMd:Math.round(totalMd*.2/50)*50},{name:'Intermediate casing',od:9.625,shoeMd:Math.round(totalMd*.55/50)*50},{name:'Production casing',od:7,shoeMd:Math.round(totalMd*.85/50)*50}];
}
export function validateCasing(casing,totalMd){
 const p=[];let prevMd=0,prevOd=Infinity;
 for(const c of casing){
  if(!(c.od>0)||!(c.shoeMd>0))p.push(c.name+': OD and shoe MD must be positive');
  if(c.shoeMd>totalMd)p.push(c.name+': shoe is below total depth');
  if(c.shoeMd<=prevMd)p.push(c.name+': shoe must be deeper than the previous string');
  if(c.od>=prevOd)p.push(c.name+': OD must be smaller than the previous string');
  prevMd=c.shoeMd;prevOd=c.od;
 }
 return p;
}
export function defaultFormations(maxTvd){
 const names=['Surface sediments','Upper shale','Sandstone','Carbonate','Target interval'];
 const tops=[0,.2,.45,.65,.85].map(f=>f*maxTvd);
 return names.map((name,i)=>({name:name+' (fictional)',topTvd:tops[i],baseTvd:i<names.length-1?tops[i+1]:maxTvd*1.15}));
}

// Normalised 0..1 dogleg-severity value for colouring; 6 deg/100 ft and above saturates (visual scale only, not a limit).
export function dlsColourValue(dls,cap=6){return dls===null||!Number.isFinite(dls)?0:Math.max(0,Math.min(1,dls/cap));}
export function wellSummary(stations){
 const last=stations[stations.length-1],maxDls=Math.max(...stations.map(s=>s.dls??0));
 return {totalMd:last.md,tvd:last.tvd,departure:last.closure,maxDls,maxInc:Math.max(...stations.map(s=>s.inc))};
}
