# Orðla

Íslenskur orðaleikur á [ordla.is](https://ordla.is): þrjú orð á dag, fimm, sex og sjö stafa.

```sh
npm install
npm run dev        # http://localhost:5173
npm test           # leikreglur og orðalistar
npm run build && npm run test:e2e
npm run deploy     # setur á ordla.is (GitHub Pages)
```

## Orðin

| Skrá | Hvað |
|---|---|
| `words/5.txt`, `6.txt`, `7.txt` | Handvalin orð, eitt í línu. Hér er orðum bætt við. |
| `words/*-used-2022-2026.txt` | Nothæf orð úr gamla listanum. Þau koma síðust. |
| `words/rejected.txt` | Orð sem var hent út. |
| `src/data/themes.json` | Orð á sérstökum dögum, svo sem `bolla` á bolludag. |
| `src/data/schedule.json` | Dagskráin sjálf. Búin til með `npm run words`. |
| `src/data/allowed/` | Allar beygingarmyndir sem má giska á. |

Til að fara yfir listann: `npm run dev`, opna `/curate.html`, smella á orð sem eiga að fara út og keyra `npm run words`.
Dagar sem eru liðnir breytast aldrei. `npm run words:status` sýnir hvenær orðin klárast.

Lausnarorð eru í grunnmynd (eins og flettiorð í orðabók), algeng í daglegu máli og hvorki nöfn, dónaskapur né ofbeldi.

Nýi listinn tekur við 2027-01-01. Fram að því gildir gamla röðin (`src/data/legacy.json`).

## Heimildir

Orðaforðinn er unninn úr Beygingarlýsingu íslensks nútímamáls (<https://bin.arnastofnun.is>). Stofnun Árna Magnússonar í íslenskum fræðum. Höfundur og ritstjóri Kristín Bjarnadóttir. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Breytingar: aðeins 5–7 stafa myndir, án nafna, auk orða úr eldri lista. Orðalistarnir hér eru undir sama leyfi.
