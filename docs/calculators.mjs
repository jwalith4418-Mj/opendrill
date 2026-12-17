function number(n, positive=false) {
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || (positive && n === 0)) throw new Error(positive ? 'Enter a positive finite value.' : 'Enter a nonnegative finite value.');
  return n;
}
function area(h,p) {
  number(h,true); number(p,true);
  if(p>=h) throw new Error('Pipe OD must be smaller than hole diameter.');
  return Math.PI*(h-p)*(h+p)/4;
}
function pumpOutput(d,s,e) {
 number(d,true);number(s,true);number(e);
 if(e>100) throw new Error('Efficiency cannot exceed 100 percent.');
 return 3*Math.PI*d**2/4*s/231*e/100;
}
export const calculators = [
 {name:'Hydrostatic pressure', unit:'psi', formula:'0.052 × MW × TVD', note:'Uniform fluid density; use true vertical depth, not measured depth.', fields:[['Mud weight (ppg)',10],['TVD (ft)',10000]], run:(m,d)=>.052*number(m,true)*number(d)},
 {name:'Equivalent circulating density',unit:'ppg',formula:'MW + ΔP / (0.052 × TVD)',note:'Supply annular friction loss; this does not predict friction. Assumes zero surface backpressure.',fields:[['Mud weight (ppg)',10],['TVD (ft)',10000],['Annular friction loss (psi)',260]],run:(m,d,p)=>number(m,true)+number(p)/(.052*number(d,true))},
 {name:'Annular velocity',unit:'ft/min',formula:'231 × Q / (12 × A)',note:'Bulk average for a full circular annulus. Flow is in US gallons per minute.',fields:[['Flow (US gpm)',400],['Hole diameter (in)',8.5],['Pipe OD (in)',5]],run:(q,h,p)=>number(q)*231/(12*area(h,p))},
 {name:'Annular volume',unit:'bbl',formula:'A × L × 12 / (231 × 42)',note:'Constant geometry; use section length, not TVD. A is annular area in square inches.',fields:[['Hole diameter (in)',8.5],['Pipe OD (in)',5],['Section length (ft)',1000]],run:(h,p,l)=>area(h,p)*number(l)*12/(231*42)},
 {name:'Non-productive time',unit:'%',formula:'100 × NPT / total time',note:'Total time includes NPT; hours must use the same reporting window.',fields:[['NPT (hours)',6],['Total time (hours)',24]],run:(n,t)=>{number(n);number(t,true);if(n>t)throw new Error('NPT cannot exceed total time.');return 100*n/t;}},
 {name:'Pressure conversion',unit:'bar',formula:'psi × 0.06894757293168',note:'Nonnegative pressure only.',fields:[['Pressure (psi)',100]],run:p=>number(p)*.06894757293168},
 {name:'Density conversion',unit:'kg/m³',formula:'ppg × 0.45359237 / 0.003785411784',note:'Uses pounds per US gallon.',fields:[['Density (ppg)',10]],run:m=>number(m)*(.45359237/.003785411784)},
 {name:'Drill pipe capacity',unit:'bbl',formula:'π × ID² × L × 12 / (4 × 231 × 42)',note:'Uniform internal diameter; ignores tool joints and upsets.',fields:[['Pipe ID (in)',4],['Length (ft)',1000]],run:(d,l)=>Math.PI*number(d,true)**2/4*number(l)*12/(231*42)},
 {name:'Pipe metal displacement',unit:'bbl',formula:'π × (OD² − ID²) × L × 12 / (4 × 231 × 42)',note:'Steel volume only; not closed-end or actual trip displacement.',fields:[['Pipe OD (in)',5],['Pipe ID (in)',4],['Length (ft)',1000]],run:(o,i,l)=>area(o,i)*number(l)*12/(231*42)},
 {name:'Triplex pump output',unit:'US gal/stroke',formula:'3 × π × D² × S × η / (4 × 231)',note:'Single-acting triplex pump; η is entered as percent and divided by 100. Estimate only.',fields:[['Liner ID (in)',6],['Stroke length (in)',12],['Volumetric efficiency (%)',95]],run:(d,s,e)=>pumpOutput(d,s,e)},
 {name:'Triplex pump flow',unit:'US gpm',formula:'Pump output × strokes/min',note:'Estimated flow, not a measured flow or equipment limit.',fields:[['Liner ID (in)',6],['Stroke length (in)',12],['Strokes/min',100],['Volumetric efficiency (%)',95]],run:(d,s,n,e)=>pumpOutput(d,s,e)*number(n)}

];
export function calculate(index,values) {
 const c=calculators[index];
 if(!c || values.length!==c.fields.length) throw new Error('Invalid calculator inputs.');
 const result=c.run(...values);
 if(!Number.isFinite(result)) throw new Error('Result is outside the numeric range.');
 return result;
}
