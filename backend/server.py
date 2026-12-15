"""Loopback-only YO CMS development server. Not production authentication."""
import argparse
import hmac
import hashlib
import json
import os
import re
import sqlite3
import uuid
from contextlib import closing
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs, quote
from html import escape

TYPES = {"opportunity","event","notice","partner","program","banner","staff","game","history"}
LIMIT = 32768
BASE = "/api/v1"
ROOT = Path(__file__).resolve().parent.parent
STATIC = {
    "/cms-import.html": ("cms-import.html", "text/html; charset=utf-8"),
    "/js/cms-import.mjs": ("js/cms-import.mjs", "text/javascript; charset=utf-8"),
    "/js/cms-import-ui.mjs": ("js/cms-import-ui.mjs", "text/javascript; charset=utf-8"),
    "/cms-backup.html": ("cms-backup.html", "text/html; charset=utf-8"),
    "/js/cms-backup.mjs": ("js/cms-backup.mjs", "text/javascript; charset=utf-8"),
    "/js/cms-backup-ui.mjs": ("js/cms-backup-ui.mjs", "text/javascript; charset=utf-8"),
    "/cms-local-preview.html": ("cms-local-preview.html", "text/html; charset=utf-8"),
    "/js/cms-local-preview.mjs": ("js/cms-local-preview.mjs", "text/javascript; charset=utf-8"),
    "/cms-core.html": ("cms-core.html", "text/html; charset=utf-8"),
    "/css/cms-core.css": ("css/cms-core.css", "text/css; charset=utf-8"),
    "/js/cms-core.mjs": ("js/cms-core.mjs", "text/javascript; charset=utf-8"),
    "/css/cms-public.css": ("css/cms-public.css", "text/css; charset=utf-8"),
    "/cms-connection.html": ("cms-connection.html", "text/html; charset=utf-8"),
    "/css/cms-connection.css": ("css/cms-connection.css", "text/css; charset=utf-8"),
    "/js/cms-connection.mjs": ("js/cms-connection.mjs", "text/javascript; charset=utf-8"),
    "/js/cms-repository.mjs": ("js/cms-repository.mjs", "text/javascript; charset=utf-8"),
}

class Problem(Exception):
    def __init__(self, status, message):
        self.status, self.message = status, message

def now():
    return datetime.now(timezone.utc).isoformat()

def connect(path):
    db = sqlite3.connect(path, timeout=5)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys=ON")
    return db

def initialize(path):
    with closing(connect(path)) as db:
        version = db.execute("PRAGMA user_version").fetchone()[0]
        if version not in (0,1,2,3,4,5):
            raise RuntimeError("Unsupported database schema")
        if version==0:
            db.executescript(Path(__file__).with_name("schema.sql").read_text(encoding="utf-8"))
        if version<2:
            db.executescript(Path(__file__).with_name("taxonomy.sql").read_text(encoding="utf-8"))
        if version<3:
            db.executescript(Path(__file__).with_name("collections.sql").read_text(encoding="utf-8"))
        if version<4:
            db.executescript(Path(__file__).with_name("pages.sql").read_text(encoding="utf-8"))
        if version<5:
            db.executescript(Path(__file__).with_name("menu.sql").read_text(encoding="utf-8"))

def fields(value):
    if not isinstance(value,dict) or set(value) != {"type","title","bodyText","locale"}:
        raise Problem(422,"Expected type, title, bodyText and locale")
    kind,title,body,locale = (value[k] for k in ("type","title","bodyText","locale"))
    if not all(isinstance(v,str) for v in (kind,title,body,locale)):
        raise Problem(422,"Invalid field types")
    if kind not in TYPES or locale not in {"hy","en","ru"} or not 1 <= len(title.strip()) <= 120 or len(body)>4000:
        raise Problem(422,"Invalid content fields")
    if any(re.search(r"[<>\x00-\x08\x0b\x0c\x0e-\x1f]",v) for v in (title,body)):
        raise Problem(422,"Plain text only")
    return kind,title.strip(),body.strip(),locale

def public(row):
    return {k:row[k] for k in ("id","type","title","body_text","locale","published_at")}

def get_row(db,id):
    row = db.execute("SELECT * FROM content WHERE id=?",(id,)).fetchone()
    if row is None:
        raise Problem(404,"Not found")
    return {**dict(row),**taxonomy_assignment(db,id)}

def revision(db,row,action):
    db.execute("INSERT INTO revisions VALUES (?,?,?,?,?)",
               (row["id"],row["version"],action,json.dumps(row,ensure_ascii=False),now()))

