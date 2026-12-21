import type { Metadata } from "next";
import Image from "next/image";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { ArtworkCard } from "@/components/cards/artwork-card";
import { EmptyState } from "@/components/ui/empty-state";
import { getArtworksByArtistName } from "@/lib/artworks";
import { pageMetadata } from "@/lib/seo";
import { sanityFetch } from "@/sanity/fetch";
import { artistBySlugQuery } from "@/sanity/queries";
import type { ArtistFull } from "@/sanity/types";
import { sortByYearField, sortCvLines } from "@/lib/cv-sort";

export const revalidate = 120;

// Hang order as installed (first 5, per the install videos), then the
// remaining Carried Ground works in catalogue order.
const WORK_ORDER = [
  "Dust and Ochre",
  "Unsteady footsteps at 4:40pm",
  "Air intake",
  "Overexposure",
  "1:15pm air",
  "An erratic rhythm",
  "6:03am senses",
];

export const metadata: Metadata = pageMetadata({
  title: "Mary Pye — Selected Works",
  description:
    "A selection of works by Mary Pye, made during the FAACII Artist Residency India 2026 between Abode Bombay and Abode Jaipur.",
  path: "/mary-pye-works",
});

export default async function MaryPyeWorksPage() {
  const [works, artist] = await Promise.all([
    getArtworksByArtistName("Mary Pye").catch(() => []),
    sanityFetch<ArtistFull | null>({
      query: artistBySlugQuery,
      params: { slug: "mary-pye" },
    }).catch(() => null),
  ]);

  const ordered = WORK_ORDER.map((title) => works.find((w) => w.title === title)).filter(
    (w): w is NonNullable<typeof w> => Boolean(w)
  );

  return (
    <div className="py-16">
      <Container>
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:items-start">
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-card">
            <Image
              src="/images/mary-pye-studio-portrait.jpg"
              alt="Mary Pye in her studio"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="eyebrow mb-4">Mary Pye</p>
            <h1 className="font-serif text-4xl italic font-light text-ink sm:text-5xl">
              Selected Works
            </h1>
            <p className="mt-6 max-w-xl font-sans text-sm font-light leading-relaxed text-ink/70">
              Mary Pye (b. 2001; Manchester, UK) is a painter whose
              meditative, layered works are shaped by stillness and sustained
              attention. Working through a slow rhythm of deposition and
              erosion, she builds surfaces through repeated gestures—laying
              down pigment, shifting it, withdrawing it, and allowing it to
              settle over time. Each painting becomes a form of quiet
              listening: to what arrives, what lingers, and what chooses to
              remain unseen.
            </p>
            <p className="mt-4 max-w-xl font-sans text-sm font-light leading-relaxed text-ink/70">
              This body of work was made during the FAACII Artist Residency
              India 2026, the five-week residency run between Abode Bombay in
              Colaba, Mumbai, and Abode Jaipur.
            </p>
            <Button href="/artists/mary-pye" variant="text" className="mt-4">
              More about the artist
            </Button>
          </div>
        </div>

        {artist?.education && artist.education.length > 0 ? (
          <div className="mt-16 border-t border-mist pt-16">
            <p className="eyebrow mb-3">Education</p>
            <ul className="space-y-1 font-sans text-sm font-light text-ink/70">
              {sortCvLines(artist.education).map((entry) => (
                <li key={entry}>{entry}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {artist?.collections && artist.collections.length > 0 ? (
          <div className="mt-10">
            <p className="eyebrow mb-3">Collections</p>
            <ul className="space-y-1 font-sans text-sm font-light text-ink/70">
              {sortCvLines(artist.collections).map((entry) => (
                <li key={entry}>{entry}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {artist?.exhibitions && artist.exhibitions.length > 0 ? (
          <div className="mt-10">
            <p className="eyebrow mb-3">Exhibition History</p>
            {(
              [
                ["Solo", "Solo Shows"],
                ["Group", "Group Shows"],
              ] as const
            ).map(([type, heading]) => {
              const entries = sortByYearField(
                artist.exhibitions!.filter((entry) => entry.type === type)
              );
              if (entries.length === 0) return null;
              return (
                <div key={type} className="mb-8 last:mb-0">
                  <p className="mb-2 font-sans text-xs font-light uppercase tracking-widest text-stone">
                    {heading}
                  </p>
                  <ul className="space-y-3 font-sans text-sm font-light text-ink/70">
                    {entries.map((entry, i) => (
                      <li key={i} className="flex gap-4">
                        <span className="w-16 shrink-0 text-stone">{entry.year}</span>
                        <span>
                          {entry.title}
                          {entry.venue ? `, ${entry.venue}` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
            {(() => {
              const untyped = sortByYearField(
                artist.exhibitions!.filter(
                  (entry) => entry.type !== "Solo" && entry.type !== "Group"
                )
              );
              if (untyped.length === 0) return null;
              return (
                <div className="mb-8 last:mb-0">
                  <ul className="space-y-3 font-sans text-sm font-light text-ink/70">
                    {untyped.map((entry, i) => (
                      <li key={i} className="flex gap-4">
                        <span className="w-16 shrink-0 text-stone">{entry.year}</span>
                        <span>
                          {entry.title}
                          {entry.venue ? `, ${entry.venue}` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })()}
          </div>
        ) : null}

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
