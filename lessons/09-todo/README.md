# 09 · To-Do List

Rika Mentoring · lesson 9 of 50 · Beginner · [Magyarul](#magyarul)

Task manager

**What you learn:** rendering lists with `key`, create/update/delete in state, filtering, `useEffect`, a custom `useLocalStorage` hook

| Folder | What is in it |
|---|---|
| [`exercise/`](exercise/) | The starting project. You build the app here, step by step, following the guide. |
| [`solution/`](solution/) | The finished app, as it runs on the website. |

- The guide, step by step: https://mazsola739.github.io/rika-mentoring/lessons/09-todo/solution/?view=guide
- The finished app: https://mazsola739.github.io/rika-mentoring/lessons/09-todo/solution/?view=solution

## Start

```bash
git clone --single-branch -b 09-todo/start https://github.com/mazsola739/rika-mentoring.git todo-list
cd todo-list
git branch -m main
git remote remove origin
npm install
npm run dev
```

The starting project has a branch of its own (`09-todo/start`), so you can do this lesson on its own. Set up your computer once with [the basics](https://mazsola739.github.io/rika-mentoring/start.html).

The finished solution is on the `09-todo/solution` branch and runs on its own:

```bash
git clone --single-branch -b 09-todo/solution https://github.com/mazsola739/rika-mentoring.git todo-solution
cd todo-solution
npm install
npm run dev
```

---

## Magyarul

**09 · To-Do List** · Rika Mentoring, 9. lecke (50-ből) · Kezdő

Feladatkezelő

**Mit tanulsz:** listák renderelése `key`-jel, létrehozás/módosítás/törlés az állapotban, szűrés, `useEffect`, saját `useLocalStorage` hook

| Mappa | Mi van benne? |
|---|---|
| [`exercise/`](exercise/) | A kiinduló projekt: ebben építed fel az appot, lépésről lépésre, az útmutató alapján. |
| [`solution/`](solution/) | A kész app, ahogy a weboldalon fut. |

- Az útmutató, lépésről lépésre: https://mazsola739.github.io/rika-mentoring/lessons/09-todo/solution/?view=guide
- A kész app: https://mazsola739.github.io/rika-mentoring/lessons/09-todo/solution/?view=solution

### Indítás

```bash
git clone --single-branch -b 09-todo/start https://github.com/mazsola739/rika-mentoring.git todo-list
cd todo-list
git branch -m main
git remote remove origin
npm install
npm run dev
```

A kiinduló projektnek saját ága van (`09-todo/start`), így ez a lecke önmagában is elvégezhető. A géped egyszer kell beállítanod az [Alapok](https://mazsola739.github.io/rika-mentoring/start.html) szerint.

A kész megoldás a `09-todo/solution` ágon van, és önállóan is elindul:

```bash
git clone --single-branch -b 09-todo/solution https://github.com/mazsola739/rika-mentoring.git todo-solution
cd todo-solution
npm install
npm run dev
```
