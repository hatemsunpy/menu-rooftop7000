# Rooftop 7000 Menu

Responsive digital menu for Rooftop 7000, optimized for mobile devices and QR-code visitors.

## Features

- Breakfast, Main Menu, and Sushi sections
- Search and category filters
- Clear category headings in the All view
- Light and dark themes with saved preference
- Mobile back-to-top button
- Automatic scroll to the beginning of newly selected results
- Responsive layout for mobile and desktop

## Requirements

- Node.js 22.13 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm ci
npm run build
```

The deployable output is created in `dist/`.

## Main files

- `app/page.tsx` — menu interface and interactions
- `app/menu-data.ts` — menu items, descriptions, prices, and categories
- `app/globals.css` — design, responsive layout, and dark theme
- `public/assets/` — logo and hero image

## Upload to GitHub

Create an empty repository, then run from this project folder:

```bash
git init
git add .
git commit -m "Add Rooftop 7000 menu website"
git branch -M main
git remote add origin YOUR_REPOSITORY_URL
git push -u origin main
```

Do not upload `node_modules`, `dist`, or `.env` files. They are already excluded by `.gitignore`.
