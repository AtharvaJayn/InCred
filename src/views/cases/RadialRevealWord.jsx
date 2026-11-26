import { useRef, useState } from "react";

// From the case-studies zip (Site.jsx), unchanged.
export default function RadialRevealWord({
  children = "Visibility.",
  lightColor = "var(--accent-tint)", // Light lavender when cursor is away
  originalColor = "var(--accent)", // Original blue revealed radially on hover
  size = 150, // Size of the radial spotlight in px
}) {
  const ref = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  const handleMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const currentRadius = hovered ? size : 0;
  const radialMask = `radial-gradient(${currentRadius}px circle at ${coords.x}px ${coords.y}px, #000 0%, rgba(0,0,0,0.85) 45%, rgba(0,0,0,0.2) 75%, transparent 100%)`;

  return (
    <span
      ref={ref}
      onMouseEnter={(e) => {
        handleMove(e);
        setHovered(true);
      }}
      onMouseMove={handleMove}
      onMouseLeave={() => setHovered(false)}
      className="relative inline-block cursor-pointer select-none"
    >
      {/* 1. Default Light State */}
      <span style={{ color: lightColor }}>{children}</span>

      {/* 2. Radial Original Blue Reveal on Cursor Hover */}
      <span
        aria-hidden="true"
        style={{
          color: originalColor,
          WebkitMaskImage: radialMask,
          maskImage: radialMask,
          transition: hovered
            ? "none"
            : "-webkit-mask-image 0.35s ease, mask-image 0.35s ease",
        }}
        className="pointer-events-none absolute inset-0"
      >
        {children}
      </span>
    </span>
  );
}
