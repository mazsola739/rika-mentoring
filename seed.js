// Starting data for the pretend server: four posts and two comments, written in Markdown.
// Import this file once (in App.jsx) and the server knows them. Posts you add later are saved in the browser.
import { fakeApi } from '@shared/fake-server/fakeApi.js'

fakeApi.seed('posts', [
  {
    id: '1',
    title: 'Hello from the workshop',
    tags: ['news', 'notes'],
    createdAt: '2026-01-12T09:00:00.000Z',
    body: `Welcome to **Workshop Notes**, a small blog about making things with code.

I will write about what I build, what breaks, and what I learn. Expect:

- short notes, written the same day
- *a few* longer write-ups
- code you can copy

Say hello in the comments!`,
  },
  {
    id: '2',
    title: 'Why I keep state small',
    tags: ['react', 'notes'],
    createdAt: '2026-02-03T18:30:00.000Z',
    body: `## The rule

Keep in state only what you cannot work out from something else.

If you have a list and a filter, do not store the filtered list. Store the list and the filter, and work out the rest while rendering:

\`\`\`js
const visible = posts.filter((post) => post.tags.includes(tag))
\`\`\`

## Why it helps

1. There is one source of truth.
2. Nothing can get out of sync.
3. Less code to write.

Read more in the [React docs](https://react.dev).`,
  },
  {
    id: '3',
    title: 'A walk through the markets',
    tags: ['life'],
    createdAt: '2026-02-20T11:15:00.000Z',
    body: `Saturday morning, the old hall, the smell of fresh bread.

I came home with apples, a jar of honey and an idea for a small app: *a shopping list that remembers what you always forget.*`,
  },
  {
    id: '4',
    title: 'Notes on a first deployment',
    tags: ['news', 'react'],
    createdAt: '2026-03-08T14:00:00.000Z',
    body: `# Shipping day

Today the site went live. Three things I would tell my past self:

- build it locally first, with \`npm run build\`
- check the address of every link
- do not wait until it is perfect`,
  },
])

fakeApi.seed('comments', [
  { id: 'c1', postId: '1', author: 'Mira', text: 'Looking forward to it!', createdAt: '2026-01-12T12:00:00.000Z' },
  { id: 'c2', postId: '2', author: 'Ben', text: 'The filtered-list example finally made it click for me.', createdAt: '2026-02-04T08:20:00.000Z' },
])
