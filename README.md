# Aurum Savings — React

React 18.3.1 conversion of the static pages in `sample2/`, built with Create React App
(`react-scripts`), no Vite.

| Original                | Route                   | Component                             |
| ----------------------- | ----------------------- | ------------------------------------- |
| `sample2/index.html`    | `/`                     | `src/pages/SignIn/SignInPage.jsx`     |
| `sample2/accounts.html` | `/accounts`             | `src/pages/Accounts/AccountsPage.jsx` |
| `sample2/history.html`  | `/history?account=<id>` | `src/pages/History/HistoryPage.jsx`   |
| _(new)_                 | `/rewards?spinner=<id>` | `src/pages/Rewards/RewardsPage.jsx`   |

### Daily rewards (`/rewards`)

Eight daily reward spinners, each with one free turn per day (reset at local midnight):
Prize Wheel (`wheel`), Odds Needle (`needle`), Multiplier Wheel (`double`), Vault Dial
(`dial`), Coin Reels (`slots`), Lucky Grid (`grid`), Prize Ticker (`ticker`) and Lucky Coin
(`coin`). Prize tables and odds live in `src/data/rewards.js`; the odds shown beside each
spinner are computed from the same weights the draw uses. Turns, winnings and the streak
are kept in the `rewards` Redux slice and saved to `localStorage`
(`src/store/rewardsSlice.js`). The prize is drawn in the browser for this demo; a real
deployment should draw it on the server and let the spinner only animate to it.

## Run

Runs on **Node 12.22** (see `.nvmrc`), so the build tools are the last versions that
support it: `react-scripts` 4.0.3 (webpack 4, ESLint 7, Jest 26), Tailwind CSS 3.2 and
Prettier 2.8. `react-scripts` 5 needs Node 14+. Don't upgrade those past their current
major/minor (`npm outdated` will suggest it) unless the project moves to a newer Node.

What Create React App 4 on Node 12 means for this project:

- **React Router 6.30**, not 7: React Router 7 needs webpack 5. `src/index.jsx` turns on
  the v7 future flags, so routing behaves as it did on v7.
- **Tailwind runs as its own step.** CRA 4 only has PostCSS 7 and Tailwind 3 needs
  PostCSS 8, so `npm run css` compiles `src/styles/tailwind.css` with the Tailwind CLI
  into `src/styles/tailwind.out.css` (git-ignored), which `src/index.jsx` imports.
  `npm start` keeps it in watch mode beside the dev server and `npm run build` runs it
  first. If you call `react-scripts` directly, run `npm run css` before it.
- **`react-error-overlay` is pinned to 6.0.9**: later versions break CRA 4's dev error
  overlay with `process is not defined`.
