// Ported from CaseStudy.jsx with hash links and site colour tokens preserved.
import { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useInView,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  TrendingUp,
  Maximize2,
  X,
  BarChart3,
  Lock,
} from "lucide-react";
import { cases } from "./caseData";
import CTA from "./CTA";
import RadialRevealWord from "./RadialRevealWord";

const EASE = [0.22, 1, 0.36, 1];

const SECTIONS = [
  { id: "cs-client", num: "01", label: "The client" },
  { id: "cs-evidence", num: "02", label: "Evidence" },
  { id: "cs-challenge", num: "03", label: "Challenges" },
  { id: "cs-approach", num: "04", label: "Our approach" },
  { id: "cs-results", num: "05", label: "Results" },
  { id: "cs-comparison", num: "06", label: "Before & after" },
];

// Automatically treats Case 01, 05, and 06 (or any case with confidential: true) as confidential
const CONFIDENTIAL_SLUGS = new Set([
  "kamal-financial-expertise",
  "chirag-transfer-pricing",
  "deepak-educator-recruiter",
  "finance-leader-personal-brand",
  "transfer-pricing-specialist",
  "ca-educator-recruiter",
]);

function isCaseConfidential(caseItem) {
  if (!caseItem) return false;
  return Boolean(
    caseItem.confidential ||
      CONFIDENTIAL_SLUGS.has(caseItem.slug) ||
      ["CASE STUDY 01", "CASE STUDY 05", "CASE STUDY 06"].includes(caseItem.id)
  );
}

/* -------------------------------------------------------------------------- */
/* CONCISE EVIDENCE DESCRIPTION FORMATTER                                     */
/* -------------------------------------------------------------------------- */
const CONCISE_CAPTION_MAP = {
  "Letter to Daughter series post":
    "Thought-leadership post simplifying salary structures.",
  "470K+ Impressions in 90 Days":
    "470,899 impressions — a 1,225% increase over 90 days.",
  "A Life-Changing Experience":
    "Personal perspective post on resilience and priorities.",
  "Top-Performing LinkedIn Content":
    "High-performing post driving wide audience reach.",
  "Turning Connections Into Conversations":
    "Targeted LinkedIn outreach sparking qualified conversations.",
  "From Interest to Commitment":
    "Follow-up conversation converting interest into a booking.",
  "The Story Behind the Venture":
    "Founder story introducing the retreat venture.",
  "The Power of Thoughtful Storytelling":
    "Client feedback highlighting the impact of storytelling.",
  "From First Post to 51K+ Impressions":
    "First LinkedIn post reaching 51,764 impressions in one month.",
  "Tata's Data Centre Legacy: Ahead of Its Time":
    "Research-led narrative on India's data-centre infrastructure.",
  "Client Appreciation That Speaks Volumes":
    "Client feedback on strategic outreach and engagement.",
  "Turning Outreach Into Opportunities":
    "Networking outreach building senior industry relationships.",
  "From Fintech to Founder":
    "Career transition story resonating across her network.",
  "Celebrating the Next Revenue Milestone":
    "Business growth milestone post driving peer engagement.",
  "Beyond Content: Building a Personal Brand":
    "Client feedback on authentic voice and brand consistency.",
  "Where the LinkedIn Journey Began":
    "Milestone post highlighting new professional opportunities.",
  "When Global Tax Policy Takes a New Turn":
    "Timely breakdown of international tax developments.",
  "A Niche Isn't a Career Limitation":
    "Perspective post on growth within specialised tax domains.",
  "From Corporate Expertise to Independent Practice":
    "Entrepreneurial journey building an independent global practice.",
  "Transfer Pricing in Times of Geopolitical Uncertainty":
    "Accessible analysis of geopolitical risks in transfer pricing.",
  "Viral post within 1 month of engagement":
    "Standout career story generating high engagement in month one.",
  "Beyond the Books: Teaching Ethics Through Stories":
    "Thought leadership on professional ethics and mentorship.",
  "Beyond the CA Degree: Exploring Career Possibilities":
    "Career guidance post exploring non-traditional CA pathways.",
  "The Journey Behind the CA Success Story":
    "Personal story of resilience across four CA Final attempts.",
};

function formatConciseCaption(title, rawCaption, variant = "post") {
  if (title && CONCISE_CAPTION_MAP[title]) {
    return CONCISE_CAPTION_MAP[title];
  }
  if (!rawCaption) {
    return variant === "analytics"
      ? "Campaign performance screenshot."
      : "Approved LinkedIn post screenshot.";
  }

  const cleaned = rawCaption
    .replace(/^Reference image placeholder\s*[—–-]\s*/i, "")
    .replace(/^Reference image\s*[—–-]\s*/i, "")
    .replace(/^add an?\s+/i, "")
    .replace(/^add the\s+/i, "")
    .trim();

  if (/approved linkedin post screenshot/i.test(cleaned)) {
    return "Approved LinkedIn post screenshot.";
  }
  if (
    /approved analytics screenshot|redacted analytics screenshot/i.test(cleaned)
  ) {
    return "Campaign performance screenshot.";
  }
  if (/approved post or carousel/i.test(cleaned)) {
    return "Approved post or carousel screenshot.";
  }
  if (/approved post or redacted conversation/i.test(cleaned)) {
    return "Approved outreach conversation screenshot.";
  }
  if (/approved post screenshot/i.test(cleaned)) {
    return "Approved LinkedIn post screenshot.";
  }

  const normalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  if (normalized.length <= 78) return normalized;

  const cut = normalized.slice(0, 75).replace(/\s+\S*$/, "");
  return `${cut}.`;
}

