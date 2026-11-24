import { addDays, todayIso } from './dates.js'

// The two sample boards the server starts with. Texts are bilingual until they are edited.
// The ids are fixed, so every tab means the same card by the same id.
// Due dates are counted from today, so there is always something overdue, due today and coming up.
export const sampleBoards = () => {
  const today = todayIso()
  const due = (days) => addDays(today, days)
  const card = (id, title, priority, extra = {}) => ({
    id,
    title,
    description: '',
    priority,
    due: '',
    assignee: '',
    ...extra,
  })

  return [
    {
      id: 'board-website',
      name: { en: 'Website relaunch', hu: 'Új weboldal' },
      members: [
        { id: 'member-anna', name: 'Anna', color: 'violet' },
        { id: 'member-bence', name: 'Bence', color: 'green' },
        { id: 'member-csilla', name: 'Csilla', color: 'orange' },
      ],
      columns: {
        todo: [
          card('card-redirect', { en: 'Fix the sign-in redirect', hu: 'A bejelentkezés utáni átirányítás javítása' }, 'high', {
            description: {
              en: 'Users land on a blank page after signing in.',
              hu: 'Bejelentkezés után üres oldalra kerülnek a felhasználók.',
            },
            due: due(-1),
            assignee: 'member-bence',
          }),
          card('card-readme', { en: 'Write the project README', hu: 'A projekt README-jének megírása' }, 'medium', {
            description: { en: 'Setup steps, scripts and a screenshot.', hu: 'Telepítési lépések, scriptek és egy képernyőkép.' },
            due: due(6),
            assignee: 'member-anna',
          }),
          card('card-empty', { en: 'Design the empty states', hu: 'Az üres állapotok megtervezése' }, 'low', {
            description: { en: 'What does a column look like without cards?', hu: 'Hogyan néz ki egy oszlop kártyák nélkül?' },
            assignee: 'member-csilla',
          }),
        ],
        doing: [
          card('card-keyboard', { en: 'Keyboard support for drag & drop', hu: 'Billentyűzetes mozgatás a táblán' }, 'high', {
            description: {
              en: 'Space picks a card up, the arrow keys move it.',
              hu: 'Szóközzel felveszed a kártyát, a nyilakkal mozgatod.',
            },
            due: due(0),
            assignee: 'member-anna',
          }),
          card('card-server', { en: 'Save the boards on the server', hu: 'A táblák mentése a szerverre' }, 'medium', {
            due: due(2),
            assignee: 'member-bence',
          }),
        ],
        done: [
          card('card-vite', { en: 'Set up Vite and React', hu: 'A Vite és a React beállítása' }, 'low', { assignee: 'member-bence' }),
          card('card-sketch', { en: 'Sketch the three columns', hu: 'A három oszlop felvázolása' }, 'medium', {
            due: due(-4),
            assignee: 'member-csilla',
          }),
        ],
      },
    },
    {
      id: 'board-festival',
      name: { en: 'Summer festival', hu: 'Nyári fesztivál' },
      members: [
        { id: 'member-dora', name: 'Dóra', color: 'blue' },
        { id: 'member-erik', name: 'Erik', color: 'magenta' },
        { id: 'member-flora', name: 'Flóra', color: 'turquoise' },
      ],
      columns: {
        todo: [
          card('card-stage', { en: 'Book the main stage', hu: 'A nagyszínpad lefoglalása' }, 'high', {
            due: due(3),
            assignee: 'member-dora',
          }),
          card('card-posters', { en: 'Print the posters', hu: 'A plakátok kinyomtatása' }, 'medium', {
            description: { en: 'A3, two hundred copies.', hu: 'A3-as méretben, kétszáz darab.' },
            due: due(12),
            assignee: 'member-erik',
          }),
          card('card-food', { en: 'Ask the food trucks for offers', hu: 'Ajánlatkérés a büfékocsiktól' }, 'low'),
        ],
        doing: [
          card('card-volunteers', { en: 'Plan the volunteer shifts', hu: 'Az önkéntesek beosztása' }, 'medium', {
            due: due(-2),
            assignee: 'member-flora',
          }),
        ],
        done: [
          card('card-date', { en: 'Choose the date', hu: 'A dátum kiválasztása' }, 'high', { assignee: 'member-dora' }),
        ],
      },
    },
  ]
}
