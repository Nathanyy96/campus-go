"""Assemble a local, unpublished candidate catalog for editorial review."""

import argparse
import csv
import hashlib
import json
import re
import unicodedata
from pathlib import Path


WORK = Path(__file__).resolve().parents[1] / ".vocabulary-work"
LISTS = {
    "NGSL": (19, 2809),
    "TSL": (35, 1250),
    "NAWL": (5, 957),
}
CEFR_LEVELS = {"A1": 1, "A2": 2, "B1": 3, "B2": 4, "C1": 8, "C2": 9}
EXAM_LEVELS = {"TOEIC": 6, "TOEFL": 7, "IELTS": 7}


def normalize(word):
    return " ".join(unicodedata.normalize("NFKC", word).replace("’", "'").split()).casefold()


def read_text_list(path, source):
    skip, expected = LISTS[source]
    lines = path.read_text(encoding="utf-8-sig").splitlines()[skip:]
    words = [re.sub(r"^\s*\d+\.\s+", "", line).strip() for line in lines if line.strip()]
    if len(words) != expected or len({normalize(word) for word in words}) != expected:
        raise ValueError(f"{source}: expected {expected} unique rows, got {len(words)} rows")
    if any(not word[0].isalpha() or any(
        not (char.isalpha() or char.isdecimal() or char in " .’'&-") for char in word
    ) for word in words):
        raise ValueError(f"{source}: unexpected entry format")
    return words


def build(raw):
    entries = {}

    def entry(word, source):
        key = normalize(word)
        if not key:
            raise ValueError(f"{source}: blank headword")
        item = entries.setdefault(key, {
            "id": key, "word": word, "sources": set(), "tags": set(),
            "profiles": set(),
        })
        item["sources"].add(source)
        return item

    for source in LISTS:
        for word in read_text_list(raw / f"{source}.txt", source):
            item = entry(word, source)
            if source == "TSL":
                item["tags"].add("TOEIC")
            if source == "NAWL":
                item["tags"].update(("TOEFL", "IELTS"))

    for source in ("cefrj", "octanove"):
        with (raw / f"{source}.csv").open(encoding="utf-8-sig", newline="") as stream:
            for row in csv.DictReader(stream):
                band, pos = row["CEFR"].strip(), row["pos"].strip()
                if band not in CEFR_LEVELS:
                    raise ValueError(f"{source}: invalid CEFR band")
                # Slash-separated spellings are indexed independently. Retain the
                # published form so editors can reconcile variants before release.
                published = row["headword"].strip()
                for word in published.split("/"):
                    entry(word.strip(), source)["profiles"].add((band, pos, published, source))

    buckets = {level: [] for level in range(10)}
    for key in sorted(entries):
        item = entries[key]
        levels = [CEFR_LEVELS[profile[0]] for profile in item["profiles"]]
        levels.extend(EXAM_LEVELS[tag] for tag in item["tags"])
        level = min(levels, default=0)
        item.update(
            sources=sorted(item["sources"]),
            tags=sorted(item["tags"]),
            profiles=[
                {"cefr": band, "pos": pos or None, "headword": original, "source": source}
                for band, pos, original, source in sorted(item["profiles"])
            ],
            level=level or None,
            senses=[],
        )
        buckets[level].append(item)
    return buckets


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--raw", type=Path, default=WORK / "raw")
    parser.add_argument("--output", type=Path, default=WORK / "candidates")
    args = parser.parse_args()
    root = WORK.resolve()
    if not args.output.resolve().is_relative_to(root):
        parser.error("candidate output must stay within .vocabulary-work")
    buckets = build(args.raw)
    args.output.mkdir(parents=True, exist_ok=True)
    hashes = {
        path.name: hashlib.sha256(path.read_bytes()).hexdigest()
        for path in sorted(args.raw.iterdir()) if path.is_file()
    }
    for level, rows in buckets.items():
        filename = f"level-{level:02}.json" if level else "unassigned.json"
        (args.output / filename).write_text(
            json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
    report = {"status": "candidate", "counts": {i: len(rows) for i, rows in buckets.items()},
              "total": sum(map(len, buckets.values())), "sha256": hashes}
    (args.output / "manifest.json").write_text(
        json.dumps(report, indent=2) + "\n", encoding="utf-8"
    )
    print(json.dumps(report["counts"]), f'total={report["total"]}')


if __name__ == "__main__":
    main()
