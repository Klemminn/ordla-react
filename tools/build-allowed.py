"""Rebuilds src/data/allowed/*.txt, the words that may be guessed.

Download KRISTINsnid.csv.zip from https://bin.arnastofnun.is/gogn/mimisbrunnur/ and run:

    python tools/build-allowed.py path/to/KRISTINsnid.csv

Every inflected form of 5-7 letters is allowed. Names are left out, and words that
could be guessed before stay allowed. See decodeWords in src/game/words.ts for the format.
"""
import re
import sys
from pathlib import Path

OUT = Path(__file__).parent.parent / "src/data/allowed"
TYPEABLE = re.compile(r"[aábdðeéfghiíjklmnoóprstuúvxyýþæö]{5,7}")


def decode(text):
    word = ""
    for shared, rest in re.findall(r"(\d)(\D+)", text):
        word = word[: int(shared)] + rest
        yield word


def encode(words):
    previous = ""
    for word in sorted(words):
        shared = 0
        while previous[shared : shared + 1] == word[shared]:
            shared += 1
        yield f"{shared}{word[shared:]}"
        previous = word


forms = {5: set(), 6: set(), 7: set()}
with open(sys.argv[1], encoding="utf-8") as rows:
    for row in rows:
        form = row.split(";")[9]
        if TYPEABLE.fullmatch(form):
            forms[len(form)].add(form)

for length, words in forms.items():
    path = OUT / f"{length}.txt"
    words |= set(decode(path.read_text(encoding="utf-8")))
    path.write_text("".join(encode(words)), encoding="utf-8", newline="")
    print(length, len(words))
