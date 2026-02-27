# Cheetah Animation Landing Concept

This project is a React + TypeScript + Vite concept I created for my personal portfolio site.

The landing page is a full-screen cinematic sequence:
- Intro video (`cheetah_open_eyes.webm`) plays once.
- Then the scene transitions to an idle cheetah state.
- A blink animation (`cheetah_blink2.webm`) plays periodically.
- Blink timing starts at 7 seconds, then repeats at random intervals between 7-15 seconds.

## Production Hardening Included

The app includes a few runtime safeguards for real deployment:
- Reduced-motion support: if the user prefers reduced motion, a still frame is shown.
- Visibility-aware playback: media/timers pause when the tab is hidden.
- Media fallback: if media playback fails, the app falls back to a static image.
- Preload tuning: blink video uses `metadata` preload to reduce startup bandwidth.

## Run Locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Notes

- Main behavior is implemented in `src/App.tsx`.
- Visual layout/styling is in `src/App.css`.
