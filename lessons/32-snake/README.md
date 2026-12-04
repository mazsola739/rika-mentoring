# 32 · Snake

Rika Mentoring · lesson 32 of 50 · Intermediate · [Magyarul](#magyarul)

Classic snake game

**What you learn:** a game loop (`setInterval` / `requestAnimationFrame`), `useRef` for fresh state, collision detection, canvas

| Folder | What is in it |
|---|---|
| [`exercise/`](exercise/) | The starting project. You build the app here, step by step, following the guide. |
| [`solution/`](solution/) | The finished app, as it runs on the website. |

- The guide, step by step: https://mazsola739.github.io/rika-mentoring/lessons/32-snake/solution/?view=guide
- The finished app: https://mazsola739.github.io/rika-mentoring/lessons/32-snake/solution/?view=solution

## Start

```bash
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/32-snake/exercise snake    # your own copy of the exercise
cd snake
npm install
npm run dev
```

The solution is a page of the website: it uses the site's shared lesson frame from `shared/`. To run it on your own
machine, run `npm install` and `npm run dev` in the root of the repository, then open
http://localhost:7020/lessons/32-snake/solution/.

---

## Magyarul

**32 · Snake** · Rika Mentoring, 32. lecke (50-ből) · Közép

Kígyós játék

**Mit tanulsz:** játékciklus (`setInterval` / `requestAnimationFrame`), `useRef` a friss állapothoz, ütközésvizsgálat, canvas

| Mappa | Mi van benne? |
|---|---|
| [`exercise/`](exercise/) | A kiinduló projekt: ebben építed fel az appot, lépésről lépésre, az útmutató alapján. |
| [`solution/`](solution/) | A kész app, ahogy a weboldalon fut. |

- Az útmutató, lépésről lépésre: https://mazsola739.github.io/rika-mentoring/lessons/32-snake/solution/?view=guide
- A kész app: https://mazsola739.github.io/rika-mentoring/lessons/32-snake/solution/?view=solution

### Indítás

```bash
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/32-snake/exercise snake    # a feladat saját másolata
cd snake
npm install
npm run dev
```

A megoldás a weboldal egyik oldala: az oldal közös leckekeretét használja a `shared/` mappából. Ha a saját gépeden
futtatnád, a repó gyökerében futtasd az `npm install` és az `npm run dev` parancsot, majd nyisd meg a
http://localhost:7020/lessons/32-snake/solution/ címet.
