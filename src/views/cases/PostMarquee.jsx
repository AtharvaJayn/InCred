import { ArrowUpRight, BarChart3, FileText } from "lucide-react";
import { cases } from "./caseData";

// Phones only (16 Nov 2026), on request: on the home page #5, the case-studies board is replaced on phones by this
// strip of real post screenshots from every case study, running right to left on its own, in the style of the
// "Evidence" strip on each case-study page (CaseDetail.jsx). Each card opens its case study. Desktop and tablets keep
// the board (Showcase.jsx). Pressing on the strip pauses it; under reduced motion it is a normal swipeable row.
const POSTS = cases.flatMap((c) =>
  (c.posts || []).filter((p) => p.image).map((p) => ({ ...p, slug: c.slug })),
);
const ANALYTICS = /analytics|performance|growth|evidence|reach|inbound|impressions/i;

function PostCard({ post, n, dup }) {
  const analytics = ANALYTICS.test(post.title);
  return (
    <a
      href={`#case-study/${post.slug}`}
      tabIndex={dup ? -1 : undefined}
      className="flex w-[74vw] max-w-[300px] shrink-0 flex-col overflow-hidden rounded-[22px] border border-[var(--accent-deep)]/12 bg-white shadow-[0_12px_30px_color-mix(in_oklch,var(--accent-deep)_7%,transparent)]"
    >
      <span className="flex items-center gap-2 border-b border-[var(--accent-deep)]/10 px-4 py-2.5">
        <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[11px] font-extrabold text-[var(--accent)]">
          {String(n).padStart(2, "0")}
        </span>
        <span className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[.14em] text-[var(--accent)]">
          {analytics ? <BarChart3 size={11} /> : <FileText size={11} />}
          {analytics ? "Performance evidence" : "Editorial post"}
        </span>
      </span>
      <span className="block aspect-[4/3] w-full overflow-hidden border-b border-[var(--accent-deep)]/10 bg-[var(--accent-soft)]">
        <img src={post.image} alt="" loading="lazy" className="h-full w-full object-contain" />
      </span>
      <span className="flex flex-1 items-start justify-between gap-3 p-4">
        <span className="min-w-0">
          <span className="block font-display text-[1.05rem] font-medium leading-snug tracking-[-.02em] text-[var(--accent-deep)]">
            {post.title}
          </span>
          <span className="mt-1 line-clamp-2 block text-[13px] leading-5 text-[var(--muted)]">{post.caption}</span>
        </span>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-deep)]">
          <ArrowUpRight size={15} />
        </span>
      </span>
    </a>
  );
}

export default function PostMarquee() {
  // two copies back to back, so moving the track by half its width loops without a jump
  const track = [...POSTS, ...POSTS];
  return (
    <section aria-label="Posts from our case studies" className="relative overflow-hidden bg-[var(--accent-soft)] pb-12 pt-6 sm:hidden">
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[var(--accent-soft)] to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[var(--accent-soft)] to-transparent" />
      <div className="csx-marquee flex w-max gap-4 px-2 py-2">
        {track.map((post, i) => (
          <div key={i} aria-hidden={i >= POSTS.length || undefined} className="contents">
            <PostCard post={post} n={(i % POSTS.length) + 1} dup={i >= POSTS.length} />
          </div>
        ))}
      </div>
    </section>
  );
}
