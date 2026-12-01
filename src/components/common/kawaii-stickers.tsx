import type { SVGProps } from "react";

type StickerProps = SVGProps<SVGSVGElement>;

/**
 * Flat 2D kawaii stickers following design.md anatomy:
 * - Solid flat fills, no outlines, no gradients
 * - Simple rounded silhouettes with dot eyes + "U" smile
 */

export function StarSticker({ className, ...props }: StickerProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Feet */}
      <ellipse cx="25" cy="57" rx="3.5" ry="2.2" fill="#232333" />
      <ellipse cx="39" cy="57" rx="3.5" ry="2.2" fill="#232333" />
      {/* Star body */}
      <path
        d="M32 6C33.8 6 35.3 7 36.1 8.6L41.6 19.8L54 21.6C55.8 21.9 57.1 23.4 57.1 25.2C57.1 26.2 56.7 27.1 56 27.8L47 36.6L49.1 49C49.4 50.8 48.2 52.5 46.4 52.8C45.5 53 44.6 52.8 43.9 52.4L32.8 46.6C32.3 46.3 31.7 46.3 31.2 46.6L20.1 52.4C18.5 53.2 16.5 52.6 15.7 51C15.3 50.3 15.2 49.5 15.3 48.7L17.4 36.3L8.4 27.6C7.1 26.3 7 24.2 8.3 22.9C8.9 22.2 9.7 21.8 10.6 21.7L23 19.9L28.5 8.6C29.3 7 30.8 6 32 6Z"
        fill="#FFC928"
      />
      {/* Cheeks */}
      <circle cx="22.5" cy="34.5" r="2.3" fill="#FF8FA3" opacity="0.7" />
      <circle cx="41.5" cy="34.5" r="2.3" fill="#FF8FA3" opacity="0.7" />
      {/* Eyes */}
      <circle cx="26.5" cy="31" r="2.2" fill="#232333" />
      <circle cx="37.5" cy="31" r="2.2" fill="#232333" />
      {/* Smile */}
      <path
        d="M29.5 34.5C30.4 36.2 33.6 36.2 34.5 34.5"
        stroke="#232333"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CloudSticker({ className, ...props }: StickerProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Feet */}
      <ellipse cx="25" cy="51" rx="3.2" ry="2" fill="#232333" />
      <ellipse cx="39" cy="51" rx="3.2" ry="2" fill="#232333" />
      {/* Cloud body */}
      <path
        d="M19 46H46C51.5 46 56 41.5 56 36C56 31 52.3 26.8 47.4 26.1C45.9 19.2 39.7 14 32.3 14C24.4 14 17.9 19.9 17 27.6C12.5 28.5 9 32.5 9 37.3C9 42.1 13.5 46 19 46Z"
        fill="#69B8F7"
      />
      {/* Cheeks */}
      <circle cx="22" cy="35" r="2.2" fill="#FF8FA3" opacity="0.75" />
      <circle cx="42" cy="35" r="2.2" fill="#FF8FA3" opacity="0.75" />
      {/* Eyes */}
      <circle cx="26.5" cy="32" r="2.1" fill="#232333" />
      <circle cx="37.5" cy="32" r="2.1" fill="#232333" />
      {/* Smile */}
      <path
        d="M29.5 35.5C30.4 37.2 33.6 37.2 34.5 35.5"
        stroke="#232333"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SunSticker({ className, ...props }: StickerProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Rays */}
      <g fill="#FFC928">
        <rect x="30" y="4" width="4" height="9" rx="2" />
        <rect x="30" y="51" width="4" height="9" rx="2" />
        <rect x="4" y="30" width="9" height="4" rx="2" />
        <rect x="51" y="30" width="9" height="4" rx="2" />
        <rect x="11.5" y="11.5" width="4" height="9" rx="2" transform="rotate(-45 13.5 16)" />
        <rect x="46.5" y="43.5" width="4" height="9" rx="2" transform="rotate(-45 48.5 48)" />
        <rect x="46.5" y="11.5" width="4" height="9" rx="2" transform="rotate(45 48.5 16)" />
        <rect x="11.5" y="43.5" width="4" height="9" rx="2" transform="rotate(45 13.5 48)" />
      </g>
      {/* Core */}
      <circle cx="32" cy="32" r="16" fill="#FFC928" />
      {/* Cheeks */}
      <circle cx="23" cy="34.5" r="2.1" fill="#F45B5B" opacity="0.55" />
      <circle cx="41" cy="34.5" r="2.1" fill="#F45B5B" opacity="0.55" />
      {/* Eyes */}
      <circle cx="26.5" cy="31" r="2" fill="#232333" />
      <circle cx="37.5" cy="31" r="2" fill="#232333" />
      {/* Smile */}
      <path
        d="M29.5 34.5C30.4 36.2 33.6 36.2 34.5 34.5"
        stroke="#232333"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FlowerSticker({ className, ...props }: StickerProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Stem & leaf */}
      <rect x="30" y="38" width="4" height="16" rx="2" fill="#19B98C" />
      <ellipse cx="38" cy="48" rx="5.5" ry="3" transform="rotate(-25 38 48)" fill="#19B98C" />
      {/* Feet */}
      <ellipse cx="28" cy="55.5" rx="3" ry="1.8" fill="#232333" />
      <ellipse cx="36" cy="55.5" rx="3" ry="1.8" fill="#232333" />
      {/* Petals */}
      <circle cx="32" cy="14" r="8" fill="#F778B8" />
      <circle cx="43" cy="22" r="8" fill="#F778B8" />
      <circle cx="39" cy="35" r="8" fill="#F778B8" />
      <circle cx="25" cy="35" r="8" fill="#F778B8" />
      <circle cx="21" cy="22" r="8" fill="#F778B8" />
      {/* Center */}
      <circle cx="32" cy="25.5" r="10.5" fill="#FFC928" />
      {/* Face */}
      <circle cx="28" cy="24.5" r="1.8" fill="#232333" />
      <circle cx="36" cy="24.5" r="1.8" fill="#232333" />
      <path
        d="M29.8 27.5C30.6 28.9 33.4 28.9 34.2 27.5"
        stroke="#232333"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function RainbowSticker({ className, ...props }: StickerProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Rainbow arcs */}
      <path
        d="M10 44C10 31.8 19.8 22 32 22C44.2 22 54 31.8 54 44"
        stroke="#F45B5B"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M16 44C16 35.2 23.2 28 32 28C40.8 28 48 35.2 48 44"
        stroke="#FFC928"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M22 44C22 38.5 26.5 34 32 34C37.5 34 42 38.5 42 44"
        stroke="#19B98C"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      {/* Clouds */}
      <circle cx="13" cy="46" r="6" fill="#FFFFFF" />
      <circle cx="19" cy="47" r="5" fill="#FFFFFF" />
      <circle cx="51" cy="46" r="6" fill="#FFFFFF" />
      <circle cx="45" cy="47" r="5" fill="#FFFFFF" />
      {/* Eyes on rainbow */}
      <circle cx="28" cy="39" r="1.6" fill="#232333" />
      <circle cx="36" cy="39" r="1.6" fill="#232333" />
      <path
        d="M30 41.5C30.8 42.8 33.2 42.8 34 41.5"
        stroke="#232333"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PencilSticker({ className, ...props }: StickerProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <g transform="rotate(35 32 32)">
        {/* Eraser */}
        <rect x="24" y="10" width="16" height="8" rx="3" fill="#FF8FA3" />
        {/* Ferrule */}
        <rect x="24" y="16" width="16" height="4" fill="#DCEBFC" />
        {/* Body */}
        <rect x="24" y="20" width="16" height="24" fill="#FFC928" />
        <rect x="24" y="20" width="16" height="24" fill="#FFE07D" opacity="0.4" />
        {/* Tip */}
        <path d="M24 44L32 56L40 44H24Z" fill="#FAD7B0" />
        <path d="M29.5 52L32 56L34.5 52H29.5Z" fill="#232333" />
        {/* Face */}
        <circle cx="29" cy="31" r="1.7" fill="#232333" />
        <circle cx="35" cy="31" r="1.7" fill="#232333" />
        <path
          d="M30.2 34C30.9 35.2 33.1 35.2 33.8 34"
          stroke="#232333"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function BalloonSticker({ className, ...props }: StickerProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* String */}
      <path
        d="M32 45C32 49 29 51 31 55C32.5 57.5 31 59 31 59"
        stroke="#232333"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Knot */}
      <path d="M29 44L32 41L35 44H29Z" fill="#FFC928" />
      {/* Balloon body */}
      <ellipse cx="32" cy="26" rx="14" ry="17" fill="#FFE047" />
      {/* Face */}
      <circle cx="27.5" cy="24" r="1.9" fill="#232333" />
      <circle cx="36.5" cy="24" r="1.9" fill="#232333" />
      <path
        d="M29.8 27.5C30.6 29 33.4 29 34.2 27.5"
        stroke="#232333"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ButterflySticker({ className, ...props }: StickerProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Wings */}
      <ellipse
        cx="30"
        cy="40"
        rx="20"
        ry="18"
        transform="rotate(-15 30 40)"
        fill="#438FE8"
      />
      <ellipse
        cx="70"
        cy="40"
        rx="20"
        ry="18"
        transform="rotate(15 70 40)"
        fill="#438FE8"
      />
      <ellipse
        cx="33"
        cy="64"
        rx="15"
        ry="13"
        transform="rotate(15 33 64)"
        fill="#6DB8FF"
      />
      <ellipse
        cx="67"
        cy="64"
        rx="15"
        ry="13"
        transform="rotate(-15 67 64)"
        fill="#6DB8FF"
      />
      {/* Wing dots */}
      <circle cx="27" cy="38" r="5" fill="#FFC928" />
      <circle cx="73" cy="38" r="5" fill="#FFC928" />
      {/* Body */}
      <rect x="43" y="28" width="14" height="48" rx="7" fill="#19B98C" />
      {/* Face */}
      <ellipse cx="47" cy="43" rx="2" ry="3.2" fill="#1E1E2C" />
      <ellipse cx="53" cy="43" rx="2" ry="3.2" fill="#1E1E2C" />
      <path
        d="M47.5 50 Q50 53 52.5 50"
        stroke="#1E1E2C"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DuckSticker({ className, ...props }: StickerProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Feet */}
      <ellipse cx="42" cy="84" rx="9" ry="5" fill="#1E1E2C" />
      <ellipse cx="64" cy="84" rx="9" ry="5" fill="#1E1E2C" />
      {/* Body */}
      <ellipse cx="56" cy="64" rx="28" ry="19" fill="#FFC928" />
      {/* Head */}
      <circle cx="42" cy="40" r="20" fill="#FFC928" />
      {/* Beak */}
      <ellipse cx="22" cy="44" rx="10" ry="5.5" fill="#FF7A3D" />
      {/* Face */}
      <ellipse cx="38" cy="37" rx="2.8" ry="4" fill="#1E1E2C" />
      <ellipse cx="48" cy="37" rx="2.8" ry="4" fill="#1E1E2C" />
    </svg>
  );
}

