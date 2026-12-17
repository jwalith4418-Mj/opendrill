function positive(n,label){
 if(typeof n!=='number'||!Number.isFinite(n)||n<=0) throw new Error(label+' must be positive and finite.');
 return n;
}
export function summarizeBha(rows){
 if(!Array.isArray(rows)||!rows.length)throw new Error('Add at least one component.');
 let total=0,maxOD=0,minID=null,unknown=0;
 rows.forEach((r,i)=>{
  const tag='Component '+(i+1)+': ';
  if(typeof r.name!=='string'||!r.name.trim())throw new Error(tag+'name required.');
  total+=positive(r.length,tag+'length');
  const od=positive(r.od,tag+'OD');maxOD=Math.max(maxOD,od);
  if(r.id===null){unknown++;}else{
   const id=positive(r.id,tag+'ID');if(id>=od)throw new Error(tag+'ID must be smaller than OD.');
   minID=minID===null?id:Math.min(minID,id);
  }
 });
 if(!Number.isFinite(total))throw new Error('Length total must be finite.');
 return {totalLength:total,maxOD,minID,unknown,count:rows.length};
}
