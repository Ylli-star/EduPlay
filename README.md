# EduPlay

EduPlay is a Windows desktop application for creating and playing interactive educational activities.

## Technology

- Electron
- React
- TypeScript
- Vite (Electron Vite)

## Requirements

- Node.js (LTS recommended)
- npm
- Windows 10 or newer

## Getting started

1. Clone the repository:

   ```bash
   git clone https://github.com/YOUR-USERNAME/EduPlay.git
   cd EduPlay
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development application:

   ```bash
   npm run dev
   ```

## Project structure

```text
EduPlay/
├── src/
│   ├── main/       # Electron main process
│   ├── preload/    # Secure bridge between Electron and renderer
│   └── renderer/   # React user interface
├── public/         # Static public assets, if used
├── resources/      # App resources, if used
├── .gitignore
├── README.md
├── package.json
└── package-lock.json
```

## Development

The renderer UI is primarily developed inside `src/renderer/src/`.
Electron startup and window configuration are inside `src/main/`.

## Project status

EduPlay is under active development. Features and project structure may change as new activity types are implemented.
