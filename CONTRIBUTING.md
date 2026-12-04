# Contributing

Thanks for your interest in Cerulyn.

## Ways to help

- **Report problems** on the website or in the docs by opening an issue.
- **Suggest improvements** to documentation, examples or wording.
- **Ask questions** in the [Telegram community](https://t.me/CerulynAi).

## Before you open an issue

1. Search existing issues first.
2. Use the matching issue template.
3. For security problems, follow [SECURITY.md](SECURITY.md) instead.

## Pull requests

1. Fork the repository and create a branch from `main`.
2. Keep changes focused. One topic per pull request.
3. Run the site locally and check every page you touched:
   ```bash
   python -m http.server 8080
   ```
4. Describe what changed and why in the pull request template.

## Style

- Plain HTML, CSS and JavaScript. No build step, no frameworks.
- Shared header, footer, icons and config live in `assets/js/layout.js`.
- Write in clear, plain English. Prefer short sentences and concrete facts.
- Never present a planned feature as live.

## Code of conduct

By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).
