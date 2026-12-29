# Landscape by MDS — React + Vite

Responsive, frontend-only home furnishings catalogue. No backend, database or payment processing is required. The original 42 LDS mural designs, 7 additional web-optimized PDF catalogue previews, and supplied material photos are included as local assets. Other furnishing photographs are generated style references and must not be presented as exact inventory.

## Start
```sh
npm ci
npm run dev
```

## Deploy to static hosting
```sh
npm run build
```
Upload the **contents of dist/** to your web root (e.g. Hostinger public_html). Hash-based routes work on static hosting without rewrite rules. Do not publish node_modules or .env. Use Node 20.19+ (or Node 22+) when building.

## Contact and order settings
The supplied public WhatsApp number (+91 7428 290 686) and Tawk.to widget IDs are configured in src/data.js. Forms prepare a WhatsApp message for the customer to review and send. Orders are requests only: they are not paid or automatically confirmed. Tawk.to provides live chat when its service is available and the property is active.

Copy .env.example to .env.local to override the public contact details, showroom address, Google Maps URL, order URL or widget IDs before building. Without an exact showroom address, the directions button opens WhatsApp to ask for the location. Without a separate order URL, the order page prepares a WhatsApp enquiry. Do not put private keys in VITE_ variables: they are included in the public build.

## Content
- src/data.js — collections, contact settings, catalogue metadata and furnishing styles
- src/murals.js — original 42 mural records and LDS references
- public/assets/ — original catalogue assets
- public/catalogues/ — supplied PDF catalogues and cover thumbnails
- public/materials/ — local material photographs
- public/collections/ — generated furnishing style-reference images

Replace the illustrative photos with verified showroom product photography as it becomes available.

## Design system and 3D studio
The frontend uses locally bundled Bodoni Moda and Manrope variable fonts, a monochrome interface, a responsive typographic scale, staggered collection layouts and reduced-motion-aware micro-interactions. Product photos retain their original colours.

The interactive room studio is available on Home and Interiors. It lazily loads Three.js near the viewport and renders on demand. Visitors can search and change all 42 catalogue wallpaper designs, upholstery tones and floor finishes and rotate/zoom the conceptual room. Their chosen look is carried into the enquiry form. Devices without functional WebGL receive a room-image fallback. The model is illustrative, not a dimensional or exact product configurator.

The service ribbon scrolls seamlessly and can be paused. It respects reduced-motion preferences. The room studio supports aspect-ratio-correct whole-artwork wallpaper tiling with three repeat scales (a narrow trim may remain for non-matching proportions; no cropping or stretching), procedural curtain and furniture geometry, generated textile and wood-grain textures, PBR materials, instanced floorboards/rug fringe/foliage, static soft shadow maps, optional depth-of-field post-processing, emissive lamp lighting with a warm-glow mode and a scroll-entry animation. Render updates are demand-driven; depth of field is optional for device performance.

Run `node tests/wallpaper-fit.test.mjs` to verify the wallpaper sizing calculations.
