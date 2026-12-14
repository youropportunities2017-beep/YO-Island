import json
import secrets
import tempfile
import threading
import unittest
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from backend.server import make_server

class BackendTest(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.path=Path(self.tmp.name)/"test.sqlite3"
        self.token=secrets.token_urlsafe(32)
        self.server=make_server(self.path,self.token,0)
        self.thread=threading.Thread(target=self.server.serve_forever,daemon=True)
        self.thread.start()
        self.base=f"http://127.0.0.1:{self.server.server_port}/api/v1"
    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()
        self.tmp.cleanup()
    def call(self,path,method="GET",data=None,auth=False,headers=None):
        h=dict(headers or {})
        if auth: h["Authorization"]="Bearer "+self.token
        raw=None
        if data is not None:
            raw=json.dumps(data).encode()
            h["Content-Type"]="application/json"
        req=Request(self.base+path,data=raw,headers=h,method=method)
        try: response=urlopen(req,timeout=5)
        except HTTPError as e: response=e
        with response:
            return response.status,json.load(response)
    def sample(self):
        return {"type":"opportunity","title":"Փորձնական կրթաթոշակ","bodyText":"Demo only","locale":"hy"}
    def test_lifecycle(self):
        self.assertEqual(self.call("/admin/content","POST",self.sample())[0],401)
        status,row=self.call("/admin/content","POST",self.sample(),True)
        self.assertEqual(status,201)
        id=row["id"]
        self.assertEqual(row["status"],"draft")
        self.assertEqual(self.call("/public/content/"+id)[0],404)
        self.assertEqual(self.call("/public/content")[1]["items"],[])
        self.assertEqual(self.call("/admin/content/"+id,"PATCH",{**self.sample(),"title":"Edited","expectedVersion":9},True)[0],409)
        status,row=self.call("/admin/content/"+id,"PATCH",{**self.sample(),"title":"Edited","expectedVersion":1},True)
        self.assertEqual((status,row["version"]),(200,2))
        status,row=self.call("/admin/content/"+id+"/publish","POST",{"expectedVersion":2},True)
        self.assertEqual((status,row["status"]),(200,"published"))
        public=self.call("/public/content/"+id)[1]
        self.assertEqual(public["title"],"Edited")
        self.assertNotIn("version",public)
        self.assertEqual(self.call("/admin/content/"+id+"/revisions")[0],401)
        self.assertEqual(self.call("/admin/content/"+id,"PATCH",{**self.sample(),"expectedVersion":3},True)[0],409)
        self.assertEqual(self.call("/admin/content/"+id+"/archive","POST",{"expectedVersion":3},True)[0],200)
        self.assertEqual(self.call("/public/content/"+id)[0],404)
        self.assertEqual(self.call("/public/content")[1]["items"],[])
        self.assertEqual([r["action"] for r in self.call("/admin/content/"+id+"/revisions",auth=True)[1]["items"]],["archive","publish","edit","create"])
    def test_validation_and_origin(self):
        self.assertEqual(self.call("/admin/content","POST",{**self.sample(),"title":"<script>"},True)[0],422)
        self.assertEqual(self.call("/admin/content","POST",{**self.sample(),"status":"published"},True)[0],422)
        self.assertEqual(self.call("/admin/content",auth=True)[1]["items"],[])
        self.assertEqual(self.call("/health",headers={"Origin":"https://example.com"})[0],403)
        self.assertEqual(self.call("/health",headers={"Host":"example.com"})[0],403)
        self.assertEqual(self.call("/public/content?limit=1000")[0],400)
        self.assertEqual(self.call("/public/content/not-an-id")[0],404)
    def test_pagination(self):
        for i in range(3):
            _,row=self.call("/admin/content","POST",self.sample(),True)
            self.assertEqual(self.call("/admin/content/"+row["id"]+"/publish","POST",{"expectedVersion":1},True)[0],200)
        _,page=self.call("/public/content?limit=2")
        self.assertEqual(len(page["items"]),2)
        _,rest=self.call("/public/content?limit=2&after="+page["nextCursor"])
        self.assertEqual(len(rest["items"]),1)
        self.assertIsNone(rest["nextCursor"])
        self.assertNotIn(rest["items"][0]["id"],[r["id"] for r in page["items"]])
if __name__=="__main__":
    unittest.main()
