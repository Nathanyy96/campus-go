"""Report exact normalized overlap of the playable word bank and approved lists."""
import argparse
import csv
import hashlib
import json
from collections import defaultdict
from pathlib import Path
from subprocess import check_output

from import_vocabulary import LISTS, WORK, normalize, read_text_list

ROOT = Path(__file__).resolve().parents[1]
RAW = WORK / "raw"


def source_sets(raw):
    sources = {
        name: set(map(normalize, read_text_list(raw / (name + ".txt"), name)))
        for name in LISTS
    }
    octanove = defaultdict(set)
    path = raw / "octanove.csv"
    with path.open(encoding="utf-8-sig", newline="") as stream:
        for row in csv.DictReader(stream):
            band = row["CEFR"].strip()
            if band not in {"C1", "C2"}:
                raise ValueError(f"unknown Octanove band: {band}")
            for spelling in row["headword"].split("/"):
                term = normalize(spelling)
                if not term:
                    raise ValueError("blank Octanove headword")
                octanove[band].add(term)
    if set(octanove) != {"C1", "C2"}:
        raise ValueError("missing an Octanove band")
    sources.update({f"Octanove {band}": items for band, items in sorted(octanove.items())})
    return sources


def audit(sources, playable):
    covered = {normalize(w["word"]) for w in playable}
    pool = set().union(*sources.values())
    def counts(terms):
        return {"source_headwords": len(terms),
                "playable_matches": len(terms & covered),
                "no_playable_match": len(terms - covered)}
    return {
        "scope": "CC BY-SA snapshots; normalized exact overlap, not exam coverage or editorial approval",
        "sources": {name: counts(terms) for name, terms in sources.items()},
        "deduplicated_union": counts(pool),
        "site": {"headwords": len(covered), "senses": len(playable),
                 "questions": sum(w["questions"] for w in playable),
                 "by_level": {
                     str(k): {"headwords": len({normalize(w["word"]) for w in playable if w["level"] == k}),
                              "senses": sum(w["level"] == k for w in playable),
                              "questions": sum(w["questions"] for w in playable if w["level"] == k)}
                     for k in range(1, 10)
                 }},
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--queue", choices=("NGSL", "TSL", "NAWL", "Octanove C1", "Octanove C2"))
    parser.add_argument("--limit", type=int, default=50)
    args = parser.parse_args()
    if args.limit < 1:
        parser.error("--limit must be positive")
    js = "import './word-bank-check.mjs';import {words,contexts} from './word-bank.js';console.log(JSON.stringify(words.map(w=>({word:w.word,level:w.level,questions:2*contexts(w).length}))));"
    playable = json.loads(check_output(["node", "--input-type=module", "-e", js], cwd=ROOT))
    sources = source_sets(RAW)
    report = audit(sources, playable)
    if args.queue:
        covered = {normalize(w["word"]) for w in playable}
        terms = sources[args.queue] - covered
        print(json.dumps({"source": args.queue, "total_missing": len(terms),
                          "editorial_candidates": sorted(terms)[:args.limit]},
                         ensure_ascii=False, indent=2))
        return
    report["sha256"] = {
        name: hashlib.sha256((RAW / name).read_bytes()).hexdigest()
        for name in ("NGSL.txt", "TSL.txt", "NAWL.txt", "octanove.csv")
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
