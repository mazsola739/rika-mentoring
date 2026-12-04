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
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/45-auth/exercise auth-system    # your own copy of the exercise
cd auth-system
npm install
npm run dev
```

The solution is a page of the website: it uses the site's shared lesson frame from `shared/`. To run it on your own
machine, run `npm install` and `npm run dev` in the root of the repository, then open
http://localhost:7020/lessons/45-auth/solution/.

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
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/45-auth/exercise auth-system    # a feladat saját másolata
cd auth-system
npm install
npm run dev
```

A megoldás a weboldal egyik oldala: az oldal közös leckekeretét használja a `shared/` mappából. Ha a saját gépeden
futtatnád, a repó gyökerében futtasd az `npm install` és az `npm run dev` parancsot, majd nyisd meg a
http://localhost:7020/lessons/45-auth/solution/ címet.
