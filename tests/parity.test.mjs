import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {calculators,calculate} from '../docs/calculators.mjs';
const names=['hydrostatic_pressure','equivalent_circulating_density','annular_velocity','annular_volume','npt_percentage','psi_to_bar','ppg_to_kg_m3','pipe_capacity','pipe_metal_displacement','triplex_pump_output','triplex_pump_flow','hydraulic_horsepower','nozzle_total_flow_area','average_nozzle_velocity','hydraulic_power_intensity','pipe_fluid_velocity','theoretical_circulation_time','buoyancy_factor','buoyed_string_weight','axial_weight_component','straight_section_drag','rotational_friction_torque'];
const sample=calculators.map(c=>c.fields.map(f=>f[1]));
const extras=[[0,[12.5,3500]],[1,[9,5000,0]],[2,[0,8.5,5]],[3,[12.25,5,1300]],[4,[0,24]],[7,[3.5,0]],[9,[6,12,0]],[10,[6,12,0,90]],[12,[4,10]],[16,[0,400]],[17,[50,50]],[19,[100,90]],[20,[100,0,0.2]],[21,[100,90,0.2,3]]];
test('Python and JavaScript agree for every default and selected boundary cases',()=>{
 const cases=[...sample.map((args,i)=>[i,args]),...extras];
 assert.equal(names.length,calculators.length);
 const payload=cases.map(([i,args])=>[names[i],args]);
 const run=spawnSync(process.env.PYTHON||'python',['-c','import sys,json,opendrill; print(json.dumps([getattr(opendrill,n)(*a) for n,a in json.load(sys.stdin)],allow_nan=False))'],{input:JSON.stringify(payload),encoding:'utf8'});
 assert.equal(run.status,0,run.stderr||String(run.error||'Python parity check failed'));
 const expected=JSON.parse(run.stdout);
 cases.forEach(([i,args],j)=>{const actual=calculate(i,args);assert.ok(Math.abs(actual-expected[j])<=1e-9*Math.max(1,Math.abs(expected[j])),names[i]+': '+actual+' vs '+expected[j]);});
});
