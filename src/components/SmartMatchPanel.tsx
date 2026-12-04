import React, { useMemo, useRef, useState } from 'react';
import { AudioLines, Image as ImageIcon, Loader2, Search, X } from 'lucide-react';
import { CampaignBrief } from '../types/campaign';
import { BRAND_ARCHETYPES, INSPIRATION_SEEDS } from '../data/presets';

interface SmartMatchPanelProps {
  brief: CampaignBrief;
}

interface CandidateItem {
  id: string;
  title: string;
  category: string;
  text: string;
}

interface MatchResultItem extends CandidateItem {
  similarity: number;
}

export const SmartMatchPanel: React.FC<SmartMatchPanelProps> = ({ brief }) => {
  const [queryText, setQueryText] = useState(
    'quiet emotional relief after a loud city commute'
  );
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matches, setMatches] = useState<MatchResultItem[]>([]);
  const [dimensions, setDimensions] = useState<number | null>(null);
  const mediaInputRef = useRef<HTMLInputElement | null>(null);

  const candidates = useMemo<CandidateItem[]>(() => {
    const list: CandidateItem[] = [];

    if (brief.bigIdea.trim()) {
      list.push({
        id: 'brief-big-idea',
        category: 'Active Brief',
        title: `${brief.brandName || 'Campaign'} · Big Idea`,
        text: brief.bigIdea,
      });
    }
    if (brief.narrative.beginning.trim()) {
      list.push({
        id: 'brief-act-1',
        category: 'Narrative',
        title: 'Beginning (Introduction)',
        text: brief.narrative.beginning,
      });
    }
    if (brief.narrative.middle.trim()) {
      list.push({
        id: 'brief-act-2',
        category: 'Narrative',
        title: 'Middle (Problem & Turning Point)',
        text: brief.narrative.middle,
      });
    }
    if (brief.narrative.end.trim()) {
      list.push({
        id: 'brief-act-3',
        category: 'Narrative',
        title: 'End (Resolution)',
        text: brief.narrative.end,
      });
    }

    brief.taglines.forEach((tg) => {
      if (tg.line.trim()) {
        list.push({
          id: `tg-${tg.id}`,
          category: 'Tagline',
          title: `${tg.channel}${tg.isHero ? ' (Hero)' : ''}`,
          text: `${tg.line} — ${tg.rationale}`,
        });
      }
    });

    brief.characters.forEach((ch) => {
      if (ch.name.trim() || ch.innerWant.trim()) {
        list.push({
          id: `ch-${ch.id}`,
          category: 'Character',
          title: `${ch.name || ch.role} (${ch.archetype})`,
          text: `${ch.innerWant} ${ch.externalObstacle} ${ch.sensoryDetail}`,
        });
      }
    });

    INSPIRATION_SEEDS.forEach((seed) => {
      list.push({
        id: seed.id,
        category: `Prompt · ${seed.category}`,
        title: seed.title,
        text: seed.prompt,
      });
    });

    BRAND_ARCHETYPES.forEach((arch) => {
      list.push({
        id: `arch-${arch.name}`,
        category: 'Brand Archetype',
        title: arch.name,
        text: `${arch.coreDesire}. Voice: ${arch.voiceCue}. Tension: ${arch.narrativeTension}.`,
      });
    });

    return list.slice(0, 40);
  }, [brief]);

  const handleRunMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryText.trim() && !mediaFile) {
      setError('Enter a concept phrase or attach an image or audio clip to match.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('queryText', queryText.trim());
      formData.append('items', JSON.stringify(candidates));
      if (mediaFile) {
        formData.append('media', mediaFile);
      }

      const res = await fetch('/api/match', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Semantic matching failed.');
      }

      setMatches(Array.isArray(data.matches) ? data.matches : []);
      setDimensions(typeof data.dimensions === 'number' ? data.dimensions : null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to compute semantic matches.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleRunMatch}
        className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-5"
      >
        <div className="border-b border-[#E4E4E0] pb-4">
          <p className="text-xs text-[#575752]">
            Multimodal Embeddings · Cosine Similarity Ranking (Text, Image &amp; Audio)
          </p>
          <h3 className="mt-1 font-display text-2xl font-medium text-[#141413]">
            Smart Semantic Search &amp; Moodboard Match
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-[#575752]">
            Search across your active brief’s narrative beats, taglines, characters, archetypes,
            and creative prompts using a phrase, a visual moodboard photo, or a voice/sound clip.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-7">
            <label htmlFor="match-query" className="block text-xs font-semibold text-[#141413]">
              Concept, Emotion, or Audience Query
            </label>
            <input
              id="match-query"
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="e.g. tactile heirloom craftsmanship after years of travel..."
              className="w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-2 lg:col-span-5">
            <label className="block text-xs font-semibold text-[#141413]">
              Optional Image or Audio Reference
            </label>
            <input
              ref={mediaInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,audio/mpeg,audio/wav,audio/mp4,audio/webm,audio/ogg"
              onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
              className="sr-only"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => mediaInputRef.current?.click()}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-xs font-medium text-[#141413] hover:border-[#2563EB] hover:bg-white transition-colors truncate"
              >
                {mediaFile?.type.startsWith('audio/') ? (
                  <AudioLines className="h-3.5 w-3.5 text-[#2563EB] shrink-0" />
                ) : (
                  <ImageIcon className="h-3.5 w-3.5 text-[#575752] shrink-0" />
                )}
                <span className="truncate">
                  {mediaFile ? mediaFile.name : 'Attach Image or Audio Clip'}
                </span>
              </button>
              {mediaFile && (
                <button
                  type="button"
                  onClick={() => setMediaFile(null)}
                  aria-label="Remove attached media"
                  className="rounded-lg border border-[#E4E4E0] p-2.5 text-[#575752] hover:text-[#DC2626]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono-tabular text-xs text-[#575752]">
            Indexing {candidates.length} campaign elements &amp; archetypes
          </span>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Search className="h-3.5 w-3.5" />
            )}
            {loading ? 'Ranking Matches…' : 'Find Semantic Matches'}
          </button>
        </div>

        {error && (
          <div className="rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B]">
            {error}
          </div>
        )}
      </form>

      {matches.length > 0 && (
        <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E4E4E0] pb-3">
            <h4 className="font-display text-xl font-medium text-[#141413]">
              Top Semantic Matches
            </h4>
            <span className="font-mono-tabular text-xs text-[#575752]">
              {matches.length} ranked{dimensions ? ` · ${dimensions}d vectors` : ''}
            </span>
          </div>

          <div className="divide-y divide-[#E4E4E0]">
            {matches.slice(0, 12).map((item, idx) => {
              const pct = Math.max(0, Math.min(100, Math.round(item.similarity * 100)));
              return (
                <div key={item.id} className="py-4 space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-xs text-[#575752]">
                        0{idx + 1} · {item.category}
                      </p>
                      <h5 className="font-display text-base font-medium text-[#141413]">
                        {item.title}
                      </h5>
                    </div>
                    <span className="font-mono-tabular text-sm font-medium text-[#2563EB]">
                      {item.similarity.toFixed(3)} cos ({pct}%)
                    </span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-[#F1F1EE]">
                    <div
                      className="h-full rounded-full bg-[#2563EB]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-xs leading-relaxed text-[#40403C]">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
