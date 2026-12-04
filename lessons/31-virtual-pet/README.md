# 31 · Virtual Pet (Tamagotchi-style)

Rika Mentoring · lesson 31 of 50 · Intermediate · [Magyarul](#magyarul)

Virtual pet

**What you learn:** state that changes over time, computing time elapsed while closed, `useReducer`, animations, saving

| Folder | What is in it |
|---|---|
| [`exercise/`](exercise/) | The starting project. You build the app here, step by step, following the guide. |
| [`solution/`](solution/) | The finished app, as it runs on the website. |

- The guide, step by step: https://mazsola739.github.io/rika-mentoring/lessons/31-virtual-pet/solution/?view=guide
- The finished app: https://mazsola739.github.io/rika-mentoring/lessons/31-virtual-pet/solution/?view=solution

## Start

```bash
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/31-virtual-pet/exercise virtual-pet    # your own copy of the exercise
cd virtual-pet
npm install
npm run dev
```

The solution is a page of the website: it uses the site's shared lesson frame from `shared/`. To run it on your own
machine, run `npm install` and `npm run dev` in the root of the repository, then open
http://localhost:7020/lessons/31-virtual-pet/solution/.

---

## Magyarul

**31 · Virtual Pet (Tamagotchi-style)** · Rika Mentoring, 31. lecke (50-ből) · Közép

Virtuális háziállat

**Mit tanulsz:** idővel változó állapot, a bezárás alatt eltelt idő kiszámolása, `useReducer`, animációk, mentés

| Mappa | Mi van benne? |
|---|---|
| [`exercise/`](exercise/) | A kiinduló projekt: ebben építed fel az appot, lépésről lépésre, az útmutató alapján. |
| [`solution/`](solution/) | A kész app, ahogy a weboldalon fut. |

- Az útmutató, lépésről lépésre: https://mazsola739.github.io/rika-mentoring/lessons/31-virtual-pet/solution/?view=guide
- A kész app: https://mazsola739.github.io/rika-mentoring/lessons/31-virtual-pet/solution/?view=solution

### Indítás

```bash
git clone https://github.com/mazsola739/rika-mentoring.git
cp -r rika-mentoring/lessons/31-virtual-pet/exercise virtual-pet    # a feladat saját másolata
cd virtual-pet
npm install
npm run dev
```

A megoldás a weboldal egyik oldala: az oldal közös leckekeretét használja a `shared/` mappából. Ha a saját gépeden
futtatnád, a repó gyökerében futtasd az `npm install` és az `npm run dev` parancsot, majd nyisd meg a
http://localhost:7020/lessons/31-virtual-pet/solution/ címet.
