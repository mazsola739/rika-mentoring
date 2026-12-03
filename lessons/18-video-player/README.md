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
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/18-video-player/exercise video-player    # your own copy of the exercise
cd video-player
npm install
npm run dev
```

The solution is a page of the website: it uses the site's shared lesson frame from `shared/`. To run it on your own
machine, run `npm install` and `npm run dev` in the root of the repository, then open
http://localhost:7020/lessons/18-video-player/solution/.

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
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/18-video-player/exercise video-player    # a feladat saját másolata
cd video-player
npm install
npm run dev
```

A megoldás a weboldal egyik oldala: az oldal közös leckekeretét használja a `shared/` mappából. Ha a saját gépeden
futtatnád, a repó gyökerében futtasd az `npm install` és az `npm run dev` parancsot, majd nyisd meg a
http://localhost:7020/lessons/18-video-player/solution/ címet.
