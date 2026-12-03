// A lesson with a folder has its own page; every other lesson opens the one shared empty page.
// `root` is the way from the current page back to the site root.
export const lessonHref = (lesson, root = './') =>
  lesson.dir ? `${root}lessons/${lesson.dir}/solution/` : `${root}lesson.html?n=${lesson.n}`
