# D464-OPS SIM
https://relie28.github.io/D464-SIM/

A study app for the WGU Managing Operations assessment.

It includes WGU pre-assessment questions. Confirm you have permission to publish this content before enabling GitHub
Pages; Pages sites are public by default. Keep backups private, since they contain your personal progress.

## Study with it

Open `dist/index.html`. Everything is inside that one file, so it can also be hosted as a static site.

Your progress is saved in the browser you use, not in this folder. Local and GitHub Pages versions keep separate
progress because they use different site addresses. Save a backup from the Progress page now and then.

## Run and host it

### On this computer

For development, run:

```sh
python3 tools/serve.py
```

Open <http://localhost:8000>. This server only accepts connections from this computer. Press Ctrl+C to stop it.

To open the development app on a phone or tablet on the same Wi-Fi, run:

```sh
python3 tools/serve.py --lan
```

Open the printed **Phone** URL on the device. This allows other devices on your local network to connect; use a
trusted Wi-Fi network, don't forward the port through your router, and stop the server with Ctrl+C when finished.
If macOS firewall blocks the connection, allow Python on your private network; this server doesn't change firewall
settings automatically.

To preview the standalone build locally:

```sh
python3 tools/build.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Then open <http://localhost:8000>.

### On GitHub Pages

The workflow in `.github/workflows/pages.yml` builds the standalone page and deploys `dist/` when you push to `main`.

1. Push this project to a GitHub repository. If its default branch is not `main`, change the workflow's branch filter.
2. In the repository, open **Settings → Pages** and set the source to **GitHub Actions**.
3. Push to `main`, or start the workflow from the **Actions** tab. GitHub shows the published URL in the deployment.

GitHub Pages is public by default. Anyone who can reach the site can view its bundled study content. Progress is kept
in each browser and is not uploaded to GitHub.

## Change it

1. Start the development server described above.
2. Edit the files. Refresh the browser to see each change.
3. Pack it into one file again: `python3 tools/build.py`. This updates `dist/index.html`.

Opening the main `index.html` by double-clicking won't work, because browsers don't let a page opened that way load
JSON files or JavaScript modules. That's why there's a built copy.

## Where things are

```
index.html          The page: header, menu and an empty space for the current page
css/                Styles
    variables.css       Colors
    base.css            Text and headings
    layout.css          Header, menu and columns
    components/         One file per component
    pages/              Styles used by a single page
data/               All study content, as JSON (see data/README.md)
js/
    main.js             Starts the app
    config.js           Settings: passing score, mock length, level names
    data.js             Loads the JSON files
    pages/              One file per page
    components/         Reusable pieces of the screen
    questions/          Builds, chooses and checks questions
        number-questions/   Questions with fresh numbers, by topic
        math-problems/      Math lab problems, by skill group
    sessions/           Quizzes, word tests, practice and drills
    mocks/              The 72-question retakes and mocks
    state/              Saved progress, levels, accuracy and readiness
    navigation/         Pages, addresses, clicks and keys
    helpers/            Small tools for HTML, numbers and randomness
tools/              serve.py (while editing) and build.py (to pack it up)
dist/               The finished page. Never edit it by hand
```

Each folder in `js/` has an `index.js` that lists what it offers. Code in other folders imports from that file.

## Common changes

| To change | Edit |
| --- | --- |
| Passing score, mock length, quiz lengths | `js/config.js` |
| Colors | `css/variables.css` |
| A question, term or explanation | the matching file in `data/` |
| The wording on a page | the page's file in `js/pages/` |
| How levels go up and down | `js/state/levels.js` |
| What counts toward Ready | `READINESS_RULES` in `js/config.js`, and `js/state/readiness.js` |
| Drill rules and the retake lock | `js/sessions/drill.js` |

**To add a page:** create it in `js/pages/`, add it to the list in `js/pages/index.js`, and give it an address in
`js/navigation/routes.js`. If it belongs in the menu, add a button to `index.html`.

**To add a component:** create it in `js/components/`, and add it to `js/components/index.js`. If it needs styles, add
a file to `css/components/` and list it in `css/index.css`.

## How the code works

- A **page** is an object with a `render()` function that returns HTML.
- A **component** is a function that takes some values and returns HTML.
- A button says what it does with `data-go="home"` (open a page) or `data-act="startQuiz"` (run an action). Each page
  registers its own actions with `registerActions()`.
- `state` holds everything that's saved. Call `saveState()` after changing it.
- Put `escapeHtml()` around study content and anything typed, so symbols such as `<` show up as text.
- Two files can't use the same name for a top-level function or constant. `build.py` tells you if they do.