def mutate(path,id,action,data):
    with closing(connect(path)) as db, db:
        db.execute("BEGIN IMMEDIATE")
        timestamp=now()
        if action=="create":
            kind,title,body,locale=fields(data)
            id=str(uuid.uuid4())
            db.execute("INSERT INTO content VALUES (?,?,?,?,?,?,?,?,?,?)",
                       (id,kind,title,body,locale,"draft",1,timestamp,timestamp,None))
        else:
            prior=get_row(db,id)
            if not isinstance(data,dict) or type(data.get("expectedVersion")) is not int:
                raise Problem(422,"expectedVersion is required")
            if prior["version"]!=data["expectedVersion"]:
                raise Problem(409,"Version conflict")
            if action=="edit":
                if prior["status"]!="draft":
                    raise Problem(409,"Only drafts may be edited in this prototype")
                kind,title,body,locale=fields({k:v for k,v in data.items() if k!="expectedVersion"})
                db.execute("UPDATE content SET type=?,title=?,body_text=?,locale=?,version=version+1,updated_at=? WHERE id=?",
                           (kind,title,body,locale,timestamp,id))
            elif action in ("publish","archive"):
                if set(data)!={"expectedVersion"}:
                    raise Problem(422,"Unexpected fields")
                if prior["status"]!=("draft" if action=="publish" else "published"):
                    raise Problem(409,"Invalid status transition")
                status="published" if action=="publish" else "archived"
                db.execute("UPDATE content SET status=?,version=version+1,updated_at=?,published_at=? WHERE id=?",
                           (status,timestamp,timestamp if action=="publish" else prior["published_at"],id))
        row=get_row(db,id)
        revision(db,row,action)
        return row

def batch(path,data):
    if not isinstance(data,dict) or set(data)!={"action","items","preview"} or data["action"] not in ("publish","archive") or type(data["preview"]) is not bool or not isinstance(data["items"],list) or not 1<=len(data["items"])<=50:
        raise Problem(422,"Invalid batch")
    action=data["action"]
    required="draft" if action=="publish" else "published"
    target="published" if action=="publish" else "archived"
    seen=set()
    with closing(connect(path)) as db, db:
        db.execute("BEGIN" if data["preview"] else "BEGIN IMMEDIATE")
        rows=[]
        for item in data["items"]:
            if not isinstance(item,dict) or set(item)!={"id","expectedVersion"} or not isinstance(item["id"],str) or type(item["expectedVersion"]) is not int or item["id"] in seen:
                raise Problem(422,"Invalid or duplicate selection")
            seen.add(item["id"])
            row=get_row(db,item["id"])
            if row["version"]!=item["expectedVersion"] or row["status"]!=required:
                raise Problem(409,"Batch conflict: refresh selection")
            rows.append(row)
        plan=[{"id":r["id"],"title":r["title"],"version":r["version"],"from":required,"to":target} for r in rows]
        if data["preview"]:
            return {"preview":True,"items":plan,"count":len(plan)}
        at=now()
        for row in rows:
            db.execute("UPDATE content SET status=?,version=version+1,updated_at=?,published_at=? WHERE id=?",(target,at,at if action=="publish" else row["published_at"],row["id"]))
            revision(db,get_row(db,row["id"]),action)
        return {"preview":False,"items":plan,"count":len(plan)}

def terms(db):
    return [dict(r) for r in db.execute("SELECT id,kind,title,parent_id,version FROM taxonomy_terms ORDER BY kind,title_key,id")]

def term_row(db,id):
    row=db.execute("SELECT id,kind,title,parent_id,version FROM taxonomy_terms WHERE id=?",(id,)).fetchone()
    if row is None:
        raise Problem(404,"Term not found")
    return dict(row)

def term_title(value):
    if not isinstance(value,str) or not 1<=len(value.strip())<=80 or re.search(r"[<>\x00-\x1f]",value):
        raise Problem(422,"Invalid term title")
    return value.strip()

def taxonomy_write(path,id,data):
    with closing(connect(path)) as db, db:
        db.execute("BEGIN IMMEDIATE")
        if not isinstance(data,dict):
            raise Problem(422,"Invalid term")
        try:
            if id is None:
                if set(data)!={"kind","title","parentId"} or data["kind"] not in ("category","tag"):
                    raise Problem(422,"Invalid term")
                title=term_title(data["title"])
                parent=data["parentId"]
                if parent is not None:
                    if not isinstance(parent,str) or data["kind"]!="category":
                        raise Problem(422,"Invalid parent")
                    p=term_row(db,parent)
                    if p["kind"]!="category" or p["parent_id"] is not None:
                        raise Problem(422,"Only two category levels")
                id=str(uuid.uuid4())
                db.execute("INSERT INTO taxonomy_terms(id,kind,title,title_key,parent_id) VALUES (?,?,?,?,?)",(id,data["kind"],title,title.lower(),parent))
            else:
                if set(data)!={"title","expectedVersion"} or type(data["expectedVersion"]) is not int:
                    raise Problem(422,"Invalid term edit")
                prior=term_row(db,id)
                if prior["version"]!=data["expectedVersion"]:
                    raise Problem(409,"Term version conflict")
                title=term_title(data["title"])
                db.execute("UPDATE taxonomy_terms SET title=?,title_key=?,version=version+1 WHERE id=?",(title,title.lower(),id))
        except sqlite3.IntegrityError:
            raise Problem(409,"Duplicate or invalid term")
        return term_row(db,id)

