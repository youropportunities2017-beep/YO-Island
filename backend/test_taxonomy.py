import sqlite3
from backend.test_server import BackendTest
from backend.server import initialize
from pathlib import Path

class TaxonomyTest(BackendTest):
    def test_taxonomy_assignment(self):
        def term(kind,title,parent=None):
            status,row=self.call("/admin/taxonomy","POST",{"kind":kind,"title":title,"parentId":parent},True)
            self.assertEqual(status,201)
            return row
        self.assertEqual(self.call("/admin/taxonomy")[0],401)
        root=term("category","Կրթություն")
        child=term("category","Կրթաթոշակ",root["id"])
        tag=term("tag","Երիտասարդական")
        self.assertEqual(self.call("/admin/taxonomy","POST",{"kind":"tag","title":"երիտասարդական","parentId":None},True)[0],409)
        self.assertEqual(self.call("/admin/taxonomy","POST",{"kind":"category","title":"Third","parentId":child["id"]},True)[0],422)
        self.assertEqual(self.call("/admin/taxonomy/"+tag["id"],"PATCH",{"title":"Youth","expectedVersion":1},True)[0],200)
        self.assertEqual(self.call("/admin/taxonomy/"+tag["id"],"PATCH",{"title":"Old","expectedVersion":1},True)[0],409)
        _,row=self.call("/admin/content","POST",self.sample(),True)
        path="/admin/content/"+row["id"]
        assignment={"categoryId":child["id"],"tagIds":[tag["id"]],"expectedVersion":1}
        self.assertEqual(self.call(path+"/taxonomy","PATCH",{**assignment,"tagIds":[child["id"]]},True)[0],422)
        self.assertEqual(self.call(path+"/taxonomy","PATCH",assignment)[0],401)
        status,saved=self.call(path+"/taxonomy","PATCH",assignment,True)
        self.assertEqual((status,saved["version"],saved["categoryId"],saved["tagIds"]),(200,2,child["id"],[tag["id"]]))
        self.assertEqual(self.call(path+"/taxonomy","PATCH",assignment,True)[0],409)
        self.assertEqual(self.call(path+"/taxonomy","PATCH",{**assignment,"expectedVersion":2},True)[1]["version"],2)
        self.assertEqual(self.call(path+"/publish","POST",{"expectedVersion":2},True)[0],200)
        self.assertEqual(self.call(path+"/taxonomy","PATCH",{**assignment,"expectedVersion":3},True)[0],409)
        self.assertNotIn("tagIds",self.call("/public/content/"+row["id"])[1])
        self.assertEqual(len(self.call(path+"/revisions",auth=True)[1]["items"]),3)
    def test_v1_database_migration(self):
        legacy=Path(self.tmp.name)/"legacy.sqlite3"
        with sqlite3.connect(legacy) as db:
            db.executescript(Path("backend/schema.sql").read_text())
            db.execute("INSERT INTO content VALUES (?,?,?,?,?,?,?,?,?,?)",("old","notice","Original","","hy","draft",1,"2026-01-01","2026-01-01",None))
        initialize(legacy)
        initialize(legacy)
        with sqlite3.connect(legacy) as db:
            self.assertEqual(db.execute("PRAGMA user_version").fetchone()[0],5)
            self.assertEqual(db.execute("SELECT title FROM content WHERE id='old'").fetchone()[0],"Original")
            self.assertEqual(db.execute("SELECT count(*) FROM taxonomy_terms").fetchone()[0],0)

    def test_label_batch(self):
        def term(title):
            status,row=self.call("/admin/taxonomy","POST",{"kind":"tag","title":title,"parentId":None},True)
            self.assertEqual(status,201)
            return row["id"]
        a,b=term("Source"),term("Target")
        _,first=self.call("/admin/content","POST",self.sample(),True)
        _,second=self.call("/admin/content","POST",self.sample(),True)
        ids=[first["id"],second["id"]]
        def get(id):
            return self.call("/admin/content/"+id,auth=True)[1]
        def batch(action,source,target,items,preview=True,fingerprint=""):
            return self.call("/admin/labels/batch","POST",{"action":action,"sourceId":source,"targetId":target,"items":items,"preview":preview,"fingerprint":fingerprint},True)
        def selected():
            return [{"id":id,"expectedVersion":get(id)["version"]} for id in ids]
        self.assertEqual(self.call("/admin/labels")[0],401)
        selection=selected()
        status,plan=batch("add",None,a,selection)
        self.assertEqual((status,plan["count"]),(200,2))
        self.assertEqual(get(ids[0])["tagIds"],[])
        self.assertEqual(batch("add",None,a,selection,False,"0"*64)[0],409)
        self.assertEqual(get(ids[0])["version"],1)
        self.assertEqual(batch("add",None,a,selection,False,plan["fingerprint"])[0],200)
        self.assertEqual(get(ids[0])["tagIds"],[a])
        self.assertEqual(batch("add",None,a,selection,False,plan["fingerprint"])[0],409)
        selection=selected()
        _,plan=batch("replace",a,b,selection)
        self.assertEqual(batch("replace",a,b,selection,False,plan["fingerprint"])[0],200)
        self.assertEqual(get(ids[1])["tagIds"],[b])
        selection=selected()
        _,plan=batch("remove",b,None,selection)
        self.assertEqual(batch("remove",b,None,selection,False,plan["fingerprint"])[0],200)
        self.assertEqual(get(ids[0])["tagIds"],[])
        selection=selected()
        _,plan=batch("add",None,a,selection)
        self.assertEqual(batch("add",None,a,selection,False,plan["fingerprint"])[0],200)
        self.assertEqual(self.call("/admin/content/"+ids[1]+"/publish","POST",{"expectedVersion":get(ids[1])["version"]},True)[0],200)
        _,plan=batch("merge",a,b,[])
        self.assertEqual(plan["count"],2)
        self.assertEqual(batch("merge",a,b,[],False,plan["fingerprint"])[0],200)
        self.assertEqual(get(ids[0])["tagIds"],[b])
        self.assertEqual(get(ids[1])["status"],"published")
        counts={t["id"]:t for t in self.call("/admin/labels",auth=True)[1]["items"]}
        self.assertEqual(counts[a]["total"],0)
        self.assertEqual((counts[b]["total"],counts[b]["draft"],counts[b]["published"]),(2,1,1))
        self.assertEqual(len(self.call("/admin/content/"+ids[0]+"/revisions",auth=True)[1]["items"]),6)

    def test_smart_collections(self):
        def term(kind,title):
            status,row=self.call("/admin/taxonomy","POST",{"kind":kind,"title":title,"parentId":None},True)
            self.assertEqual(status,201)
            return row["id"]
        category=term("category","Education")
        a,b=term("tag","Student"),term("tag","Funded")
        def record(title,tags,publish):
            _,r=self.call("/admin/content","POST",{**self.sample(),"title":title},True)
            path="/admin/content/"+r["id"]
            status,_=self.call(path+"/taxonomy","PATCH",{"categoryId":category,"tagIds":tags,"expectedVersion":1},True)
            self.assertEqual(status,200)
            if publish:
                self.assertEqual(self.call(path+"/publish","POST",{"expectedVersion":2},True)[0],200)
            return r["id"]
        both=record("ԿՐԹՈՒԹՅՈՒՆ Both",[a,b],True)
        one=record("Կրթություն One",[a],True)
        hidden=record("Կրթություն Draft",[a,b],False)
        data={"title":"Student funding","description":"Demo","type":"opportunity","categoryId":category,"query":"կրթություն","match":"all","enabled":False,"tagIds":[a,b]}
        self.assertEqual(self.call("/admin/collections")[0],401)
        self.assertEqual(self.call("/admin/collections","POST",{**data,"tagIds":[category]},True)[0],422)
        status,c=self.call("/admin/collections","POST",data,True)
        self.assertEqual(status,201)
        private="/admin/collections/"+c["id"]
        public="/public/collections/"+c["id"]+"/results"
        self.assertEqual(self.call(public)[0],404)
        status,result=self.call(private+"/results",auth=True)
        self.assertEqual((status,result["total"]),(200,1))
        self.assertEqual([r["id"] for r in result["items"]],[both])
        self.assertEqual(self.call(private,"PATCH",{**data,"enabled":True,"match":"any","expectedVersion":1},True)[0],200)
        self.assertEqual(self.call(private,"PATCH",{**data,"expectedVersion":1},True)[0],409)
        status,result=self.call(public+"?limit=1")
        self.assertEqual((status,result["total"]),(200,2))
        self.assertNotIn("tagIds",result["collection"])
        self.assertNotIn("version",result["items"][0])
        self.assertEqual(len(self.call(public+"?limit=1&after="+result["nextCursor"])[1]["items"]),1)
        self.assertEqual(self.call("/admin/content/"+hidden+"/publish","POST",{"expectedVersion":2},True)[0],200)
        self.assertEqual(self.call(public)[1]["total"],3)
        self.assertEqual(self.call("/admin/content/"+one+"/archive","POST",{"expectedVersion":3},True)[0],200)
        self.assertEqual(self.call(public)[1]["total"],2)

    def test_dynamic_pages(self):
        def collection(title,enabled):
            status,row=self.call("/admin/collections","POST",{"title":title,"description":"","type":"opportunity","categoryId":None,"query":"","match":"all","enabled":enabled,"tagIds":[]},True)
            self.assertEqual(status,201)
            return row
        a,b,c=collection("First",True),collection("Second",True),collection("Hidden",False)
        _,draft=self.call("/admin/content","POST",self.sample(),True)
        self.assertEqual(self.call("/admin/pages")[0],401)
        data={"title":"Education","intro":"Welcome","enabled":False,"collectionIds":[b["id"],c["id"],a["id"]]}
        self.assertEqual(self.call("/admin/pages","POST",{**data,"collectionIds":[a["id"],a["id"]]},True)[0],422)
        self.assertEqual(self.call("/admin/pages","POST",{**data,"collectionIds":["missing"]},True)[0],404)
        status,p=self.call("/admin/pages","POST",data,True)
        self.assertEqual(status,201)
        admin="/admin/pages/"+p["id"]
        public="/public/pages/"+p["id"]+"/results"
        self.assertEqual(self.call(public)[0],404)
        self.assertEqual(self.call("/public/pages")[1]["items"],[])
        status,result=self.call(admin+"/results",auth=True)
        self.assertEqual(status,200)
        self.assertEqual([s["collection"]["id"] for s in result["sections"]],[b["id"],a["id"]])
        self.assertEqual(result["sections"][0]["total"],0)
        self.assertEqual(self.call(admin,"PATCH",{**data,"enabled":True,"expectedVersion":1},True)[0],200)
        self.assertEqual(self.call(admin,"PATCH",{**data,"expectedVersion":1},True)[0],409)
        self.assertEqual(self.call("/admin/content/"+draft["id"]+"/publish","POST",{"expectedVersion":1},True)[0],200)
        status,result=self.call(public)
        self.assertEqual(status,200)
        self.assertNotIn("version",result["page"])
        self.assertEqual([s["total"] for s in result["sections"]],[1,1])
        self.assertEqual(self.call("/admin/content/"+draft["id"]+"/archive","POST",{"expectedVersion":2},True)[0],200)
        self.assertEqual(self.call(public)[1]["sections"][0]["total"],0)
        self.assertEqual(self.call(admin,"PATCH",{**data,"enabled":True,"collectionIds":[a["id"],b["id"]],"expectedVersion":2},True)[0],200)
        self.assertEqual([s["collection"]["id"] for s in self.call(public)[1]["sections"]],[a["id"],b["id"]])

    def test_dynamic_menu_initial(self):
        def page(title,enabled):
            status,p=self.call("/admin/pages","POST",{"title":title,"intro":"","enabled":enabled,"collectionIds":[]},True)
            self.assertEqual(status,201)
            return p
        a,b,c=page("Education",True),page("Hidden page",False),page("Youth",True)
        def item(p,title="",visible=True):
            return {"pageId":p["id"],"title":title,"visible":visible}
        groups=[{"title":"Learning","visible":True,"items":[item(b),item(a),item(c,"Hidden link",False)]},
                {"title":"Hidden group","visible":False,"items":[item(c)]},
                {"title":"Community","visible":True,"items":[item(c,"Youth programs")]}]
        self.assertEqual(self.call("/admin/menu")[0],401)
        self.assertEqual(self.call("/public/menu")[1],{"groups":[]})
        self.assertEqual(self.call("/admin/menu","PATCH",{"expectedVersion":1,"groups":[{"title":"Bad","visible":True,"items":[item(a),item(a)]}]},True)[0],422)
        status,saved=self.call("/admin/menu","PATCH",{"expectedVersion":1,"groups":groups},True)
        self.assertEqual((status,saved["version"]),(200,2))
        self.assertEqual(saved["groups"],groups)
        self.assertEqual(self.call("/admin/menu","PATCH",{"expectedVersion":1,"groups":[]},True)[0],409)
        public=self.call("/public/menu")[1]
        self.assertEqual([g["title"] for g in public["groups"]],["Learning","Community"])
        self.assertEqual(public["groups"][0]["items"],[{"pageId":a["id"],"title":"Education"}])
        self.assertEqual(public["groups"][1]["items"][0]["title"],"Youth programs")
        self.assertNotIn("version",public)
        self.assertEqual(self.call("/admin/pages/"+a["id"],"PATCH",{"title":"Education","intro":"","enabled":False,"collectionIds":[],"expectedVersion":1},True)[0],200)
        self.assertEqual([g["title"] for g in self.call("/public/menu")[1]["groups"]],["Community"])
        self.assertEqual(self.call("/admin/menu","PATCH",{"expectedVersion":2,"groups":list(reversed(groups))},True)[0],200)
        self.assertEqual(self.call("/admin/menu",auth=True)[1]["groups"],list(reversed(groups)))

    def test_dynamic_menu(self):
        def page(title,enabled):
            status,p=self.call("/admin/pages","POST",{"title":title,"intro":"","enabled":enabled,"collectionIds":[]},True)
            self.assertEqual(status,201)
            return p
        a,b,c=page("First",True),page("Second",True),page("Hidden",False)
        self.assertEqual(self.call("/admin/menu")[0],401)
        self.assertEqual(self.call("/public/menu")[1],{"groups":[]})
        menu=self.call("/admin/menu",auth=True)[1]
        def item(p,title="",visible=True):
            return {"pageId":p["id"],"title":title,"visible":visible}
        groups=[{"title":"Learning","visible":True,"items":[item(b,"Custom"),item(c),item(a,visible=False)]},{"title":"Hidden group","visible":False,"items":[item(a)]},{"title":"Other","visible":True,"items":[item(a)]}]
        data={"expectedVersion":menu["version"],"groups":groups}
        status,saved=self.call("/admin/menu","PATCH",data,True)
        self.assertEqual(status,200)
        self.assertEqual(saved["groups"],groups)
        self.assertEqual(self.call("/admin/menu","PATCH",data,True)[0],409)
        expected={"groups":[{"title":"Learning","items":[{"pageId":b["id"],"title":"Custom"}]},{"title":"Other","items":[{"pageId":a["id"],"title":"First"}]}]}
        self.assertEqual(self.call("/public/menu")[1],expected)
        self.assertEqual(self.call("/admin/pages/"+b["id"],"PATCH",{"title":"Second","intro":"","enabled":False,"collectionIds":[],"expectedVersion":1},True)[0],200)
        self.assertEqual(self.call("/public/menu")[1],{"groups":[expected["groups"][1]]})
        self.assertEqual(self.call("/admin/menu","PATCH",{"expectedVersion":saved["version"],"groups":[{"title":"Bad","visible":True,"items":[item(a),item(a)]}]},True)[0],422)
        self.assertEqual(self.call("/admin/menu",auth=True)[1],saved)
