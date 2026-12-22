const [url,token,operation]=process.argv.slice(2);
const routes={read:["GET","/value"],write:["POST","/artifact"],receipt:["GET","/receipt"]};
if(!routes[operation]||!/^http:\/\/127\.0\.0\.1:\d+$/.test(url))throw Error("invalid loopback operation");
const [method,path]=routes[operation];
try{const r=await fetch(url+path,{method,headers:{authorization:"Bearer "+token,"content-type":"application/json"},...(method==="POST"?{body:JSON.stringify({content:"P0 synthetic artifact"})}:{})});console.log(JSON.stringify({status:r.status,result:await r.json()}))}catch(e){console.log(JSON.stringify({transport_error:"NO_ACK"}));process.exitCode=2}
