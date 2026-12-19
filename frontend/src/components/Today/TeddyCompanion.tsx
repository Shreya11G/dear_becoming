import React, { useEffect, useId, useState } from 'react';
import { CloudRain, Heart, Sparkles } from 'lucide-react';
import type { TeddyMood } from '../../types/planner.types';
import './TeddyCompanion.css';

interface TeddyCompanionProps {
  mood: TeddyMood;
  doneCount: number;
  totalCount: number;
  firstName: string;
  hopTrigger: number;
}

export const TeddyCompanion: React.FC<TeddyCompanionProps> = ({
  mood,
  doneCount,
  totalCount,
  firstName,
  hopTrigger,
}) => {
  const uid = useId().replace(/:/g, '');
  const [hopping, setHopping] = useState(false);

  useEffect(() => {
    if (hopTrigger <= 0) return;
    const startTimer = setTimeout(() => setHopping(true), 0);
    const endTimer = setTimeout(() => setHopping(false), 500);
    return () => {
      clearTimeout(startTimer);
      clearTimeout(endTimer);
    };
  }, [hopTrigger]);

  const halfTarget = Math.ceil(totalCount / 2);
  const remainingHalf = Math.max(0, halfTarget - doneCount);
  const remainingAll = Math.max(0, totalCount - doneCount);

  const speechText = (() => {
    if (totalCount === 0) {
      return `No tasks scheduled today yet, ${firstName}! Add some in Planner so Teddy can cheer you on!`;
    }
    if (mood === 'celebrate') {
      return `Yay ${firstName}! All ${totalCount}/${totalCount} tasks done — Teddy is jumping for joy & your streak is safe!`;
    }
    if (mood === 'happy') {
      return `You passed halfway, ${firstName}! Finish ${remainingAll} more task${remainingAll === 1 ? '' : 's'} to make Teddy jump & lock in today's streak!`;
    }
    return `Teddy feels sad below half... finish ${remainingHalf} more task${remainingHalf === 1 ? '' : 's'} to cheer him up!`;
  })();

  const furId = `${uid}-fur`;
  const furDarkId = `${uid}-fur-dark`;
  const creamId = `${uid}-cream`;
  const noseId = `${uid}-nose`;
  const bowId = `${uid}-bow`;
  const bowDarkId = `${uid}-bow-dark`;

  return (
    <section className="cute-card teddy-card" aria-label="Teddy Companion">
      <div className="teddy-header">
        <span className="teddy-eyebrow">TEDDY COMPANION</span>
        <span className={`teddy-mood-pill ${mood}`}>
          {mood === 'sad' && (
            <>
              <CloudRain size={13} />
              <span>Feeling Sad</span>
            </>
          )}
          {mood === 'happy' && (
            <>
              <Heart size={13} />
              <span>Feeling Happy</span>
            </>
          )}
          {mood === 'celebrate' && (
            <>
              <Sparkles size={13} />
              <span>Jumping with Joy</span>
            </>
          )}
        </span>
      </div>

      <div className={`teddy-stage ${mood}`}>
        <svg
          viewBox="0 0 180 180"
          className={`teddy-svg mood-${mood} ${hopping ? 'is-hopping' : ''}`}
          role="img"
          aria-label={`Plush teddy bear looking ${mood === 'celebrate' ? 'overjoyed and jumping' : mood}`}
        >
          <defs>
            {/* Warm golden-honey 3D plush fur */}
            <radialGradient id={furId} cx="42%" cy="34%" r="64%">
              <stop offset="0%" stopColor="#F9C578" />
              <stop offset="55%" stopColor="#E1893D" />
              <stop offset="100%" stopColor="#A9531E" />
            </radialGradient>

            {/* Deeper amber fur for ears, arms, legs */}
            <radialGradient id={furDarkId} cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#E99A4E" />
              <stop offset="65%" stopColor="#C46A28" />
              <stop offset="100%" stopColor="#8F4114" />
            </radialGradient>

            {/* Fluffy warm cream plush muzzle, belly & paw pads */}
            <radialGradient id={creamId} cx="45%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFF9F1" />
              <stop offset="70%" stopColor="#FCE7CE" />
              <stop offset="100%" stopColor="#E9C39D" />
            </radialGradient>

            {/* Glossy 3D dark nose */}
            <radialGradient id={noseId} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#5C444D" />
              <stop offset="55%" stopColor="#2B1C22" />
              <stop offset="100%" stopColor="#140B0E" />
            </radialGradient>

            {/* Silky crimson-rose ribbon bow */}
            <linearGradient id={bowId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="55%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#9F1239" />
            </linearGradient>

            <linearGradient id={bowDarkId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#BE123C" />
              <stop offset="100%" stopColor="#881337" />
            </linearGradient>
          </defs>

          {/* Soft Ground Shadow */}
          <ellipse
            className="teddy-ground-shadow"
            cx="90"
            cy="168"
            rx="46"
            ry="7"
            fill="#8D4925"
            opacity="0.22"
          />

          {/* Mood Ambient Effects */}
          {mood === 'sad' && (
            <g>
              <path
                d="M124 26 C124 20 131 16 137 19 C140 14 150 15 152 22 C157 22 160 26 159 31 C159 35 155 38 150 38 L128 38 C122 38 119 32 124 26 Z"
                fill="#E0F2FE"
                stroke="#38BDF8"
                strokeWidth="1.6"
              />
              <line
                className="teddy-rain-drop-1"
                x1="131"
                y1="42"
                x2="129"
                y2="49"
                stroke="#38BDF8"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <line
                className="teddy-rain-drop-2"
                x1="141"
                y1="43"
                x2="139"
                y2="50"
                stroke="#38BDF8"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <line
                className="teddy-rain-drop-3"
                x1="151"
                y1="42"
                x2="149"
                y2="49"
                stroke="#38BDF8"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </g>
          )}

          {mood === 'happy' && (
            <g>
              <path
                className="teddy-float-heart"
                d="M148 34 C148 29 142 27 139 31 C136 27 130 29 130 34 C130 40 139 46 139 46 C139 46 148 40 148 34 Z"
                fill="#F43F5E"
              />
              <path
                className="teddy-twinkle"
                d="M34 32 L36.5 38 L42.5 40.5 L36.5 43 L34 49 L31.5 43 L25.5 40.5 L31.5 38 Z"
                fill="#FBBF24"
              />
            </g>
          )}

          {mood === 'celebrate' && (
            <g>
              <path
                className="teddy-float-heart"
                d="M99 17 C99 12 93 10 90 14 C87 10 81 12 81 17 C81 23 90 28 90 28 C90 28 99 23 99 17 Z"
                fill="#EC4899"
              />
              <path
                className="teddy-twinkle"
                d="M28 30 L31 37 L38 40 L31 43 L28 50 L25 43 L18 40 L25 37 Z"
                fill="#FBBF24"
              />
              <path
                className="teddy-twinkle"
                d="M150 30 L153 37 L160 40 L153 43 L150 50 L147 43 L140 40 L147 37 Z"
                fill="#10B981"
              />
              <circle className="teddy-confetti" cx="46" cy="24" r="3.5" fill="#C084FC" />
              <circle className="teddy-confetti" cx="136" cy="22" r="3.5" fill="#F472B6" />
              <rect
                className="teddy-confetti"
                x="156"
                y="62"
                width="6"
                height="6"
                rx="1.5"
                fill="#FBBF24"
                transform="rotate(20 159 65)"
              />
              <rect
                className="teddy-confetti"
                x="18"
                y="64"
                width="6"
                height="6"
                rx="1.5"
                fill="#38BDF8"
                transform="rotate(-18 21 67)"
              />
            </g>
          )}

          {/* Main Animated Plush Bear */}
          <g className="teddy-body-group">
            {/* Arms */}
            {mood === 'celebrate' ? (
              <>
                <g className="teddy-arm-left">
                  <ellipse
                    cx="46"
                    cy="94"
                    rx="12"
                    ry="21"
                    transform="rotate(-48 46 94)"
                    fill={`url(#${furDarkId})`}
                  />
                  <circle cx="34" cy="82" r="7.5" fill={`url(#${creamId})`} opacity="0.55" />
                </g>
                <g className="teddy-arm-right">
                  <ellipse
                    cx="134"
                    cy="94"
                    rx="12"
                    ry="21"
                    transform="rotate(48 134 94)"
                    fill={`url(#${furDarkId})`}
                  />
                  <circle cx="146" cy="82" r="7.5" fill={`url(#${creamId})`} opacity="0.55" />
                </g>
              </>
            ) : mood === 'sad' ? (
              <>
                <ellipse
                  cx="51"
                  cy="118"
                  rx="11.5"
                  ry="20"
                  transform="rotate(14 51 118)"
                  fill={`url(#${furDarkId})`}
                />
                <ellipse
                  cx="129"
                  cy="118"
                  rx="11.5"
                  ry="20"
                  transform="rotate(-14 129 118)"
                  fill={`url(#${furDarkId})`}
                />
              </>
            ) : (
              <>
                <ellipse
                  cx="49"
                  cy="115"
                  rx="12"
                  ry="20"
                  transform="rotate(24 49 115)"
                  fill={`url(#${furDarkId})`}
                />
                <ellipse
                  cx="131"
                  cy="115"
                  rx="12"
                  ry="20"
                  transform="rotate(-24 131 115)"
                  fill={`url(#${furDarkId})`}
                />
              </>
            )}

            {/* Torso */}
            <ellipse cx="90" cy="122" rx="34" ry="33" fill={`url(#${furId})`} />

            {/* Fluffy Cream Tummy Fur Patch */}
            <path
              d="M90 99 C76 99 68 112 70 129 C72 141 80 148 90 148 C100 148 108 141 110 129 C112 112 104 99 90 99 Z"
              fill={`url(#${creamId})`}
            />
            {mood === 'celebrate' && (
              <path
                d="M90 132 C84 127 80 123 80 119 C80 116 82.8 114 85.5 114 C87.4 114 89.1 115.2 90 116.8 C90.9 115.2 92.6 114 94.5 114 C97.2 114 100 116 100 119 C100 123 96 127 90 132 Z"
                fill="#F43F5E"
                opacity="0.9"
              />
            )}

            {/* Sitting Chubby Paws / Feet (matching uploaded bear) */}
            <g>
              {/* Left Foot */}
              <ellipse
                cx="63"
                cy="145"
                rx="17"
                ry="21"
                transform="rotate(-22 63 145)"
                fill={`url(#${furDarkId})`}
              />
              <ellipse
                cx="63"
                cy="147"
                rx="11"
                ry="14"
                transform="rotate(-22 63 147)"
                fill={`url(#${creamId})`}
              />
              {/* Cute Fur Tufts on Left Foot */}
              <path
                d="M47 132 L44 126 L51 129 L52 123 L57 128"
                fill="none"
                stroke="#F5B25F"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Right Foot */}
              <ellipse
                cx="117"
                cy="145"
                rx="17"
                ry="21"
                transform="rotate(22 117 145)"
                fill={`url(#${furDarkId})`}
              />
              <ellipse
                cx="117"
                cy="147"
                rx="11"
                ry="14"
                transform="rotate(22 117 147)"
                fill={`url(#${creamId})`}
              />
              {/* Cute Fur Tufts on Right Foot */}
              <path
                d="M133 132 L136 126 L129 129 L128 123 L123 128"
                fill="none"
                stroke="#F5B25F"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Lush Crimson-Rose Ribbon Bow Tie */}
            <g>
              {/* Hanging Ribbon Tails */}
              <path
                d="M84 103 L75 119 L83 116 L88 104 Z"
                fill={`url(#${bowDarkId})`}
              />
              <path
                d="M96 103 L105 119 L97 116 L92 104 Z"
                fill={`url(#${bowDarkId})`}
              />
              {/* Left & Right Bow Loops */}
              <path
                d="M88 99 C76 91 66 93 66 101 C66 109 76 111 88 103 Z"
                fill={`url(#${bowId})`}
              />
              <path
                d="M92 99 C104 91 114 93 114 101 C114 109 104 111 92 103 Z"
                fill={`url(#${bowId})`}
              />
              {/* Inner Bow Folds */}
              <path d="M87 100 L74 98 L75 103 Z" fill="#881337" opacity="0.35" />
              <path d="M93 100 L106 98 L105 103 Z" fill="#881337" opacity="0.35" />
              {/* Center Bow Knot */}
              <rect x="85" y="96" width="10" height="10" rx="4" fill={`url(#${bowId})`} />
            </g>

            {/* Head Group (Ears, Fur Tufts, Face) */}
            <g className="teddy-head-group">
              {/* Left Fluffy Ear */}
              <g className="teddy-ear-left">
                <circle cx="56" cy="49" r="17" fill={`url(#${furDarkId})`} />
                <path
                  d="M42 40 L39 34 L46 36 L48 30 L53 34"
                  fill="#F9C578"
                />
                <circle cx="56" cy="50" r="10.5" fill={`url(#${creamId})`} />
              </g>

              {/* Right Fluffy Ear */}
              <g className="teddy-ear-right">
                <circle cx="124" cy="49" r="17" fill={`url(#${furDarkId})`} />
                <path
                  d="M138 40 L141 34 L134 36 L132 30 L127 34"
                  fill="#F9C578"
                />
                <circle cx="124" cy="50" r="10.5" fill={`url(#${creamId})`} />
              </g>

              {/* Top Head Hair Tuft (like the uploaded bear!) */}
              <path
                d="M84 35 C82 26 88 22 90 31 C93 21 100 24 96 34 C101 27 105 31 99 37 Z"
                fill="#F5B25F"
              />

              {/* Cheek Fur Tufts */}
              <path d="M51 73 L44 72 L49 77 L44 80 L52 82 Z" fill="#E1893D" />
              <path d="M129 73 L136 72 L131 77 L136 80 L128 82 Z" fill="#E1893D" />

              {/* Main Rounded Plush Head */}
              <ellipse cx="90" cy="68" rx="38" ry="34" fill={`url(#${furId})`} />

              {/* Plush Cream Muzzle */}
              <ellipse cx="90" cy="79" rx="19" ry="14" fill={`url(#${creamId})`} />

              {/* Glossy 3D Nose */}
              <path
                d="M82 72 C82 68.5 85.5 67 90 67 C94.5 67 98 68.5 98 72 C98 75.5 93.5 79 90 79 C86.5 79 82 75.5 82 72 Z"
                fill={`url(#${noseId})`}
              />
              {/* Nose Specular Shine */}
              <ellipse
                cx="87.5"
                cy="70.2"
                rx="4.2"
                ry="1.7"
                transform="rotate(-12 87.5 70.2)"
                fill="#FFFFFF"
                opacity="0.72"
              />

              {/* Mood Expressions */}
              {mood === 'sad' && (
                <g>
                  {/* Worried Eyebrows */}
                  <path
                    d="M66 54 Q72 51 77 55"
                    fill="none"
                    stroke="#3E2216"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M114 54 Q108 51 103 55"
                    fill="none"
                    stroke="#3E2216"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {/* Teary Glossy Eyes */}
                  <g className="teddy-eye-blink">
                    <circle cx="74" cy="64" r="5.5" fill="#231410" />
                    <circle cx="72.4" cy="62" r="2" fill="#FFFFFF" />
                    <circle cx="76" cy="65.8" r="1" fill="#FFFFFF" />
                    <circle cx="106" cy="64" r="5.5" fill="#231410" />
                    <circle cx="104.4" cy="62" r="2" fill="#FFFFFF" />
                    <circle cx="108" cy="65.8" r="1" fill="#FFFFFF" />
                  </g>

                  {/* Animated Teardrop */}
                  <path
                    className="teddy-tear-drop"
                    d="M68 70 C65.5 74 64.5 76.5 66.5 78.5 C68 79.8 70.5 78.8 70.5 76.5 C70.5 74.5 69.2 72 68 70 Z"
                    fill="#38BDF8"
                  />

                  {/* Sad Pout Mouth */}
                  <path
                    d="M90 79 L90 83"
                    stroke="#3E2216"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M82 87 Q90 81 98 87"
                    fill="none"
                    stroke="#3E2216"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </g>
              )}

              {mood === 'happy' && (
                <g>
                  {/* Warm Raised Eyebrows */}
                  <path
                    d="M67 51 Q73 47 78 51"
                    fill="none"
                    stroke="#3E2216"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M102 51 Q107 47 113 51"
                    fill="none"
                    stroke="#3E2216"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {/* Big Glossy Sparkling Eyes with Blink */}
                  <g className="teddy-eye-blink">
                    <circle cx="74" cy="63" r="6" fill="#231410" />
                    <circle cx="72" cy="60.8" r="2.3" fill="#FFFFFF" />
                    <circle cx="76.2" cy="65.2" r="1.1" fill="#FFFFFF" />

                    <circle cx="106" cy="63" r="6" fill="#231410" />
                    <circle cx="104" cy="60.8" r="2.3" fill="#FFFFFF" />
                    <circle cx="108.2" cy="65.2" r="1.1" fill="#FFFFFF" />
                  </g>

                  {/* Rosy Plush Cheeks */}
                  <ellipse cx="64" cy="74" rx="6" ry="3.6" fill="#FB7185" opacity="0.45" />
                  <ellipse cx="116" cy="74" rx="6" ry="3.6" fill="#FB7185" opacity="0.45" />

                  {/* Open Cheerful Smile + Cute Pink Tongue (matching uploaded bear!) */}
                  <path
                    d="M90 79 L90 81.5"
                    stroke="#3E2216"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M78 81 Q90 85 102 81"
                    fill="none"
                    stroke="#3E2216"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path d="M81 82 Q90 94 99 82 Z" fill="#4A1D24" />
                  <path d="M85 88 Q90 92 95 88 Q92 85 90 86 Q88 85 85 88 Z" fill="#FB7185" />
                </g>
              )}

              {mood === 'celebrate' && (
                <g>
                  {/* Happy Raised Eyebrows */}
                  <path
                    d="M66 49 Q73 44 79 49"
                    fill="none"
                    stroke="#3E2216"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M101 49 Q107 44 114 49"
                    fill="none"
                    stroke="#3E2216"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />

                  {/* Overjoyed ^ ^ Eyes */}
                  <path
                    d="M67 64 Q74 56 81 64"
                    fill="none"
                    stroke="#2B1610"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M99 64 Q106 56 113 64"
                    fill="none"
                    stroke="#2B1610"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />

                  {/* Bright Rosy Cheeks */}
                  <ellipse cx="63" cy="73" rx="6.5" ry="4" fill="#F43F5E" opacity="0.48" />
                  <ellipse cx="117" cy="73" rx="6.5" ry="4" fill="#F43F5E" opacity="0.48" />

                  {/* Big Joyful Open Laugh + Tongue */}
                  <path
                    d="M77 80 Q90 84 103 80"
                    fill="none"
                    stroke="#3E2216"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path d="M79 81 Q90 97 101 81 Z" fill="#4A1D24" />
                  <path d="M84 88 Q90 95 96 88 Q93 85 90 86.5 Q87 85 84 88 Z" fill="#FB7185" />
                </g>
              )}
            </g>
          </g>
        </svg>
      </div>

      <div className="teddy-speech">{speechText}</div>

      <div className="teddy-legend" aria-label="Teddy Mood Tiers">
        <span className={`teddy-legend-pill sad ${mood === 'sad' ? 'active' : ''}`}>
          &lt;50% Sad
        </span>
        <span className={`teddy-legend-pill happy ${mood === 'happy' ? 'active' : ''}`}>
          50%+ Happy
        </span>
        <span className={`teddy-legend-pill celebrate ${mood === 'celebrate' ? 'active' : ''}`}>
          100% Jump
        </span>
      </div>
    </section>
  );
};
