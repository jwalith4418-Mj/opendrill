const header='date,activity,hours,drilled_ft,category';
export const sampleCSV="date,activity,hours,drilled_ft,category\n2026-01-01,drilling,12,600,\n2026-01-01,npt,3,0,equipment\n2026-01-01,other,9,0,\n2026-01-02,drilling,10,400,\n2026-01-02,npt,2,0,waiting\n2026-01-02,npt,1,0,equipment\n2026-01-02,other,11,0,\n";
function numeric(s){
 if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)||!Number.isFinite(Number(s)))throw Error('Expected a nonnegative decimal number.');
 return Number(s);
}
function validDate(s){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||s.startsWith('0000'))return false;
 const d=new Date(s+'T00:00:00Z');
 return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;
}
export function analyzeCSV(source){
 const lines=source.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
 if(lines.shift()!==header)throw Error('Use the exact CSV header: '+header);
 const daily=new Map(),categories=new Map();
 for(const [i,line] of lines.entries()){
  if(!line.trim())continue;
  try{
   const parts=line.split(',').map(x=>x.trim());
   if(parts.length!==5)throw Error('Expected five unquoted fields.');
   const [date,activity,h,f,category]=parts;
   if(!validDate(date))throw Error('Invalid ISO date.');
   if(!['drilling','npt','other'].includes(activity))throw Error('Unknown activity.');
   const hours=numeric(h),ft=numeric(f);
   if(hours<=0||hours>24)throw Error('Hours must be greater than 0 and at most 24.');
   if(activity!=='drilling'&&ft!==0)throw Error('Only drilling rows may contain footage.');
   if(activity==='npt'?!/^[a-z][a-z0-9 _-]{0,39}$/i.test(category):category!=='')throw Error('NPT needs a short category; other rows must leave it blank.');
   const d=daily.get(date)||{date,hours:0,drillingHours:0,nptHours:0,footage:0};
   d.hours+=hours;
   if(d.hours>24+1e-9)throw Error('Daily hours exceed 24.');
   if(activity==='drilling'){d.drillingHours+=hours;d.footage+=ft;}
   if(activity==='npt'){d.nptHours+=hours;const key=category.toLowerCase();categories.set(key,(categories.get(key)||0)+hours);}
   daily.set(date,d);
  }catch(e){throw Error('Line '+(i+2)+': '+e.message);}
 }
 if(!daily.size)throw Error('No activity records.');
 const days=[...daily.values()].sort((a,b)=>a.date.localeCompare(b.date));
 const totals=days.reduce((t,d)=>{for(const k of ['hours','drillingHours','nptHours','footage'])t[k]+=d[k];return t;},{hours:0,drillingHours:0,nptHours:0,footage:0});
 if(!Object.values(totals).every(Number.isFinite))throw Error('Totals exceed numeric range.');
 const metrics=t=>({...t,rop:t.drillingHours?t.footage/t.drillingHours:null,nptPercent:100*t.nptHours/t.hours});
 return {totals:metrics(totals),days:days.map(metrics),categories:[...categories].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([name,hours])=>({name,hours}))};
}
