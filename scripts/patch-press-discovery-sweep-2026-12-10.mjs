// Weekly press-coverage scan, 2026-12-10.
//
// Additions: found via each artist's own site/gallery press pages first,
// then broad web search, cross-checked against the live artist records to
// avoid duplicates, and verified by fetching the source page. The four
// Somya Satsangi entries (Patriot/Devdiscourse x2/The Wire) all cover the
// same "Entrapped" show announcement and read as one PTI release syndicated
// across outlets rather than four independent reviews — kept as separate
// entries since each is a distinct, live, legitimate outlet, matching how
// the site already records multi-outlet pickups of the same event (e.g.
// the "Between Worlds" show across several artists).
//
// Removals: entries whose URLs are now confirmed dead (404, or DNS no
// longer resolving) rather than merely bot-blocked. Left alone: Sunday
// Guardian's Artix 4.0 piece for Parnika Mittal (article content is fine;
// only the page footer has injected spam — not dead) and London Post for
// Lydia Hamblet (blocked by a bot-check wall, not confirmed dead).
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

const e = (key, title, publication, date, url) => ({
  _key: key,
  _type: "pressEntry",
  title,
  publication,
  ...(date ? { date } : {}),
  url,
});

const additions = {
  "artist-lydia-hamblet": [
    e(
      "lh07",
      "“BVLGARI x MeSo Ventures presents Lydia Hamblet: Colours, Jewels & Art in Harmony”",
      "Blowout Magazine",
      "2025-10-13",
      "https://www.blowoutmagazine.com/blowout-art/2025/10/13/bvlgari-x-meso-ventures-colours-jewels-art-in-harmony"
    ),
    e(
      "lh08",
      "“Studio Visit: Inside the Vibrant World of Lydia Hamblet”",
      "Blowout Magazine",
      "2025-10-13",
      "https://www.blowoutmagazine.com/blowout-art/studio-visit-with-lydia-hamblet-painting-joy-and-light"
    ),
    e(
      "lh09",
      "“Pictorum Gallery to open a solo show by Lydia Hamblet this September”",
      "ArtDaily",
      "2023-08-23",
      "https://artdaily.com/news/161535/Pictorum-Gallery-to-open-a-solo-show-by-Lydia-Hamblet-this-September"
    ),
  ],
  "artist-osman-yousefzada": [
    e(
      "oy-bas1",
      "Ben Luke, “The Big Review: British Art Show 10, A Chorus of Strangers”",
      "The Art Newspaper",
      "2026-12-04",
      "https://www.theartnewspaper.com/2026/12/04/the-big-review-british-art-show-10-a-chorus-of-strangers"
    ),
    e(
      "oy-bas2",
      "Gareth Harris, “British Art Show: exhibiting UK's most exciting art in past five years, announces line-up for tenth edition”",
      "The Art Newspaper",
      "2026-04-20",
      "https://www.theartnewspaper.com/2026/04/20/british-art-showexhibiting-uks-most-exciting-art-in-past-five-yearsannounces-line-up-for-tenth-edition"
    ),
    e(
      "oy-bas3",
      "Amah-Rose Abrams, “Ekow Eshun's British Art Show, set to travel around the country, celebrates different ways of being”",
      "Wallpaper*",
      "2026-10-07",
      "https://www.wallpaper.com/art/exhibitions-shows/ekow-eshun-curates-british-art-show-10-review"
    ),
  ],
  "artist-joya-mukerjee-logue": [
    e(
      "jml-meer",
      "“Your presence is requested”",
      "Meer",
      "2026-03-17",
      "https://www.meer.com/en/105522-your-presence-is-requested"
    ),
  ],
  "artist-conor-murgatroyd": [
    e(
      "cm21",
      "Catharina Cheung, “Tick Tock, Tick Tock, Tick Tock”",
      "Time Out Hong Kong",
      "2024-07-26",
      "https://www.timeout.com/hong-kong/art/tick-tock-tick-tock-tick-tock"
    ),
  ],
  "artist-jessie-makinson": [
    e(
      "jm-dateagle",
      "“Studio Visit with artist Jessie Makinson”",
      "Dateagle Art",
      null,
      "https://dateagle.art/?p=6653"
    ),
  ],
  "artist-tallulah-hutson": [
    e(
      "th-cth",
      "“NPG's Annual Portrait Award: Inside The Shortlist (& How To See It)”",
      "Country & Town House",
      null,
      "https://www.countryandtownhouse.com/culture/npg-portrait-prize/"
    ),
  ],
  "somya-satsangi": [
    e(
      "ss-patriot",
      "“'Entrapped': Somya Satsangi's solo exhibition”",
      "The Patriot",
      "2026-04-12",
      "https://thepatriot.in/listicle/entrapped-somya-satsangis-solo-exhibition-83876/amp"
    ),
    e(
      "ss-dev1",
      "“Exploring Contradictions: The Symbolic Worlds of Somya Satsangi”",
      "Devdiscourse",
      "2026-04-08",
      "https://www.devdiscourse.com/article/entertainment/3866473-exploring-contradictions-the-symbolic-worlds-of-somya-satsangi"
    ),
    e(
      "ss-dev2",
      "“Exploring Inner Worlds: The Symbolic Art of Somya Satsangi”",
      "Devdiscourse",
      "2026-04-08",
      "https://www.devdiscourse.com/article/entertainment/3866457-exploring-inner-worlds-the-symbolic-art-of-somya-satsangi"
    ),
    e(
      "ss-wire",
      "“Entrapped - Exhibition of Paintings by Somya Satsangi at All India Fine Arts & Crafts Society, Delhi”",
      "The Wire (PTI)",
      "2026-04-08",
      "https://m.thewire.in/article/ptiprnews/entrapped-exhibition-of-paintings-by-somya-satsangi-at-all-india-fine-arts-crafts-society-delhi"
    ),
  ],
};

// Confirmed dead (404, or DNS no longer resolving) — removed rather than
// left pointing nowhere.
const removals = {
  "artist-conor-murgatroyd": ["cm05", "cm06", "cm07", "cm08", "cm15", "cm19"],
  "artist-jessie-makinson": ["pr19"],
  "artist-osman-yousefzada": ["oy-tvof"],
};

let added = 0;
for (const [id, entries] of Object.entries(additions)) {
  const current = await client.fetch(`*[_id == $id][0]{name, press}`, { id });
  const have = new Set((current.press || []).map((p) => p.url).filter(Boolean));
  const fresh = entries.filter((x) => !have.has(x.url));
  if (fresh.length === 0) {
    console.log(`${current.name}: nothing new to add`);
    continue;
  }
  const result = await client.patch(id).setIfMissing({ press: [] }).append("press", fresh).commit();
  added += fresh.length;
  console.log(`${current.name.padEnd(22)} +${String(fresh.length).padStart(2)} -> ${result.press.length} entries`);
}

let removed = 0;
for (const [id, keys] of Object.entries(removals)) {
  const paths = keys.map((k) => `press[_key=="${k}"]`);
  const result = await client.patch(id).unset(paths).commit();
  removed += keys.length;
  console.log(`${result.name || id}: removed ${keys.length} dead link(s) -> ${result.press.length} entries remain`);
}

console.log(`\nDone: ${added} new press entries added, ${removed} dead links removed.`);
