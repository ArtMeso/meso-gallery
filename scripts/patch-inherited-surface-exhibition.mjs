// Adds "The Inherited Surface" (opened 10 Oct 2026, The Progressive Art
// Gallery, Dubai — organised by MeSo Ventures) to the exhibition history of
// its five participating artists.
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

const ENTRY = {
  year: "2026",
  title: "The Inherited Surface",
  venue: "MeSo Ventures, Dubai, UAE",
  type: "Group",
};

const ARTIST_IDS = [
  "artist-parnika-mittal",
  "artist-conor-murgatroyd",
  "artist-tiyana-mitchell",
  "artist-mary-pye",
  "somya-satsangi",
];

for (const id of ARTIST_IDS) {
  const current = await client.fetch(`*[_id == $id][0]{name, exhibitions}`, { id });
  if (!current) {
    console.log(`${id}: not found, skipping`);
    continue;
  }
  if ((current.exhibitions || []).some((e) => e.title === ENTRY.title)) {
    console.log(`${current.name}: "The Inherited Surface" already present, skipping`);
    continue;
  }
  const result = await client
    .patch(id)
    .setIfMissing({ exhibitions: [] })
    .append("exhibitions", [{ ...ENTRY, _key: `inherited-surface-2026` }])
    .commit();
  console.log(`${current.name}: added (${result.exhibitions.length} exhibitions total)`);
}
