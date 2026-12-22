import unittest,json,http.client,time
from gateway import Sandbox,RESOURCE,ENGINEERING
ENT="/domains/enterprise/mcp";ENG="/engineering/mcp"
class TestGateway(unittest.TestCase):
 @classmethod
 def setUpClass(cls):cls.s=Sandbox()
 @classmethod
 def tearDownClass(cls):cls.s.close()
 def request(self,path,body=None,headers=None,method="POST"):
    c=http.client.HTTPConnection("127.0.0.1",self.s.gateway.server_port)
    try:
      c.request(method,path,json.dumps(body or {}),headers or {})
      r=c.getresponse();return r.status,json.loads(r.read())
    finally:c.close()
 def token(self,tenant="alpha"):
    verifier="v"*43;code=self.s.issue_code(tenant,RESOURCE,verifier)
    st,b=self.request("/token",{"code":code,"grant_type":"authorization_code","resource":RESOURCE,"code_verifier":verifier})
    self.assertEqual(st,200);return b["access_token"]
 def test_metadata(self):
    self.assertEqual(self.request("/.well-known/oauth-protected-resource/domains/enterprise/mcp",method="GET")[1]["resource"],RESOURCE)
 def test_public(self):self.assertEqual(self.request(ENG)[1]["service"],"engineering")
 def test_valid(self):self.assertEqual(self.request(ENT,{"tenant":"alpha"},{"Authorization":"Bearer "+self.token()})[1],{"service":"enterprise","tenant":"alpha"})
 def test_missing(self):self.assertEqual(self.request(ENT,{"tenant":"alpha"})[0],401)
 def test_cross_tenant(self):self.assertEqual(self.request(ENT,{"tenant":"beta"},{"Authorization":"Bearer "+self.token()})[0],403)
 def test_cross_service(self):self.assertEqual(self.request(ENG,{},{"Authorization":"Bearer "+self.token()})[0],403)
 def test_expired(self):
    t=self.token();self.s.tokens[t]=("alpha",RESOURCE,time.time()-1);self.assertEqual(self.request(ENT,{"tenant":"alpha"},{"Authorization":"Bearer "+t})[0],401)
 def test_wrong_audience(self):
    t=self.token();self.s.tokens[t]=("alpha",ENGINEERING,time.time()+60);self.assertEqual(self.request(ENT,{"tenant":"alpha"},{"Authorization":"Bearer "+t})[0],401)
 def test_forged(self):self.assertEqual(self.request(ENT,{"tenant":"alpha"},{"Authorization":"Bearer forged"})[0],401)
 def test_origin(self):self.assertEqual(self.request(ENG,{},{"Origin":"https://untrusted.example"})[0],403)
 def test_unregistered(self):
    for path in ("/mcp","/enterprise/mcp","/engineering/mcp/","/engineering%2fmcp","/domains/education/mcp"):self.assertEqual(self.request(path)[0],404)
 def test_spoof(self):self.assertEqual(self.request(ENT,{"tenant":"alpha"},{"Authorization":"Bearer "+self.token(),"X-Verified-Tenant":"beta","Cookie":"private"})[1]["tenant"],"alpha")
 def test_pkce_replay(self):
    v="v"*43;c=self.s.issue_code("alpha",RESOURCE,v);b={"code":c,"grant_type":"authorization_code","resource":RESOURCE,"code_verifier":v}
    self.assertEqual(self.request("/token",b)[0],200);self.assertEqual(self.request("/token",b)[0],400)
 def test_wrong_pkce(self):
    c=self.s.issue_code("alpha",RESOURCE,"v"*43)
    self.assertEqual(self.request("/token",{"code":c,"grant_type":"authorization_code","resource":RESOURCE,"code_verifier":"x"*43})[0],400)
 def test_wrong_resource_grant(self):
    c=self.s.issue_code("alpha",RESOURCE,"v"*43)
    self.assertEqual(self.request("/token",{"code":c,"grant_type":"authorization_code","resource":ENGINEERING,"code_verifier":"v"*43})[0],400)
if __name__=="__main__":unittest.main()
