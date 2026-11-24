import { addDays, todayISO } from './dates.js'

// [days ago, mood, hours of sleep, exercised, note]. Today is left empty so you can log it yourself.
const SAMPLE = [
  [1, 4, 7.5, true, { en: 'Finished the calendar grid. Small win!', hu: 'Kész a naptárrács. Kis győzelem!' }],
  [2, 5, 8, true, { en: 'Long walk by the river, sunny and calm.', hu: 'Hosszú séta a folyóparton, napos és nyugodt.' }],
  [3, 4, 7, false, null],
  [4, 3, 6, false, { en: 'Busy day, too many meetings.', hu: 'Sűrű nap, túl sok megbeszélés.' }],
  [5, 3, 6.5, true, null],
  [6, 2, 5, false, { en: 'Slept badly.', hu: 'Rosszul aludtam.' }],
  [7, 3, 7, false, null],
  [8, 4, 7.5, true, { en: 'Coffee with an old friend.', hu: 'Kávé egy régi baráttal.' }],
  [10, 5, 8.5, true, { en: 'Weekend trip to the lake!', hu: 'Hétvégi kirándulás a tóhoz!' }],
  [11, 4, 8, false, null],
  [12, 3, 6.5, false, null],
  [13, 1, 9, false, { en: 'Caught a cold, stayed in bed.', hu: 'Megfáztam, ágyban maradtam.' }],
  [14, 2, 6, false, null],
  [15, 3, 7, false, { en: 'Feeling a bit better.', hu: 'Kicsit jobban vagyok.' }],
  [16, 4, 7.5, true, null],
  [18, 4, 7, true, { en: 'Tried a new recipe, it worked.', hu: 'Kipróbáltam egy új receptet, sikerült.' }],
  [19, 5, 8, true, null],
  [20, 3, 6, true, null],
  [21, 4, 7.5, false, null],
  [22, 2, 5.5, false, { en: 'Rainy and grey all day.', hu: 'Egész nap esős és szürke.' }],
  [23, 3, 6.5, false, null],
  [24, 4, 7, true, null],
  [25, 5, 8, true, { en: 'Concert in the evening.', hu: 'Este koncert.' }],
  [27, 3, 6, false, null],
  [28, 4, 7.5, true, null],
  [29, 2, 5.5, false, { en: 'Deadline stress.', hu: 'Határidős stressz.' }],
  [30, 3, 7, false, null],
]

// The sample notes are { en, hu } so they follow the language switch; notes you write are plain text.
export const createSampleEntries = (today = todayISO()) =>
  Object.fromEntries(
    SAMPLE.map(([daysAgo, mood, sleep, exercise, note]) => [
      addDays(today, -daysAgo),
      { mood, note: note ?? '', sleep, exercise, updatedAt: null },
    ]),
  )
