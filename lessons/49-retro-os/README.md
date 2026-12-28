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
git clone --single-branch -b 49-retro-os/start https://github.com/mazsola739/rika-mentoring.git retro-desktop
cd retro-desktop
git branch -m main
git remote remove origin
npm install
npm run dev
```

The starting project has a branch of its own (`49-retro-os/start`), so you can do this lesson on its own. Set up your computer once with [the basics](https://mazsola739.github.io/rika-mentoring/start.html).

The finished solution is on the `49-retro-os/solution` branch and runs on its own:

```bash
git clone --single-branch -b 49-retro-os/solution https://github.com/mazsola739/rika-mentoring.git retro-os-solution
cd retro-os-solution
npm install
npm run dev
```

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
git clone --single-branch -b 49-retro-os/start https://github.com/mazsola739/rika-mentoring.git retro-desktop
cd retro-desktop
git branch -m main
git remote remove origin
npm install
npm run dev
```

A kiinduló projektnek saját ága van (`49-retro-os/start`), így ez a lecke önmagában is elvégezhető. A géped egyszer kell beállítanod az [Alapok](https://mazsola739.github.io/rika-mentoring/start.html) szerint.

A kész megoldás a `49-retro-os/solution` ágon van, és önállóan is elindul:

```bash
git clone --single-branch -b 49-retro-os/solution https://github.com/mazsola739/rika-mentoring.git retro-os-solution
cd retro-os-solution
npm install
npm run dev
```
