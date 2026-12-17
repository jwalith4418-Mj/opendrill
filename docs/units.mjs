// Factors convert oilfield values to metric display values.
import {calculators,calculate} from './calculators.mjs';
import {workedCalculation,show} from './worked.mjs';
export const units=Object.freeze({
 'ft':['m',0.3048],'in':['mm',25.4],'ppg':['kg/m³',0.45359237/0.003785411784],
 'psi':['kPa',6.894757293168],'US gpm':['L/min',3.785411784],
 'bbl':['m³',42*0.003785411784],'ft/min':['m/min',0.3048],'ft/s':['m/s',0.3048],
 'in²':['mm²',25.4**2],'lbf':['kN',4.4482216152605/1000],
 'ft·lbf':['N·m',0.3048*4.4482216152605],'hp':['kW',0.7456998715822702],
 'hp/in²':['kW/m²',0.7456998715822702/(0.0254**2)],
 'US gal/stroke':['L/stroke',3.785411784]
});
const fieldUnits=[
 ['ppg','ft'],['ppg','ft','psi'],['US gpm','in','in'],['in','in','ft'],[null,null],
 [null],[null],['in','ft'],['in','in','ft'],['in','in',null],['in','in',null,null],
 ['US gpm','psi'],[null,null],['US gpm','in²'],['US gpm','psi','in'],['US gpm','in'],
 ['bbl','US gpm'],['ppg','ppg'],['lbf','ppg','ppg'],['lbf',null],['lbf',null,null],['lbf',null,null,'in']
];
function mapping(i){
 const c=calculators[i],fields=fieldUnits[i];
 if(!c||!fields||fields.length!==c.fields.length)throw Error('Missing unit mapping.');
 return {c,fields,output:units[c.unit]||[c.unit,1]};
}
function scale(value,factor){
 if(typeof value!=='number'||!Number.isFinite(value))throw Error('Enter a finite number.');
 const out=value*factor;if(!Number.isFinite(out))throw Error('Conversion exceeds numeric range.');
 return out;
}
export function displayCalculator(i,metric=false){
 const {c,fields,output}=mapping(i);
 if(!metric)return c;
 return {...c,unit:output[0],fields:c.fields.map(([label,value],j)=>{
 const u=units[fields[j]];return u?[label.replace(/\([^()]+\)$/, '('+u[0]+')'),scale(value,u[1])]:[label,value];
 })};
}
export function convertInputs(i,values,fromMetric,toMetric){
 const {fields}=mapping(i);
 if(values.length!==fields.length)throw Error('Invalid input count.');
 return values.map((v,j)=>{
 if(v===null)return null;
 const f=units[fields[j]]?.[1]||1;
 return scale(v,fromMetric===toMetric?1:toMetric?f:1/f);
 });
}
export function calculateDisplayed(i,values,metric=false){
 const canonical=convertInputs(i,values,metric,false);
 const result=calculate(i,canonical);
 const {output}=mapping(i);
 return {canonical,canonicalResult:result,result:scale(result,metric?output[1]:1)};
}
export function unitAwareReport(i,values,metric=false){
 const c=calculators[i],shown=displayCalculator(i,metric),r=calculateDisplayed(i,values,metric),w=workedCalculation(i,r.canonical),m=mapping(i);
 const sections=[{title:'1. Understand the calculation',headers:['Topic','Explanation'],rows:[['What are we finding?',w.purpose],['Symbols and meanings',w.symbols],['Constants and conversions',w.constants]]},{title:'2. Given values',headers:['Parameter','Entered value'],rows:shown.fields.map(([label],j)=>[label,values[j]])}];
 if(metric)sections.push({title:'3. Convert entered inputs to original formula units',headers:['Parameter','Conversion with substituted values','Converted value'],rows:c.fields.map(([label],j)=>{const f=units[m.fields[j]]?.[1];return [label,f?show(values[j])+' ÷ '+show(f):'No conversion needed',r.canonical[j]];})});
 sections.push({title:'4. Original oilfield formula',headers:['Formula','How to read it'],rows:[[c.formula,'Use the given values in the units defined above. Squared means multiply a number by itself; work through the arithmetic below.']]});
 sections.push({title:'5. Step-by-step calculation',headers:['Step','What to do and why','Substitute values and calculate'],rows:w.steps});
 sections.push({title:'6. Final answer in original units',headers:['Result','Unit'],rows:[[r.canonicalResult,c.unit]]});
 if(metric)sections.push({title:'7. Metric display result',headers:['Conversion arithmetic','Result','Unit'],rows:[[m.output[1]===1?'No output conversion needed':show(r.canonicalResult)+' × '+show(m.output[1]),r.result,shown.unit]]});
 sections.push({title:'8. Interpret the result',headers:['Meaning','Calculated value'],rows:[[w.purpose,show(r.result)+' '+shown.unit]]});
 return {title:c.name,sections,notes:[c.note,'Intermediate display numbers are shown to up to 15 significant digits; calculations retain full floating-point precision. Small rounding differences are possible.','Original formula units are retained for calculation; metric display uses dimensional conversions. Fixed conversion tools and nozzle designation remain unchanged.','Educational calculation, not a recommendation.']};
}
