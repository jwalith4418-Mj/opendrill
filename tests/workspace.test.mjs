import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,writeFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
const pages=['index','bha','ddr','survey','rig3d','wellbore3d','learn'];
const read=name=>readFileSync(new URL('../docs/'+name,import.meta.url),'utf8');
test('all pages share navigation, branding, stylesheet and educational notices',()=>{
 for(const name of pages){const s=read(name+'.html');for(const v of ['class="app-sidebar"','./brand.svg','./workspace.css','id="main"','./learn.html','./bha.html','./ddr.html','./survey.html','aria-current="page"'])assert.ok(s.includes(v),name+': '+v);assert.ok(/educational/i.test(s));assert.equal((s.match(/aria-current="page"/g)||[]).length,1);}
 assert.ok(read('brand.svg').includes('viewBox="0 0 80 80"'));
});
test('all existing calculator and explorer DOM hooks retained',()=>{
 const expected={index:['filter','category','unit-system','count','calculators'],bha:['add','sample','clear','rows','result','diagram','report'],ddr:['sample','file','csv','analyze','report','result'],survey:['sample','file','csv','run','download','report','out']};
 for(const [page,ids] of Object.entries(expected)){const s=read(page+'.html');for(const id of ids)assert.equal((s.match(new RegExp('id="'+id+'"','g'))||[]).length,1,page+': '+id);}
});
test('inline modules parse and relative imports exist',()=>{
 const dir=mkdtempSync(join(tmpdir(),'opendrill-ui-'));
 try{for(const name of pages){const s=read(name+'.html');for(const m of s.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)){const file=join(dir,name+'.mjs');writeFileSync(file,m[1]);const r=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);for(const imp of m[1].matchAll(/from\s+['"]\.\/([^'"]+)['"]/g))assert.ok(existsSync(new URL('../docs/'+imp[1],import.meta.url)),imp[1]);}}}finally{rmSync(dir,{recursive:true,force:true});}
});
