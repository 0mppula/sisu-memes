# Sisu Memes: instructions for coding agents

Client-side meme template generator. No backend, no database, no accounts. Keep it that way, and don't add a visual template builder or a plugin system.

## Stack

React 19, Vite 8, TypeScript 7 (strict), Tailwind CSS 4, shadcn/ui (`radix-nova` style), lucide-react, React Router 8, vite-plugin-pwa, Oxlint. npm is the package manager.

TypeScript 7 has no `baseUrl`. The `@/*` alias for `src/*` is set through `paths` in both `tsconfig.json` (read by the shadcn CLI) and `tsconfig.app.json`, and again in `vite.config.ts`.

## Commands

- `npm run dev`: dev server
- `npm run build`: type-check and production build
- `npm run typecheck`: type-check only
- `npm run lint`: Oxlint
- `npx shadcn@latest add <name>`: add a UI component

## Structure

```
src/
  App.tsx            Routes: / and /t/:id
  pages/             Gallery, editor and not-found pages
  editor/            Editor layout, form controls, image positioning, safe-zone overlay
  meme/              Shared by all templates: types, fonts, text fitting, cropping, export
  templates/
    registry.ts      The list of templates
    <template-id>/   One folder per template
  components/        Theme provider and toggle, install button, update notice
  components/ui/     shadcn components
```

Shared code must not contain anything specific to one template. Templates may import from `@/meme/*`, never from `@/editor/*`, `@/components/*` or another template.

## Template contract

A template folder default-exports `defineTemplate<Values>({...})` from `index.ts`. The types are in `src/meme/types.ts`.

| Property | Notes |
|---|---|
| `id` | Kebab-case, same as the folder name. Used in the URL and the PNG file name. |
| `name` | Shown in the gallery and editor. |
| `canvas` | Export size in pixels, and the SVG coordinate system. |
| `safeZones` | Rectangles for the preview-only overlay. |
| `fields` | The editor builds its controls from these. |
| `defaults` | A value for every field, including fields inside groups. Also used for the gallery card and for "Reset to default". |
| `Component` | Receives `{ values }` and returns SVG elements, without the outer `<svg>`. |

`Values` must be a `type`, not an `interface`.

Field types:

- `text`: string value. Needs `maxLength`. Optional: `multiline`, and `inheritsFrom`, which shows another field's value as the placeholder. The template's component has to apply that fallback itself.
- `image`: `ImageValue | null`. The editor handles upload, zoom, position, crop and removal.
- `toggle`: boolean value, shown as a switch.
- `group`: a collapsible set of `text`, `image` and `toggle` fields. The group has no value of its own.

Field ids must be unique within the template, across groups too.

## Add a template

1. Create `src/templates/<id>/` with the component and `index.ts`.
2. Add one import and one entry in `src/templates/registry.ts`.
3. Verify it (see below) and add it to the list in `README.md`.

Nothing else should need changing. A new field type is the exception: add it to `src/meme/types.ts` and `src/editor/field-control.tsx`.

## SVG and export rules

`MemeSvg` renders the gallery card and the preview. `downloadPng` copies the preview's SVG element, adds the fonts, and draws it to a canvas. The copy is drawn outside the page, where app styles don't exist, so:

- No Tailwind classes, `className` or CSS variables inside the meme. Set colors, fonts and sizes as SVG attributes.
- No external URLs. Draw graphics as inline SVG. Uploads are already data URLs.
- Don't use `foreignObject`. It can block canvas export in Safari.
- Draw text with `FittedText`. It wraps and shrinks text to stay inside its box, so give every box a width and height that can't touch its neighbors.
- Draw uploads with `CroppedImage`.
- Every template draws `Watermark` once, 100px below the safe zone and aligned to its right edge. It must stay fully outside the safe zone.
- Only Inter weights 600 and 800 are bundled. To add a weight, extend `MemeFontWeight` and `FACES` in `src/meme/fonts.ts`, which covers both the page and the export.
- Text is measured during rendering, so `MemeSvg` suspends until the fonts load. Always render it inside `<Suspense>`.
- Preview-only graphics belong in a separate SVG on top, like `SafeZoneOverlay`. Never put them inside `MemeSvg`.
- Keep the second `drawImage` in `export-png.ts`. It is there because Safari can skip embedded fonts and images on the first draw.

## Reels safe zones

The canvas is 1080 × 1920. All content except the background and the watermark stays within x 60–960 and y 220–1500, clear of the Reels interface. Use `REELS_CANVAS` and `REELS_SAFE_ZONE` from `src/meme/formats.ts`.

In the dating template, the rows end at the bottom edge of the safe zone, and the watermark starts 100px below it. The row figures and labels are 64px tall. Uploaded pictures are bigger, and the men between them move closer together to make room.

## Installable app (PWA)

`vite-plugin-pwa` in `vite.config.ts` creates the manifest and the service worker, which stores the whole app for offline use. The service worker only exists in the production build, so test it with `npm run build` and `npm run preview`.

- Keep `registerType: "prompt"`. Edits aren't saved anywhere, so an automatic reload would lose them. `UpdateNotice` asks first.
- A new type of asset file has to be added to `globPatterns`, or it won't work offline.
- `downloadPng` opens the share sheet in installed iOS apps, where download links are unreliable. Everywhere else it downloads the file.
- The PNG icons in `public/` are drawn from `favicon.svg`. If it changes, export them again. The maskable and Apple icons have square corners, because the phone rounds them.
- The status bar colors in `theme-provider.tsx` have to match `--background` in `index.css`.

## UI conventions

- Use shadcn components, and add missing ones with the CLI instead of writing them by hand. `sonner.tsx` is edited to use our theme provider instead of `next-themes`, so don't overwrite it.
- Use lucide-react icons and the theme's color tokens (`bg-muted`, `text-muted-foreground`), so light and dark mode both work. The theme must never affect the meme.
- The controls sit beside the preview from the `md` breakpoint up, and below it on smaller screens.
- Show results and errors as toasts. Write interface text in plain, short sentences.

## Verify changes

There is no automated test suite. Before you finish:

1. Run `npm run build` and `npm run lint`.
2. Run the app and download PNGs with the default values, and with every text field at its maximum length plus an uploaded image, in both crop shapes. Also try one long unbroken word.
3. Open the PNGs. Check the size, that nothing overlaps, is cut off or leaves the safe zone (except the watermark), and that they match the preview.
4. For interface changes, check light and dark mode at desktop and mobile widths.
5. For changes to export or fonts, check Safari (or Playwright WebKit) as well as Chrome.
6. Stop any dev server you started.
