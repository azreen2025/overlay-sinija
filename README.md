# Overlay Sinija

Overlay siaran langsung bola sepak untuk YoloBox (Cloudflare Worker + D1).

- `/` panel kawalan (telefon)
- `/live` link Web Overlay 1920x1080 untuk YoloBox

Perlu satu secret bernama `PIN` (kata laluan siaran) dalam tetapan Worker.

Ubah reka bentuk di `src/app.src.html`, kemudian `npm run build` untuk jana semula `src/worker.js`.
