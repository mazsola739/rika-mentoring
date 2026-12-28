# The basics

Here you learn once what every lesson takes for granted: installing the programs, building a React project from an empty
folder, git and GitHub. After that you can **start any lesson**, in any order: each one gives you its own ready starting
project. You do not need to know anything yet; new words are explained here.

**Before you start you need:** a computer (Windows, Mac or Linux), an internet connection, and about two hours.

## Setting up {level=1}

### What you install

Three programs, all free:

- **Node.js** (the LTS version, [nodejs.org](https://nodejs.org)): it runs the [[development server]] on your
  computer, a small program that serves your page to the browser and refreshes it after every save.
- A **code editor**: [VS Code](https://code.visualstudio.com) is the one the lessons use.
- **Git** ([git-scm.com](https://git-scm.com)): it saves the states of your work. On Windows you install it separately;
  on a Mac the first `git` command offers to install it.

### Check that it works

You give commands in a [[terminal]]: a window where you talk to the computer in text instead of clicks. In VS Code:
the **Terminal** menu → **New Terminal**. Type these and press ++Enter++ after each:

```shell
node --version
npm --version
git --version
```

:::check Check
Each command prints a version number (for example `v22.11.0`). [[npm]] comes with Node.js: it downloads the
[[packages|package]] (ready-made code, such as React) that a project uses.
:::

:::mistake Common mistake
If the terminal says it does not know `node`, `npm` or `git`, close VS Code and open it again: a terminal only finds the
programs that were installed before it started. If it still does not work, restart the computer once.
:::

## Building a React project {level=2}

### An empty folder and the packages

The lessons give you a ready starting project. This once, you put one together yourself, so you know what is in it.
Make a folder for your learning (for example `react-course` in your Documents), open it in VS Code (**File** →
**Open Folder**), and run in a terminal:

```shell
mkdir react-basics
cd react-basics
npm init -y
npm install react react-dom
npm install -D vite @vitejs/plugin-react
```

`npm init -y` creates `package.json`, the project's "ID card". `react` and `react-dom` are what your page uses while it
runs. [[Vite]], installed with `-D`, is only needed while you develop. The downloaded packages go into `node_modules`.

Open this folder in VS Code (**File** → **Open Folder** → `react-basics`). In `package.json`, change the `type` and
`scripts` lines to these and keep the rest:

```text file=package.json
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
```

### The Vite settings and the HTML

Create `vite.config.js` in the root of the project:

```js file=vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
```

This teaches Vite [[JSX]]: the HTML-like notation you write inside JavaScript files.

Next to it, `index.html`:

```html file=index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My first React page</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

The page is almost empty: a box called `root` and a script. React draws what goes into the box.

### Connecting React

Make a `src` folder with `main.jsx` in it:

```jsx file=src/main.jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

`createRoot` finds the `root` box, and `render` draws the `App` [[component]] into it. `StrictMode` helps you notice
mistakes while developing.

### Your first component

A component is a function that returns a piece of the screen. Create `src/App.jsx`:

```jsx file=src/App.jsx
function App() {
  return (
    <main>
      <h1>Hello, React!</h1>
      <p>I built this skeleton.</p>
    </main>
  )
}

export default App
```

Start the development server:

```shell
npm run dev
```

:::check Check
The terminal prints an address, usually `http://localhost:5173`. Open it: you see "Hello, React!". Change the text and
save: the browser refreshes by itself. ++Ctrl++ + ++C++ stops the server.
:::

:::mistake Common mistake
If `npm` says it cannot find `package.json`, the terminal is in the wrong folder. Open the project's folder and open a
new terminal.
:::

## Git and GitHub {level=3}

### Saving with git

[[git]] keeps the states of your work. First, once on your computer, tell it your name and e-mail (the example shows
Pat Example; this address is public in commits you upload to GitHub):

```shell
git config --global user.name "Pat Example"
git config --global user.email "pat@example.com"
```

In the root of the project create a `.gitignore` file, so the downloaded packages are not saved:

```text file=.gitignore
node_modules
dist
```

Then:

```shell
git init -b main
git add .
git commit -m "React skeleton"
```

`git init` makes the folder a [[repository]]. `git add .` picks the files, and `git commit` saves them: this is a
[[commit]], a snapshot of all the files with a short message.

:::check Check
`git log` shows one commit. When the list does not fit, ++Q++ takes you back.
:::

### Uploading to GitHub

[[GitHub]] is a website where you can keep and show your project. Sign up at [github.com](https://github.com), then
in the top right **+** → **New repository** give it a name (`react-basics`), leave the rest empty and press
**Create repository**. The next page shows its address. Put your own name in place of `USERNAME`:

```shell
git remote add origin https://github.com/USERNAME/react-basics.git
git push -u origin main
```

The first `push` opens a sign-in window. Later, to upload a new save: `git add .`, `git commit -m "What I did"`,
`git push`.

:::check Check
Refresh the GitHub page: your files are there, without `node_modules`.
:::

### Starting a lesson

Every lesson has two [[branches|branch]] of its own in the course repository: `…/start` is the empty starting point,
`…/solution` is the finished solution. In your lessons folder (not inside `react-basics`), with lesson 1 as the example:

```shell
git clone --single-branch -b 01-portfolio/start https://github.com/mazsola739/rika-mentoring.git me-myself-and-react
cd me-myself-and-react
git branch -m main
git remote remove origin
npm install
npm run dev
```

`git clone` downloads just that one branch, `git branch -m main` renames it to `main`, and `git remote remove origin` detaches the copy from the course, so it is
your own project. The starting point is already saved ("Starting point"). Every lesson begins with its exact command.

If you also want the finished solution on your computer, download it into another folder:

```shell
git clone --single-branch -b 01-portfolio/solution https://github.com/mazsola739/rika-mentoring.git portfolio-solution
```

### Handy to know

- **Auto save:** in VS Code, **File** → **Auto Save** saves every change for you.
- **The browser's developer tools:** ++F12++. The **Console** tab shows the errors of your page.
- **Reading an error:** the first line usually says what is wrong, and the file name and line number say where.
- **Stuck?** Stop the server, run `npm install` again, then `npm run dev`.
