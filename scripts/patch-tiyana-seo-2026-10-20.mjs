// Tiyana Mitchell search recovery, 20 Oct 2026.
//
// Search Console (1 Apr – 18 Oct 2026): "tiyana mitchell" had 105 impressions
// at position 4.7 and zero clicks. Google is still serving the old Squarespace
// page (www.mesoventures.com/tiyana-mitchell, last crawled 3 Aug, before the
// redirect existed), and the new /artists/tiyana-mitchell is "unknown to
// Google" despite being in the sitemap.
//
// This script:
//   1. Gives the artist page its own search title and description (needs the
//      artist `seo` field added in schemaTypes/artist.ts; Sanity accepts the
//      write either way, the site only reads it once that code is deployed).
//   2. Makes sure both Tiyana magazine articles list her under
//      relatedArtists, which drives the "Related Artists" link on the
//      article and the new "In MeSo Mag" section on her artist page.
//
// Safe to re-run: the SEO fields are overwritten with the same values and the
// artist reference is only added when it is missing.
import { createClient } from "@sanity/client";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

if (!process.env.SANITY_API_TOKEN) {
  const envPath = path.join(__dirname, "..", ".env.local");
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
      const match = line.match(/^SANITY_API_TOKEN=(.+)$/);
      if (match) process.env.SANITY_API_TOKEN = match[1].trim();
    }
  }
}

const token = process.env.SANITY_API_TOKEN;
if (!token) {
  console.error("Missing SANITY_API_TOKEN. Set it in .env.local and re-run.");
  process.exit(1);
}

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "jncu3emy",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2025-01-01",
  token,
  useCdn: false,
});

const ARTIST_ID = "artist-tiyana-mitchell";
const BRAND_SUFFIX = " — MeSo Ventures".length;

const metaTitle = "Tiyana Mitchell: Paintings from the Archive";
const metaDescription =
  "London-based American–Jordanian painter and RCA graduate working from her grandfather's photograph albums. Solo show What Light Remains at Bvlgari, 2026.";

const renderedTitle = metaTitle.length + BRAND_SUFFIX;
if (renderedTitle > 62) {
  console.error(`ABORT: title renders as ${renderedTitle} chars, over the display limit.`);
  process.exit(1);
}
if (metaDescription.length > 160) {
  console.error(`ABORT: description is ${metaDescription.length} chars, over 160.`);
  process.exit(1);
}

// 1. Artist SEO
const artist = await client.getDocument(ARTIST_ID);
if (!artist) {
  console.error(`ABORT: no published document with _id ${ARTIST_ID}.`);
  process.exit(1);
}
await client
  .patch(ARTIST_ID)
  .setIfMissing({ seo: {} })
  .set({ "seo.metaTitle": metaTitle, "seo.metaDescription": metaDescription })
  .commit();
console.log(`${ARTIST_ID}`);
console.log(`  title: "${metaTitle}" -> renders ${renderedTitle} chars`);
console.log(`  desc:  ${metaDescription.length} chars\n`);

// 2. Link the magazine articles to her
const ARTICLE_SLUGS = [
  "tiyana-mitchell-archival-painting-family-memory",
  "meso-ventures-and-bulgari-present-what-light-remains-tiyana-mitchell",
];

const articles = await client.fetch(
  `*[_type == "article" && slug.current in $slugs && !(_id in path("drafts.**"))]{
     _id, "slug": slug.current, "refs": relatedArtists[]._ref
   }`,
  { slugs: ARTICLE_SLUGS }
);

for (const slug of ARTICLE_SLUGS) {
  const doc = articles.find((a) => a.slug === slug);
  if (!doc) {
    console.warn(`WARN: no published article with slug ${slug} — skipped.`);
    continue;
  }
  if ((doc.refs || []).includes(ARTIST_ID)) {
    console.log(`${doc._id}: already lists Tiyana Mitchell`);
    continue;
  }
  await client
    .patch(doc._id)
    .setIfMissing({ relatedArtists: [] })
    .append("relatedArtists", [
      { _type: "reference", _ref: ARTIST_ID, _key: `tiyana-${Date.now()}` },
    ])
    .commit();
  console.log(`${doc._id}: added Tiyana Mitchell to related artists`);
}

console.log(
  "\nNext: deploy the code changes, then in Search Console request indexing for" +
    "\n  https://mesoventures.com/artists/tiyana-mitchell" +
    "\n  https://www.mesoventures.com/tiyana-mitchell (so Google sees the redirect)"
);
