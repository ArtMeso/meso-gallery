// Uploads the 7 Mary Pye "Carried Ground" artwork images (extracted from the
// catalogue PDF) to Sanity as image assets, so the Artworks sheet can point
// at stable public CDN URLs. Prints a JSON map of MP number -> asset URL.
//
// Usage: node scripts/upload-mary-pye-carried-ground-images.mjs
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

const SCRATCH =
  "C:/Users/MESOVE~1/AppData/Local/Temp/claude/C--Users-Meso-ventures-projects-meso-ventures/208c4e82-694a-42c5-86c4-923955d3807d/scratchpad/marypye";

const IMAGES = {
  "MP 2601": { file: "MP2601_overexposure.png", slug: "mary-pye-overexposure" },
  "MP 2602": { file: "MP2602_air_intake.png", slug: "mary-pye-air-intake" },
  "MP 2604": { file: "MP2604_erratic_rhythm.png", slug: "mary-pye-an-erratic-rhythm" },
  "MP 2605": {
    file: "MP2605_unsteady_footsteps.png",
    slug: "mary-pye-unsteady-footsteps-at-4-40pm",
  },
  "MP 2606": { file: "MP2606_603am_senses.png", slug: "mary-pye-6-03am-senses" },
  "MP 2607": { file: "MP2607_115pm_air.png", slug: "mary-pye-1-15pm-air" },
  "MP 2608": { file: "MP2608_dust_and_ochre.png", slug: "mary-pye-dust-and-ochre" },
};

const results = {};
for (const [mpNumber, meta] of Object.entries(IMAGES)) {
  const src = path.join(SCRATCH, meta.file);
  if (!fs.existsSync(src)) {
    console.error(`Missing ${src}`);
    process.exit(1);
  }
  const asset = await client.assets.upload("image", fs.createReadStream(src), {
    filename: meta.file,
  });
  results[mpNumber] = { url: asset.url, slug: meta.slug, assetId: asset._id };
  console.log(`${mpNumber}: ${asset.url}`);
}

fs.writeFileSync(
  path.join(SCRATCH, "uploaded-image-urls.json"),
  JSON.stringify(results, null, 2)
);
console.log("\nWritten to uploaded-image-urls.json");
