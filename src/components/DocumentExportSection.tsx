import React from 'react';
import { Check, Download, FileText, Printer } from 'lucide-react';
import { CampaignBrief, RevisionCheckItem } from '../types/campaign';
import { NARRATIVE_FRAMEWORKS } from '../data/presets';
import { computeBriefMetrics } from '../utils/copyMetrics';
import { downloadDocx, downloadMarkdown, downloadWordDoc } from '../utils/docExporter';

interface DocumentExportSectionProps {
  brief: CampaignBrief;
  onUpdate: (patch: Partial<CampaignBrief>) => void;
  onNotify: (message: string) => void;
}

const CRITERIA_GROUPS: RevisionCheckItem['criterion'][] = [
  'Concept Originality',
  'Storytelling Depth',
  'Language Precision',
  'Document & Brand Alignment',
];

export const DocumentExportSection: React.FC<DocumentExportSectionProps> = ({
  brief,
  onUpdate,
  onNotify,
}) => {
  const fw = NARRATIVE_FRAMEWORKS[brief.framework];
  const metrics = computeBriefMetrics(brief);
  const heroTagline = brief.taglines.find((t) => t.isHero) || brief.taglines[0];

  const toggleCheck = (id: string) => {
    onUpdate({
      revisionChecklist: brief.revisionChecklist.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      ),
    });
  };

  const updateWorklogHours = (index: number, hours: number) => {
    const next = [...brief.worklog];
    next[index] = { ...next[index], loggedHours: Math.max(0, Math.min(20, hours)) };
    onUpdate({ worklog: next });
  };

  const updateWorklogNotes = (index: number, notes: string) => {
    const next = [...brief.worklog];
    next[index] = { ...next[index], notes };
    onUpdate({ worklog: next });
  };

  const handleExportDocx = () => {
    downloadDocx(brief);
    onNotify('Downloaded formatted Microsoft Word (.docx) manuscript.');
  };

  const handleExportDoc = () => {
    downloadWordDoc(brief);
    onNotify('Downloaded classic Word (.doc) manuscript.');
  };

  const handleExportMd = () => {
    downloadMarkdown(brief);
    onNotify('Downloaded clean Markdown (.md) brief.');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-10">
      {/* Chapter Header */}
      <div className="no-print border-b border-[#E4E4E0] pb-6">
        <p className="text-xs text-[#575752]">
          Step 05 of 05 · Revision Audit · Structured DOC Export
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="font-display text-3xl font-medium tracking-tight text-[#141413]">
              05. Revision, Evaluation Audit &amp; DOC Monograph
            </h2>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#575752]">
              Verify your manuscript against every Week 2 evaluation criterion, log your drafting
              effort, inspect the print-ready monograph below, and export your submission file.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportDocx}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Export .DOCX
            </button>
            <button
              type="button"
              onClick={handleExportDoc}
              className="inline-flex items-center gap-2 rounded-lg border border-[#141413] bg-white px-4 py-2.5 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="h-3.5 w-3.5" />
              Export .DOC
            </button>
            <button
              type="button"
              onClick={handleExportMd}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E4E4E0] bg-white px-4 py-2.5 text-xs font-medium text-[#141413] hover:border-[#141413] transition-colors whitespace-nowrap shrink-0"
            >
              Markdown
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E4E4E0] bg-white px-4 py-2.5 text-xs font-medium text-[#141413] hover:border-[#141413] transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / PDF
            </button>
          </div>
        </div>
      </div>

      {/* Revision Checklist & 30-35 Hour Worklog */}
      <div className="no-print grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Evaluation Criteria Self-Audit */}
        <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E4E4E0] pb-4">
            <div>
              <h3 className="font-display text-xl font-medium text-[#141413]">
                Evaluation Criteria Revision Checklist
              </h3>
              <p className="mt-1 text-xs text-[#575752]">
                Self-review every requirement before exporting your final portfolio DOC.
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-medium text-[#2563EB]">
              {metrics.rubricChecked} / {metrics.rubricTotal} verified
            </span>
          </div>

          <div className="space-y-6">
            {CRITERIA_GROUPS.map((group) => {
              const items = brief.revisionChecklist.filter((i) => i.criterion === group);
              return (
                <div key={group} className="space-y-2.5">
                  <h4 className="text-xs font-semibold text-[#141413]">{group}</h4>
                  <div className="space-y-2">
                    {items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleCheck(item.id)}
                        className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors ${
                          item.completed
                            ? 'border-[#2563EB]/30 bg-[#2563EB]/[0.03]'
                            : 'border-[#E4E4E0] bg-[#F8F8F6] hover:border-[#141413]'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                            item.completed
                              ? 'border-[#2563EB] bg-[#2563EB] text-white'
                              : 'border-[#A3A39C] bg-white'
                          }`}
                        >
                          {item.completed && <Check className="h-3 w-3" />}
                        </span>
                        <span
                          className={`text-xs leading-relaxed ${
                            item.completed ? 'text-[#141413]' : 'text-[#575752]'
                          }`}
                        >
                          {item.prompt}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 30–35 Hour Study & Drafting Log */}
        <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#E4E4E0] pb-4">
            <div>
              <h3 className="font-display text-xl font-medium text-[#141413]">
                30–35 Hour Effort Log
              </h3>
              <p className="mt-1 text-xs text-[#575752]">
                Track time invested across the 5 Key Steps of the Week 2 project.
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-medium text-[#141413]">
              {metrics.loggedHours} / 35 hrs
            </span>
          </div>

          <div className="space-y-4">
            {brief.worklog.map((entry, idx) => (
              <div
                key={entry.step}
                className="space-y-2 border-b border-[#E4E4E0] pb-4 last:border-b-0 last:pb-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#141413]">{entry.step}</p>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono-tabular text-[11px] text-[#7A7A73]">
                      Target {entry.targetHours}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      step={0.5}
                      value={entry.loggedHours}
                      aria-label={`Logged hours for ${entry.step}`}
                      onChange={(e) => updateWorklogHours(idx, Number(e.target.value))}
                      className="w-16 rounded-md border border-[#E4E4E0] bg-[#F8F8F6] px-2 py-1 text-right font-mono-tabular text-xs text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  value={entry.notes}
                  onChange={(e) => updateWorklogNotes(idx, e.target.value)}
                  placeholder="Revision or research milestone note..."
                  className="w-full rounded-md border border-[#E4E4E0] bg-[#F8F8F6] px-3 py-1.5 text-xs text-[#40403C] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Print-Ready Editorial Monograph Document Sheet */}
      <div className="space-y-4">
        <div className="no-print flex items-center justify-between">
          <div>
            <h3 className="font-display text-xl font-medium text-[#141413]">
              Live Manuscript Preview
            </h3>
            <p className="text-xs text-[#575752]">
              Exact structured outline exported to your .DOCX and .DOC portfolio deliverable.
            </p>
          </div>
          <span className="font-mono-tabular text-xs text-[#575752]">
            {metrics.totalWords} words · ~{metrics.estimatedReadMinutes} min read
          </span>
        </div>

        <article className="print-document mx-auto max-w-4xl rounded-2xl border border-[#E4E4E0] bg-white px-8 py-12 sm:px-14 sm:py-16">
          {/* Document Header */}
          <header className="border-b border-[#141413] pb-8">
            <p className="text-xs font-semibold text-[#2563EB]">
              Week 2 Portfolio Deliverable · Creative Concept &amp; Storytelling Brief
            </p>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#141413] text-balance">
              {brief.campaignTitle || 'Untitled Campaign Concept'}
            </h1>
            <p className="mt-2 font-display italic text-lg text-[#575752]">
              {brief.brandName || 'Hypothetical Brand'} — {brief.productCategory || 'Category'}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#575752]">
              <span>Prepared by {brief.authorName || 'Copywriting Portfolio Author'}</span>
              <span aria-hidden="true">·</span>
              <span>{brief.submissionDate}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{metrics.totalWords} words</span>
              {heroTagline?.line && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#141413]">Hero Line: “{heroTagline.line}”</span>
                </>
              )}
            </div>
          </header>

          {/* 01. Concept */}
          <section className="mt-10 space-y-4">
            <h2 className="border-b border-[#E4E4E0] pb-2 font-display text-2xl font-medium text-[#141413]">
              01. Creative Concept &amp; Big Idea
            </h2>
            <p className="text-[15px] leading-relaxed text-[#242422]">
              {brief.bigIdea || 'No Big Idea drafted yet.'}
            </p>
            <div className="grid grid-cols-1 gap-6 pt-2 sm:grid-cols-2">
              <div>
                <h3 className="text-xs font-semibold text-[#141413]">Core Emotional Tension</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#40403C]">
                  {brief.emotionalTension || '—'}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#141413]">Format &amp; Touchpoints</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#40403C]">
                  {brief.campaignFormat || '—'}
                </p>
                <p className="mt-1 text-xs text-[#575752]">
                  {brief.mediaChannels.join(' · ')}
                </p>
              </div>
            </div>
          </section>

          {/* 02. Brand Characterization */}
          <section className="mt-10 space-y-5">
            <h2 className="border-b border-[#E4E4E0] pb-2 font-display text-2xl font-medium text-[#141413]">
              02. Brand Characterization &amp; Tone of Voice
            </h2>
            <p className="text-sm text-[#40403C]">
              <strong className="font-semibold text-[#141413]">Archetype:</strong> {brief.archetype}{' '}
              <span className="mx-2 text-[#A3A39C]">·</span>
              <strong className="font-semibold text-[#141413]">Brand Essence:</strong>{' '}
              {brief.brandEssence || '—'}
            </p>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div>
                <h3 className="text-xs font-semibold text-[#141413]">Brand Values</h3>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#40403C]">
                  {brief.brandValues.filter(Boolean).map((v, i) => (
                    <li key={`pv-${i}`}>— {v}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#141413]">Unique Selling Propositions</h3>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#40403C]">
                  {brief.usps.filter(Boolean).map((u, i) => (
                    <li key={`pu-${i}`}>— {u}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#141413]">Key Messaging Points</h3>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#40403C]">
                  {brief.keyMessages.filter(Boolean).map((m, i) => (
                    <li key={`pm-${i}`}>— {m}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-lg bg-[#F8F8F6] p-5 space-y-3">
              <h3 className="text-xs font-semibold text-[#141413]">Tone of Voice Direction</h3>
              <p className="text-sm leading-relaxed text-[#242422]">
                {brief.toneSummary || '—'}
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
                {brief.voiceAxes.map((ax) => (
                  <div key={ax.id} className="border-t border-[#E4E4E0] pt-2">
                    <p className="text-[11px] text-[#575752]">
                      {ax.leftLabel} / {ax.rightLabel}
                    </p>
                    <p className="mt-0.5 font-mono-tabular text-sm font-medium text-[#141413]">
                      {ax.value} / 100
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 03. Narrative Outline */}
          <section className="mt-10 space-y-5">
            <h2 className="border-b border-[#E4E4E0] pb-2 font-display text-2xl font-medium text-[#141413]">
              03. Narrative Structure ({fw.name})
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-semibold text-[#2563EB]">
                  Beginning — {fw.beginningLabel}
                </h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#242422]">
                  {brief.narrative.beginning || '—'}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#2563EB]">
                  Middle — {fw.middleLabel}
                </h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#242422]">
                  {brief.narrative.middle || '—'}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#2563EB]">End — {fw.endLabel}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#242422]">
                  {brief.narrative.end || '—'}
                </p>
              </div>
              <div className="border-t border-[#E4E4E0] pt-4">
                <h3 className="text-xs font-semibold text-[#141413]">
                  How Brand Personality Emerges
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#40403C]">
                  {brief.narrative.brandPersonalityThread || '—'}
                </p>
              </div>
            </div>
          </section>

          {/* 04. Characters */}
          <section className="mt-10 space-y-4">
            <h2 className="border-b border-[#E4E4E0] pb-2 font-display text-2xl font-medium text-[#141413]">
              04. Character Definitions
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#141413] text-[#575752]">
                    <th className="py-2.5 pr-4 font-semibold">Character</th>
                    <th className="py-2.5 pr-4 font-semibold">Inner Want &amp; Obstacle</th>
                    <th className="py-2.5 font-semibold">Sensory Detail &amp; Voice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E0]">
                  {brief.characters.map((c) => (
                    <tr key={c.id} className="align-top">
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-[#141413]">{c.name || 'Unnamed'}</p>
                        <p className="text-[#575752]">
                          {c.role} · {c.archetype}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-[#40403C] leading-relaxed">
                        <p>
                          <strong className="text-[#141413]">Want:</strong> {c.innerWant || '—'}
                        </p>
                        <p className="mt-1">
                          <strong className="text-[#141413]">Obstacle:</strong>{' '}
                          {c.externalObstacle || '—'}
                        </p>
                      </td>
                      <td className="py-3 text-[#40403C] leading-relaxed">
                        <p>{c.sensoryDetail || '—'}</p>
                        {c.sampleLine && (
                          <p className="mt-1 font-display italic text-[#141413]">{c.sampleLine}</p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 05. Taglines & Copy */}
          <section className="mt-10 space-y-5">
            <h2 className="border-b border-[#E4E4E0] pb-2 font-display text-2xl font-medium text-[#141413]">
              05. Taglines &amp; Campaign Copy
            </h2>
            <div className="space-y-3">
              {brief.taglines.map((tg) => (
                <div
                  key={tg.id}
                  className="flex flex-col justify-between gap-1 border-b border-[#E4E4E0] pb-3 sm:flex-row sm:items-baseline"
                >
                  <div>
                    <p className="font-display text-lg text-[#141413]">
                      {tg.isHero && (
                        <span className="mr-2 font-sans text-xs font-semibold text-[#2563EB]">
                          Hero
                        </span>
                      )}
                      “{tg.line || '—'}”
                    </p>
                    <p className="mt-0.5 text-xs text-[#575752]">{tg.rationale}</p>
                  </div>
                  <span className="text-xs text-[#575752] shrink-0">{tg.channel}</span>
                </div>
              ))}
            </div>

            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-semibold text-[#141413]">Long-Form Print Manifesto</h3>
              <p className="whitespace-pre-line font-display text-[15px] leading-relaxed text-[#242422]">
                {brief.copyPieces.printManifesto || '—'}
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <h3 className="text-xs font-semibold text-[#141413]">60-Second Anthem Film Script</h3>
              <pre className="whitespace-pre-wrap rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] p-4 font-mono text-xs leading-relaxed text-[#242422]">
                {brief.copyPieces.filmScript || '—'}
              </pre>
            </div>
          </section>

          {/* 06. Brand & Audience Alignment */}
          <section className="mt-10 space-y-4">
            <h2 className="border-b border-[#E4E4E0] pb-2 font-display text-2xl font-medium text-[#141413]">
              06. Brand Values, Audience &amp; Marketing Alignment
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#141413] text-[#575752]">
                    <th className="py-2.5 pr-4 font-semibold">Dimension</th>
                    <th className="py-2.5 pr-4 font-semibold">Brand / Audience Anchor</th>
                    <th className="py-2.5 pr-4 font-semibold">Narrative Evidence</th>
                    <th className="py-2.5 font-semibold">Expected Outcome</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E0]">
                  {brief.alignmentMatrix.map((a) => (
                    <tr key={a.id} className="align-top">
                      <td className="py-3 pr-4 font-semibold text-[#141413]">{a.dimension}</td>
                      <td className="py-3 pr-4 text-[#40403C] leading-relaxed">{a.brandAnchor}</td>
                      <td className="py-3 pr-4 text-[#40403C] leading-relaxed">
                        {a.narrativeEvidence}
                      </td>
                      <td className="py-3 text-[#40403C] leading-relaxed">{a.expectedResponse}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
};
