#!/usr/bin/env python3
"""Validate content/updates.json before publishing. Exit 0 = safe to commit."""
import json, re, sys, datetime, pathlib

path = pathlib.Path(__file__).with_name("updates.json")
errs, warns = [], []

try:
    data = json.loads(path.read_text(encoding="utf-8"))
except Exception as e:
    print(f"FAIL: updates.json is not valid JSON — {e}")
    sys.exit(1)

posts = data.get("posts") if isinstance(data, dict) else data
if not isinstance(posts, list):
    print("FAIL: top level must be an object with a 'posts' array")
    sys.exit(1)

seen = set()
for i, p in enumerate(posts):
    where = f"posts[{i}]"
    if not isinstance(p, dict):
        errs.append(f"{where}: not an object"); continue
    pid = p.get("id")
    if not isinstance(pid, str) or not re.fullmatch(r"[a-z0-9][a-z0-9-]{3,80}", pid or ""):
        errs.append(f"{where}: id must be kebab-case, at least 4 chars")
    elif pid in seen:
        errs.append(f"{where}: duplicate id '{pid}'")
    else:
        seen.add(pid)
    d = p.get("date")
    try:
        datetime.date.fromisoformat(d)
    except Exception:
        errs.append(f"{where}: date must be YYYY-MM-DD (got {d!r})")
    for field in ("title", "body"):
        v = p.get(field)
        if not isinstance(v, dict):
            errs.append(f"{where}: {field} must be an object with ar and en"); continue
        for lang in ("ar", "en"):
            s = v.get(lang)
            if not isinstance(s, str) or not s.strip():
                errs.append(f"{where}: {field}.{lang} is required and cannot be empty")
    body = p.get("body") or {}
    for lang in ("ar", "en"):
        s = body.get(lang) or ""
        if "<" in s and ">" in s:
            errs.append(f"{where}: body.{lang} looks like it contains HTML — use plain text")
        if len(s) > 1200:
            warns.append(f"{where}: body.{lang} is {len(s)} chars — keep posts short")
    title = p.get("title") or {}
    for lang in ("ar", "en"):
        if len(title.get(lang) or "") > 120:
            warns.append(f"{where}: title.{lang} is long for a headline")
    tags = p.get("tags")
    if tags is not None and not (isinstance(tags, list) and all(isinstance(t, str) for t in tags)):
        errs.append(f"{where}: tags must be an array of strings")
    link = p.get("link")
    if link is not None:
        if not isinstance(link, dict) or not isinstance(link.get("href"), str):
            errs.append(f"{where}: link must be an object with an href string")
        else:
            href = link["href"]
            if not (href.startswith("https://") or href.startswith("http://") or not href.startswith("/")):
                errs.append(f"{where}: link.href must be a relative path (no leading /) or an http(s) URL")
            label = link.get("label")
            if label is not None and not (isinstance(label, dict) and label.get("ar") and label.get("en")):
                errs.append(f"{where}: link.label needs both ar and en when present")

for w in warns:
    print("WARN:", w)
for e in errs:
    print("ERROR:", e)

if errs:
    print(f"\n{len(errs)} error(s). Not safe to publish.")
    sys.exit(1)
print(f"OK: {len(posts)} post(s), valid.")
