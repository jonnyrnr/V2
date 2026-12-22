<div align="center">
<img src="docs/banner.svg" alt="Sonic Insurgency" width="100%">

<a href="https://jonnyrnr.github.io/V2/"><img alt="demo live" src="https://img.shields.io/badge/demo-live-22c55e?style=for-the-badge&logo=githubpages&logoColor=fff"></a>
<a href="https://github.com/jonnyrnr/V2/actions"><img alt="deploy" src="https://img.shields.io/github/actions/workflow/status/jonnyrnr/V2/pages.yml?style=for-the-badge&label=build"></a>
<a href="LICENSE"><img alt="license MIT" src="https://img.shields.io/badge/license-MIT-22c55e?style=for-the-badge"></a>

<img alt="React" src="https://img.shields.io/badge/React-20232a?style=flat-square&logo=react&logoColor=61DAFB">
<img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=fff">
<img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=fff">
<img alt="Tailwind" src="https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=fff">
<img alt="Tone.js" src="https://img.shields.io/badge/Tone.js-F7DF1E?style=flat-square&logo=javascript&logoColor=000">

### A sensor-driven rhythm/RPG game for the phone: aim with the gyroscope, sample the static with your mic, sequence beats to take down surveillance drones.

**[▶ Open the live app](https://jonnyrnr.github.io/V2/)** · best on a phone (gyro + mic); desktop uses simulated sensors

</div>

<p align="center"><img src="docs/screenshot.png" alt="Sonic Insurgency screenshot" width="820"></p>

District 09 is under drone control. You are an artist-soldier: tilt to lock onto a drone signal, make noise to capture a sample, and weaponize it as a beat. Every win grows your settlement, recruits specialists and pushes back the Oppression meter.

## ✨ Features

- **Gyroscope aiming** via `DeviceOrientation` (simulated on desktop)
- **Mic sampling** via `getUserMedia` → amplitude drives capture
- **Procedural audio** (Tone.js synth, filter, noise) + haptics (`navigator.vibrate`)
- **Resistance engine**: population, inventory, recruits, sector control %
- **Story engine**: archive logs and character messages between fights
- Retro CRT terminal HUD with live sensor feeds

<table><tr><td width="50%"><img src="docs/screenshot.png" alt="Boot screen"><br><sub>Boot screen</sub></td><td width="50%"><img src="docs/boot.png" alt="Sector secured"><br><sub>Sector secured</sub></td></tr></table>

## 🧠 How it works

```mermaid
flowchart LR
  G[useSensors<br/>gyro · mic · pulse] --> C[Combat.tsx<br/>lock · capture · weaponize]
  C --> AE[AudioEngine.ts<br/>Tone.js]
  C --> R[useResistanceEngine<br/>population · control]
  R --> S[useStoryEngine<br/>logs · messages]
```

```text
src/components/Combat.tsx       drone fight loop
src/hooks/useSensors.ts         DeviceOrientation + mic amplitude
src/hooks/useResistanceEngine.ts  settlement / control progression
src/hooks/useStoryEngine.ts     narrative log
src/services/AudioEngine.ts     Tone.js synth + noise
```

## 🚀 Run it

```bash
git clone https://github.com/jonnyrnr/V2.git && cd V2
npm install && npm run dev
```
Phones only expose the gyroscope over HTTPS, so test on the live link or via `vite --host` behind an HTTPS tunnel.

## 🗺️ Roadmap

- [ ] iOS motion-permission prompt (`DeviceOrientationEvent.requestPermission`)
- [ ] Tutorial level
- [ ] More drone types and sectors
- [ ] Leaderboard

## 📄 License

MIT © Jonathan Wiese ([@jonnyrnr](https://github.com/jonnyrnr)). See [LICENSE](LICENSE).
