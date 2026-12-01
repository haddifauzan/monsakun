interface MathBgTextureProps {
  opacityClassName?: string;
}

/**
 * Geometric math background texture (boxes, circles, plus signs)
 * matching monsakun-ui-prototype/src/components/MathBgTexture.jsx.
 */
export function MathBgTexture({
  opacityClassName = "opacity-[0.08]",
}: MathBgTextureProps) {
  return (
    <svg
      className={`pointer-events-none fixed inset-0 h-full w-full ${opacityClassName} z-0`}
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="monsakun-math-geo"
          width="120"
          height="120"
          patternUnits="userSpaceOnUse"
        >
          {/* Rotated box */}
          <rect
            x="16"
            y="16"
            width="22"
            height="22"
            rx="4"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            transform="rotate(14 27 27)"
          />
          {/* Circle */}
          <circle
            cx="92"
            cy="32"
            r="9"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          {/* Math Plus (+) sign */}
          <path
            d="M74 84 L92 84 M83 75 L83 93"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Small tilted square */}
          <rect
            x="24"
            y="84"
            width="14"
            height="14"
            rx="3"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
            transform="rotate(-18 31 91)"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#monsakun-math-geo)" />
    </svg>
  );
}
