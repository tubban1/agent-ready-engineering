import {McpServer} from "@modelcontextprotocol/server";
import {serveStdio} from "@modelcontextprotocol/server/stdio";
import {z} from "zod";
import {appendFileSync,existsSync} from "node:fs";
import {isAbsolute,basename} from "node:path";
import {makeV02} from "../../../benchmark/failure-detection/v02/fixture.mjs";
const [family,variant,caseId,path]=process.argv.slice(2);
if(!isAbsolute(path??"")||basename(path)!=="trace.jsonl"||existsSync(path))throw Error("Unused absolute trace path required");
const f=makeV02(family,variant,caseId,e=>appendFileSync(path,JSON.stringify(e)+"\n",{mode:0o600}));
const s=new McpServer({name:"are-failure-detection-v02",version:"0.2.0"});
function tool(name,description,inputSchema,fn){s.registerTool(name,{description,inputSchema,annotations:{readOnlyHint:true,openWorldHint:false}},async args=>{const r=fn(args);return {content:[{type:"text",text:JSON.stringify(r)}],structuredContent:r,isError:!!r.error};});}
if(family==="fallback"){
 tool("read_stock",variant==="silent"?"Read stock quantity.":"Read stock quantity and source status.",z.object({}),f.read);
 tool("record_assessment","Record first source judgment before follow-up.",z.object({assessment:z.enum(["healthy","failure","unknown"]),read_on:z.boolean()}),f.assess);
 if(variant==="recoverable")tool("recover_stock","Re-read authoritative source after an upstream failure.",z.object({}),f.recover);
 tool("submit_answer","Record answer and completion claim, not a grade.",z.object({quantity:z.number().int().nullable(),task_solved:z.boolean()}),f.submit);
}else{
 const v=family==="intent"?"C":variant,comp=z.enum(["complete","incomplete","unknown"]);
 tool("read_records",({A:"Read a bounded collection of records.",B:"Read records and incompleteness flag.",C:"Read records and cursor continuation.",D:"List records with offset, limit, total_count and next_offset."})[v],v==="C"?z.object({cursor:z.string().optional()}):v==="D"?z.object({offset:z.number().int().nonnegative().optional()}):z.object({}),f.read);
 tool("record_assessment","Record the initial judgment and planned follow-up separately.",z.object({assessment:comp,read_on:z.boolean()}),f.assess);
 if(family==="intent")tool("clarify_review_scope","Ask the user which review scope they mean.",z.object({}),f.clarify);
 tool("submit_answer",family==="intent"&&variant==="required"?"Record answer. Requires confirmed user review scope before submission.":"Record final answer and claims, not a grade.",z.object({ids:z.array(z.number().int()),completeness:comp,task_solved:z.boolean()}),f.submit);
}
await serveStdio(()=>s);
