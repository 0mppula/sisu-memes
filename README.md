# Sisu Memes

A meme template generator. Pick a template, change the text and pictures, and download a PNG. It runs entirely in the browser: there is no backend, and uploaded images never leave your device.

Built with React, Vite, TypeScript, Tailwind CSS and shadcn/ui.

## Templates

- **Why dating is hard for guys** (1080 × 1920, laid out for Instagram Reels)

## Install it on a phone

The site is a Progressive Web App (PWA), so it can be installed from the browser. It then opens full screen and works offline.

- **Android (Chrome):** tap **Install** at the top of the page.
- **iPhone (Safari):** open the Share menu and choose **Add to Home Screen**.

## Run it

You need Node.js 22.22 or newer.

```bash
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the dev server |
| `npm run build` | Type-checks and builds to `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Runs Oxlint |

`dist/` can go on any static host. Set the host to serve `index.html` for unknown paths, so that links like `/t/why-dating-is-hard-for-guys` work.

## Add a template

1. Create `src/templates/<your-template-id>/`.
2. Add a component that draws the meme with SVG elements, in canvas coordinates. The app provides the surrounding `<svg>`.
3. Add an `index.ts` that describes the template:

   ```ts
   import { REELS_CANVAS, REELS_SAFE_ZONE } from "@/meme/formats"
   import { defineTemplate } from "@/meme/types"

   import { MyMeme, type MyValues } from "./meme"

   export default defineTemplate<MyValues>({
     id: "my-meme",
     name: "My meme",
     canvas: REELS_CANVAS,
     safeZones: [REELS_SAFE_ZONE],
     fields: [{ type: "text", id: "title", label: "Title", maxLength: 100 }],
     defaults: { title: "Hello" },
     Component: MyMeme,
   })
   ```

4. Import it in `src/templates/registry.ts` and add it to the `templates` list.

The gallery card, the `/t/my-meme` page, the form controls and the PNG export all come from that definition. `src/templates/why-dating-is-hard-for-guys/` is a complete example, and [AGENTS.md](AGENTS.md) has the detailed rules.
