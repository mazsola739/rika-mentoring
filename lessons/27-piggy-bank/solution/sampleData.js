import { addMonths, dateInMonth, monthKeyOf } from './dates.js'

// Sample texts are { en, hu }; text typed in the app is a plain string (see tx() in text.js).
const WALLETS = [
  {
    id: 'piggy',
    name: { en: 'Piggy bank', hu: 'Malacpersely' },
    currency: 'EUR',
    goal: { name: { en: 'New bike', hu: 'Új bicikli' }, target: 30000 },
  },
  { id: 'cash', name: { en: 'Cash', hu: 'Készpénz' }, currency: 'HUF', goal: null },
  {
    id: 'trip',
    name: { en: 'London trip', hu: 'Londoni út' },
    currency: 'GBP',
    goal: { name: { en: 'Theatre tickets', hu: 'Színházjegyek' }, target: 15000 },
  },
]

// [wallet, months ago, day, type, amount × 100, category, note]
const TRANSACTIONS = [
  ['piggy', 5, 9, 'withdrawal', 650, 'food', { en: 'Ice cream with friends', hu: 'Fagyi a barátokkal' }],
  ['piggy', 5, 20, 'withdrawal', 1200, 'fun', { en: 'Cinema', hu: 'Mozi' }],
  ['piggy', 4, 12, 'deposit', 2500, 'gift', { en: 'Birthday money from Grandma', hu: 'Szülinapi pénz a nagyitól' }],
  ['piggy', 4, 23, 'withdrawal', 1890, 'shopping', { en: 'Sketchbook and pens', hu: 'Vázlatfüzet és tollak' }],
  ['piggy', 3, 6, 'deposit', 1500, 'sale', { en: 'Sold my old comics', hu: 'Eladtam a régi képregényeimet' }],
  ['piggy', 3, 14, 'withdrawal', 920, 'food', { en: 'Pizza night', hu: 'Pizzaest' }],
  ['piggy', 3, 27, 'withdrawal', 2200, 'fun', { en: 'Concert ticket', hu: 'Koncertjegy' }],
  ['piggy', 2, 10, 'deposit', 6000, 'salary', { en: 'Babysitting', hu: 'Bébiszitterkedés' }],
  ['piggy', 2, 18, 'withdrawal', 3450, 'shopping', { en: 'Trainers on sale', hu: 'Leárazott sportcipő' }],
  ['piggy', 1, 5, 'deposit', 2000, 'gift', { en: 'Name day gift', hu: 'Névnapi ajándék' }],
  ['piggy', 1, 16, 'withdrawal', 740, 'food', { en: 'Bubble tea', hu: 'Bubble tea' }],
  ['piggy', 1, 24, 'withdrawal', 1500, 'fun', { en: 'Board game café', hu: 'Társasjáték-kávézó' }],
  ['piggy', 0, 3, 'withdrawal', 480, 'food', { en: 'Bakery', hu: 'Pékség' }],
  ['cash', 2, 5, 'deposit', 1500000, 'gift', { en: 'From Grandpa', hu: 'Nagypapától' }],
  ['cash', 1, 8, 'withdrawal', 140000, 'food', { en: 'Lángos at the market', hu: 'Lángos a piacon' }],
  ['cash', 1, 20, 'deposit', 600000, 'salary', { en: "Helped in the neighbours' garden", hu: 'Kertészkedtem a szomszédban' }],
  ['cash', 0, 2, 'withdrawal', 89000, 'food', { en: 'Bakery', hu: 'Pékség' }],
  ['cash', 0, 12, 'withdrawal', 250000, 'fun', { en: 'Bowling', hu: 'Bowlingozás' }],
  ['trip', 3, 10, 'deposit', 4000, 'otherIn', { en: 'Exchanged at the bank', hu: 'Beváltva a bankban' }],
  ['trip', 1, 2, 'deposit', 2500, 'gift', { en: 'From my aunt', hu: 'A nagynénémtől' }],
  ['trip', 0, 6, 'deposit', 3000, 'otherIn', { en: 'Exchanged at the bank', hu: 'Beváltva a bankban' }],
  ['trip', 0, 15, 'withdrawal', 1200, 'transport', { en: 'Airport train ticket', hu: 'Vonatjegy a reptérre' }],
]

// Rules that repeat every month. `next` starts months ago, so the recurring booking fills in
// one transaction per month up to today (see bookDueRecurring in recurring.js).
const RECURRING = [
  ['pocket', 'piggy', 5, 1, 'deposit', 4000, 'pocket', { en: 'Monthly pocket money', hu: 'Havi zsebpénz' }],
  ['phone', 'piggy', 5, 11, 'withdrawal', 999, 'bills', { en: 'Phone credit', hu: 'Telefonegyenleg' }],
  ['bus', 'cash', 2, 3, 'withdrawal', 345000, 'transport', { en: 'Student bus pass', hu: 'Diákbérlet' }],
]

// The sample is built relative to `today`, so the charts always have recent months to show.
export const createSampleState = (today) => {
  const thisMonth = monthKeyOf(today)
  const transactions = TRANSACTIONS.map(([walletId, monthsAgo, day, type, amount, category, note], i) => ({
    id: `sample-${i}`,
    walletId,
    type,
    amount,
    category,
    note,
    date: dateInMonth(addMonths(thisMonth, -monthsAgo), day),
    createdAt: i + 1,
  })).filter((x) => x.date <= today)

  const recurring = RECURRING.map(([id, walletId, monthsAgo, day, type, amount, category, note]) => ({
    id: `sample-${id}`,
    walletId,
    type,
    amount,
    category,
    note,
    day,
    next: addMonths(thisMonth, -monthsAgo),
  }))

  return { wallets: WALLETS, activeWalletId: 'piggy', transactions, recurring, totalCurrency: 'EUR' }
}
