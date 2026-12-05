# Repository Guidelines

## Project Structure & Module Organization

This repository is a small Node.js/Express application. `server.js` configures the HTTP app and mounts API routes from `routes/`. Business logic is grouped in `lib/` (orders, inventory, pricing, tax, invoices, reports, and persistence). The browser UI is in `public/`, with its HTML, CSS, and JavaScript separated by type. `data/db.json` is the local JSON data store, `config.js` holds app settings, and `docs/architecture.svg` documents the architecture. There is currently no dedicated test directory.

## Build, Test, and Development Commands

- `npm install` installs the dependencies recorded in `package-lock.json`.
- `npm start` runs the server with Node.js; open `http://localhost:3000` (or the configured `PORT`).
- `npm test` is a placeholder that exits with an error because no tests are configured. Do not treat it as a passing validation command.

There is no separate build, formatter, or lint command configured.

## Coding Style & Naming Conventions

Use the existing CommonJS style (`require`/`module.exports`) and keep modules focused: HTTP handling belongs in `routes/`, reusable domain logic in `lib/`. Match surrounding files, which use `var`, semicolon-terminated statements, and single-quoted strings. Use descriptive lower camel case for variables and functions; use lowercase, plural filenames for route modules (for example, `routes/products.js`). Keep static assets under `public/` in type-specific folders.

## Testing Guidelines

No test framework or coverage threshold is configured, and no test files are present. For changes, exercise the affected behavior locally by starting the server and checking the relevant UI or API route. If adding automated tests, introduce and document the test runner and a repeatable `npm test` command; name test files clearly, such as `orders.test.js`.

## Commit & Pull Request Guidelines

Git metadata is not present in this checkout, so repository-specific commit conventions could not be verified. Write concise, imperative commit subjects (for example, `Add invoice totals to order view`). Pull requests should describe the behavior changed, summarize important implementation details, list manual or automated checks performed, and include screenshots for visible UI changes. Link related issues when applicable.

## Data & Configuration Notes

`data/db.json` is application data; avoid replacing it with generated or personal data in routine changes. Keep environment-specific settings out of source where practical. The current configuration includes an admin key, so do not copy real credentials into committed files.
