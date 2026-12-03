# 14 · Currency Converter

Rika Mentoring · lesson 14 of 50 · Beginner+ · [Magyarul](#magyarul)

Currency converter

**What you learn:** data fetching with `fetch`, loading and error states, a custom `useFetch` hook, an API key in an environment variable

| Folder | What is in it |
|---|---|
| [`exercise/`](exercise/) | The starting project. You build the app here, step by step, following the guide. |
| [`solution/`](solution/) | The finished app, as it runs on the website. |

- The guide, step by step: https://mazsola739.github.io/rika-mentoring/lessons/14-currency-converter/solution/?view=guide
- The finished app: https://mazsola739.github.io/rika-mentoring/lessons/14-currency-converter/solution/?view=solution

## Start

```bash
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/14-currency-converter/exercise currency-converter    # your own copy of the exercise
cd currency-converter
npm install
npm run dev
```

The solution is a page of the website: it uses the site's shared lesson frame from `shared/`. To run it on your own
machine, run `npm install` and `npm run dev` in the root of the repository, then open
http://localhost:7020/lessons/14-currency-converter/solution/.

---

## Magyarul

**14 · Currency Converter** · Rika Mentoring, 14. lecke (50-ből) · Kezdő+

Pénznemváltó

**Mit tanulsz:** adatlekérés `fetch`-csel, töltés- és hibaállapot, saját `useFetch` hook, API-kulcs környezeti változóban

| Mappa | Mi van benne? |
|---|---|
| [`exercise/`](exercise/) | A kiinduló projekt: ebben építed fel az appot, lépésről lépésre, az útmutató alapján. |
| [`solution/`](solution/) | A kész app, ahogy a weboldalon fut. |

- Az útmutató, lépésről lépésre: https://mazsola739.github.io/rika-mentoring/lessons/14-currency-converter/solution/?view=guide
- A kész app: https://mazsola739.github.io/rika-mentoring/lessons/14-currency-converter/solution/?view=solution

### Indítás

```bash
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/14-currency-converter/exercise currency-converter    # a feladat saját másolata
cd currency-converter
npm install
npm run dev
```

A megoldás a weboldal egyik oldala: az oldal közös leckekeretét használja a `shared/` mappából. Ha a saját gépeden
futtatnád, a repó gyökerében futtasd az `npm install` és az `npm run dev` parancsot, majd nyisd meg a
http://localhost:7020/lessons/14-currency-converter/solution/ címet.
