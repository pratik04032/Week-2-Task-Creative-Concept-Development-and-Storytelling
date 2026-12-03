import React, { useState } from 'react';
import { Plus, Star, Trash2 } from 'lucide-react';
import { AlignmentPillar, CampaignBrief, TaglineCandidate } from '../types/campaign';
import { analyzeProse } from '../utils/copyMetrics';

interface CopyAlignmentSectionProps {
  brief: CampaignBrief;
  onUpdate: (patch: Partial<CampaignBrief>) => void;
}

type CopyTab = 'filmScript' | 'printManifesto' | 'oohSeries';

const TAGLINE_CHANNELS: TaglineCandidate['channel'][] = [
  'Hero Campaign',
  'Print & OOH',
  'Film End-Card',
  'Digital & Social',
];

export const CopyAlignmentSection: React.FC<CopyAlignmentSectionProps> = ({ brief, onUpdate }) => {
  const [activeCopyTab, setActiveCopyTab] = useState<CopyTab>('printManifesto');

  const updateTagline = (id: string, patch: Partial<TaglineCandidate>) => {
    onUpdate({
      taglines: brief.taglines.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    });
  };

  const setHeroTagline = (id: string) => {
    onUpdate({
      taglines: brief.taglines.map((t) => ({ ...t, isHero: t.id === id })),
    });
  };

  const addTagline = () => {
    const next: TaglineCandidate = {
      id: `tg-${Date.now()}`,
      line: '',
      channel: 'Print & OOH',
      cadenceNote: '',
      rationale: '',
      isHero: brief.taglines.length === 0,
    };
    onUpdate({ taglines: [...brief.taglines, next] });
  };

  const removeTagline = (id: string) => {
    if (brief.taglines.length <= 1) return;
    const filtered = brief.taglines.filter((t) => t.id !== id);
    if (!filtered.some((t) => t.isHero) && filtered.length > 0) {
      filtered[0] = { ...filtered[0], isHero: true };
    }
    onUpdate({ taglines: filtered });
  };

  const updateAlignment = (id: string, patch: Partial<AlignmentPillar>) => {
    onUpdate({
      alignmentMatrix: brief.alignmentMatrix.map((a) =>
        a.id === id ? { ...a, ...patch } : a
      ),
    });
  };

  const currentCopyText = brief.copyPieces[activeCopyTab];
  const telemetry = analyzeProse(currentCopyText);

  return (
    <div className="space-y-10">
      {/* Chapter Header */}
      <div className="border-b border-[#E4E4E0] pb-6">
        <p className="text-xs text-[#575752]">
          Step 04 of 05 · Innovative Copywriting · Strategic Alignment
        </p>
        <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#141413]">
          04. Taglines, Campaign Copy &amp; Brand Alignment
        </h2>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-[#575752]">
          Craft sharp taglines and multi-format campaign copy, inspect sentence cadence and sensory
          language, and prove explicitly how your narrative aligns with brand values and marketing
          objectives.
        </p>
      </div>

      {/* Taglines & Slogans Workshop */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl font-medium text-[#141413]">
              Taglines &amp; Slogans Workshop
            </h3>
            <p className="mt-1 text-sm text-[#575752]">
              Develop multiple candidates across formats and star the primary Hero Tagline for your
              cover sheet.
            </p>
          </div>
          <button
            type="button"
            onClick={addTagline}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-4 py-2 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Tagline
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {brief.taglines.map((tg, idx) => (
            <div
              key={tg.id}
              className={`rounded-xl border bg-white p-5 space-y-4 transition-colors ${
                tg.isHero ? 'border-[#2563EB]' : 'border-[#E4E4E0]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#575752]">
                  <span className="font-mono-tabular">0{idx + 1}</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setHeroTagline(tg.id)}
                    className={`inline-flex items-center gap-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                      tg.isHero
                        ? 'text-[#2563EB]'
                        : 'text-[#575752] hover:text-[#141413]'
                    }`}
                  >
                    <Star
                      className="h-3.5 w-3.5"
                      fill={tg.isHero ? 'currentColor' : 'none'}
                    />
                    {tg.isHero ? 'Hero Tagline' : 'Set as Hero'}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={tg.channel}
                    aria-label="Tagline channel fit"
                    onChange={(e) =>
                      updateTagline(tg.id, {
                        channel: e.target.value as TaglineCandidate['channel'],
                      })
                    }
                    className="rounded-md border border-[#E4E4E0] bg-[#F8F8F6] px-2.5 py-1 text-xs text-[#141413] focus:border-[#2563EB] focus:outline-none"
                  >
                    {TAGLINE_CHANNELS.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                  {brief.taglines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTagline(tg.id)}
                      aria-label="Delete tagline"
                      className="p-1 text-[#A3A39C] hover:text-[#DC2626] transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <input
                type="text"
                value={tg.line}
                onChange={(e) => updateTagline(tg.id, { line: e.target.value })}
                placeholder="Write a crisp, rhythmic tagline..."
                className="w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 font-display text-lg text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[#575752]">
                    Language &amp; Rhythm Note
                  </label>
                  <input
                    type="text"
                    value={tg.cadenceNote}
                    onChange={(e) => updateTagline(tg.id, { cadenceNote: e.target.value })}
                    placeholder="Word count, cadence, contrast..."
                    className="mt-1 w-full rounded-md border border-[#E4E4E0] bg-[#F8F8F6] px-3 py-1.5 text-xs text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#575752]">
                    Strategic Rationale
                  </label>
                  <input
                    type="text"
                    value={tg.rationale}
                    onChange={(e) => updateTagline(tg.id, { rationale: e.target.value })}
                    placeholder="Why does this line unlock the Big Idea?"
                    className="mt-1 w-full rounded-md border border-[#E4E4E0] bg-[#F8F8F6] px-3 py-1.5 text-xs text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Multi-Format Hero Campaign Copywriting Studio */}
      <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E4E0] pb-4">
          <div>
            <h3 className="font-display text-xl font-medium text-[#141413]">
              Hero Campaign Copy Studio
            </h3>
            <p className="mt-1 text-xs text-[#575752]">
              Draft executions across film, editorial print, and outdoor boards with live cadence
              and sensory language inspection.
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-[#F1F1EE] p-1">
            {(
              [
                { id: 'printManifesto', label: 'Print Manifesto' },
                { id: 'filmScript', label: '60s Film Script' },
                { id: 'oohSeries', label: 'OOH Series' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCopyTab(tab.id)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeCopyTab === tab.id
                    ? 'bg-white text-[#141413] shadow-xs'
                    : 'text-[#575752] hover:text-[#141413]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <textarea
              rows={15}
              value={currentCopyText}
              onChange={(e) =>
                onUpdate({
                  copyPieces: { ...brief.copyPieces, [activeCopyTab]: e.target.value },
                })
              }
              aria-label={`Edit ${activeCopyTab}`}
              placeholder="Draft your campaign copy here. Focus on concrete nouns, rhythmic contrast, and unmistakable emotional payoff..."
              className={`w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] p-4 leading-relaxed text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none ${
                activeCopyTab === 'printManifesto'
                  ? 'font-display text-[16px]'
                  : 'font-mono text-xs sm:text-sm'
              }`}
            />
          </div>

          {/* Deterministic Language Precision & Rhythm Desk */}
          <div className="space-y-5 rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] p-5 lg:col-span-4">
            <div>
              <h4 className="font-display text-base font-medium text-[#141413]">
                Cadence &amp; Language Precision
              </h4>
              <p className="mt-0.5 text-xs text-[#575752]">
                Live text metrics for the active draft.
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-4 border-y border-[#E4E4E0] py-4">
              <div>
                <dt className="text-[11px] text-[#575752]">Words</dt>
                <dd className="mt-1 font-mono-tabular text-xl font-medium text-[#141413]">
                  {telemetry.wordCount}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#575752]">Spoken Read Time</dt>
                <dd className="mt-1 font-mono-tabular text-xl font-medium text-[#141413]">
                  {telemetry.readingSeconds}s
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#575752]">Avg. Words / Sentence</dt>
                <dd className="mt-1 font-mono-tabular text-xl font-medium text-[#141413]">
                  {telemetry.avgWordsPerSentence}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#575752]">Short vs. Long Lines</dt>
                <dd className="mt-1 font-mono-tabular text-xl font-medium text-[#141413]">
                  {telemetry.shortSentences} / {telemetry.longSentences}
                </dd>
              </div>
            </dl>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#141413]">
                Sensory Anchors Detected ({telemetry.sensoryWordsFound.length})
              </p>
              {telemetry.sensoryWordsFound.length > 0 ? (
                <p className="text-xs leading-relaxed text-[#40403C]">
                  {telemetry.sensoryWordsFound.join(' · ')}
                </p>
              ) : (
                <p className="text-xs text-[#7A7A73]">
                  Add tactile, visual, or auditory details (e.g., light, grain, breath, salt, stone,
                  hum) to deepen emotional imagery.
                </p>
              )}
            </div>

            <div className="border-t border-[#E4E4E0] pt-4 text-xs leading-relaxed text-[#575752]">
              <p className="font-semibold text-[#141413]">Craft Reminder</p>
              <p className="mt-1">
                Strong advertising copy alternates long evocative sentences (18–24 words) with
                crisp short punches (4–7 words) so the eye and ear feel rhythm.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Brand Values, Audience & Marketing Alignment Matrix */}
      <div className="space-y-5 border-t border-[#E4E4E0] pt-8">
        <div>
          <h3 className="font-display text-2xl font-medium text-[#141413]">
            Brand Values, Audience &amp; Marketing Alignment
          </h3>
          <p className="mt-1 max-w-3xl text-sm text-[#575752]">
            Explicitly link your narrative decisions to the brand’s core values, target audience
            expectations, and commercial objectives (Evaluation Criteria #7 &amp; #15).
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {brief.alignmentMatrix.map((pillar, idx) => (
            <div
              key={pillar.id}
              className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-4"
            >
              <div className="border-b border-[#E4E4E0] pb-3">
                <span className="font-mono-tabular text-xs text-[#575752]">
                  Alignment 0{idx + 1}
                </span>
                <h4 className="mt-1 font-display text-lg font-medium text-[#141413]">
                  {pillar.dimension}
                </h4>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#575752]">
                  Brand / Audience Anchor
                </label>
                <textarea
                  rows={2}
                  value={pillar.brandAnchor}
                  onChange={(e) =>
                    updateAlignment(pillar.id, { brandAnchor: e.target.value })
                  }
                  placeholder="Which core value, expectation, or objective are we serving?"
                  className="mt-1 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3 py-2 text-xs leading-relaxed text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#575752]">
                  Narrative Evidence (How the Story Proves It)
                </label>
                <textarea
                  rows={3}
                  value={pillar.narrativeEvidence}
                  onChange={(e) =>
                    updateAlignment(pillar.id, { narrativeEvidence: e.target.value })
                  }
                  placeholder="Point to a specific beat, character choice, or line in your narrative..."
                  className="mt-1 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3 py-2 text-xs leading-relaxed text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#575752]">
                  Expected Emotional &amp; Commercial Impact
                </label>
                <textarea
                  rows={2}
                  value={pillar.expectedResponse}
                  onChange={(e) =>
                    updateAlignment(pillar.id, { expectedResponse: e.target.value })
                  }
                  placeholder="How should the audience feel and act after experiencing this campaign?"
                  className="mt-1 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3 py-2 text-xs leading-relaxed text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
