# Mielőtt elkezded

A kurzus minden leckéje ugyanígy indul: van néhány ingyenes program a gépeden, megkapod a lecke gyakorlóterét, és
elindítod. Ez az oldal ezt egyszer leírja, hogy a leckéknek ne kelljen megismételniük. Nem kell előre tudnod semmit; ha
egy szó új, itt elmagyarázzuk.

Ez az oldal a kurzussal együtt bővül: ha egy leckéhez extra kell (egy szerkesztőbeállítás, egy eszköz), ide is beírjuk.

**Mielőtt elkezded, kell:** egy számítógép (Windows, Mac vagy Linux), internetkapcsolat és körülbelül egy óra.

## Beállítás {level=1}

### Mit telepítesz

Három program, mind ingyenes:

- **Node.js** (az LTS-verzió, [nodejs.org](https://nodejs.org)): ez futtatja a [[fejlesztői szervert|fejlesztői szerver]] a
  gépeden, egy kis programot, amely kiszolgálja az oldalad a böngészőnek, és minden mentés után frissíti.
- Egy **kódszerkesztő**: a leckék a [VS Code](https://code.visualstudio.com)-ot használják.
- **Git** ([git-scm.com](https://git-scm.com)): ez menti a munkád állapotait. Windowson külön kell telepíteni; Macen az
  első `git` parancs felajánlja a telepítést.

[[GitHub]]-fiók csak akkor kell, ha a saját munkádat fel akarod tenni az internetre; a leckék követéséhez nem.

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

### Szerezd meg a kurzust

A teljes kurzus egyetlen [[repository]] a GitHubon, `rika-mentoring`: egy mappa, amelynek előzményeit a [[git]]
tartja nyilván. Minden lecke egy mappa benne, `lessons/<szám>-<név>`, két projekttel: az `exercise` a kiinduló projekt,
amelyre építesz, a `solution` pedig a kész app, amellyel összehasonlíthatod a sajátod.

Csinálj a kurzusnak egy saját mappát, például `react-course` néven a Dokumentumok mappádban. Nyisd meg a VS Code-ban
(**File** → **Open Folder**), nyiss egy terminált, és másold le a kurzust:

```shell
git clone https://github.com/mazsola739/rika-mentoring.git
```

Egy repository [[klónozása|klónozás]] azt jelenti, hogy az egészet az előzményeivel együtt lemásolod a gépedre. Később a
`rika-mentoring` mappában kiadott `git pull` hozza az új leckéket.

Ha inkább kattintanál: a [repository oldalán](https://github.com/mazsola739/rika-mentoring) válaszd a **Code** →
**Download ZIP** lehetőséget. A ZIP nem frissül, ezért az új leckékhez újra le kell tölteni.

### Másold ki egy lecke gyakorlóterét

Magában a repositoryban sosem dolgozol. Annak a leckének a gyakorlóterét, amelyet csinálsz, másold ki egy saját mappába.
A példa az 1. lecke; másik leckénél cseréld a mappaneveket:

```shell
cp -r rika-mentoring/lessons/01-portfolio/exercise me-myself-and-react
```

A `cp -r` egy mappát másol át mindennel együtt. A munkamappádban most két mappa van: a `rika-mentoring` (hagyd békén) és
a `me-myself-and-react` (a te másolatod, itt dolgozol).

```text
react-course/
  rika-mentoring/
  me-myself-and-react/
```

Egy rövidebb út, amely kihagyja a klónozást, és csak azt az egy gyakorlóteret tölti le:

```shell
npx degit mazsola739/rika-mentoring/lessons/01-portfolio/exercise me-myself-and-react
```

### Indítsd el

Nyisd meg a másolatod a VS Code-ban (**File** → **Open Folder** → `me-myself-and-react`), nyiss benne egy új terminált,
és futtasd:

```shell
npm install
npm run dev
```

Az `npm install` letölti a projekt csomagjait; projektenként csak egyszer kell. Az `npm run dev` elindítja a
fejlesztői szervert, amelyet a [[Vite]] futtat.

:::check Ellenőrzés
A terminál kiír egy címet, általában `http://localhost:5173`. Nyisd meg a böngészőben, és látod a projektet. Hagyd
futni a szervert, amíg dolgozol. A ++Ctrl++ + ++C++ leállítja.
:::

:::mistake Gyakori hiba
Ha az `npm install` azt írja, hogy nem találja a `package.json` fájlt, a terminál rossz mappában van. Nyisd meg azt a
mappát, amelyben a `package.json` van (a gyakorlótér másolata), és nyiss új terminált.
:::

### Mentsd a munkád gittel

A másolatod egyelőre egy sima mappa. Csinálj belőle saját repositoryt, hogy a git menteni tudja a haladásod. Hagyd
futni a szervert, és nyiss egy második terminált (a terminálpanel **+** gombja). Előbb, a gépeden egyszer, mondd meg a
gitnek a neved és az e-mail-címed (a példa Pat Example adatait mutatja; ha később GitHubra teszed a projektet, ez a cím
nyilvános):

```shell
git config --global user.name "Pat Example"
git config --global user.email "pat@example.com"
```

Aztán a másolatodban:

```shell
git init -b main
git add .
git commit -m "Starting point"
```

A `git init` repositoryt csinál a mappából. A `git add .` kiválasztja mentésre az összes fájlt, a `git commit` pedig
[[commitként|commit]] menti őket: az összes fájl pillanatképe egy rövid üzenettel. A git kihagyja a `node_modules`
mappát (a letöltött csomagokat): az `npm install` bármikor visszahozza.

:::check Ellenőrzés
A `git log` kilistázza a commitokat: most egy van, a „Starting point". Windowson a „LF will be replaced by CRLF"
figyelmeztetés ártalmatlan. Ha a lista nem fér ki, a git oldalanként mutatja, és a ++Q++ visszavisz.
:::

### Jó tudni

- **Automatikus mentés:** a VS Code-ban a **File** → **Auto Save** minden módosítást magától ment, így a böngésző is
  magától frissül.
- **A böngésző fejlesztői eszközei:** nyomd meg az ++F12++-t. A **Console** fül mutatja az oldalad hibáit, és ez az
  első hely, ahol keresni kell, ha valami nem működik.
- **Hibaüzenet olvasása:** az első sor általában azt mondja meg, mi a baj, a fájlnév és a sorszám pedig azt, hol.
- **Elakadtál?** Állítsd le a szervert (++Ctrl++ + ++C++), futtasd újra az `npm install` parancsot, aztán az
  `npm run dev`-et.
