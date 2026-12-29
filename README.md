# Chander — A Life in Chapters

A React + Vite birthday microsite starter with an animated opening book.

## Run locally
1. Extract the ZIP and open this folder in VS Code.
2. Install Node.js LTS if needed.
3. Open the terminal in this folder and run:
   ```bash
   npm install
   npm run dev
   ```
4. Open the localhost URL printed by Vite.

## Build
```bash
npm run build
npm run preview
```

## Replace temporary content
- Edit chapter text and image URLs in `src/data/content.js`.
- Add images to `public/images/` and use paths like `/images/childhood-01.webp`.
- Replace the hero portrait in `src/styles.css` under `.hero-photo`.
- Edit the personal daughter letter in `DaughterLetter` in `src/App.jsx`.
- Add 44 more entries to `photos` in `src/data/content.js` for the complete 50-frame gallery.

The opening cover swings open when clicked or when the OPEN THE STORY button is pressed. Current images and messages are temporary placeholders, not Chander's actual family photos.
