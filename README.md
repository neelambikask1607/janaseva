# Janaseva – Scheme & Scholarship Finder

A React + Vite student-project prototype with a landing page, search, scheme directory, basic eligibility guidance, voice search (browser-dependent), English/Kannada/Hindi labels, and a demo admin page.

## Requirements
- Node.js LTS (includes npm)
- VS Code (recommended)
- Internet connection for first dependency install and optional Google Fonts

## Run on Windows
1. Extract `janaseva-scheme-portal.zip` to a normal folder (do not work inside the ZIP preview).
2. Open VS Code.
3. Select **File → Open Folder** and choose the extracted `janaseva-scheme-portal` folder. The `package.json` file must be visible in the Explorer.
4. Select **Terminal → New Terminal**.
5. Run `npm install` and wait for it to finish.
6. Run `npm run dev`.
7. Open the `http://localhost:5173` address shown in the terminal.
8. To stop the development server, press `Ctrl + C` in the terminal.

If PowerShell blocks `npm.ps1`, choose **Command Prompt** from the terminal dropdown in VS Code and run the same commands there. You do not need to change Windows' script policy just to run npm from Command Prompt.

## Project structure
- `index.html` – browser entry page
- `src/main.jsx` – React entry point
- `src/App.jsx` – pages, search, eligibility demo, language labels and admin interactions
- `src/style.css` – responsive styling
- `package.json` – dependencies and run commands

## Current limitations
- Admin changes are saved only in the current browser using localStorage. There is no secure admin login or shared database.
- Eligibility matching is only a demonstration. It must not be treated as a real government eligibility decision.
- The sample portals are links to official websites. Always verify scheme conditions, documents and deadlines on the relevant official portal or at the Gram Panchayat.
- Voice search depends on browser support and microphone permission. Google Chrome is recommended.
- Never collect Aadhaar numbers, bank account numbers, passwords or other sensitive personal information in this prototype.

## Build check
Run `npm run build` to create a production build in the `dist` folder.
