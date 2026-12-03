# Külső szolgáltatások a leckékhez

Összegyűjtve a `shared/lessons.json` leírásai alapján. A leckék többsége (1–13., 16–19., 22., 27–33., 35., 38–39., 43.) külső szolgáltatás nélkül, csak a böngészőben fut.

Az ingyenes lehetőségek és a határaik változhatnak, ezért a lecke megírásakor mindig nézd meg újra az adott szolgáltató oldalát.

**Fontos:** a böngészőben futó (GitHub Pagesen kiszolgált) oldalban az API-kulcs bárkinek látszik. Ezért a kulcsos szolgáltatásokat a tanuló a saját gépén, `.env` fájlból használja, és ide kulcsot soha nem teszünk.

## Javaslat: kamu szerver alapból, igazi API választhatóan

A kamu szerver kész: `shared/fake-server/fakeApi.js`, egyetlen fájl az egész kurzushoz. Árfolyam, NASA-kép, film, könyv, karakter, mém, időjárás és étel adatot ad, a saját adatokhoz pedig tetszőleges gyűjteményt (`/api/posts`, …) a böngészőben tárol. A tanuló `fakeFetch`-et használ ugyanúgy, mint a `fetch`-et.

| Eset | Mit használunk |
|---|---|
| Kulcs és regisztráció nélküli, igazi API | Mehet igazi: nincs mit elrontani, és a tanuló látja, milyen egy valódi API |
| Kulcsot vagy fiókot kérő szolgáltatás | Alapból kamu szerver (`fakeApi.js`), az igazi csak opcionális, a haladó résznél |
| Saját backendet kívánó lecke | Kamu szerver, a valódi backend a haladó rész |

A kamu szerver előnye: nem kell internet, kulcs vagy regisztráció, nem változik meg, és mindig ugyanazt adja. A hátránya, hogy nem a valódi dolgot tanítja, ezért az opcionális igazi lépés megmarad.

## Adatot adó API-k

| Lecke | Mire kell | Ingyenes lehetőség | Kulcs? |
|---|---|---|---|
| 14. Pénzváltó | Árfolyamok | Frankfurter (frankfurter.dev, EKB-árfolyamok) | nem |
| 15. Space Explorer | A nap csillagászati képe | NASA APOD (api.nasa.gov) | igen, ingyenes (a `DEMO_KEY` szigorúan korlátozott) |
| 20. Filmkereső | Filmek, plakátok | TMDB, OMDb | igen, ingyenes |
| 21. Könyvtár | Könyvkeresés | Open Library API; Google Books | nem / nem kötelező |
| 23. Fan wiki | Karakterek, részek | Rick and Morty API, PokéAPI, SWAPI | nem |
| 25. Mémgenerátor | Mémsablonok | Imgflip (a sablonlista kulcs nélkül elérhető) | nem |
| 41. Swipe | Filmek vagy ételek | TheMealDB (teszt kulccsal), TMDB | részben |
| 34. Ruhatár (haladó) | Időjárás | Open-Meteo | nem |
| 40. Moodboard (haladó) | Képkeresés | Unsplash (ingyenes fejlesztői fiók, órai korláttal), Pexels, Pixabay | igen, ingyenes |
| 13. Memóriajáték (haladó) | Képek | Picsum Photos; Dog CEO / The Cat API | nem / igen |

## Bejelentkezés és fizetés (fiók kell)

| Lecke | Mire kell | Ingyenes lehetőség | Megjegyzés |
|---|---|---|---|
| 36. Winamp (haladó) | Spotify-belépés | Spotify Web API fejlesztői fiók | OAuth; a lejátszáshoz Premium kell |
| 44. Webshop | Teszt fizetés | Stripe teszt mód | ingyenes, igazi pénz nélkül |
| 45. Belépés | Felhasználókezelés | Firebase Auth, Supabase Auth | ingyenes csomag; a Supabase tétlen projektet szüneteltet |

## Valós idő és saját backend

| Lecke | Mire kell | Ingyenes lehetőség |
|---|---|---|
| 50. Chat, 10., 41. (haladó) | Valós idejű üzenetek | Supabase Realtime, Ably / Pusher ingyenes csomag, saját Socket.io szerver (fut kell hozzá egy Node-folyamat) |
| Blog, 11., 24., 37., 43., 46., 47. (haladó) | Adatbázis, szerver | Supabase, Firebase Firestore, PocketBase (egy fájl, helyben fut), json-server (helyi kamu REST) |
| 48. AI chat | Nyelvi modell + szerver a kulcs elrejtéséhez | Google Gemini API, Groq, OpenRouter ingyenes modellek (mind korlátozott); helyben Ollama |

Az AI-szolgáltatások ingyenes csomagjai gyakran változnak, és nincs köztük igazán stabil. Ennél a leckénél a kamu (előre megírt, szavanként érkező) válasz a biztos alap.

## Saját médiafájlok

| Lecke | Mi kell | Honnan szerezhető |
|---|---|---|
| 12. Galéria, 13., 29. | Képek | Saját fotók, Unsplash, Pexels, Pixabay |
| 18. Videólejátszó | Videó | Saját videó, Pexels Videos, Pixabay |
| 17. Zongora, 33. Lofi, 36. Winamp | Hang, zene | Saját felvétel; Freesound, Free Music Archive, Pixabay Music (nézd meg a licencet) |
| 42. Utazási térkép | Saját térképkép | Saját rajz |

## npm csomagok (nem külső szolgáltatás)

5. QR kód, 22. React Hook Form + Zod, 27–30. Recharts, 37–38. dnd-kit, 41. Framer Motion, 42. React Leaflet.

## Tipp

A kulcsmentes valódi API-k (Frankfurter, Open-Meteo, Open Library, Rick and Morty, PokéAPI) azért jók a tanulónak, mert nincs mit regisztrálnia. Ezeknél használható az igazi.
