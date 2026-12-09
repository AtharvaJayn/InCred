import { useState } from "react";
import { ArrowUpRight, BarChart3, FileText } from "lucide-react";
import { cases } from "./caseData";
import "./cases.css";

// Scrolling strip of real post & analytics screenshots from every case study.
// Shown on Home right after "Try us" (both PC & mobile).
const POSTS = cases.flatMap((c) =>
  (c.posts || [])
    .filter((p) => p.image)
    .map((p) => ({
      ...p,
      slug: c.slug,
      client: c.client,
    }))
);

const ANALYTICS =
  /analytics|performance|growth|evidence|reach|inbound|impressions/i;

function PostCard({ post, n, dup }) {
  const analytics = ANALYTICS.test(post.title);

  return (
    <a
      href={`#case-study/${post.slug}`}
      tabIndex={dup ? -1 : undefined}
      className="group relative flex w-[80vw] max-w-[310px] shrink-0 flex-col overflow-hidden rounded-[22px] border border-[var(--accent-deep)]/12 bg-white shadow-[0_10px_28px_color-mix(in_oklch,var(--accent-deep)_7%,transparent)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[var(--accent)]/45 hover:shadow-[0_22px_48px_color-mix(in_oklch,var(--accent-deep)_15%,transparent)] active:scale-[0.985] sm:w-[335px] sm:max-w-none md:w-[365px]"
    >
      {/* Top accent hairline: warm gold for performance proof, brand navy for editorial posts */}
      <span
        aria-hidden="true"
        className={`block h-[3px] w-full ${
          analytics
            ? "bg-gradient-to-r from-[var(--pop)] via-[var(--gold)] to-[var(--pop-ink)]"
            : "bg-gradient-to-r from-[var(--accent-deep)] via-[var(--accent)] to-[var(--accent-tint)]"
        }`}
      />

      {/* Card meta header */}
      <span className="flex items-center justify-between gap-2 px-4 pb-2.5 pt-3.5">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[.12em] ${
            analytics
              ? "bg-[var(--pop-soft)] text-[var(--pop-ink)]"
              : "bg-[var(--accent-soft)] text-[var(--accent)]"
          }`}
        >
          {analytics ? <BarChart3 size={11} /> : <FileText size={11} />}
          {analytics ? "Performance Proof" : "Editorial Post"}
        </span>

        <span className="truncate font-mono text-[11px] font-bold text-[var(--muted)]">
          {String(n).padStart(2, "0")} · {post.client}
        </span>
      </span>

      {/* Framed screenshot stage (16:10, uncropped) */}
      <span className="mx-3.5 block overflow-hidden rounded-[14px] border border-[var(--accent-deep)]/10 bg-gradient-to-br from-[var(--accent-soft)]/70 via-[var(--bg)] to-[var(--pop-soft)]/45 p-2">
        <span className="block aspect-[16/10] w-full overflow-hidden rounded-[10px] bg-white shadow-[0_2px_10px_color-mix(in_oklch,var(--accent-deep)_6%,transparent)]">
          <img
            src={post.image}
            alt={dup ? "" : post.title}
            loading="lazy"
            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </span>
      </span>

      {/* Title, concise caption & action footer */}
      <span className="flex flex-1 flex-col justify-between px-4 pb-4 pt-3.5">
        <span>
          <span className="block font-display text-[1.15rem] font-semibold leading-snug tracking-[-.025em] text-[var(--accent-deep)] transition-colors group-hover:text-[var(--accent)] md:text-[1.22rem]">
            {post.title}
          </span>
          <span className="mt-1.5 line-clamp-2 block text-[13.5px] leading-[1.5] text-[var(--muted)] md:text-[14px]">
            {post.caption}
          </span>
        </span>

        <span className="mt-4 flex items-center justify-between border-t border-[var(--accent-deep)]/10 pt-3">
          <span className="text-[11px] font-extrabold uppercase tracking-[.14em] text-[var(--accent)] transition-colors group-hover:text-[var(--accent-deep)]">
            Read case study
          </span>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-deep)] transition-all duration-300 group-hover:bg-[var(--accent-deep)] group-hover:text-white">
            <ArrowUpRight
              size={15}
              className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </span>
        </span>
      </span>
    </a>
  );
}

export default function PostMarquee() {
  const [isPaused, setIsPaused] = useState(false);

  // Duplicate track so shifting by -50% loops seamlessly
  const track = [...POSTS, ...POSTS];

  return (
    <div className="csx">
      <section
        aria-label="Selected client posts and campaign proof"
        className="relative overflow-hidden bg-[var(--bg)] py-12 md:py-16"
      >
        {/* Section Heading */}
        <div className="mx-auto max-w-[1200px] px-5 md:px-10">
          <p className="text-xs font-extrabold uppercase tracking-[.22em] text-[var(--pop-ink)]">
            Proof in the feed
          </p>
          <h2
            className="mt-2 text-[1.9rem] font-normal leading-[1.12] tracking-[-.03em] text-[var(--ink)] sm:text-[2.25rem] md:text-[2.6rem]"
            style={{ fontFamily: "var(--serif)" }}
          >
            Posts that turned expertise into inbound.
          </h2>
        </div>

        {/* Full-bleed horizontal scrolling track */}
        <div
          className="relative mt-7 md:mt-9"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
          onTouchCancel={() => setIsPaused(false)}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[var(--bg)] to-transparent md:w-28"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[var(--bg)] to-transparent md:w-28"
          />

          <div
            className="csx-marquee flex w-max gap-4 px-3 py-3 md:gap-5"
            style={{ animationPlayState: isPaused ? "paused" : "running" }}
          >
            {track.map((post, i) => (
              <div
                key={`${post.slug}-${i}`}
                aria-hidden={i >= POSTS.length || undefined}
                className="contents"
              >
                <PostCard
                  post={post}
                  n={(i % POSTS.length) + 1}
                  dup={i >= POSTS.length}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}