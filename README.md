# Racer Mania

The game is split into a static frontend in `public/` and a small Node.js
server that serves it:

- `public/index.html` contains the game interface.
- `public/styles.css` contains its custom styles.
- `public/game.js` contains the Three.js game logic.
- `server.js` serves the frontend on the port provided by the host.

## Run locally

Install Node.js 18 or newer, then run:

```sh
npm install
npm start
```

Open `http://localhost:3000`. Three.js and Tailwind CSS are loaded from their
existing CDNs, so the browser needs internet access to load those libraries.


