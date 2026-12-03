import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CampaignBrief } from '../types/campaign';
import { BRAND_ARCHETYPES } from '../data/presets';

interface BrandVoiceSectionProps {
  brief: CampaignBrief;
  onUpdate: (patch: Partial<CampaignBrief>) => void;
}

export const BrandVoiceSection: React.FC<BrandVoiceSectionProps> = ({ brief, onUpdate }) => {
  const updateListField = (
    field: 'brandValues' | 'usps' | 'keyMessages' | 'weSoundLike' | 'weNeverSoundLike',
    index: number,
    value: string
  ) => {
    const next = [...brief[field]];
    next[index] = value;
    onUpdate({ [field]: next });
  };

  const addListFieldItem = (
    field: 'brandValues' | 'usps' | 'keyMessages' | 'weSoundLike' | 'weNeverSoundLike'
  ) => {
    onUpdate({ [field]: [...brief[field], ''] });
  };

  const removeListFieldItem = (
    field: 'brandValues' | 'usps' | 'keyMessages' | 'weSoundLike' | 'weNeverSoundLike',
    index: number
  ) => {
    const next = brief[field].filter((_, i) => i !== index);
    onUpdate({ [field]: next.length > 0 ? next : [''] });
  };

  const updateVoiceAxis = (id: string, value: number, note?: string) => {
    onUpdate({
      voiceAxes: brief.voiceAxes.map((ax) =>
        ax.id === id ? { ...ax, value, note: note !== undefined ? note : ax.note } : ax
      ),
    });
  };

  return (
    <div className="space-y-10">
      {/* Chapter Header */}
      <div className="border-b border-[#E4E4E0] pb-6">
        <p className="text-xs text-[#575752]">
          Step 02 of 05 · Brand Characterization · Voice &amp; Audience
        </p>
        <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#141413]">
          02. Brand Characterization &amp; Tone of Voice
        </h2>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-[#575752]">
          Give the brand an unmistakable personality, sharp unique selling propositions, and strict
          linguistic guardrails so every line of campaign copy sounds authored by the same voice.
        </p>
      </div>

      {/* Brand Archetype Selector */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-xl font-medium text-[#141413]">
            Brand Archetype
          </h3>
          <span className="text-xs text-[#575752]">
            Selected: <strong className="font-semibold text-[#141413]">{brief.archetype}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BRAND_ARCHETYPES.map((arch) => {
            const active = brief.archetype === arch.name;
            return (
              <button
                key={arch.name}
                type="button"
                onClick={() => onUpdate({ archetype: arch.name })}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  active
                    ? 'border-[#2563EB] bg-[#2563EB]/[0.04]'
                    : 'border-[#E4E4E0] bg-white hover:border-[#141413]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-display text-base font-medium ${
                      active ? 'text-[#2563EB]' : 'text-[#141413]'
                    }`}
                  >
                    {arch.name}
                  </span>
                  {active && (
                    <span className="font-mono-tabular text-[11px] font-medium text-[#2563EB]">
                      Active
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs text-[#575752]">{arch.coreDesire}</p>
                <p className="mt-2 border-t border-[#E4E4E0] pt-2 text-[11px] text-[#7A7A73]">
                  Voice: {arch.voiceCue}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Essence, Values, USPs & Key Messages */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-5">
            <div>
              <label
                htmlFor="brand-essence"
                className="block text-xs font-semibold text-[#141413]"
              >
                Brand Essence (One-Sentence Distillation)
              </label>
              <input
                id="brand-essence"
                type="text"
                value={brief.brandEssence}
                onChange={(e) => onUpdate({ brandEssence: e.target.value })}
                placeholder="e.g. Acoustic architecture for restorative domestic calm."
                className="mt-2 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>

            {(
              [
                {
                  key: 'brandValues',
                  title: 'Brand Values',
                  placeholder: 'Core principle that governs product and storytelling...',
                },
                {
                  key: 'usps',
                  title: 'Unique Selling Propositions (USPs)',
                  placeholder: 'Concrete proof or differentiator competitors cannot claim...',
                },
                {
                  key: 'keyMessages',
                  title: 'Key Messaging Points',
                  placeholder: 'Memorable takeaway line the audience should retain...',
                },
              ] as const
            ).map((group) => (
              <div key={group.key} className="space-y-2.5 border-t border-[#E4E4E0] pt-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#141413]">{group.title}</span>
                  <button
                    type="button"
                    onClick={() => addListFieldItem(group.key)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Item
                  </button>
                </div>
                <div className="space-y-2">
                  {brief[group.key].map((item, idx) => (
                    <div key={`${group.key}-${idx}`} className="flex items-center gap-2">
                      <span className="w-5 font-mono-tabular text-xs text-[#7A7A73]">
                        0{idx + 1}
                      </span>
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => updateListField(group.key, idx, e.target.value)}
                        placeholder={group.placeholder}
                        className="flex-1 rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3 py-2 text-sm text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeListFieldItem(group.key, idx)}
                        aria-label={`Remove ${group.title} item ${idx + 1}`}
                        className="p-2 text-[#A3A39C] hover:text-[#DC2626] transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Target Audience Profile */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-5">
            <div>
              <h3 className="font-display text-lg font-medium text-[#141413]">
                Target Audience Profile
              </h3>
              <p className="mt-1 text-xs text-[#575752]">
                Go deeper than age brackets—define what your audience secretly craves.
              </p>
            </div>

            <div>
              <label
                htmlFor="aud-demo"
                className="block text-xs font-semibold text-[#141413]"
              >
                Demographics &amp; Context
              </label>
              <textarea
                id="aud-demo"
                rows={3}
                value={brief.targetAudience.demographics}
                onChange={(e) =>
                  onUpdate({
                    targetAudience: { ...brief.targetAudience, demographics: e.target.value },
                  })
                }
                placeholder="Age range, environment, profession, daily context..."
                className="mt-2 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-sm leading-relaxed text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="aud-psycho"
                className="block text-xs font-semibold text-[#141413]"
              >
                Psychographics, Taste &amp; Frustrations
              </label>
              <textarea
                id="aud-psycho"
                rows={3}
                value={brief.targetAudience.psychographics}
                onChange={(e) =>
                  onUpdate({
                    targetAudience: { ...brief.targetAudience, psychographics: e.target.value },
                  })
                }
                placeholder="Values, cultural references, what makes them skeptical..."
                className="mt-2 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-sm leading-relaxed text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="aud-desire"
                className="block text-xs font-semibold text-[#141413]"
              >
                Unspoken Emotional Desire
              </label>
              <textarea
                id="aud-desire"
                rows={3}
                value={brief.targetAudience.unspokenDesire}
                onChange={(e) =>
                  onUpdate({
                    targetAudience: { ...brief.targetAudience, unspokenDesire: e.target.value },
                  })
                }
                placeholder="What emotional shift do they truly want when buying into this brand?"
                className="mt-2 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-sm leading-relaxed text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tone of Voice Calibration */}
      <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-6">
        <div>
          <h3 className="font-display text-xl font-medium text-[#141413]">
            Tone of Voice Calibration &amp; Guardrails
          </h3>
          <p className="mt-1 text-sm text-[#575752]">
            Calibrate the exact verbal register across four tonal axes and define concrete do /
            don’t rules for copywriters.
          </p>
        </div>

        <div>
          <label htmlFor="tone-summary" className="block text-xs font-semibold text-[#141413]">
            Tone of Voice Overview
          </label>
          <textarea
            id="tone-summary"
            rows={3}
            value={brief.toneSummary}
            onChange={(e) => onUpdate({ toneSummary: e.target.value })}
            placeholder="Describe who the brand sounds like if it walked into a room and spoke to one listener..."
            className="mt-2 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-sm leading-relaxed text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
        </div>

        {/* 4 Spectrum Sliders */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {brief.voiceAxes.map((axis) => (
            <div
              key={axis.id}
              className="space-y-3 rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] p-4"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[#141413]">
                <span>{axis.leftLabel}</span>
                <span className="font-mono-tabular text-[#2563EB]">{axis.value} / 100</span>
                <span>{axis.rightLabel}</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={axis.value}
                aria-label={`${axis.leftLabel} to ${axis.rightLabel}`}
                onChange={(e) => updateVoiceAxis(axis.id, Number(e.target.value))}
                className="editorial-slider w-full"
              />
              <input
                type="text"
                value={axis.note}
                onChange={(e) => updateVoiceAxis(axis.id, axis.value, e.target.value)}
                placeholder="Editorial note explaining this calibration..."
                className="w-full rounded-md border border-[#E4E4E0] bg-white px-3 py-1.5 text-xs text-[#40403C] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          ))}
        </div>

        {/* Sound Like / Never Sound Like */}
        <div className="grid grid-cols-1 gap-6 border-t border-[#E4E4E0] pt-6 md:grid-cols-2">
          {(
            [
              {
                key: 'weSoundLike',
                label: 'We Sound Like (Verbal Signatures)',
                placeholder: 'Concrete stylistic habit or example phrase...',
              },
              {
                key: 'weNeverSoundLike',
                label: 'We Never Sound Like (Banned Clichés)',
                placeholder: 'Overused industry phrase or tone to avoid...',
              },
            ] as const
          ).map((col) => (
            <div key={col.key} className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#141413]">{col.label}</span>
                <button
                  type="button"
                  onClick={() => addListFieldItem(col.key)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Rule
                </button>
              </div>
              <div className="space-y-2">
                {brief[col.key].map((line, idx) => (
                  <div key={`${col.key}-${idx}`} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={line}
                      onChange={(e) => updateListField(col.key, idx, e.target.value)}
                      placeholder={col.placeholder}
                      className="flex-1 rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3 py-2 text-xs text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeListFieldItem(col.key, idx)}
                      aria-label="Remove voice guardrail"
                      className="p-2 text-[#A3A39C] hover:text-[#DC2626] transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
