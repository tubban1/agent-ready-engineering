import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,readdirSync} from 'node:fs';
import {resolve,join,relative,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const textExtensions=new Set(['.html','.js','.css','.json','.jsonl','.txt','.md','.yaml','.yml','.csv','.svg']);
function* walk(path){
 for(const item of readdirSync(path,{withFileTypes:true})){
  const full=join(path,item.name);
  if(item.isDirectory())yield* walk(full);
  else if(item.isFile()&&textExtensions.has(extname(item.name)))yield full;
 }
}
test('public portal and current user-readable knowledge/operations docs use service identity, not deployment provider',()=>{
 const paths=['public','data','specification','principles','references','adoption','docs/standards','docs/operations','docs/prompts'].flatMap(dir=>[...walk(join(root,dir))]);
 paths.push(join(root,'README.md'),join(root,'README.zh.md'));
 const offenders=paths.filter(path=>/vercel/i.test(readFileSync(path,'utf8'))).map(path=>relative(root,path));
 assert.deepEqual(offenders,[]);
});
test('task board does not embed provider branding or preview links',()=>{
 const page=readFileSync(join(root,'functions/are-intake/pipeline-page.mjs'),'utf8');
 assert.doesNotMatch(page,/vercel/i);
 assert.match(page,/are\.world2\.co/);
});
