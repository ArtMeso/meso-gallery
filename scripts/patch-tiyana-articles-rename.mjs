// Tiyana Mitchell -> Tiyana Abdelhadi Mitchell in her two MeSo Mag articles,
// 2026-12-23. Scope per Eirini: replace every full "Tiyana Mitchell" mention
// (titles, interview labels, byline, excerpt, alt text) but leave bare
// "Mitchell" surname-only references in the prose untouched — a plain
// substring replace does exactly that, since it never matches "Mitchell"
// unless preceded by "Tiyana ".
//
// seo.metaTitle is left alone on both articles: adding "Abdelhadi" pushes
// both past the ~62-char rendered-title budget used elsewhere on this site
// (same reasoning as the artist page's own metaTitle).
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

const OLD_NAME = "Tiyana Mitchell";
const NEW_NAME = "Tiyana Abdelhadi Mitchell";
const swap = (s) => (s ? s.split(OLD_NAME).join(NEW_NAME) : s);

const SLUGS = [
  "tiyana-mitchell-archival-painting-family-memory",
  "meso-ventures-and-bulgari-present-what-light-remains-tiyana-mitchell",
];

const articles = await client.fetch(
  `*[_type == "article" && slug.current in $slugs && !(_id in path("drafts.**"))]{
     _id, title, excerpt, body, seo, featuredImage
   }`,
  { slugs: SLUGS }
);

if (articles.length !== SLUGS.length) {
  console.error(`ABORT: expected ${SLUGS.length} published articles, found ${articles.length}`);
  process.exit(1);
}

for (const article of articles) {
  const newBody = (article.body || []).map((block) => {
    if (block._type !== "block") return block;
    return {
      ...block,
      children: block.children.map((child) =>
        child._type === "span" ? { ...child, text: swap(child.text) } : child
      ),
    };
  });

  const newMetaDescription = swap(article.seo?.metaDescription);
  if (newMetaDescription && newMetaDescription.length > 160) {
    console.error(`ABORT ${article._id}: metaDescription would be ${newMetaDescription.length} chars.`);
    process.exit(1);
  }

  const patch = client
    .patch(article._id)
    .set({
      title: swap(article.title),
      excerpt: swap(article.excerpt),
      body: newBody,
    });

  if (newMetaDescription) patch.set({ "seo.metaDescription": newMetaDescription });
  if (article.featuredImage?.alt) {
    patch.set({ "featuredImage.alt": swap(article.featuredImage.alt) });
  }

  await patch.commit();
  console.log(`${article._id}: renamed (metaTitle kept as "${article.seo?.metaTitle}")`);
}
