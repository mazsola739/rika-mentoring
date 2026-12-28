# 45 · User Authentication System

Rika Mentoring · lesson 45 of 50 · Advanced · [Magyarul](#magyarul)

Sign-up and login

**What you learn:** form validation, protected routes, sessions and signed tokens, hashing with Web Crypto (a teaching simulation)

| Folder | What is in it |
|---|---|
| [`exercise/`](exercise/) | The starting project. You build the app here, step by step, following the guide. |
| [`solution/`](solution/) | The finished app, as it runs on the website. |

- The guide, step by step: https://mazsola739.github.io/rika-mentoring/lessons/45-auth/solution/?view=guide
- The finished app: https://mazsola739.github.io/rika-mentoring/lessons/45-auth/solution/?view=solution

## Start

```bash
git clone --single-branch -b 45-auth/start https://github.com/mazsola739/rika-mentoring.git auth-system
cd auth-system
git branch -m main
git remote remove origin
npm install
npm run dev
```

The starting project has a branch of its own (`45-auth/start`), so you can do this lesson on its own. Set up your computer once with [the basics](https://mazsola739.github.io/rika-mentoring/start.html).

The finished solution is on the `45-auth/solution` branch and runs on its own:

```bash
git clone --single-branch -b 45-auth/solution https://github.com/mazsola739/rika-mentoring.git auth-solution
cd auth-solution
npm install
npm run dev
```

---

## Magyarul

**45 · User Authentication System** · Rika Mentoring, 45. lecke (50-ből) · Haladó

Regisztráció és bejelentkezés

**Mit tanulsz:** űrlapvalidálás, védett oldalak, session és aláírt token, hashelés Web Crypto-val (tanulószimuláció)

| Mappa | Mi van benne? |
|---|---|
| [`exercise/`](exercise/) | A kiinduló projekt: ebben építed fel az appot, lépésről lépésre, az útmutató alapján. |
| [`solution/`](solution/) | A kész app, ahogy a weboldalon fut. |

- Az útmutató, lépésről lépésre: https://mazsola739.github.io/rika-mentoring/lessons/45-auth/solution/?view=guide
- A kész app: https://mazsola739.github.io/rika-mentoring/lessons/45-auth/solution/?view=solution

### Indítás

```bash
git clone --single-branch -b 45-auth/start https://github.com/mazsola739/rika-mentoring.git auth-system
cd auth-system
git branch -m main
git remote remove origin
npm install
npm run dev
```

A kiinduló projektnek saját ága van (`45-auth/start`), így ez a lecke önmagában is elvégezhető. A géped egyszer kell beállítanod az [Alapok](https://mazsola739.github.io/rika-mentoring/start.html) szerint.

A kész megoldás a `45-auth/solution` ágon van, és önállóan is elindul:

```bash
git clone --single-branch -b 45-auth/solution https://github.com/mazsola739/rika-mentoring.git auth-solution
cd auth-solution
npm install
npm run dev
```
