import { useEffect, useRef } from "react";
import "./InfinityLogo.css";

const InfinityLogo = () => {
  const pathRef = useRef(null);
  const glowRef = useRef(null);
  const dotRef = useRef(null);

  return (
    <div className="il-wrapper">
      <div className="il-grid" />
      <div className="il-radial" />

      <div className="il-stage">
        {/* Badge */}
        <div className="il-badge">
          <span className="il-badge-dot" />
          Next Gen Cloud
        </div>

        {/* Infinity SVG */}
        <div className="il-svg-wrap">
          <svg
            width="260"
            height="110"
            viewBox="0 0 260 110"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Infinity Share logo"
          >
            <defs>
              <filter id="glow-filter" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="strong-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Outer glow path */}
            <path
              className="il-path-outer-glow"
              d="M130 55 C130 55 108 14 68 14 C28 14 8 33 8 55 C8 77 28 96 68 96 C108 96 130 55 130 55 C130 55 152 14 192 14 C232 14 252 33 252 55 C252 77 232 96 192 96 C152 96 130 55 130 55Z"
            />

            {/* Mid glow path */}
            <path
              className="il-path-mid-glow"
              d="M130 55 C130 55 108 14 68 14 C28 14 8 33 8 55 C8 77 28 96 68 96 C108 96 130 55 130 55 C130 55 152 14 192 14 C232 14 252 33 252 55 C252 77 232 96 192 96 C152 96 130 55 130 55Z"
            />

            {/* Main path */}
            <path
              ref={pathRef}
              className="il-path-main"
              d="M130 55 C130 55 108 14 68 14 C28 14 8 33 8 55 C8 77 28 96 68 96 C108 96 130 55 130 55 C130 55 152 14 192 14 C232 14 252 33 252 55 C252 77 232 96 192 96 C152 96 130 55 130 55Z"
            />

            {/* Traveling dot */}
            <circle className="il-orbit-dot" r="5">
              <animateMotion
                dur="3s"
                repeatCount="indefinite"
                begin="1.8s"
                path="M130 55 C130 55 108 14 68 14 C28 14 8 33 8 55 C8 77 28 96 68 96 C108 96 130 55 130 55 C130 55 152 14 192 14 C232 14 252 33 252 55 C252 77 232 96 192 96 C152 96 130 55 130 55Z"
              />
            </circle>

            {/* Center crossover dot */}
            <circle ref={dotRef} className="il-center-dot" cx="130" cy="55" r="5" />

            {/* Pulse rings */}
            <circle className="il-pulse-ring il-pulse-1" cx="130" cy="55" r="5" />
            <circle className="il-pulse-ring il-pulse-2" cx="130" cy="55" r="5" />
          </svg>
        </div>

        {/* Brand name */}
        <div className="il-brand">
          <span className="il-brand-white">Infinity</span>
          <span className="il-brand-orange">Share</span>
        </div>

        {/* Divider */}
        <div className="il-divider" />

        {/* Tagline */}
        <p className="il-tagline">Next Generation Cloud Platform</p>

        {/* CTA Buttons (optional — matches HeroSection) */}
        <div className="il-actions">
          <button className="il-btn-primary">Get Started Free</button>
          <button className="il-btn-secondary">Sign In</button>
        </div>
      </div>
    </div>
  );
};

export default InfinityLogo;
