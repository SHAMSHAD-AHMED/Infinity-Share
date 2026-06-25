import React from "react";
import "./HeroSection.css";

const HeroSection = ({ openSignIn, openSignUp }) => {
  return (
    <div className="il-wrapper">
      <div className="il-grid"></div>
      <div className="il-radial"></div>

      <div className="il-stage">
        <div className="il-badge">
          <span className="il-badge-dot"></span>
          Next Gen Cloud
        </div>

        {/* Craiyon Style Infinity */}
        <div className="il-svg-wrap">
          <svg
            width="340"
            height="180"
            viewBox="0 0 340 180"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="infinityGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ff5a1f" />
                <stop offset="50%" stopColor="#ff7a1f" />
                <stop offset="100%" stopColor="#ffb21f" />
              </linearGradient>

              <path
                id="motionPath"
                d="
                  M170 90
                  C145 35, 65 35, 65 90
                  C65 145, 145 145, 170 90
                  C195 35, 275 35, 275 90
                  C275 145, 195 145, 170 90
                "
              />
            </defs>

            {/* Infinity Ribbon */}
            <path
              d="
                M170 90
                C145 35, 65 35, 65 90
                C65 145, 145 145, 170 90
                C195 35, 275 35, 275 90
                C275 145, 195 145, 170 90
              "
              fill="none"
              stroke="url(#infinityGradient)"
              strokeWidth="18"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Moving Dot */}
            <circle r="6" fill="white">
              <animateMotion dur="4s" repeatCount="indefinite">
                <mpath href="#motionPath" />
              </animateMotion>
            </circle>
          </svg>
        </div>

        <div className="il-brand">
          <span className="il-brand-white">Infinity </span>
          <span className="il-brand-orange">Share</span>
        </div>

        <div className="il-divider"></div>

        <p className="il-tagline">
          Upload, manage, and share your files securely. Accessible anywhere, anytime.
        </p>

        <div className="il-actions">
          <button className="il-btn-primary" onClick={openSignUp}>
            Get Started Free
          </button>

          <button className="il-btn-secondary" onClick={openSignIn}>
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;