import React from 'react';
import { EmotionalBeat } from '../types/campaign';

interface EmotionalArcChartProps {
  beats: EmotionalBeat[];
  onChangeBeat: (id: string, patch: Partial<EmotionalBeat>) => void;
}

export const EmotionalArcChart: React.FC<EmotionalArcChartProps> = ({ beats, onChangeBeat }) => {
  const width = 760;
  const height = 220;
  const padX = 56;
  const padTop = 28;
  const padBottom = 42;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const points = beats.map((beat, idx) => {
    const x =
      beats.length > 1 ? padX + (idx / (beats.length - 1)) * plotW : padX + plotW / 2;
    const clamped = Math.max(10, Math.min(95, beat.intensity));
    const y = padTop + plotH - (clamped / 100) * plotH;
    return { x, y, beat };
  });

  // Smooth cubic bezier path through beats
  const pathD = points.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`;
    const prev = points[idx - 1];
    const cpX = (prev.x + pt.x) / 2;
    return `${acc} C ${cpX} ${prev.y}, ${cpX} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  const areaD =
    points.length > 1
      ? `${pathD} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${
          padTop + plotH
        } Z`
      : '';

  return (
    <div className="space-y-6">
      <div className="overflow-x-auto rounded-xl border border-[#E4E4E0] bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-display text-lg font-medium text-[#141413]">
              Emotional Arc &amp; Pacing Curve
            </h4>
            <p className="text-xs text-[#575752]">
              Adjust each beat below to calibrate tension escalation, turning point, and emotional payoff.
            </p>
          </div>
          <span className="font-mono-tabular text-xs text-[#575752]">
            5 Narrative Beats · Intensity 10–95%
          </span>
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full min-w-[520px]"
          role="img"
          aria-label="Campaign narrative emotional arc curve"
        >
          <defs>
            <linearGradient id="arcFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal reference grid */}
          {[25, 50, 75].map((pct) => {
            const y = padTop + plotH - (pct / 100) * plotH;
            return (
              <g key={pct}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke="#E4E4E0"
                  strokeDasharray="3 4"
                />
                <text
                  x={padX - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#7A7A73] text-[10px]"
                  style={{ fontFamily: 'IBM Plex Mono, monospace' }}
                >
                  {pct}
                </text>
              </g>
            );
          })}

          {/* Baseline */}
          <line
            x1={padX}
            y1={padTop + plotH}
            x2={width - padX}
            y2={padTop + plotH}
            stroke="#D6D6D1"
          />

          {/* Area fill & Curve */}
          {areaD && <path d={areaD} fill="url(#arcFill)" />}
          {pathD && (
            <path
              d={pathD}
              fill="none"
              stroke="#2563EB"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}

          {/* Plot points and labels */}
          {points.map(({ x, y, beat }, idx) => (
            <g key={beat.id}>
              <line
                x1={x}
                y1={y}
                x2={x}
                y2={padTop + plotH}
                stroke="#2563EB"
                strokeOpacity="0.2"
                strokeDasharray="2 3"
              />
              <circle
                cx={x}
                cy={y}
                r="6"
                fill="#FFFFFF"
                stroke="#2563EB"
                strokeWidth="2.5"
              />
              <text
                x={x}
                y={y - 12}
                textAnchor="middle"
                className="fill-[#141413] text-[11px] font-medium"
                style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
              >
                {beat.emotionLabel || `Beat ${idx + 1}`}
              </text>
              <text
                x={x}
                y={padTop + plotH + 20}
                textAnchor="middle"
                className="fill-[#575752] text-[11px]"
                style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
              >
                {beat.stage}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Beat editors */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
        {beats.map((beat, idx) => (
          <div
            key={beat.id}
            className="flex flex-col justify-between gap-3 rounded-xl border border-[#E4E4E0] bg-white p-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#575752]">
                <span className="font-mono-tabular">0{idx + 1}</span>
                <span className="font-mono-tabular text-[#2563EB]">{beat.intensity}%</span>
              </div>
              <p className="text-xs font-semibold text-[#141413]">{beat.stage}</p>
              <input
                type="text"
                value={beat.emotionLabel}
                onChange={(e) => onChangeBeat(beat.id, { emotionLabel: e.target.value })}
                placeholder="Emotion label"
                aria-label={`${beat.stage} emotion label`}
                className="w-full rounded-md border border-[#E4E4E0] bg-[#F8F8F6] px-2.5 py-1.5 text-xs text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
              <textarea
                rows={3}
                value={beat.beatNote}
                onChange={(e) => onChangeBeat(beat.id, { beatNote: e.target.value })}
                placeholder="What shifts emotionally at this beat?"
                aria-label={`${beat.stage} narrative note`}
                className="w-full resize-none rounded-md border border-[#E4E4E0] bg-[#F8F8F6] px-2.5 py-1.5 text-xs leading-relaxed text-[#2C2C2A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="sr-only" htmlFor={`intensity-${beat.id}`}>
                Emotional intensity for {beat.stage}
              </label>
              <input
                id={`intensity-${beat.id}`}
                type="range"
                min={10}
                max={95}
                value={beat.intensity}
                onChange={(e) =>
                  onChangeBeat(beat.id, { intensity: Number(e.target.value) })
                }
                className="editorial-slider w-full"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
