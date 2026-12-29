# What we build

A review app: a list of things (here, board games), where visitors give **star ratings** and write **reviews**, and the app shows the average, lets you sort and filter by it, and gives each
game its own page. Its lesson is **derived data**: nobody types "average 4.2", it is **calculated** from the reviews, every time. Along the way you make a truly reusable component (the stars, which both
show and take a rating), work with sorting and filtering, and see how a small rule ("one review per person") shapes the code.

The five games and a few starting reviews are in `src/items.js`, made up for this lesson. Everything is kept in the browser; the last section talks about what would change with a real back end.

:::levels
- Games with a star rating and a written review, and a list of reviews under each. | about 2 hours
- The average and the number of reviews, sorting and filtering by rating, and a page for each game with a distribution chart. | about 2.5 hours
- One review per person, "helpful" votes, and the reviews of a game sorted by them. | about 2 hours
:::

**Helpful to know beforehand** (recommended, not required): state and props, forms, rendering lists, `localStorage` and React Router.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 24-review-rating/start https://github.com/mazsola739/rika-mentoring.git review-rating
cd review-rating
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `review-rating` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Review & Rating App". `src/App.css` is ready (classes `reviews`, `reviews__card`, `reviews__stars`, …). `src/items.js` holds `ITEMS` (five games) and `SEED_REVIEWS`
(six starting reviews, each `{ id, itemId, author, stars, text, helpful }`). `src/useLocalStorage.js` is the storage hook.
:::

### A reusable star component

Stars are needed in three ways: to **pick** a rating (a form), to **show** one rating (a review), and to show an **average** (a list). One component can do all three, if it is made of two decisions: when it gets
`onChange`, the stars are buttons; when it does not, they only display `value`. The average is a fractional number (4.2), so the display rounds it for the colored stars. `src/components/Stars.jsx`:

```jsx file=src/components/Stars.jsx
// Five stars. With `onChange` they are buttons to click; without it they only show `value` (a number, may be fractional).
function Stars({ value, onChange }) {
  const shown = Math.round(value)

  if (!onChange) {
    return (
      <span className="reviews__stars" role="img" aria-label={`${value.toFixed(1)} / 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={n <= shown ? 'is-on' : ''}>★</span>
        ))}
      </span>
    )
  }
  return (
    <span className="reviews__stars" role="group" aria-label="Your rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={n <= value ? 'reviews__star is-on' : 'reviews__star'}
          aria-label={`${n} stars`}
          aria-pressed={n === value}
          onClick={() => onChange(n)}
        >
          ★
        </button>
      ))}
    </span>
  )
}

export default Stars
```

The read-only version is **one** element with `role="img"` and a text label ("4.2 / 5"): a screen reader says it once, instead of reading five stars one by one.

### Writing a review

A form with the stars and a text, `src/components/ReviewForm.jsx`. It does not know where reviews go: when sent, it calls `onSubmit` with what was entered. `onSubmit` is a **prop** (a value or function the parent passes in), and the fields are kept in **state** with `useState`, so every change redraws the form. A star rating is required (a review of 0 stars makes no sense),
so we show a problem when it is missing:

```jsx file=src/components/ReviewForm.jsx
import { useState } from 'react'
import Stars from './Stars.jsx'

function ReviewForm({ itemId, onSubmit }) {
  const [author, setAuthor] = useState('')
  const [stars, setStars] = useState(0)
  const [text, setText] = useState('')
  const [problem, setProblem] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (author.trim() === '') return setProblem('Enter your name.')
    if (stars === 0) return setProblem('Pick a star rating.')
    onSubmit({ itemId, author: author.trim(), stars, text: text.trim() })
    setProblem('')
    setStars(0)
    setText('')
  }

  return (
    <form className="reviews__form" onSubmit={submit}>
      <label className="reviews__field">
        Your name
        <input className="reviews__input" value={author} onChange={(event) => setAuthor(event.target.value)} />
      </label>
      <Stars value={stars} onChange={setStars} />
      <label className="reviews__field">
        Review (optional)
        <textarea className="reviews__input" rows={3} value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      {problem && <p className="reviews__error">{problem}</p>}
      <button type="submit" className="reviews__button">Send</button>
    </form>
  )
}

