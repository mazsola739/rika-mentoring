# Rika Mentoring

50 React lessons, from your very first component to a real-time chat app, in English and Hungarian.
[Magyarul lent ↓](#magyarul)

**Website:** https://mazsola739.github.io/rika-mentoring/ (under construction: lesson 1 is ready)

## Start lesson 1

You need [Node.js](https://nodejs.org) (the LTS version), git and a code editor, for example VS Code.

```bash
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/01-portfolio/exercise me-myself-and-react    # your own copy of the exercise
cd me-myself-and-react
npm install
npm run dev
```

More in the [lesson folder](lessons/01-portfolio/); the step-by-step guide is on the website.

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
| `content/guides/<slug>/` | The guides in Markdown, `hu.md` and `en.md`. |
| `docs/` | How a lesson is built: [guides and exercises](docs/guide-format.md), [the app](docs/lesson-guide.md). |

Every push to `main` publishes the site on GitHub Pages (`.github/workflows/deploy.yml`).
The "under construction" strip is switched off with `"underConstruction": false` in `shared/site.json`.

## Support

If these lessons help you, you can [sponsor me](https://mazsola739.github.io/mazsola739/support/) 🦄 (GitHub Sponsors).

---

## Magyarul

50 React-lecke az első komponenstől egy valós idejű chatappig, magyarul és angolul.

**Weboldal:** https://mazsola739.github.io/rika-mentoring/ (fejlesztés alatt: az 1. lecke kész)

### Az 1. lecke elindítása

Kell hozzá a [Node.js](https://nodejs.org) (az LTS-verzió), a git és egy kódszerkesztő, például a VS Code.

```bash
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/01-portfolio/exercise me-myself-and-react    # a feladat saját másolata
cd me-myself-and-react
npm install
npm run dev
```

Részletek a [lecke mappájában](lessons/01-portfolio/); a lépésenkénti útmutató a weboldalon van.

### Támogatás

Ha hasznosak a leckék, [itt támogathatsz](https://mazsola739.github.io/mazsola739/support/) 🦄 (GitHub Sponsors).
