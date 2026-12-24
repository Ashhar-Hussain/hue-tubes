"""Check store/listing-translations.md against Google Play's limits.

Every language block needs an app name (30 characters at most), a short description (80) and a full
description (4,000). Exits with an error message if a block is missing a field or is too long.
"""
import re
import sys
from pathlib import Path

LIMITS = {"App name": 30, "Short description": 80, "Full description": 4000}
text = (Path(__file__).resolve().parent.parent / "store" / "listing-translations.md").read_text(encoding="utf-8")
blocks = re.split(r"^## ", text, flags=re.M)[1:]
problems = []
for block in blocks:
    title, _, body = block.partition("\n")
    fields = {}
    for name in ("App name", "Short description"):
        m = re.search(rf"^\*\*{name}:\*\* (.+)$", body, flags=re.M)
        fields[name] = m.group(1).strip() if m else None
    m = re.search(r"^\*\*Full description:\*\*\n(.+?)(?=\n## |\Z)", body, flags=re.S | re.M)
    fields["Full description"] = m.group(1).strip() if m else None
    for name, limit in LIMITS.items():
        value = fields[name]
        if not value:
            problems.append(f"{title}: no {name.lower()}")
        elif len(value) > limit:
            problems.append(f"{title}: {name.lower()} has {len(value)} characters (limit {limit})")
    print(f"{title:40} name {len(fields['App name'] or ''):>2}  short {len(fields['Short description'] or ''):>2}  full {len(fields['Full description'] or ''):>4}")

if problems:
    sys.exit("\n".join(problems))
print(f"{len(blocks)} languages within Play's limits")