def taxonomy_assignment(db,id):
    category=db.execute("SELECT term_id FROM content_categories WHERE content_id=?",(id,)).fetchone()
    return {"categoryId":category[0] if category else None,"tagIds":[r[0] for r in db.execute("SELECT term_id FROM content_tags WHERE content_id=? ORDER BY term_id",(id,))]}

def assign_taxonomy(path,id,data):
    if not isinstance(data,dict) or set(data)!={"categoryId","tagIds","expectedVersion"} or type(data["expectedVersion"]) is not int or data["categoryId"] is not None and not isinstance(data["categoryId"],str) or not isinstance(data["tagIds"],list) or len(data["tagIds"])>24 or any(not isinstance(t,str) for t in data["tagIds"]) or len(set(data["tagIds"]))!=len(data["tagIds"]):
        raise Problem(422,"Invalid taxonomy assignment")
    with closing(connect(path)) as db, db:
        db.execute("BEGIN IMMEDIATE")
        prior=get_row(db,id)
        if prior["version"]!=data["expectedVersion"] or prior["status"]!="draft":
            raise Problem(409,"Draft version conflict")
        category=data["categoryId"]
        tags=sorted(data["tagIds"])
        if category is not None and term_row(db,category)["kind"]!="category":
            raise Problem(422,"Category required")
        if any(term_row(db,t)["kind"]!="tag" for t in tags):
            raise Problem(422,"Tag required")
        if taxonomy_assignment(db,id)=={"categoryId":category,"tagIds":tags}:
            return prior
        db.execute("DELETE FROM content_categories WHERE content_id=?",(id,))
        db.execute("DELETE FROM content_tags WHERE content_id=?",(id,))
        if category is not None:
            db.execute("INSERT INTO content_categories VALUES (?,?)",(id,category))
        db.executemany("INSERT INTO content_tags VALUES (?,?)",[(id,t) for t in tags])
        db.execute("UPDATE content SET version=version+1,updated_at=? WHERE id=?",(now(),id))
        row=get_row(db,id)
        revision(db,row,"edit")
        return row

def label_counts(db):
    return [dict(r) for r in db.execute("""SELECT t.id,t.title,t.version,count(ct.content_id) AS total,
        sum(CASE WHEN c.status='draft' THEN 1 ELSE 0 END) AS draft,
        sum(CASE WHEN c.status='published' THEN 1 ELSE 0 END) AS published,
        sum(CASE WHEN c.status='archived' THEN 1 ELSE 0 END) AS archived
        FROM taxonomy_terms t LEFT JOIN content_tags ct ON ct.term_id=t.id
        LEFT JOIN content c ON c.id=ct.content_id WHERE t.kind='tag'
        GROUP BY t.id ORDER BY t.title_key,t.id""")]

def label_batch(path,data):
    if not isinstance(data,dict) or set(data)!={"action","sourceId","targetId","items","preview","fingerprint"}:
        raise Problem(422,"Invalid label operation")
    action,source,target,items,preview,fingerprint=(data[k] for k in ("action","sourceId","targetId","items","preview","fingerprint"))
    if action not in ("add","remove","replace","merge") or type(preview) is not bool or not isinstance(items,list) or not isinstance(fingerprint,str) or (not preview and not re.fullmatch(r"[0-9a-f]{64}",fingerprint)):
        raise Problem(422,"Invalid label operation")
    if (action in ("remove","replace","merge") and not isinstance(source,str)) or (action=="add" and source is not None) or (action in ("add","replace","merge") and not isinstance(target,str)) or (action=="remove" and target is not None) or source==target:
        raise Problem(422,"Invalid labels")
    if (action=="merge" and items) or (action!="merge" and not 1<=len(items)<=50):
        raise Problem(422,"Invalid selection")
    with closing(connect(path)) as db, db:
        db.execute("BEGIN" if preview else "BEGIN IMMEDIATE")
        labels=[]
        for id in (source,target):
            if id is not None:
                term=term_row(db,id)
                if term["kind"]!="tag":
                    raise Problem(422,"Tag required")
                labels.append(term)
        if action=="merge":
            ids=[r[0] for r in db.execute("SELECT content_id FROM content_tags WHERE term_id=? ORDER BY content_id LIMIT 501",(source,))]
            if len(ids)>500:
                raise Problem(422,"Merge limited to 500 records")
            rows=[get_row(db,id) for id in ids]
        else:
            rows=[]
            seen=set()
            for item in items:
                if not isinstance(item,dict) or set(item)!={"id","expectedVersion"} or not isinstance(item["id"],str) or type(item["expectedVersion"]) is not int or item["id"] in seen:
                    raise Problem(422,"Invalid selection")
                seen.add(item["id"])
                row=get_row(db,item["id"])
                if row["version"]!=item["expectedVersion"] or row["status"]!="draft":
                    raise Problem(409,"Draft version conflict")
                rows.append(row)
        plan=[]
        for row in sorted(rows,key=lambda r:r["id"]):
            before=set(row["tagIds"])
            after=set(before)
            if action=="add":
                after.add(target)
            elif action=="remove":
                after.discard(source)
            elif source in after:
                after.remove(source)
                after.add(target)
            if len(after)>24:
                raise Problem(422,"Tag limit exceeded")
            plan.append({"id":row["id"],"title":row["title"],"status":row["status"],"version":row["version"],"before":sorted(before),"after":sorted(after),"changed":before!=after})
        digest=hashlib.sha256(json.dumps([action,labels,plan],sort_keys=True,ensure_ascii=False,separators=(",",":")).encode("utf-8")).hexdigest()
        changed=[p for p in plan if p["changed"]]
        if not preview:
            if not hmac.compare_digest(digest,fingerprint):
                raise Problem(409,"Label preview changed")
            at=now()
            for p in changed:
                db.execute("DELETE FROM content_tags WHERE content_id=?",(p["id"],))
                db.executemany("INSERT INTO content_tags VALUES (?,?)",[(p["id"],t) for t in p["after"]])
                db.execute("UPDATE content SET version=version+1,updated_at=? WHERE id=?",(at,p["id"]))
                revision(db,get_row(db,p["id"]),"edit")
        return {"preview":preview,"fingerprint":digest,"items":plan,"count":len(changed)}

