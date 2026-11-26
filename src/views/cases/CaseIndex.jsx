import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Showcase from "./Showcase";
import PostMarquee from "./PostMarquee";
import CTA from "./CTA";
import RadialRevealWord from "./RadialRevealWord";
import { cases } from "./caseData";

const EASE = [0.22, 1, 0.36, 1];

// 10 curated topics mapped to their exact case studies in caseData.js
const CASE_TOPICS = [
  {
    title: "How we helped a recruiter grow from 12,000 to 22,000 followers.",
    slug: cases[5].slug, // Client 6
  },
  {
    title:
      "From LinkedIn connections to C-suite access: Built relationships with India's leading data-centre companies",
    slug: cases[2].slug, // Client 3
  },
  {
    title:
      "Building visibility for a wellness founder and turning attention into discovery calls",
    slug: cases[1].slug, // Client 2
  },
  {
    title: "Creating an IP in an industry where everyone sounds the same",
    slug: cases[0].slug, // Client 1
  },
  {
    title: "Finding the right audience, not just more people",
    slug: cases[1].slug, // Client 2
  },
  {
    title:
      "He was introverted, shy and uncomfortable with personal branding. We didn't ask him to change.",
    slug: cases[4].slug, // Client 5
  },
  {
    title:
      "From 100 reactions to LinkedIn News — turning organic visibility into opportunities",
    slug: cases[3].slug, // Client 4
  },
  {
    title:
      "From 5,000 to 13,000 followers. Building a global professional identity organically.",
    slug: cases[4].slug, // Client 5
  },
  {
    title: "We sounded like the founder, not the ghostwriter.",
    slug: cases[1].slug, // Client 2
  },
  {
    title: "One post, 4,500 reactions.",
    slug: cases[5].slug, // Client 6
  },
];

