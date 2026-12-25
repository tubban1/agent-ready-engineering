import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {runInNewContext} from "node:vm";
const root=resolve(fileURLToPath(new URL("../..",import.meta.url)));
const source=(path:string)=>readFileSync(resolve(root,path),"utf8");

test("unified public portal defaults to English and supports complete Chinese UI",()=>{
 const page=source("public/evaluations/index.html");
 const script=source("public/evaluations/i18n.js");
 const context={window:{} as {ARE_ZH?:Record<string,string>}};
 runInNewContext(script,context);
 assert.equal(page.match(/<html lang="en">/)?.length,1);
 assert.match(page,/id="enButton"/);
 assert.match(page,/id="zhButton"/);
 const keys=[...page.matchAll(/data-i18n="([^"]+)"/g)].map(x=>x[1]);
 const missing=[...new Set(keys)].filter(k=>!(context.window.ARE_ZH||{})[k!]);
 assert.deepEqual(missing,[],"Chinese must cover every visible static UI label");
 assert.match(source("public/evaluations/app.js"),/new URLSearchParams\(location.search\)/);
 assert.match(source("public/evaluations/app.js"),/window\.ARE_ZH/);
 assert.ok(source("public/evaluations/unified.css").includes("@media(max-width:1000px){.shell{grid-template-columns:minmax(0,1fr)}"),"mobile shell must not expand to table intrinsic width");
});
test("unified UI uses scoped assessment launcher and does not expose unpublished data",()=>{
 const html=source("public/evaluations/index.html");
 const js=source("public/evaluations/app.js");
 const ids=new Set([...html.matchAll(/id="([^"]+)"/g)].map(x=>x[1]));
 const requested=[...js.matchAll(/\$\("([^"]+)"\)/g)].map(x=>x[1]);
 assert.deepEqual([...new Set(requested)].filter(k=>!ids.has(k)),[],"JS must not use missing IDs");
 assert.doesNotMatch(js,/\/v2\/submit/);
 assert.match(js,/are_begin_assessment/);
 assert.match(js,/are_get_assessment_scope/);
 assert.match(js,/filter\(recordIsPublic\)/);
 assert.doesNotMatch(js,/evaluations\/seed\.json/);
 assert.equal(existsSync(resolve(root,"public/evaluations/seed.json")),false,"Remove unpublished local-research fallback from public deployment");
 assert.doesNotMatch(html,/batchGrid|batchProgress|batchDone/);
 assert.match(html,/id="submitForm"/);
 assert.match(html,/id="detailDialog"/);
});
test("retired benchmark web entry is absent; canonical evaluation portal stays linked",()=>{
 const config=JSON.parse(source("vercel.json"));
 const routes=[...(config.redirects||[]),...(config.rewrites||[])];
 for(const rule of routes){
  assert.doesNotMatch(rule.source,/^\/benchmark(?:\/|$)/,"do not restore retired benchmark alias");
 }
 assert.equal(existsSync(resolve(root,"public/benchmark")),false);
 assert.equal(existsSync(resolve(root,"public/benchmark.html")),false);
 assert.ok(existsSync(resolve(root,"public/evaluations/index.html")));
 assert.match(source("public/index.html"),/href="\/evaluations\/#preflight"/);
 assert.match(source("public/evaluations/app.js"),/new URLSearchParams\(location.search\)/);
});
test("publication projection excludes internal local projects, batches and unreviewed narratives",()=>{
 const sql=source("functions/are-reports/index.mjs");
 assert.match(sql,/WHERE source_kind='github_public'/);
 assert.match(sql,/THEN 'published_case' ELSE 'directory_only'/);
 assert.match(sql,/THEN findings ELSE '\[\]'::jsonb/);
 assert.match(sql,/THEN evidence ELSE '\[\]'::jsonb/);
 assert.match(sql,/'internal_batches_exposed',false/);
 assert.doesNotMatch(sql,/FROM are_eval\.batches/);
});

test("shared implementation path references umbrella without a new endpoint",()=>{
 assert.ok(source("public/index.html").includes("https://agentready.world2.co/methodology/"));
 assert.ok(source("mcp/src/server.ts").includes("https://agentready.world2.co/methodology/"));
});
