# 47 · Booking App

Rika Mentoring · lesson 47 of 50 · Advanced · [Magyarul](#magyarul)

Appointment booking

**What you learn:** date and time handling (date-fns), booking conflicts, forms, a backend and database, time zones

| Folder | What is in it |
|---|---|
| [`exercise/`](exercise/) | The starting project. You build the app here, step by step, following the guide. |
| [`solution/`](solution/) | The finished app, as it runs on the website. |

- The guide, step by step: https://mazsola739.github.io/rika-mentoring/lessons/47-booking/solution/?view=guide
- The finished app: https://mazsola739.github.io/rika-mentoring/lessons/47-booking/solution/?view=solution

## Start

```bash
git clone --single-branch -b 47-booking/start https://github.com/mazsola739/rika-mentoring.git booking
cd booking
git branch -m main
git remote remove origin
npm install
npm run dev
```

The starting project has a branch of its own (`47-booking/start`), so you can do this lesson on its own. Set up your computer once with [the basics](https://mazsola739.github.io/rika-mentoring/start.html).

The finished solution is on the `47-booking/solution` branch and runs on its own:

```bash
git clone --single-branch -b 47-booking/solution https://github.com/mazsola739/rika-mentoring.git booking-solution
cd booking-solution
npm install
npm run dev
```

---

## Magyarul

**47 · Booking App (Időpontfoglaló)** · Rika Mentoring, 47. lecke (50-ből) · Haladó

Időpontfoglaló

**Mit tanulsz:** dátum- és időkezelés (date-fns), foglalási ütközések, űrlapok, backend és adatbázis, időzónák

| Mappa | Mi van benne? |
|---|---|
| [`exercise/`](exercise/) | A kiinduló projekt: ebben építed fel az appot, lépésről lépésre, az útmutató alapján. |
| [`solution/`](solution/) | A kész app, ahogy a weboldalon fut. |

- Az útmutató, lépésről lépésre: https://mazsola739.github.io/rika-mentoring/lessons/47-booking/solution/?view=guide
- A kész app: https://mazsola739.github.io/rika-mentoring/lessons/47-booking/solution/?view=solution

### Indítás

```bash
git clone --single-branch -b 47-booking/start https://github.com/mazsola739/rika-mentoring.git booking
cd booking
git branch -m main
git remote remove origin
npm install
npm run dev
```

A kiinduló projektnek saját ága van (`47-booking/start`), így ez a lecke önmagában is elvégezhető. A géped egyszer kell beállítanod az [Alapok](https://mazsola739.github.io/rika-mentoring/start.html) szerint.

A kész megoldás a `47-booking/solution` ágon van, és önállóan is elindul:

```bash
git clone --single-branch -b 47-booking/solution https://github.com/mazsola739/rika-mentoring.git booking-solution
cd booking-solution
npm install
npm run dev
```
