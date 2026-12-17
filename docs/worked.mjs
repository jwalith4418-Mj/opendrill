// Worked educational arithmetic for the 22 existing calculator models.
import {calculators,calculate} from './calculators.mjs';
export const show=n=>Number.isFinite(n)?String(Number(n.toPrecision(15))):String(n);
const specs=[
 ['Hydrostatic pressure is the pressure caused by the weight of a static fluid column.','MW = mud weight; TVD = true vertical depth; P = hydrostatic pressure.','0.052 is the rounded oilfield pressure-gradient conversion factor for ppg, ft and psi.'],
 ['Equivalent circulating density expresses the supplied annular pressure loss as an additional equivalent mud density.','MW = mud weight; TVD = true vertical depth; ΔP = supplied annular friction loss; ECD = equivalent circulating density.','0.052 converts the oilfield density-depth product to pressure.'],
 ['Annular velocity is the average fluid speed through the space between the hole and pipe.','Q = flow rate; Dh = hole diameter; Dp = pipe outer diameter; A = annular area.','π is the circle constant; 1 US gal = 231 in³; 1 ft = 12 in.'],
 ['Annular volume is the fluid space between the hole and pipe over the given section length.','Dh = hole diameter; Dp = pipe OD; A = annular area; L = section length.','π is the circle constant; 1 ft = 12 in; 1 US gal = 231 in³; 1 bbl = 42 US gal.'],
 ['Non-productive time percentage is the share of total recorded time spent in NPT.','NPT = non-productive hours; T = total hours including NPT.','Multiplying a fraction by 100 expresses it as a percentage.'],
 ['Convert a pressure in pounds per square inch into bar.','P = pressure in psi.','1 psi ≈ 0.06894757293168 bar.'],
 ['Convert density from pounds per US gallon into kilograms per cubic metre.','MW = density in lb per US gal.','1 lb = 0.45359237 kg; 1 US gal = 0.003785411784 m³.'],
 ['Drill pipe capacity is the internal volume of a uniform cylindrical bore.','ID = pipe internal diameter; L = length; A = internal area.','π is the circle constant; 12 in/ft; 231 in³/US gal; 42 US gal/bbl.'],
 ['Pipe metal displacement is the geometric volume of the steel between the inner and outer surfaces.','OD = outer diameter; ID = inner diameter; L = length.','π is the circle constant; 12 in/ft; 231 in³/US gal; 42 US gal/bbl.'],
 ['Triplex pump output estimates the liquid displaced per stroke by three single-acting cylinders.','D = liner internal diameter; S = stroke length; η = volumetric efficiency entered as a percentage.','3 cylinders; π is the circle constant; 231 in³/US gal; divide efficiency by 100.'],
 ['Triplex pump flow estimates the volume delivered each minute.','D = liner ID; S = stroke length; N = strokes per minute; η = volumetric efficiency in percent.','3 cylinders; π is the circle constant; 231 in³/US gal; divide efficiency by 100.'],
 ['Hydraulic horsepower is the power associated with flow through a supplied pressure drop.','Q = flow in US gpm; ΔP = pressure drop in psi; HHP = hydraulic horsepower.','1714 is the rounded oilfield power conversion denominator.'],
 ['Total nozzle flow area is the sum of the open circular areas of identical nozzles.','N = number of nozzles; size = diameter designation in 32nds of an inch; TFA = total flow area.','π is the circle constant; divide the nozzle designation by 32 to obtain inches.'],
 ['Average nozzle velocity is the bulk speed through the supplied total nozzle area.','Q = flow in US gpm; TFA = total flow area in in².','231 in³/US gal; 12 in/ft; 60 s/min; 720 = 12 × 60.'],
 ['Hydraulic power intensity is the bit hydraulic power divided by the nominal circular bit face area.','Q = flow; ΔP = bit pressure drop; D = bit diameter; HHP = hydraulic horsepower.','1714 converts oilfield pressure-flow units to hp; π is the circle constant.'],
 ['Internal pipe fluid velocity is the mean fluid speed through the full circular pipe bore.','Q = flow; ID = internal diameter; A = cross-sectional area.','π is the circle constant; 231 in³/US gal; 12 in/ft; 60 s/min.'],
 ['Theoretical circulation time is the time to move a specified fluid volume at constant flow.','V = fluid volume in bbl; Q = flow in US gpm.','1 bbl = 42 US gal.'],
 ['Buoyancy factor describes the fraction of ideal weight in air remaining when immersed.','ρm = fluid density; ρs = material density; β = buoyancy factor.','Both densities must be in the same units. The ratio is dimensionless.'],
 ['Buoyed string weight is ideal apparent string weight after buoyancy correction.','Wair = total weight in air; ρm = mud density; ρs = material density; β = buoyancy factor.','Use total force in lbf, not linear weight; densities use the same units.'],
 ['Axial weight component is the component of gravity along a straight inclined section.','W = buoyed section weight; θ = inclination from vertical.','π/180 converts degrees to radians for the cosine calculation.'],
 ['Straight-section drag is the ideal sliding friction magnitude from gravity-only contact.','W = buoyed weight; θ = inclination from vertical; μ = friction coefficient.','π/180 converts degrees to radians; μ is dimensionless.'],
 ['Rotational friction torque is the ideal friction force times the supplied contact radius.','W = buoyed weight; θ = inclination; μ = friction coefficient; r = contact radius.','π/180 converts degrees to radians; 12 in = 1 ft.']
];
export function workedCalculation(i,v){
 const expected=calculate(i,v),c=calculators[i],steps=[];
 const f=show;
 function step(label,expr,value,unit=''){
  if(!Number.isFinite(value))throw Error('Intermediate arithmetic exceeds numeric range.');
  steps.push([steps.length+1,label,expr+' = '+f(value)+(unit?' '+unit:'')]);return value;
 }
 const mul=(label,a,b,u)=>step(label,f(a)+' × '+f(b),a*b,u);
 const div=(label,a,b,u)=>step(label,f(a)+' ÷ '+f(b),a/b,u);
 const add=(label,a,b,u)=>step(label,f(a)+' + '+f(b),a+b,u);
 const sub=(label,a,b,u)=>step(label,f(a)+' − '+f(b),a-b,u);
 const sq=(label,a,u)=>step(label,f(a)+'²',a**2,u);
 function circle(d){return div('Divide π × diameter squared by 4 to obtain the circular area',mul('Multiply the squared diameter by π',Math.PI,sq('Square the diameter',d,'in²'),'in²'),4,'in²');}
 function annulus(h,p){const diff=sub('Subtract the smaller diameter from the larger diameter',h,p,'in'),sum=add('Add the two diameters',h,p,'in');const product=mul('Multiply difference by sum (equivalent to larger diameter² minus smaller diameter²)',diff,sum,'in²');return div('Divide by 4 to obtain the annular area',mul('Multiply the difference of squared diameters by π',Math.PI,product,'in²'),4,'in²');}
 function volume(a,l){const cubic=mul('Convert area × length from in²·ft to cubic inches',mul('Multiply area by length',a,l,'in²·ft'),12,'in³');return div('Divide by 231 × 42 cubic inches per barrel',cubic,mul('Calculate cubic inches in one barrel',231,42,'in³/bbl'),'bbl');}
 function pump(d,s,e){const n=mul('Multiply the cylinder count by π',3,Math.PI,'');const area=div('Divide by 4 for the three-cylinder area',mul('Multiply by liner diameter squared',n,sq('Square liner diameter',d,'in²'),'in²'),4,'in²');const cubic=mul('Multiply total cylinder area by stroke length',area,s,'in³/stroke');const gal=div('Convert cubic inches to US gallons',cubic,231,'US gal/stroke');return div('Divide by 100 to apply percentage efficiency',mul('Multiply theoretical gallons by entered efficiency percentage',gal,e,'US gal/stroke × %'),100,'US gal/stroke');}
 function hp(q,p){return div('Convert the pressure-flow product to hydraulic horsepower',mul('Multiply flow rate by pressure drop',q,p,'US gpm·psi'),1714,'hp');}
 function vel(q,a){const n=mul('Convert flow to cubic inches per minute',q,231,'in³/min');const d=mul('Multiply 12 in/ft by 60 s/min',12,60,'');return div('Divide to obtain mean speed in feet per second',n,mul('Multiply the conversion product by flow area',d,a,''),'ft/s');}
 function bf(m,s){return sub('Subtract the density ratio from 1',1,div('Divide mud density by material density',m,s,'ratio'),'ratio');}
 function trig(a,kind){const rad=div('Convert degrees to radians',mul('Multiply inclination by π',a,Math.PI,''),180,'rad');const t=kind==='cos'?(a===90?0:a===0?1:Math.cos(rad)):(a===90?1:a===0?0:Math.sin(rad));return step('Evaluate '+kind+' of inclination (exact endpoint values at 0° and 90°)',kind+'('+f(rad)+' rad)',t,'');}
 function drag(w,a,m){return mul('Multiply the normal weight component by the friction coefficient',mul('Find the normal weight component',w,trig(a,'sin'),'lbf'),m,'lbf');}
 let r;
 switch(i){
 case 0:r=mul('Multiply pressure gradient by true vertical depth',mul('Calculate pressure gradient',0.052,v[0],'psi/ft'),v[1],'psi');break;
 case 1:r=add('Add the equivalent density increase to mud weight',v[0],div('Convert annular loss to equivalent density',v[2],mul('Multiply conversion factor by TVD',0.052,v[1],'psi/ppg'),'ppg'),'ppg');break;
 case 2:r=div('Divide converted flow by converted annular area',mul('Convert flow to cubic inches per minute',v[0],231,'in³/min'),mul('Multiply annular area by 12 in/ft',12,annulus(v[1],v[2]),'in³/ft'),'ft/min');break;
 case 3:r=volume(annulus(v[0],v[1]),v[2]);break;
 case 4:r=div('Divide by total time to obtain the percentage',mul('Multiply NPT hours by 100',100,v[0],''),v[1],'%');break;
 case 5:r=mul('Multiply pressure by the psi-to-bar factor',v[0],0.06894757293168,'bar');break;
 case 6:r=mul('Multiply entered density by the conversion factor',v[0],div('Divide kilograms per pound by cubic metres per gallon',0.45359237,0.003785411784,'(kg/m³)/ppg'),'kg/m³');break;
 case 7:r=volume(circle(v[0]),v[1]);break;
 case 8:r=volume(annulus(v[0],v[1]),v[2]);break;
 case 9:r=pump(v[0],v[1],v[2]);break;
 case 10:r=mul('Multiply volume per stroke by strokes per minute',pump(v[0],v[1],v[3]),v[2],'US gpm');break;
 case 11:r=hp(v[0],v[1]);break;
 case 12:{const d=div('Convert nozzle size from 32nds to inches',v[1],32,'in');const a=div('Divide nozzle count times π by 4',mul('Multiply number of nozzles by π',v[0],Math.PI,''),4,'');r=mul('Multiply the area factor by nozzle diameter squared',a,sq('Square nozzle diameter',d,'in²'),'in²');break;}
 case 13:r=vel(v[0],v[1]);break;
 case 14:r=div('Divide bit hydraulic horsepower by nominal circular bit face area',hp(v[0],v[1]),circle(v[2]),'hp/in²');break;
 case 15:r=vel(v[0],circle(v[1]));break;
 case 16:r=div('Divide fluid volume in gallons by flow per minute',mul('Convert barrels to US gallons',42,v[0],'US gal'),v[1],'min');break;
 case 17:r=bf(v[0],v[1]);break;
 case 18:r=mul('Multiply weight in air by buoyancy factor',v[0],bf(v[1],v[2]),'lbf');break;
 case 19:r=mul('Multiply buoyed weight by cosine of inclination',v[0],trig(v[1],'cos'),'lbf');break;
 case 20:r=drag(v[0],v[1],v[2]);break;
 case 21:r=div('Convert torque from inch-pounds-force to foot-pounds-force',mul('Multiply sliding friction magnitude by contact radius for the separate rotation-only model',drag(v[0],v[1],v[2]),v[3],'in·lbf'),12,'ft·lbf');break;
 default:throw Error('Missing worked example.');
 }
 if(Math.abs(r-expected)>1e-10*Math.max(1,Math.abs(expected)))throw Error('Worked arithmetic disagrees with calculator.');
 const [purpose,symbols,constants]=specs[i];
 return {purpose,symbols,constants,steps,value:r,expected,unit:c.unit};
}