def collection_row(db,id):
    row=db.execute("SELECT * FROM smart_collections WHERE id=?",(id,)).fetchone()
    if row is None:
        raise Problem(404,"Collection not found")
    return {"id":row["id"],"title":row["title"],"description":row["description"],"type":row["content_type"],"categoryId":row["category_id"],"query":row["query"],"match":row["match_mode"],"enabled":bool(row["enabled"]),"version":row["version"],"tagIds":[r[0] for r in db.execute("SELECT term_id FROM collection_tags WHERE collection_id=? ORDER BY term_id",(id,))]}

def collections(db):
    return [collection_row(db,r[0]) for r in db.execute("SELECT id FROM smart_collections ORDER BY title,id")]

def collection_write(path,id,data):
    keys={"title","description","type","categoryId","query","match","enabled","tagIds"}
    if not isinstance(data,dict) or set(data)!=(keys if id is None else keys|{"expectedVersion"}):
        raise Problem(422,"Invalid collection")
    for k,limit in (("title",120),("description",500),("query",120)):
        v=data[k]
        if not isinstance(v,str) or len(v.strip())>limit or (k=="title" and not v.strip()) or re.search(r"[<>\x00-\x1f]",v):
            raise Problem(422,"Invalid collection text")
    kind,category,tags,match,enabled=(data[k] for k in ("type","categoryId","tagIds","match","enabled"))
    if not isinstance(kind,str) or kind and kind not in TYPES or category is not None and not isinstance(category,str) or not isinstance(tags,list) or len(tags)>24 or any(not isinstance(t,str) for t in tags) or len(set(tags))!=len(tags) or match not in ("all","any") or type(enabled) is not bool:
        raise Problem(422,"Invalid collection filters")
    with closing(connect(path)) as db,db:
        db.execute("BEGIN IMMEDIATE")
        if category is not None and term_row(db,category)["kind"]!="category":
            raise Problem(422,"Category required")
        if any(term_row(db,t)["kind"]!="tag" for t in tags):
            raise Problem(422,"Tag required")
        values=(data["title"].strip(),data["description"].strip(),kind,category,data["query"].strip(),match,int(enabled))
        if id is None:
            id=str(uuid.uuid4())
            db.execute("INSERT INTO smart_collections VALUES (?,?,?,?,?,?,?,?,1)",(id,*values))
        else:
            old=collection_row(db,id)
            if type(data["expectedVersion"]) is not int or old["version"]!=data["expectedVersion"]:
                raise Problem(409,"Collection version conflict")
            db.execute("UPDATE smart_collections SET title=?,description=?,content_type=?,category_id=?,query=?,match_mode=?,enabled=?,version=version+1 WHERE id=?",(*values,id))
            db.execute("DELETE FROM collection_tags WHERE collection_id=?",(id,))
        db.executemany("INSERT INTO collection_tags VALUES (?,?)",[(id,t) for t in tags])
        return collection_row(db,id)

def collection_results(db,id,admin,params):
    c=collection_row(db,id)
    if not admin and not c["enabled"]:
        raise Problem(404,"Collection not found")
    try:
        if set(params)-{"limit","after"} or any(len(v)!=1 for v in params.values()):
            raise ValueError()
        limit=int(params.get("limit",["25"])[0])
        after=params.get("after",[""])[0]
        if not 1<=limit<=100 or len(after)>100:
            raise ValueError()
    except ValueError:
        raise Problem(400,"Invalid pagination")
    where=["c.status='published'"]
    args=[]
    if c["type"]:
        where.append("c.type=?")
        args.append(c["type"])
    if c["categoryId"]:
        where.append("EXISTS (SELECT 1 FROM content_categories cc WHERE cc.content_id=c.id AND cc.term_id=?)")
        args.append(c["categoryId"])
    if c["query"]:
        db.create_function("yo_lower",1,lambda v:v.lower())
        where.append("(instr(yo_lower(c.title),?)>0 OR instr(yo_lower(c.body_text),?)>0)")
        args.extend([c["query"].lower()]*2)
    if c["tagIds"]:
        marks=",".join("?" for _ in c["tagIds"])
        where.append("(SELECT count(*) FROM content_tags ct WHERE ct.content_id=c.id AND ct.term_id IN ("+marks+"))"+("=?" if c["match"]=="all" else ">0"))
        args.extend(c["tagIds"])
        if c["match"]=="all":
            args.append(len(c["tagIds"]))
    clause=" AND ".join(where)
    total=db.execute("SELECT count(*) FROM content c WHERE "+clause,args).fetchone()[0]
    rows=[dict(r) for r in db.execute("SELECT c.* FROM content c WHERE "+clause+" AND c.id>? ORDER BY c.id LIMIT ?",(*args,after,limit+1))]
    more=len(rows)>limit
    rows=rows[:limit]
    info=c if admin else {k:c[k] for k in ("id","title","description")}
    return {"collection":info,"items":[public(r) for r in rows],"total":total,"nextCursor":rows[-1]["id"] if more else None}

