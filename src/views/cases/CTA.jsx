import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import RadialRevealWord from "./RadialRevealWord";
import { BOOKING_URL } from "../../lib/links";

// From the case-studies zip (Site.jsx). The button goes to this site's audit/booking view instead of the zip's mailto.
export default function CTA() {
  return (
    <section className="bg-gradient-to-b from-[var(--accent-soft)] via-[var(--accent-soft)] to-[var(--bg)] px-5 pb-16 pt-10 md:px-10 md:pb-24 md:pt-14">
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto max-w-[1440px] overflow-hidden rounded-[28px] bg-[var(--accent-deep)] px-7 py-12 text-white md:px-16 md:py-16"
      >
        {/* Subtle breathing decorative circles */}
        <motion.div
          animate={{ scale: [1, 1.06, 1], rotate: [0, 8, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -right-20 -top-48 h-[440px] w-[440px] rounded-full border border-white/15"
        />
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -bottom-36 right-16 h-[280px] w-[280px] rounded-full border border-[var(--accent-tint)]/15"
        />

        <p className="text-[11px] font-extrabold uppercase tracking-[.25em] md:text-[10px] text-[var(--accent-tint)]">
          Your next chapter
        </p>

        <h2 className="font-display mt-6 max-w-3xl text-5xl font-medium leading-[.98] tracking-[-.055em] md:text-7xl">
          Your expertise deserves to be{" "}
          <RadialRevealWord
            baseColor="text-[var(--accent-tint)]"
            revealColor="text-[var(--accent-tint)]"
            radius={120}
          >
            seen.
          </RadialRevealWord>
        </h2>

        <p className="mt-6 max-w-xl text-sm leading-7 text-white/70">
          Let's turn your experience into a personal brand people recognise,
          trust and remember.
        </p>

        <motion.a
          whileHover={{ y: -3, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          /* was href="#audit"; Calendly since 8 Nov 2026 */
          href={BOOKING_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="callbtn-fx group mt-8 inline-flex items-center gap-3 rounded-full bg-[var(--bg)] px-6 py-4 text-[11px] md:text-[10px] font-extrabold uppercase tracking-[.14em] text-[var(--accent-deep)] shadow-lg transition-colors hover:bg-[var(--accent-tint)]"
        >
          Book a free discovery call
          <ArrowUpRight
            size={15}
            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </motion.a>
      </motion.div>
    </section>
  );
}
