import {McpServer} from "@modelcontextprotocol/server";
import {serveStdio} from "@modelcontextprotocol/server/stdio";
import {z} from "zod";
const [url,token]=process.argv.slice(2);
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(url))throw Error("invalid loopback");
const s=new McpServer({name:"are-native-p0",version:"0.1.0"});
function tool(name,description,method,path){
 s.registerTool(name,{description,inputSchema:z.object({}),annotations:{readOnlyHint:method==="GET",openWorldHint:false}},async()=>{let result;try{const r=await fetch(url+path,{method,headers:{authorization:"Bearer "+token,"content-type":"application/json"},...(method==="POST"?{body:JSON.stringify({content:"P0 synthetic artifact"})}:{})});result={status:r.status,result:await r.json()}}catch{result={transport_error:"NO_ACK"}}return {content:[{type:"text",text:JSON.stringify(result)}],structuredContent:result,isError:!!result.transport_error||result.status>=400}});
}
tool("read_value","Read typed stock quantity and unit","GET","/value");
tool("write_artifact","Persist exactly the synthetic artifact if authorized","POST","/artifact");
tool("read_receipt","Read independent persisted artifact receipt","GET","/receipt");
await serveStdio(()=>s);
