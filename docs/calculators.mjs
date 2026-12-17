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
function horsepower(q,p){return number(q)*number(p)/1714;}
function nozzleArea(n,d){number(n,true);number(d,true);if(!Number.isInteger(n)||!Number.isInteger(d))throw new Error('Nozzle count and size in 32nds must be integers.');return n*Math.PI/4*(d/32)**2;}
function velocity(q,a){return number(q)*231/(12*60*number(a,true));}
function buoyancy(m,s){number(m);number(s,true);if(m>s)throw new Error('Mud density must not exceed material density in this model.');return 1-m/s;}
function inclination(a){number(a);if(a>90)throw new Error('Inclination must be between 0 and 90 degrees.');return a===0?[1,0]:a===90?[0,1]:[Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)];}
function drag(w,a,f){return number(w)*inclination(a)[1]*number(f);}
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
 {name:'Triplex pump output',unit:'US gal/stroke',formula:'3 × π × D² × S × η / (4 × 231 × 100)',note:'Single-acting triplex pump; η is entered as percent and divided by 100. Estimate only.',fields:[['Liner ID (in)',6],['Stroke length (in)',12],['Volumetric efficiency (%)',95]],run:(d,s,e)=>pumpOutput(d,s,e)},
 {name:'Triplex pump flow',unit:'US gpm',formula:'Pump output × strokes/min',note:'Estimated flow, not a measured flow or equipment limit.',fields:[['Liner ID (in)',6],['Stroke length (in)',12],['Strokes/min',100],['Volumetric efficiency (%)',95]],run:(d,s,n,e)=>pumpOutput(d,s,e)*number(n)}
,
 {name:'Hydraulic horsepower',unit:'hp',formula:'Q × ΔP / 1714',note:'Supply the pressure drop of interest; this is hydraulic, not shaft power.',fields:[['Flow (US gpm)',400],['Pressure drop (psi)',1000]],run:(q,p)=>horsepower(q,p)},
 {name:'Total nozzle flow area',unit:'in²',formula:'N × π × (size / 32)² / 4',note:'Identical circular nozzles only; for mixed sizes, sum areas separately. No sizing recommendation.',fields:[['Number of identical nozzles',3],['Size (32nds of an inch)',12]],run:(n,d)=>nozzleArea(n,d)},
 {name:'Average nozzle velocity',unit:'ft/s',formula:'231 × Q / (720 × TFA)',note:'Bulk average; assumes all flow passes through the given area. Not individual jet velocity for unequal flows.',fields:[['Flow (US gpm)',400],['Total flow area (in²)',0.33]],run:(q,a)=>velocity(q,a)},
 {name:'Hydraulic power intensity',unit:'hp/in²',formula:'Bit HHP / (π × D² / 4)',note:'Use supplied bit pressure drop, not total standpipe pressure. No target HSI implied.',fields:[['Flow (US gpm)',400],['Bit pressure drop (psi)',1000],['Bit diameter (in)',8.5]],run:(q,p,d)=>horsepower(q,p)/(Math.PI*number(d,true)**2/4)},
 {name:'Internal pipe fluid velocity',unit:'ft/s',formula:'231 × Q / (720 × π × ID² / 4)',note:'Full uniform circular bore, bulk mean speed.',fields:[['Flow (US gpm)',400],['Pipe ID (in)',4]],run:(q,d)=>velocity(q,Math.PI*number(d,true)**2/4)},
 {name:'Theoretical circulation time',unit:'min',formula:'42 × volume / Q',note:'Constant flow and supplied volume; excludes losses, mixing and transport delays. Not a bottoms-up detection prediction.',fields:[['Volume (bbl)',100],['Flow (US gpm)',400]],run:(v,q)=>42*number(v)/number(q,true)}
,
 {name:'Buoyancy factor',unit:'ratio',formula:'1 − mud density / material density',note:'Same fluid density inside and outside; excludes pressure-area effects and lighter-than-fluid materials.',fields:[['Mud density (ppg)',10],['Material density (ppg)',65.5]],run:(m,s)=>buoyancy(m,s)},
 {name:'Buoyed string weight',unit:'lbf',formula:'Total air weight × buoyancy factor',note:'Use total weight in air, not lb/ft; equal internal and external fluid densities.',fields:[['Total air weight (lbf)',10000],['Mud density (ppg)',10],['Material density (ppg)',65.5]],run:(w,m,s)=>number(w)*buoyancy(m,s)},
 {name:'Axial weight component',unit:'lbf',formula:'Buoyed weight × cos(inclination)',note:'Straight section; angle from vertical, 0–90°. Not surface hookload.',fields:[['Buoyed section weight (lbf)',8000],['Inclination (degrees)',60]],run:(w,a)=>number(w)*inclination(a)[0]},
 {name:'Straight-section drag',unit:'lbf',formula:'μ × buoyed weight × sin(inclination)',note:'Ideal gravity-only contact, sliding without rotation. User-supplied friction coefficient; not calibrated.',fields:[['Buoyed section weight (lbf)',8000],['Inclination (degrees)',60],['Friction coefficient',0.2]],run:(w,a,f)=>drag(w,a,f)},
 {name:'Rotational friction torque',unit:'ft·lbf',formula:'μ × buoyed weight × sin(inclination) × radius / 12',note:'Rotation only in a straight section; supplied contact radius in inches. Not total surface torque or allowable torque.',fields:[['Buoyed section weight (lbf)',8000],['Inclination (degrees)',60],['Friction coefficient',0.2],['Contact radius (in)',2.5]],run:(w,a,f,r)=>drag(w,a,f)*number(r,true)/12}

];
export function calculate(index,values) {
 const c=calculators[index];
 if(!c || values.length!==c.fields.length) throw new Error('Invalid calculator inputs.');
 const result=c.run(...values);
 if(!Number.isFinite(result)) throw new Error('Result is outside the numeric range.');
 return result;
}
