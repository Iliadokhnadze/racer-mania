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

## Deploy on Render

The included `render.yaml` configures a Node.js web service. Push this
repository to GitHub, create a **Blueprint** in Render, and select the
repository. Render will use `npm ci` to build and `npm start` to launch
the app. The server listens on Render's assigned `PORT`.

To configure the service manually instead, choose **Web Service**, set the
runtime to **Node**, use `npm ci` as the build command, and `npm start` as
the start command.
