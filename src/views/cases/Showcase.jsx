// From incred-co-case-study-faq.zip (src/components/Showcase.jsx), ported 8 Nov 2026: hash links instead of react-router, site colour tokens instead of the zip's hex values.

import { useState, useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
} from "framer-motion";
import {
  Heart,
  MessageCircle,
  TrendingUp,
  ArrowUpRight,
  Sparkles,
  ShieldCheck,
  Users,
  Eye,
  Newspaper,
} from "lucide-react";
import { showcaseItems } from "./showcaseData";
import RadialRevealWord from "./RadialRevealWord";

const EASE = [0.22, 1, 0.36, 1];

// ORIGINAL GRID — preserve these 22 cells and their exact dimensions.
const gridCells = [
  // Column 1 — four vertically merged cards
  { row: 1, col: 1, rowSpan: 2 },
  { row: 3, col: 1, rowSpan: 2 },
  { row: 5, col: 1, rowSpan: 2 },
  { row: 7, col: 1, rowSpan: 2 },

  // Column 3 — four vertically merged cards
  { row: 1, col: 3, rowSpan: 2 },
  { row: 3, col: 3, rowSpan: 2 },
  { row: 5, col: 3, rowSpan: 2 },
  { row: 7, col: 3, rowSpan: 2 },

  // Column 4
  { row: 1, col: 4, rowSpan: 3 },

  // Column 5
  { row: 1, col: 5, rowSpan: 3 },
  { row: 5, col: 5, rowSpan: 2 },
  { row: 7, col: 5, rowSpan: 2 },

  // Column 6
  { row: 1, col: 6, rowSpan: 3 },

  // Column 7 — four vertically merged cards
  { row: 1, col: 7, rowSpan: 2 },
  { row: 3, col: 7, rowSpan: 2 },
  { row: 5, col: 7, rowSpan: 2 },
  { row: 7, col: 7, rowSpan: 2 },

  // Remaining individual cards
  { row: 1, col: 2, rowSpan: 1 },
  { row: 3, col: 2, rowSpan: 1 },
  { row: 8, col: 2, rowSpan: 1 },
  { row: 8, col: 4, rowSpan: 1 },
  { row: 8, col: 6, rowSpan: 1 },
];

// DATA ORDER — follows the numbered reference image.
// Each number points to an index in the original gridCells array.
const numberedCellOrder = [
  0, 1, 2, 3,       // 01–04: Column 1
  17, 18, 19,       // 05–07: Column 2
  4, 5, 6, 7,       // 08–11: Column 3
  8, 20,            // 12–13: Column 4
  9, 10, 11,        // 14–16: Column 5
  12, 21,           // 17–18: Column 6
  13, 14, 15, 16,   // 19–22: Column 7
];

// Combine content with its original grid position.
const tiles = showcaseItems.map((item, index) => {
  const cell = gridCells[numberedCellOrder[index]];

  const cellCenterRow = cell.row + cell.rowSpan / 2;

  return {
    ...item,
    ...cell,
    index,
    distanceFromCenter: Math.hypot(
      cell.col - 4,
      cellCenterRow - 4.5
    ),
  };
});

// Filter categories.
function getFilterType(type) {
  if (
    [
      "featured",
      "lead",
      "engagement",
      "achievement",
      "growth",
    ].includes(type)
  ) {
    return "post";
  }

  if (type === "conversation") return "comment";

  return type;
}

// Shared card container.
function CardShell({ children, className = "" }) {
  return (
    <div
      className={`group flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-[9px] border border-[var(--accent-deep)]/10 bg-white p-2 shadow-[0_5px_14px_color-mix(in_oklch,var(--accent-deep)_20%,transparent)] transition-all duration-300 group-hover:border-[var(--accent)]/50 group-hover:shadow-[0_16px_32px_color-mix(in_oklch,var(--accent-deep)_38%,transparent)] sm:rounded-[11px] sm:p-2.5 ${className}`}
    >
      {children}
    </div>
  );
}

function CardEyebrow({ children, icon: Icon = Sparkles }) {
  return (
    <div className="flex min-w-0 items-center gap-1">
      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-deep)] transition-colors group-hover:bg-[var(--accent)] group-hover:text-white">
        <Icon size={10} />
      </span>
      <p className="min-w-0 truncate text-[6px] font-extrabold uppercase tracking-[.07em] text-[var(--accent-deep)] sm:text-[8px]">
        {children}
      </p>
    </div>
  );
}

