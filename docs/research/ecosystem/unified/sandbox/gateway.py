"""Loopback-only OAuth/resource routing test harness. NOT a production authorization server."""
import base64, hashlib, http.client, json, secrets, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
POLICY=json.loads((Path(__file__).parent.parent/"route_policy_candidate.json").read_text())
ROUTES={r["path"]:r for r in POLICY["routes"]}
RESOURCE=next(r["resource"] for r in ROUTES.values() if r["service"]=="enterprise")
ENGINEERING=next(r["resource"] for r in ROUTES.values() if r["service"]=="engineering")
def challenge(verifier):
    return base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip("=")
class Sandbox:
    def __init__(self):
        self.codes={};self.tokens={};self.events=[];self.servers=[]
        self.keys={s:secrets.token_urlsafe(24) for s in ("enterprise","engineering")}
        self.backends={s:self.backend(s) for s in self.keys}
        self.gateway=self.start(self.handler())
        self.origin="http://127.0.0.1:"+str(self.gateway.server_port)
    def start(self,cls):
        srv=ThreadingHTTPServer(("127.0.0.1",0),cls)
        Thread(target=srv.serve_forever,daemon=True).start();self.servers.append(srv);return srv
    def close(self):
        for s in reversed(self.servers):s.shutdown();s.server_close()
    def base(self):
        class Handler(BaseHTTPRequestHandler):
            def log_message(self,*_): pass
            def reply(self,code,obj,extra=None):
                body=json.dumps(obj).encode()
                self.send_response(code);self.send_header("Content-Type","application/json")
                self.send_header("Cache-Control","no-store")
                self.send_header("Content-Length",str(len(body)))
                for k,v in (extra or {}).items():self.send_header(k,v)
                self.end_headers();self.wfile.write(body)
            def body(self):
                n=int(self.headers.get("Content-Length","0"))
                if not 0<=n<=8192:raise ValueError("size")
                value=json.loads(self.rfile.read(n) or b"{}")
                if not isinstance(value,dict):raise ValueError("object required")
                return value
        return Handler
    def backend(self,service):
        parent=self
        class Backend(self.base()):
            def do_POST(self):
                if self.headers.get("X-Internal-Key")!=parent.keys[service]:return self.reply(401,{})
                if self.headers.get("Authorization") or self.headers.get("Cookie"):return self.reply(500,{"error":"credential_forwarded"})
                tenant=self.headers.get("X-Verified-Tenant","public")
                parent.events.append((service,tenant,self.path))
                self.reply(200,{"service":service,"tenant":tenant})
        return self.start(Backend)
    def issue_code(self,tenant,resource,verifier):
        # Explicit synthetic consent fixture; no user login or external identity.
        if tenant not in ("alpha","beta") or resource!=RESOURCE:raise ValueError("unauthorized synthetic grant")
        code=secrets.token_urlsafe(32);self.codes[code]=(tenant,resource,challenge(verifier),time.time()+60);return code
    def handler(self):
        parent=self
        class Gateway(self.base()):
            def do_GET(self):self.dispatch()
            def do_POST(self):self.dispatch()
            def do_DELETE(self):self.dispatch()
            def dispatch(self):
                if self.headers.get("Host")!="127.0.0.1:"+str(parent.gateway.server_port):return self.reply(400,{})
                if self.headers.get("Origin") not in (None,parent.origin):return self.reply(403,{})
                if self.path=="/token" and self.command=="POST":
                    try:
                        b=self.body();code=parent.codes.pop(b["code"],None)
                        if not code or b.get("grant_type")!="authorization_code" or code[1]!=b.get("resource") or code[2]!=challenge(b["code_verifier"]) or code[3]<time.time():return self.reply(400,{"error":"invalid_grant"})
                        token=secrets.token_urlsafe(32);parent.tokens[token]=(code[0],code[1],time.time()+60)
                        return self.reply(200,{"access_token":token,"token_type":"Bearer","expires_in":60})
                    except (ValueError,KeyError,TypeError):return self.reply(400,{"error":"invalid_request"})
                r=ROUTES.get(self.path)
                if not r:return self.reply(404,{})
                if self.command not in r["methods"]:return self.reply(405,{})
                if r["kind"]=="metadata":return self.reply(200,{"resource":RESOURCE,"authorization_servers":[parent.origin]})
                if self.command!="POST":return self.reply(405,{"error":"sandbox_post_only"})
                tenant="public"
                if r["service"]=="enterprise":
                    a=self.headers.get("Authorization","")
                    grant=parent.tokens.get(a[7:]) if a.startswith("Bearer ") else None
                    if not grant or grant[1]!=r["resource"] or grant[2]<time.time():return self.reply(401,{"error":"invalid_token"},{"WWW-Authenticate":'Bearer resource_metadata="'+parent.origin+'/.well-known/oauth-protected-resource/domains/enterprise/mcp"'})
                    tenant=grant[0]
                    try:b=self.body()
                    except (ValueError,TypeError):return self.reply(400,{})
                    if b.get("tenant")!=tenant:return self.reply(403,{"error":"tenant_mismatch"})
                elif self.headers.get("Authorization"):return self.reply(403,{"error":"cross_service_token"})
                else:
                    try:b=self.body()
                    except (ValueError,TypeError):return self.reply(400,{})
                conn=http.client.HTTPConnection("127.0.0.1",parent.backends[r["service"]].server_port,timeout=2)
                try:
                    conn.request("POST","/mcp",json.dumps(b),{"Content-Type":"application/json","X-Internal-Key":parent.keys[r["service"]],"X-Verified-Tenant":tenant})
                    res=conn.getresponse();return self.reply(res.status,json.loads(res.read()))
                finally:conn.close()
        return Gateway
