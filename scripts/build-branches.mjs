// Makes two branches for every lesson from the folders of main:
//   <NN-slug>/start     the exercise, as a project of its own
//   <NN-slug>/solution  the finished app, runnable on its own (with a small frame instead of the site's)
// The branches are generated: never edit them by hand, edit lessons/ and shared/ on main.
//
//   node scripts/build-branches.mjs --out <folder>   write the files there, to check them
//   node scripts/build-branches.mjs --push           commit each one and push it to origin
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const readJson = (path) => JSON.parse(readFileSync(join(root, path), 'utf8'))
const lessons = readJson('shared/lessons.json').filter((l) => l.dir)
const sitePackage = readJson('package.json')
const site = readJson('shared/site.json')

// The parts of shared/ a lesson app may use. AppFrame.jsx is replaced by the small one below.
const SHARED = [
  'i18n.js',
  'lessons.json',
  'mock-api',
  'fake-server',
  'ui/theme.css',
  'ui/palette.js',
  'ui/LangSwitch.jsx',
  'ui/LevelMeter.jsx',
  'ui/Inline.jsx',
]

const FRAME = `import { createContext, useContext } from 'react'
import lessons from '../lessons.json'
import { useLang } from '../i18n.js'
import { paletteFor, paletteVars } from './palette.js'
import LangSwitch from './LangSwitch.jsx'

// A small stand-in for the website's lesson page: the title, the language switch and your app.
const LessonContext = createContext(null)

export function useLesson() {
  return useContext(LessonContext)
}

export default function AppFrame({ slug, children }) {
  const lang = useLang()
  const lesson = lessons.find((l) => l.slug === slug)
  const text = lesson[lang]
  const palette = paletteFor(lesson.n)

  return (
    <LessonContext.Provider value={{ ...lesson, text, lang, palette }}>
      <div className="lesson-page" style={paletteVars(palette)}>
        <div className="lp-topbar">
          <div className="lp-topbar__inner container">
            <span className="lp-brand">{text.title}</span>
            <LangSwitch className="langswitch--dark" />
          </div>
        </div>
        <main className="container" style={{ paddingBlock: 24 }}>
          <section className="lp-app panel">{children}</section>
        </main>
      </div>
    </LessonContext.Provider>
  )
}
`

const VITE_CONFIG = `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: { alias: { '@shared': fileURLToPath(new URL('./shared', import.meta.url)) } },
})
`

const sources = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && /\.(jsx?|css)$/.test(f.name))
    .map((f) => readFileSync(join(f.parentPath, f.name), 'utf8'))

// The npm packages the files import, with the versions the site uses.
function dependencies(dir) {
  const found = new Set(['react', 'react-dom'])
  for (const code of sources(dir)) {
    for (const [, name] of code.matchAll(/(?:from\s+|import\s+|import\(\s*|@import\s+)['"]([^'"]+)['"]/g)) {
      const pkg = name.split('/').slice(0, name.startsWith('@') ? 2 : 1).join('/')
      if (sitePackage.dependencies[pkg]) found.add(pkg)
    }
  }
  return Object.fromEntries([...found].sort().map((pkg) => [pkg, sitePackage.dependencies[pkg]]))
}

function writeStart(lesson, out) {
  cpSync(join(root, 'lessons', lesson.dir, 'exercise'), out, {
    recursive: true,
    filter: (path) => !/[\\/](node_modules|dist)$/.test(path),
  })
}

function writeSolution(lesson, out) {
  cpSync(join(root, 'lessons', lesson.dir, 'solution'), out, { recursive: true })
  for (const path of SHARED) cpSync(join(root, 'shared', path), join(out, 'shared', path), { recursive: true })
  writeFileSync(join(out, 'shared/ui/AppFrame.jsx'), FRAME)

  const html = readFileSync(join(out, 'index.html'), 'utf8')
  writeFileSync(join(out, 'index.html'), html.replace('../../../favicon.svg', './favicon.svg'))
  cpSync(join(root, 'public/favicon.svg'), join(out, 'public/favicon.svg'))

  const pkg = {
    name: `${lesson.slug}-solution`,
    private: true,
    version: '0.0.0',
    type: 'module',
    scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
    dependencies: dependencies(out),
    devDependencies: sitePackage.devDependencies,
  }
  writeFileSync(join(out, 'package.json'), JSON.stringify(pkg, null, 2) + '\n')
  writeFileSync(join(out, 'vite.config.js'), VITE_CONFIG)
  writeFileSync(join(out, '.gitignore'), 'node_modules\ndist\n')
  const guide = `${site.url}lessons/${lesson.dir}/solution/`
  writeFileSync(
    join(out, 'README.md'),
    `# ${String(lesson.n).padStart(2, '0')} · ${lesson.en.title} – solution

The finished app of this lesson. [Step-by-step guide](${guide}) · A lecke kész appja. [Lépésről lépésre útmutató](${guide})

\`\`\`bash
npm install
npm run dev
\`\`\`
`,
  )
}

const KINDS = [
  { kind: 'start', write: writeStart, message: 'Starting point', paths: (l) => [`lessons/${l.dir}/exercise`] },
  {
    kind: 'solution',
    write: writeSolution,
    message: 'Solution',
    paths: (l) => [`lessons/${l.dir}/solution`, 'shared', 'public/favicon.svg', 'package.json', 'scripts/build-branches.mjs'],
  },
]

const [mode, target] = process.argv.slice(2)
if (mode !== '--push' && !(mode === '--out' && target)) {
  console.error('Usage: node scripts/build-branches.mjs --out <folder> | --push')
  process.exit(1)
}

const git = (args, env = {}) =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } }).trim()

const temp = mkdtempSync(join(tmpdir(), 'branches-'))
const refspecs = []

for (const lesson of lessons) {
  for (const { kind, write, message, paths } of KINDS) {
    if (!existsSync(join(root, 'lessons', lesson.dir))) continue
    const out = mode === '--out' ? resolve(target, lesson.dir, kind) : join(temp, lesson.dir, kind)
    mkdirSync(out, { recursive: true })
    write(lesson, out)
    if (mode !== '--push') continue

    // A commit with no parent. Its date is that of the last change of its sources, so a branch
    // whose files did not change keeps the same commit.
    const date = git(['log', '-1', '--format=%cI', '--', ...paths(lesson)])
    const index = { GIT_INDEX_FILE: join(temp, `${lesson.dir}-${kind}.index`) }
    git(['-c', 'core.autocrlf=false', `--work-tree=${out}`, 'add', '-A', '-f', '.'], index)
    const tree = git(['write-tree'], index)
    const commit = git(['commit-tree', tree, '-m', message], {
      GIT_AUTHOR_NAME: 'Rika Mentoring',
      GIT_AUTHOR_EMAIL: 'noreply@github.com',
      GIT_AUTHOR_DATE: date,
      GIT_COMMITTER_NAME: 'Rika Mentoring',
      GIT_COMMITTER_EMAIL: 'noreply@github.com',
      GIT_COMMITTER_DATE: date,
    })
    refspecs.push(`+${commit}:refs/heads/${lesson.dir}/${kind}`)
  }
}

if (mode === '--push') git(['push', 'origin', ...refspecs])
rmSync(temp, { recursive: true, force: true })
console.log(`${lessons.length} lessons: ${mode === '--push' ? `${refspecs.length} branches pushed` : `files written to ${target}`}`)