/* -------------------------------------------------------------------------- */
/* ENSURE MINIMUM 4 POSTS FOR THE INFINITE LOOP                               */
/* -------------------------------------------------------------------------- */
function getMinimumFourPosts(caseItem) {
  const basePosts = Array.isArray(caseItem.posts) ? [...caseItem.posts] : [];

  const fallbackPool = [
    {
      title: "Executive positioning pillar",
      caption: "Approved LinkedIn post screenshot.",
    },
    {
      title: `Campaign growth & reach (${caseItem.results?.[0]?.value || "KPI"})`,
      caption: "Campaign performance screenshot.",
    },
    {
      title: "Audience resonance & conversations",
      caption: "Approved post or comment thread.",
    },
    {
      title: `Inbound impact (${caseItem.results?.[1]?.value || "Growth"})`,
      caption: "Approved performance snapshot.",
    },
  ];

  let idx = 0;
  while (basePosts.length < 4) {
    basePosts.push(fallbackPool[idx % fallbackPool.length]);
    idx += 1;
  }

  return basePosts;
}

/* -------------------------------------------------------------------------- */
/* SMART HIGHLIGHTER FOR CLIENT BIO (Highlights key credentials & phrases)    */
/* -------------------------------------------------------------------------- */
const HIGHLIGHT_PHRASES = [
  "more than 25 years of professional experience",
  "Chartered Accountant turned career counsellor",
  "Chartered Accountancy",
  "Chartered Accountant",
  "MBA from INSEAD",
  "VP Finance across continents",
  "distinctive public voice",
  "professional credibility",
  "slowing down, rediscovering oneself",
  "yoga, Vipassana, meditation",
  "sound healing",
  "international retreats",
  "Bali, Nepal and Meghalaya",
  "data-centre infrastructure",
  "seasoned real estate entrepreneur",
  "data centre industry",
  "strategic connections",
  "very small follower base",
  "website, Google, SEO, Instagram",
  "Transfer Pricing and International Taxation",
  "professional experience, technical knowledge",
  "industry perspectives",
  "education and recruitment",
  "four CA Final attempts",
  "Deloitte",
  "London",
  "distinctive teaching style",
];

