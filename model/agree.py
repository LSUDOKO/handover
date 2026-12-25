#!/usr/bin/env python3
"""Compares two annotators and joins their labels.

usage: agree.py POOL.json DIR_A DIR_B OUT_DIR [ADJUDICATED.txt]

Writes disagreements.txt for a third reader. With that reader's answers (lines "number label 0|1"), writes
labelled.jsonl for training (kept private, it holds other people's text) and labels.jsonl (links and labels only).
"""
import json
import pathlib
import sys

LABELS = ["hurry", "blame", "control", "vouch"]
pool = {r["n"]: r for r in json.load(open(sys.argv[1], encoding="utf-8"))}


def load(folder):
    out = {}
    for path in sorted(pathlib.Path(folder).glob("*.txt")):
        for line in path.read_text().split("\n"):
            if line.strip():
                n, *values = map(int, line.split())
                assert len(values) == 4 and set(values) <= {0, 1}, (path, line)
                out[n] = dict(zip(LABELS, values))
    return out


def kappa(x, y):
    n = len(x)
    same = sum(a == b for a, b in zip(x, y)) / n
    pa, pb = sum(x) / n, sum(y) / n
    chance = pa * pb + (1 - pa) * (1 - pb)
    return (same - chance) / (1 - chance)


a, b = load(sys.argv[2]), load(sys.argv[3])
out = pathlib.Path(sys.argv[4])
missing = [n for n in pool if n not in a or n not in b]
both = [n for n in pool if n in a and n in b]
print(len(both), "labelled twice,", len(missing), "missing")
third = {}
if len(sys.argv) > 5:
    for line in open(sys.argv[5]):
        if line.strip():
            n, label, value = line.split()
            third[int(n), label] = int(value)

agreement, open_cases = {}, []
for label in LABELS:
    x, y = [a[n][label] for n in both], [b[n][label] for n in both]
    differ = [n for n in both if a[n][label] != b[n][label]]
    open_cases += [(n, label) for n in differ if (n, label) not in third]
    agreement[label] = {"kappa": round(kappa(x, y), 3), "first": sum(x), "second": sum(y), "both": sum(p and q for p, q in zip(x, y)), "different": len(differ)}
    print(label, agreement[label])

if open_cases:
    by = {}
    for n, label in sorted(open_cases):
        by.setdefault(n, []).append(label)
    text = "\n".join(f"### {n} | decide: {', '.join(labels)}\n{pool[n]['body'][:900]}" for n, labels in by.items())
    (out / "disagreements.txt").write_text(text, encoding="utf-8")
    print(len(open_cases), "open decisions on", len(by), "messages")
else:
    rows = []
    for n in both:
        final = {l: a[n][l] if a[n][l] == b[n][l] else third[n, l] for l in LABELS}
        rows.append({k: pool[n][k] for k in ("source", "ref", "repo", "body")} | final)
    with open(out / "labelled.jsonl", "w", encoding="utf-8") as f:
        f.writelines(json.dumps(r, ensure_ascii=False) + "\n" for r in rows)
    with open(out / "labels.jsonl", "w", encoding="utf-8") as f:
        f.writelines(json.dumps({k: r[k] for k in ("ref", "source", *LABELS)}) + "\n" for r in rows)
    (out / "agreement.json").write_text(json.dumps({"messages": len(rows), "labels": agreement}, indent=2) + "\n")
    print("final", {l: sum(r[l] for r in rows) for l in LABELS})
