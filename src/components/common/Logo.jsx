import React from "react"

export default function Logo({
  size = "md",
  className = "",
}) {
  const sizeMap = {
    sm: {
      iconWidth: 28,
      iconHeight: 25,
      textSize: "text-lg",
    },
    md: {
      iconWidth: 34,
      iconHeight: 30,
      textSize: "text-2xl",
    },
    lg: {
      iconWidth: 42,
      iconHeight: 37,
      textSize: "text-3xl",
    },
  }

  const { iconWidth, iconHeight, textSize } = sizeMap[size] || sizeMap.md

  return (
    <div
      className={`group inline-flex items-center gap-2 select-none transition-transform duration-200 hover:opacity-95 ${className}`}
    >
      {/* ─── FREESTANDING VECTOR EDUNEXA CAP EMBLEM ─── */}
      <div
        className="relative flex items-center justify-center shrink-0"
        style={{ width: iconWidth, height: iconHeight }}
      >
        <svg
          viewBox="0 0 34 30"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-[0_2px_10px_rgba(255,214,10,0.3)] transition-transform duration-200 group-hover:scale-105"
        >
          <defs>
            {/* Signature EduNexa Gold Gradient */}
            <linearGradient
              id="edunexa-cap-gold"
              x1="2"
              y1="3"
              x2="32"
              y2="25"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFF970" />
              <stop offset="45%" stopColor="#FFD60A" />
              <stop offset="100%" stopColor="#E7C009" />
            </linearGradient>

            {/* Glowing Emerald / Cyan Accent Gradient */}
            <linearGradient
              id="edunexa-cyan-glow"
              x1="0"
              y1="0"
              x2="1"
              y2="1"
            >
              <stop offset="0%" stopColor="#44E4BF" />
              <stop offset="100%" stopColor="#06D6A0" />
            </linearGradient>
          </defs>

          {/* Top Diamond Mortarboard Plane */}
          <path
            d="M17 3L32 10.5L17 18L2 10.5L17 3Z"
            fill="url(#edunexa-cap-gold)"
          />

          {/* Center Dark Aperture / Negative Space */}
          <path
            d="M17 7.5L21.5 10.5L17 13.5L12.5 10.5L17 7.5Z"
            fill="#000814"
          />

          {/* Central Radiant Emerald Nexus Beacon */}
          <circle
            cx="17"
            cy="10.5"
            r="1.8"
            fill="url(#edunexa-cyan-glow)"
          />

          {/* Curved Lower Arch / Cap Body */}
          <path
            d="M8.5 13.5V18.5C8.5 22 12.3 25 17 25C21.7 25 25.5 22 25.5 18.5V13.5"
            stroke="url(#edunexa-cap-gold)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Modern Flowing Tassel in Caribbean Green */}
          <path
            d="M32 10.5V20.5C32 22 30.5 22.8 29.5 22.8"
            stroke="url(#edunexa-cyan-glow)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle
            cx="29.5"
            cy="23"
            r="1.4"
            fill="#06D6A0"
          />
        </svg>
      </div>

      {/* ─── PURE WORDMARK TYPOGRAPHY ─── */}
      <div className="flex items-center tracking-tight leading-none">
        <span
          className={`${textSize} font-bold text-richblack-5 font-inter tracking-tight`}
        >
          Edu
        </span>
        <span
          className={`${textSize} font-black text-yellow-50 font-inter tracking-tight`}
        >
          Nexa
        </span>
      </div>
    </div>
  )
}