def page_row(db,id):
    row=db.execute("SELECT * FROM dynamic_pages WHERE id=?",(id,)).fetchone()
    if row is None:
        raise Problem(404,"Page not found")
    return {"id":row["id"],"title":row["title"],"intro":row["intro"],"enabled":bool(row["enabled"]),"version":row["version"],"collectionIds":[r[0] for r in db.execute("SELECT collection_id FROM page_collections WHERE page_id=? ORDER BY position",(id,))]}

def page_write(path,id,data):
    keys={"title","intro","enabled","collectionIds"}
    if not isinstance(data,dict) or set(data)!=(keys if id is None else keys|{"expectedVersion"}):
        raise Problem(422,"Invalid page")
    title,intro,enabled,ids=(data[k] for k in ("title","intro","enabled","collectionIds"))
    if not isinstance(title,str) or not 1<=len(title.strip())<=120 or not isinstance(intro,str) or len(intro)>4000 or re.search(r"[<>\x00-\x08\x0b\x0c\x0e-\x1f]",title+intro) or type(enabled) is not bool or not isinstance(ids,list) or len(ids)>12 or any(not isinstance(v,str) for v in ids) or len(set(ids))!=len(ids):
        raise Problem(422,"Invalid page fields")
    with closing(connect(path)) as db,db:
        db.execute("BEGIN IMMEDIATE")
        for cid in ids:
            collection_row(db,cid)
        if id is None:
            id=str(uuid.uuid4())
            db.execute("INSERT INTO dynamic_pages VALUES (?,?,?,?,1)",(id,title.strip(),intro.strip(),int(enabled)))
        else:
            old=page_row(db,id)
            if type(data["expectedVersion"]) is not int or old["version"]!=data["expectedVersion"]:
                raise Problem(409,"Page version conflict")
            db.execute("UPDATE dynamic_pages SET title=?,intro=?,enabled=?,version=version+1 WHERE id=?",(title.strip(),intro.strip(),int(enabled),id))
            db.execute("DELETE FROM page_collections WHERE page_id=?",(id,))
        db.executemany("INSERT INTO page_collections VALUES (?,?,?)",[(id,cid,i) for i,cid in enumerate(ids)])
        return page_row(db,id)

def page_results(db,id,admin):
    p=page_row(db,id)
    if not admin and not p["enabled"]:
        raise Problem(404,"Page not found")
    sections=[]
    for cid in p["collectionIds"]:
        c=collection_row(db,cid)
        if not c["enabled"]:
            continue
        sections.append(collection_results(db,cid,False,{"limit":["10"]}))
    return {"page":p if admin else {k:p[k] for k in ("id","title","intro")},"sections":sections}

def menu_row(db,admin):
    row=db.execute("SELECT version,groups_json FROM dynamic_menu WHERE id=1").fetchone()
    groups=json.loads(row["groups_json"])
    if admin:
        return {"version":row["version"],"groups":groups}
    enabled={r["id"]:r["title"] for r in db.execute("SELECT id,title FROM dynamic_pages WHERE enabled=1")}
    result=[]
    for group in groups:
        if not group["visible"]:
            continue
        items=[{"pageId":i["pageId"],"title":i["title"] or enabled[i["pageId"]]} for i in group["items"] if i["visible"] and i["pageId"] in enabled]
        if items:
            result.append({"title":group["title"],"items":items})
    return {"groups":result}

