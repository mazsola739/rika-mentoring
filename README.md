# Rika Mentoring

50 React lessons, from your very first component to a real-time chat app, in English and Hungarian.
[Magyarul lent ↓](#magyarul)

**Website:** https://mazsola739.github.io/rika-mentoring/ (under construction)

## Start a lesson

Every lesson can be done on its own, in any order. Set up your computer once with [the basics](https://mazsola739.github.io/rika-mentoring/start.html). Each lesson has two branches: `<NN-slug>/start` (the starting project) and `<NN-slug>/solution` (the finished app). With lesson 1:

You need [Node.js](https://nodejs.org) (the LTS version), git and a code editor, for example VS Code.

```bash
git clone --single-branch -b 01-portfolio/start https://github.com/mazsola739/rika-mentoring.git me-myself-and-react
cd me-myself-and-react
git branch -m main
git remote remove origin
npm install
npm run dev
```

More in the [lesson folders](lessons/); the step-by-step guides are on the website.

## The website itself

```bash
npm install
npm run dev      # http://localhost:7020
npm run build    # the static site in dist/
```

| Folder / file | What is in it |
|---|---|
| `src/` | The main page with the lesson cards, and the empty lesson page. |
| `shared/` | The lesson page frame, the design and the guide viewer. `shared/lessons.json` is the list of the 50 lessons. |
| `lessons/<NN-slug>/` | A finished lesson: `exercise/`, `solution/` and a README. |
| `scripts/build-branches.mjs` | Makes the two branches of every lesson from these folders, on every push to `main`. Do not edit the branches. |
| `content/guides/<slug>/` | The guides in Markdown, `hu.md` and `en.md`. |
| `docs/` | How a lesson is built: [guides and exercises](docs/guide-format.md), [the app](docs/lesson-guide.md). |

Every push to `main` publishes the site on GitHub Pages (`.github/workflows/deploy.yml`).
The "under construction" strip is switched off with `"underConstruction": false` in `shared/site.json`.

## Support

If these lessons help you, you can [sponsor me](https://mazsola739.github.io/mazsola739/support/) 🦄 (GitHub Sponsors).

---

## Magyarul

50 React-lecke az első komponenstől egy valós idejű chatappig, magyarul és angolul.

**Weboldal:** https://mazsola739.github.io/rika-mentoring/ (fejlesztés alatt)

### Egy lecke elindítása

Minden lecke önmagában, tetszőleges sorrendben elvégezhető. A géped egyszer kell beállítanod az [Alapok](https://mazsola739.github.io/rika-mentoring/start.html) szerint. Minden leckének két ága van: `<NN-slug>/start` (kiinduló projekt) és `<NN-slug>/solution` (kész app). Az 1. leckével:

Kell hozzá a [Node.js](https://nodejs.org) (az LTS-verzió), a git és egy kódszerkesztő, például a VS Code.

```bash
git clone --single-branch -b 01-portfolio/start https://github.com/mazsola739/rika-mentoring.git me-myself-and-react
cd me-myself-and-react
git branch -m main
git remote remove origin
npm install
npm run dev
```

Részletek a [leckék mappáiban](lessons/); a lépésenkénti útmutatók a weboldalon vannak.

### Támogatás

Ha hasznosak a leckék, [itt támogathatsz](https://mazsola739.github.io/mazsola739/support/) 🦄 (GitHub Sponsors).
