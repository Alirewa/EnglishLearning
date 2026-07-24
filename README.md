<div align="center">

<img src="assets/icon.png" width="110" alt="EnglishHub" />

# EnglishHub

**A polished Windows desktop app for learning English — vocabulary, grammar, quizzes, translation, an AI tutor, and progress tracking. Bilingual (English / فارسی), fully offline-first, with a native installer.**

[![Platform](https://img.shields.io/badge/platform-Windows%2010%2F11-0078D6?logo=windows)](https://github.com/Alirewa/EnglishLearning/releases)
[![Arch](https://img.shields.io/badge/arch-x64%20%7C%20x86-blue)](https://github.com/Alirewa/EnglishLearning/releases)
[![Built with Electron](https://img.shields.io/badge/built%20with-Electron-47848F?logo=electron&logoColor=white)](https://www.electronjs.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

Created by [**@Alirewa**](https://github.com/Alirewa) · ⭐ Star the repo to support development

</div>

---

## ✨ Features

| | |
|---|---|
| 📚 **Vocabulary + Flashcards** | Add your own words with meaning, example and tags. Review with a spaced-repetition (SM-2) engine that schedules each card for the perfect moment. |
| 📝 **Grammar** | 21 ready-made grammar topics with clear Persian explanations, build formulas, highlighted key notes / common mistakes, examples with translations, and space for your own notes. |
| 💬 **Free Discussion** | Speaking-practice situations (e.g. travel, daily routines): a question appears in the center and a **timer** starts — answer using the 3 target words, which light up as you use them. |
| 🎯 **Quizzes** | Auto-generated multiple-choice (both directions) and typing quizzes built from your own vocabulary. |
| 🔤 **Translate & Pronounce** | English ⇄ Persian translation (Google Translate or MyMemory) plus offline text-to-speech and a dictionary with IPA. |
| ✨ **AI Assistant** | Bring your own OpenAI-compatible key (OpenRouter, Groq, Together, …) for an English tutor: explain grammar, generate examples, correct writing, practise conversation. |
| 📅 **Planner** | Daily practice tasks and a weekly online-class schedule wired into your streak — plus **per-session class notes**: jot down what the teacher says on class day and browse notes from any past date. |
| 📊 **Progress & Stats** | Streak, learned-word count, quiz accuracy, and a 7-day activity chart. |
| ⚙️ **Deeply customizable** | Light/dark themes, 9 accent colors, font-size scaling, Vazirmatn/Pelak fonts, fullscreen ⇄ windowed, run-at-startup, and full English/Persian UI with RTL. |

All learning data is stored **locally** on your machine. Only translation and the AI assistant require an internet connection.

---

## 🖥️ Download & Install

Grab the latest **`EnglishHub-Setup-x.y.z.exe`** from the [**Releases**](https://github.com/Alirewa/EnglishLearning/releases) page.

A single installer supports both **64-bit (x64)** and **32-bit (x86)** Windows 10/11.

### Installation guide (step by step)

1. **Download** `EnglishHub-Setup-x.y.z.exe` from [Releases](https://github.com/Alirewa/EnglishLearning/releases).
2. **Run** it. If Windows SmartScreen appears, click *More info → Run anyway* (the app is unsigned but safe).
3. **Welcome / already installed** — on a fresh machine you'll see a welcome screen. If EnglishHub is **already installed**, the wizard asks whether you want to **Reinstall / Repair** or **Uninstall (remove completely)**.
4. **License** — read the terms, copyright and author (@Alirewa) and continue.
5. **Options** — tick *Run at Windows startup* if you like, and use the GitHub link to support the developer.
6. **Location & shortcuts** — choose the install folder; Desktop and Start-menu shortcuts are created for you.
7. **Finish** — launch EnglishHub. Press **F11** any time to toggle fullscreen.

To **uninstall** later: re-run the installer and choose *Uninstall*, or use Windows *Settings → Apps → EnglishHub → Uninstall*.

All your data (words, grammar notes, class notes, stats) is stored locally under
`%APPDATA%\englishhub\` and is kept when you reinstall or update.

---

## 🛠️ Tech Stack

- **Electron** desktop shell (frameless, custom window controls).
- **Vanilla JavaScript (ES Modules)** UI — no framework, no bundler, deliberately lightweight.
- **Local JSON store** for all data (no native modules, no database engine).
- **electron-builder** → NSIS installer · **@electron/packager** → portable build.
- Hand-drawn **SVG icon set** and generated app icon (no external icon libraries at runtime).

---

## 🚀 Development

Requires [Node.js](https://nodejs.org/) (18+).

```bash
npm install      # install dependencies
npm start        # run in development
```

### Building

```bash
npm run pack     # portable app  →  dist-portable/
npm run dist     # Windows installer (x64 + x86)  →  dist/
```

> **Note:** building the NSIS installer on Windows requires symlink permission for
> electron-builder's signing cache. If `npm run dist` fails on a symlink error,
> enable **Developer Mode** (Settings → Privacy & security → For developers) or run
> the terminal as Administrator once.

---

## 🔤 Fonts

The UI ships with **Vazirmatn** (SIL Open Font License) as the default font. A second
option, **Pelak**, is a commercial font: it is **not included in this repository or in
public releases**. If you own a Pelak license, drop the web-font files into
`assets/fonts/pelak/` locally and it becomes selectable in Settings. Please support the
Pelak type foundry by purchasing a license.

## 💬 Free Discussion content

The **Free Discussion** speaking module is based on third-party course material
(*Ferman Free Discussion Course* by Reza Bahrami — ferman.org). Out of respect for the
author, that content (`data/discussion-content.json`) is **not included in this
repository or in public releases**; the app loads it locally when present and shows a
friendly notice when it isn't. Please support the original author.

---

## 📂 Project Structure

```
englishhub/
├─ main.js            # Electron main: window, local store, translate & AI bridges
├─ preload.js         # secure contextBridge API
├─ index.html         # app shell (sidebar + topbar + view)
├─ src/
│  ├─ app.js          # bootstrap, theming, i18n, window chrome
│  ├─ router.js       # simple SPA router
│  ├─ i18n.js         # English/Persian dictionary
│  ├─ icons.js        # inline SVG icon set
│  ├─ services/       # tts, translate, spaced-repetition
│  └─ views/          # dashboard, vocabulary, grammar, quiz, translate, ai, planner, stats, settings
├─ styles/main.css    # theme tokens, responsive layout, RTL
├─ build/             # NSIS license + custom installer script
└─ tools/gen-icon.js  # app-icon generator
```

---

## 🗂️ Versions

See the [**Releases**](https://github.com/Alirewa/EnglishLearning/releases) page for every version and its installer, and the [CHANGELOG](CHANGELOG.md) for what changed.

| Version | Highlights |
|---|---|
| **1.0.0** | First release — vocabulary/SRS, 21 grammar topics, quizzes, translation, AI tutor, planner with class notes, stats, and the x64/x86 installer. |

---

## 📜 License

Released under the [MIT License](LICENSE) © 2026 **Alirewa**.

<div align="center">

**If EnglishHub helps you learn, please [⭐ star the project](https://github.com/Alirewa/EnglishLearning) — it really helps!**

</div>
