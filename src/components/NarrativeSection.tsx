import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  CampaignBrief,
  CharacterProfile,
  EmotionalBeat,
  NarrativeFrameworkId,
} from '../types/campaign';
import { NARRATIVE_FRAMEWORKS } from '../data/presets';
import { countWords } from '../utils/copyMetrics';
import { EmotionalArcChart } from './EmotionalArcChart';

interface NarrativeSectionProps {
  brief: CampaignBrief;
  onUpdate: (patch: Partial<CampaignBrief>) => void;
}

const CHARACTER_ROLES: CharacterProfile['role'][] = [
  'Protagonist',
  'Catalyst',
  'Friction Force',
  'Brand Presence',
];

export const NarrativeSection: React.FC<NarrativeSectionProps> = ({ brief, onUpdate }) => {
  const framework = NARRATIVE_FRAMEWORKS[brief.framework];

  const updateNarrative = (patch: Partial<CampaignBrief['narrative']>) => {
    onUpdate({ narrative: { ...brief.narrative, ...patch } });
  };

  const updateBeat = (id: string, patch: Partial<EmotionalBeat>) => {
    onUpdate({
      emotionalArc: brief.emotionalArc.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    });
  };

  const updateCharacter = (id: string, patch: Partial<CharacterProfile>) => {
    onUpdate({
      characters: brief.characters.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    });
  };

  const addCharacter = () => {
    const nextChar: CharacterProfile = {
      id: `ch-${Date.now()}`,
      name: '',
      role: 'Catalyst',
      archetype: '',
      innerWant: '',
      externalObstacle: '',
      sensoryDetail: '',
      sampleLine: '',
    };
    onUpdate({ characters: [...brief.characters, nextChar] });
  };

  const removeCharacter = (id: string) => {
    if (brief.characters.length <= 1) return;
    onUpdate({ characters: brief.characters.filter((c) => c.id !== id) });
  };

  return (
    <div className="space-y-10">
      {/* Chapter Header */}
      <div className="border-b border-[#E4E4E0] pb-6">
        <p className="text-xs text-[#575752]">
          Step 03 of 05 · Story Architecture · Beginning, Middle &amp; End
        </p>
        <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#141413]">
          03. Narrative Outline &amp; Character Definitions
        </h2>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-[#575752]">
          Structure a compelling campaign narrative with a clear introduction, escalating problem,
          and resonant resolution—anchored by vivid characters and a deliberate emotional curve.
        </p>
      </div>

      {/* Storytelling Framework Selector */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-xl font-medium text-[#141413]">
            Storytelling Framework
          </h3>
          <span className="text-xs text-[#575752]">{framework.tagline}</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(NARRATIVE_FRAMEWORKS) as NarrativeFrameworkId[]).map((fwId) => {
            const item = NARRATIVE_FRAMEWORKS[fwId];
            const active = brief.framework === fwId;
            return (
              <button
                key={fwId}
                type="button"
                onClick={() => onUpdate({ framework: fwId })}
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
                    {item.name}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#575752]">{item.tagline}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Three-Stage Narrative Outline Editors */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {(
          [
            {
              key: 'beginning',
              index: 'Part 01 · Beginning',
              label: framework.beginningLabel,
              prompt: framework.beginningPrompt,
            },
            {
              key: 'middle',
              index: 'Part 02 · Middle',
              label: framework.middleLabel,
              prompt: framework.middlePrompt,
            },
            {
              key: 'end',
              index: 'Part 03 · End',
              label: framework.endLabel,
              prompt: framework.endPrompt,
            },
          ] as const
        ).map((stage) => (
          <div
            key={stage.key}
            className="flex flex-col rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-3"
          >
            <div className="flex items-center justify-between text-xs text-[#575752]">
              <span>{stage.index}</span>
              <span className="font-mono-tabular">
                {countWords(brief.narrative[stage.key])} words
              </span>
            </div>
            <h4 className="font-display text-lg font-medium text-[#141413]">{stage.label}</h4>
            <p className="text-xs leading-relaxed text-[#575752]">{stage.prompt}</p>
            <textarea
              rows={9}
              value={brief.narrative[stage.key]}
              onChange={(e) => updateNarrative({ [stage.key]: e.target.value })}
              aria-label={stage.label}
              placeholder="Write this stage of your campaign narrative with concrete sensory details..."
              className="mt-1 flex-1 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-3 text-sm leading-relaxed text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </div>
        ))}
      </div>

      {/* Brand Personality Exhibition */}
      <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-display text-lg font-medium text-[#141413]">
              Brand Personality Thread
            </h4>
            <p className="text-xs text-[#575752]">
              Explain explicitly how the brand’s personality ({brief.archetype}) manifests through
              the pacing, restraint, or turning point of the story.
            </p>
          </div>
          <span className="font-mono-tabular text-xs text-[#575752]">
            {countWords(brief.narrative.brandPersonalityThread)} words
          </span>
        </div>
        <textarea
          rows={3}
          value={brief.narrative.brandPersonalityThread}
          onChange={(e) => updateNarrative({ brandPersonalityThread: e.target.value })}
          placeholder="How does the narrative make the brand's character unmistakable without feeling like a sales pitch?"
          className="w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-sm leading-relaxed text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
        />
      </div>

      {/* Emotional Arc Interactive Plotter */}
      <EmotionalArcChart beats={brief.emotionalArc} onChangeBeat={updateBeat} />

      {/* Character Definitions */}
      <div className="space-y-5 border-t border-[#E4E4E0] pt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl font-medium text-[#141413]">
              Character Definitions
            </h3>
            <p className="mt-1 text-sm text-[#575752]">
              Define the human protagonist, catalyst, and friction forces driving your narrative.
              Specific sensory habits make campaign characters memorable in seconds.
            </p>
          </div>
          <button
            type="button"
            onClick={addCharacter}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-4 py-2 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Character
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {brief.characters.map((char, idx) => (
            <div
              key={char.id}
              className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#E4E4E0] pb-3">
                <span className="font-mono-tabular text-xs text-[#575752]">
                  Character 0{idx + 1}
                </span>
                {brief.characters.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeCharacter(char.id)}
                    aria-label={`Delete character ${char.name || idx + 1}`}
                    className="p-1 text-[#A3A39C] hover:text-[#DC2626] transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[#575752]">
                    Name / Identity
                  </label>
                  <input
                    type="text"
                    value={char.name}
                    onChange={(e) => updateCharacter(char.id, { name: e.target.value })}
                    placeholder="e.g. Mira Chen"
                    className="mt-1 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3 py-2 text-sm font-medium text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#575752]">
                    Narrative Role
                  </label>
                  <select
                    value={char.role}
                    onChange={(e) =>
                      updateCharacter(char.id, {
                        role: e.target.value as CharacterProfile['role'],
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3 py-2 text-sm text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  >
                    {CHARACTER_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#575752]">
                  Character Archetype / Epithet
                </label>
                <input
                  type="text"
                  value={char.archetype}
                  onChange={(e) => updateCharacter(char.id, { archetype: e.target.value })}
                  placeholder="e.g. The Overstimulated Creative"
                  className="mt-1 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3 py-2 text-xs text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#575752]">
                  Inner Want
                </label>
                <textarea
                  rows={2}
                  value={char.innerWant}
                  onChange={(e) => updateCharacter(char.id, { innerWant: e.target.value })}
                  placeholder="What do they deeply want beneath the surface?"
                  className="mt-1 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3 py-2 text-xs leading-relaxed text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#575752]">
                  External Obstacle
                </label>
                <textarea
                  rows={2}
                  value={char.externalObstacle}
                  onChange={(e) => updateCharacter(char.id, { externalObstacle: e.target.value })}
                  placeholder="What stands in their way?"
                  className="mt-1 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3 py-2 text-xs leading-relaxed text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#575752]">
                  Tactile / Sensory Detail
                </label>
                <input
                  type="text"
                  value={char.sensoryDetail}
                  onChange={(e) => updateCharacter(char.id, { sensoryDetail: e.target.value })}
                  placeholder="A visual or physical quirk that makes them real..."
                  className="mt-1 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3 py-2 text-xs text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#575752]">
                  Sample Line / Dialogue
                </label>
                <input
                  type="text"
                  value={char.sampleLine}
                  onChange={(e) => updateCharacter(char.id, { sampleLine: e.target.value })}
                  placeholder="“A line that reveals their voice...”"
                  className="mt-1 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3 py-2 font-display italic text-xs text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
