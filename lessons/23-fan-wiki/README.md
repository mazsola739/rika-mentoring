# 23 · Fan Wiki

Rika Mentoring · lesson 23 of 50 · Beginner+ · [Magyarul](#magyarul)

Fan wiki

**What you learn:** list and detail views from an API, dynamic routing, search and filtering, pagination

| Folder | What is in it |
|---|---|
| [`exercise/`](exercise/) | The starting project. You build the app here, step by step, following the guide. |
| [`solution/`](solution/) | The finished app, as it runs on the website. |

- The guide, step by step: https://mazsola739.github.io/rika-mentoring/lessons/23-fan-wiki/solution/?view=guide
- The finished app: https://mazsola739.github.io/rika-mentoring/lessons/23-fan-wiki/solution/?view=solution

## Start

```bash
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/23-fan-wiki/exercise fan-wiki    # your own copy of the exercise
cd fan-wiki
npm install
npm run dev
```

The solution is a page of the website: it uses the site's shared lesson frame from `shared/`. To run it on your own
machine, run `npm install` and `npm run dev` in the root of the repository, then open
http://localhost:7020/lessons/23-fan-wiki/solution/.

---

## Magyarul

**23 · Fan Wiki** · Rika Mentoring, 23. lecke (50-ből) · Kezdő+

Rajongói wiki

**Mit tanulsz:** lista és adatlap API-ból, dinamikus routing, keresés és szűrés, lapozás

| Mappa | Mi van benne? |
|---|---|
| [`exercise/`](exercise/) | A kiinduló projekt: ebben építed fel az appot, lépésről lépésre, az útmutató alapján. |
| [`solution/`](solution/) | A kész app, ahogy a weboldalon fut. |

- Az útmutató, lépésről lépésre: https://mazsola739.github.io/rika-mentoring/lessons/23-fan-wiki/solution/?view=guide
- A kész app: https://mazsola739.github.io/rika-mentoring/lessons/23-fan-wiki/solution/?view=solution

### Indítás

```bash
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/23-fan-wiki/exercise fan-wiki    # a feladat saját másolata
cd fan-wiki
npm install
npm run dev
```

A megoldás a weboldal egyik oldala: az oldal közös leckekeretét használja a `shared/` mappából. Ha a saját gépeden
futtatnád, a repó gyökerében futtasd az `npm install` és az `npm run dev` parancsot, majd nyisd meg a
http://localhost:7020/lessons/23-fan-wiki/solution/ címet.
