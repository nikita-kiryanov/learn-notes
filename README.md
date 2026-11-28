# Learn Notes

A small app for practicing note reading. It shows a staff of random notes and you name them in order.

## Usage

Open `index.html` in a browser. There's nothing to build or install.

## Deploying

Copy `scripts/.env.example` to `scripts/.env` and fill in the server details. Then run `scripts/push.ps1` (Windows) or `scripts/push.sh`. The script uploads the committed `HEAD` and copies the site files (page, stylesheet, manifest, `js/` and `assets/`) into `RemoteAppDir`. Point your web server at that directory.

The icon PNGs in `assets/` are rendered from `assets/icon.svg`. If you change the SVG, regenerate `apple-touch-icon.png` (180 px), `icon-192.png` and `icon-512.png`.

The clef shapes in `js/staff.js` are outlines taken from the [Bravura](https://github.com/steinbergmedia/bravura) music font, and remain under its SIL Open Font License 1.1 (see `assets/bravura-ofl.txt`), not the MIT License that covers the rest of the project. No font is loaded at runtime.
