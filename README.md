# Piyush 2027 — Cut & Banking Command Center

A ₹0, privacy-first personal tracker built with **React, TypeScript, Tailwind CSS, Recharts**, and **browser IndexedDB** (no backend server, no subscription cost, and your progress photos never leave your device).

## Features
- **Dashboard & Weak-Spot Diagnostics:** Tracks 7-day moving average weight (`87 kg → 75 kg`), weekly study hours (`35h` target), workouts (`Gym A/B/C + 2 Easy Runs`), protein consistency, projected Kolhapur monthly food spend, and automatically highlights gaps.
- **Daily Check-In (< 30s):** Quick-tap food presets (`Boiled Egg`, `250g Chicken`, `50g Dry Soya`, `Toned / Full Cream Milk`, `Whey`, `Curd`, `Oats + Banana`, `Mess Meal`, `Roasted Chana`, `Salad`), `Veg Day` / `Monday Fast` toggles, preloaded **Gym A / Gym B / Gym C** exercises with previous-session progressive overload hints, and subject-wise study hours.
- **Banking Syllabus Tracker + Speed Maths Drill:** Full 36-topic IBPS/SBI Clerk & PO syllabus with status, accuracy %, confidence, revision flag, plus a built-in random **Tables (12–31) & Squares/Roots (11–31)** drill widget.
- **Physique Photo Vault:** Client-side canvas image compression (`< 250 KB`) stored in IndexedDB with a side-by-side comparison view (`weight` & `waist` delta).
- **Backup & Restore:** Export/import a single `.json` backup file (including compressed photos) to Google Drive.

## Run Locally
```bash
npm install
npm run dev
```

## Deploy Free Forever (₹0)
- **Vercel / Netlify / Cloudflare Pages:** Connect the GitHub repo (or drag-and-drop `dist/` after `npm run build`).
- **GitHub Pages:** `vite.config.ts` already sets `base: "./"`, so deploying `dist/` to a `gh-pages` branch works out of the box.
