import React, { useMemo, useState } from 'react';
import { Check, Copy, Hash, Loader2, Plus, Sparkles, Tag, Trash2, X } from 'lucide-react';
import { CampaignBrief } from '../types/campaign';

interface AutoTagPanelProps {
  brief: CampaignBrief;
  onUpdate: (patch: Partial<CampaignBrief>) => void;
  onNotify: (msg: string) => void;
}

type TagStyleId =
  | 'balanced'
  | 'social-hashtags'
  | 'editorial-keywords'
  | 'audience-positioning';

interface TagGroup {
  category: string;
  description: string;
  tags: string[];
}

const STYLE_OPTIONS: Array<{ id: TagStyleId; label: string }> = [
  { id: 'balanced', label: 'Balanced Taxonomy' },
  { id: 'social-hashtags', label: 'Social & #Hashtags' },
  { id: 'editorial-keywords', label: 'Sensory & Editorial' },
  { id: 'audience-positioning', label: 'Audience & Positioning' },
];

export function buildBriefTagContext(brief: CampaignBrief): string {
  const heroTagline =
    brief.taglines.find((t) => t.isHero)?.line || brief.taglines[0]?.line || '';
  const parts = [
    brief.brandName ? `Brand: ${brief.brandName}` : '',
    brief.productCategory ? `Category: ${brief.productCategory}` : '',
    brief.campaignTitle ? `Campaign Title: ${brief.campaignTitle}` : '',
    brief.bigIdea ? `Big Idea: ${brief.bigIdea}` : '',
    brief.emotionalTension ? `Emotional Tension: ${brief.emotionalTension}` : '',
    brief.brandEssence ? `Brand Essence: ${brief.brandEssence}` : '',
    brief.archetype ? `Archetype: ${brief.archetype}` : '',
    brief.brandValues.length ? `Values: ${brief.brandValues.join(', ')}` : '',
    brief.targetAudience.psychographics
      ? `Audience Psychographics: ${brief.targetAudience.psychographics}`
      : '',
    brief.targetAudience.unspokenDesire
      ? `Unspoken Desire: ${brief.targetAudience.unspokenDesire}`
      : '',
    brief.toneSummary ? `Tone of Voice: ${brief.toneSummary}` : '',
    heroTagline ? `Hero Tagline: ${heroTagline}` : '',
    brief.narrative.beginning ? `Story Beginning: ${brief.narrative.beginning.slice(0, 400)}` : '',
  ].filter(Boolean);
  return parts.join('\n');
}