- **`.env`** keeps the dev server on port 5173 and on `localhost` only (CRA 4 otherwise
  listens on every network interface), doesn't open a browser tab, and sets
  `FAST_REFRESH=false`: the apostrophe in this folder's path (`Russell's bank`) breaks
  CRA 4's Fast Refresh plugin. Edits still reload the page; drop that line if the
  project lives in a path without an apostrophe.

Install with **`npm ci`**, not `npm install`. On Windows, Node 12's npm 6 `npm install`
often fails with `ENOENT ... rename ... .DELETE` (it moves packages out of a
`.staging` folder and loses a race, often with antivirus); `npm ci` unpacks straight
into `node_modules` and installs from `package-lock.json` reliably. When adding a
package with `npm install <pkg>` hits that error, run the same command again, then
`npm ci`. If npm 6 leaves `eslint` or `react-refresh` nested under
`node_modules/react-scripts/` (the dev server then fails to start), run `npm dedupe`.

`npm audit` reports many issues in the `react-scripts` 4 toolchain (webpack 4,
webpack-dev-server 3, Jest 26: the local dev server and the build). Their fixes need
`react-scripts` 5, i.e. Node 14+, so don't run `npm audit fix --force`. It also reports
React Router 6 (fixed only in 7.18+; this app uses fixed routes with no data loaders or
SSR, which limits the exposure) and `socket.io-client` 2.3.0's dependencies (`ws` and
`xmlhttprequest-ssl` are Node-only and left out of the browser bundle; `parseuri` and
`debug` are in it). Don't expose the dev server beyond `localhost`, and stop it when
you're not using it.

```bash
npm ci
npm start        # dev server + Tailwind watch, http://localhost:5173
npm run build    # production build in build/
npm test         # Jest via react-scripts (no tests yet)
npm run lint     # ESLint (lint:fix to auto-fix)
npm run format   # Prettier (format:check to only check)
```

Serve `build/` with any static server that falls back to `index.html` for unknown paths.

## Libraries

| Need             | Package(s)                                      | Notes                                                                                                                   |
| ---------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| State            | `@reduxjs/toolkit`, `react-redux`               | Store in `src/store/`, `<Provider>` in `index.jsx`                                                                      |
| Charts           | `chart.js`, `react-chartjs-2`                   | Register what you use: `ChartJS.register(...)` or `import 'chart.js/auto'`                                              |
| Routing          | `react-router-dom` (React Router 6.30)          | v7 needs webpack 5; v7 future flags are on in `index.jsx`                                                               |
| Styling          | `tailwindcss` 3.2 (Tailwind CLI)                | Preflight reset off (`tailwind.config.js`), so the converted pages look unchanged                                       |
| Particles        | `@tsparticles/react` 3, `@tsparticles/slim` 3   | Successor to the deprecated `react-particles`; call `initParticlesEngine(loadSlim)` once. v4's installer needs Node 14+ |
| Realtime         | `socket.io-client` 2.3.0                        | Pinned. `import io from 'socket.io-client'`; talks to Socket.IO 2.x servers (a v3/v4 server needs `allowEIO3: true`)    |
| Custom scrollbar | `react-perfect-scrollbar`                       | Import `react-perfect-scrollbar/dist/css/styles.css`                                                                    |
| Dates            | `luxon`                                         |                                                                                                                         |
| Infinite scroll  | `react-infinite-scroll-component`               |                                                                                                                         |
| Pagination       | `react-paginate`                                |                                                                                                                         |
| Hooks            | `ahooks`                                        |                                                                                                                         |
| Tooling          | `eslint` 7 (from `react-scripts`), `prettier` 2 | `eslintConfig` in `package.json`: `react-app` + `prettier`; CRA also lints on `start`/`build`                           |

The page stylesheets scope their rules under the page root class (two-class selectors),
so they win over single-class Tailwind utilities if both set the same property.

## Layout

```
src/
  index.jsx, App.jsx         entry point (CRA) and router setup (react-router-dom)
  data/accounts.js           vault data shared by the accounts and history pages
  data/rewards.js            daily reward spinners: prize tables, odds, catalogue
  store/                     Redux Toolkit store, accounts slice, rewards slice (localStorage)
  components/                BrandMark, SafeIcon, VaultLayout (spine sidebar)
  hooks/                     useTimers (auto-cleared timers), usePatchState, useDocumentTitle
  pages/SignIn/              sign-in + enrolment flow, vault door stage, canvas background
  pages/Accounts/            vault wall
  pages/History/             ledger, filters, sparkline
  pages/Rewards/             daily rewards page; spinners/ holds the eight spinner components
  styles/global.css          base rules shared by all pages
  styles/tailwind.css        Tailwind input; `npm run css` builds tailwind.out.css from it
public/
  index.html                 page template (CRA fills in %PUBLIC_URL% and the scripts)
```

Each page's CSS is scoped under its root class (`.signin-page`, `.accounts-page`,
`.history-page`, `.rewards-page`) so the three original stylesheets can't collide in one app.

Uses `BrowserRouter`, so a production host must serve `index.html` for unknown paths
(SPA fallback). Switch to `HashRouter` in `src/index.jsx` if that isn't possible.
