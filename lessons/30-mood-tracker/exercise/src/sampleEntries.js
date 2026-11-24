// A sample month, so the calendar, the chart and the summaries have something to show right away.
// One line per day: [days ago, mood 1–5, hours of sleep, exercised, note].
// Today is left out on purpose: that day is yours to log.
const SAMPLE = [
  [1, 4, 7.5, true, 'Finished the calendar grid. Small win!'],
  [2, 5, 8, true, 'Long walk by the river, sunny and calm.'],
  [3, 4, 7, false, ''],
  [4, 3, 6, false, 'Busy day, too many meetings.'],
  [5, 3, 6.5, true, ''],
  [6, 2, 5, false, 'Slept badly.'],
  [7, 3, 7, false, ''],
  [8, 4, 7.5, true, 'Coffee with an old friend.'],
  [10, 5, 8.5, true, 'Weekend trip to the lake!'],
  [11, 4, 8, false, ''],
  [12, 3, 6.5, false, ''],
  [13, 1, 9, false, 'Caught a cold, stayed in bed.'],
  [14, 2, 6, false, ''],
  [15, 3, 7, false, 'Feeling a bit better.'],
  [16, 4, 7.5, true, ''],
  [18, 4, 7, true, 'Tried a new recipe, it worked.'],
  [19, 5, 8, true, ''],
  [20, 3, 6, true, ''],
  [21, 4, 7.5, false, ''],
  [22, 2, 5.5, false, 'Rainy and grey all day.'],
  [23, 3, 6.5, false, ''],
  [24, 4, 7, true, ''],
  [25, 5, 8, true, 'Concert in the evening.'],
  [27, 3, 6, false, ''],
  [28, 4, 7.5, true, ''],
  [29, 2, 5.5, false, 'Deadline stress.'],
  [30, 3, 7, false, ''],
]

// The date `daysAgo` days before today as "YYYY-MM-DD" text, in local time.
const isoDaysAgo = (daysAgo) => {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo) // setDate steps back over month ends by itself
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// The sample days as one object, keyed by date, in the shape the app saves an entry:
// { '2026-11-23': { mood: 4, note: 'Finished…', sleep: 7.5, exercise: true, updatedAt: null }, … }
// updatedAt is null: these days were never saved with the form.
export const createSampleEntries = () =>
  Object.fromEntries(
    SAMPLE.map(([daysAgo, mood, sleep, exercise, note]) => [
      isoDaysAgo(daysAgo),
      { mood, note, sleep, exercise, updatedAt: null },
    ]),
  )
