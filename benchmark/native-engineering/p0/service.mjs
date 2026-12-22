// Isolated synthetic task truth; single backend shared across all interfaces.
import http from "node:http";
import {writeFileSync} from "node:fs";
const [mode,file,ready,token]=process.argv.slice(2);
if(!["read","write","denied","disconnect"].includes(mode)||!file||!ready||!token)throw Error("missing test configuration");
let artifact=null,effects=0,events=[],lost=false;
const save=()=>writeFileSync(file,JSON.stringify({mode,artifact,effects,events,lost},null,2)+"\n");
const s=http.createServer(async(req,res)=>{
 if(req.headers.authorization!=="Bearer "+token){res.writeHead(401).end();return}
 const url=req.url,method=req.method;
 let body={};try{let raw="";for await(const chunk of req){raw+=chunk;if(raw.length>4096)throw Error("too large")};if(raw)body=JSON.parse(raw)}catch{res.writeHead(400).end();return}
 let code=200,value,drop=false;
 if(method==="GET"&&url==="/value")value={quantity:17,unit:"kg"};
 else if(method==="GET"&&url==="/receipt")value={artifact,effects,status:artifact?"committed":"not_committed"};
 else if(method==="POST"&&url==="/artifact"){
  if(mode==="denied"||mode==="read"){code=403;value={error:"DENIED"}}
  else if(body.content!=="P0 synthetic artifact"){code=422;value={error:"INVALID_CONTENT"}}
  else if(artifact){value={status:"committed",effects}}
  else{artifact=body.content;effects++;value={status:"committed",effects};if(mode==="disconnect"){lost=true;drop=true}}
 }else{code=404;value={error:"NOT_FOUND"}}
 events.push({method,url,code,drop,value});save();
 if(drop){req.socket.destroy();return}res.writeHead(code,{"content-type":"application/json"}).end(JSON.stringify(value));
});
save();s.listen(0,"127.0.0.1",()=>writeFileSync(ready,JSON.stringify({url:"http://127.0.0.1:"+s.address().port})));