function toHashtag(raw: string): string {
  const cleaned = raw
    .replace(/^#+/, '')
    .trim()
    .split(/[\s\-_/]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
  return cleaned ? `#${cleaned}` : '';
}

export const AutoTagPanel: React.FC<AutoTagPanelProps> = ({ brief, onUpdate, onNotify }) => {
  const [sourceMode, setSourceMode] = useState<'brief' | 'custom'>('brief');
  const [style, setStyle] = useState<TagStyleId>('balanced');
  const [customText, setCustomText] = useState('');
  const [manualTag, setManualTag] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [groups, setGroups] = useState<TagGroup[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [copiedMode, setCopiedMode] = useState<'csv' | 'hash' | null>(null);

  const activeTags = brief.campaignTags ?? [];
  const briefContext = useMemo(() => buildBriefTagContext(brief), [brief]);

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    const payload =
      sourceMode === 'brief'
        ? { briefContext, customText: customText.trim(), style }
        : { briefContext: '', customText: customText.trim(), style };

    if (!payload.briefContext && !payload.customText) {
      setError('Add details to your brief or paste a copy excerpt first.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/tags/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Auto tag generation failed.');
      }
      const nextGroups = Array.isArray(data.groups) ? (data.groups as TagGroup[]) : [];
      const topRecommended = Array.isArray(data.recommendedTopTags)
        ? (data.recommendedTopTags as string[])
        : [];
      setGroups(nextGroups);
      setSelectedTags(topRecommended);
      onNotify(
        `Generated ${nextGroups.reduce((sum, g) => sum + g.tags.length, 0)} strategic tags.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate tags.');
    } finally {
      setLoading(false);
    }
  };

  const toggleCandidate = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const selectAllGenerated = () => {
    const all = Array.from(new Set(groups.flatMap((g) => g.tags)));
    setSelectedTags(all);
  };

  const applySelectedToBrief = () => {
    if (selectedTags.length === 0) return;
    const merged = Array.from(new Set([...activeTags, ...selectedTags])).slice(0, 30);
    onUpdate({ campaignTags: merged });
    onNotify(`Applied ${selectedTags.length} tag${selectedTags.length === 1 ? '' : 's'} to brief.`);
  };

  const addManualTag = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manualTag.trim().slice(0, 60);
    if (!cleaned) return;
    if (activeTags.includes(cleaned)) {
      setManualTag('');
      return;
    }
    onUpdate({ campaignTags: [...activeTags, cleaned].slice(0, 30) });
    setManualTag('');
  };

  const removeActiveTag = (tag: string) => {
    onUpdate({ campaignTags: activeTags.filter((t) => t !== tag) });
  };

  const clearActiveTags = () => {
    onUpdate({ campaignTags: [] });
    onNotify('Cleared saved campaign tags.');
  };

  const copyTags = async (format: 'csv' | 'hash') => {
    const list = activeTags.length > 0 ? activeTags : selectedTags;
    if (list.length === 0) return;
    const formatted =
      format === 'hash'
        ? list.map(toHashtag).filter(Boolean).join(' ')
        : list.join(', ');
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedMode(format);
      onNotify(
        format === 'hash'
          ? 'Copied tags formatted as social #hashtags.'
          : 'Copied comma-separated tags.'
      );
      window.setTimeout(() => setCopiedMode(null), 1800);
    } catch {
      setError('Clipboard access is unavailable in this browser context.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Saved Active Brief Tags */}
      <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E0] pb-4">
          <div>
            <p className="text-xs text-[#575752]">
              Active Brief Taxonomy · {activeTags.length}/30 Saved
            </p>
            <h3 className="mt-1 font-display text-xl font-medium text-[#141413]">
              Saved Campaign Tags
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={activeTags.length === 0 && selectedTags.length === 0}
              onClick={() => copyTags('csv')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E0] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] hover:border-[#141413] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              {copiedMode === 'csv' ? (
                <Check className="h-3.5 w-3.5 text-[#2563EB]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              Copy CSV
            </button>
            <button
              type="button"
              disabled={activeTags.length === 0 && selectedTags.length === 0}
              onClick={() => copyTags('hash')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E0] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] hover:border-[#141413] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              {copiedMode === 'hash' ? (
                <Check className="h-3.5 w-3.5 text-[#2563EB]" />
              ) : (
                <Hash className="h-3.5 w-3.5" />
              )}
              Copy #Hashtags
            </button>
            {activeTags.length > 0 && (
              <button
                type="button"
                onClick={clearActiveTags}
                className="inline-flex items-center gap-1 px-2 py-1.5 text-xs text-[#575752] hover:text-[#DC2626] transition-colors whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>

        {activeTags.length === 0 ? (
          <p className="text-xs text-[#575752]">
            No tags saved on this brief yet. Click <strong>Auto-Generate Tags</strong> below to
            extract a tailored taxonomy from your active campaign or add one manually.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {activeTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E0] bg-[#F8F8F6] px-2.5 py-1 text-xs font-medium text-[#141413]"
              >
                <Tag className="h-3 w-3 text-[#2563EB]" />
                {tag}
                <button
                  type="button"
                  onClick={() => removeActiveTag(tag)}
                  aria-label={`Remove tag ${tag}`}
                  className="ml-0.5 text-[#7A7A73] hover:text-[#DC2626] transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        <form onSubmit={addManualTag} className="flex gap-2 pt-1">
          <input
            type="text"
            value={manualTag}
            onChange={(e) => setManualTag(e.target.value)}
            placeholder="Add a custom tag (e.g. tactile-minimalism, #QuietRoom)..."
            className="flex-1 rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2 text-xs text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#141413] bg-white px-4 py-2 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Tag
          </button>
        </form>
      </div>

      {/* Auto Tag Generator Controls */}
      <form
        onSubmit={handleGenerate}
        className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E4E0] pb-4">
          <div>
            <p className="text-xs text-[#575752]">
              Automated Campaign Taxonomy · Story Themes · Sensory Keywords · Social Hashtags
            </p>
            <h3 className="mt-1 font-display text-2xl font-medium text-[#141413]">
              Auto Tag Generator
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-[#575752]">
              Analyze your active creative brief—or any pasted script, manifesto, or concept
              notes—to generate structured, non-generic campaign tags and launch hashtags.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-[#F1F1EE] p-1">
            <button
              type="button"
              onClick={() => setSourceMode('brief')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                sourceMode === 'brief'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#575752] hover:text-[#141413]'
              }`}
            >
              Active Brief
            </button>
            <button
              type="button"
              onClick={() => setSourceMode('custom')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                sourceMode === 'custom'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#575752] hover:text-[#141413]'
              }`}
            >
              Custom Copy
            </button>
          </div>
        </div>

        {/* Style Selector */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-[#141413]">Tagging Focus</span>
          <div className="flex flex-wrap gap-2">
            {STYLE_OPTIONS.map((opt) => {
              const active = style === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStyle(opt.id)}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#141413] bg-[#141413] text-white'
                      : 'border-[#E4E4E0] bg-[#F8F8F6] text-[#40403C] hover:border-[#141413] hover:text-[#141413]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Source Input */}
        <div className="space-y-2">
          <label htmlFor="autotag-custom-text" className="block text-xs font-semibold text-[#141413]">
            {sourceMode === 'brief'
              ? 'Optional Extra Steering Notes or Keywords'
              : 'Paste Campaign Copy, Script, or Concept Notes'}
          </label>
          <textarea
            id="autotag-custom-text"
            rows={sourceMode === 'brief' ? 2 : 4}
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder={
              sourceMode === 'brief'
                ? `Automatically reads "${brief.brandName || 'your active brief'}" — add optional direction (e.g. emphasize autumn print launch or Gen-Z audio culture)...`
                : 'Paste a print manifesto, film script, or product description to auto-generate structured tags...'
            }
            className="w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-sm leading-relaxed text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono-tabular text-xs text-[#575752]">
            {sourceMode === 'brief'
              ? `Reading active brief: ${brief.brandName || 'Untitled Brand'}`
              : `${customText.trim().split(/\s+/).filter(Boolean).length} words pasted`}
          </span>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {loading ? 'Generating Tags…' : 'Auto-Generate Tags'}
          </button>
        </div>

        {error && (
          <div className="rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B]">
            {error}
          </div>
        )}
      </form>

      {/* Generated Categorized Tag Results */}
      {groups.length > 0 && (
        <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E0] pb-4">
            <div>
              <p className="font-mono-tabular text-xs text-[#575752]">
                {selectedTags.length} selected · Click any tag to include or exclude
              </p>
              <h4 className="mt-0.5 font-display text-xl font-medium text-[#141413]">
                Generated Tag Taxonomy
              </h4>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={selectAllGenerated}
                className="rounded-lg border border-[#E4E4E0] bg-white px-3.5 py-2 text-xs font-medium text-[#141413] hover:border-[#141413] transition-colors whitespace-nowrap shrink-0"
              >
                Select All
              </button>
              <button
                type="button"
                disabled={selectedTags.length === 0}
                onClick={applySelectedToBrief}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Apply Selected to Brief ({selectedTags.length})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {groups.map((group) => (
              <div
                key={group.category}
                className="rounded-xl border border-[#E4E4E0] bg-[#F8F8F6] p-4 space-y-3"
              >
                <div>
                  <h5 className="font-display text-base font-medium text-[#141413]">
                    {group.category}
                  </h5>
                  {group.description && (
                    <p className="mt-0.5 text-xs leading-relaxed text-[#575752]">
                      {group.description}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.tags.map((tag) => {
                    const isSelected = selectedTags.includes(tag);
                    const alreadySaved = activeTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleCandidate(tag)}
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          isSelected
                            ? 'border-[#2563EB] bg-[#2563EB] text-white'
                            : alreadySaved
                            ? 'border-[#141413] bg-white text-[#141413]'
                            : 'border-[#E4E4E0] bg-white text-[#40403C] hover:border-[#141413] hover:text-[#141413]'
                        }`}
                      >
                        {isSelected && <Check className="h-3 w-3" />}
                        <span>{tag}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
