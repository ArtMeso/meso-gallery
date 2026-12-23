// Tiyana Mitchell -> Tiyana Abdelhadi Mitchell, 2026-12-23.
//
// Updates the artist document's display name and the two places her full
// name appears verbatim (bio span, opening of practice statement), and adds
// the new NASO Art Journal piece to her press.
//
// Scope deliberately narrow: only exact "Tiyana Mitchell" matches are
// replaced. Bare "Mitchell" (used as a surname-only reference throughout her
// two MeSo Mag articles and elsewhere in the practice statement) is left
// untouched pending a decision on whether those should change too — see the
// chat for that open question. The artist `slug` ("tiyana-mitchell") and
// `seo.metaTitle` are also left untouched: changing the slug would break the
// just-requested Search Console indexing, and the longer name does not fit
// the metaTitle's ~62-char display budget.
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
const OLD_NAME = "Tiyana Mitchell";
const NEW_NAME = "Tiyana Abdelhadi Mitchell";

const artist = await client.fetch(`*[_id == $id][0]{name, bio, practice, press}`, { id: ARTIST_ID });
if (!artist) {
  console.error(`ABORT: no document ${ARTIST_ID}`);
  process.exit(1);
}

const NASO_URL =
  "https://www.nasoartjournal.com/guest-voices-26/tiyana-abdelhadi-mitchell-how-family-archives-shape-her-practice";
const alreadyHasNaso = (artist.press || []).some((p) => p.url === NASO_URL);

if (artist.name !== OLD_NAME) {
  console.warn(`WARN: name field is "${artist.name}", not the expected "${OLD_NAME}" — check before re-running.`);
}

const newBio = (artist.bio || []).map((block) => {
  if (block._type !== "block") return block;
  return {
    ...block,
    children: block.children.map((child) =>
      child._type === "span" && child.text.includes(OLD_NAME)
        ? { ...child, text: child.text.split(OLD_NAME).join(NEW_NAME) }
        : child
    ),
  };
});

const newPractice = (artist.practice || "").split(OLD_NAME).join(NEW_NAME);

let patch = client.patch(ARTIST_ID).set({ name: NEW_NAME, bio: newBio, practice: newPractice });
if (!alreadyHasNaso) {
  patch = patch.setIfMissing({ press: [] }).append("press", [
    {
      _key: "tm-naso",
      _type: "pressEntry",
      title: "Tiyana Abdelhadi Mitchell: How Family Archives Shape Her Practice",
      publication: "NASO Art Journal",
      date: "2026-12-22",
      url: NASO_URL,
    },
  ]);
}
await patch.commit();

console.log(
  `${ARTIST_ID}: name -> "${NEW_NAME}", bio/practice updated` +
    (alreadyHasNaso ? ", NASO entry already present." : ", NASO press entry added.")
);
