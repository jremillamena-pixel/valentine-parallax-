# Valentine Parallax Room

A 3D parallax wallpaper web app with real-time face tracking. Move your head to look into a neon room through a window.

## Features
- Real-time face tracking (MediaPipe Face Detection)
- Kalman filter + lerp smoothing
- Mirrored webcam logic
- Three.js neon wireframe room with fog and particles
- Multi-layer parallax depth with adjustable layers
- Glassmorphism UI, FPS and coordinates
- Performance mode and debug overlay
- Start/Stop tracking

## Run Locally
```
start.bat
```
Open `http://localhost:8000` and allow camera.

## Manual
```
python -m http.server
```
Open `http://localhost:8000`.

## Deploy to GitHub Pages
- Push the folder to a GitHub repo.
- Settings → Pages → Source: `main` → `/root`.
- Visit the Pages URL.