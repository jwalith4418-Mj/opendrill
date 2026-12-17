export const REPORT_VERSION='1.0.0-rc.2';
export const DISCLAIMER='Educational prototype only. Not independently validated for operational decisions, well control, equipment selection, or engineering approval. No signature or certification is implied.';
const escapeHTML=v=>String(v??'Unknown').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const cell=v=>{if(typeof v==='number'){if(!Number.isFinite(v))throw Error('Report values must be finite.');return String(v);}return escapeHTML(v);};
export function makeReport({title,sections,notes=[],generatedAt=new Date().toISOString()}){
 if(typeof title!=='string'||!title.trim()||!Array.isArray(sections)||!sections.length)throw Error('Report title and sections required.');
 const content=sections.map(s=>{
 if(!Array.isArray(s.headers)||!s.headers.length||!Array.isArray(s.rows)||s.rows.some(r=>!Array.isArray(r)||r.length!==s.headers.length))throw Error('Invalid report table.');
 return '<section><h2>'+escapeHTML(s.title)+'</h2><table><thead><tr>'+s.headers.map(x=>'<th scope="col">'+cell(x)+'</th>').join('')+'</tr></thead><tbody>'+s.rows.map(r=>'<tr>'+r.map(x=>'<td>'+cell(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></section>';
 }).join('');
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+escapeHTML(title)+'</title><style> *{box-sizing:border-box}body{max-width:1100px;margin:32px auto;padding:0 22px;font:14px/1.5 system-ui,sans-serif;color:#182c39}header{border-bottom:3px solid #12626c;margin-bottom:20px}h1{font-size:24px;margin:8px 0}h2{font-size:16px;margin:20px 0 8px}.warning{border:1px solid #a66d1c;padding:10px;background:#fff7e6}table{border-collapse:collapse;width:100%;table-layout:auto}th,td{border:1px solid #ccd6dc;text-align:left;padding:6px;overflow-wrap:anywhere}th{background:#e6f2f2}footer{margin-top:24px;border-top:1px solid #ccd6dc;padding-top:10px}section{margin-bottom:20px} @page{margin:14mm;size:landscape} @media print{body{margin:0;padding:0;max-width:none;font-size:9pt}thead{display:table-header-group}tr{break-inside:avoid}h2{break-after:avoid}th,.warning{print-color-adjust:exact;-webkit-print-color-adjust:exact}} </style></head><body><header><strong>OpenDrill | Educational engineering report</strong><h1>'+escapeHTML(title)+'</h1><p>Version '+REPORT_VERSION+' · Generated UTC: '+escapeHTML(generatedAt)+'</p></header><p class="warning">'+escapeHTML(DISCLAIMER)+'</p>'+content+'<section><h2>Assumptions and limitations</h2><ul>'+notes.map(n=>'<li>'+escapeHTML(n)+'</li>').join('')+'</ul></section><footer>MIT licensed · AI-assisted prototype · Source: https://github.com/rajkumar0103/opendrill · Use your browser Print command to print or save as PDF.</footer></body></html>';
}
export function downloadReport(report,filename){
 const html=makeReport(report);
 const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function calculationReport(c,values,result){
 return {title:c.name,sections:[{title:'Inputs',headers:['Parameter','Value'],rows:c.fields.map(([label],i)=>[label,values[i]])},{title:'Calculation',headers:['Formula','Result','Unit'],rows:[[c.formula,result,c.unit]]}],notes:[c.note,'Values are calculated from the supplied inputs; not recommendations.']};
}
export function bhaReport(rows,s){
 return {title:'BHA geometry summary',sections:[{title:'Assembly summary',headers:['Metric','Value'],rows:[['Total length (ft)',s.totalLength],['Maximum OD (in)',s.maxOD],['Minimum entered ID (in)',s.minID],['Unknown IDs',s.unknown],['Components',s.count]]},{title:'Components (bit to top)',headers:['Component','Length (ft)','OD (in)','ID (in)'],rows:rows.map(r=>[r.name,r.length,r.od,r.id])}],notes:['User-entered dimensions; no manufacturer specifications verified. Blank IDs remain unknown.','Not a clearance, connection, drift, strength, hydraulics or equipment suitability check.']};
}
export function ddrReport(a){
 const t=a.totals;
 return {title:'DDR and NPT performance summary',sections:[{title:'Totals',headers:['Metric','Value'],rows:[['Recorded hours',t.hours],['Drilling hours',t.drillingHours],['Footage (ft)',t.footage],['Weighted ROP (ft/h)',t.rop],['NPT hours',t.nptHours],['NPT (%)',t.nptPercent]]},{title:'Daily performance',headers:['Date','Recorded h','Drilling h','Footage ft','ROP ft/h','NPT h','NPT %'],rows:a.days.map(d=>[d.date,d.hours,d.drillingHours,d.footage,d.rop,d.nptHours,d.nptPercent])},{title:'Reported NPT categories',headers:['Category','Hours'],rows:a.categories.map(c=>[c.name,c.hours])}],notes:['Weighted ROP = total footage / drilling hours; unknown if no drilling hours.','NPT percentage uses recorded hours; partial days are allowed. Categories are reported labels, not verified root causes. Overlapping time entries cannot be detected.']};
}
export function surveyReport(rows){
 return {title:'Directional survey summary',sections:[{title:'Survey stations (relative to first station)',headers:['MD ft','Inc °','Azi °','TVD ft','North ft','East ft','Dogleg °','DLS °/100ft','RF','Closure ft'],rows:rows.map(r=>[r.md,r.inc,r.azi,r.tvd,r.north,r.east,r.dogleg,r.dls,r.rf,r.closure])}],notes:['Minimum-curvature method. All positions are relative to the first station; all azimuths require the same north reference.','No magnetic/grid corrections, uncertainty, collision checks, steering guidance or well plan validation.']};
}
