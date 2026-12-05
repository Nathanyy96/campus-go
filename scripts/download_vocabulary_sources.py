"""Download the upstream vocabulary snapshots to the ignored workspace."""

import argparse
from pathlib import Path
from subprocess import run


RAW = Path(__file__).resolve().parents[1] / ".vocabulary-work" / "raw"
PROFILE = (
    "https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/"
    "d4e45b75b38f27b30dfc5c44d8c571aec7e7092f/"
)
SOURCES = {
    **{
        f"{name}.txt": (
            f"https://www.newgeneralservicelist.com/s/{name}_12_alphabetized_description.txt"
        )
        for name in ("NGSL", "TSL", "NAWL")
    },
    "cefrj.csv": PROFILE + "cefrj-vocabulary-profile-1.5.csv",
    "octanove.csv": PROFILE + "octanove-vocabulary-profile-c1c2-1.0.csv",
    "CEFRJ.zip": "https://cefr-j.org/data/CEFRJ_wordlist_ver1.6.zip",
    "english-wordnet-2025-plus.xml.gz": (
        "https://github.com/globalwordnet/english-wordnet/releases/download/"
        "2025-edition/english-wordnet-2025-plus.xml.gz"
    ),
    "ceec.pdf": (
        "https://www.ceec.edu.tw/files/file_pool/1/0K213635079130230766/"
        "%E9%AB%98%E4%B8%AD%E8%8B%B1%E6%96%87%E5%8F%83%E8%80%83%E8%A9%9E"
        "%E5%BD%99%E8%A1%A8%28111%E5%AD%B8%E5%B9%B4%E5%BA%A6%E8%B5%B7"
        "%E9%81%A9%E7%94%A8%29.pdf"
    ),
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--open-only", action="store_true", help="download only the four approved CC BY-SA word lists")
    args = parser.parse_args()
    RAW.mkdir(parents=True, exist_ok=True)
    for name, url in SOURCES.items():
        if args.open_only and name not in {"NGSL.txt", "TSL.txt", "NAWL.txt", "octanove.csv"}:
            continue
        temp = RAW / f"{name}.tmp"
        run(["curl", "--fail", "--silent", "--show-error", "--location", "--max-time", "60",
             "--output", str(temp), url], check=True)
        data = temp.read_bytes()
        signatures = {".pdf": b"%PDF-", ".zip": b"PK", ".gz": b"\x1f\x8b"}
        expected = signatures.get(Path(name).suffix)
        if not data or (expected and not data.startswith(expected)):
            raise ValueError(f"{name}: upstream response does not match the expected format")
        temp.replace(RAW / name)
        print(name, len(data))


if __name__ == "__main__":
    main()
