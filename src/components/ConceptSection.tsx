import React, { useState } from 'react';
import { Plus, Star, Trash2, ArrowUpRight, Loader2, Sparkles, Tag, X } from 'lucide-react';
import { BrainstormNote, CampaignBrief } from '../types/campaign';
import { INSPIRATION_SEEDS } from '../data/presets';
import { buildBriefTagContext } from './AutoTagPanel';

interface ConceptSectionProps {
  brief: CampaignBrief;
  onUpdate: (patch: Partial<CampaignBrief>) => void;
  onNotify?: (msg: string) => void;
  onOpenTagStudio?: () => void;
}

const NOTE_CATEGORIES: BrainstormNote['category'][] = [
  'Sensory Anchor',
  'Cultural Tension',
  'Metaphor Seed',
  'Subverted Trope',
];

const CHANNEL_OPTIONS = [
  '60s Cinema & Digital Film',
  'Architectural Print Spreads',
  'Subway & Commuter OOH',
  'Audio-First Podcast Pre-Rolls',
  'Documentary Short Film',
  'Culinary Print Essays',
  'Editorial Newsletter',
  'In-Store Monograph Card',
];

export const ConceptSection: React.FC<ConceptSectionProps> = ({
  brief,
  onUpdate,
  onNotify,
  onOpenTagStudio,
}) => {
  const [newNoteText, setNewNoteText] = useState('');
  const [newNoteCategory, setNewNoteCategory] =
    useState<BrainstormNote['category']>('Sensory Anchor');
  const [seedFilter, setSeedFilter] = useState<'All' | BrainstormNote['category']>('All');
  const [customChannel, setCustomChannel] = useState('');
  const [customTag, setCustomTag] = useState('');
  const [autoTagLoading, setAutoTagLoading] = useState(false);
  const [autoTagError, setAutoTagError] = useState<string | null>(null);

  const campaignTags = brief.campaignTags ?? [];

  const addBrainstormNote = (text: string, category: BrainstormNote['category']) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const note: BrainstormNote = {
      id: `bn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category,
      text: trimmed,
      starred: false,
    };
    onUpdate({ brainstormNotes: [note, ...brief.brainstormNotes] });
  };

  const handleAddCustomNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    addBrainstormNote(newNoteText, newNoteCategory);
    setNewNoteText('');
  };

  const toggleStar = (id: string) => {
    onUpdate({
      brainstormNotes: brief.brainstormNotes.map((n) =>
        n.id === id ? { ...n, starred: !n.starred } : n
      ),
    });
  };

  const removeNote = (id: string) => {
    onUpdate({
      brainstormNotes: brief.brainstormNotes.filter((n) => n.id !== id),
    });
  };

  const appendToBigIdea = (text: string) => {
    const joined = brief.bigIdea.trim() ? `${brief.bigIdea.trim()} ${text}` : text;
    onUpdate({ bigIdea: joined });
  };

  const toggleChannel = (channel: string) => {
    const exists = brief.mediaChannels.includes(channel);
    onUpdate({
      mediaChannels: exists
        ? brief.mediaChannels.filter((c) => c !== channel)
        : [...brief.mediaChannels, channel],
    });
  };

  const addCustomChannel = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customChannel.trim();
    if (!trimmed || brief.mediaChannels.includes(trimmed)) return;
    onUpdate({ mediaChannels: [...brief.mediaChannels, trimmed] });
    setCustomChannel('');
  };

  const addCustomTag = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customTag.trim().slice(0, 60);
    if (!trimmed || campaignTags.includes(trimmed)) {
      setCustomTag('');
      return;
    }
    onUpdate({ campaignTags: [...campaignTags, trimmed].slice(0, 30) });
    setCustomTag('');
  };

  const removeTag = (tag: string) => {
    onUpdate({ campaignTags: campaignTags.filter((t) => t !== tag) });
  };

  const handleQuickAutoTag = async () => {
    const context = buildBriefTagContext(brief);
    if (!context.trim()) {
      setAutoTagError('Add a brand name, category, or Big Idea above first.');
      return;
    }
    setAutoTagLoading(true);
    setAutoTagError(null);
    try {
      const res = await fetch('/api/tags/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ briefContext: context, style: 'balanced' }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not auto-generate tags.');
      }
      const generated: string[] = Array.isArray(data.recommendedTopTags)
        ? data.recommendedTopTags
        : [];
      const merged = Array.from(new Set([...campaignTags, ...generated])).slice(0, 30);
      onUpdate({ campaignTags: merged });
      onNotify?.(`Auto-generated ${generated.length} campaign tags from your brief.`);
    } catch (err) {
      setAutoTagError(err instanceof Error ? err.message : 'Unable to generate tags.');
    } finally {
      setAutoTagLoading(false);
    }
  };

  const visibleSeeds =
    seedFilter === 'All'
      ? INSPIRATION_SEEDS
      : INSPIRATION_SEEDS.filter((s) => s.category === seedFilter);

  return (
    <div className="space-y-10">
      {/* Chapter Header */}
      <div className="border-b border-[#E4E4E0] pb-6">
        <p className="text-xs text-[#575752]">
          Step 01 of 05 · Deliverable Foundation · Creative Concept
        </p>
        <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#141413]">
          01. Brainstorming &amp; Creative Concept
        </h2>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-[#575752]">
          Define your hypothetical brand, articulate the emotional tension your audience actually
          lives through, and distill a single Big Idea strong enough to carry an entire campaign.
        </p>
      </div>

      {/* Core Identity & Premise Form */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="brand-name"
                  className="block text-xs font-semibold text-[#141413]"
                >
                  Hypothetical Brand Name
                </label>
                <input
                  id="brand-name"
                  type="text"
                  value={brief.brandName}
                  onChange={(e) => onUpdate({ brandName: e.target.value })}
                  placeholder="e.g. Solstice Acoustics"
                  className="mt-2 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="product-category"
                  className="block text-xs font-semibold text-[#141413]"
                >
                  Product or Service Category
                </label>
                <input
                  id="product-category"
                  type="text"
                  value={brief.productCategory}
                  onChange={(e) => onUpdate({ productCategory: e.target.value })}
                  placeholder="e.g. Architectural Sound-Masking Vessels"
                  className="mt-2 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="campaign-title"
                className="block text-xs font-semibold text-[#141413]"
              >
                Campaign Concept Title
              </label>
              <input
                id="campaign-title"
                type="text"
                value={brief.campaignTitle}
                onChange={(e) => onUpdate({ campaignTitle: e.target.value })}
                placeholder="e.g. The Sound of an Unhurried Room"
                className="mt-2 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 font-display text-lg text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="big-idea"
                  className="block text-xs font-semibold text-[#141413]"
                >
                  The Big Idea (Core Creative Concept)
                </label>
                <span className="font-mono-tabular text-xs text-[#575752]">
                  {brief.bigIdea.trim() ? brief.bigIdea.trim().split(/\s+/).length : 0} words
                </span>
              </div>
              <textarea
                id="big-idea"
                rows={4}
                value={brief.bigIdea}
                onChange={(e) => onUpdate({ bigIdea: e.target.value })}
                placeholder="State the central creative reframe in 2–4 sharp sentences. What category convention does this campaign overturn?"
                className="mt-2 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-sm leading-relaxed text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="emotional-tension"
                className="block text-xs font-semibold text-[#141413]"
              >
                Core Human &amp; Cultural Tension
              </label>
              <textarea
                id="emotional-tension"
                rows={3}
                value={brief.emotionalTension}
                onChange={(e) => onUpdate({ emotionalTension: e.target.value })}
                placeholder="What quiet frustration, longing, or contradiction in everyday life makes this story necessary?"
                className="mt-2 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-sm leading-relaxed text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="author-name"
                  className="block text-xs font-semibold text-[#141413]"
                >
                  Author / Portfolio Credit
                </label>
                <input
                  id="author-name"
                  type="text"
                  value={brief.authorName}
                  onChange={(e) => onUpdate({ authorName: e.target.value })}
                  placeholder="Your full name for DOC cover"
                  className="mt-2 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="campaign-format"
                  className="block text-xs font-semibold text-[#141413]"
                >
                  Primary Campaign Format
                </label>
                <input
                  id="campaign-format"
                  type="text"
                  value={brief.campaignFormat}
                  onChange={(e) => onUpdate({ campaignFormat: e.target.value })}
                  placeholder="e.g. 60s Anthem Film, Editorial Print & OOH"
                  className="mt-2 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Media Channels Selector */}
          <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-medium text-[#141413]">
                Campaign Touchpoints &amp; Media Channels
              </h3>
              <span className="font-mono-tabular text-xs text-[#575752]">
                {brief.mediaChannels.length} active
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {Array.from(new Set([...CHANNEL_OPTIONS, ...brief.mediaChannels])).map(
                (channel) => {
                  const active = brief.mediaChannels.includes(channel);
                  return (
                    <button
                      key={channel}
                      type="button"
                      onClick={() => toggleChannel(channel)}
                      className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-[#2563EB] bg-[#2563EB] text-white'
                          : 'border-[#E4E4E0] bg-[#F8F8F6] text-[#40403C] hover:border-[#141413] hover:text-[#141413]'
                      }`}
                    >
                      {channel}
                    </button>
                  );
                }
              )}
            </div>
            <form onSubmit={addCustomChannel} className="flex gap-2 pt-2">
              <input
                type="text"
                value={customChannel}
                onChange={(e) => setCustomChannel(e.target.value)}
                placeholder="Add custom channel (e.g. Pop-Up Listening Room)"
                className="flex-1 rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2 text-xs text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg border border-[#141413] bg-white px-4 py-2 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Add Channel
              </button>
            </form>
          </div>

          {/* Campaign Tags & Quick Auto-Tag Generator */}
          <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-medium text-[#141413]">
                  Campaign Tags &amp; Auto-Tagging
                </h3>
                <p className="text-xs text-[#575752]">
                  Auto-extract story themes, sensory keywords, and launch hashtags from your brief.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={autoTagLoading}
                  onClick={handleQuickAutoTag}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                >
                  {autoTagLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  {autoTagLoading ? 'Generating…' : 'Auto-Generate Tags'}
                </button>
                {onOpenTagStudio && (
                  <button
                    type="button"
                    onClick={onOpenTagStudio}
                    className="rounded-lg border border-[#E4E4E0] bg-white px-3 py-2 text-xs font-medium text-[#141413] hover:border-[#141413] transition-colors whitespace-nowrap shrink-0"
                  >
                    Open Tag Studio
                  </button>
                )}
              </div>
            </div>

            {autoTagError && (
              <div className="rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B]">
                {autoTagError}
              </div>
            )}

            {campaignTags.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {campaignTags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E0] bg-[#F8F8F6] px-2.5 py-1 text-xs font-medium text-[#141413]"
                  >
                    <Tag className="h-3 w-3 text-[#2563EB]" />
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      aria-label={`Remove ${tag}`}
                      className="ml-0.5 text-[#7A7A73] hover:text-[#DC2626] transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#7A7A73]">
                No tags yet. Click Auto-Generate Tags to extract signature tags from this concept.
              </p>
            )}

            <form onSubmit={addCustomTag} className="flex gap-2 pt-1">
              <input
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                placeholder="Add a tag manually (e.g. quiet-luxury, #UnhurriedRoom)"
                className="flex-1 rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2 text-xs text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg border border-[#141413] bg-white px-4 py-2 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Add Tag
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Brainstorming Pinboard */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-medium text-[#141413]">
                  Brainstorming Board
                </h3>
                <p className="text-xs text-[#575752]">
                  Capture raw observations, star keepers, or promote directly into your Big Idea.
                </p>
              </div>
              <span className="font-mono-tabular text-xs text-[#575752]">
                {brief.brainstormNotes.length} notes
              </span>
            </div>

            <form onSubmit={handleAddCustomNote} className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {NOTE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setNewNoteCategory(cat)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      newNoteCategory === cat
                        ? 'bg-[#141413] text-white'
                        : 'bg-[#F1F1EE] text-[#575752] hover:text-[#141413]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  placeholder="Write a sensory detail, metaphor, or tension..."
                  className="flex-1 rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3 py-2 text-xs text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Note
                </button>
              </div>
            </form>

            <div className="divide-y divide-[#E4E4E0] border-t border-[#E4E4E0]">
              {brief.brainstormNotes.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#7A7A73]">
                  No brainstorming notes yet. Add one above or click an inspiration prompt below.
                </p>
              ) : (
                brief.brainstormNotes.map((note) => (
                  <div key={note.id} className="py-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#575752]">
                      <span>{note.category}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => appendToBigIdea(note.text)}
                          title="Append to Big Idea"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2563EB] hover:underline whitespace-nowrap shrink-0"
                        >
                          Use in Concept
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleStar(note.id)}
                          aria-label={note.starred ? 'Unstar note' : 'Star note'}
                          className={`p-1 transition-colors ${
                            note.starred
                              ? 'text-[#2563EB]'
                              : 'text-[#A3A39C] hover:text-[#141413]'
                          }`}
                        >
                          <Star
                            className="h-3.5 w-3.5"
                            fill={note.starred ? 'currentColor' : 'none'}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeNote(note.id)}
                          aria-label="Delete note"
                          className="p-1 text-[#A3A39C] hover:text-[#DC2626] transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed text-[#141413]">{note.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Curated Copywriting Inspiration Library */}
      <div className="space-y-4 border-t border-[#E4E4E0] pt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-medium text-[#141413]">
              Creative Prompt Library
            </h3>
            <p className="mt-1 text-sm text-[#575752]">
              Proven copywriting lenses to break past generic category tropes. Click any prompt to
              pin it to your Brainstorming Board.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F1F1EE] p-1">
            {(['All', ...NOTE_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSeedFilter(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  seedFilter === cat
                    ? 'bg-white text-[#141413] shadow-xs'
                    : 'text-[#575752] hover:text-[#141413]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {visibleSeeds.map((seed) => (
            <button
              key={seed.id}
              type="button"
              onClick={() => addBrainstormNote(seed.prompt, seed.category)}
              className="group flex flex-col justify-between rounded-xl border border-[#E4E4E0] bg-white p-5 text-left transition-colors hover:border-[#2563EB]"
            >
              <div className="space-y-2">
                <p className="text-xs text-[#575752]">{seed.category}</p>
                <h4 className="font-display text-base font-medium text-[#141413] group-hover:text-[#2563EB] transition-colors">
                  {seed.title}
                </h4>
                <p className="text-xs leading-relaxed text-[#575752]">{seed.prompt}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#141413] group-hover:text-[#2563EB]">
                <Plus className="h-3.5 w-3.5" />
                Add to Board
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