// 01 — Featured financial expertise card.
function FeaturedTile({ item }) {
  return (
    <CardShell className="p-2.5 sm:p-3">
      <CardEyebrow icon={Sparkles}>
        {item.category}
      </CardEyebrow>

      <p className="mt-1 text-[7px] font-bold uppercase tracking-[.06em] text-[var(--muted)] sm:text-[8px]">
        Confidential profile
      </p>

      <p className="mt-2 overflow-hidden text-[8px] font-bold uppercase leading-[1.45] text-[var(--accent)] sm:text-[10px]">
        {item.headline}
      </p>

      <p className="mt-auto pt-2 text-[6px] leading-tight text-[var(--muted)] sm:text-[7px]">
        {item.copy}
      </p>
    </CardShell>
  );
}

// Metrics.
function MetricTile({ item, isHovered }) {
  const barHeights = item.barHeights || [22, 42, 32, 58, 48, 72, 61, 88];
  return (
    <CardShell>
      <div className="flex min-w-0 items-start justify-between gap-1">
        <p className="line-clamp-2 text-[6px] font-extrabold uppercase tracking-[.05em] text-[var(--muted)] sm:text-[8px]">
          {item.label}
        </p>
        <motion.span
          animate={
            isHovered
              ? { y: -2, x: 2, scale: 1.15 }
              : { y: 0, x: 0, scale: 1 }
          }
          transition={{ type: "spring", stiffness: 350, damping: 18 }}
        >
          <TrendingUp size={11} className="shrink-0 text-[var(--accent)]" />
        </motion.span>
      </div>

      <motion.p
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 0.1, ease: EASE }}
        className="font-display mt-2 break-words text-[clamp(15px,1.6vw,27px)] font-semibold leading-none tracking-[-.06em] text-[var(--accent-deep)] transition-colors group-hover:text-[var(--accent)]"
      >
        {item.value}
      </motion.p>

      {item.description && (
        <p className="mt-1.5 line-clamp-3 text-[8px] leading-[1.4] text-[var(--ink)] sm:text-[9.5px]">
          {item.description}
        </p>
      )}

      <div className="mt-auto flex h-6 items-end gap-[2px] pt-1.5">
        {barHeights.map((height, index) => (
          <motion.span
            key={index}
            initial={{ height: "0%" }}
            whileInView={{
              height: `${height}%`,
            }}
            viewport={{ once: true }}
            transition={{
              duration: 0.55,
              delay: 0.08 + index * 0.035,
              ease: EASE,
            }}
            className="flex-1 rounded-t-[2px] bg-gradient-to-t from-[var(--accent)] to-[var(--accent-tint)]"
          />
        ))}
      </div>
    </CardShell>
  );
}

// New prospective client enquiries.

function LeadTile({ item }) {
  return (
    <CardShell className="p-2.5 sm:p-3">
      <div className="mt-0 grid h-2.5 w-2.5 place-items-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
        <ArrowUpRight size={10} />
      </div>

      <p className="mt-2 line-clamp-5 text-[10px] font-semibold leading-[1.45] text-[var(--accent-deep)] sm:text-[9.5px]">
        {item.description}
      </p>
    </CardShell>
  );
}