def menu_write(path,data):
    if not isinstance(data,dict) or set(data)!={"expectedVersion","groups"} or type(data["expectedVersion"]) is not int or not isinstance(data["groups"],list) or len(data["groups"])>12:
        raise Problem(422,"Invalid menu")
    def title(v,required=False):
        if not isinstance(v,str) or len(v.strip())>120 or required and not v.strip() or re.search(r"[<>\x00-\x1f]",v):
            raise Problem(422,"Invalid menu title")
        return v.strip()
    with closing(connect(path)) as db,db:
        db.execute("BEGIN IMMEDIATE")
        old=menu_row(db,True)
        if old["version"]!=data["expectedVersion"]:
            raise Problem(409,"Menu version conflict")
        groups=[]
        count=0
        for g in data["groups"]:
            if not isinstance(g,dict) or set(g)!={"title","visible","items"} or type(g["visible"]) is not bool or not isinstance(g["items"],list):
                raise Problem(422,"Invalid menu group")
            items=[]
            seen=set()
            for i in g["items"]:
                if not isinstance(i,dict) or set(i)!={"pageId","title","visible"} or not isinstance(i["pageId"],str) or type(i["visible"]) is not bool or i["pageId"] in seen:
                    raise Problem(422,"Invalid menu item")
                page_row(db,i["pageId"])
                seen.add(i["pageId"])
                count+=1
                if count>50:
                    raise Problem(422,"Menu item limit")
                items.append({"pageId":i["pageId"],"title":title(i["title"]),"visible":i["visible"]})
            groups.append({"title":title(g["title"],True),"visible":g["visible"],"items":items})
        db.execute("UPDATE dynamic_menu SET groups_json=?,version=version+1 WHERE id=1",(json.dumps(groups,ensure_ascii=False),))
        return menu_row(db,True)

def render_public(db,url):
    """Server-rendered, read-only development pages; no admin data or token."""
    def esc(v):
        return escape(str(v),quote=True)
    def link(kind,id,title,after=None):
        href="/cms-public/"+kind+"/"+quote(str(id),safe="")
        if after:
            href+="?after="+quote(str(after),safe="")
        return '<a href="'+esc(href)+'">'+esc(title)+'</a>'
    def cards(result):
        items=result["items"]
        return "".join('<article><h3>'+link("content",r["id"],r["title"])+'</h3><p>'+esc(r["body_text"][:220])+('</p>' if len(r["body_text"])<=220 else '…</p>')+'</article>' for r in items) or '<p>Համապատասխան հրապարակումներ չկան։</p>'
    menu=menu_row(db,False)
    nav=''.join('<details><summary>'+esc(g["title"])+'</summary><ul>'+''.join('<li>'+link("page",i["pageId"],i["title"])+'</li>' for i in g["items"])+'</ul></details>' for g in menu["groups"])
    title="Your Opportunities"
    body=""
    if url.path in ("/cms-public","/cms-public/"):
        body='<p>Փորձնական հանրային էջ։ Ընտրեք բաժինը մենյուից։</p>'
        if not nav:
            body+='<p>Ակտիվ մենյու դեռ չկա։</p>'
    else:
        parts=url.path.removeprefix("/cms-public/").split("/")
        if len(parts)!=2 or not re.fullmatch(r"[0-9a-f-]{36}",parts[1]):
            raise Problem(404,"Not found")
        kind,id=parts
        if kind=="page":
            result=page_results(db,id,False)
            title=result["page"]["title"]
            body='<p class="intro">'+esc(result["page"]["intro"])+'</p>'
            for s in result["sections"]:
                c=s["collection"]
                body+='<section><h2>'+esc(c["title"])+'</h2><p>'+esc(c["description"])+'</p><p>'+esc(s["total"])+' հրապարակում</p>'+cards(s)+link("collection",c["id"],"Դիտել հավաքածուն")+'</section>'
        elif kind=="collection":
            try:
                params=parse_qs(url.query,keep_blank_values=True,max_num_fields=2)
            except ValueError:
                raise Problem(400,"Invalid pagination")
            if set(params)-{"after"}:
                raise Problem(400,"Invalid pagination")
            result=collection_results(db,id,False,{**params,"limit":["25"]})
            title=result["collection"]["title"]
            body='<p>'+esc(result["collection"]["description"])+'</p><p>'+esc(result["total"])+' հրապարակում</p>'+cards(result)
            if result["nextCursor"]:
                body+=link("collection",id,"Հաջորդ էջ",result["nextCursor"])
        elif kind=="content":
            row=get_row(db,id)
            if row["status"]!="published":
                raise Problem(404,"Not found")
            title=row["title"]
            body='<article><p class="intro" lang="'+esc(row["locale"])+'">'+esc(row["body_text"])+'</p></article>'
        else:
            raise Problem(404,"Not found")
    return '<!doctype html><html lang="hy"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+esc(title)+' · YO</title><link rel="stylesheet" href="/css/cms-public.css"></head><body><header><a href="/cms-public">Your Opportunities</a><small>Տեղական փորձնական կայք</small></header><main><nav aria-label="Հիմնական մենյու">'+nav+'</nav><h1>'+esc(title)+'</h1>'+body+'</main></body></html>'

