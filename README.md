# Lanqwave

Local wireless audio streaming over WebRTC - **no relay server**, installable as a PWA, and works offline on the same Wi-Fi/hotspot after the first visit.

## About the Name

**Lanqwave** comes from **LAN** (Local Area Network) + **Wave** (audio wave), with **q** as a unique separator.

## Deploy

Upload `index.html` and `sw.js` together to GitHub Pages, Netlify, Cloudflare Pages, or any static HTTPS host (or run locally)

Open the URL once while online so `sw.js` caches the app for offline use.

## Usage

1. **Host (Sender):** Open **Host**, click **Share audio** (check **Share audio** in the prompt), and send the Offer code (`AO...`) or invite link to the Client.
2. **Client (Receiver):** Open **Client**, paste the Offer code, click **Create Answer**, and send the Answer code (`AA...`) back.
3. **Connect:** Paste the Answer code on the Host and click **Connect Client**.

## Install (PWA) & Offline Use

- **Chrome / Edge:** Click **Install** in the header (or browser menu → **Install app**).
- **Safari (iOS):** Tap **Share** → **Add to Home Screen**.
- Once cached, the app opens and streams over local Wi-Fi/hotspot even with no internet.

## Tips

- If pairing fails on LAN, enter the Host's Wi-Fi IPv4 address in **Settings** and create a new Offer.
