import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { ArtworkCard } from "@/components/cards/artwork-card";
import { EmptyState } from "@/components/ui/empty-state";
import { getArtworksByArtistName } from "@/lib/artworks";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 120;

// Hang order as installed, not the sheet's row order.
const WORK_ORDER = [
  "Dust and Ochre",
  "Unsteady footsteps at 4:40pm",
  "Air intake",
  "Overexposure",
  "1:15pm air",
];

export const metadata: Metadata = pageMetadata({
  title: "Mary Pye — Selected Works",
  description:
    "A selection of works by Mary Pye, the painter whose meditative, layered surfaces are shaped by stillness and sustained attention.",
  path: "/mary-pye-works",
});

export default async function MaryPyeWorksPage() {
  const works = await getArtworksByArtistName("Mary Pye").catch(() => []);
  const ordered = WORK_ORDER.map((title) => works.find((w) => w.title === title)).filter(
    (w): w is NonNullable<typeof w> => Boolean(w)
  );

  return (
    <div className="py-16">
      <Container>
        <p className="eyebrow mb-4">Mary Pye</p>
        <h1 className="font-serif text-4xl italic font-light text-ink sm:text-5xl">
          Selected Works
        </h1>
        <p className="mt-6 max-w-xl font-sans text-sm font-light leading-relaxed text-ink/70">
          Mary Pye (b. 2001; Manchester, UK) is a painter whose meditative,
          layered works are shaped by stillness and sustained attention.
          Working through a slow rhythm of deposition and erosion, she builds
          surfaces through repeated gestures—laying down pigment, shifting it,
          withdrawing it, and allowing it to settle over time. Each painting
          becomes a form of quiet listening: to what arrives, what lingers,
          and what chooses to remain unseen.
        </p>
        <Button href="/artists/mary-pye" variant="text" className="mt-4">
          More about the artist
        </Button>

        <div className="mt-16 border-t border-mist pt-16">
          {ordered.length > 0 ? (
            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {ordered.map((artwork) => (
                <ArtworkCard key={artwork.slug} artwork={artwork} />
              ))}
            </div>
          ) : (
            <EmptyState>No works currently listed.</EmptyState>
          )}
        </div>
      </Container>
    </div>
  );
}
