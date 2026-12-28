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
