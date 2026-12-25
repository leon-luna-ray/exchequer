# Exchequer

[![Fly Deploy](https://github.com/leon-luna-ray/exchequer/actions/workflows/fly-deploy.yml/badge.svg?branch=main)](https://github.com/leon-luna-ray/exchequer/actions/workflows/fly-deploy.yml)
[![Website](https://img.shields.io/website?url=https%3A%2F%2Fexchequer.rayluna.app&label=website)](https://exchequer.rayluna.app/)
[![Last commit](https://img.shields.io/github/last-commit/leon-luna-ray/exchequer/main)](https://github.com/leon-luna-ray/exchequer/commits/main)
[![Node version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fleon-luna-ray%2Fexchequer%2Fmain%2Fpackage.json&query=%24.engines.node&label=node&color=339933)](./package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-yellow)](https://opensource.org/licenses/MIT)

A travel budget tracker: plan a budget for each trip, in the local currency.

[🚀 https://exchequer.rayluna.app/](https://exchequer.rayluna.app/)

🚧 This project is in development.

## Features

- **Budgets:** give each trip a title, an amount, a currency and a description. See them all on your dashboard, open one for its details, and delete any you don't need.
- **Accounts:** sign up with an email and password to see your budgets on any device.
- **Dark mode:** follows your device's setting, or switch it yourself.

Budgets are stored in MongoDB and are only available to the account that saved them. Logins last an hour.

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
| Run tests | `pnpm test`, in the root and in `client/` (run `pnpm install` in each first) |
| Check types | `pnpm typecheck`, in the root and in `client/` (run `pnpm install` in each first) |

## Tests

Tests use [Vitest](https://vitest.dev/). The server tests send real requests to the API with a temporary in-memory MongoDB, so they never touch your database. MongoDB is downloaded the first time they run. Use `pnpm test:watch` to rerun them as you work.

Pushing to `main` deploys the app only if the type checks and all tests pass.

## Technologies

- TypeScript
- Vue.js, Vue Router and Pinia
- CSS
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
