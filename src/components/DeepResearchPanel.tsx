import React, { useState } from 'react';
import {
  BookmarkPlus,
  ExternalLink,
  Globe,
  Loader2,
  Plus,
  Search,
  Send,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { CampaignBrief } from '../types/campaign';
import { saveResearchReportToCloud } from '../lib/firebase';

interface DeepResearchPanelProps {
  brief: CampaignBrief;
  user: User | null;
  onUpdate: (patch: Partial<CampaignBrief>) => void;
  onNotify: (msg: string) => void;
}

interface ProgressStep {
  kind: string;
  detail: string;
}

interface SourceRef {
  title: string;
  uri: string;
}

type ResearchMode = 'deep-research' | 'grounded-search';

export const DeepResearchPanel: React.FC<DeepResearchPanelProps> = ({
  brief,
  user,
  onUpdate,
  onNotify,
}) => {
  const [mode, setMode] = useState<ResearchMode>('deep-research');
  const [collaborativePlanning, setCollaborativePlanning] = useState(false);
  const [prompt, setPrompt] = useState(
    () =>
      `Research cultural tensions, category advertising clichés, and audience psychology for ${
        brief.productCategory || 'modern design-led consumer brands'
      }. Cite concrete campaign benchmarks.`
  );
  const [planFeedback, setPlanFeedback] = useState('');
  const [approvedPlanText, setApprovedPlanText] = useState('');
  const [status, setStatus] = useState<'idle' | 'running' | 'plan_ready' | 'completed' | 'error'>(
    'idle'
  );
  const [steps, setSteps] = useState<ProgressStep[]>([]);
  const [reportText, setReportText] = useState('');
  const [sources, setSources] = useState<SourceRef[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const executeDeepReport = async (queryText: string, planText?: string) => {
    setErrorMessage(null);
    setStatus('running');
    try {
      const res = await fetch('/api/research/deep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: queryText,
          approvedPlan: planText || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Deep research synthesis failed.');
      }
      setReportText(data.reportText || '');
      setSteps(Array.isArray(data.steps) ? data.steps : []);
      setSources(Array.isArray(data.sources) ? data.sources : []);
      setStatus('completed');
      onNotify('Deep cited research report completed.');
    } catch (err) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Deep research failed.');
    }
  };

  const handleStartResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = prompt.trim();
    if (!cleaned) return;

    setErrorMessage(null);
    setSteps([]);
    setReportText('');
    setSources([]);
    setApprovedPlanText('');
    setStatus('running');

    if (mode === 'grounded-search') {
      try {
        const res = await fetch('/api/research/quick', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: cleaned }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Grounded web search failed.');
        }
        setReportText(data.reportText || '');
        setSteps(Array.isArray(data.steps) ? data.steps : []);
        setSources(Array.isArray(data.sources) ? data.sources : []);
        setStatus('completed');
        onNotify('Grounded web research completed.');
      } catch (err) {
        setStatus('error');
        setErrorMessage(err instanceof Error ? err.message : 'Search failed.');
      }
      return;
    }

    if (collaborativePlanning) {
      try {
        const res = await fetch('/api/research/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: cleaned }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Could not draft research plan.');
        }
        setApprovedPlanText(data.planSummary || '');
        setReportText(data.planSummary || '');
        setSteps(Array.isArray(data.steps) ? data.steps : []);
        setStatus('plan_ready');
        onNotify('Research plan ready for your review.');
      } catch (err) {
        setStatus('error');
        setErrorMessage(err instanceof Error ? err.message : 'Could not draft research plan.');
      }
      return;
    }

    await executeDeepReport(cleaned);
  };

  const handleContinuePlan = async (approve: boolean) => {
    const cleaned = prompt.trim();
    if (!cleaned) return;
    if (approve) {
      await executeDeepReport(cleaned, approvedPlanText);
      return;
    }

    setErrorMessage(null);
    setStatus('running');
    try {
      const res = await fetch('/api/research/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: cleaned,
          refinement: planFeedback.trim() || 'Refine focus on campaign storytelling angles.',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to refine research plan.');
      }
      setApprovedPlanText(data.planSummary || '');
      setReportText(data.planSummary || '');
      setSteps(Array.isArray(data.steps) ? data.steps : []);
      setPlanFeedback('');
      setStatus('plan_ready');
      onNotify('Updated research plan ready for review.');
    } catch (err) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Failed to refine research plan.');
    }
  };

  const handlePinSummaryToBrief = () => {
    if (!reportText) return;
    const excerpt = reportText.replace(/\s+/g, ' ').trim().slice(0, 260);
    onUpdate({
      brainstormNotes: [
        {
          id: `res-bn-${Date.now()}`,
          category: 'Cultural Tension',
          text: `[Research] ${excerpt}${reportText.length > 260 ? '…' : ''}`,
          starred: true,
        },
        ...brief.brainstormNotes,
      ],
    });
    onNotify('Pinned research takeaway to your Brainstorming Board.');
  };

  const handleSaveReport = async () => {
    if (!user || !reportText) return;
    setSaving(true);
    try {
      await saveResearchReportToCloud(user, {
        query: prompt,
        mode,
        interactionId: `${mode}-${Date.now()}`,
        reportText,
        sources,
      });
      onNotify('Saved research report to your Cloud Library.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not save report.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleStartResearch}
        className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E4E0] pb-4">
          <div>
            <p className="text-xs text-[#575752]">
              Live Google Search Grounding · Brand &amp; Category Intelligence
            </p>
            <h3 className="mt-1 font-display text-2xl font-medium text-[#141413]">
              Deep Market &amp; Cultural Research
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-[#575752]">
              Investigate competitor tropes, audience habits, and cultural tensions with live
              citations before drafting your campaign narrative.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-[#F1F1EE] p-1">
            <button
              type="button"
              onClick={() => setMode('deep-research')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'deep-research'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#575752] hover:text-[#141413]'
              }`}
            >
              Deep Synthesis
            </button>
            <button
              type="button"
              onClick={() => setMode('grounded-search')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'grounded-search'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#575752] hover:text-[#141413]'
              }`}
            >
              Fast Web Search
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <label htmlFor="research-prompt" className="block text-xs font-semibold text-[#141413]">
            Research Question
          </label>
          <textarea
            id="research-prompt"
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="What category trends, audience insights, or competitor campaigns should be researched?"
            className="w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-sm leading-relaxed text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-4">
            {mode === 'deep-research' ? (
              <label className="inline-flex items-center gap-2 text-xs text-[#575752] cursor-pointer">
                <input
                  type="checkbox"
                  checked={collaborativePlanning}
                  onChange={(e) => setCollaborativePlanning(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-[#C7C7C0] accent-[#2563EB]"
                />
                Review research plan before executing full report
              </label>
            ) : (
              <span className="text-xs text-[#575752]">
                Instant cited web briefing via Google Search grounding
              </span>
            )}

            <button
              type="submit"
              disabled={status === 'running' || !prompt.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              {status === 'running' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Search className="h-3.5 w-3.5" />
              )}
              {status === 'running'
                ? 'Researching…'
                : mode === 'deep-research'
                ? 'Run Deep Research'
                : 'Run Grounded Search'}
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-xs leading-relaxed text-[#991B1B]">
            <p>{errorMessage}</p>
          </div>
        )}
      </form>

      {/* Live Proof-of-Work Progress & Executed Search Queries */}
      {(status === 'running' || steps.length > 0) && (
        <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E4E4E0] pb-3">
            <h4 className="font-display text-lg font-medium text-[#141413]">
              Research Queries &amp; Steps
            </h4>
            <span className="font-mono-tabular text-xs text-[#575752]">
              {status === 'running' ? 'In progress' : `${steps.length} recorded steps`}
            </span>
          </div>
          {steps.length === 0 ? (
            <p className="inline-flex items-center gap-2 text-xs text-[#575752]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2563EB]" />
              Running live web searches and synthesizing cited brand intelligence…
            </p>
          ) : (
            <ol className="space-y-2.5 text-xs">
              {steps.map((step, i) => (
                <li
                  key={`step-${i}`}
                  className="flex items-start gap-3 border-b border-[#F1F1EE] pb-2.5 last:border-b-0 last:pb-0"
                >
                  <span className="font-mono-tabular text-[#2563EB] shrink-0">
                    {step.kind}
                  </span>
                  <span className="leading-relaxed text-[#40403C]">{step.detail}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      {/* Collaborative Plan Approval Controls */}
      {status === 'plan_ready' && (
        <div className="rounded-xl border border-[#2563EB]/40 bg-white p-6 space-y-4">
          <h4 className="font-display text-lg font-medium text-[#141413]">
            Review &amp; Approve Research Plan
          </h4>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={planFeedback}
              onChange={(e) => setPlanFeedback(e.target.value)}
              placeholder="Optional adjustment (e.g. focus more on Gen-Z print nostalgia)..."
              className="flex-1 rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2 text-xs text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => handleContinuePlan(false)}
              disabled={!planFeedback.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#141413] bg-white px-4 py-2 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="h-3.5 w-3.5" />
              Refine Plan
            </button>
            <button
              type="button"
              onClick={() => handleContinuePlan(true)}
              className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
            >
              Approve &amp; Execute
            </button>
          </div>
        </div>
      )}

      {/* Cited Research Report Output */}
      {reportText && (
        <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E0] pb-4">
            <div>
              <p className="text-xs text-[#575752]">
                {status === 'plan_ready'
                  ? 'Proposed Research Plan'
                  : mode === 'deep-research'
                  ? 'Deep Research Synthesis'
                  : 'Grounded Web Briefing'}{' '}
                · {sources.length} cited sources
              </p>
              <h4 className="mt-0.5 font-display text-xl font-medium text-[#141413]">
                {status === 'plan_ready' ? 'Research Scope & Angles' : 'Findings & Citations'}
              </h4>
            </div>
            {status === 'completed' && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePinSummaryToBrief}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Pin to Brainstorming
                </button>
                {user && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveReport}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E0] bg-white px-3.5 py-2 text-xs font-medium text-[#141413] hover:border-[#141413] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    {saving ? 'Saving…' : 'Save Report'}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="whitespace-pre-wrap text-sm leading-relaxed text-[#242422]">
            {reportText}
          </div>

          {sources.length > 0 && (
            <div className="border-t border-[#E4E4E0] pt-5 space-y-2.5">
              <h5 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141413]">
                <Globe className="h-3.5 w-3.5 text-[#2563EB]" />
                Cited Sources
              </h5>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {sources.map((src, idx) => (
                  <li key={`${src.uri}-${idx}`}>
                    <a
                      href={src.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3 py-2 text-xs text-[#141413] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
                    >
                      <span className="truncate">{src.title}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
