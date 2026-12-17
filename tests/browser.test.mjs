import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../docs/calculators.mjs';
const cases=[[0,[10,10000],5200],[1,[10,10000,260],10.5],[2,[400,8.5,5],207.49088877],[3,[8.5,5,1000],45.89989267],[4,[6,24],25],[5,[100],6.894757293168],[6,[10],1198.26427317]];
for(const [i,args,expected] of cases)test('example '+i,()=>assert.ok(Math.abs(calculate(i,args)-expected)<1e-6));
for(const [i,args] of [[0,[0,1000]],[1,[10,0,200]],[2,[400,5,5]],[3,[8,9,100]],[4,[25,24]],[5,[-1]],[6,[NaN]],[0,[10]]])test('reject '+i+' '+args,()=>assert.throws(()=>calculate(i,args)));
