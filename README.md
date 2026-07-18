# Calculator Web App

A simple, responsive calculator built with vanilla HTML, CSS, and JavaScript. It supports basic arithmetic, parentheses, percentages, keyboard input, and keeps a history of recent calculations.

## Live demo

https://kpollz-agent.github.io/calculator-web-app/

## Features

- Basic arithmetic: `+`, `-`, `*`, `/`
- Parentheses and percentage support
- Keyboard and button input
- Responsive, modern UI with dark/light mode support
- Session-based calculation history
- Division-by-zero and syntax error handling

## Run locally

```bash
npm install   # optional: installs no runtime deps
npm test      # run the unit test suite
npm run serve # serve the app locally
```

Open `http://localhost:3000` (or the port shown by `serve`).

## Test suite

The calculation logic is tested in `test.js` using a small custom runner. Run:

```bash
npm test
```

Tests cover:

- Addition, subtraction, multiplication, division
- Operator precedence and chained operations
- Parentheses and nested parentheses
- Decimal arithmetic
- Division by zero errors
- Percentage calculations
- Very large numbers
- Unary minus and invalid syntax

## Deployment

This app is deployed to **GitHub Pages**.

A GitHub Actions workflow (`.github/workflows/deploy.yml`) runs the tests on every push to `main` and publishes the static site to the `gh-pages` branch.

You can also deploy manually with:

```bash
./deploy.sh
```

## Project structure

```
.
├── index.html          # Calculator UI
├── styles.css          # Styles
├── app.js              # UI controller and input handling
├── calculator.js       # Safe expression evaluator
├── test.js             # Unit tests
├── deploy.sh           # Manual deployment helper
├── package.json
└── .github/workflows/deploy.yml
```

## License

MIT
