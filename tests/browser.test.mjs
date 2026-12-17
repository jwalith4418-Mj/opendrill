import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../docs/calculators.mjs';
const cases=[[0,[10,10000],5200],[1,[10,10000,260],10.5],[2,[400,8.5,5],207.49088877],[3,[8.5,5,1000],45.89989267],[4,[6,24],25],[5,[100],6.894757293168],[6,[10],1198.26427317]];
for(const [i,args,expected] of cases)test('example '+i,()=>assert.ok(Math.abs(calculate(i,args)-expected)<1e-6));
for(const [i,args] of [[0,[0,1000]],[1,[10,0,200]],[2,[400,5,5]],[3,[8,9,100]],[4,[25,24]],[5,[-1]],[6,[NaN]],[0,[10]]])test('reject '+i+' '+args,()=>assert.throws(()=>calculate(i,args)));

for(const [i,args,expected] of [[7,[4,1000],15.542820796981042],[8,[5,4,1000],8.742836698301836],[9,[6,12,95],4.186070211146919],[10,[6,12,100,95],418.60702111469186]])test('geometry/pump example '+i,()=>assert.ok(Math.abs(calculate(i,args)-expected)<1e-6));
for(const [i,args] of [[7,[0,1000]],[8,[4,5,1000]],[9,[6,12,101]],[10,[6,12,-1,95]]])test('geometry/pump reject '+i,()=>assert.throws(()=>calculate(i,args)));
test('volume conservation',()=>assert.ok(Math.abs(calculate(7,[4,1000])+calculate(8,[5,4,1000])-calculate(7,[5,1000]))<1e-9));
test('zero efficiency',()=>assert.equal(calculate(9,[6,12,0]),0));

for(const [i,args,expected] of [[11,[171.4,1000],100],[12,[3,16],3*Math.PI/16],[13,[720,231],1],[14,[171.4,1000,2],100/Math.PI],[15,[720,2],231/Math.PI],[16,[100,400],10.5]])test('hydraulics example '+i,()=>assert.ok(Math.abs(calculate(i,args)-expected)<1e-9));
test('hydraulics zero flow',()=>{assert.equal(calculate(11,[0,1000]),0);assert.equal(calculate(13,[0,1]),0);});
test('invalid nozzle counts and sizes',()=>{for(const args of [[0,12],[3,0],[1.5,12],[3,12.5]])assert.throws(()=>calculate(12,args));});
test('invalid denominators',()=>{for(const [i,args] of [[13,[100,0]],[14,[100,100,0]],[15,[100,0]],[16,[100,0]]])assert.throws(()=>calculate(i,args));});
test('invalid pressure',()=>assert.throws(()=>calculate(11,[100,-1])));

for(const [i,args,expected] of [[17,[10,50],0.8],[18,[10000,10,50],8000],[19,[8000,60],4000],[20,[8000,30,0.2],800],[21,[8000,30,0.2,3],200]])test('torque drag example '+i,()=>assert.ok(Math.abs(calculate(i,args)-expected)<1e-9));
test('angle endpoints',()=>{assert.equal(calculate(19,[100,90]),0);assert.equal(calculate(20,[100,0,0.2]),0);assert.equal(calculate(20,[100,90,0.2]),20);});
test('neutral buoyancy',()=>assert.equal(calculate(17,[50,50]),0));
test('invalid densities',()=>{for(const args of [[60,50],[10,0],[-1,50]])assert.throws(()=>calculate(17,args));});
test('invalid angles',()=>{for(const angle of [-1,91,NaN])assert.throws(()=>calculate(19,[100,angle]));});
test('invalid friction and radius',()=>{assert.throws(()=>calculate(20,[100,30,-0.1]));assert.throws(()=>calculate(21,[100,30,0.2,0]));});
