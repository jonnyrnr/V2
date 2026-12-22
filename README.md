# Sonic Insurgency

A sensor-driven mobile web game: you fight surveillance drones in a dystopian city by turning noise into music. Tilt the phone (gyroscope) to lock onto a drone's signal, make sound into the mic to capture data, and sequence beats to clear the static.

<!-- Screenshot: add a capture of the running app at docs/screenshot.png and uncomment the line below -->
<!-- ![Screenshot](docs/screenshot.png) -->

## Features

- **Gyroscope aiming** via `DeviceOrientation` (falls back to simulated sensor values on desktop)
- **Microphone input** via `getUserMedia` to "sample the static"
- Procedural audio engine (Tone.js synth, filter and noise) with haptic feedback (`navigator.vibrate`)
- Story engine and "resistance" progression across sectors
- Combat HUD: drone integrity, bio-metric pulse, signal stability

## Tech stack

React 19 · TypeScript · Vite 6 · Tailwind CSS 4 · Tone.js · Motion

## Getting started

**Prerequisites:** Node.js 18+.

```bash
npm install
npm run dev      # open the printed URL on your phone (same Wi-Fi) for real sensors
```

Phones only expose motion sensors and the microphone over **HTTPS** (or `localhost`). For on-device testing use a tunnel such as `npx localtunnel --port 3000` or deploy the `dist/` build to any static host (`npm run build`).

## Status

Builds and type-checks cleanly. Runs on desktop with simulated sensors.

**Next steps:** iOS motion-permission prompt (`DeviceOrientationEvent.requestPermission`), a short tutorial level, and removing unused template dependencies (`@google/genai`, `express`, `better-sqlite3`).

## License

MIT — see [LICENSE](LICENSE).