function HighlightedBio({ text }) {
  if (!text) return null;

  const escaped = HIGHLIGHT_PHRASES.map((p) =>
    p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );
  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) => {
        const isMatch = HIGHLIGHT_PHRASES.some(
          (phrase) => phrase.toLowerCase() === part.toLowerCase()
        );
        if (isMatch) {
          return (
            <span
              key={idx}
              className="rounded-md bg-[var(--accent-soft)]/90 px-1.5 py-0.5 font-semibold text-[var(--accent-deep)] decoration-[var(--accent)]/40"
            >
              {part}
            </span>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* SMART KPI COUNTER (Handles "1M+", "51,000", "74 → 440", "5K → 13K", etc.)  */
/* -------------------------------------------------------------------------- */
function SmartCounter({ value }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!isInView) return;
    const str = String(value).trim();

    // 1. Arrow range pattern: e.g., "74 → 440", "5K → 13K", "12K → 22K"
    const arrowMatch = str.match(
      /^(\d+(?:\.\d+)?)([A-Za-z]*)\s*→\s*(\d+(?:\.\d+)?)([A-Za-z]*)$/
    );
    if (arrowMatch) {
      const start1 = parseFloat(arrowMatch[1]);
      const unit1 = arrowMatch[2];
      const end2 = parseFloat(arrowMatch[3]);
      const unit2 = arrowMatch[4];
      const duration = 1300;
      const startTime = performance.now();

      const tick = (now) => {
        const p = Math.min((now - startTime) / duration, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        const cur2 = Math.round(start1 + (end2 - start1) * ease);
        setDisplay(`${start1}${unit1} → ${cur2}${unit2}`);
        if (p < 1) requestAnimationFrame(tick);
        else setDisplay(str);
      };
      requestAnimationFrame(tick);
      return;
    }

    // 2. Single number with optional prefix/suffix: e.g. "1M+", "2×", "51,000", "~200", "100+"
    const singleMatch = str.match(/^([~+$₹]*)(\d[\d,]*)(.*)$/);
    if (singleMatch && !str.includes("–") && !str.includes("-")) {
      const prefix = singleMatch[1];
      const rawNum = singleMatch[2];
      const suffix = singleMatch[3];
      const hasComma = rawNum.includes(",");
      const target = parseInt(rawNum.replace(/,/g, ""), 10);

      if (!isNaN(target) && target > 0) {
        const duration = 1250;
        const startTime = performance.now();

        const tick = (now) => {
          const p = Math.min((now - startTime) / duration, 1);
          const ease = 1 - Math.pow(1 - p, 3);
          const current = Math.max(1, Math.round(target * ease));
          const formatted = hasComma ? current.toLocaleString("en-IN") : current;
          setDisplay(`${prefix}${formatted}${suffix}`);
          if (p < 1) requestAnimationFrame(tick);
          else setDisplay(str);
        };
        requestAnimationFrame(tick);
      }
    }
  }, [isInView, value]);

  return <span ref={ref}>{display}</span>;
}

/* -------------------------------------------------------------------------- */
/* MARQUEE EVIDENCE CARD (16:10 frame, legible fonts, concise caption)        */
/* -------------------------------------------------------------------------- */
function ImagePlaceholder({
  title,
  caption,
  image,
  variant = "post",
  cardNumber,
  onPreview,
  onHoverStart,
  onHoverEnd,
}) {
  const isAnalytics = variant === "analytics";
  const shortCaption = formatConciseCaption(title, caption, variant);

  return (
    <div
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      onClick={onPreview}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onPreview();
      }}
      className="group relative flex w-[300px] shrink-0 cursor-pointer flex-col overflow-hidden rounded-[20px] border border-[var(--accent-deep)]/12 bg-white shadow-[0_10px_26px_color-mix(in_oklch,var(--accent-deep)_6%,transparent)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-[0_20px_44px_color-mix(in_oklch,var(--accent-deep)_14%,transparent)] sm:w-[360px] md:w-[410px]"
    >
      {/* Top bar with legible badges */}
      <div className="flex items-center justify-between border-b border-[var(--accent-deep)]/10 bg-white px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-xs font-extrabold text-[var(--accent)]">
            {String(cardNumber).padStart(2, "0")}
          </span>
          <span className="text-xs font-extrabold uppercase tracking-[.12em] text-[var(--accent)]">
            {isAnalytics ? "Performance Evidence" : "Editorial Post"}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent-deep)] transition-colors group-hover:bg-[var(--accent-deep)] group-hover:text-white">
          <Maximize2 size={12} />
          {image ? "Expand" : "Inspect"}
        </span>
      </div>

        {/* Uncropped Image Frame — #F6F8FA blends seamlessly with LinkedIn screenshots */}
      <div
        className={`relative h-[300px] w-full shrink-0 overflow-hidden border-b border-[var(--accent-deep)]/10 sm:h-[340px] md:h-[360px] ${
          image
            ? "bg-[#F6F8FA]"
            : isAnalytics
              ? "bg-gradient-to-br from-[var(--accent-soft)] via-[var(--accent-soft)] to-[var(--accent-tint)]"
              : "bg-gradient-to-br from-[var(--accent-soft)] via-[var(--accent-soft)] to-[var(--accent-soft)]"
        }`}
      >
        {image ? (
          <img
            src={image}
            alt={title}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-contain"
          />
        ) : (
          <div className="relative grid h-full w-full place-items-center">
            {isAnalytics ? (
              <div className="pointer-events-none absolute inset-x-8 bottom-4 flex items-end justify-center gap-2 opacity-35 transition-opacity duration-300 group-hover:opacity-70">
                {[30, 44, 38, 60, 52, 74, 68, 82].map((h, idx) => (
                  <div
                    key={idx}
                    style={{ height: `${h}px` }}
                    className="w-2.5 rounded-t-md bg-[var(--accent)]/45 transition-all duration-300 group-hover:bg-[var(--accent)]/70"
                  />
                ))}
              </div>
            ) : (
              <div className="pointer-events-none absolute inset-x-8 top-4 space-y-1.5 opacity-35 transition-opacity duration-300 group-hover:opacity-65">
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 rounded-full bg-[var(--accent)]/30" />
                  <div className="h-2 w-20 rounded-full bg-[var(--accent-deep)]/20" />
                </div>
                <div className="h-2 w-3/4 rounded-full bg-[var(--accent-deep)]/15" />
                <div className="h-2 w-1/2 rounded-full bg-[var(--accent-deep)]/15" />
              </div>
            )}

            <div className="absolute inset-3 rounded-xl border border-dashed border-[var(--accent-deep)]/20 transition-all duration-300 group-hover:inset-2.5 group-hover:border-[var(--accent)]/50" />

            <div className="relative z-10 flex flex-col items-center px-4 text-center">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-white text-[var(--accent)] shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:bg-[var(--accent-deep)] group-hover:text-white">
                {isAnalytics ? <BarChart3 size={18} /> : <ImageIcon size={18} />}
              </div>
              <p className="mt-2 text-xs font-extrabold uppercase tracking-[.14em] text-[var(--accent-deep)]">
                {isAnalytics ? "Performance Proof" : "Post Screenshot"}
              </p>
              <p className="mt-1 text-sm leading-snug text-[var(--muted)]">
                {isAnalytics
                  ? "Campaign performance screenshot."
                  : "Approved LinkedIn post screenshot."}
              </p>
            </div>
          </div>
        )}
      </div>
      {/* Card Title & Two-Line Max Description */}
      <div className="flex flex-1 items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="font-display text-xl font-medium leading-snug tracking-[-.02em] text-[var(--accent-deep)] sm:text-2xl">
            {title}
          </p>
          <p className="mt-1.5 line-clamp-2 text-base leading-snug text-[var(--muted)]">
            {shortCaption}
          </p>
        </div>

        <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-deep)] transition-colors group-hover:bg-[var(--accent)] group-hover:text-white">
          <ArrowUpRight size={16} />
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* RIGHT-SIDE INTERACTIVE SCROLLER & DOSSIER SWITCHER                         */
/* -------------------------------------------------------------------------- */
function InteractiveSideScroller({
  sections,
  activeSection,
  onSelectSection,
  scrollYProgress,
  currentIndex,
  totalCases,
  prevCase,
  nextCase,
}) {
  const [hovered, setHovered] = useState(false);
  const progressScaleY = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  const activeIdx = Math.max(
    0,
    sections.findIndex((s) => s.id === activeSection)
  );

  return (
    <aside
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="Interactive page and section scroller"
      className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 lg:block xl:right-6"
    >
      <motion.div
        layout
        transition={{ duration: 0.35, ease: EASE }}
        className="overflow-hidden rounded-[24px] border border-[var(--accent-deep)]/12 bg-white/92 p-3.5 shadow-[0_18px_45px_color-mix(in_oklch,var(--accent-deep)_12%,transparent)] backdrop-blur-xl"
      >
        {/* TOP: Dossier Page Switcher (Prev / Next Case Study) */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--accent-deep)]/10 pb-2.5">
          <a
            href={`#case-study/${prevCase.slug}`}
            title={`Previous: ${prevCase.client}`}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-deep)] transition-colors hover:bg-[var(--accent)] hover:text-white"
          >
            <ChevronLeft size={15} />
          </a>

          <AnimatePresence initial={false}>
            {hovered ? (
              <motion.div
                key="expanded-header"
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.25, ease: EASE }}
                className="overflow-hidden whitespace-nowrap px-1.5 text-center"
              >
                <p className="text-[11px] font-extrabold uppercase tracking-[.16em] text-[var(--muted)]">
                  Dossier
                </p>
                <p className="font-mono text-xs font-extrabold text-[var(--accent)]">
                  {String(currentIndex + 1).padStart(2, "0")} /{" "}
                  {String(totalCases).padStart(2, "0")}
                </p>
              </motion.div>
            ) : (
              <motion.span
                key="compact-header"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="font-mono text-xs font-extrabold text-[var(--accent)]"
              >
                {String(currentIndex + 1).padStart(2, "0")}
              </motion.span>
            )}
          </AnimatePresence>

          <a
            href={`#case-study/${nextCase.slug}`}
            title={`Next: ${nextCase.client}`}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-deep)] transition-colors hover:bg-[var(--accent)] hover:text-white"
          >
            <ChevronRight size={15} />
          </a>
        </div>

        {/* MIDDLE: Vertical Section Scroller Rail (01 – 06) */}
        <div className="relative my-3 pl-3">
          <div className="absolute bottom-2 left-1 top-2 w-[2px] rounded-full bg-[var(--accent-deep)]/10" />

          <motion.div
            style={{ scaleY: progressScaleY }}
            className="absolute bottom-2 left-1 top-2 w-[2px] origin-top rounded-full bg-[var(--accent)]"
          />

          <ul className="space-y-1">
            {sections.map((sec, idx) => {
              const isActive = activeSection === sec.id;
              const isPassed = idx < activeIdx;

              return (
                <li key={sec.id}>
                  <button
                    type="button"
                    onClick={() => onSelectSection(sec.id)}
                    className={`group flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left text-xs transition-all duration-200 ${
                      isActive
                        ? "bg-[var(--accent-soft)]/80 font-extrabold text-[var(--accent-deep)]"
                        : isPassed
                          ? "font-semibold text-[var(--accent-deep)]/75 hover:bg-[var(--accent-soft)] hover:text-[var(--accent-deep)]"
                          : "font-medium text-[var(--muted)]/75 hover:bg-[var(--accent-soft)] hover:text-[var(--accent-deep)]"
                    }`}
                  >
                    <span
                      className={`font-mono text-xs transition-colors ${
                        isActive
                          ? "font-extrabold text-[var(--accent)]"
                          : "text-[var(--muted)]/75 group-hover:text-[var(--accent)]"
                      }`}
                    >
                      {sec.num}
                    </span>

                    <AnimatePresence initial={false}>
                      {hovered && (
                        <motion.span
                          initial={{ opacity: 0, width: 0 }}
                          animate={{ opacity: 1, width: "auto" }}
                          exit={{ opacity: 0, width: 0 }}
                          transition={{ duration: 0.22, ease: EASE }}
                          className="overflow-hidden whitespace-nowrap pr-1 text-xs"
                        >
                          {sec.label}
                        </motion.span>
                      )}
                    </AnimatePresence>

                    {isActive && (
                      <motion.span
                        layoutId="cs-side-active-dot"
                        className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* BOTTOM: Back to Top */}
        <div className="border-t border-[var(--accent-deep)]/10 pt-2.5">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            title="Scroll to top"
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-2.5 py-1.5 text-xs font-extrabold uppercase tracking-[.14em] text-[var(--accent-deep)] transition-colors hover:bg-[var(--accent-deep)] hover:text-white"
          >
            <ArrowUp size={13} />
            {hovered && <span>Top</span>}
          </button>
        </div>
      </motion.div>
    </aside>
  );
}

/* -------------------------------------------------------------------------- */
/* NOT FOUND FALLBACK                                                         */
/* -------------------------------------------------------------------------- */
function CaseStudyNotFound() {
  return (
    <div className="px-6 py-24 text-center md:py-32">
      <h1 className="font-display text-4xl md:text-5xl">Case study not found.</h1>
      <p className="mt-4 text-lg text-[var(--muted)]">
        The requested case study may have moved or the URL may be incorrect.
      </p>
      <a
        href="#case-study"
        className="mt-6 inline-block text-base font-semibold text-[var(--accent)]"
      >
        Back to case studies
      </a>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MAIN CASE STUDY PAGE COMPONENT                                             */
/* -------------------------------------------------------------------------- */
export default function CaseDetail({ slug }) {
  const c = cases.find((item) => item.slug === slug);

  const [activeSection, setActiveSection] = useState("cs-client");
  const [previewPost, setPreviewPost] = useState(null);
  const [isLoopPaused, setIsLoopPaused] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    setPreviewPost(null);
    setIsLoopPaused(false);
  }, [slug]);

  useEffect(() => {
    if (!c) return;
    const observers = [];

    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;

      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(id);
            }
          });
        },
        { rootMargin: "-30% 0px -55% 0px" }
      );

      io.observe(el);
      observers.push(io);
    });

    return () => observers.forEach((io) => io.disconnect());
  }, [c, slug]);

  if (!c) return <CaseStudyNotFound />;

  const currentIndex = cases.findIndex((item) => item.slug === slug);
  const next = cases[(currentIndex + 1) % cases.length];
  const prev = cases[(currentIndex - 1 + cases.length) % cases.length];

  const isConfidential = isCaseConfidential(c);
  const isNextConfidential = isCaseConfidential(next);

  // Build minimum 4 posts for the infinite marquee loop
  const loopPosts = getMinimumFourPosts(c);
  const marqueeTrackPosts = [...loopPosts, ...loopPosts];

  const availableSections = SECTIONS.filter((sec) => {
    if (sec.id === "cs-comparison" && !c.comparison?.length) return false;
    return true;
  });

  const headlineWords = c.headline.split(" ");
  const splitPoint = Math.max(1, headlineWords.length - 2);
  const headlineFirstPart = headlineWords.slice(0, splitPoint).join(" ");
  const headlineHighlightPart = headlineWords.slice(splitPoint).join(" ");

  const summaryWords = c.summary.split(" ");

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="relative overflow-x-hidden">
      {/* Keyframes for the Section 02 Evidence infinite loop */}
      <style>{`
        @keyframes csEvidenceMarquee {
          0% {
            transform: translate3d(0%, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .cs-evidence-marquee-track {
          display: flex;
          width: max-content;
          animation: csEvidenceMarquee 38s linear infinite;
          will-change: transform;
        }
      `}</style>

      {/* TOP READING PROGRESS BAR */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-[var(--accent)] via-[var(--accent-tint)] to-[var(--accent)]"
      />

      {/* RIGHT-SIDE INTERACTIVE SCROLLER & DOSSIER SWITCHER */}
      <InteractiveSideScroller
        sections={availableSections}
        activeSection={activeSection}
        onSelectSection={scrollToSection}
        scrollYProgress={scrollYProgress}
        currentIndex={currentIndex}
        totalCases={cases.length}
        prevCase={prev}
        nextCase={next}
      />

      {/* =================================================================== */}
      {/* HERO                                                                */}
      {/* =================================================================== */}
      <section className="relative isolate overflow-hidden bg-[var(--accent-deep)] px-5 py-12 text-white sm:py-16 md:px-10 md:py-20">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-28 -top-28 h-[420px] w-[420px] rounded-full bg-[var(--accent)]/25 blur-[110px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 bottom-0 h-[320px] w-[320px] rounded-full bg-[var(--accent-tint)]/15 blur-[100px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute right-10 top-12 hidden h-[380px] w-[380px] rounded-full border border-white/10 lg:block"
        />

        <div className="relative z-10 mx-auto max-w-[1200px]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <a
              href="#case-study"
              className="group inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/8 px-4 py-2 max-sm:min-h-11 text-sm font-semibold text-white/90 backdrop-blur-sm transition-all hover:border-white/35 hover:bg-white/15 hover:text-white"
            >
              <ArrowLeft
                size={15}
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />
              All case studies
            </a>

            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[.15em] text-white/80">
              <span>
                Dossier {String(currentIndex + 1).padStart(2, "0")} /{" "}
                {String(cases.length).padStart(2, "0")}
              </span>
            </div>
          </div>

          <div className="mt-8 flex items-center gap-3 overflow-hidden md:mt-10">
            <motion.span
              key={`line-${c.slug}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="h-[2px] w-7 shrink-0 origin-left bg-[var(--accent-tint)]"
            />
            <motion.p
              key={`eyebrow-${c.slug}`}
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{ duration: 0.65, delay: 0.08, ease: EASE }}
              className="text-sm font-extrabold uppercase tracking-[.18em] text-[var(--accent-tint)] md:text-base"
            >
              {c.id} · {c.category}
            </motion.p>
          </div>

          <h1 className="font-display mt-4 max-w-5xl text-[2.35rem] font-medium leading-[1.04] tracking-[-.045em] sm:text-5xl md:mt-5 md:text-7xl lg:text-[4.75rem]">
            <span className="block overflow-hidden pb-1">
              <motion.span
                key={`h1-a-${c.slug}`}
                initial={{ y: "110%", rotateZ: 1.5, opacity: 0 }}
                animate={{ y: "0%", rotateZ: 0, opacity: 1 }}
                transition={{ duration: 0.85, delay: 0.16, ease: EASE }}
                className="block origin-bottom-left"
              >
                {headlineFirstPart}{" "}
                <RadialRevealWord
                  lightColor="var(--accent-tint)"
                  originalColor="#ffffff"
                  size={180}
                >
                  {headlineHighlightPart}
                </RadialRevealWord>
              </motion.span>
            </span>
          </h1>

          <p className="mt-5 flex max-w-2xl flex-wrap gap-x-1.5 text-lg leading-8 text-white/90 sm:text-xl md:mt-6 md:text-2xl md:leading-9">
            {summaryWords.map((word, idx) => (
              <motion.span
                key={`${c.slug}-word-${idx}`}
                initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{
                  duration: 0.45,
                  delay: 0.35 + idx * 0.022,
                  ease: EASE,
                }}
                className="inline-block"
              >
                {word}
              </motion.span>
            ))}
          </p>

          <motion.div
            key={`desc-${c.slug}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.65, ease: EASE }}
            className="mt-6 flex flex-wrap items-center gap-3 md:mt-8"
          >
            <div className="inline-flex flex-wrap items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-md">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent-tint)]" />
              <span className="text-sm font-extrabold uppercase tracking-[.12em] text-white">
                {c.client}
              </span>
              <span className="text-white/40">·</span>
              <span className="text-sm font-semibold tracking-[.06em] text-white/90">
                {c.descriptor}
              </span>
            </div>

            {isConfidential && (
              <span className="inline-flex items-center gap-2 rounded-2xl border border-[var(--accent-tint)]/40 bg-[var(--accent-tint)]/15 px-4 py-2.5 text-sm font-bold tracking-[.04em] text-[var(--accent-tint)] backdrop-blur-md">
                <Lock size={14} />
                Name withheld for confidentiality
              </span>
            )}
          </motion.div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 01 / THE CLIENT                                                     */}
      {/* =================================================================== */}
      <section id="cs-client" className="px-5 py-12 sm:py-14 md:px-10 md:py-20">
        <div className="mx-auto grid max-w-[1200px] items-start gap-7 md:grid-cols-[.75fr_1.25fr] md:gap-12">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, ease: EASE }}
          >
            <p className="font-display text-2xl font-medium tracking-[-.03em] text-[var(--accent)] md:text-3xl">
              01 / The client
            </p>
            <h2 className="font-display mt-2 text-3xl font-medium leading-[1.08] tracking-[-.045em] text-[var(--accent-deep)] sm:text-4xl md:text-5xl">
              {c.client}
            </h2>

            <div className="mt-4 flex flex-wrap gap-2">
              {c.descriptor.split("·").map((tag, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-[var(--accent-deep)]/15 bg-[var(--accent-soft)] px-3.5 py-1.5 text-sm font-bold text-[var(--accent-deep)]"
                >
                  {tag.trim()}
                </span>
              ))}
            </div>

            {isConfidential && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[var(--accent-deep)]/12 bg-[var(--accent-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-deep)]">
                <Lock size={15} className="shrink-0 text-[var(--accent)]" />
                Client identity is kept confidential under agreement.
              </p>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
            className="relative border-l-2 border-[var(--accent)] pl-5 md:pl-8"
          >
            <p className="text-lg leading-[1.7] text-[var(--ink)] sm:text-xl md:text-2xl md:leading-[1.75]">
              <HighlightedBio text={c.about} />
            </p>
          </motion.div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 02 / EVIDENCE (Placed early so readers see proof before full story) */}
      {/* =================================================================== */}
      <section
        id="cs-evidence"
        className="overflow-hidden bg-[var(--accent-soft)] py-10 sm:py-12 md:py-18"
      >
        <div className="mx-auto max-w-[1200px] px-5 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="flex flex-col justify-between gap-3 md:flex-row md:items-end"
          >
            <div>
              <h2 className="font-display max-w-4xl text-3xl font-medium leading-[1.08] tracking-[-.045em] text-[var(--accent-deep)] sm:text-5xl md:text-6xl">
                <span className="text-[var(--accent)]">02 /</span> Have a look at
                the results before reading the full case study.
              </h2>
            </div>
          </motion.div>
        </div>

        {/* Full-bleed Infinite Running Loop Track */}
        <div className="relative mt-6 md:mt-8">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 z-20 w-8 bg-gradient-to-r from-[var(--accent-soft)] to-transparent md:w-24"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 z-20 w-8 bg-gradient-to-l from-[var(--accent-soft)] to-transparent md:w-24"
          />

          <div
            className="cs-evidence-marquee-track gap-4 px-3 py-2 md:gap-5 md:py-3"
            style={{
              animationPlayState: isLoopPaused ? "paused" : "running",
            }}
          >
            {marqueeTrackPosts.map((post, idx) => {
              const originalIndex = idx % loopPosts.length;
              const variant =
                /analytics|performance|growth|evidence|reach|inbound|impressions/i.test(
                  post.title
                )
                  ? "analytics"
                  : "post";

              return (
                <ImagePlaceholder
                  key={`${c.slug}-post-${idx}`}
                  cardNumber={originalIndex + 1}
                  title={post.title}
                  caption={post.caption}
                  image={post.image}
                  variant={variant}
                  onHoverStart={() => setIsLoopPaused(true)}
                  onHoverEnd={() => setIsLoopPaused(false)}
                  onPreview={() =>
                    setPreviewPost({ ...post, variant, client: c.client })
                  }
                />
              );
            })}
          </div>
        </div>

        {/* Bottom Prompt: Scroll to see how we got such good results */}
        <div className="mx-auto mt-7 max-w-[1200px] px-5 text-center md:mt-9 md:px-10">
          <button
            type="button"
            onClick={() => scrollToSection("cs-challenge")}
            className="group inline-flex cursor-pointer items-center gap-3 rounded-full border border-[var(--accent-deep)]/15 bg-white px-6 py-3 text-sm font-bold text-[var(--accent-deep)] shadow-[0_8px_24px_color-mix(in_oklch,var(--accent-deep)_6%,transparent)] transition-all duration-300 hover:border-[var(--accent)] hover:bg-[var(--accent-deep)] hover:text-white sm:text-base"
          >
            <span>Scroll to see how we got such good results</span>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)] transition-transform duration-300 group-hover:translate-y-0.5 group-hover:bg-white/15 group-hover:text-white">
              <ArrowDown size={15} />
            </span>
          </button>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 03 / CHALLENGES (No cards/boxes — vertical ruled editorial rows)    */}
      {/* =================================================================== */}
      <section
        id="cs-challenge"
        className="px-5 py-10 sm:py-12 md:px-10 md:py-20"
      >
        <div className="mx-auto max-w-[1200px]">
          <motion.h2
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="font-display text-3xl font-medium leading-[1.06] tracking-[-.045em] text-[var(--accent-deep)] sm:text-5xl md:text-6xl"
          >
            <span className="text-[var(--accent)]">03 /</span> Challenges
          </motion.h2>

          {/* Vertical stacked editorial rows without boxes */}
          <div className="mt-4 max-w-4xl divide-y divide-[var(--accent-deep)]/15 border-y border-[var(--accent-deep)]/15 sm:mt-6 md:mt-10">
            {c.challenge.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: i * 0.08, ease: EASE }}
                className="group relative grid grid-cols-[44px_1fr] items-baseline gap-3 py-4 transition-colors duration-300 sm:grid-cols-[64px_1fr] sm:gap-5 sm:py-6 md:grid-cols-[88px_1fr] md:gap-8 md:py-7"
              >
                {/* Left hover accent bar */}
                <span className="pointer-events-none absolute inset-y-0 left-0 w-1 origin-center scale-y-0 bg-[var(--accent)] transition-transform duration-300 group-hover:scale-y-100" />

                <span className="font-display text-2xl font-semibold tracking-[-.04em] text-[var(--accent)] transition-transform duration-300 group-hover:translate-x-1.5 sm:text-3xl md:text-4xl">
                  {String(i + 1).padStart(2, "0")}
                </span>

                <p className="text-lg font-medium leading-[1.5] text-[var(--accent-deep)] transition-transform duration-300 group-hover:translate-x-1 sm:text-xl md:text-2xl md:leading-[1.55]">
                  {item}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 04 / OUR APPROACH (Vertical timeline with check nodes)              */}
      {/* =================================================================== */}
      <section
        id="cs-approach"
        className="bg-[var(--accent-soft)] px-5 py-12 sm:py-14 md:px-10 md:py-20"
      >
        <div className="mx-auto max-w-[1200px]">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="font-display text-3xl font-medium leading-[1.08] tracking-[-.045em] text-[var(--accent-deep)] sm:text-5xl md:text-6xl"
          >
            <span className="text-[var(--accent)]">04 /</span> Our approach
          </motion.h2>

          <div className="relative mt-7 max-w-4xl pl-9 sm:mt-8 md:mt-10 md:pl-12">
            <div className="absolute bottom-3 left-3.5 top-3 w-[2px] bg-gradient-to-b from-[var(--accent)] via-[var(--accent-tint)] to-[var(--accent-deep)]/15 md:left-4" />

            <div className="divide-y divide-[var(--accent-deep)]/12">
              {c.approach.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.5, delay: i * 0.08, ease: EASE }}
                  className="group relative py-4 first:pt-0 last:pb-0 sm:py-5 md:py-6"
                >
                  <span className="absolute -left-9 top-4 grid h-7 w-7 place-items-center rounded-full bg-[var(--accent-deep)] text-white ring-4 ring-[var(--accent-soft)] transition-all duration-300 group-hover:scale-110 group-hover:bg-[var(--accent)] first:top-0.5 md:-left-12 md:top-6 md:h-8 md:w-8">
                    <Check size={14} />
                  </span>

                  <span className="font-mono text-sm font-extrabold uppercase tracking-[.16em] text-[var(--accent)]">
                    Step {String(i + 1).padStart(2, "0")}
                  </span>

                  <p className="mt-1.5 text-lg font-medium leading-[1.55] text-[var(--ink)] transition-colors duration-300 group-hover:text-[var(--accent-deep)] sm:text-xl md:text-2xl md:leading-[1.6]">
                    {item}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 05 / RESULTS DELIVERED (Clean editorial cards, no decorative bars)  */}
      {/* =================================================================== */}
      <section
        id="cs-results"
        className="relative isolate overflow-hidden bg-[var(--accent-deep)] px-5 py-12 text-white sm:py-14 md:px-10 md:py-20"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[360px] w-[800px] -translate-x-1/2 rounded-full bg-[var(--accent)]/20 blur-[120px]"
        />

        <div className="mx-auto max-w-[1200px]">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="font-display text-3xl font-medium leading-[1.08] tracking-[-.045em] text-white sm:text-5xl md:text-6xl"
          >
            <span className="text-[var(--accent-tint)]">05 /</span> Results
            delivered
          </motion.h2>

          <div
            className={`mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mt-9 ${
              c.results.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"
            }`}
          >
            {c.results.map((result, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: i * 0.08, ease: EASE }}
                whileHover={{ y: -4 }}
                className="group relative flex flex-col justify-start overflow-hidden rounded-2xl border border-white/15 bg-white/6 p-5 backdrop-blur-sm transition-colors duration-300 hover:border-[var(--accent-tint)]/50 hover:bg-white/10 md:rounded-[22px] md:p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-extrabold uppercase tracking-[.16em] text-[var(--accent-tint)]">
                    KPI 0{i + 1}
                  </span>
                  <TrendingUp
                    size={18}
                    className="text-[var(--accent-tint)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </div>

                <p className="font-display mt-3 text-4xl font-semibold leading-[1.08] tracking-[-.035em] text-white sm:text-5xl md:text-[3.25rem]">
                  <SmartCounter value={result.value} />
                </p>

                <p className="mt-2.5 text-lg font-bold leading-snug text-[var(--accent-tint)] md:text-xl">
                  {result.label}
                </p>

                {result.note && (
                  <p className="mt-2 text-base leading-relaxed text-white/90">
                    {result.note}
                  </p>
                )}
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="mt-6 rounded-2xl border border-white/15 bg-white/6 p-5 sm:p-6 md:mt-8 md:rounded-[22px] md:p-8"
          >
            <p className="text-sm font-extrabold uppercase tracking-[.18em] text-[var(--accent-tint)]">
              The outcome
            </p>
            <p className="mt-2.5 max-w-4xl text-xl font-medium leading-relaxed text-white sm:text-2xl md:leading-[1.55]">
              {c.outcome}
            </p>
          </motion.div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 06 / BEFORE & AFTER (Responsive Stack on Mobile, Table on Desktop)  */}
      {/* =================================================================== */}
      {c.comparison?.length > 0 && (
        <section
          id="cs-comparison"
          className="px-5 py-12 sm:py-14 md:px-10 md:py-20"
        >
          <div className="mx-auto max-w-[1200px]">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="font-display text-3xl font-medium leading-[1.08] tracking-[-.045em] text-[var(--accent-deep)] sm:text-5xl md:text-6xl"
            >
              <span className="text-[var(--accent)]">06 /</span> Before & after
            </motion.h2>

            {/* Mobile & Small Tablet: Zero-horizontal-scroll comparison cards */}
            <div className="mt-6 grid gap-4 md:hidden">
              {c.comparison.map(([area, before, after], i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-[var(--accent-deep)]/12 bg-white p-4 shadow-[0_8px_24px_color-mix(in_oklch,var(--accent-deep)_4%,transparent)] sm:p-5"
                >
                  <p className="font-display text-xl font-semibold text-[var(--accent-deep)] sm:text-2xl">
                    {area}
                  </p>
                  <div className="mt-3 grid gap-2.5">
                    <div className="rounded-xl bg-[var(--accent-soft)]/50 px-4 py-3">
                      <span className="block text-xs font-extrabold uppercase tracking-[.14em] text-[var(--muted)]">
                        Before
                      </span>
                      <p className="mt-1 text-base leading-snug text-[var(--muted)] sm:text-lg">
                        {before}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--accent)]/20 bg-[var(--accent-soft)] px-4 py-3">
                      <span className="block text-xs font-extrabold uppercase tracking-[.14em] text-[var(--accent)]">
                        After
                      </span>
                      <p className="mt-1 text-base font-semibold leading-snug text-[var(--accent-deep)] sm:text-lg">
                        {after}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop: Classic Editorial Comparison Table */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
              className="mt-9 hidden overflow-hidden rounded-[22px] border border-[var(--accent-deep)]/12 bg-white shadow-[0_14px_40px_color-mix(in_oklch,var(--accent-deep)_5%,transparent)] md:block"
            >
              <table className="w-full text-left">
                <thead className="bg-[var(--accent-soft)] text-[var(--accent-deep)]">
                  <tr>
                    {["Area", "Before", "After"].map((heading) => (
                      <th
                        key={heading}
                        className="px-6 py-4 text-base font-extrabold uppercase tracking-[.12em] lg:px-7 lg:py-5 lg:text-lg"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {c.comparison.map((row, i) => (
                    <tr
                      key={i}
                      className="border-t border-[var(--accent-deep)]/10 transition-colors hover:bg-[var(--accent-soft)]"
                    >
                      {row.map((value, j) => (
                        <td
                          key={j}
                          className={`px-6 py-4 leading-relaxed lg:px-7 lg:py-5 ${
                            j === 0
                              ? "font-display text-xl font-semibold text-[var(--accent-deep)] lg:text-2xl"
                              : j === 2
                                ? "text-lg font-semibold text-[var(--accent)] lg:text-xl"
                                : "text-lg text-[var(--muted)] lg:text-xl"
                          }`}
                        >
                          {value}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          </div>
        </section>
      )}

      {/* =================================================================== */}
      {/* NEXT CASE STUDY                                                     */}
      {/* =================================================================== */}
      <section className="px-5 py-12 sm:py-14 md:px-10 md:py-20">
        <div className="mx-auto max-w-[1200px]">
          <a
            href={`#case-study/${next.slug}`}
            aria-label={`View next case study: ${next.client}`}
            className="group relative block overflow-hidden rounded-[26px] bg-gradient-to-br from-[var(--accent-deep)] via-[var(--accent-deep)] to-[var(--accent)] p-6 text-white shadow-[0_20px_55px_color-mix(in_oklch,var(--accent-deep)_20%,transparent)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_28px_70px_color-mix(in_oklch,var(--accent-deep)_28%,transparent)] sm:p-8 md:rounded-[32px] md:p-12"
          >
            <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/15 transition-transform duration-500 group-hover:scale-110" />
            <div className="pointer-events-none absolute -bottom-28 right-24 h-56 w-56 rounded-full bg-[var(--accent-tint)]/20 blur-3xl" />

            <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full bg-white/15 px-3.5 py-1 text-sm font-extrabold uppercase tracking-[.16em] text-[var(--accent-tint)] backdrop-blur-sm">
                    Next Case Study
                  </span>
                  <span className="font-mono text-sm font-bold uppercase tracking-[.14em] text-white/85">
                    {next.id} · {next.category}
                  </span>
                  {isNextConfidential && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-sm font-bold text-white">
                      <Lock size={13} />
                      Confidential
                    </span>
                  )}
                </div>

                <h2 className="font-display mt-4 text-3xl font-medium leading-[1.06] tracking-[-.045em] text-white sm:text-5xl md:mt-5 md:text-6xl">
                  {next.client}
                </h2>

                <p className="mt-2.5 text-lg font-medium text-[var(--accent-tint)] md:text-xl">
                  {next.descriptor}
                </p>

                <p className="mt-3 max-w-xl text-lg leading-relaxed text-white/90 md:text-xl">
                  “{next.headline}”
                </p>
              </div>

              <div className="flex items-center gap-4 self-start lg:self-end">
                <span className="inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3.5 text-sm font-extrabold uppercase tracking-[.14em] text-[var(--accent-deep)] shadow-lg transition-all duration-300 group-hover:bg-[var(--accent-tint)]">
                  Read Next Dossier
                  <ArrowRight
                    size={18}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </span>
              </div>
            </div>
          </a>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 px-1 text-base font-semibold text-[var(--muted)] md:text-lg">
            <a
              href={`#case-study/${prev.slug}`}
              className="inline-flex items-center gap-2 max-sm:min-h-11 transition-colors hover:text-[var(--accent)]"
            >
              <ArrowLeft size={17} />
              Previous: {prev.client}
            </a>
            <a
              href="#case-study"
              className="max-sm:inline-flex max-sm:min-h-11 max-sm:items-center transition-colors hover:text-[var(--accent)]"
            >
              Back to all case studies
            </a>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* LIGHTBOX MODAL FOR EVIDENCE IMAGES & PLACEHOLDERS                   */}
      {/* =================================================================== */}
      <AnimatePresence>
        {previewPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewPost(null)}
            className="fixed inset-0 z-50 grid place-items-center bg-[var(--accent-deep)]/75 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.92, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: 12, opacity: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl overflow-hidden rounded-[24px] border border-white/20 bg-white shadow-2xl md:rounded-[28px]"
            >
              <div className="flex items-center justify-between border-b border-[var(--accent-deep)]/10 px-5 py-3.5 md:px-6 md:py-4">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-[.18em] text-[var(--accent)]">
                    {previewPost.client} ·{" "}
                    {previewPost.variant === "analytics"
                      ? "Analytics Frame"
                      : "Post Frame"}
                  </span>
                  <h3 className="font-display text-xl font-medium text-[var(--accent-deep)] md:text-2xl">
                    {previewPost.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewPost(null)}
                  className="grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-deep)] transition-colors hover:bg-[var(--accent-deep)] hover:text-white"
                  aria-label="Close preview"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="grid min-h-[280px] place-items-center bg-[var(--accent-soft)] p-4 text-center md:p-6">
                {previewPost.image ? (
                  <div className="w-full space-y-3">
                    <img
                      src={previewPost.image}
                      alt={previewPost.title}
                      className="mx-auto max-h-[70vh] w-full rounded-xl border border-[var(--accent-deep)]/10 object-contain shadow-sm"
                    />
                    <p className="text-base leading-relaxed text-[var(--muted)] md:text-lg">
                      {formatConciseCaption(
                        previewPost.title,
                        previewPost.caption,
                        previewPost.variant
                      )}
                    </p>
                  </div>
                ) : (
                  <div className="max-w-sm rounded-2xl border border-dashed border-[var(--accent-deep)]/25 bg-white/85 p-6 shadow-sm backdrop-blur-sm">
                    <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                      {previewPost.variant === "analytics" ? (
                        <BarChart3 size={22} />
                      ) : (
                        <ImageIcon size={22} />
                      )}
                    </div>
                    <p className="mt-3 text-sm font-extrabold uppercase tracking-[.16em] text-[var(--accent-deep)]">
                      Approved Asset Slot
                    </p>
                    <p className="mt-1.5 text-base leading-6 text-[var(--muted)]">
                      {formatConciseCaption(
                        previewPost.title,
                        previewPost.caption,
                        previewPost.variant
                      )}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <CTA />
    </div>
  );
}