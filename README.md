# Palette Pop

An interactive color palette picker. Shuffle a landscape, step back, copy a single hex color, export CSS variables or share a palette link. Each color scheme has its own URL fragment. The app stores no user data.

## Run

Use Node.js 22 or newer. No third-party dependencies are needed.

```sh
npm start
```

Open http://localhost:3000 and use **Shuffle**. With a different port, set the `PORT` environment variable before starting. Run `npm test` to check the server.

## Deploy on TheCodexApps

Open **New order** and choose **Deploy from GitHub**. Select a plan or a package with sufficient resources, then a location. Use the public GitHub URL for this repository, branch `main`, **Nixpacks** and port `3000`. The server listens on all interfaces and responds at `/health`. Check the total and renewal terms before placing an order. After deployment, open the assigned HTTPS address and try **Shuffle**.

[Open the deployment form](https://thecodexapps.com/deploy?repo=mahfujurrahmannoman/palette-pop&branch=main)