function ConversationTile({ item }) {
  return (
    <CardShell className="p-2 sm:p-2.5">
      <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden">
        {item.messages?.map((message, index) => (
          <div
            key={`${item.id}-message-${index}`}
            className={`flex w-full flex-col ${
              message.side === "right" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`max-w-[98%] rounded-[8px] px-1.5 py-1 ${
                message.side === "right"
                  ? "rounded-br-[2px] bg-[var(--accent-tint)]/30 text-[var(--ink)]"
                  : "rounded-bl-[2px] bg-[var(--accent-tint)]/60 text-[var(--ink)]"
              }`}
            >
              <p className="mb-0.5 text-[10px] font-extrabold uppercase tracking-[.04em] opacity-60 sm:text-[8px]">
                {message.sender}
              </p>

              <p className="text-[8px] leading-[1.4] sm:text-[9.5px]">
                {message.text}
              </p>
            </div>

            {message.time && (
              <span className="mt-0.5 px-1 text-[5px] text-[var(--muted)]">
                {message.time}
              </span>
            )}
          </div>
        ))}
      </div>
    </CardShell>
  );
}


// LinkedIn analytics-style graph cards.
function AnalyticsTile({ item }) {
  const points = item.points || [];
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const range = max - min || 1;

  const coordinates = points
    .map((point, index) => {
      const x =
        points.length > 1
          ? (index / (points.length - 1)) * 100
          : 50;

      const y = 42 - ((point - min) / range) * 36;

      return `${x},${y}`;
    })
    .join(" ");

  const gradientId = `analytics-gradient-${item.id}`;

  return (
    <CardShell>
      <div className="flex items-center justify-between gap-1">
        <p className="truncate text-[6px] font-extrabold uppercase tracking-[.05em] text-[var(--muted)] sm:text-[8px]">
          {item.label}
        </p>
        <Eye size={10} className="shrink-0 text-[var(--accent)]" />
      </div>

      <p className="font-display mt-2 text-[clamp(15px,1.6vw,25px)] font-semibold leading-none tracking-[-.06em] text-[var(--accent-deep)]">
        {item.value}
      </p>

      <div className="mt-1 flex flex-wrap items-center gap-1">
        <span className="text-[9px] font-extrabold text-[#21a906]">
          {item.change}
        </span>
        <span className="text-[7px] text-[var(--muted)]">
          {item.comparison}
        </span>
      </div>

      <div className="mt-auto min-h-0 pt-2">
        <svg
          viewBox="0 0 100 48"
          preserveAspectRatio="none"
          className="h-12 w-full overflow-visible"
          role="img"
          aria-label={`${item.label} trend graph`}
        >
          <defs>
            <linearGradient
              id={gradientId}
              x1="0"
              x2="0"
              y1="0"
              y2="1"
            >
              <stop offset="0%" stopColor="var(--accent)" stopOpacity=".3" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[12, 24, 36].map((y) => (
            <line
              key={y}
              x1="0"
              x2="100"
              y1={y}
              y2={y}
              stroke="var(--accent-soft)"
              strokeWidth=".6"
              strokeDasharray="2 2"
            />
          ))}

          <polygon
            points={`0,48 ${coordinates} 100,48`}
            fill={`url(#${gradientId})`}
          />

          <polyline
            points={coordinates}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className="mt-1 flex justify-between gap-1 text-[7px] text-[var(--ink)]">
          {item.period?.map((date) => (
            <span key={date}>{date}</span>
          ))}
        </div>
      </div>
    </CardShell>
  );
}

// Comment and engagement cards.
function EngagementTile({ item }) {
  return (
    <CardShell>
      <CardEyebrow icon={MessageCircle}>
        {item.category}
      </CardEyebrow>

      <p className="mt-2 line-clamp-5 text-[7px] leading-[1.45] text-[var(--muted)] sm:text-[9px]">
        “{item.post}”
      </p>

      {item.reply && (
        <div className="mt-1.5 min-h-0 overflow-hidden rounded-md bg-[var(--accent-soft)] p-1.5">
          <p className="text-[7px] font-extrabold uppercase tracking-[.04em] text-[var(--accent)]">
            {item.reply.sender}
          </p>
          <p className="mt-0.5 line-clamp-3 text-[7px] leading-[1.35] text-[var(--muted)] sm:text-[8px]">
            {item.reply.text}
          </p>
        </div>
      )}

      <div className="mt-auto flex items-center gap-3 border-t border-[var(--accent-soft)] pt-1.5 text-[8px] font-semibold text-[var(--muted)]">
        <span className="flex items-center gap-1">
          <Heart size={11} className="text-[var(--accent)]" />
          {item.reactions}
        </span>

        {item.comments && (
          <span className="flex items-center gap-1">
            <MessageCircle size={11} />
            {item.comments}
          </span>
        )}
      </div>

      {item.description && (
        <p className="mt-1 line-clamp-2 text-[8px] leading-[1.35] text-[var(--muted)]">
          {item.description}
        </p>
      )}
    </CardShell>
  );
}

// Editorial and professional achievements.
function AchievementTile({ item }) {
  return (
    <CardShell>
      <CardEyebrow icon={Newspaper}>
        {item.category || "Professional milestone"}
      </CardEyebrow>

      {item.headline && (
        <p className="mt-2 text-[15px] font-extrabold leading-[1.35] text-[var(--accent-deep)] sm:text-[13px]">
          {item.headline}
        </p>
      )}

      {item.value && (
        <p className="font-display mt-2 text-[clamp(14px,1.5vw,23px)] font-semibold leading-tight tracking-[-.05em] text-[var(--accent)]">
          {item.value}
        </p>
      )}

      {item.description && (
        <p className="mt-1.5 line-clamp-4 text-[7px] leading-[1.4] text-[var(--muted)] sm:text-[12px]">
          {item.description}
        </p>
      )}

      {item.additionalDescription && (
        <p className="mt-1.5 line-clamp-4 text-[7px] leading-[1.4] text-[var(--muted)] sm:text-[8px]">
          {item.additionalDescription}
        </p>
      )}

      <div className="mt-auto flex items-center gap-1 pt-1.5 text-[5px] font-bold uppercase tracking-[.06em] text-[var(--accent)]">
        <ShieldCheck size={8} />
        Professional visibility
      </div>
    </CardShell>
  );
}

// Organic follower growth card.
function GrowthTile({ item }) {
  return (
    <CardShell>
      <CardEyebrow icon={TrendingUp}>
        Organic audience growth
      </CardEyebrow>

      <p className="font-display mt-3 text-[clamp(10px,1.0vw,18px)] font-semibold leading-tight tracking-[-.06em] text-[var(--accent-deep)]">
        {item.headline}
      </p>

      <div className="mt-3 flex items-center gap-1.5 text-[var(--accent)]">
        <Users size={13} />
        <span className="text-[8px] font-bold uppercase tracking-[.06em]">
          Organic growth
        </span>
      </div>

      <p className="mt-auto pt-2 text-[8px] leading-[1.4] text-[var(--muted)] sm:text-[9px]">
        {item.label}
      </p>
    </CardShell>
  );
}

// Reusable card wrapper, hover effects and case-study navigation.
function MosaicCard({
  item,
  activeFilter,
  hoveredIndex,
  setHoveredIndex,
}) {
  const isHovered = hoveredIndex === item.index;

  const isFilteredOut =
    activeFilter !== "all" &&
    getFilterType(item.type) !== activeFilter;

  const isDimmedByHover =
    hoveredIndex !== null && hoveredIndex !== item.index;

  const renderCard = () => {
    switch (item.type) {
      case "featured":
        return <FeaturedTile item={item} />;

      case "metric":
        return <MetricTile item={item} isHovered={isHovered} />;

      case "lead":
        return <LeadTile item={item} />;

      case "conversation":
        return <ConversationTile item={item} />;

      case "analytics":
        return <AnalyticsTile item={item} />;

      case "engagement":
        return <EngagementTile item={item} />;

      case "achievement":
        return <AchievementTile item={item} />;

      case "growth":
        return <GrowthTile item={item} />;

      default:
        return <FeaturedTile item={item} />;
    }
  };

  return (
    <a
      href={`#case-study/${item.caseSlug}`}
      aria-label={`Open ${item.caseId || "anonymous"} case study`}
      onMouseEnter={() => setHoveredIndex(item.index)}
      onMouseLeave={() => setHoveredIndex(null)}
      onFocus={() => setHoveredIndex(item.index)}
      onBlur={() => setHoveredIndex(null)}
      className={`group relative block min-h-0 min-w-0 transition-all duration-300 ease-out ${
        isHovered ? "z-50" : "z-10"
      }`}
      style={{
        gridColumn: item.col,
        gridRow: `${item.row} / span ${item.rowSpan}`,
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.84, y: 24 }}
        whileInView={{
          opacity: isFilteredOut
            ? 0.22
            : isDimmedByHover
              ? 0.72
              : 1,
          scale: isFilteredOut
            ? 0.95
            : isHovered
              ? 1.055
              : 1,
          y: isHovered ? -7 : 0,
        }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{
          opacity: { duration: 0.25 },
          scale: { type: "spring", stiffness: 320, damping: 22 },
          y: { type: "spring", stiffness: 320, damping: 22 },
          delay: item.distanceFromCenter * 0.045,
        }}
        className={`h-full ${
          isFilteredOut ? "pointer-events-none blur-[0.5px]" : ""
        }`}
      >
        {renderCard()}
      </motion.div>
    </a>
  );
}

export default function Showcase({ tight = false }) {
  const [activeFilter, setActiveFilter] = useState("all");
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const boardRef = useRef(null);

  // Cursor-following ambient glow.
  const mouseX = useMotionValue(600);
  const mouseY = useMotionValue(380);

  const springX = useSpring(mouseX, {
    stiffness: 140,
    damping: 26,
  });

  const springY = useSpring(mouseY, {
    stiffness: 140,
    damping: 26,
  });

  const handleBoardMouseMove = (event) => {
    if (!boardRef.current) return;

    const rect = boardRef.current.getBoundingClientRect();

    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
  };

  const spotlightBg = useMotionTemplate`radial-gradient(520px circle at ${springX}px ${springY}px, rgba(255, 255, 255, 0.18), transparent 70%)`;

  const filterTabs = [
    { id: "all", label: "All Signals" },
    { id: "post", label: "Thought Leadership" },
    { id: "metric", label: "Momentum Metrics" },
    { id: "comment", label: "Conversations" },
  ];

  const filteredItems = tiles.filter(
    (item) =>
      activeFilter === "all" ||
      getFilterType(item.type) === activeFilter
  );

  return (
    <section
      id="showcase"
      className={`relative overflow-hidden bg-[var(--accent-soft)] px-4 md:px-8 ${tight ? "pb-12 pt-6 md:pb-16 md:pt-8 max-sm:hidden" : "py-12 md:py-16"}`}   /* max-sm:hidden: phones see PostMarquee instead on the home page (16 Nov 2026) */
    >
      <div className="mx-auto max-w-[1500px]">
        {/* Section heading */}
        {/* Phones, home page only (11 Nov 2026): this second heading is hidden; #5's own heading sits right above it */}
        <div className={`mb-6 flex flex-col justify-between gap-3 md:mb-8 md:flex-row md:items-end ${tight ? "max-sm:hidden" : ""}`}>
          <div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: EASE }}
              className="inline-flex items-center gap-1.5 text-[11px] md:text-[10px] font-extrabold uppercase tracking-[.22em] text-[var(--accent)]"
            >
              {/* HIDDEN (as on the previous version): THE WORK, IN CONTEXT */}
            </motion.div>

            <h2 className="font-display mt-2 max-w-3xl overflow-hidden text-4xl font-medium leading-[.98] tracking-[-.055em] text-[var(--accent-deep)] md:text-6xl">
              <motion.span
                initial={{ y: "100%", opacity: 0 }}
                whileInView={{ y: "0%", opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.75, ease: EASE }}
                className="block pb-1"
              >
                Case studies of{" "}
                <RadialRevealWord
                  lightColor="var(--accent-tint)"
                  originalColor="var(--accent)"
                  size={150}
                >
                  transformation.
                </RadialRevealWord>
              </motion.span>
            </h2>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.15, ease: EASE }}
            className="max-w-lg text-[11px] font-extrabold uppercase leading-5 tracking-[.14em] text-[var(--accent)] md:text-xs"
          >
            A closer look at the posts, conversations and results behind
            exceptional executive brands.
          </motion.p>
        </div>

        {/* Main interactive blue mosaic board */}
        <motion.div
          ref={boardRef}
          onMouseMove={handleBoardMouseMove}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.75, ease: EASE }}
          className="relative flex min-h-[100svh] max-sm:min-h-0 flex-col overflow-hidden rounded-[26px] border border-white/40 bg-[var(--accent)] p-4 shadow-[0_20px_50px_color-mix(in_oklch,var(--accent-deep)_16%,transparent)] sm:p-5 md:p-7"
        >
          {/* Static ambient highlights */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: `
                radial-gradient(ellipse at 12% 8%, rgba(255,255,255,0.20) 0%, transparent 38%),
                radial-gradient(ellipse at 88% 18%, color-mix(in oklch, var(--accent-tint) 30%, transparent) 0%, transparent 36%),
                radial-gradient(ellipse at 50% 100%, color-mix(in oklch, var(--accent-deep) 35%, transparent) 0%, transparent 55%),
                linear-gradient(135deg, var(--accent) 0%, var(--accent) 48%, var(--accent-dark) 100%)
              `,
            }}
          />

          {/* Dynamic cursor-following glow */}
          <motion.div
            aria-hidden="true"
            style={{ background: spotlightBg }}
            className="pointer-events-none absolute inset-0 z-0"
          />

          {/* Board heading and filters */}
          <div className="relative z-10 mx-auto mb-5 flex w-full max-w-[1180px] shrink-0 flex-col items-center justify-between gap-4 text-center text-white md:mb-6 lg:flex-row lg:text-left">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
              className="font-display text-lg font-medium leading-tight tracking-[-.04em] sm:text-xl md:text-2xl"
            >
              Click any card to explore the case study.
              <br />
              <span className="text-[var(--accent-tint)]">Explore on your own</span>
            </motion.p>

            <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 p-1 backdrop-blur-md">
              {filterTabs.map((tab) => {
                const active = activeFilter === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFilter(tab.id)}
                    aria-pressed={active}
                    className={`relative cursor-pointer rounded-full min-h-10 px-3.5 py-1.5 text-[11px] md:min-h-0 md:text-[10px] font-extrabold uppercase tracking-[.12em] transition-colors ${
                      active
                        ? "text-[var(--accent-deep)]"
                        : "text-white/80 hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="showcase-filter-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-full bg-white shadow-sm"
                      />
                    )}

                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Desktop — original 7 × 8 mosaic */}
          <div className="relative z-10 mx-auto hidden h-[min(76svh,760px)] min-h-[580px] w-full max-w-[1180px] shrink-0 lg:block">
            <div className="grid h-full grid-cols-7 grid-rows-8 gap-0.5 xl:gap-1">
              {tiles.map((item) => (
                <MosaicCard
                  key={item.id}
                  item={item}
                  activeFilter={activeFilter}
                  hoveredIndex={hoveredIndex}
                  setHoveredIndex={setHoveredIndex}
                />
              ))}
            </div>
          </div>

          {/* Mobile and tablet — same content order */}
          {/* Phones (11 Nov 2026): one swipeable row of cards, each drawn 1.7x larger so its text is readable
              (was a 2-column grid with 5-8px text). Tablets keep the 3-column grid; desktop uses the mosaic above. */}
          <p className="relative z-10 mb-3 text-center text-[11px] font-extrabold uppercase tracking-[.14em] text-white/75 sm:hidden">
            Swipe to see all {filteredItems.length} →
          </p>
          <div className="csx-swipe relative z-10 mx-auto w-full max-w-3xl gap-2.5 max-sm:-mx-4 max-sm:flex max-sm:w-auto max-sm:snap-x max-sm:snap-mandatory max-sm:gap-3 max-sm:overflow-x-auto max-sm:px-4 max-sm:pb-2 sm:grid sm:grid-cols-3 lg:hidden">
            {filteredItems.map((item, index) => (
              <motion.div
                key={`${item.id}-mobile`}
                className="max-sm:relative max-sm:aspect-[1.15/1] max-sm:w-[78vw] max-sm:shrink-0 max-sm:snap-center"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.025 }}
              >
                <a
                  href={`#case-study/${item.caseSlug}`}
                  aria-label={`Open ${item.caseId || "anonymous"} case study`}
                  className="block aspect-[1.15/1] min-w-0 transition-transform duration-300 hover:-translate-y-1 max-sm:absolute max-sm:left-0 max-sm:top-0 max-sm:aspect-auto max-sm:h-[calc(100%/1.7)] max-sm:w-[calc(100%/1.7)] max-sm:origin-top-left max-sm:scale-[1.7]"
                >
                  {item.type === "featured" && (
                    <FeaturedTile item={item} />
                  )}

                  {item.type === "metric" && (
                    <MetricTile item={item} isHovered={false} />
                  )}

                  {item.type === "lead" && (
                    <LeadTile item={item} />
                  )}

                  {item.type === "conversation" && (
                    <ConversationTile item={item} />
                  )}

                  {item.type === "analytics" && (
                    <AnalyticsTile item={item} />
                  )}

                  {item.type === "engagement" && (
                    <EngagementTile item={item} />
                  )}

                  {item.type === "achievement" && (
                    <AchievementTile item={item} />
                  )}

                  {item.type === "growth" && (
                    <GrowthTile item={item} />
                  )}
                </a>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
