/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Download, RotateCcw } from 'lucide-react';
import { CampaignBrief, WorkspaceSection } from './types/campaign';
import { CAMPAIGN_PRESETS } from './data/presets';
import {
  BRIEF_TARGET_PROFILES,
  BriefTargetProfileId,
  computeBriefMetrics,
} from './utils/copyMetrics';
import { downloadDocx } from './utils/docExporter';
import { EditorialPlate } from './components/EditorialPlate';
import { ConceptSection } from './components/ConceptSection';
import { BrandVoiceSection } from './components/BrandVoiceSection';
import { NarrativeSection } from './components/NarrativeSection';
import { CopyAlignmentSection } from './components/CopyAlignmentSection';
import { DocumentExportSection } from './components/DocumentExportSection';

const STORAGE_KEY = 'folio-spine-week2-brief-v1';

const NAV_ITEMS: Array<{ id: WorkspaceSection; navLabel: string; stepLabel: string }> = [
  { id: 'concept', navLabel: 'Concept', stepLabel: '01. Concept & Brainstorming' },
  { id: 'brand', navLabel: 'Brand Voice', stepLabel: '02. Brand Characterization' },
  { id: 'narrative', navLabel: 'Narrative', stepLabel: '03. Narrative & Characters' },
  { id: 'copy', navLabel: 'Copy & Brief', stepLabel: '04. Copywriting & Alignment' },
  { id: 'document', navLabel: 'Document', stepLabel: '05. Revision & DOC Export' },
];

const PRESET_TABS: Array<{ key: CampaignBrief['presetKey']; label: string }> = [
  { key: 'solstice', label: 'Solstice Acoustics' },
  { key: 'loom', label: 'Loom & Marrow' },
  { key: 'nori', label: 'Nori & Salt' },
  { key: 'blank', label: 'Blank Brief' },
];

function cloneBrief(brief: CampaignBrief): CampaignBrief {
  return JSON.parse(JSON.stringify(brief)) as CampaignBrief;
}

function loadInitialBrief(): CampaignBrief {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CampaignBrief;
      if (parsed && parsed.narrative && parsed.targetAudience && Array.isArray(parsed.taglines)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to default showcase preset if storage is unavailable
  }
  return cloneBrief(CAMPAIGN_PRESETS.solstice);
}

