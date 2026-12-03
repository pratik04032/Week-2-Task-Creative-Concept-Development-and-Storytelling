import { CampaignBrief } from '../types/campaign';

const SENSORY_LEXICON = new Set([
  'hum',
  'hush',
  'quiet',
  'warm',
  'warmth',
  'cold',
  'cool',
  'crisp',
  'soft',
  'rough',
  'grain',
  'plaster',
  'stone',
  'linen',
  'wool',
  'salt',
  'citrus',
  'amber',
  'shadow',
  'shadows',
  'light',
  'dusk',
  'twilight',
  'glow',
  'breath',
  'breathe',
  'pulse',
  'echo',
  'echoes',
  'siren',
  'sirens',
  'clatter',
  'stitch',
  'stitched',
  'thread',
  'weathered',
  'brass',
  'oak',
  'slate',
  'glass',
  'mist',
  'brine',
  'bitter',
  'velvet',
  'weight',
  'stillness',
  'silence',
  'rhythm',
  'cadence',
  'steam',
  'rain',
  'horizon',
  'flicker',
  'glow',
  'ceramic',
  'matte',
  'chalk',
  'linen',
  'seam',
  'seams',
  'creased',
  'worn',
  'tactile',
  'scent',
  'smoke',
  'cedar',
  'thyme',
  'silver',
  'blue',
  'copper',
  'whisper',
  'static',
  'tremor',
  'pause',
  'slow',
  'unhurried',
  'lingers',
  'linger',
]);

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export interface ProseTelemetry {
  wordCount: number;
  sentenceCount: number;
  avgWordsPerSentence: number;
  readingSeconds: number;
  sensoryWordsFound: string[];
  shortSentences: number;
  longSentences: number;
}

export function analyzeProse(text: string): ProseTelemetry {
  const words = text
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const wordCount = words.length;

  const sentences = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const sentenceCount = sentences.length;

  const avgWordsPerSentence =
    sentenceCount > 0 ? Math.round((wordCount / sentenceCount) * 10) / 10 : 0;

  let shortSentences = 0;
  let longSentences = 0;
  for (const s of sentences) {
    const wc = countWords(s);
    if (wc <= 8) shortSentences++;
    if (wc >= 20) longSentences++;
  }

  const foundSet = new Set<string>();
  for (const raw of words) {
    const normalized = raw.toLowerCase().replace(/[^a-z]/g, '');
    if (SENSORY_LEXICON.has(normalized)) {
      foundSet.add(normalized);
    }
  }

  const readingSeconds = Math.max(1, Math.round((wordCount / 160) * 60));

  return {
    wordCount,
    sentenceCount,
    avgWordsPerSentence,
    readingSeconds,
    sensoryWordsFound: Array.from(foundSet).slice(0, 12),
    shortSentences,
    longSentences,
  };
}

export interface BriefSummaryMetrics {
  totalWords: number;
  estimatedReadMinutes: number;
  deliverablesReady: number;
  deliverablesTotal: number;
  taglineCount: number;
  characterCount: number;
  rubricChecked: number;
  rubricTotal: number;
  loggedHours: number;
}

export function computeBriefMetrics(brief: CampaignBrief): BriefSummaryMetrics {
  const textBlocks = [
    brief.brandName,
    brief.campaignTitle,
    brief.bigIdea,
    brief.emotionalTension,
    brief.brandEssence,
    brief.toneSummary,
    brief.targetAudience.demographics,
    brief.targetAudience.psychographics,
    brief.targetAudience.unspokenDesire,
    brief.narrative.beginning,
    brief.narrative.middle,
    brief.narrative.end,
    brief.narrative.brandPersonalityThread,
    brief.copyPieces.filmScript,
    brief.copyPieces.printManifesto,
    brief.copyPieces.oohSeries,
    ...brief.usps,
    ...brief.keyMessages,
    ...brief.brandValues,
    ...brief.taglines.map((t) => `${t.line} ${t.rationale}`),
    ...brief.characters.map(
      (c) => `${c.name} ${c.innerWant} ${c.externalObstacle} ${c.sensoryDetail} ${c.sampleLine}`
    ),
    ...brief.alignmentMatrix.map(
      (a) => `${a.brandAnchor} ${a.narrativeEvidence} ${a.expectedResponse}`
    ),
  ];

  const totalWords = textBlocks.reduce((acc, block) => acc + countWords(block), 0);
  const estimatedReadMinutes = Math.max(1, Math.ceil(totalWords / 210));

  const deliverablesChecks = [
    countWords(brief.bigIdea) >= 12 && brief.campaignTitle.trim().length > 2,
    brief.usps.filter((u) => u.trim().length > 3).length >= 2 && brief.toneSummary.trim().length > 15,
    countWords(brief.narrative.beginning) >= 15 &&
      countWords(brief.narrative.middle) >= 15 &&
      countWords(brief.narrative.end) >= 15,
    brief.characters.length >= 2,
    brief.taglines.length >= 3,
    countWords(brief.copyPieces.printManifesto) >= 20 || countWords(brief.copyPieces.filmScript) >= 20,
    brief.alignmentMatrix.every((a) => countWords(a.narrativeEvidence) >= 8),
  ];

  const deliverablesReady = deliverablesChecks.filter(Boolean).length;
  const rubricChecked = brief.revisionChecklist.filter((r) => r.completed).length;
  const loggedHours =
    Math.round(brief.worklog.reduce((acc, w) => acc + (Number(w.loggedHours) || 0), 0) * 10) / 10;

  return {
    totalWords,
    estimatedReadMinutes,
    deliverablesReady,
    deliverablesTotal: deliverablesChecks.length,
    taglineCount: brief.taglines.length,
    characterCount: brief.characters.length,
    rubricChecked,
    rubricTotal: brief.revisionChecklist.length,
    loggedHours,
  };
}
