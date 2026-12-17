import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculators,calculate} from '../docs/calculators.mjs';
import {workedCalculation} from '../docs/worked.mjs';
import {unitAwareReport,displayCalculator} from '../docs/units.mjs';
import {makeReport} from '../docs/report.mjs';
for(const [i,c] of calculators.entries()){
 test('worked report: '+c.name,()=>{
  const values=c.fields.map(f=>f[1]),w=workedCalculation(i,values);
  assert.ok(w.purpose&&w.symbols&&w.constants&&w.steps.length);
  assert.ok(Math.abs(w.value-calculate(i,values))<=1e-10*Math.max(1,Math.abs(w.expected)));
  for(const metric of [false,true]){
   const r=unitAwareReport(i,displayCalculator(i,metric).fields.map(f=>f[1]),metric);
   const html=makeReport(r);
   for(const label of ['Understand the calculation','Step-by-step calculation','Final answer in original units','Interpret the result'])assert.ok(html.includes(label));
   assert.ok(r.sections.find(s=>s.title.includes('Step-by-step')).rows.every((row,j)=>row[0]===j+1&&row[1]&&row[2].includes(' = ')));
  }
 });
}
test('user hydrostatic example',()=>{const w=workedCalculation(0,[15,8516]);assert.equal(w.value,6642.48);assert.ok(w.steps[0][2].includes('0.78 psi/ft'));assert.ok(w.steps[1][2].includes('6642.48 psi'));});
test('zero and angular limits',()=>{for(const [i,v] of [[0,[15,0]],[2,[0,8.5,5]],[4,[0,24]],[9,[6,12,0]],[17,[50,50]],[19,[100,90]],[20,[100,0,.2]],[21,[100,0,.2,3]]])assert.equal(workedCalculation(i,v).value,0);});
test('invalid inputs cannot generate report',()=>assert.throws(()=>workedCalculation(1,[10,0,260])));
