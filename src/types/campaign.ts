export type WorkspaceSection =
  | 'concept'
  | 'brand'
  | 'narrative'
  | 'copy'
  | 'document'
  | 'lab';

export type NarrativeFrameworkId =
  | 'three-act'
  | 'pas'
  | 'heros-journey'
  | 'pixar-spine';

export type BrandArchetype =
  | 'The Sage'
  | 'The Creator'
  | 'The Caregiver'
  | 'The Explorer'
  | 'The Outlaw'
  | 'The Everyman'
  | 'The Magician'
  | 'The Lover';

export interface BrainstormNote {
  id: string;
  category: 'Sensory Anchor' | 'Cultural Tension' | 'Metaphor Seed' | 'Subverted Trope';
  text: string;
  starred: boolean;
}

export interface VoiceAxis {
  id: string;
  leftLabel: string;
  rightLabel: string;
  value: number; // 0 to 100
  note: string;
}

export interface CharacterProfile {
  id: string;
  name: string;
  role: 'Protagonist' | 'Catalyst' | 'Friction Force' | 'Brand Presence';
  archetype: string;
  innerWant: string;
  externalObstacle: string;
  sensoryDetail: string;
  sampleLine: string;
}

export interface EmotionalBeat {
  id: string;
  stage: 'Opening Hook' | 'Rising Tension' | 'Turning Point' | 'Brand Reveal' | 'Resolution';
  intensity: number; // 10 to 95
  emotionLabel: string;
  beatNote: string;
}

export interface TaglineCandidate {
  id: string;
  line: string;
  channel: 'Hero Campaign' | 'Print & OOH' | 'Film End-Card' | 'Digital & Social';
  cadenceNote: string;
  rationale: string;
  isHero: boolean;
}

export interface AlignmentPillar {
  id: string;
  dimension: 'Brand Values Alignment' | 'Target Audience Expectations' | 'Marketing Objectives';
  brandAnchor: string;
  narrativeEvidence: string;
  expectedResponse: string;
}

export interface RevisionCheckItem {
  id: string;
  criterion:
    | 'Concept Originality'
    | 'Storytelling Depth'
    | 'Language Precision'
    | 'Document & Brand Alignment';
  prompt: string;
  completed: boolean;
}

export interface WorklogEntry {
  step: string;
  targetHours: string;
  loggedHours: number;
  notes: string;
}

export interface BrandPalette {
  canvas: string;
  surface: string;
  ink: string;
  accent: string;
  secondary: string;
}

export interface CampaignBrief {
  id: string;
  presetKey: 'solstice' | 'loom' | 'nori' | 'blank';
  authorName: string;
  submissionDate: string;
  palette: BrandPalette;

  // 01. Concept & Brainstorming
  brandName: string;
  productCategory: string;
  campaignTitle: string;
  bigIdea: string;
  emotionalTension: string;
  campaignFormat: string;
  mediaChannels: string[];
  campaignTags?: string[];
  brainstormNotes: BrainstormNote[];

  // 02. Brand Characterization & Voice
  archetype: BrandArchetype;
  brandEssence: string;
  brandValues: string[];
  usps: string[];
  keyMessages: string[];
  targetAudience: {
    demographics: string;
    psychographics: string;
    unspokenDesire: string;
  };
  toneSummary: string;
  voiceAxes: VoiceAxis[];
  weSoundLike: string[];
  weNeverSoundLike: string[];

  // 03. Narrative Outline & Characters
  framework: NarrativeFrameworkId;
  narrative: {
    beginning: string;
    middle: string;
    end: string;
    brandPersonalityThread: string;
  };
  emotionalArc: EmotionalBeat[];
  characters: CharacterProfile[];

  // 04. Copywriting & Alignment
  taglines: TaglineCandidate[];
  copyPieces: {
    filmScript: string;
    printManifesto: string;
    oohSeries: string;
  };
  alignmentMatrix: AlignmentPillar[];

  // 05. Revision & Worklog
  revisionChecklist: RevisionCheckItem[];
  worklog: WorklogEntry[];
}