export default function CaseIndex({ marker }) {
  const heroRef = useRef(null);

  // Subtle editorial scroll parallax for the hero section
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const heroTitleY = useTransform(scrollYProgress, [0, 1], [0, 25]);

  const supportingWords =
    "Confidential personal brands. Distinctive points of view. Professional visibility built with intention.".split(
      " "
    );

  return (
    <div className={!marker ? "csx-premium-gold" : ""}>
      {/* Hero */}
      <section
        ref={heroRef}
        className={`relative isolate overflow-hidden bg-[var(--bg)] px-5 pt-16 md:px-10 md:pt-24 ${
          marker ? "pb-4 md:pb-6" : "pb-14 md:pb-28"
        }`}
      >
        {/* Subtle ambient glowing orb that drifts softly in the hero background */}
        <motion.div
          aria-hidden
          animate={{
            x: [0, 30, 0],
            y: [0, -20, 0],
            scale: [1, 1.08, 1],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -top-24 left-1/3 z-0 h-[420px] w-[420px] rounded-full bg-[var(--accent-tint)]/25 blur-[110px]"
        />

        {/* Soft top-to-bottom fade into the next band */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[110px] bg-gradient-to-b from-[var(--bg)] via-[var(--accent-soft)] to-[var(--accent-soft)] md:h-[180px]"
        />

        <div className="relative z-10 mx-auto max-w-[1440px]">
          {/* Hero layout */}
          <div className="grid items-end gap-12 lg:grid-cols-[minmax(0,1.7fr)_minmax(320px,.8fr)]">
            {/* Left: Main heading */}
            <motion.div
              style={marker ? undefined : { y: heroTitleY }}
              className={marker ? "max-w-4xl lg:col-span-2" : "max-w-4xl"}
            >
              {/* Section number, when this page is shown inside the home page (#5) */}
              {marker && (
                <span className="marker csx-marker" aria-hidden="true">
                  {marker}
                </span>
              )}

              {/* Eyebrow with expanding horizontal line */}
              <div className="ml-2 flex items-center gap-3 overflow-hidden">
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.7, ease: EASE }}
                  className="h-[2px] w-7 origin-left bg-[var(--accent)]"
                />
                <motion.p
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.1, ease: EASE }}
                  className="text-[15px] font-extrabold uppercase tracking-[.24em] text-[var(--accent)]"
                >
                  Case studies
                </motion.p>
              </div>

              {/* 3-Line Curtain Clip Reveal Headline */}
              <h1
                className={
                  marker
                    ? "mt-6 font-normal max-sm:font-semibold text-[2rem] leading-[1.12] tracking-[-.035em] text-[var(--ink)] min-[901px]:text-[clamp(1.8rem,2.9vw,2.45rem)]"
                    : "font-display mt-6 text-[3.25rem] font-medium leading-[.96] tracking-[-.065em] text-[var(--ink)] sm:text-[3.5rem] md:text-[clamp(3.8rem,6.8vw,7rem)]"
                }
                style={marker ? { fontFamily: "var(--serif)" } : undefined}
              >
                {marker ? (
                  <>
                    <span className="block overflow-hidden pb-2">
                      <motion.span
                        initial={false}
                        animate={{ y: "0%", rotateZ: 0, opacity: 1 }}
                        transition={{ duration: 0.85, delay: 0.18, ease: EASE }}
                        className="block origin-bottom-left md:whitespace-nowrap"
                      >
                        What have we achieved
                      </motion.span>
                    </span>
                    <span className="block overflow-hidden pb-2">
                      <motion.span
                        initial={false}
                        animate={{ y: "0%", rotateZ: 0, opacity: 1 }}
                        transition={{ duration: 0.85, delay: 0.3, ease: EASE }}
                        className="block origin-bottom-left"
                      >
                        with our clients so far?
                      </motion.span>
                    </span>
                  </>
                ) : (
                  <>
                    {/* Line 1 */}
                    <span className="block overflow-hidden pb-1">
                      <motion.span
                        initial={{ y: "110%", rotateZ: 1.5, opacity: 0 }}
                        animate={{ y: "0%", rotateZ: 0, opacity: 1 }}
                        transition={{ duration: 0.85, delay: 0.18, ease: EASE }}
                        className="block origin-bottom-left"
                      >
                        Real Professionals.
                      </motion.span>
                    </span>

                    {/* Line 2 (with RadialRevealWord) */}
                    <span className="block overflow-hidden pb-2">
                      <motion.span
                        initial={{ y: "110%", rotateZ: 1.5, opacity: 0 }}
                        animate={{ y: "0%", rotateZ: 0, opacity: 1 }}
                        transition={{ duration: 0.85, delay: 0.3, ease: EASE }}
                        className="block origin-bottom-left"
                      >
                        Measurable{" "}
                        <RadialRevealWord
                          lightColor="var(--accent-tint)"
                          originalColor="var(--accent)"
                          size={160}
                        >
                          Visibility.
                        </RadialRevealWord>
                      </motion.span>
                    </span>

                    {/* Line 3 */}
                    <span className="block overflow-hidden pb-2">
                      <motion.span
                        initial={{ y: "110%", rotateZ: 1.5, opacity: 0 }}
                        animate={{ y: "0%", rotateZ: 0, opacity: 1 }}
                        transition={{ duration: 0.85, delay: 0.42, ease: EASE }}
                        className="block origin-bottom-left"
                      >
                        Lasting Credibility.
                      </motion.span>
                    </span>
                  </>
                )}
              </h1>
            </motion.div>
          </div>

          {/* Supporting description — Word-by-word blur-to-crisp reveal */}
          <p className="mt-7 flex max-w-2xl flex-wrap gap-x-1.5 text-base leading-8 text-[var(--muted)] sm:text-lg">
            {supportingWords.map((word, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{
                  duration: 0.5,
                  delay: 0.65 + idx * 0.04,
                  ease: EASE,
                }}
                className="inline-block"
              >
                {word}
              </motion.span>
            ))}
          </p>
        </div>
      </section>

      {/* Showcase */}
      {/* Home page (#5): keeps PostMarquee on phones + Showcase on tablet/desktop.
          Case Studies page (!marker): Showcase is hidden on mobile (< md) so mobile users see the topics list instead. */}
      {marker ? (
        <>
          <PostMarquee />
          <Showcase tight />
        </>
      ) : (
        <div className="hidden md:block">
          <Showcase />
        </div>
      )}

      {/* Explore Case Studies by Topics — Case Studies page only */}
      {!marker && (
        <section
          aria-labelledby="explore-topics-heading"
          className="bg-[var(--accent-soft)] px-5 pb-16 pt-6 md:px-10 md:pb-24 md:pt-12"
        >
          <div className="mx-auto max-w-[1200px]">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, ease: EASE }}
              className="mb-8 md:mb-10"
            >
              <p className="text-xs font-extrabold uppercase tracking-[.22em] text-[var(--accent)] sm:text-[13px]">
                Curated Index
              </p>
              <h2
                id="explore-topics-heading"
                className="font-display mt-2.5 text-3xl font-medium leading-[1.06] tracking-[-.045em] text-[var(--accent-deep)] sm:text-4xl md:text-5xl"
              >
                Explore case studies by{" "}
                <span className="text-[var(--accent)]">topics.</span>
              </h2>
            </motion.div>

            <ol className="divide-y divide-[var(--accent-deep)]/15 border-y border-[var(--accent-deep)]/15">
              {CASE_TOPICS.map((topic, index) => (
                <li key={`${topic.slug}-${index}`}>
                  <a
                    href={`#case-study/${topic.slug}`}
                    className="group relative flex items-center justify-between gap-4 py-4 pl-2 pr-1 transition-all duration-200 hover:bg-[var(--bg)]/65 active:scale-[0.985] active:bg-[var(--bg)]/80 sm:gap-6 sm:py-5 sm:pl-3 sm:pr-2"
                  >
                    {/* Subtle left gold indicator bar on hover / tap */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-[3px] origin-center scale-y-0 rounded-full bg-[var(--accent)] transition-transform duration-300 group-hover:scale-y-100 group-active:scale-y-100"
                    />

                    <div className="flex items-baseline gap-3.5 sm:gap-6">
                      <span className="w-7 shrink-0 font-mono text-sm font-extrabold tracking-[.06em] text-[var(--accent)] transition-transform duration-300 group-hover:translate-x-1 sm:w-8 sm:text-base">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className="text-base font-medium leading-snug text-[var(--ink)] transition-all duration-300 group-hover:translate-x-1 group-hover:text-[var(--accent-deep)] sm:text-lg md:text-xl">
                        {topic.title}
                      </span>
                    </div>

                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[var(--accent-deep)]/15 bg-white/80 text-[var(--accent-deep)] transition-all duration-300 group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-white group-active:bg-[var(--accent-deep)] group-active:text-white">
                      <ArrowUpRight
                        size={16}
                        className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </span>
                  </a>
                </li>
              ))}
            </ol>
            </div>
        </section>
      )}

      {/* Call to action — hidden on the home page only */}
      {!marker && <CTA />}
    </div>
  );
}