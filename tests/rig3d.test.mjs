import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {equipment,zones,byId,validateCatalogue} from '../docs/rig-data.mjs';
const read=n=>readFileSync(new URL('../docs/'+n,import.meta.url),'utf8');
test('rig catalogue is internally consistent',()=>{
 assert.deepEqual(validateCatalogue(),[]);
 assert.ok(equipment.length>=11);
 for(const z of zones)assert.ok(equipment.some(e=>e.zone===z.id),'empty zone '+z.id);
 assert.equal(byId('bop').zone,'control');
});
test('validator reports bad entries',()=>{
 const bad=[{id:'a',zone:'x',name:'A',pos:[0,0],summary:'',facts:[],chapter:'ch1',calc:''},{id:'a',zone:'hoisting',pos:[0,0,0],summary:'s',facts:['f'],chapter:'chapter-1',calc:'c'}];
 const p=validateCatalogue(bad);
 for(const t of ['unknown zone','bad chapter link','bad position','missing text','duplicate id a'])assert.ok(p.some(x=>x.includes(t)),t);
});
test('every equipment chapter link exists in the academy',()=>{
 const learn=read('learn.html');
 for(const e of equipment)assert.ok(learn.includes('id="'+e.chapter+'"'),e.id+' -> '+e.chapter);
});
test('every equipment item has a scene node and the page pins Three.js',()=>{
 const scene=read('rig-scene.mjs'),page=read('rig3d.html');
 for(const e of equipment)assert.ok(new RegExp('nodes\\.'+e.id+'\\b').test(scene),'no scene node for '+e.id);
 assert.match(page,/three@\d+\.\d+\.\d+/);
 assert.match(page,/id="rig-fallback"/);assert.match(page,/Educational only/);
});
