import React, { useRef, useState } from 'react';
import { ArrowUpRight, BookmarkPlus, FileText, Loader2, Upload } from 'lucide-react';
import { User } from 'firebase/auth';
import { CampaignBrief } from '../types/campaign';
import { saveDocumentAnalysisToCloud } from '../lib/firebase';

interface DocAnalysisPanelProps {
  brief: CampaignBrief;
  user: User | null;
  onUpdate: (patch: Partial<CampaignBrief>) => void;
  onNotify: (msg: string) => void;
}

interface DocAnalysisResult {
  fileName: string;
  mimeType: string;
  fileSize: number;
  question: string;
  summary: string;
  answer: string;
  keyTakeaways: string[];
  structuredData: Array<{ label: string; value: string; sourceContext?: string }>;
  suggestedBriefImports?: {
    brandName?: string;
    productCategory?: string;
    emotionalTension?: string;
    targetAudience?: string;
    taglineIdeas?: string[];
  };
}

export const DocAnalysisPanel: React.FC<DocAnalysisPanelProps> = ({
  brief,
  user,
  onUpdate,
  onNotify,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [question, setQuestion] = useState(
    'Summarize the key points, extract brand/audience requirements, and identify strong creative angles.'
  );
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DocAnalysisResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
    setError(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Select a .pdf, .docx, .xlsx, or .pptx file to analyze.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('question', question);

      const res = await fetch('/api/docs/analyze', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Document analysis failed.');
      }
      setResult(data as DocAnalysisResult);
      onNotify(`Analyzed ${selectedFile.name}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze uploaded file.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyToBrief = () => {
    if (!result) return;
    const imp = result.suggestedBriefImports;
    const nextNotes = [
      ...result.keyTakeaways.slice(0, 4).map((t, idx) => ({
        id: `doc-bn-${Date.now()}-${idx}`,
        category: 'Cultural Tension' as const,
        text: `[${result.fileName}] ${t}`,
        starred: false,
      })),
      ...brief.brainstormNotes,
    ];

    const nextTaglines = imp?.taglineIdeas?.length
      ? [
          ...brief.taglines,
          ...imp.taglineIdeas.slice(0, 3).map((line, idx) => ({
            id: `doc-tg-${Date.now()}-${idx}`,
            line,
            channel: 'Print & OOH' as const,
            cadenceNote: `Extracted from ${result.fileName}`,
            rationale: 'Derived from uploaded source brief analysis.',
            isHero: false,
          })),
        ]
      : brief.taglines;

    onUpdate({
      ...(imp?.brandName && !brief.brandName ? { brandName: imp.brandName } : {}),
      ...(imp?.productCategory && !brief.productCategory
        ? { productCategory: imp.productCategory }
        : {}),
      ...(imp?.emotionalTension && !brief.emotionalTension
        ? { emotionalTension: imp.emotionalTension }
        : {}),
      brainstormNotes: nextNotes,
      taglines: nextTaglines,
    });
    onNotify('Imported document takeaways and signals into your active brief.');
  };

  const handleSaveToCloud = async () => {
    if (!result || !user) return;
    setSaving(true);
    try {
      await saveDocumentAnalysisToCloud(user, {
        fileName: result.fileName,
        mimeType: result.mimeType,
        question: result.question,
        summary: result.summary,
        answer: result.answer,
        keyTakeaways: result.keyTakeaways,
      });
      onNotify('Saved document analysis to your Cloud Library.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save document analysis.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAnalyze}
        className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-5"
      >
        <div className="border-b border-[#E4E4E0] pb-4">
          <p className="text-xs text-[#575752]">
            PDF · DOCX · XLSX · PPTX Grounded Document Intelligence
          </p>
          <h3 className="mt-1 font-display text-2xl font-medium text-[#141413]">
            Analyze Client Briefs &amp; Reference Files
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-[#575752]">
            Upload assignment specs, client decks, spreadsheets, or brand PDFs to summarize key
            points, extract structured data, and answer grounded questions.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <label className="block text-xs font-semibold text-[#141413]">
              Upload Source File (max 25 MB)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.xlsx,.pptx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.presentationml.presentation"
              onChange={handleFileChange}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-2 flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#C7C7C0] bg-[#F8F8F6] px-4 py-7 text-center hover:border-[#2563EB] hover:bg-white transition-colors"
            >
              <Upload className="h-5 w-5 text-[#575752]" />
              <span className="mt-2 text-xs font-semibold text-[#141413]">
                {selectedFile ? selectedFile.name : 'Choose PDF, Word, Excel, or PowerPoint'}
              </span>
              <span className="mt-1 font-mono-tabular text-[11px] text-[#7A7A73]">
                {selectedFile
                  ? `${(selectedFile.size / 1024).toFixed(1)} KB ready`
                  : '.pdf · .docx · .xlsx · .pptx'}
              </span>
            </button>
          </div>

          <div className="flex flex-col justify-between space-y-4 lg:col-span-7">
            <div>
              <label htmlFor="doc-question" className="block text-xs font-semibold text-[#141413]">
                Question or Extraction Focus
              </label>
              <textarea
                id="doc-question"
                rows={4}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask a specific question grounded in the uploaded file..."
                className="mt-2 w-full rounded-lg border border-[#E4E4E0] bg-[#F8F8F6] px-3.5 py-2.5 text-sm leading-relaxed text-[#141413] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="submit"
                disabled={loading || !selectedFile}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                {loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FileText className="h-3.5 w-3.5" />
                )}
                {loading ? 'Analyzing Document…' : 'Analyze Document'}
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B]">
            {error}
          </div>
        )}
      </form>

      {result && (
        <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E4E0] pb-4">
            <div>
              <p className="font-mono-tabular text-xs text-[#575752]">
                {result.fileName} · {(result.fileSize / 1024).toFixed(1)} KB
              </p>
              <h4 className="mt-1 font-display text-xl font-medium text-[#141413]">
                Grounded Analysis &amp; Structured Extraction
              </h4>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleApplyToBrief}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0"
              >
                Import Insights to Brief
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              {user && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveToCloud}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E0] bg-white px-3.5 py-2 text-xs font-medium text-[#141413] hover:border-[#141413] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  {saving ? 'Saving…' : 'Save to Cloud'}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-2">
              <h5 className="text-xs font-semibold text-[#141413]">Executive Summary</h5>
              <p className="text-sm leading-relaxed text-[#242422]">{result.summary}</p>
            </div>
            <div className="space-y-2">
              <h5 className="text-xs font-semibold text-[#141413]">Direct Answer</h5>
              <p className="text-sm leading-relaxed text-[#242422]">{result.answer}</p>
            </div>
          </div>

          {result.keyTakeaways?.length > 0 && (
            <div className="border-t border-[#E4E4E0] pt-5 space-y-2">
              <h5 className="text-xs font-semibold text-[#141413]">Key Takeaways</h5>
              <ul className="space-y-1.5 text-sm leading-relaxed text-[#40403C]">
                {result.keyTakeaways.map((item, i) => (
                  <li key={`kt-${i}`}>— {item}</li>
                ))}
              </ul>
            </div>
          )}

          {result.structuredData?.length > 0 && (
            <div className="border-t border-[#E4E4E0] pt-5 space-y-3">
              <h5 className="text-xs font-semibold text-[#141413]">Extracted Structured Data</h5>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#141413] text-[#575752]">
                      <th className="py-2 pr-4 font-semibold">Field / Metric</th>
                      <th className="py-2 pr-4 font-semibold">Extracted Value</th>
                      <th className="py-2 font-semibold">Document Context</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E4E0]">
                    {result.structuredData.map((row, i) => (
                      <tr key={`sd-${i}`} className="align-top">
                        <td className="py-2.5 pr-4 font-semibold text-[#141413]">{row.label}</td>
                        <td className="py-2.5 pr-4 font-mono-tabular text-[#141413]">
                          {row.value}
                        </td>
                        <td className="py-2.5 text-[#575752]">{row.sourceContext || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
