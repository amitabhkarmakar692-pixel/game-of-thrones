# Westeros Maps

Interactive 2D & 3D atlas of Westeros and Essos with canon cartography, multi-mode route directions, character journeys, and close-up 3D castles, medieval towns, roads, trees, and royal gardens.

## Hosting on GitHub Pages

This repository includes an automated GitHub Actions deployment workflow (`.github/workflows/deploy-pages.yml`) and relative Vite asset paths (`base: './'`).

1. Push this project to a GitHub repository on the `main` branch.
2. In your repository on GitHub, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.

GitHub Actions will automatically build the app and publish it to `https://<your-username>.github.io/<your-repo-name>/`.

## Local Development

```bash
npm install
npm run dev
```
