// Starting data: five made-up applications, with dates counted from today so the reminders always make sense.
const day = (offset) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toLocaleDateString('en-CA') // YYYY-MM-DD, in local time
}

export const STATUSES = ['applied', 'interview', 'offer', 'rejected']

export const SEED = [
  { id: 1, company: 'Lumen Works', role: 'Frontend Developer', applied: day(-12), status: 'interview', interview: day(2), cv: 'v2' },
  { id: 2, company: 'Paper Kite Studio', role: 'React Developer', applied: day(-9), status: 'applied', interview: '', cv: 'v1' },
  { id: 3, company: 'Harbor Bytes', role: 'UI Engineer', applied: day(-20), status: 'offer', interview: '', cv: 'v2' },
  { id: 4, company: 'Orchard Labs', role: 'Junior Web Developer', applied: day(-15), status: 'rejected', interview: '', cv: 'v1' },
  { id: 5, company: 'Fennel & Co', role: 'Frontend Intern', applied: day(-3), status: 'applied', interview: '', cv: 'v2' },
]
