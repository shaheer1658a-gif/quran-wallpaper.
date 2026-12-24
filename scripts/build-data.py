"""Builds the bundled Quran file. Arabic and translation are copied verbatim, never edited.
Usage: python3 -I scripts/build-data.py <quran-json dir> <hafs.json> <pickthall.json> <out.json>"""
import json, sys, re

qj, hafs_path, en_path, out = sys.argv[1:5]
ar = json.load(open(f"{qj}/dist/quran.json"))
meta = json.load(open(f"{qj}/dist/quran_en.json"))
load = lambda p: {(v["chapter"], v["verse"]): v["text"] for v in json.load(open(p))["quran"]}
hafs, en = load(hafs_path), load(en_path)

def skeleton(t):
    """Consonant letters only, for comparing independent sources."""
    t = "".join(c for c in t if (0x621 <= ord(c) <= 0x64A and c != "\u0640") or c == "\u0671")
    return re.sub("[اأإآءئؤىيو]", "", t.replace("\u0671", "ا"))

# The first source writes the three "open tanween" marks with font-specific code points.
# Convert them to their standard Unicode characters so any Quran font draws them correctly.
OPEN_TANWEEN = str.maketrans({"\u0657": "\u08f0", "\u065e": "\u08f1", "\u0656": "\u08f2"})
marks = lambda t: [c for c in t if c in "\u08f0\u08f1\u08f2"]

surahs = []
for s, m in zip(ar, meta):
    ayahs = []
    for v in s["verses"]:
        key = (s["id"], v["id"])
        assert skeleton(v["text"]) == skeleton(hafs[key]), f"Arabic sources disagree at {key}"
        assert en[key].strip(), f"missing translation {key}"
        text = v["text"].translate(OPEN_TANWEEN)
        assert marks(text) == marks(hafs[key]), f"tanween marks differ at {key}"
        ayahs.append([text, en[key]])
    surahs.append({"n": s["id"], "name": m["transliteration"], "arabicName": s["name"],
                   "meaning": m["translation"], "ayahs": ayahs})
assert len(surahs) == 114 and sum(len(s["ayahs"]) for s in surahs) == 6236
json.dump(surahs, open(out, "w"), ensure_ascii=False, separators=(",", ":"))
print("OK: 114 surahs, 6236 ayahs, both Arabic sources agree")