export default ReviewForm
```

`return setProblem(…)` leaves the function at once after setting the message (a short way to write "set it and stop").

### The games, with their reviews

`App` keeps the list of reviews (in `localStorage`, started from the sample reviews) and shows every game as a card: name, blurb, its reviews, and the form. A review is added at the **front**, so the newest is on top: `useLocalStorage` is a ready hook that works like `useState` but keeps the value in the browser; the `key` on each element of a list is a unique id that lets React tell them apart.

```jsx file=src/App.jsx mark=1-6,9-10,12,18-35
import './App.css'
import ReviewForm from './components/ReviewForm.jsx'
import Stars from './components/Stars.jsx'
import { ITEMS, SEED_REVIEWS } from './items.js'
import { useLocalStorage } from './useLocalStorage.js'

function App() {
  const [reviews, setReviews] = useLocalStorage('review-app-reviews', SEED_REVIEWS)

  const addReview = ({ itemId, author, stars, text }) =>
    setReviews([{ id: crypto.randomUUID(), itemId, author, stars, text, helpful: 0 }, ...reviews])

  return (
    <main className="reviews">
      <h1 className="reviews__title">Board Game Reviews</h1>
      <ul className="reviews__list">
        {ITEMS.map((item) => (
          <li key={item.id} className="reviews__card">
            <h2 className="reviews__name">{item.name}</h2>
            <p className="reviews__meta">{item.blurb}</p>
            {reviews
              .filter((review) => review.itemId === item.id)
              .map((review) => (
                <div key={review.id} className="reviews__review">
                  <Stars value={review.stars} />
                  <strong>{review.author}</strong>
                  {review.text && <p>{review.text}</p>}
                </div>
              ))}
            <ReviewForm itemId={item.id} onSubmit={addReview} />
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
```

:::check Check
Five cards with the sample reviews. Write a review without a rating: "Pick a star rating." With one: it appears at the top of that game's reviews, with its stars. Refresh: it stays. Commit the beginner level.
:::

## Intermediate level {level=2}

### Derived data: the average

How many reviews, and what is the average? These numbers are not stored anywhere: they come from the reviews, every time they are needed, which means they can **never be out of date**. Put the calculation in a plain function,
`src/stats.js`, and it will serve the list and the detail page (and the distribution chart):

```jsx file=src/stats.js mark=3-6
// What the reviews of one item add up to: how many, the average, and how many of each star (5 down to 1).
export function summarize(reviews) {
  const count = reviews.length
  const average = count === 0 ? 0 : reviews.reduce((sum, review) => sum + review.stars, 0) / count
  const distribution = [5, 4, 3, 2, 1].map((stars) => reviews.filter((review) => review.stars === stars).length)
  return { count, average, distribution }
}
```

`reduce` adds all the stars up (`sum` starts at 0), and dividing by the count gives the average; with no reviews it would be 0 divided by 0, so that case is handled first. The distribution is
five numbers: how many 5-star reviews, how many 4-star ones, and so on.

### A list page with sorting and filtering

The first screen becomes a list of games with their summary, and the reviews move to each game's own page. Now we need a **router** (`react-router-dom`, already installed): it shows a different page for each address. `HashRouter` wraps the app, each `Route` pairs an address with a component, `/` is the list, `/item/:id` a game. Make `src/pages/Home.jsx`, which turns
every game into a **row** of the game and its summary, filters the rows, then sorts them. `sort` changes the array it is called on, but `filter` and `map` made new arrays already, so it is safe here (on
`reviews` directly it would not be: copy first, `[...reviews].sort(…)`).

```jsx file=src/pages/Home.jsx mark=1-2,5-7
const [sort, setSort] = useState('top')
const [minStars, setMinStars] = useState(0)

// …in the component, after reading `reviews`:
const rows = ITEMS.map((item) => ({ item, ...summarize(reviews.filter((review) => review.itemId === item.id)) }))
  .filter((row) => row.average >= minStars)
  .sort((a, b) => {
    if (sort === 'name') return a.item.name.localeCompare(b.item.name)
    if (sort === 'most') return b.count - a.count
    return b.average - a.average
  })
```

A comparison function in `sort` returns a negative number if `a` goes first, positive if `b` does: `b.average - a.average` puts the **higher** average first; `localeCompare` compares texts properly, including accents. Above the cards,
two selects change `sort` and `minStars`, and each card shows its `<Stars value={average} />` with the number and the count:

```jsx file=src/pages/Home.jsx
<select className="reviews__input" value={sort} onChange={(event) => setSort(event.target.value)}>
  <option value="top">Top rated</option>
  <option value="most">Most reviews</option>
  <option value="name">By name</option>
</select>
<select className="reviews__input" value={minStars} onChange={(event) => setMinStars(Number(event.target.value))}>
  <option value={0}>Any rating</option>
  <option value={3}>3+ stars</option>
  <option value={4}>4+ stars</option>
</select>

// …per game:
<Link to={`/item/${item.id}`}><h2 className="reviews__name">{item.name}</h2></Link>
<Stars value={average} /> <span className="reviews__meta">{average.toFixed(1)} · {count} reviews</span>
```

(The page reads the reviews with `useLocalStorage('review-app-reviews', SEED_REVIEWS)`, as `App` did; the next level puts that in a hook.) `App` now only holds the router and the title.

The whole `Home.jsx` and `App.jsx` (`ItemPage.jsx` comes in the next step; until then the page shows an error):

```jsx file=src/pages/Home.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Stars from '../components/Stars.jsx'
import { ITEMS, SEED_REVIEWS } from '../items.js'
import { summarize } from '../stats.js'
import { useLocalStorage } from '../useLocalStorage.js'

function Home() {
  const [reviews] = useLocalStorage('review-app-reviews', SEED_REVIEWS)
  const [sort, setSort] = useState('top')
  const [minStars, setMinStars] = useState(0)

  const rows = ITEMS.map((item) => ({ item, ...summarize(reviews.filter((review) => review.itemId === item.id)) }))
    .filter((row) => row.average >= minStars)
    .sort((a, b) => {
      if (sort === 'name') return a.item.name.localeCompare(b.item.name)
      if (sort === 'most') return b.count - a.count
      return b.average - a.average
    })

  return (
    <>
      <div className="reviews__bar">
        <label className="reviews__field">
          Sort by
          <select className="reviews__input" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="top">Top rated</option>
            <option value="most">Most reviews</option>
            <option value="name">By name</option>
          </select>
        </label>
        <label className="reviews__field">
          Minimum rating
          <select className="reviews__input" value={minStars} onChange={(event) => setMinStars(Number(event.target.value))}>
            <option value={0}>Any rating</option>
            <option value={3}>3+ stars</option>
            <option value={4}>4+ stars</option>
          </select>
        </label>
      </div>
      <ul className="reviews__list">
        {rows.map(({ item, count, average }) => (
          <li key={item.id} className="reviews__card">
            <Link to={`/item/${item.id}`}><h2 className="reviews__name">{item.name}</h2></Link>
            <p className="reviews__meta">{item.blurb}</p>
            <div>
              <Stars value={average} /> <span className="reviews__meta">{average.toFixed(1)} · {count} reviews</span>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

export default Home
```

```jsx file=src/App.jsx
import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import './App.css'
import Home from './pages/Home.jsx'
import ItemPage from './pages/ItemPage.jsx'

function App() {
  return (
    <HashRouter>
      <main className="reviews">
        <h1 className="reviews__title">
          <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>Board Game Reviews</Link>
        </h1>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/item/:id" element={<ItemPage />} />
        </Routes>
      </main>
    </HashRouter>
  )
}

export default App
```

:::check Check
Tiles with the average and the number of reviews. "Most reviews" puts "Lantern Race" and "Tiny Tides" first (two each); "Top rated" puts "Lantern Race" and "Tiny Tides" (both 4.5) on top; "4+ stars" leaves only these two. The name sorts alphabetically.
:::

### A page for each game

`/item/:id` shows one game: the summary with a **distribution chart** (a bar for each number of stars, as wide as its share), the review form and the reviews. The same pieces as before, in a page; `useParams` gives the `:id` from the address. `src/pages/ItemPage.jsx`:

```jsx file=src/pages/ItemPage.jsx mark=1-3,5-6,13-14
const { id } = useParams()
const item = ITEMS.find((candidate) => candidate.id === id)
if (!item) return <p className="reviews__error">This game was not found.</p>

const mine = reviews.filter((review) => review.itemId === id)
const { count, average, distribution } = summarize(mine)

// …the chart:
<div className="reviews__bars">
  {distribution.map((n, i) => (
    <div key={i} className="reviews__row">
      <span>{5 - i}★</span>
      <div className="reviews__track">
        <div style={{ width: count ? `${(n / count) * 100}%` : 0 }} />
      </div>
      <span>{n}</span>
    </div>
  ))}
</div>
```

`distribution[0]` is the number of 5-star reviews, so the label is `5 - i`. The width of the colored bar is `n / count`, as a percentage (and `0` when there are no reviews, so we do not divide by zero). Below it come the `ReviewForm` and the list of the
reviews of this game (`mine`), the same markup as in the beginner version.

The whole `ItemPage.jsx`:

```jsx file=src/pages/ItemPage.jsx
import { Link, useParams } from 'react-router-dom'
import ReviewForm from '../components/ReviewForm.jsx'
import Stars from '../components/Stars.jsx'
import { ITEMS, SEED_REVIEWS } from '../items.js'
import { summarize } from '../stats.js'
import { useLocalStorage } from '../useLocalStorage.js'

function ItemPage() {
  const { id } = useParams()
  const [reviews, setReviews] = useLocalStorage('review-app-reviews', SEED_REVIEWS)
  const item = ITEMS.find((candidate) => candidate.id === id)
  if (!item) return <p className="reviews__error">This game was not found.</p>

  const addReview = ({ itemId, author, stars, text }) =>
    setReviews([{ id: crypto.randomUUID(), itemId, author, stars, text, helpful: 0 }, ...reviews])

  const mine = reviews.filter((review) => review.itemId === id)
  const { count, average, distribution } = summarize(mine)

  return (
    <>
      <Link to="/">← Back</Link>
      <section className="reviews__card">
        <h2 className="reviews__name">{item.name}</h2>
        <p className="reviews__meta">{item.blurb}</p>
        <div>
          <Stars value={average} /> <span className="reviews__meta">{average.toFixed(1)} · {count} reviews</span>
        </div>
        <div className="reviews__bars">
          {distribution.map((n, i) => (
            <div key={i} className="reviews__row">
              <span>{5 - i}★</span>
              <div className="reviews__track">
                <div style={{ width: count ? `${(n / count) * 100}%` : 0 }} />
              </div>
              <span>{n}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="reviews__card">
        <ReviewForm itemId={id} onSubmit={addReview} />
      </section>
      <ul className="reviews__list">
        {mine.map((review) => (
          <li key={review.id} className="reviews__review">
            <Stars value={review.stars} />
            <strong>{review.author}</strong>
            {review.text && <p>{review.text}</p>}
          </li>
        ))}
      </ul>
    </>
  )
}

export default ItemPage
```

:::check Check
Click a game: its page with the average, the five bars, the form and its reviews. Write a review: the average, the bars and the list update together, because all of them are calculated from the same list. Back goes to the list, where the numbers
changed too. Commit the intermediate level.
:::

## Advanced level {level=3}

### One review per person

Right now one person can write twenty reviews of the same game. A rule: **one review per person and game**; writing again replaces the earlier one. We identify people by the name they typed (a real app would use a login), and remember
the name so it need not be typed again. All the changes of the reviews are best kept in **one place**, a **custom hook** (your own function whose name starts with `use` and uses other hooks) with the logic and the saved state. `src/useReviews.js`:

```jsx file=src/useReviews.js mark=5-9
import { SEED_REVIEWS } from './items.js'
import { useLocalStorage } from './useLocalStorage.js'

// All the reviews, kept in the browser. One review per person and item: writing again replaces the old one.
export function useReviews() {
  const [reviews, setReviews] = useLocalStorage('review-app-reviews', SEED_REVIEWS)
  const [voted, setVoted] = useLocalStorage('review-app-voted', [])

  const addReview = ({ itemId, author, stars, text }) => {
    const existing = reviews.find((review) => review.itemId === itemId && review.author === author)
    if (existing) setReviews(reviews.map((review) => (review === existing ? { ...review, stars, text } : review)))
    else setReviews([{ id: crypto.randomUUID(), itemId, author, stars, text, helpful: 0 }, ...reviews])
  }

  // Everybody (in this browser) can mark a review as helpful once.
  const markHelpful = (id) => {
    if (voted.includes(id)) return
    setVoted([...voted, id])
    setReviews(reviews.map((review) => (review.id === id ? { ...review, helpful: review.helpful + 1 } : review)))
  }

  return { reviews, voted, addReview, markHelpful }
}
```

The pages now use `const { reviews, voted, addReview, markHelpful } = useReviews()` instead of their own `useLocalStorage` and `addReview`. In `ReviewForm`, the name is saved with `useLocalStorage('review-author', '')` instead of plain `useState`, and
the form tells the user when it will **replace** their review: `const mine = reviews.some((review) => review.itemId === itemId && review.author === author.trim())`, shown as a note and as the button text ("Update my review" instead of
"Send"). It receives `reviews` as a prop for that.

The whole `ReviewForm.jsx` and `ItemPage.jsx`. In `Home.jsx` it is enough to replace the `useLocalStorage` line with `const { reviews } = useReviews()`, delete the imports of `useLocalStorage` and `SEED_REVIEWS`, and import `useReviews` from `../useReviews.js`.

```jsx file=src/components/ReviewForm.jsx mark=2,5-6,10,33,35
import { useState } from 'react'
import { useLocalStorage } from '../useLocalStorage.js'
import Stars from './Stars.jsx'

function ReviewForm({ itemId, reviews, onSubmit }) {
  const [author, setAuthor] = useLocalStorage('review-author', '')
  const [stars, setStars] = useState(0)
  const [text, setText] = useState('')
  const [problem, setProblem] = useState('')
  const mine = reviews.some((review) => review.itemId === itemId && review.author === author.trim())

  const submit = (event) => {
    event.preventDefault()
    if (author.trim() === '') return setProblem('Enter your name.')
    if (stars === 0) return setProblem('Pick a star rating.')
    onSubmit({ itemId, author: author.trim(), stars, text: text.trim() })
    setProblem('')
    setStars(0)
    setText('')
  }

  return (
    <form className="reviews__form" onSubmit={submit}>
      <label className="reviews__field">
        Your name
        <input className="reviews__input" value={author} onChange={(event) => setAuthor(event.target.value)} />
      </label>
      <Stars value={stars} onChange={setStars} />
      <label className="reviews__field">
        Review (optional)
        <textarea className="reviews__input" rows={3} value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      {mine && <p className="reviews__meta">You already reviewed this game: the new review replaces the old one.</p>}
      {problem && <p className="reviews__error">{problem}</p>}
      <button type="submit" className="reviews__button">{mine ? 'Update my review' : 'Send'}</button>
    </form>
  )
}

export default ReviewForm
```

```jsx file=src/pages/ItemPage.jsx mark=4,6,10,39
import { Link, useParams } from 'react-router-dom'
import ReviewForm from '../components/ReviewForm.jsx'
import Stars from '../components/Stars.jsx'
import { ITEMS } from '../items.js'
import { summarize } from '../stats.js'
import { useReviews } from '../useReviews.js'

function ItemPage() {
  const { id } = useParams()
  const { reviews, addReview } = useReviews()
  const item = ITEMS.find((candidate) => candidate.id === id)
  if (!item) return <p className="reviews__error">This game was not found.</p>

  const mine = reviews.filter((review) => review.itemId === id)
  const { count, average, distribution } = summarize(mine)

  return (
    <>
      <Link to="/">← Back</Link>
      <section className="reviews__card">
        <h2 className="reviews__name">{item.name}</h2>
        <p className="reviews__meta">{item.blurb}</p>
        <div>
          <Stars value={average} /> <span className="reviews__meta">{average.toFixed(1)} · {count} reviews</span>
        </div>
        <div className="reviews__bars">
          {distribution.map((n, i) => (
            <div key={i} className="reviews__row">
              <span>{5 - i}★</span>
              <div className="reviews__track">
                <div style={{ width: count ? `${(n / count) * 100}%` : 0 }} />
              </div>
              <span>{n}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="reviews__card">
        <ReviewForm itemId={id} reviews={reviews} onSubmit={addReview} />
      </section>
      <ul className="reviews__list">
        {mine.map((review) => (
          <li key={review.id} className="reviews__review">
            <Stars value={review.stars} />
            <strong>{review.author}</strong>
            {review.text && <p>{review.text}</p>}
          </li>
        ))}
      </ul>
    </>
  )
}

export default ItemPage
```

:::check Check
Write a review as "Ana" for a game: it appears. Write again as "Ana" with other stars: it **replaces** the first one, the average changes, and the button said "Update my review". As "Ben" you add your own. Refresh: the name is already in the field.
:::

### Helpful votes

Reviews are most useful when the best come first. A "Helpful" button lets readers vote (once per review, which `voted` remembers, here in this browser only), and the list is sorted by the votes. The list is its own component,
`src/components/ReviewList.jsx`:

```jsx file=src/components/ReviewList.jsx
import Stars from './Stars.jsx'

function ReviewList({ reviews, voted, onHelpful }) {
  if (reviews.length === 0) return <p className="reviews__status">No reviews yet.</p>

  // The most helpful first. (Copy before sorting: sort changes the array it is called on.)
  const sorted = [...reviews].sort((a, b) => b.helpful - a.helpful)
  return (
    <ul className="reviews__list">
      {sorted.map((review) => (
        <li key={review.id} className="reviews__review">
          <Stars value={review.stars} />
          <strong>{review.author}</strong>
          {review.text && <p>{review.text}</p>}
          <button type="button" className="reviews__button reviews__button--ghost" disabled={voted.includes(review.id)} onClick={() => onHelpful(review.id)}>
            {voted.includes(review.id) ? `Helpful ✓ (${review.helpful})` : `Helpful (${review.helpful})`}
          </button>
        </li>
      ))}
    </ul>
  )
}

export default ReviewList
```

On the game page: `<ReviewList reviews={mine} voted={voted} onHelpful={markHelpful} />`. The sort copies the array first, because `sort` changes the array it is called on, and a state array must never be changed in place.

The whole `ItemPage.jsx`:

```jsx file=src/pages/ItemPage.jsx mark=3,11,42
import { Link, useParams } from 'react-router-dom'
import ReviewForm from '../components/ReviewForm.jsx'
import ReviewList from '../components/ReviewList.jsx'
import Stars from '../components/Stars.jsx'
import { ITEMS } from '../items.js'
import { summarize } from '../stats.js'
import { useReviews } from '../useReviews.js'

function ItemPage() {
  const { id } = useParams()
  const { reviews, voted, addReview, markHelpful } = useReviews()
  const item = ITEMS.find((candidate) => candidate.id === id)
  if (!item) return <p className="reviews__error">This game was not found.</p>

  const mine = reviews.filter((review) => review.itemId === id)
  const { count, average, distribution } = summarize(mine)

  return (
    <>
      <Link to="/">← Back</Link>
      <section className="reviews__card">
        <h2 className="reviews__name">{item.name}</h2>
        <p className="reviews__meta">{item.blurb}</p>
        <div>
          <Stars value={average} /> <span className="reviews__meta">{average.toFixed(1)} · {count} reviews</span>
        </div>
        <div className="reviews__bars">
          {distribution.map((n, i) => (
            <div key={i} className="reviews__row">
              <span>{5 - i}★</span>
              <div className="reviews__track">
                <div style={{ width: count ? `${(n / count) * 100}%` : 0 }} />
              </div>
              <span>{n}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="reviews__card">
        <ReviewForm itemId={id} reviews={reviews} onSubmit={addReview} />
      </section>
      <ReviewList reviews={mine} voted={voted} onHelpful={markHelpful} />
    </>
  )
}

export default ItemPage
```

:::check Check
On "Lantern Race", Mira's review (4 helpful) is above Ben's (1). Click "Helpful" on Ben's five times: it counts once, and the button is disabled with a tick. Refresh: votes are kept.
:::

:::try Try it
**Moderation and a back end.** What changes when the reviews live on a server? `useReviews` is the only place that knows where reviews are kept: its three functions would become `fetch` calls (`GET`, `POST`, `PATCH` on `/api/reviews`; the pretend
server already offers this kind of collection), a login would give the real author instead of a typed name, and "hide this review" would be a `PATCH` by a moderator. The pages would not change at all.
:::
