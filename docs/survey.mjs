const rad=x=>x*Math.PI/180, deg=x=>x*180/Math.PI;
export const sample='md_ft,inc_deg,azi_deg\n0,0,0\n1000,0,0\n1500,30,45\n2000,60,45\n2500,60,60\n3000,90,60';
export function trajectory(rows){
 if(!Array.isArray(rows)||rows.length<2)throw Error('Provide at least two stations.');
 let prev=-1;
 const vs=rows.map(r=>{
  if(!Array.isArray(r)||r.length!==3||!r.every(Number.isFinite))throw Error('Three finite numbers required per station.');
  const [m,i,a]=r;
  if(m<0||m<=prev||i<0||i>180||a<0||a>=360)throw Error('MD must increase; inclination 0–180; azimuth 0 to below 360.');
  prev=m;const s=i===0||i===180?0:Math.sin(rad(i));
  return [s*Math.cos(rad(a)),s*Math.sin(rad(a)),Math.cos(rad(i))];
 });
 let n=0,e=0,z=0;
 return rows.map(([md,inc,azi],k)=>{
  let beta=null,rf=null,dls=null;
  if(k){
   const u=vs[k-1],v=vs[k];
   beta=Math.atan2(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]),u.reduce((s,x,j)=>s+x*v[j],0));
   if(Math.PI-beta<1e-8)throw Error('Near-antipodal survey tangents are ambiguous.');
   rf=beta<1e-6?1+beta**2/12:2*Math.tan(beta/2)/beta;
   const dm=md-rows[k-1][0],d=u.map((x,j)=>dm/2*(x+v[j])*rf);
   n+=d[0];e+=d[1];z+=d[2];dls=deg(beta)/dm*100;
  }
  const closure=Math.hypot(n,e);
  if(![n,e,z,closure].every(Number.isFinite)||(k&&(!Number.isFinite(dls)||!Number.isFinite(rf))))throw Error('Result exceeds numeric range.');
  return {md,inc,azi,north:n,east:e,tvd:z,dogleg:beta===null?null:deg(beta),rf,dls,closure};
 });
}
export function parseSurvey(source){
 const lines=source.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
 if(lines.shift()!=='md_ft,inc_deg,azi_deg')throw Error('Use the exact header md_ft,inc_deg,azi_deg.');
 if(lines.length>10000)throw Error('Maximum 10,000 station rows.');
 return lines.filter(x=>x.trim()).map((line,k)=>{
  const f=line.split(',').map(x=>x.trim());
  if(f.length!==3||f.some(x=>! /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(x)))throw Error('Invalid station row '+(k+2));
  return f.map(Number);
 });
}
export const columns=['md','inc','azi','tvd','north','east','dogleg','dls','rf','closure'];
export function resultsCSV(rows){return columns.join(',')+'\n'+rows.map(r=>columns.map(k=>r[k]===null?'':r[k]).join(',')).join('\n')+'\n';}