export default function App() {
  const [brief, setBrief] = useState<CampaignBrief>(loadInitialBrief);
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('concept');
  const [targetProfileId, setTargetProfileId] = useState<BriefTargetProfileId>('academic');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [showSavedNotice, setShowSavedNotice] = useState(false);

  const workspaceRef = useRef<HTMLElement | null>(null);
  const hasMountedRef = useRef(false);
  const skipNextSavedNoticeRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);
  const saveDebounceRef = useRef<number | null>(null);
  const hideNoticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(brief));
    } catch {
      // Ignore quota errors in restricted storage contexts
    }

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    if (saveDebounceRef.current !== null) {
      window.clearTimeout(saveDebounceRef.current);
    }
    if (hideNoticeTimerRef.current !== null) {
      window.clearTimeout(hideNoticeTimerRef.current);
    }

    setSaveState('saving');

    saveDebounceRef.current = window.setTimeout(() => {
      const formattedTime = new Date().toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      });
      setSaveState('saved');
      setLastSavedAt(formattedTime);

      if (skipNextSavedNoticeRef.current) {
        skipNextSavedNoticeRef.current = false;
        return;
      }

      setShowSavedNotice(true);
      hideNoticeTimerRef.current = window.setTimeout(() => {
        setShowSavedNotice(false);
      }, 2400);
    }, 400);
  }, [brief]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (saveDebounceRef.current !== null) {
        window.clearTimeout(saveDebounceRef.current);
      }
      if (hideNoticeTimerRef.current !== null) {
        window.clearTimeout(hideNoticeTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setShowSavedNotice(false);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const handleUpdateBrief = (patch: Partial<CampaignBrief>) => {
    setBrief((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectPreset = (key: CampaignBrief['presetKey']) => {
    skipNextSavedNoticeRef.current = true;
    setBrief(cloneBrief(CAMPAIGN_PRESETS[key]));
    const label = PRESET_TABS.find((p) => p.key === key)?.label || 'Preset';
    showToast(
      key === 'blank'
        ? 'Loaded a clean blank creative brief.'
        : `Loaded ${label} campaign study.`
    );
  };

  const handleResetCurrentPreset = () => {
    skipNextSavedNoticeRef.current = true;
    setBrief(cloneBrief(CAMPAIGN_PRESETS[brief.presetKey]));
    showToast('Restored current template defaults.');
  };

  const handleNavigateSection = (section: WorkspaceSection, scrollToStudio = true) => {
    setActiveSection(section);
    if (scrollToStudio && workspaceRef.current) {
      workspaceRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleHeaderExport = () => {
    downloadDocx(brief);
    showToast('Exported formatted Word (.docx) portfolio brief.');
  };

  const activeTargets = BRIEF_TARGET_PROFILES[targetProfileId];
  const metrics = computeBriefMetrics(brief, activeTargets);
  const wordPct = Math.min(100, Math.round((metrics.totalWords / metrics.targetWords) * 100));
  const deliverablePct = Math.min(
    100,
    Math.round((metrics.deliverablesReady / metrics.deliverablesTotal) * 100)
  );
  const suiteTargetTotal = metrics.targetCharacters + metrics.targetTaglines;
  const suiteCurrentTotal = Math.min(metrics.characterCount, metrics.targetCharacters) +
    Math.min(metrics.taglineCount, metrics.targetTaglines);
  const suitePct = Math.min(100, Math.round((suiteCurrentTotal / suiteTargetTotal) * 100));
  const effortPct = Math.min(100, Math.round((metrics.loggedHours / metrics.targetHours) * 100));
  const wordsRemaining = Math.max(0, metrics.targetWords - metrics.totalWords);
  const currentIdx = NAV_ITEMS.findIndex((item) => item.id === activeSection);
  const prevItem = currentIdx > 0 ? NAV_ITEMS[currentIdx - 1] : null;
  const nextItem = currentIdx < NAV_ITEMS.length - 1 ? NAV_ITEMS[currentIdx + 1] : null;

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#141413]">
      {/* Strict 3-Zone Editorial Top Bar */}
      <header className="no-print sticky top-0 z-30 border-b border-[#E4E4E0] bg-[#F8F8F6]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-xl font-semibold tracking-tight text-[#141413] whitespace-nowrap shrink-0"
          >
            Folio &amp; Spine
          </a>

          {/* Zone 2: 5 Single-Line Navigation Links */}
          <nav
            aria-label="Brief chapters"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#575752]"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigateSection(item.id, true)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#141413]'
                      : 'text-[#575752] hover:text-[#141413]'
                  }`}
                >
                  {item.navLabel}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#2563EB]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleHeaderExport}
              className="inline-flex items-center gap-2 rounded-lg bg-[#141413] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Export DOCX
            </button>
          </div>
        </div>
      </header>

      {/* Split-Screen Editorial Hero */}
      <section id="top" className="no-print border-b border-[#E4E4E0] bg-white">
        <div className="mx-auto max-w-[1280px] px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            {/* Left Typographic Column */}
            <div className="flex flex-col justify-between space-y-8 lg:col-span-6 lg:py-2">
              <div className="space-y-5">
                <p className="text-xs text-[#575752]">
                  Week 2 Task · Creative Concept Development &amp; Storytelling · 30–35 hr Portfolio Piece
                </p>

                <h1 className="font-display text-4xl sm:text-5xl font-medium leading-[1.08] tracking-tight text-[#141413] text-balance">
                  Craft narratives that turn a brand into a felt conviction.
                </h1>

                <p className="max-w-xl text-[15px] leading-relaxed text-[#575752]">
                  Build a complete advertising campaign framework for a hypothetical brand—from raw
                  sensory brainstorming and brand characterization to a structured beginning,
                  middle, and end narrative, character profiles, taglines, and a print-ready Word
                  manuscript.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => handleNavigateSection('concept', true)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
                >
                  Open Brief Studio
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateSection('document', true)}
                  className="px-3 py-2 text-sm font-medium text-[#141413] underline-offset-4 hover:underline whitespace-nowrap shrink-0"
                >
                  Preview Full DOC Monograph
                </button>
              </div>
            </div>

            {/* Right Visual Campaign Plate */}
            <div className="lg:col-span-6">
              <EditorialPlate brief={brief} />
            </div>
          </div>

          {/* Full-Width Below-Hero Strip: Brand Campaign Presets + Real-Time Manuscript Metrics */}
          <div className="mt-12 border-t border-[#E4E4E0] pt-8 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold text-[#141413]">
                  Hypothetical Brand Study
                </span>
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F1F1EE] p-1">
                  {PRESET_TABS.map((preset) => {
                    const active = brief.presetKey === preset.key;
                    return (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => handleSelectPreset(preset.key)}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-white text-[#141413] shadow-xs'
                            : 'text-[#575752] hover:text-[#141413]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetCurrentPreset}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#575752] hover:text-[#141413] transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Template
              </button>
            </div>

            {/* Brief Requirement Target Profile Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E4E0] pt-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold text-[#141413]">Brief Target Benchmark</span>
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F1F1EE] p-1">
                  {(Object.keys(BRIEF_TARGET_PROFILES) as BriefTargetProfileId[]).map((pid) => {
                    const profile = BRIEF_TARGET_PROFILES[pid];
                    const active = targetProfileId === pid;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => setTargetProfileId(pid)}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-white text-[#141413] shadow-xs'
                            : 'text-[#575752] hover:text-[#141413]'
                        }`}
                      >
                        {profile.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <span className="font-mono-tabular text-xs text-[#575752]">
                Target: {metrics.targetWords.toLocaleString()} words · {metrics.deliverablesTotal}{' '}
                deliverables · {metrics.targetHours}h effort
              </span>
            </div>

            {/* 4-Column Quantitative Manuscript Strip (Current / Target) */}
            <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-xs text-[#575752]">Manuscript Volume</dt>
                  <span className="font-mono-tabular text-[11px] text-[#575752]">{wordPct}%</span>
                </div>
                <dd className="font-mono-tabular text-2xl font-medium text-[#141413]">
                  {metrics.totalWords.toLocaleString()}
                  <span className="text-base font-normal text-[#7A7A73]">
                    /{metrics.targetWords.toLocaleString()}
                  </span>
                </dd>
                <div className="h-1 w-full overflow-hidden rounded-full bg-[#E4E4E0]">
                  <div
                    className="h-full rounded-full bg-[#2563EB] transition-all duration-200"
                    style={{ width: `${wordPct}%` }}
                  />
                </div>
                <p className="text-xs text-[#575752]">
                  {wordsRemaining === 0
                    ? `Target met · ${metrics.estimatedReadMinutes} min read`
                    : `${wordsRemaining.toLocaleString()} words to target · ${metrics.estimatedReadMinutes} min read`}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-xs text-[#575752]">Required Deliverables</dt>
                  <span className="font-mono-tabular text-[11px] text-[#575752]">
                    {deliverablePct}%
                  </span>
                </div>
                <dd className="font-mono-tabular text-2xl font-medium text-[#141413]">
                  {metrics.deliverablesReady}
                  <span className="text-base font-normal text-[#7A7A73]">
                    /{metrics.deliverablesTotal}
                  </span>
                </dd>
                <div className="h-1 w-full overflow-hidden rounded-full bg-[#E4E4E0]">
                  <div
                    className="h-full rounded-full bg-[#2563EB] transition-all duration-200"
                    style={{ width: `${deliverablePct}%` }}
                  />
                </div>
                <p className="text-xs text-[#575752]">
                  {metrics.deliverablesReady === metrics.deliverablesTotal
                    ? 'All brief deliverables drafted'
                    : `${metrics.deliverablesTotal - metrics.deliverablesReady} sections remaining`}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-xs text-[#575752]">Cast &amp; Tagline Suite</dt>
                  <span className="font-mono-tabular text-[11px] text-[#575752]">{suitePct}%</span>
                </div>
                <dd className="font-mono-tabular text-2xl font-medium text-[#141413]">
                  {metrics.characterCount}
                  <span className="text-base font-normal text-[#7A7A73]">
                    /{metrics.targetCharacters}
                  </span>
                  <span className="mx-1.5 text-base font-normal text-[#A3A39C]">·</span>
                  {metrics.taglineCount}
                  <span className="text-base font-normal text-[#7A7A73]">
                    /{metrics.targetTaglines}
                  </span>
                </dd>
                <div className="h-1 w-full overflow-hidden rounded-full bg-[#E4E4E0]">
                  <div
                    className="h-full rounded-full bg-[#2563EB] transition-all duration-200"
                    style={{ width: `${suitePct}%` }}
                  />
                </div>
                <p className="text-xs text-[#575752]">
                  Characters (target {metrics.targetCharacters}+) · Taglines (target{' '}
                  {metrics.targetTaglines}+)
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-xs text-[#575752]">Effort &amp; Revision Audit</dt>
                  <span className="font-mono-tabular text-[11px] text-[#575752]">{effortPct}%</span>
                </div>
                <dd className="font-mono-tabular text-2xl font-medium text-[#141413]">
                  {metrics.loggedHours}
                  <span className="text-base font-normal text-[#7A7A73]">
                    /{metrics.targetHours}h
                  </span>
                </dd>
                <div className="h-1 w-full overflow-hidden rounded-full bg-[#E4E4E0]">
                  <div
                    className="h-full rounded-full bg-[#2563EB] transition-all duration-200"
                    style={{ width: `${effortPct}%` }}
                  />
                </div>
                <p className="text-xs text-[#575752]">
                  Rubric {metrics.rubricChecked}/{metrics.rubricTotal} verified
                </p>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Main 5-Stage Editorial Brief Workbench */}
      <main
        ref={workspaceRef}
        className="mx-auto max-w-[1280px] px-6 py-10 lg:py-14 scroll-mt-16"
      >
        {/* Step Navigation Bar (Accessible on Mobile & Desktop) */}
        <div className="no-print mb-10 overflow-x-auto pb-1">
          <div className="inline-flex min-w-full items-center gap-1 rounded-xl border border-[#E4E4E0] bg-[#F1F1EE] p-1">
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigateSection(item.id, false)}
                  className={`flex-1 rounded-lg px-4 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#141413] shadow-xs'
                      : 'text-[#575752] hover:text-[#141413]'
                  }`}
                >
                  {item.stepLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Section View */}
        <div>
          {activeSection === 'concept' && (
            <ConceptSection brief={brief} onUpdate={handleUpdateBrief} />
          )}
          {activeSection === 'brand' && (
            <BrandVoiceSection brief={brief} onUpdate={handleUpdateBrief} />
          )}
          {activeSection === 'narrative' && (
            <NarrativeSection brief={brief} onUpdate={handleUpdateBrief} />
          )}
          {activeSection === 'copy' && (
            <CopyAlignmentSection brief={brief} onUpdate={handleUpdateBrief} />
          )}
          {activeSection === 'document' && (
            <DocumentExportSection
              brief={brief}
              onUpdate={handleUpdateBrief}
              onNotify={showToast}
            />
          )}
        </div>

        {/* Sequential Chapter Pagination */}
        <div className="no-print mt-12 flex items-center justify-between gap-4 border-t border-[#E4E4E0] pt-6">
          <div>
            {prevItem && (
              <button
                type="button"
                onClick={() => handleNavigateSection(prevItem.id, true)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#E4E4E0] bg-white px-4 py-2.5 text-xs font-medium text-[#141413] hover:border-[#141413] transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {prevItem.stepLabel}
              </button>
            )}
          </div>
          <div>
            {nextItem ? (
              <button
                type="button"
                onClick={() => handleNavigateSection(nextItem.id, true)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#141413] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0"
              >
                Continue to {nextItem.stepLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleHeaderExport}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                Download Final .DOCX
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="no-print border-t border-[#E4E4E0] bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-[#575752]">
          <p>
            Folio &amp; Spine · Creative Concept Development &amp; Storytelling Portfolio Workbench
          </p>
          <p className="font-mono-tabular">
            {saveState === 'saving'
              ? 'Saving draft…'
              : saveState === 'saved' && lastSavedAt
              ? `Draft saved at ${lastSavedAt} · Export .DOCX, .DOC, or .MD anytime`
              : 'All edits save locally · Export .DOCX, .DOC, or .MD anytime'}
          </p>
        </div>
      </footer>

      {/* Subtle Transient Feedback & Draft Saved Notification */}
      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-6 right-6 z-50 rounded-lg border border-[#141413] bg-[#141413] px-4 py-3 text-xs font-medium text-white shadow-lg"
        >
          {toastMessage}
        </div>
      ) : (
        <div
          role="status"
          aria-live="polite"
          aria-hidden={!showSavedNotice}
          className={`no-print pointer-events-none fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 rounded-lg border border-[#E4E4E0] bg-white/95 px-3.5 py-2.5 text-xs font-medium text-[#141413] shadow-sm backdrop-blur-sm transition-all duration-200 ease-out ${
            showSavedNotice ? 'translate-y-0 opacity-100' : 'translate-y-1.5 opacity-0'
          }`}
        >
          <Check className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
          <span>Draft saved</span>
          {lastSavedAt && (
            <span className="font-mono-tabular text-[11px] font-normal text-[#575752]">
              · {lastSavedAt}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
