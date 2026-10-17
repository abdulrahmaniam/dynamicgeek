# Dynamic Geek

The website for Dynamic Geek, an independent software development studio. It has separate Home, Work, Services, Studio, and Contact pages.

## Run locally

```sh
npm install
npm run dev
```

Open the local address printed by Vite. Build the static site with `npm run build`; the ready-to-host files are written to `dist/`.

The site uses a locally bundled Manrope font and the PNG mark in `public/assets/`. The homepage renders the mark as a layered, animated Three.js object, with the PNG as a fallback when WebGL is unavailable. See [ASSET_NOTES.md](ASSET_NOTES.md) for asset provenance.

## Contact form

The contact form uses Supabase when configured. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Then follow [SUPABASE_SETUP.md](SUPABASE_SETUP.md) to create the restricted, write-only inquiry table. Without those values, the form remains usable and opens a prepared email to `info@dynamicgeek.net`.

Vite embeds `VITE_` variables in browser files. A Supabase publishable key is designed for browser use with the included row-level security setup; never place a Supabase secret or `service_role` key in this site.
