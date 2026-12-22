EduPlay M3 – Quiz Game Engine

Install:
1. Stop the running app with Ctrl+C.
2. Extract this ZIP.
3. Copy src\renderer\src\App.tsx and src\renderer\src\assets\main.css
   into the same paths inside C:\Users\USER\EduPlay, replacing those two files.
4. Run:
   cd C:\Users\USER\EduPlay
   npm run dev

Included:
- Each question can have its own number of answer options (minimum 2).
- Add/remove options and choose the correct option.
- Add/remove questions.
- Optional per-question timer (10/20/30/45/60 sec).
- Playable quiz, progress, scoring, answer feedback and results.
- Replay and localStorage persistence.

Important:
- This is a renderer-only update; no npm install is needed.
- Back up your project folder before replacing files.
- M3 stores activities under a new LocalStorage key. M2 data is not deleted,
  but it is not automatically imported into the M3 activity list.
- Google Fonts are loaded online; system fallback fonts are included.
