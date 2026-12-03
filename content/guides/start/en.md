# Before you start

Every lesson of the course starts the same way: you have a few free programs on your computer, you get the lesson's
exercise, and you run it. This page covers all of that once, so the lessons do not have to repeat it. You do not need
to know anything yet; if a word is new, it is explained here.

This page grows with the course: when a lesson needs something extra (an editor setting, a tool), it is added here.

**Before you start you need:** a computer (Windows, Mac or Linux), an internet connection, and about an hour.

## Setting up {level=1}

### What you install

Three programs, all free:

- **Node.js** (the LTS version, [nodejs.org](https://nodejs.org)): it runs the [[development server]] on your
  computer, a small program that serves your page to the browser and refreshes it after every save.
- A **code editor**: [VS Code](https://code.visualstudio.com) is the one the lessons use.
- **Git** ([git-scm.com](https://git-scm.com)): it saves the states of your work. On Windows you install it separately;
  on a Mac the first `git` command offers to install it.

A [[GitHub]] account is only needed if you want to put your own work online, and it is not needed to follow the lessons.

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

### Get the course

The whole course is one [[repository]] on GitHub, `rika-mentoring`: a folder whose history [[git]] keeps. Every lesson
is a folder in it, `lessons/<number>-<name>`, with two projects inside: `exercise`, the starting project you build on,
and `solution`, the finished app to compare with.

Make a folder of your own for the course, for example `react-course` in your Documents folder. Open it in VS Code
(**File** → **Open Folder**), open a terminal, and copy the course:

```shell
git clone https://github.com/mazsola739/rika-mentoring.git
```

To [[clone]] a repository is to copy it to your computer with its whole history. Later, `git pull` inside the
`rika-mentoring` folder brings the new lessons.

If you would rather click: on the [repository's page](https://github.com/mazsola739/rika-mentoring) choose **Code** →
**Download ZIP**. A ZIP does not update, so for new lessons you download it again.

### Copy one lesson's exercise

You never work inside the repository itself. Copy the exercise of the lesson you are doing into a folder of your own.
The example is lesson 1; replace the folder names for another lesson:

```shell
cp -r rika-mentoring/lessons/01-portfolio/exercise me-myself-and-react
```

`cp -r` copies a folder with everything in it. Your work folder now holds `rika-mentoring` (leave it as it is) and
`me-myself-and-react` (your copy, where you work).

```text
react-course/
  rika-mentoring/
  me-myself-and-react/
```

A shortcut that skips the clone and downloads only that one exercise:

```shell
npx degit mazsola739/rika-mentoring/lessons/01-portfolio/exercise me-myself-and-react
```

### Start it

Open your copy in VS Code (**File** → **Open Folder** → `me-myself-and-react`), open a new terminal in it, and run:

```shell
npm install
npm run dev
```

`npm install` downloads the project's packages; you need it only once per project. `npm run dev` starts the
development server, run by [[Vite]].

:::check Check
The terminal prints an address, usually `http://localhost:5173`. Open it in your browser and you see the project.
Leave the server running while you work. ++Ctrl++ + ++C++ stops it.
:::

:::mistake Common mistake
If `npm install` says it cannot find `package.json`, the terminal is in the wrong folder. Open the folder that has
`package.json` in it (your copy of the exercise), then open a new terminal.
:::

### Save your work with git

Your copy is a plain folder for now. Make it a repository of its own so git can save your progress. Leave the server
running and open a second terminal (the **+** button in the terminal panel). First, once on your computer, tell git your
name and e-mail (the example shows Pat Example; if you later put the project on GitHub, this address is public):

```shell
git config --global user.name "Pat Example"
git config --global user.email "pat@example.com"
```

Then, in your copy:

```shell
git init -b main
git add .
git commit -m "Starting point"
```

`git init` makes the folder a repository. `git add .` picks every file for saving, and `git commit` saves them as a
[[commit]]: a snapshot of all the files with a short message. Git leaves out `node_modules` (the downloaded packages):
`npm install` can bring them back at any time.

:::check Check
`git log` lists the commits: now there is one, "Starting point". On Windows, a warning about "LF will be replaced by
CRLF" is harmless. When the list does not fit, git shows it page by page, and ++Q++ takes you back.
:::

### Handy to know

- **Auto save:** in VS Code, **File** → **Auto Save** saves every change for you, so the browser refreshes by itself.
- **The browser's developer tools:** press ++F12++. The **Console** tab shows the errors of your page, and it is the
  first place to look when something does not work.
- **Reading an error:** the first line usually says what is wrong, and the file name and line number say where.
- **Stuck?** Stop the server (++Ctrl++ + ++C++), run `npm install` again, then `npm run dev`.
