# 17 · Musical Instrument

Rika Mentoring · lesson 17 of 50 · Beginner+ · [Magyarul](#magyarul)

Interactive piano

**What you learn:** keyboard events, `useRef` for sounds, UI generated from an array, the Web Audio API

| Folder | What is in it |
|---|---|
| [`exercise/`](exercise/) | The starting project. You build the app here, step by step, following the guide. |
| [`solution/`](solution/) | The finished app, as it runs on the website. |

- The guide, step by step: https://mazsola739.github.io/rika-mentoring/lessons/17-piano/solution/?view=guide
- The finished app: https://mazsola739.github.io/rika-mentoring/lessons/17-piano/solution/?view=solution

## Start

```bash
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/17-piano/exercise piano    # your own copy of the exercise
cd piano
npm install
npm run dev
```

The solution is a page of the website: it uses the site's shared lesson frame from `shared/`. To run it on your own
machine, run `npm install` and `npm run dev` in the root of the repository, then open
http://localhost:7020/lessons/17-piano/solution/.

---

## Magyarul

**17 · Musical Instrument** · Rika Mentoring, 17. lecke (50-ből) · Kezdő+

Interaktív zongora

**Mit tanulsz:** billentyűesemények, `useRef` hangokhoz, tömbből generált felület, Web Audio API

| Mappa | Mi van benne? |
|---|---|
| [`exercise/`](exercise/) | A kiinduló projekt: ebben építed fel az appot, lépésről lépésre, az útmutató alapján. |
| [`solution/`](solution/) | A kész app, ahogy a weboldalon fut. |

- Az útmutató, lépésről lépésre: https://mazsola739.github.io/rika-mentoring/lessons/17-piano/solution/?view=guide
- A kész app: https://mazsola739.github.io/rika-mentoring/lessons/17-piano/solution/?view=solution

### Indítás

```bash
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/17-piano/exercise piano    # a feladat saját másolata
cd piano
npm install
npm run dev
```

A megoldás a weboldal egyik oldala: az oldal közös leckekeretét használja a `shared/` mappából. Ha a saját gépeden
futtatnád, a repó gyökerében futtasd az `npm install` és az `npm run dev` parancsot, majd nyisd meg a
http://localhost:7020/lessons/17-piano/solution/ címet.