export function MoonSticker({ className, ...props }: StickerProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M64 20 C42 20 24 38 24 60 C24 78 38 90 58 90 C70 90 80 84 85 75 C70 78 54 68 54 50 C54 38 58 28 64 20 Z"
        fill="#FFC928"
      />
      {/* Sleepy hat */}
      <path d="M48 22 Q64 8 76 26 Z" fill="#438FE8" />
      <circle cx="76" cy="26" r="5" fill="#FF79B0" />
      {/* Closed eyes */}
      <path
        d="M36 56 Q40 60 44 56"
        stroke="#1E1E2C"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M48 64 Q52 68 56 64"
        stroke="#1E1E2C"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BunnySticker({ className, ...props }: StickerProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Feet */}
      <ellipse cx="38" cy="85" rx="10" ry="5.5" fill="#1E1E2C" />
      <ellipse cx="62" cy="85" rx="10" ry="5.5" fill="#1E1E2C" />
      {/* Ears */}
      <rect x="28" y="10" width="16" height="36" rx="8" fill="#FFF7EE" />
      <rect x="32" y="16" width="8" height="22" rx="4" fill="#FF94B2" />
      <rect x="56" y="10" width="16" height="36" rx="8" fill="#FFF7EE" />
      <rect x="60" y="16" width="8" height="22" rx="4" fill="#FF94B2" />
      {/* Body */}
      <rect x="22" y="34" width="56" height="48" rx="24" fill="#FFF7EE" />
      {/* Face */}
      <ellipse cx="43" cy="55" rx="2.8" ry="4.2" fill="#438FE8" />
      <ellipse cx="57" cy="55" rx="2.8" ry="4.2" fill="#438FE8" />
      <ellipse cx="50" cy="61" rx="3.5" ry="2.5" fill="#FF85B3" />
      <circle cx="34" cy="62" r="4" fill="#FF94B2" opacity="0.6" />
      <circle cx="66" cy="62" r="4" fill="#FF94B2" opacity="0.6" />
    </svg>
  );
}

export function GiftSticker({ className, ...props }: StickerProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Feet */}
      <ellipse cx="38" cy="86" rx="9" ry="5" fill="#1E1E2C" />
      <ellipse cx="62" cy="86" rx="9" ry="5" fill="#1E1E2C" />
      {/* Bow */}
      <ellipse
        cx="40"
        cy="22"
        rx="12"
        ry="8"
        transform="rotate(-20 40 22)"
        fill="#438FE8"
      />
      <ellipse
        cx="60"
        cy="22"
        rx="12"
        ry="8"
        transform="rotate(20 60 22)"
        fill="#438FE8"
      />
      {/* Box */}
      <rect x="20" y="32" width="60" height="50" rx="8" fill="#FF79B0" />
      <rect x="16" y="26" width="68" height="14" rx="5" fill="#FF94C2" />
      {/* Ribbon */}
      <rect x="44" y="26" width="12" height="56" fill="#438FE8" />
      {/* Face */}
      <ellipse cx="43" cy="55" rx="2.8" ry="4" fill="#1E1E2C" />
      <ellipse cx="57" cy="55" rx="2.8" ry="4" fill="#1E1E2C" />
      <path
        d="M46 63 Q50 67 54 63"
        stroke="#C93636"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