def handler(path,token):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):
            pass
        def reply(self,status,value):
            raw=json.dumps(value,ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type","application/json; charset=utf-8")
            self.send_header("Cache-Control","no-store")
            self.send_header("X-Content-Type-Options","nosniff")
            self.send_header("Content-Length",str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)
        def static(self, entry):
            file, mime = entry
            try:
                raw = (ROOT / file).read_bytes()
            except OSError:
                raise Problem(404,"Not found")
            self.send_response(200)
            self.send_header("Content-Type",mime)
            self.send_header("Cache-Control","no-store")
            self.send_header("X-Content-Type-Options","nosniff")
            self.send_header("Referrer-Policy","no-referrer")
            self.send_header("X-Frame-Options","DENY")
            self.send_header("Content-Security-Policy","default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
            self.send_header("Content-Length",str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)
        def public_html(self,html):
            raw=html.encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type","text/html; charset=utf-8")
            self.send_header("Cache-Control","no-store")
            self.send_header("X-Content-Type-Options","nosniff")
            self.send_header("Referrer-Policy","no-referrer")
            self.send_header("X-Frame-Options","DENY")
            self.send_header("Content-Security-Policy","default-src 'none'; style-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
            self.send_header("Content-Length",str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)
        def input(self):
            if self.headers.get("Transfer-Encoding") or self.headers.get_content_type()!="application/json":
                raise Problem(415,"JSON required")
            try:
                n=int(self.headers.get("Content-Length","0"))
                if n<1 or n>LIMIT:
                    raise Problem(413,"Invalid body size")
                return json.loads(self.rfile.read(n))
            except (ValueError,UnicodeError,RecursionError):
                raise Problem(400,"Invalid JSON")
        def route(self,method):
            try:
                if self.headers.get("Host")!=f"127.0.0.1:{self.server.server_port}":
                    raise Problem(403,"Loopback host only")
                if self.headers.get("Origin") not in (None,f"http://127.0.0.1:{self.server.server_port}"):
                    raise Problem(403,"Cross-origin requests not allowed")
                url=urlsplit(self.path)
                if method=="GET" and url.path in STATIC:
                    return self.static(STATIC[url.path])
                if method=="GET" and (url.path=="/cms-public" or url.path.startswith("/cms-public/")):
                    with closing(connect(path)) as db:
                        db.execute("BEGIN")
                        return self.public_html(render_public(db,url))
                if url.path==BASE+"/health" and method=="GET":
                    return self.reply(200,{"status":"ok","scope":"local-development"})
                admin=url.path.startswith(BASE+"/admin/")
                if admin and not hmac.compare_digest(self.headers.get("Authorization","").encode("utf-8"),("Bearer "+token).encode("utf-8")):
                    raise Problem(401,"Development authorization required")
                if admin and url.path==BASE+"/admin/labels" and method=="GET":
                    with closing(connect(path)) as db:
                        return self.reply(200,{"items":label_counts(db)})
                if admin and url.path==BASE+"/admin/labels/batch" and method=="POST":
                    return self.reply(200,label_batch(path,self.input()))
                if url.path==BASE+("/admin/menu" if admin else "/public/menu"):
                    if method=="GET":
                        with closing(connect(path)) as db:
                            db.execute("BEGIN")
                            return self.reply(200,menu_row(db,admin))
                    if admin and method=="PATCH":
                        return self.reply(200,menu_write(path,self.input()))
                page_path=BASE+("/admin/pages" if admin else "/public/pages")
                if url.path==page_path and method=="GET":
                    with closing(connect(path)) as db:
                        db.execute("BEGIN")
                        pages=[page_row(db,r[0]) for r in db.execute("SELECT id FROM dynamic_pages"+("" if admin else " WHERE enabled=1")+" ORDER BY title,id")]
                        return self.reply(200,{"items":pages if admin else [{k:p[k] for k in ("id","title")} for p in pages]})
                if url.path==page_path and admin and method=="POST":
                    return self.reply(201,page_write(path,None,self.input()))
                if url.path.startswith(page_path+"/"):
                    parts=url.path[len(page_path)+1:].split("/")
                    if len(parts)==1 and admin and method=="PATCH":
                        return self.reply(200,page_write(path,parts[0],self.input()))
                    if len(parts)==2 and parts[1]=="results" and method=="GET":
                        with closing(connect(path)) as db:
                            db.execute("BEGIN")
                            return self.reply(200,page_results(db,parts[0],admin))
                collection_path=BASE+("/admin/collections" if admin else "/public/collections")
                if url.path==collection_path and admin:
                    if method=="GET":
                        with closing(connect(path)) as db:
                            return self.reply(200,{"items":collections(db)})
                    if method=="POST":
                        return self.reply(201,collection_write(path,None,self.input()))
                if url.path.startswith(collection_path+"/"):
                    parts=url.path[len(collection_path)+1:].split("/")
                    if len(parts)==1 and admin and method=="PATCH":
                        return self.reply(200,collection_write(path,parts[0],self.input()))
                    if len(parts)==2 and parts[1]=="results" and method=="GET":
                        try:
                            params=parse_qs(url.query,keep_blank_values=True,max_num_fields=2)
                        except ValueError:
                            raise Problem(400,"Invalid pagination")
                        with closing(connect(path)) as db:
                            db.execute("BEGIN")
                            return self.reply(200,collection_results(db,parts[0],admin,params))
                taxonomy_path=BASE+"/admin/taxonomy"
                if admin and url.path==taxonomy_path:
                    if method=="GET":
                        with closing(connect(path)) as db:
                            return self.reply(200,{"items":terms(db)})
                    if method=="POST":
                        return self.reply(201,taxonomy_write(path,None,self.input()))
                if admin and url.path.startswith(taxonomy_path+"/") and method=="PATCH":
                    return self.reply(200,taxonomy_write(path,url.path[len(taxonomy_path)+1:],self.input()))
                prefix=BASE+("/admin/content" if admin else "/public/content")
                if admin and method=="POST" and url.path==prefix+"/batch":
                    return self.reply(200,batch(path,self.input()))
                if url.path==prefix:
                    if method=="POST" and admin:
                        return self.reply(201,mutate(path,None,"create",self.input()))
                    if method=="GET":
                        try:
                            params=parse_qs(url.query,keep_blank_values=True,max_num_fields=12)
                            if any(len(v)!=1 for v in params.values()) or set(params)-{"limit","after","query","type","status","locale"}:
                                raise ValueError()
                            limit=int(params.get("limit",["25"])[0])
                            query=params.get("query",[""])[0].strip()
                            kind=params.get("type",[""])[0]
                            state=params.get("status",[""])[0]
                            locale=params.get("locale",[""])[0]
                            after=params.get("after",[""])[0]
                            if not 1<=limit<=100 or len(query)>120 or len(after)>100 or kind and kind not in TYPES or locale and locale not in {"hy","en","ru"} or state and (not admin or state not in {"draft","published","archived"}):
                                raise ValueError()
                        except ValueError:
                            raise Problem(400,"Invalid list filters")
                        where=["1=1" if admin else "status='published'"]
                        args=[]
                        for column,value in (("type",kind),("status",state),("locale",locale)):
                            if value:
                                where.append(column+"=?")
                                args.append(value)
                        if query:
                            where.append("(instr(yo_lower(title),?)>0 OR instr(yo_lower(body_text),?)>0)")
                            args.extend([query.lower(),query.lower()])
                        clause=" AND ".join(where)
                        with closing(connect(path)) as db:
                            db.create_function("yo_lower",1,lambda v:v.lower())
                            db.execute("BEGIN")
                            total=db.execute("SELECT count(*) FROM content WHERE "+clause,args).fetchone()[0]
                            counts=None
                            if admin:
                                counts={k:0 for k in ("draft","published","archived")}
                                counts.update({r[0]:r[1] for r in db.execute("SELECT status,count(*) FROM content GROUP BY status")})
                                counts["total"]=sum(counts.values())
                            rows=[dict(r) for r in db.execute("SELECT * FROM content WHERE "+clause+" AND id>? ORDER BY id LIMIT ?",(*args,after,limit+1))]
                        more=len(rows)>limit
                        rows=rows[:limit]
                        result={"items":rows if admin else [public(r) for r in rows],"nextCursor":rows[-1]["id"] if more else None,"total":total}
                        if admin:
                            result["counts"]=counts
                        return self.reply(200,result)
                if url.path.startswith(prefix+"/"):
                    parts=url.path[len(prefix)+1:].split("/")
                    try:
                        id=str(uuid.UUID(parts[0]))
                    except ValueError:
                        raise Problem(404,"Not found")
                    if len(parts)==1 and method=="GET":
                        with closing(connect(path)) as db:
                            row=get_row(db,id)
                        if not admin and row["status"]!="published":
                            raise Problem(404,"Not found")
                        return self.reply(200,row if admin else public(row))
                    if admin and len(parts)==1 and method=="PATCH":
                        return self.reply(200,mutate(path,id,"edit",self.input()))
                    if admin and len(parts)==2 and method=="PATCH" and parts[1]=="taxonomy":
                        return self.reply(200,assign_taxonomy(path,id,self.input()))
                    if admin and len(parts)==2 and method=="POST" and parts[1] in ("publish","archive"):
                        return self.reply(200,mutate(path,id,parts[1],self.input()))
                    if admin and len(parts)==2 and method=="GET" and parts[1]=="revisions":
                        with closing(connect(path)) as db:
                            get_row(db,id)
                            rows=[dict(r) for r in db.execute("SELECT * FROM revisions WHERE content_id=? ORDER BY version DESC LIMIT 100",(id,))]
                        return self.reply(200,{"items":rows})
                raise Problem(404,"Not found")
            except Problem as exc:
                self.reply(exc.status,{"error":exc.message})
            except sqlite3.Error:
                self.reply(503,{"error":"Database operation failed"})
        def do_GET(self): self.route("GET")
        def do_POST(self): self.route("POST")
        def do_PATCH(self): self.route("PATCH")
    return Handler

def make_server(path,token,port=8766):
    if not isinstance(token,str) or len(token)<32:
        raise ValueError("Set a random local development token of at least 32 characters")
    initialize(path)
    return ThreadingHTTPServer(("127.0.0.1",port),handler(path,token))

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--db",default="backend/yo-local.sqlite3")
    parser.add_argument("--port",type=int,default=8766)
    args=parser.parse_args()
    server=make_server(args.db,os.environ.get("YO_DEV_TOKEN",""),args.port)
    print(f"Local development API: http://127.0.0.1:{server.server_port}/api/v1/health",flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
