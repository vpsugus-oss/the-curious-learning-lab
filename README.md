# The Curious Learning Lab

An independent educational innovation project by **Suganti Veerapandian**.
*Little minds. Big questions. Endless discoveries.*

Immersive learning journeys for children aged 5–7. The first journey, **Space Explorer**, is fully playable.

## What's in this repository
All files sit in one folder (no subfolders), so they upload easily through GitHub's website.

| File(s) | What it is |
|---|---|
| `index.html`, `site.css`, `site.js`, `worlds.js` | The Curious Learning Lab website (home, journeys, about, approach, certificates, contact) |
| `space-explorer.html`, `app.js`, `data.js`, `audio.js`, `scenes.js`, `picmode.js`, `textures.js` | Space Explorer: 7 missions, narration, quizzes, games, challenge, grown-ups dashboard |
| `pic-*.jpg`, `pics-manifest.js` | Picture mode, used automatically on devices that can't show 3D |
| `model-*.glb`, `model-viewer-umd.min.js` | 3D models and Google model-viewer for AR (Android Scene Viewer / WebXR, iPhone AR Quick Look) |
| `three.min.js`, `OrbitControls.js` | three.js 3D engine (MIT licence) |
| `logo.svg`, `favicon.svg`, `se-*.jpg`, `suganti-veerapandian.jpg` | Brand and images |
| `vercel.json` | Vercel settings |

## Publish on Vercel
Vercel → **Add New → Project** → **Import** this repository → Framework Preset **Other** → leave build settings empty → **Deploy**.
Any later change committed to this repository is published automatically.

## To add later
- **Certificates:** upload the original images named `certificate-ar-vr-english-language-teaching.jpg` and `certificate-instructional-design-usm.jpg`. They appear automatically.
- **Contact email:** in `site.js`, set `const CONTACT_EMAIL = 'you@example.com';`

## Devices
- 3D works in modern browsers on laptops, phones and tablets. If 3D can't start, Space Explorer switches to Picture mode, and every lesson still works.
- AR (the "See it in my room" button) works on Android phones with Google Play Services for AR, and on iPhone/iPad in Safari. Laptops show a 3D model to spin.
- Narration uses the device's built-in male voice. Captions are always shown.

© 2026–2027 The Curious Learning Lab. All rights reserved. Not affiliated with NASA, any university, school or government institution.
