# Exchequer

[![Deploy to Fly.io](https://github.com/leon-luna-ray/exchequer/actions/workflows/fly-deploy.yml/badge.svg?branch=main)](https://github.com/leon-luna-ray/exchequer/actions/workflows/fly-deploy.yml)
[![Website](https://img.shields.io/website?url=https%3A%2F%2Fexchequer.rayluna.app&label=website)](https://exchequer.rayluna.app/)
[![Last commit](https://img.shields.io/github/last-commit/leon-luna-ray/exchequer/main)](https://github.com/leon-luna-ray/exchequer/commits/main)
[![Node version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fleon-luna-ray%2Fexchequer%2Fmain%2Fserver%2Fpackage.json&query=%24.engines.node&label=node&color=339933)](./server/package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-yellow)](https://opensource.org/licenses/MIT)

A travel budget tracker: set a budget for each trip, type prices in the local currency or your own, and see what you have left in both.

[🚀 https://exchequer.rayluna.app/](https://exchequer.rayluna.app/)

![A trip to Lisbon with €460.80 left, about $493, and a list of expenses in both currencies](./docs/images/trip.png)

## Screenshots

### Home

![Home page with a converter to try and links to register or log in](./docs/images/home.png)

### Trips

![Three trips, each a block of color with the amount left in both currencies](./docs/images/trips.png)

### On a phone

| Trip | Add an expense | Menu, in dark mode |
|---|---|---|
| ![A trip with the amount left, today's spending and the exchange rate](./docs/images/phone-trip.png) | ![A price typed in euros and shown in US dollars](./docs/images/phone-add.png) | ![Menu with the color theme, appearance and language](./docs/images/phone-menu.png) |

## Features

- **Trips:** give each trip a budget, its local currency and your home currency. See what is left to spend in both.
- **Expenses:** type a price in either currency and see the other as you type. Each expense keeps the exchange rate from when you added it.
- **Exchange rates:** updated daily, or set your own to match your bank or exchange desk.
- **Languages:** English, Spanish, French, German, Italian, Portuguese, Arabic, Japanese, Korean and Chinese. Follows your browser's setting, or choose one in the menu.
- **Color themes:** six themes, each in light and dark. Follows your device's light or dark setting, or choose one.
- **Accounts:** sign up with an email and password to see your trips on any device.

Trips are stored in MongoDB and are only available to the account that saved them. Logins last an hour. The color theme and language are saved in the browser. Rates come from [Exchange Rate API](https://www.exchangerate-api.com).

## Design system

The styles are plain CSS, with no framework. See it live at [/design](https://exchequer.rayluna.app/design).

- [tokens.css](client/src/assets/styles/tokens.css): the palette, what each color is for, type sizes and spacing. Components only use these.
- [themes.css](client/src/assets/styles/themes.css): the color themes. Each one only replaces a few tokens.
- [main.css](client/src/assets/styles/main.css): the order of the cascade layers.

To add a language, add a file to [locales](client/src/locales) and list it in [i18n.ts](client/src/lib/i18n.ts).

## Project structure

- [client/](client): the Vue app
- [server/](server): the Express API, which also serves the built client in production
- [docs/images/](docs/images): README images

## Setup

You need [Docker](https://docs.docker.com/get-docker/). This starts the client, the server and a local MongoDB with hot reload. No `.env` file is needed.

```sh
docker compose up --build
```

- App: http://localhost:5173
- API: http://localhost:8090/api/v1

| Task | Command |
|---|---|
| Stop | `docker compose down` |
| Stop and erase the local database | `docker compose down -v` |
| Pick up dependency changes | `docker compose up --build -V` |
| Run tests | `pnpm test`, in `server/` and in `client/` (run `pnpm install` in each first) |
| Check types | `pnpm typecheck`, in `server/` and in `client/` (run `pnpm install` in each first) |

## Tests

Tests use [Vitest](https://vitest.dev/). The server tests send real requests to the API with a temporary in-memory MongoDB, so they never touch your database. MongoDB is downloaded the first time they run. Use `pnpm test:watch` to rerun them as you work.

Pushing to `main` deploys the app to Fly.io only if the type checks and all tests pass.

## Technologies

- TypeScript
- Vue.js, Vue Router and Pinia
- CSS, with no framework
- Vite.js
- Node.js and Express
- MongoDB and Mongoose
- Docker
- Fly.io
- GitHub Actions

## License

[MIT](https://opensource.org/licenses/MIT)

## Links

- URL: [https://exchequer.rayluna.app/](https://exchequer.rayluna.app/)
- App: [https://exchequer.fly.dev/](https://exchequer.fly.dev/)
- Repo: [https://github.com/leon-luna-ray/exchequer/](https://github.com/leon-luna-ray/exchequer/)

## Contact

Author: Ray Luna

- E-Mail: leon.luna.ray@gmail.com
- GitHub: [leon-luna-ray](https://github.com/leon-luna-ray/)
- Website: [https://www.rayluna.dev/](https://www.rayluna.dev/)
