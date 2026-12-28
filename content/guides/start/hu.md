# Alapok

Itt tanulod meg egyszer azt, amit minden lecke feltételez: a programok telepítését, egy React-projekt felépítését üres
mappából, a gitet és a GitHubot. Utána **bármelyik leckét elkezdheted**, tetszőleges sorrendben: mindegyik saját kész
kiinduló projektet ad. Nem kell hozzá előzetes tudás; az új szavakat itt elmagyarázzuk.

**Mielőtt elkezded:** egy számítógép (Windows, Mac vagy Linux), internetkapcsolat és körülbelül két óra.

## Beállítás {level=1}

### Mit telepítesz

Három program, mind ingyenes:

- **Node.js** (az LTS-verzió, [nodejs.org](https://nodejs.org)): ez futtatja a [[fejlesztői szervert|fejlesztői szerver]] a
  gépeden, egy kis programot, amely kiszolgálja az oldalad a böngészőnek, és minden mentés után frissíti.
- Egy **kódszerkesztő**: a leckék a [VS Code](https://code.visualstudio.com)-ot használják.
- **Git** ([git-scm.com](https://git-scm.com)): ez menti a munkád állapotait. Windowson külön kell telepíteni; Macen az
  első `git` parancs felajánlja a telepítést.

### Ellenőrizd, hogy működik

A parancsokat a [[terminál]]ban adod ki: ez egy ablak, ahol kattintás helyett szöveggel beszélsz a géppel. A
VS Code-ban: **Terminal** menü → **New Terminal**. Írd be ezeket, mindegyik után ++Enter++:

```shell
node --version
npm --version
git --version
```

:::check Ellenőrzés
Mindegyik parancs egy verziószámot ír ki (például `v22.11.0`). Az [[npm]] a Node.js-sel jön: letölti a projekt által
használt [[csomagokat|csomag]] (kész kódot, például a Reactot).
:::

:::mistake Gyakori hiba
Ha a terminál azt mondja, nem ismeri a `node`, `npm` vagy `git` parancsot, zárd be a VS Code-ot, és nyisd meg újra: a
terminál csak azokat a programokat találja meg, amelyeket az indulása előtt telepítettél. Ha még mindig nem megy,
indítsd újra a gépet.
:::

## Egy React-projekt felépítése {level=2}

### Üres mappa és csomagok

A leckékben kész kiinduló projektet kapsz. Most egyszer te rakod össze, hogy tudd, mi van benne. Csinálj a
tanuláshoz egy mappát (például `react-course` a Dokumentumok között), nyisd meg a VS Code-ban (**File** →
**Open Folder**), és egy terminálban futtasd:

```shell
mkdir react-alap
cd react-alap
npm init -y
npm install react react-dom
npm install -D vite @vitejs/plugin-react
```

Az `npm init -y` létrehozza a `package.json` fájlt, a projekt „személyi lapját”. A `react` és a `react-dom` az, amit az
oldalad futás közben használ. A `-D` kapcsolóval telepített [[Vite]] csak fejlesztés közben kell. A letöltött csomagok
a `node_modules` mappába kerülnek.

Nyisd meg ezt a mappát a VS Code-ban (**File** → **Open Folder** → `react-alap`). A `package.json`-ban a `type` és a
`scripts` sort írd át erre, a többit hagyd meg:

```text file=package.json
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
```

### A Vite beállítása és a HTML

Hozd létre a `vite.config.js` fájlt a projekt gyökerében:

```js file=vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
```

Ez megtanítja a Vite-nak a [[JSX]]-et: a HTML-re hasonlító jelölést, amelyet JavaScript-fájlba írsz.

Mellé az `index.html`:

```html file=index.html
<!doctype html>
<html lang="hu">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Az első React-oldalam</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

Az oldal szinte üres: egy `root` nevű doboz és egy szkript. A doboz tartalmát a React rajzolja meg.

### A React bekötése

Csinálj egy `src` mappát, benne a `main.jsx` fájlt:

```jsx file=src/main.jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

A `createRoot` megkeresi a `root` dobozt, a `render` pedig belerajzolja az `App` [[komponenst|komponens]]. A
`StrictMode` fejlesztés közben segít észrevenni a hibákat.

### Az első komponens

A komponens egy függvény, amely a képernyő egy darabját adja vissza. Hozd létre az `src/App.jsx` fájlt:

```jsx file=src/App.jsx
function App() {
  return (
    <main>
      <h1>Szia, React!</h1>
      <p>Ezt a vázat én építettem.</p>
    </main>
  )
}

export default App
```

Indítsd el a fejlesztői szervert:

```shell
npm run dev
```

:::check Ellenőrzés
A terminál kiír egy címet, általában `http://localhost:5173`. Nyisd meg: látod a „Szia, React!” címet. Írd át a
szöveget, és mentsd: a böngésző magától frissül. A szervert a ++Ctrl++ + ++C++ állítja le.
:::

:::mistake Gyakori hiba
Ha az `npm` azt írja, hogy nem találja a `package.json` fájlt, a terminál rossz mappában van. Nyisd meg a projekt
mappáját, és nyiss új terminált.
:::

## Git és GitHub {level=3}

### Mentés gittel

A [[git]] a munkád állapotait őrzi meg. Előbb, a gépeden egyszer, mondd meg neki a neved és az e-mail-címed (a példa
Pat Example adatait mutatja; a GitHubra feltöltött commitokban ez a cím nyilvános):

```shell
git config --global user.name "Pat Example"
git config --global user.email "pat@example.com"
```

A projekt gyökerében hozz létre egy `.gitignore` fájlt, hogy a letöltött csomagok ne kerüljenek a mentésbe:

```text file=.gitignore
node_modules
dist
```

Aztán:

```shell
git init -b main
git add .
git commit -m "React-váz"
```

A `git init` [[repository-t|repository]] csinál a mappából. A `git add .` kiválasztja a fájlokat, a `git commit`
pedig elmenti őket: ez egy [[commit]], az összes fájl pillanatképe egy rövid üzenettel.

:::check Ellenőrzés
A `git log` egy commitot mutat. Ha a lista nem fér ki, a ++Q++ visz vissza.
:::

### Feltöltés a GitHubra

A [[GitHub]] egy weboldal, ahol a projektedet tárolhatod és megmutathatod. Regisztrálj a
[github.com](https://github.com) oldalon, majd a jobb felső **+** → **New repository** menüben adj nevet
(`react-alap`), a többit hagyd üresen, és kattints a **Create repository** gombra. A megjelenő oldalon látod a címét.
A `FELHASZNALONEV` helyére a saját nevedet írd:

```shell
git remote add origin https://github.com/FELHASZNALONEV/react-alap.git
git push -u origin main
```

Az első `push` alkalmával megnyílik egy bejelentkező ablak. Később egy új mentés feltöltése: `git add .`,
`git commit -m "Mit csináltam"`, `git push`.

:::check Ellenőrzés
Frissítsd a GitHub-oldalt: ott vannak a fájljaid, a `node_modules` nélkül.
:::

### Így kezdj bele egy leckébe

Minden leckének két külön [[ága|ág]] van a kurzus repójában: a `…/start` az üres kiindulás, a `…/solution` a kész
megoldás. A leckéid mappájában (ne a `react-alap` belsejében) futtasd, az 1. lecke példájával:

```shell
git clone --single-branch -b 01-portfolio/start https://github.com/mazsola739/rika-mentoring.git me-myself-and-react
cd me-myself-and-react
git branch -m main
git remote remove origin
npm install
npm run dev
```

A `git clone` csak azt az egy ágat tölti le, a `git branch -m main` átnevezi `main`-re, a `git remote remove origin` pedig leválasztja a másolatot a kurzusról,
így a te saját projekted. A kiindulópont már el van mentve („Starting point”). A pontos parancsot minden lecke elején
megtalálod.

Ha a kész megoldást is szeretnéd a gépeden látni, töltsd le egy másik mappába:

```shell
git clone --single-branch -b 01-portfolio/solution https://github.com/mazsola739/rika-mentoring.git portfolio-solution
```

### Jó tudni

- **Automatikus mentés:** a VS Code-ban a **File** → **Auto Save** minden módosítást magától ment.
- **A böngésző fejlesztői eszközei:** ++F12++. A **Console** fül mutatja az oldalad hibáit.
- **Hibaüzenet olvasása:** az első sor általában megmondja, mi a baj, a fájlnév és a sorszám pedig azt, hol.
- **Elakadtál?** Állítsd le a szervert, futtasd újra az `npm install`, aztán az `npm run dev` parancsot.
