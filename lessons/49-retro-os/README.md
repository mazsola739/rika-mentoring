# 49 · Retro OS Desktop

Rika Mentoring · lesson 49 of 50 · Advanced · [Magyarul](#magyarul)

A retro desktop in the browser

**What you learn:** window-management state (position, stacking order, focus), dragging and resizing, an architecture built from mini apps, Context

| Folder | What is in it |
|---|---|
| [`exercise/`](exercise/) | The starting project. You build the app here, step by step, following the guide. |
| [`solution/`](solution/) | The finished app, as it runs on the website. |

- The guide, step by step: https://mazsola739.github.io/rika-mentoring/lessons/49-retro-os/solution/?view=guide
- The finished app: https://mazsola739.github.io/rika-mentoring/lessons/49-retro-os/solution/?view=solution

## Start

```bash
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/49-retro-os/exercise retro-desktop    # your own copy of the exercise
cd retro-desktop
npm install
npm run dev
```

The solution is a page of the website: it uses the site's shared lesson frame from `shared/`. To run it on your own
machine, run `npm install` and `npm run dev` in the root of the repository, then open
http://localhost:7020/lessons/49-retro-os/solution/.

---

## Magyarul

**49 · Retro OS Desktop** · Rika Mentoring, 49. lecke (50-ből) · Haladó

Retró asztal a böngészőben

**Mit tanulsz:** ablakkezelés állapota (pozíció, sorrend, fókusz), húzás és átméretezés, mini appokból felépülő szerkezet, Context

| Mappa | Mi van benne? |
|---|---|
| [`exercise/`](exercise/) | A kiinduló projekt: ebben építed fel az appot, lépésről lépésre, az útmutató alapján. |
| [`solution/`](solution/) | A kész app, ahogy a weboldalon fut. |

- Az útmutató, lépésről lépésre: https://mazsola739.github.io/rika-mentoring/lessons/49-retro-os/solution/?view=guide
- A kész app: https://mazsola739.github.io/rika-mentoring/lessons/49-retro-os/solution/?view=solution

### Indítás

```bash
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/49-retro-os/exercise retro-desktop    # a feladat saját másolata
cd retro-desktop
npm install
npm run dev
```

A megoldás a weboldal egyik oldala: az oldal közös leckekeretét használja a `shared/` mappából. Ha a saját gépeden
futtatnád, a repó gyökerében futtasd az `npm install` és az `npm run dev` parancsot, majd nyisd meg a
http://localhost:7020/lessons/49-retro-os/solution/ címet.
