#!/usr/bin/env python3
"""Turns the saved xz-devel archive (JSON lines) into one Conversation.  usage: convert.py IN.jsonl OUT.json"""
import json
import re
import sys
from datetime import datetime

rows = [json.loads(line) for line in open(sys.argv[1], encoding="utf-8")]
rows.sort(key=lambda r: r["date_iso"])
seen, messages = set(), []
for r in rows:
    messages.append({
        "id": r["id"], "url": r["url"], "at": int(datetime.fromisoformat(r["date_iso"]).timestamp() * 1000),
        "author": r["from_name"], "keeper": r["from_name"] == "Lasse Collin", "thread": r["thread"],
        "title": re.sub(r"^((re|fwd?):\s*|\[[^\]]{1,40}\]\s*)+", "", r["subject"], flags=re.I),
        "body": r["body"], "opener": r["thread"] not in seen,
    })
    seen.add(r["thread"])
json.dump({"name": "xz-devel", "source": "list", "messages": messages}, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False)
print(len(messages), "messages")
