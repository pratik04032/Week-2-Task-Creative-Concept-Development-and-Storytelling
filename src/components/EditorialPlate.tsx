import React from 'react';
import { CampaignBrief } from '../types/campaign';

interface EditorialPlateProps {
  brief: CampaignBrief;
  compact?: boolean;
}

export const EditorialPlate: React.FC<EditorialPlateProps> = ({ brief, compact = false }) => {
  const heroTagline = brief.taglines.find((t) => t.isHero)?.line || brief.taglines[0]?.line || '';
  const preset = brief.presetKey;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-[#E4E4E0] bg-[#141413] text-[#F8F8F6] flex flex-col justify-between ${
        compact ? 'min-h-[260px] p-6' : 'h-full min-h-[380px] p-8'
      }`}
    >
      {/* Bespoke Editorial Architectural Artwork per Hypothetical Brand */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 640 480"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id={`glow-${brief.id}`} cx="72%" cy="28%" r="65%">
            <stop
              offset="0%"
              stopColor={
                preset === 'nori'
                  ? '#1E3A5F'
                  : preset === 'loom'
                  ? '#3E3830'
                  : preset === 'solstice'
                  ? '#34322C'
                  : '#27272A'
              }
              stopOpacity="0.95"
            />
            <stop offset="100%" stopColor="#121211" stopOpacity="1" />
          </radialGradient>
          <linearGradient id={`beam-${brief.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        <rect width="640" height="480" fill={`url(#glow-${brief.id})`} />

        {/* Subtle editorial grid lines */}
        <g stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="1">
          <line x1="160" y1="0" x2="160" y2="480" />
          <line x1="320" y1="0" x2="320" y2="480" />
          <line x1="480" y1="0" x2="480" y2="480" />
          <line x1="0" y1="160" x2="640" y2="160" />
          <line x1="0" y1="320" x2="640" y2="320" />
        </g>

        {preset === 'solstice' && (
          <g>
            {/* Afternoon sunbeam diagonal shadow across plaster */}
            <polygon points="280,0 640,0 640,310 180,480" fill={`url(#beam-${brief.id})`} />
            {/* Concentric acoustic wave arcs */}
            <circle cx="450" cy="220" r="148" fill="none" stroke="#EAE6DC" strokeOpacity="0.12" strokeWidth="1" />
            <circle cx="450" cy="220" r="112" fill="none" stroke="#EAE6DC" strokeOpacity="0.18" strokeWidth="1" />
            <circle cx="450" cy="220" r="76" fill="none" stroke="#EAE6DC" strokeOpacity="0.24" strokeWidth="1" />
            {/* Sculptural stoneware vessel silhouette */}
            <path
              d="M396 320 C396 240 416 175 450 175 C484 175 504 240 504 320 Z"
              fill="#D6D0C4"
              fillOpacity="0.9"
            />
            {/* Brushed brass control dial */}
            <circle cx="450" cy="248" r="14" fill="#B89B67" stroke="#181816" strokeWidth="2" />
            <line x1="450" y1="248" x2="458" y2="240" stroke="#181816" strokeWidth="2" strokeLinecap="round" />
            {/* Travertine plinth */}
            <rect x="330" y="320" width="240" height="22" fill="#A9A295" fillOpacity="0.55" />
          </g>
        )}

        {preset === 'loom' && (
          <g>
            {/* Woven twill warp/weft architectural texture */}
            <g stroke="#E6DFD3" strokeOpacity="0.09" strokeWidth="1">
              {Array.from({ length: 18 }).map((_, idx) => (
                <line
                  key={`twill-${idx}`}
                  x1={290 + idx * 18}
                  y1="40"
                  x2={210 + idx * 18}
                  y2="420"
                />
              ))}
            </g>
            {/* Folded charcoal garment panel */}
            <rect x="320" y="96" width="228" height="260" rx="6" fill="#2A2927" stroke="#5C574F" strokeWidth="1.5" />
            <rect x="348" y="132" width="172" height="188" rx="3" fill="#22211F" stroke="#47433D" strokeWidth="1" />
            {/* Contrasting ecru selvedge mending stitch */}
            <g stroke="#EAE2D3" strokeWidth="2.2" strokeLinecap="round">
              <line x1="398" y1="226" x2="472" y2="226" strokeDasharray="8 6" />
              <line x1="412" y1="216" x2="412" y2="236" />
              <line x1="435" y1="216" x2="435" y2="236" />
              <line x1="458" y1="216" x2="458" y2="236" />
            </g>
            {/* Horn button detail */}
            <circle cx="486" cy="176" r="11" fill="#3D3831" stroke="#EAE2D3" strokeOpacity="0.45" strokeWidth="1.5" />
            <circle cx="483" cy="174" r="1.4" fill="#EAE2D3" />
            <circle cx="489" cy="178" r="1.4" fill="#EAE2D3" />
          </g>
        )}

        {preset === 'nori' && (
          <g>
            {/* Cobalt twilight horizon */}
            <rect x="0" y="0" width="640" height="275" fill="#172A44" fillOpacity="0.55" />
            <line x1="0" y1="275" x2="640" y2="275" stroke="#93C5FD" strokeOpacity="0.28" strokeWidth="1" />
            {/* Frosted smoked-glass bottle */}
            <path
              d="M422 108 L452 108 L452 152 C476 164 484 188 484 218 L484 344 L390 344 L390 218 C390 188 398 164 422 152 Z"
              fill="#CBD5E1"
              fillOpacity="0.2"
              stroke="#E2E8F0"
              strokeOpacity="0.4"
              strokeWidth="1.5"
            />
            {/* Amber botanical fill */}
            <rect x="394" y="216" width="86" height="124" rx="2" fill="#B45309" fillOpacity="0.55" />
            {/* Coupe glass silhouette */}
            <path
              d="M506 238 L586 238 C584 270 564 286 546 286 C528 286 508 270 506 238 Z"
              fill="#D97706"
              fillOpacity="0.42"
              stroke="#F8FAFC"
              strokeOpacity="0.45"
              strokeWidth="1.4"
            />
            <line x1="546" y1="286" x2="546" y2="342" stroke="#F8FAFC" strokeOpacity="0.45" strokeWidth="1.4" />
            <line x1="522" y1="342" x2="570" y2="342" stroke="#F8FAFC" strokeOpacity="0.45" strokeWidth="1.4" />
          </g>
        )}

        {preset === 'blank' && (
          <g>
            {/* Editorial golden-ratio framing marks for original concept */}
            <rect x="330" y="90" width="230" height="290" fill="none" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="1" />
            <circle cx="445" cy="235" r="88" fill="none" stroke="#2563EB" strokeOpacity="0.55" strokeWidth="1.5" />
            <line x1="330" y1="235" x2="560" y2="235" stroke="#FFFFFF" strokeOpacity="0.14" />
            <line x1="445" y1="90" x2="445" y2="380" stroke="#FFFFFF" strokeOpacity="0.14" />
          </g>
        )}
      </svg>

      {/* Top Editorial Specimen Index */}
      <div className="relative z-10 flex items-center justify-between gap-4 text-xs text-[#D4D4CE]">
        <span className="font-mono-tabular">
          Campaign Plate · {brief.archetype}
        </span>
        <span className="font-mono-tabular text-[#A3A39C]">
          {brief.submissionDate || '2026'}
        </span>
      </div>

      {/* Bottom Campaign Monograph Lockup with Measured Scrim */}
      <div className="relative z-10 mt-auto pt-16">
        <div className="max-w-md space-y-2.5">
          <p className="text-xs font-medium tracking-wide text-[#CBD5E1]">
            {brief.brandName || 'Your Hypothetical Brand'}
            {brief.productCategory ? ` · ${brief.productCategory}` : ''}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-medium leading-tight text-white text-balance">
            {brief.campaignTitle || 'Untitled Creative Concept'}
          </h2>
          {heroTagline && (
            <p className="font-display italic text-base text-[#E4E4E0]">
              “{heroTagline}”
            </p>
          )}
        </div>

        {/* Art Direction Color Swatch Ledger */}
        <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4 text-xs text-[#A3A39C]">
          <div className="flex items-center gap-2">
            {[
              brief.palette.canvas,
              brief.palette.surface,
              brief.palette.secondary,
              brief.palette.accent,
            ].map((hex, i) => (
              <span
                key={`${hex}-${i}`}
                className="inline-block h-3.5 w-3.5 rounded-sm border border-white/25"
                style={{ backgroundColor: hex }}
                title={hex}
              />
            ))}
            <span className="ml-1.5 font-mono-tabular text-[11px]">Palette Specimen</span>
          </div>
          <span className="font-mono-tabular text-[11px]">{brief.mediaChannels.length} Channels</span>
        </div>
      </div>
    </div>
  );
};
