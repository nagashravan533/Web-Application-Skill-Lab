# Big-O Complexity Checker

A responsive, browser-based educational tool that estimates time and auxiliary space complexity from common code patterns in C, C++, Python, and Java.

## Features

- Code input with language selector and sample snippets.
- Pattern-based detection of common `for` and `while` loops.
- Heuristic estimates for common constant, logarithmic, linear, quadratic, and higher nested-loop patterns.
- Basic recursion and dynamic-allocation pattern warnings.
- Plain-language reasoning and an explicit estimate disclaimer.
- Responsive layout for desktop and mobile.
- Runs locally in the browser; no API key or backend service is required.

## Run locally

No package installation or build step is needed.

1. Clone the repository:
   ```bash
   git clone https://github.com/nagashravan533/Web-Application-Skill-Lab.git
   cd Web-Application-Skill-Lab
   ```
2. Open `index.html` in a modern browser.

For a local development server, you can use the VS Code Live Server extension or run:
```bash
python -m http.server 8000
``
Then visit http://localhost:8000.

## Environment variables

The current application is fully client-side and does not require environment variables or secrets. `.env.example` is included as a placeholder for future server-side integrations. Never put private API keys in browser JavaScript.

## Project structure

```
.
├── index.html       # Page structure and accessible controls
├── styles.css       # Responsive visual design
├── app.js           # Client-side pattern analysis
├── .env.example    # Placeholder environment configuration
├── .gitignore
└── README.md
```

## How the estimate works

The analyzer scans the supplied text for common loop, recursion, and allocation patterns. It uses these signals to produce an educational estimate and supporting notes. It does not compile or execute the submitted code, build a control-flow graph, or prove an asymptotic bound.

Results can be inaccurate for data-dependent loops, unusual syntax, nested functions, library calls, complex recursion, and algorithms whose complexity depends on input structure. Treat the output as a starting point for manual analysis.

## Security

- Do not commit `.env` files, API keys, access tokens, or credentials.
- The application does not transmit code to a server.
- This project does not execute user-submitted code.

## License

MIT
