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
            self.assertEqual(db.execute("PRAGMA user_version").fetchone()[0],2)
            self.assertEqual(db.execute("SELECT title FROM content WHERE id='old'").fetchone()[0],"Original")
            self.assertEqual(db.execute("SELECT count(*) FROM taxonomy_terms").fetchone()[0],0)
