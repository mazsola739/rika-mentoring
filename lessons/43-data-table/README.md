# 43 · Data Table

Rika Mentoring · lesson 43 of 50 · Advanced · [Magyarul](#magyarul)

User management table

**What you learn:** sorting, filtering and pagination logic, performance with large data sets (a virtual list), CSV export

| Folder | What is in it |
|---|---|
| [`exercise/`](exercise/) | The starting project. You build the app here, step by step, following the guide. |
| [`solution/`](solution/) | The finished app, as it runs on the website. |

- The guide, step by step: https://mazsola739.github.io/rika-mentoring/lessons/43-data-table/solution/?view=guide
- The finished app: https://mazsola739.github.io/rika-mentoring/lessons/43-data-table/solution/?view=solution

## Start

```bash
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/43-data-table/exercise data-table    # your own copy of the exercise
cd data-table
npm install
npm run dev
```

The solution is a page of the website: it uses the site's shared lesson frame from `shared/`. To run it on your own
machine, run `npm install` and `npm run dev` in the root of the repository, then open
http://localhost:7020/lessons/43-data-table/solution/.

---

## Magyarul

**43 · Data Table** · Rika Mentoring, 43. lecke (50-ből) · Haladó

Felhasználókezelő táblázat

**Mit tanulsz:** rendezés, szűrés és lapozás logikája, teljesítmény nagy adatnál (virtuális lista), CSV-export

| Mappa | Mi van benne? |
|---|---|
| [`exercise/`](exercise/) | A kiinduló projekt: ebben építed fel az appot, lépésről lépésre, az útmutató alapján. |
| [`solution/`](solution/) | A kész app, ahogy a weboldalon fut. |

- Az útmutató, lépésről lépésre: https://mazsola739.github.io/rika-mentoring/lessons/43-data-table/solution/?view=guide
- A kész app: https://mazsola739.github.io/rika-mentoring/lessons/43-data-table/solution/?view=solution

### Indítás

```bash
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/43-data-table/exercise data-table    # a feladat saját másolata
cd data-table
npm install
npm run dev
```

A megoldás a weboldal egyik oldala: az oldal közös leckekeretét használja a `shared/` mappából. Ha a saját gépeden
futtatnád, a repó gyökerében futtasd az `npm install` és az `npm run dev` parancsot, majd nyisd meg a
http://localhost:7020/lessons/43-data-table/solution/ címet.
