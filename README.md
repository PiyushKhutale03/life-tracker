# Piyush 2027 — Cut & Banking Command Center

[![Download Android APK](https://img.shields.io/badge/Download-Android%20APK-10b981?style=for-the-badge&logo=android&logoColor=white)](https://github.com/PiyushKhutale03/life-tracker/raw/main/Piyush2027-Tracker.apk)

A ₹0, privacy-first personal tracker built with **React, TypeScript, Tailwind CSS, Recharts, Capacitor**, and **browser IndexedDB** (no backend server, no subscription cost, and your progress photos never leave your device).

---

## Install on Android (Direct APK)

1. Tap the **Download Android APK** badge above (or open [Piyush2027-Tracker.apk](https://github.com/PiyushKhutale03/life-tracker/raw/main/Piyush2027-Tracker.apk) in Chrome).
2. Tap the downloaded `.apk` file ➔ allow **Install unknown apps** for Chrome once ➔ tap **Install**.
3. If Google Play Protect warns about an unverified developer, tap **More details → Install anyway**.

---

## Features
- **Dashboard & Weak-Spot Diagnostics:** Tracks 7-day moving average weight (`87 kg → 75 kg`), weekly study hours (`35h` target), workouts, protein consistency, projected Kolhapur monthly food spend, and automatically highlights gaps.
- **Dedicated Workout Tab (Progressive Overload & Deload):**
  - 4-week double progression tracker (**Wk 1 Baseline**, **Wk 2 Build**, **Wk 3 Peak +1 set**, **Wk 4 Deload**) with 1-click **Apply Deload (`-10% kg, 50% sets`)** and automatic **`PR Ready: +2.5 kg`** overload alerts.
  - **Custom Exercise Manager:** Add/remove exercises for `Gym A`, `Gym B`, and `Gym C` tagged by body part (`Shoulders`, `Back`, `Chest`, `Arms`, `Legs`).
  - **Body-Part Growth Charts:** Graph estimated 1RM, volume, and weekly working sets per body part or per exercise.
- **Daily Check-In:** Quick-tap Indian food presets (`Boiled Egg`, `250g Chicken`, `50g Dry Soya`, `Toned / Full Cream Milk`, `Whey`, `Curd`, `Oats + Banana`, `Mess Meal`, `Roasted Chana`, `Salad`), `Veg Day` & `Monday Fast` toggles, steps, water, and study hours.
- **Banking Syllabus Tracker + Speed Maths Drill:** Full 36-topic IBPS/SBI Clerk & PO syllabus plus a built-in random **Tables (12–31) & Squares/Roots (11–31)** drill widget.
- **Physique Photo Vault:** Client-side canvas image compression stored locally in IndexedDB with side-by-side comparison (`weight` & `waist` delta).
- **Backup & Restore:** Export/import a `.json` backup (including compressed photos) to Google Drive.

## Run Locally
```bash
npm install
npm run dev
```

## Rebuild Android APK
```bash
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
```
