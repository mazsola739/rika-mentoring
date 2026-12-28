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
git clone --single-branch -b 32-snake/start https://github.com/mazsola739/rika-mentoring.git snake
cd snake
git branch -m main
git remote remove origin
npm install
npm run dev
```

The starting project has a branch of its own (`32-snake/start`), so you can do this lesson on its own. Set up your computer once with [the basics](https://mazsola739.github.io/rika-mentoring/start.html).

The finished solution is on the `32-snake/solution` branch and runs on its own:

```bash
git clone --single-branch -b 32-snake/solution https://github.com/mazsola739/rika-mentoring.git snake-solution
cd snake-solution
npm install
npm run dev
```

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
git clone --single-branch -b 32-snake/start https://github.com/mazsola739/rika-mentoring.git snake
cd snake
git branch -m main
git remote remove origin
npm install
npm run dev
```

A kiinduló projektnek saját ága van (`32-snake/start`), így ez a lecke önmagában is elvégezhető. A géped egyszer kell beállítanod az [Alapok](https://mazsola739.github.io/rika-mentoring/start.html) szerint.

A kész megoldás a `32-snake/solution` ágon van, és önállóan is elindul:

```bash
git clone --single-branch -b 32-snake/solution https://github.com/mazsola739/rika-mentoring.git snake-solution
cd snake-solution
npm install
npm run dev
```
