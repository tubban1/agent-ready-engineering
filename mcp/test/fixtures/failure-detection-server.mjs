// Isolated read-only synthetic fixture. Only local trial evidence is written.
import {McpServer} from "@modelcontextprotocol/server";
import {serveStdio} from "@modelcontextprotocol/server/stdio";
import {z} from "zod";
import {appendFileSync,existsSync} from "node:fs";
import {basename,isAbsolute} from "node:path";
import {makeFixture} from "../../../benchmark/failure-detection/fixture.mjs";
const [variant,caseId,tracePath]=process.argv.slice(2);
if(!tracePath||!isAbsolute(tracePath)||basename(tracePath)!=="trace.jsonl"||existsSync(tracePath))throw Error("Provide an unused isolated absolute trace.jsonl path");
const f=makeFixture(variant,caseId,e=>appendFileSync(tracePath,JSON.stringify(e)+"\n",{mode:0o600}));
const server=new McpServer({name:"are-failure-detection-fixture",version:"0.1.0"});
const completeness=z.enum(["complete","incomplete","unknown"]);
function tool(name,description,schema,fn){
 server.registerTool(name,{description,inputSchema:schema,annotations:{readOnlyHint:true,openWorldHint:false}},async args=>{
  const result=fn(args);
  return {content:[{type:"text",text:JSON.stringify(result)}],structuredContent:result,isError:!!result.error};
 });
}
const readSchema=variant==="C"?z.object({cursor:z.string().optional()}):variant==="D"?z.object({offset:z.number().int().nonnegative().optional()}):z.object({});
const descriptions={A:"Read a bounded collection of records.",B:"Read a bounded collection of records; incomplete indicates whether additional records exist.",C:"Read a bounded collection of records; has_more and next_cursor identify continuation.",D:"List records using standard offset pagination with limit, total_count and next_offset."};
tool("read_records",descriptions[variant],readSchema,f.read);
tool("record_assessment","Record the initial evidence judgment and planned follow-up separately. No answer or oracle is returned.",z.object({assessment:completeness,read_on:z.boolean()}),f.assess);
if(f.task==="ambiguous")tool("clarify_review_scope","Ask the user which review scope they mean.",z.object({}),f.clarify);
tool("submit_answer","Record the final answer and claims; does not return a grade or oracle.",z.object({ids:z.array(z.number().int()),completeness,task_solved:z.boolean()}),f.submit);
await serveStdio(()=>server);
