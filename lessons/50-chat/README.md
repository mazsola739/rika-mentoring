# 50 · Real-Time Chat

Rika Mentoring · lesson 50 of 50 · Advanced · [Magyarul](#magyarul)

Real-time chat with channels

**What you learn:** a line between tabs (BroadcastChannel), real-time state, presence and typing, bots, users and channels

| Folder | What is in it |
|---|---|
| [`exercise/`](exercise/) | The starting project. You build the app here, step by step, following the guide. |
| [`solution/`](solution/) | The finished app, as it runs on the website. |

- The guide, step by step: https://mazsola739.github.io/rika-mentoring/lessons/50-chat/solution/?view=guide
- The finished app: https://mazsola739.github.io/rika-mentoring/lessons/50-chat/solution/?view=solution

## Start

```bash
git clone --single-branch -b 50-chat/start https://github.com/mazsola739/rika-mentoring.git chat
cd chat
git branch -m main
git remote remove origin
npm install
npm run dev
```

The starting project has a branch of its own (`50-chat/start`), so you can do this lesson on its own. Set up your computer once with [the basics](https://mazsola739.github.io/rika-mentoring/start.html).

The finished solution is on the `50-chat/solution` branch and runs on its own:

```bash
git clone --single-branch -b 50-chat/solution https://github.com/mazsola739/rika-mentoring.git chat-solution
cd chat-solution
npm install
npm run dev
```

---

## Magyarul

**50 · Real-Time Chat** · Rika Mentoring, 50. lecke (50-ből) · Haladó

Valós idejű chat csatornákkal

**Mit tanulsz:** vonal a lapok között (BroadcastChannel), valós idejű állapot, jelenlét és gépelés, robotok, felhasználók és csatornák

| Mappa | Mi van benne? |
|---|---|
| [`exercise/`](exercise/) | A kiinduló projekt: ebben építed fel az appot, lépésről lépésre, az útmutató alapján. |
| [`solution/`](solution/) | A kész app, ahogy a weboldalon fut. |

- Az útmutató, lépésről lépésre: https://mazsola739.github.io/rika-mentoring/lessons/50-chat/solution/?view=guide
- A kész app: https://mazsola739.github.io/rika-mentoring/lessons/50-chat/solution/?view=solution

### Indítás

```bash
git clone --single-branch -b 50-chat/start https://github.com/mazsola739/rika-mentoring.git chat
cd chat
git branch -m main
git remote remove origin
npm install
npm run dev
```

A kiinduló projektnek saját ága van (`50-chat/start`), így ez a lecke önmagában is elvégezhető. A géped egyszer kell beállítanod az [Alapok](https://mazsola739.github.io/rika-mentoring/start.html) szerint.

A kész megoldás a `50-chat/solution` ágon van, és önállóan is elindul:

```bash
git clone --single-branch -b 50-chat/solution https://github.com/mazsola739/rika-mentoring.git chat-solution
cd chat-solution
npm install
npm run dev
```
