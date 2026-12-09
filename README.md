# Gingerbread Afterglow

Take Ginger for a Christmas Eve stroll through Sugarpine Lane. This is a one-page pixel-art village with no runtime dependencies or external assets.

## Play locally

From the project directory, start a local static server:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000`. Use HTTP rather than opening `index.html` directly, since browsers restrict JavaScript module imports on `file:` URLs.

- Hold **Left Arrow** or **Right Arrow** to walk. Click or tap the scene to pick a destination.
- Press or hold the on-screen arrow buttons. If you tab to a button, press **Enter** or **Space** to take a step.
- Use **Pause animation** to stop ambient animation while leaving movement available. The page also respects the browser’s reduced-motion setting.

## Check the controls

With Node.js 20 or later:

```sh
node --test walk.test.mjs
```

The site is static; no install or build step is needed. `main.js` connects the controls to the movement model in `walk.mjs` and the canvas renderer in `scene.js`. Serve the files together and retain their relative paths.
