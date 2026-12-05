# Profile Pictures

Drop your personal profile photo here (`.jpg`, `.jpeg`, `.png`, `.webp`, or `.avif`).

Astro automatically detects the first image in this folder via `src/lib/author.ts` (`import.meta.glob`), optimizes it at build time, and displays it across:

- Home editorial author header
- Post author byline and bottom author bio card (static and dynamic posts)
- `/about` page
- `/admin` editorial header

While this folder contains no image files, the blog gracefully falls back to `src/assets/brand/avatar.png`.
