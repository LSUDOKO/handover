#!/usr/bin/env python3
"""Saves the newest issues, pull requests and comments of one public repository for evaluate.ts.

usage: python3 -I model/fetch.py owner/repo OUTDIR [pages]

Needs the gh command, signed in. The messages stay on your disk; the project stores only results.
"""
import json, os, subprocess, sys, time
from datetime import datetime
repo, out, pages = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 15
dst = os.path.join(out, repo.replace("/", "__") + ".json")
if os.path.exists(dst): sys.exit()
def get(path):
    for wait in (5, 20, 60, 0):
        r = subprocess.run(["gh", "api", path], capture_output=True, text=True)
        if r.returncode == 0: return json.loads(r.stdout)
        if not wait: raise SystemExit(repo + ": " + r.stderr[:200])
        time.sleep(wait)
KEEP = {"OWNER", "MEMBER", "COLLABORATOR"}
comments = []
for p in range(1, pages + 1):
    page = get(f"repos/{repo}/issues/comments?per_page=100&sort=created&direction=desc&page={p}")
    comments += page
    if len(page) < 100: break
since = comments[-1]["created_at"] if comments else ""
titles, msgs = {}, []
for p in range(1, pages + 1):
    page = get(f"repos/{repo}/issues?state=all&per_page=100&sort=created&direction=desc&page={p}")
    for i in page:
        titles[i["number"]] = i["title"]
        if i["created_at"] >= since: msgs.append((i, i["number"], True))
    if len(page) < 100 or page[-1]["created_at"] < since: break
for c in comments: msgs.append((c, int(c["issue_url"].rsplit("/", 1)[1]), False))
rows = []
for x, n, opener in msgs:
    u = x.get("user") or {}
    if u.get("type") == "Bot" or not x.get("body") and not opener: continue
    rows.append({"id": str(x["id"]), "url": x["html_url"], "at": int(datetime.fromisoformat(x["created_at"].replace("Z", "+00:00")).timestamp() * 1000), "author": u.get("login") or "ghost",
      "keeper": x["author_association"] in KEEP, "thread": str(n), "title": titles.get(n, ""), "body": (x.get("title", "") + "\n\n" if opener else "") + (x.get("body") or ""), "opener": opener})
rows.sort(key=lambda r: r["at"])
json.dump({"name": repo, "source": "github", "since": since, "messages": rows}, open(dst, "w"))
print(repo, len(rows), since[:10])
