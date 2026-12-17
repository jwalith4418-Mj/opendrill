// Reconstruct the arithmetic using the same minimum-curvature convention as trajectory().
import {trajectory} from './survey.mjs';
const f=x=>String(Number(x.toPrecision(15)));
const vec=x=>'('+x.map(f).join(', ')+')';
const rad=x=>x*Math.PI/180,deg=x=>x*180/Math.PI;
export function surveyWorked(rows){
 const verified=trajectory(rows.map(r=>[r.md,r.inc,r.azi]));
 const close=(a,b)=>Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(b));
 const sections=[];
 const tangents=verified.map(r=>{const I=rad(r.inc),A=rad(r.azi),s=r.inc===0||r.inc===180?0:Math.sin(I);return {I,A,s,c:Math.cos(I),ca:Math.cos(A),sa:Math.sin(A),v:[s*Math.cos(A),s*Math.sin(A),Math.cos(I)]};});
 const stationRows=verified.map((r,i)=>{const t=tangents[i];return [r.md,f(r.inc)+' × π ÷ 180 = '+f(t.I),f(r.azi)+' × π ÷ 180 = '+f(t.A),'sin(I) = '+f(t.s)+'; cos(I) = '+f(t.c)+'; sin(A) = '+f(t.sa)+'; cos(A) = '+f(t.ca),'N: '+f(t.s)+' × '+f(t.ca)+'; E: '+f(t.s)+' × '+f(t.sa)+'; D: '+f(t.c)+'; u = '+vec(t.v)];});
 sections.push({title:'Station angles and tangent vectors (N, E, down)',headers:['MD ft','Inclination radians','Azimuth radians','Trigonometric values','Unit tangent components'],rows:stationRows});
 for(let k=1;k<verified.length;k++){
  const a=verified[k-1],b=verified[k],u=tangents[k-1].v,v=tangents[k].v,dm=b.md-a.md;
  const dotParts=u.map((x,j)=>x*v[j]),dot=dotParts.reduce((s,x)=>s+x,0);
  const pairs=[[1,2],[2,0],[0,1]],cross=pairs.map(([i,j])=>u[i]*v[j]-u[j]*v[i]),norm=Math.hypot(...cross),beta=Math.atan2(norm,dot),rf=beta<1e-6?1+beta**2/12:2*Math.tan(beta/2)/beta;
  const prev=[a.north,a.east,a.tvd],actual=[b.north,b.east,b.tvd],d=u.map((x,j)=>dm/2*(x+v[j])*rf),degrees=deg(beta),dls=degrees/dm*100;
  if(![rf,dls,...actual].every(Number.isFinite)||!close(rf,b.rf)||!close(dls,b.dls)||!d.every((x,j)=>close(prev[j]+x,actual[j])))throw Error('Survey trace mismatch.');
  const s=[['Measured interval',f(b.md)+' − '+f(a.md)+' = '+f(dm)+' ft'],['Dot product terms',u.map((x,j)=>f(x)+' × '+f(v[j])+' = '+f(dotParts[j])).join('; ')],['Add dot products',dotParts.map(f).join(' + ')+' = '+f(dot)],...pairs.map(([i,j],k)=>['Cross product '+['N','E','D'][k],f(u[i])+' × '+f(v[j])+' − '+f(u[j])+' × '+f(v[i])+' = '+f(cross[k])]),['Cross product length','√(('+f(cross[0])+')² + ('+f(cross[1])+')² + ('+f(cross[2])+')²) = '+f(norm)],['Dogleg radians','atan2('+f(norm)+', '+f(dot)+') = '+f(beta)+' rad'],['Dogleg degrees',f(beta)+' × 180 ÷ π = '+f(degrees)+'°'],['Ratio factor',beta<1e-6?'1 + ('+f(beta)+')² ÷ 12 = '+f(rf):'β/2 = '+f(beta/2)+'; tan(β/2) = '+f(Math.tan(beta/2))+'; 2 × '+f(Math.tan(beta/2))+' ÷ '+f(beta)+' = '+f(rf)],['Half interval',f(dm)+' ÷ 2 = '+f(dm/2)+' ft']];
  for(let j=0;j<3;j++){const label=['North','East','TVD'][j],sum=u[j]+v[j];s.push([label+' tangent sum',f(u[j])+' + '+f(v[j])+' = '+f(sum)],[label+' increment',f(dm/2)+' × '+f(sum)+' × '+f(rf)+' = '+f(d[j])+' ft'],[label+' accumulation',f(prev[j])+' + ('+f(d[j])+') = '+f(actual[j])+' ft']);}
  s.push(['Dogleg severity',f(degrees)+' ÷ '+f(dm)+' × 100 = '+f(dls)+' °/100 ft'],['Horizontal closure','√(('+f(b.north)+')² + ('+f(b.east)+')²) = '+f(b.closure)+' ft']);
  sections.push({title:'Worked interval '+k+' · MD '+a.md+' to '+b.md+' ft',headers:['Step','Substituted arithmetic'],rows:s});
 }
 return sections;
}
