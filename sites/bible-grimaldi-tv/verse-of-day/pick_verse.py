#!/usr/bin/env python3
"""Pick the Bible verse for a given slot (morning/evening) at random.
Usage: python3 pick_verse.py [morning|evening] [--date YYYY-MM-DD]
Outputs JSON: {"ref": ..., "text": ..., "slot": ..., "date": ...}

Random but stable within the day: the RNG is seeded with the date + slot,
so retries on the same day always pick the same verse (no double-posting
different verses). Morning and evening never pick the same verse, and
yesterday's verses are never repeated.
"""
import json, sys, datetime, os, random

def pick_for(d, slot, n):
    rng = random.Random(f"{d.isoformat()}-{slot}-v1")
    return rng.randrange(n)

def main():
    slot = sys.argv[1] if len(sys.argv) > 1 else "morning"
    if slot.startswith("--"):
        slot = "morning"
    date_str = None
    for a in sys.argv[2:]:
        if a.startswith("--date="):
            date_str = a.split("=", 1)[1]
        elif a == "--date" and sys.argv.index(a) + 1 < len(sys.argv):
            date_str = sys.argv[sys.argv.index(a) + 1]
    if date_str:
        d = datetime.date.fromisoformat(date_str)
    else:
        d = datetime.date.today()
    verses_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "verses.json")
    with open(verses_path) as f:
        verses = json.load(f)
    n = len(verses)

    other = "evening" if slot == "morning" else "morning"
    used = {pick_for(d, other, n)}
    yd = d - datetime.timedelta(days=1)
    used.add(pick_for(yd, "morning", n))
    used.add(pick_for(yd, "evening", n))

    rng = random.Random(f"{d.isoformat()}-{slot}-v1")
    idx = rng.randrange(n)
    while idx in used:
        idx = rng.randrange(n)

    v = verses[idx]
    print(json.dumps({"ref": v["ref"], "text": v["text"], "slot": slot, "date": d.isoformat(), "index": idx}))

if __name__ == "__main__":
    main()
