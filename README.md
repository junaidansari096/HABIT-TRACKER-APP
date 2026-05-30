# HabitFlow — Premium Offline-First Habit Tracker ⚡

HabitFlow is a beautiful, offline-first mobile application built with React Native and Expo. It is designed to help users establish consistent routines through visual reinforcement, featuring a slate dark-mode UI, dynamic streak tracking, and interactive retrospective history editing.

---

## 📲 Quick Download

You can download and install the pre-compiled Android APK directly to run and test the application on your device:

👉 **[Download Habit Tracker Android APK (Google Drive)](https://drive.google.com/file/d/1xrxpse4cpFKNIAk4V9ScpSUFDzhQ1w87/view?usp=sharing)**

---

## ✨ Features

* **⚡ Offline-First Architecture**: Your data resides completely on your device using `AsyncStorage`. There are zero load screens, zero server dependencies, and immediate responsiveness.
* **🔥 Dynamic Streak Tracking**: Displays your current and best streaks dynamically. An active streak is preserved throughout the current day, resetting to `0` only if you miss yesterday as well—providing a encouraging and motivating user experience.
* **📅 7-Day Retrospective Tracker**: Forgot to check off a habit yesterday? The detailed habit history timeline allows you to tap past days to toggle their completion status, recalculating all streaks instantly in real-time.
* **🎨 Premium Slate UI/UX**: Crafted with a premium dark dashboard style, custom check widgets, smooth haptic cues, dynamic streak flame icons, and a week-at-a-glance dot matrix indicator.
* **📱 Cross-Platform Hermes Engine Support**: Engineered with custom time-formatting helpers to bypass native localization issues on Android's Hermes runtime, ensuring consistent date rendering everywhere.

---

## 🛠️ Tech Stack & Libraries

* **Core**: React Native, Expo (SDK 51+)
* **Language**: TypeScript
* **State & Storage**: React Hooks (`useState`, `useEffect`), `@react-native-async-storage/async-storage`
* **Icons**: `@expo/vector-icons` (Ionicons)
* **Build System**: Expo Application Services (EAS Build)

---

## 📂 Project Structure

```text
habit-tracker/
├── App.tsx                 # Main application dashboard & history views
├── app.json                # Expo config (app identifiers, splash, icons)
├── eas.json                # EAS Build configuration for APKs and previews
├── tsconfig.json           # TypeScript configuration
├── package.json            # Dependencies & scripts
└── src/
    ├── components/
    │   ├── HabitCard.tsx   # Dashboard card with checkbox & 7-day dot matrix
    │   └── StatsSummary.tsx# Top statistics card showing completion percentage
    ├── types/
    │   └── index.ts        # Core TypeScript type definitions
    └── utils/
        ├── dateUtils.ts    # Safe cross-platform timezone date utilities
        ├── storage.ts      # Offline persistence and mock seed data
        └── streakLogic.ts  # Dynamic current & best streak calculations
```

---

## 🚀 Running Locally

To run the application locally on your Android emulator, iOS simulator, or physical device:

### 1. Install Dependencies
```bash
npm install
```

### 2. Launch the Expo Server
```bash
npm run start
```

* **On Physical Device**: Install the **Expo Go** application from the App Store or Google Play Store, and scan the QR code displayed in the terminal.
* **On Emulator**: Press `a` in your terminal to launch the Android Emulator, or `i` for the iOS Simulator.

---

## 📦 Building the Android APK (EAS)

We compile custom Android APK files using **Expo Application Services (EAS)**:

1. **Install EAS CLI globally**:
   ```bash
   npm install -g eas-cli
   ```
2. **Log in to your Expo account**:
   ```bash
   eas login
   ```
3. **Build the APK**:
   ```bash
   eas build -p android --profile preview
   ```
4. Once completed, download the `.apk` from the URL printed by the CLI or scan the generated QR code on your mobile device to install it.

---

## 🧠 Core Architecture Decisions

### 1. Active Streak Definition
A streak resets to `0` only if a habit is not completed by the end of today **and** was not completed yesterday. If yesterday was completed, the streak remains active today, giving the user until midnight to maintain the chain.

### 2. Offline Resilience
All read and write operations are performed against `AsyncStorage` locally. For fast lookup operations, completion arrays are converted to hash sets, ensuring $O(1)$ operations when rendering calendar matrixes.

---

## 📄 License
This project is licensed under the MIT License.
