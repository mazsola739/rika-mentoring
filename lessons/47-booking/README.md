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
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/47-booking/exercise booking    # your own copy of the exercise
cd booking
npm install
npm run dev
```

The solution is a page of the website: it uses the site's shared lesson frame from `shared/`. To run it on your own
machine, run `npm install` and `npm run dev` in the root of the repository, then open
http://localhost:7020/lessons/47-booking/solution/.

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
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/47-booking/exercise booking    # a feladat saját másolata
cd booking
npm install
npm run dev
```

A megoldás a weboldal egyik oldala: az oldal közös leckekeretét használja a `shared/` mappából. Ha a saját gépeden
futtatnád, a repó gyökerében futtasd az `npm install` és az `npm run dev` parancsot, majd nyisd meg a
http://localhost:7020/lessons/47-booking/solution/ címet.
