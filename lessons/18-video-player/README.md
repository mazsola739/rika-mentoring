# 18 · Video Player

Rika Mentoring · lesson 18 of 50 · Beginner+ · [Magyarul](#magyarul)

Video player with custom controls

**What you learn:** `useRef` for the DOM element, the HTML5 video API (`play`, `currentTime`), custom controls, accessibility

| Folder | What is in it |
|---|---|
| [`exercise/`](exercise/) | The starting project. You build the app here, step by step, following the guide. |
| [`solution/`](solution/) | The finished app, as it runs on the website. |

- The guide, step by step: https://mazsola739.github.io/rika-mentoring/lessons/18-video-player/solution/?view=guide
- The finished app: https://mazsola739.github.io/rika-mentoring/lessons/18-video-player/solution/?view=solution

## Start

```bash
git clone --single-branch -b 18-video-player/start https://github.com/mazsola739/rika-mentoring.git video-player
cd video-player
git branch -m main
git remote remove origin
npm install
npm run dev
```

The starting project has a branch of its own (`18-video-player/start`), so you can do this lesson on its own. Set up your computer once with [the basics](https://mazsola739.github.io/rika-mentoring/start.html).

The finished solution is on the `18-video-player/solution` branch and runs on its own:

```bash
git clone --single-branch -b 18-video-player/solution https://github.com/mazsola739/rika-mentoring.git video-player-solution
cd video-player-solution
npm install
npm run dev
```

---

## Magyarul

**18 · Video Player** · Rika Mentoring, 18. lecke (50-ből) · Kezdő+

Videólejátszó saját vezérlőkkel

**Mit tanulsz:** `useRef` a DOM-elemhez, HTML5 videó API (`play`, `currentTime`), saját vezérlők, akadálymentesség

| Mappa | Mi van benne? |
|---|---|
| [`exercise/`](exercise/) | A kiinduló projekt: ebben építed fel az appot, lépésről lépésre, az útmutató alapján. |
| [`solution/`](solution/) | A kész app, ahogy a weboldalon fut. |

- Az útmutató, lépésről lépésre: https://mazsola739.github.io/rika-mentoring/lessons/18-video-player/solution/?view=guide
- A kész app: https://mazsola739.github.io/rika-mentoring/lessons/18-video-player/solution/?view=solution

### Indítás

```bash
git clone --single-branch -b 18-video-player/start https://github.com/mazsola739/rika-mentoring.git video-player
cd video-player
git branch -m main
git remote remove origin
npm install
npm run dev
```

A kiinduló projektnek saját ága van (`18-video-player/start`), így ez a lecke önmagában is elvégezhető. A géped egyszer kell beállítanod az [Alapok](https://mazsola739.github.io/rika-mentoring/start.html) szerint.

A kész megoldás a `18-video-player/solution` ágon van, és önállóan is elindul:

```bash
git clone --single-branch -b 18-video-player/solution https://github.com/mazsola739/rika-mentoring.git video-player-solution
cd video-player-solution
npm install
npm run dev
```
