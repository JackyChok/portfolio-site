# Jacky Chok

My personal site: who I am, what I've built, and the photos I take.

One page, built with Next.js, TypeScript and plain CSS.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Where things live

- `content/` holds every word on the page. Change the wording there.
- `components/` and `styles/` are the sections and how they look.
- `public/photos/` holds the photos, with small copies in `public/thumbs/`.

## Add a photo

```bash
node scripts/add-photo.mjs path/to/picture.jpg a-short-name
```

This saves a web-sized copy with the location and camera data removed, plus a small copy for the gallery. Then add one line for it in `content/posts.ts`.

## Check it

```bash
npm test
npm run e2e
```

`npm test` runs the unit tests. `npm run e2e` builds the site and clicks through it in a real browser, at laptop and phone size.
