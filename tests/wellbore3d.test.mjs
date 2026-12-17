import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {trajectory,sample,parseSurvey} from '../docs/survey.mjs';
import {pointAtMd,sampleWell,toScene,extents,defaultCasing,validateCasing,defaultFormations,dlsColourValue,wellSummary} from '../docs/well-data.mjs';
const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b);
const st=trajectory(parseSurvey(sample));
test('interpolation returns the stations exactly',()=>{
 for(const s of st){const p=pointAtMd(st,s.md);near(p.tvd,s.tvd,1e-7);near(p.north,s.north,1e-7);near(p.east,s.east,1e-7);}
});
test('constant-build arc midpoint matches an explicit mid station',()=>{
 const coarse=trajectory([[0,0,0],[1000,0,0],[2000,90,30]]);
 const fine=trajectory([[0,0,0],[1000,0,0],[1500,45,30],[2000,90,30]]);
 const p=pointAtMd(coarse,1500),q=fine[2];
 near(p.tvd,q.tvd,1e-6);near(p.north,q.north,1e-6);near(p.east,q.east,1e-6);near(p.inc,45,1e-6);near(p.azi,30,1e-6);
});
test('invalid depth and short surveys are rejected',()=>{
 assert.throws(()=>pointAtMd(st,-1));assert.throws(()=>pointAtMd(st,1e9));assert.throws(()=>pointAtMd([st[0]],0));assert.throws(()=>pointAtMd(st,NaN));
});
test('sampling includes endpoints, is monotonic in MD and bounded',()=>{
 const pts=sampleWell(st);assert.equal(pts[0].md,0);assert.equal(pts.at(-1).md,3000);
 for(let i=1;i<pts.length;i++)assert.ok(pts[i].md>pts[i-1].md);
 assert.ok(sampleWell(trajectory([[0,0,0],[1e6,0,0]]),500).length<=500);
});
test('scene mapping: depth goes down, north goes to -z',()=>{
 const [x,y,z]=toScene({east:100,tvd:200,north:300});assert.deepEqual([x,y,z],[1,-2,-3]);
 const e=extents(sampleWell(st));assert.ok(e.size[1]>0&&e.min[1]<0);
});
test('casing defaults validate and bad programs are reported',()=>{
 const c=defaultCasing(3000);assert.deepEqual(validateCasing(c,3000),[]);
 const bad=[{name:'A',od:9,shoeMd:2000},{name:'B',od:10,shoeMd:1000},{name:'C',od:5,shoeMd:9000}];
 const p=validateCasing(bad,3000);for(const t of ['deeper','smaller','below total depth'])assert.ok(p.some(x=>x.includes(t)),t);
});
test('formations tile the depth range and DLS colour scale clamps',()=>{
 const f=defaultFormations(5000);assert.equal(f[0].topTvd,0);for(let i=1;i<f.length;i++)assert.equal(f[i].topTvd,f[i-1].baseTvd);
 assert.equal(dlsColourValue(null),0);assert.equal(dlsColourValue(12),1);assert.equal(dlsColourValue(3),.5);
 const s=wellSummary(st);assert.equal(s.totalMd,3000);assert.ok(s.maxDls>0);
});
test('page pins Three.js, keeps fallback and educational notice',()=>{
 const page=readFileSync(new URL('../docs/wellbore3d.html',import.meta.url),'utf8');
 assert.match(page,/three@\d+\.\d+\.\d+/);assert.match(page,/id="well-fallback"/);assert.match(page,/Educational only/);assert.match(page,/radii are exaggerated/);
});
