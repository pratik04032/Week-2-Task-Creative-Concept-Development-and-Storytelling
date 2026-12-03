import {
  BrandArchetype,
  CampaignBrief,
  NarrativeFrameworkId,
  RevisionCheckItem,
  WorklogEntry,
} from '../types/campaign';

export interface FrameworkMeta {
  id: NarrativeFrameworkId;
  name: string;
  tagline: string;
  beginningLabel: string;
  beginningPrompt: string;
  middleLabel: string;
  middlePrompt: string;
  endLabel: string;
  endPrompt: string;
}

export const NARRATIVE_FRAMEWORKS: Record<NarrativeFrameworkId, FrameworkMeta> = {
  'three-act': {
    id: 'three-act',
    name: 'Three-Act Classic',
    tagline: 'Establish the human world, heighten the emotional friction, deliver a earned transformation.',
    beginningLabel: 'Act I · Introduction & Sensory World',
    beginningPrompt: 'Ground the audience in a recognizable daily ritual before the disruption arrives.',
    middleLabel: 'Act II · Problem, Friction & Turning Point',
    middlePrompt: 'Show the cost of the status quo and the exact quiet moment the protagonist refuses to settle.',
    endLabel: 'Act III · Resolution & Brand Integration',
    endPrompt: 'Reveal the brand not as a loud savior, but as the natural catalyst that restores equilibrium.',
  },
  pas: {
    id: 'pas',
    name: 'Problem · Agitate · Solve',
    tagline: 'Sharpen a neglected everyday frustration until relief feels visceral and inevitable.',
    beginningLabel: 'Stage I · The Unspoken Problem',
    beginningPrompt: 'Name the subtle friction your audience tolerates every day without realizing its weight.',
    middleLabel: 'Stage II · Emotional Agitation',
    middlePrompt: 'Trace how that small friction compounds across work, relationships, or self-perception.',
    endLabel: 'Stage III · The Earned Solution',
    endPrompt: 'Present the product’s tactile proof and the emotional exhale it makes possible.',
  },
  'heros-journey': {
    id: 'heros-journey',
    name: 'Everyday Hero’s Journey',
    tagline: 'Cast the customer—never the brand—as the protagonist crossing a personal threshold.',
    beginningLabel: 'Departure · Ordinary World & Call',
    beginningPrompt: 'Introduce the protagonist in their familiar routine and the spark that invites change.',
    middleLabel: 'Initiation · Threshold & Ordeal',
    middlePrompt: 'Detail the internal doubt or cultural pressure they navigate with the brand as quiet mentor.',
    endLabel: 'Return · Mastery & New Ritual',
    endPrompt: 'Show the protagonist returning to ordinary life fundamentally altered, carrying a new standard.',
  },
  'pixar-spine': {
    id: 'pixar-spine',
    name: 'Pixar Story Spine',
    tagline: 'Cause-and-effect momentum built on “Once upon a time… Every day… Until one day…”',
    beginningLabel: 'Once Upon a Time & Every Day',
    beginningPrompt: 'Paint the steady cadence of the protagonist’s routine and what they quietly longed for.',
    middleLabel: 'Until One Day & Because of That',
    middlePrompt: 'Trigger the inciting event and chain two escalating consequences that raise the stakes.',
    endLabel: 'Until Finally & Ever Since Then',
    endPrompt: 'Deliver the climactic choice and the lasting emotional imprint left by the brand.',
  },
};

export interface ArchetypeMeta {
  name: BrandArchetype;
  coreDesire: string;
  voiceCue: string;
  narrativeTension: string;
}

export const BRAND_ARCHETYPES: ArchetypeMeta[] = [
  {
    name: 'The Sage',
    coreDesire: 'Clarity, discernment, and quiet mastery',
    voiceCue: 'Measured, observant, never lecturing',
    narrativeTension: 'Noise and overwhelm vs. deliberate stillness',
  },
  {
    name: 'The Creator',
    coreDesire: 'Enduring craft and original expression',
    voiceCue: 'Tactile, precise, respectful of materials',
    narrativeTension: 'Disposable sameness vs. objects that age with grace',
  },
  {
    name: 'The Caregiver',
    coreDesire: 'Restoring comfort and unseen generosity',
    voiceCue: 'Warm, grounded, attentive to small reliefs',
    narrativeTension: 'Exhaustion and neglect vs. thoughtful sanctuary',
  },
  {
    name: 'The Explorer',
    coreDesire: 'Unscripted discovery and autonomy',
    voiceCue: 'Restless, vivid, open-horizonted',
    narrativeTension: 'Routine confinement vs. wide-awake presence',
  },
  {
    name: 'The Outlaw',
    coreDesire: 'Dismantling lazy industry conventions',
    voiceCue: 'Crisp, candid, unapologetically direct',
    narrativeTension: 'Broken norms vs. honest liberation',
  },
  {
    name: 'The Everyman',
    coreDesire: 'Honest belonging without pretense',
    voiceCue: 'Conversational, wry, unvarnished',
    narrativeTension: 'Performative perfection vs. real human warmth',
  },
  {
    name: 'The Magician',
    coreDesire: 'Turning ordinary moments into quiet wonder',
    voiceCue: 'Evocative, rhythmic, subtly transformative',
    narrativeTension: 'Stagnant habits vs. sensory alchemy',
  },
  {
    name: 'The Lover',
    coreDesire: 'Intimacy, savoring, and sensory richness',
    voiceCue: 'Unhurried, textured, emotionally resonant',
    narrativeTension: 'Rushed consumption vs. deep appreciation',
  },
];

export interface InspirationSeed {
  id: string;
  category: 'Sensory Anchor' | 'Cultural Tension' | 'Metaphor Seed' | 'Subverted Trope';
  title: string;
  prompt: string;
}

export const INSPIRATION_SEEDS: InspirationSeed[] = [
  {
    id: 'seed-1',
    category: 'Sensory Anchor',
    title: 'The 5:14 PM Acoustic Shift',
    prompt: 'Describe the exact sound a room makes when a city commuter closes the front door and sets down their keys.',
  },
  {
    id: 'seed-2',
    category: 'Cultural Tension',
    title: 'Optimization Fatigue',
    prompt: 'Everyone sells speed and productivity; build tension around the quiet rebellion of doing one ordinary thing slowly.',
  },
  {
    id: 'seed-3',
    category: 'Metaphor Seed',
    title: 'Patina Over Polish',
    prompt: 'Treat wear-and-tear as proof of a life well lived rather than a flaw to hide or replace.',
  },
  {
    id: 'seed-4',
    category: 'Subverted Trope',
    title: 'No Hero Product Shot Until Second 42',
    prompt: 'Delay showing the product until the audience already feels the exact void it was designed to fill.',
  },
  {
    id: 'seed-5',
    category: 'Sensory Anchor',
    title: 'Temperature & Weight',
    prompt: 'Anchor the emotional turning point in a physical contrast: cold glass, heavy wool, warm plaster, or damp salt air.',
  },
  {
    id: 'seed-6',
    category: 'Cultural Tension',
    title: 'The Crowded Table, Empty Conversation',
    prompt: 'Contrast constant digital connectivity with the rare relief of a room where phones stay face-down.',
  },
  {
    id: 'seed-7',
    category: 'Metaphor Seed',
    title: 'Architecture of Attention',
    prompt: 'Frame the brand as a quiet threshold—like a porch, a bookmark, or a pause between two musical notes.',
  },
  {
    id: 'seed-8',
    category: 'Subverted Trope',
    title: 'Replace the Voiceover With Ambient Detail',
    prompt: 'Let three lines of sparse on-screen typography carry the emotional weight over natural environmental sound.',
  },
];

export function createDefaultChecklist(allChecked = false): RevisionCheckItem[] {
  return [
    {
      id: 'rev-1',
      criterion: 'Concept Originality',
      prompt: 'The central Big Idea challenges a cliché in the product category rather than repeating familiar tropes.',
      completed: allChecked,
    },
    {
      id: 'rev-2',
      criterion: 'Concept Originality',
      prompt: 'The campaign premise translates effortlessly across film, print, and out-of-home formats without losing punch.',
      completed: allChecked,
    },
    {
      id: 'rev-3',
      criterion: 'Storytelling Depth',
      prompt: 'The narrative moves clearly through Introduction, Problem/Turning Point, and Resolution with earned emotional escalation.',
      completed: allChecked,
    },
    {
      id: 'rev-4',
      criterion: 'Storytelling Depth',
      prompt: 'Characters have distinct inner desires, concrete obstacles, and sensory quirks rather than generic demographic labels.',
      completed: allChecked,
    },
    {
      id: 'rev-5',
      criterion: 'Language Precision',
      prompt: 'Every tagline and manifesto sentence has been tightened to remove filler adverbs, vague hype, and passive phrasing.',
      completed: allChecked,
    },
    {
      id: 'rev-6',
      criterion: 'Language Precision',
      prompt: 'Tone of voice stays consistent across the brief, script dialogue, and print headlines—matching the guardrails.',
      completed: allChecked,
    },
    {
      id: 'rev-7',
      criterion: 'Document & Brand Alignment',
      prompt: 'The brief explicitly demonstrates how the narrative fulfills brand values, audience expectations, and marketing objectives.',
      completed: allChecked,
    },
    {
      id: 'rev-8',
      criterion: 'Document & Brand Alignment',
      prompt: 'The final DOC manuscript reads cohesively from cover to alignment matrix with clear headings and zero contradictions.',
      completed: allChecked,
    },
  ];
}

export function createDefaultWorklog(populated = true): WorklogEntry[] {
  return [
    {
      step: '01. Brainstorming & Concept Inspiration',
      targetHours: '6–7 hrs',
      loggedHours: populated ? 6.5 : 0,
      notes: populated
        ? 'Audited category clichés, collected sensory anchors, narrowed 14 raw premises down to one tension-led concept.'
        : '',
    },
    {
      step: '02. Brand Characterization & Voice Architecture',
      targetHours: '6–7 hrs',
      loggedHours: populated ? 6.5 : 0,
      notes: populated
        ? 'Defined archetype, USPs, messaging hierarchy, unspoken audience desire, and four voice spectrum boundaries.'
        : '',
    },
    {
      step: '03. Narrative Outline & Character Development',
      targetHours: '7–8 hrs',
      loggedHours: populated ? 7.5 : 0,
      notes: populated
        ? 'Mapped Three-Act progression, calibrated five-beat emotional arc, wrote protagonist and friction profiles.'
        : '',
    },
    {
      step: '04. Creative Brief, Script & Copywriting Drafts',
      targetHours: '7–8 hrs',
      loggedHours: populated ? 7.5 : 0,
      notes: populated
        ? 'Drafted 60s anthem film script, long-form print manifesto, OOH trio, and 5 tagline candidates with cadence rationales.'
        : '',
    },
    {
      step: '05. Revision, Language Tightening & DOC Formatting',
      targetHours: '4–5 hrs',
      loggedHours: populated ? 4.5 : 0,
      notes: populated
        ? 'Read every line aloud for rhythm, cut redundant modifiers, verified alignment matrix against evaluation criteria.'
        : '',
    },
  ];
}

export const CAMPAIGN_PRESETS: Record<CampaignBrief['presetKey'], CampaignBrief> = {
  solstice: {
    id: 'preset-solstice',
    presetKey: 'solstice',
    authorName: 'Creative Copywriting Portfolio',
    submissionDate: 'December 2026',
    palette: {
      canvas: '#ECEAE4',
      surface: '#D8D4CA',
      ink: '#181816',
      accent: '#2563EB',
      secondary: '#6B675E',
    },
    brandName: 'Solstice Acoustics',
    productCategory: 'Architectural Sound-Masking Vessels for Urban Living',
    campaignTitle: 'The Sound of an Unhurried Room',
    bigIdea:
      'Modern city dwellers buy noise-canceling headphones to seal themselves away from the world. Solstice reframes quiet not as sterile isolation, but as warm acoustic architecture—sculptural ceramic vessels that reshape harsh street frequencies into the calm, breathable stillness of an unhurried afternoon.',
    emotionalTension:
      'Urban residents spend all day bracing against sirens, HVAC hum, and thin-walled apartments—until even their own living rooms feel borrowed and tense.',
    campaignFormat: 'Integrated Brand Anthem Film, Editorial Print Monograph & Urban Transit OOH',
    mediaChannels: ['60s Cinema & Digital Film', 'Architectural Print Spreads', 'Subway & Commuter OOH', 'Audio-First Podcast Pre-Rolls'],
    brainstormNotes: [
      {
        id: 'bn-1',
        category: 'Sensory Anchor',
        text: 'The exact shoulder-drop moment when a radiator stops clanking and afternoon light hits plaster.',
        starred: true,
      },
      {
        id: 'bn-2',
        category: 'Cultural Tension',
        text: 'Noise-canceling tech creates an eerie vacuum; people do not want dead silence, they want rooms that feel safe to breathe in.',
        starred: true,
      },
      {
        id: 'bn-3',
        category: 'Metaphor Seed',
        text: 'Treat acoustic texture like window curtains for sound—softening glare without locking out daylight.',
        starred: false,
      },
      {
        id: 'bn-4',
        category: 'Subverted Trope',
        text: 'Open the 60-second spot with 18 seconds of layered urban clatter before a single word is spoken.',
        starred: true,
      },
    ],
    archetype: 'The Sage',
    brandEssence: 'Acoustic architecture for restorative domestic calm.',
    brandValues: [
      'Sensory Honesty — acoustic relief engineered through natural materials, never artificial white-noise loops.',
      'Unhurried Permanence — objects shaped to belong beside books and ceramics, not discarded like plastic gadgets.',
      'Shared Stillness — restoring quiet to the whole room so people can take off their headphones and be present together.',
    ],
    usps: [
      'Hand-thrown stoneware resonance chamber paired with adaptive room-frequency tuning—no app subscription required.',
      'Replaces harsh decibel spikes (traffic, elevators, hallway doors) with warm pink-spectrum acoustic shading tuned to room geometry.',
      'Zero screens, zero pulsing LEDs—controlled by a single weighted brass dial.',
    ],
    keyMessages: [
      'Quiet is not the absence of sound; it is the absence of bracing.',
      'Take off your headphones and reclaim the whole room.',
      'Designed like architecture, felt like an exhale.',
    ],
    targetAudience: {
      demographics: 'Urban professionals, architects, writers, and creative couples aged 28–46 living in high-density apartments.',
      psychographics: 'Design-literate, fatigued by smart-home clutter and screen-heavy wellness apps, willing to invest in tactile domestic rituals.',
      unspokenDesire: 'To come home at 6:30 PM and feel their nervous system downshift without putting plastic over their ears.',
    },
    toneSummary:
      'Measured, tactile, and unhurried. Solstice speaks like a thoughtful architect showing you how morning light enters a courtyard—concrete in its imagery, generous with pauses, and allergic to wellness buzzwords.',
    voiceAxes: [
      {
        id: 'va-1',
        leftLabel: 'Formal',
        rightLabel: 'Conversational',
        value: 58,
        note: 'Composed yet intimate; speaks directly to one listener in a quiet room.',
      },
      {
        id: 'va-2',
        leftLabel: 'Poetic',
        rightLabel: 'Direct',
        value: 38,
        note: 'Grounded lyricism: pairs concrete nouns (plaster, sirens, brass) with crisp short sentences.',
      },
      {
        id: 'va-3',
        leftLabel: 'Playful',
        rightLabel: 'Earnest',
        value: 76,
        note: 'Sincere and observant without drifting into solemnity or preachiness.',
      },
      {
        id: 'va-4',
        leftLabel: 'Bold',
        rightLabel: 'Quiet',
        value: 74,
        note: 'Confident understatement—lets negative space carry authority.',
      },
    ],
    weSoundLike: [
      'Concrete sensory observation ("a delivery truck idling three floors down").',
      'Short, balanced sentences that leave room to breathe.',
      'Architectural vocabulary used naturally (grain, resonance, threshold, plaster).',
    ],
    weNeverSoundLike: [
      'Hype tech specs ("360° AI-powered hyper-spatial silence").',
      'Generic wellness clichés ("unlock your zen mindfulness journey").',
      'Exclamation marks, urgency countdowns, or loud imperatives.',
    ],
    framework: 'three-act',
    narrative: {
      beginning:
        'At 6:12 PM on a Tuesday in November, Mira steps inside her fourth-floor apartment and locks the deadbolt—yet the city walks in behind her. Through the double-paned glass, a bus kneels at the corner, a neighbor’s elevator chimes, and the refrigerator hums in a sharp metallic key. Mira leaves her noise-canceling headphones around her neck, tired of choosing between the street’s clatter and the sealed-off pressure of silicon earcups.',
      middle:
        'Across the kitchen table sits her partner, Jonas, chopping garlic while half-listening to a podcast in one earbud. Neither of them notices how high their shoulders sit, or how loudly they speak just to clear the ambient static. When Mira tries to read a single page of her novel, she re-reads the same paragraph three times—every siren outside pulling her back into the workday she supposedly left behind. The turning point arrives not in a dramatic fight, but in a small, unmistakable realization: they own a home, yet neither of them occupies the same room at the same time.',
      end:
        'Mira sets the book down, walks to the limestone console, and turns the brushed brass dial on the Solstice vessel a quarter-inch clockwise. No chime. No voice assistant. Within three seconds, the stoneware chamber listens to the room’s hard reflections and weaves a warm, barely perceptible acoustic veil across the apartment. The bus outside recedes into distant weather. Jonas pulls out his earbud, looks up, and asks how her afternoon really went. For the first time all week, the room feels wide enough for two people to exhale in.',
      brandPersonalityThread:
        'Throughout every beat, Solstice behaves with the restraint of The Sage: it never interrupts the human moment with flashing lights or loud claims. Its personality shines in the contrast between frantic urban sound design and the warm, tactile stillness that arrives the instant the brass dial turns.',
    },
    emotionalArc: [
      {
        id: 'ea-1',
        stage: 'Opening Hook',
        intensity: 34,
        emotionLabel: 'Restless Fatigue',
        beatNote: 'Layered city clatter follows Mira across her own threshold; immediate visceral recognition.',
      },
      {
        id: 'ea-2',
        stage: 'Rising Tension',
        intensity: 62,
        emotionLabel: 'Quiet Isolation',
        beatNote: 'Two people in one kitchen, both sealed inside separate headphones.',
      },
      {
        id: 'ea-3',
        stage: 'Turning Point',
        intensity: 84,
        emotionLabel: 'Sudden Recognition',
        beatNote: 'Re-reading the same sentence three times—realizing home still feels like a commute.',
      },
      {
        id: 'ea-4',
        stage: 'Brand Reveal',
        intensity: 56,
        emotionLabel: 'Physical Exhale',
        beatNote: 'One silent quarter-turn of the brass dial; acoustic harshness dissolves into warm room tone.',
      },
      {
        id: 'ea-5',
        stage: 'Resolution',
        intensity: 78,
        emotionLabel: 'Shared Stillness',
        beatNote: 'Earbuds come off; real conversation begins in an unhurried room.',
      },
    ],
    characters: [
      {
        id: 'ch-1',
        name: 'Mira Chen',
        role: 'Protagonist',
        archetype: 'The Overstimulated Creative',
        innerWant: 'To feel genuinely off-duty in her own apartment without shutting out the person she lives with.',
        externalObstacle: 'Relentless street-level urban noise and the reflex to retreat into solitary headphones.',
        sensoryDetail: 'Always taps her thumbnail twice against the spine of a paperback whenever a siren passes.',
        sampleLine: '“I didn’t realize I was still holding my breath until the room finally stopped humming.”',
      },
      {
        id: 'ch-2',
        name: 'Jonas Lind',
        role: 'Catalyst',
        archetype: 'The Quiet Mirror',
        innerWant: 'Simple evening presence—cooking dinner without shouting over the city.',
        externalObstacle: 'Habitual coping with a single earbud that subtly builds a wall across the table.',
        sensoryDetail: 'Rests a linen dish towel over his shoulder; listens closely the moment background friction lifts.',
        sampleLine: '“Wait—did the street just empty out, or did we finally get our apartment back?”',
      },
      {
        id: 'ch-3',
        name: 'The Sixth-Floor Hum',
        role: 'Friction Force',
        archetype: 'Ambient Urban Static',
        innerWant: 'To fragment attention into six-second interruptions.',
        externalObstacle: 'Only noticed in retrospect once warm acoustic architecture replaces it.',
        sensoryDetail: 'Air brakes, elevator chimes, fluorescent buzz, and thin-wall footsteps colliding at dusk.',
        sampleLine: '(Non-verbal presence rendered strictly through hyper-real diegetic sound design.)',
      },
    ],
    taglines: [
      {
        id: 'tg-1',
        line: 'The sound of an unhurried room.',
        channel: 'Hero Campaign',
        cadenceNote: 'Seven words, gentle iambic fall—ends on a warm grounded noun.',
        rationale: 'Reframes acoustic masking from technical suppression into emotional domestic sanctuary.',
        isHero: true,
      },
      {
        id: 'tg-2',
        line: 'Take off your headphones. Keep the quiet.',
        channel: 'Print & OOH',
        cadenceNote: 'Two parallel imperatives separated by a clean full stop; instant billboard readability.',
        rationale: 'Directly challenges the category default (personal noise-canceling headphones) in seven crisp words.',
        isHero: false,
      },
      {
        id: 'tg-3',
        line: 'Architecture for the air between you.',
        channel: 'Film End-Card',
        cadenceNote: 'Elevated monograph cadence suited for slow cinema fades.',
        rationale: 'Connects stoneware craft with human intimacy—quiet as something shared, not solo.',
        isHero: false,
      },
      {
        id: 'tg-4',
        line: 'Nothing blocks out the city like a room that knows how to hold it.',
        channel: 'Digital & Social',
        cadenceNote: 'Longer editorial pull-quote designed for magazine spreads and audio essays.',
        rationale: 'Reinforces the brand’s core distinction between harsh silence and acoustic warmth.',
        isHero: false,
      },
    ],
    copyPieces: {
      filmScript: `[00:00 – 00:16 | SOUND ONLY, THEN PICTURE]
SFX: Air brakes sighing four stories below. A radiator ticks. Distant siren. Keys drop onto ceramic.
INT. APARTMENT – DUSK. Mira leans against the closed front door, coat still on. Her headphones hang around her neck like a collar.

[00:17 – 00:34]
INT. KITCHEN / LIVING ROOM. Jonas slices shallots with one earbud tucked in. Mira sits on the floor against the sofa, open paperback on her knees.
CAPTION (minimal serif, lower left): "Most quiet asks you to disappear inside your own head."
A garbage truck groans outside. Mira’s eyes jump back to the top of the same page.

[00:35 – 00:48]
Mira rises. Close on her fingers resting on a matte stoneware vessel—no screen, no glowing ring. She turns a small brushed brass dial a quarter-inch.
SFX: The sharp edges of the street soften like light passing through linen. A warm, breathable stillness settles into the plaster walls.

[00:49 – 00:60]
Jonas pauses, pulls the earbud out, and sets it beside the cutting board. He smiles—unhurried.
VOICEOVER (calm, close-mic): "Quiet isn't the absence of sound. It's the moment a room stops asking you to brace."
SUPER: SOLSTICE ACOUSTICS — The sound of an unhurried room.`,
      printManifesto: `You know the feeling of a room that never quite lets go of the street.

It isn't loud enough to complain about. It is just a constant, low-grade static: the bus kneeling at the corner, the elevator motor behind the bedroom wall, the hum of three million schedules pressing against your glass. So you put on headphones. Your partner puts on headphones. Two people sharing six hundred square feet, sealed inside separate silos of silence.

We built Solstice because quiet was never meant to be worn alone.

Hand-thrown in matte stoneware and tuned to the exact geometry of plaster, timber, and glass, Solstice doesn't fight noise with sterile vacuum. It reshapes harsh frequencies into warm, breathable room tone—the acoustic equivalent of linen curtains softening late-afternoon glare.

No app to open. No glowing screen to dim. Just one weighted brass dial, and the unmistakable moment your shoulders finally drop.

Solstice Acoustics. The sound of an unhurried room.`,
      oohSeries: `BOARD 01 (Subway Platform)
Headline: "You shouldn't have to wear headphones in your own living room."
Subline: Solstice Acoustics · Architectural Sound-Masking Vessels.

BOARD 02 (Urban Bus Shelter)
Headline: "Quiet is not the absence of sound. It is the absence of bracing."
Subline: Solstice Acoustics · The sound of an unhurried room.

BOARD 03 (Architectural Magazine Back Cover)
Headline: "Linen curtains for the noise outside your window."
Subline: Hand-thrown stoneware. Adaptive room acoustics. Zero screens.`,
    },
    alignmentMatrix: [
      {
        id: 'al-1',
        dimension: 'Brand Values Alignment',
        brandAnchor: 'Sensory Honesty & Shared Stillness (no plastic gadgets, no solo isolation).',
        narrativeEvidence:
          'The turning point explicitly contrasts isolating earbuds with a tactile brass dial on stoneware that restores connection between Mira and Jonas.',
        expectedResponse: 'Audience perceives Solstice as an enduring architectural object rather than disposable consumer electronics.',
      },
      {
        id: 'al-2',
        dimension: 'Target Audience Expectations',
        brandAnchor: 'Design-literate urban dwellers fatigued by screen-heavy wellness apps.',
        narrativeEvidence:
          'Delaying the product reveal until second 38 and grounding the script in hyper-specific apartment acoustics respects the audience’s taste and intelligence.',
        expectedResponse: 'Immediate emotional recognition (“that is literally my Tuesday evening”) driving organic sharing and showroom curiosity.',
      },
      {
        id: 'al-3',
        dimension: 'Marketing Objectives',
        brandAnchor: 'Establish category leadership in architectural home acoustics and justify heirloom price point.',
        narrativeEvidence:
          'Elevating sound-masking from a utilitarian sleep machine into a daily living-room ritual expands usage occasions from 11 PM to all evening.',
        expectedResponse: 'Higher brand recall on the hero tagline and stronger purchase intent among urban design buyers.',
      },
    ],
    revisionChecklist: createDefaultChecklist(true),
    worklog: createDefaultWorklog(true),
  },

  loom: {
    id: 'preset-loom',
    presetKey: 'loom',
    authorName: 'Creative Copywriting Portfolio',
    submissionDate: 'December 2026',
    palette: {
      canvas: '#EFECE6',
      surface: '#DCD6CB',
      ink: '#1A1917',
      accent: '#1D4ED8',
      secondary: '#5C574F',
    },
    brandName: 'Loom & Marrow',
    productCategory: 'Heirloom Repairable Travel Garments in Merino & Raw Linen',
    campaignTitle: 'Wear What Remembers You',
    bigIdea:
      'Fashion advertising worships the brand-new garment straight out of tissue paper. Loom & Marrow flips the script by celebrating clothes at year seven—mapping every mended cuff, salt crease, and train-ticket pocket as a living ledger of the journeys you actually took.',
    emotionalTension:
      'Thoughtful travelers are exhausted by disposable “minimalist” wardrobes that lose shape after two seasons and feel interchangeable with everyone else’s.',
    campaignFormat: 'Documentary Portrait Film, Garment Provenance Print Book & Tailor-Shop Pop-Ups',
    mediaChannels: ['Documentary Short Film', 'Print Magazine Gatefolds', 'In-Garment Woven Ledger', 'Editorial Newsletter'],
    brainstormNotes: [
      {
        id: 'lm-1',
        category: 'Sensory Anchor',
        text: 'The crisp snap of waxed linen thread pulling through a reinforced coat pocket on a rainy platform.',
        starred: true,
      },
      {
        id: 'lm-2',
        category: 'Subverted Trope',
        text: 'Cast coats that are 4, 8, and 12 years old as the hero models—never an unworn sample.',
        starred: true,
      },
      {
        id: 'lm-3',
        category: 'Metaphor Seed',
        text: 'A coat as a passport you wear on your shoulders—stamped by weather instead of ink.',
        starred: true,
      },
    ],
    archetype: 'The Creator',
    brandEssence: 'Garments engineered to gather history instead of obsolescence.',
    brandValues: [
      'Visible Permanence — lifetime free mending using contrasting selvedge thread that honors every repair.',
      'Material Candor — unblended natural fibers woven at single-origin mills with full provenance stitched inside the hem.',
      'Anti-Trend Utility — one refined silhouette refined over a decade, never seasonal drops.',
    ],
    usps: [
      'Interlocking merino-linen twill that regulates climate from 4°C dawn trains to 24°C afternoon walks.',
      'Guaranteed lifetime atelier mending—every returned repair receives a dated weaver’s stitch on the inner lining.',
      'Built-in interior canvas archive label where owners log cities, dates, and repairs.',
    ],
    keyMessages: [
      'New is the least interesting day a garment will ever have.',
      'Mend what mattered. Keep what endures.',
      'One coat built for ten winters and forty departures.',
    ],
    targetAudience: {
      demographics: 'Independent creatives, journalists, architects, and frequent travelers aged 30–55.',
      psychographics: 'Skeptical of greenwashing; drawn to repair culture, tactile Japanese and European tailoring, and buy-it-once craftsmanship.',
      unspokenDesire: 'To own fewer objects that carry genuine personal biography rather than rotating through anonymous seasonal hauls.',
    },
    toneSummary:
      'Unsentimental, tactile, and deeply observant. Loom & Marrow writes like a master tailor speaking over oak benches—honoring craft with crisp verbs and zero sustainability preaching.',
    voiceAxes: [
      {
        id: 'lm-va-1',
        leftLabel: 'Formal',
        rightLabel: 'Conversational',
        value: 46,
        note: 'Literary yet grounded; speaks with quiet conviction.',
      },
      {
        id: 'lm-va-2',
        leftLabel: 'Poetic',
        rightLabel: 'Direct',
        value: 44,
        note: 'Concrete craftsmanship nouns anchor every lyrical turn.',
      },
      {
        id: 'lm-va-3',
        leftLabel: 'Playful',
        rightLabel: 'Earnest',
        value: 80,
        note: 'Deep respect for time, fabric, and human craft.',
      },
      {
        id: 'lm-va-4',
        leftLabel: 'Bold',
        rightLabel: 'Quiet',
        value: 52,
        note: 'Unapologetically challenges fast fashion without raising its voice.',
      },
    ],
    weSoundLike: [
      'Specific garment anatomy (lapel, selvedge, cuff, waxed thread, warp and weft).',
      'First-person field notes from real travelers.',
      'Crisp declarative sentences with visible rhythm.',
    ],
    weNeverSoundLike: [
      'Corporate ESG jargon ("eco-conscious circular fashion ecosystem").',
      'Hype scarcity language ("limited drop, cop before it sells out").',
      'Flowery luxury snobbery detached from daily wear.',
    ],
    framework: 'heros-journey',
    narrative: {
      beginning:
        'A charcoal merino travel coat hangs on a brass hook by the door of a Lisbon flat—its left cuff bearing a faint diagonal scar where a bicycle chain caught it three winters ago in Antwerp. Before the wearer, Daniel, ever packs his weekender, his fingers check the interior pocket: still holding a faded ferry stub from Hokkaido and the embossed Loom & Marrow repair ticket from year four.',
      middle:
        'On an overnight rail journey across northern Spain, Daniel watches a fellow passenger discard a torn synthetic shell jacket into a station bin without a second glance. The contrast lands quietly: we have been trained to treat the things closest to our skin as temporary packaging. When a sudden squall hits the coastal platform and a brass button loosens on Daniel’s sleeve, the old instinct whispers to replace it—until he remembers the spare waxed thread tucked inside the coat’s hidden hem pouch.',
      end:
        'Inside a warm station café, Daniel stitches the button back in six unhurried passes, tying off a tiny knot of pale ecru thread against dark charcoal wool. That pale stitch does not hide the repair; it marks the night the rain arrived in San Sebastián. Stepping back into the salt wind, the coat sits heavier and truer on his shoulders than the morning he bought it—proof that the finest clothes do not stay new; they become yours.',
      brandPersonalityThread:
        'Loom & Marrow embodies The Creator by honoring the dignity of maintenance. The brand’s voice treats mending not as damage control, but as authorship—turning the wearer into a collaborator with the original tailor.',
    },
    emotionalArc: [
      {
        id: 'lm-ea-1',
        stage: 'Opening Hook',
        intensity: 40,
        emotionLabel: 'Tactile Familiarity',
        beatNote: 'Close-up of a weathered sleeve and old ferry stub—immediate curiosity about the coat’s history.',
      },
      {
        id: 'lm-ea-2',
        stage: 'Rising Tension',
        intensity: 64,
        emotionLabel: 'Cultural Friction',
        beatNote: 'Witnessing disposable gear thrown away in a station bin—exposing throwaway fatigue.',
      },
      {
        id: 'lm-ea-3',
        stage: 'Turning Point',
        intensity: 79,
        emotionLabel: 'Quiet Resolve',
        beatNote: 'A loose button in coastal rain triggers the decision to mend instead of discard.',
      },
      {
        id: 'lm-ea-4',
        stage: 'Brand Reveal',
        intensity: 60,
        emotionLabel: 'Crafted Pride',
        beatNote: 'Discovering the sewn-in repair thread and provenance ledger stitched by the atelier.',
      },
      {
        id: 'lm-ea-5',
        stage: 'Resolution',
        intensity: 86,
        emotionLabel: 'Enduring Ownership',
        beatNote: 'Stepping back into the storm with a visible ecru stitch that commemorates the night.',
      },
    ],
    characters: [
      {
        id: 'lm-ch-1',
        name: 'Daniel Okafor',
        role: 'Protagonist',
        archetype: 'The Thoughtful Correspondent',
        innerWant: 'To travel light with belongings that feel deeply personal and utterly dependable.',
        externalObstacle: 'A world engineered around disposable travel gear and planned obsolescence.',
        sensoryDetail: 'Keeps boarding stubs folded flat inside his inner breast pocket until the edges soften.',
        sampleLine: '“Anyone can buy a coat that looks good in a mirror. I want one that looks better after rain.”',
      },
      {
        id: 'lm-ch-2',
        name: 'Coat No. 0418',
        role: 'Brand Presence',
        archetype: 'The Faithful Companion',
        innerWant: 'To carry the physical memory of its wearer across climates and decades.',
        externalObstacle: 'Culture’s obsession with spotless, untouched novelty.',
        sensoryDetail: 'Charcoal merino-linen twill, brushed horn buttons, and three dated mending stitches along the hem.',
        sampleLine: '(Speaks through woven linen labels: "Mended in Antwerp, Nov 2023 · San Sebastián, Oct 2026.")',
      },
    ],
    taglines: [
      {
        id: 'lm-tg-1',
        line: 'Wear what remembers you.',
        channel: 'Hero Campaign',
        cadenceNote: 'Four words, rhythmic trochaic pulse—intimate and instantly quotable.',
        rationale: 'Transforms durability from a technical spec into an emotional relationship with personal memory.',
        isHero: true,
      },
      {
        id: 'lm-tg-2',
        line: 'New is its least interesting day.',
        channel: 'Print & OOH',
        cadenceNote: 'Six crisp words that invert the entire fashion industry’s core premise.',
        rationale: 'Stops magazine readers mid-turn by directly confronting novelty bias.',
        isHero: false,
      },
      {
        id: 'lm-tg-3',
        line: 'Tailored to outlive the trend that tried to replace it.',
        channel: 'Film End-Card',
        cadenceNote: 'Measured, confident closing statement for documentary credits.',
        rationale: 'Anchors the brand’s anti-fast-fashion stance without preaching.',
        isHero: false,
      },
    ],
    copyPieces: {
      filmScript: `[00:00 – 00:15]
MACRO SHOT: Charcoal merino weave under northern light. A single pale ecru repair stitch crosses a cuff seam.
VO (Daniel, quiet, unhurried): "This stitch is Antwerp. Caught my sleeve on a tram rail in February."

[00:16 – 00:35]
CUT TO: Rain-slicked train platform. A hurried traveler tosses a ripped nylon jacket into a bin. Daniel pulls his collar up against the salt wind. A horn button hangs loose by two threads.

[00:36 – 00:50]
INT. STATION CAFÉ. Espresso steaming beside brass shears and a tiny linen pouch sewn inside the coat’s hem. Daniel threads the needle and anchors the button in six steady passes.

[00:51 – 00:60]
Daniel steps out onto the stone promenade, rain beading off heavy wool.
VO: "Most clothes begin dying the day you cut off the tag. Ours wait for the miles."
SUPER: LOOM & MARROW — Wear what remembers you.`,
      printManifesto: `Most garments are designed for the five minutes you stand in front of a store mirror.

After that, the clock starts ticking backward. Seams twist in the wash. Lining pills. By the second winter, the coat feels like a stranger you are mildly embarrassed to keep.

At Loom & Marrow, we design for year seven.

We weave heavyweight merino and unbleached linen into a single climate-adaptive twill, then sew a small pouch of waxed mending thread directly into the hem. When a cuff frays on a coastal train or a pocket snags in a crowded market, our atelier mends it free of charge—in contrasting thread, stamped with the date and city.

Because a garment shouldn't erase where you've been. It should keep the receipt.

Loom & Marrow. Wear what remembers you.`,
      oohSeries: `BOARD 01
Headline: "New is its least interesting day."
Subline: Loom & Marrow · Lifetime-Mended Travel Garments.

BOARD 02
Headline: "Every mend is a stamp in your passport."
Subline: Free atelier repair in contrasting selvedge thread.

BOARD 03
Headline: "Buy one coat. Carry ten winters."
Subline: Loom & Marrow · Wear what remembers you.`,
    },
    alignmentMatrix: [
      {
        id: 'lm-al-1',
        dimension: 'Brand Values Alignment',
        brandAnchor: 'Visible Permanence & Material Candor.',
        narrativeEvidence:
          'Making a contrasting pale stitch on a charcoal sleeve the emotional climax turns repair into a badge of pride rather than a hidden flaw.',
        expectedResponse: 'Positions Loom & Marrow’s free mending program as an iconic brand signature.',
      },
      {
        id: 'lm-al-2',
        dimension: 'Target Audience Expectations',
        brandAnchor: 'Discerning travelers cynical about hollow greenwashing claims.',
        narrativeEvidence:
          'Zero mention of abstract sustainability slogans; proof is delivered through tactile stitching, real cities, and verifiable craft details.',
        expectedResponse: 'Deep credibility and word-of-mouth advocacy among heirloom-goods collectors.',
      },
      {
        id: 'lm-al-3',
        dimension: 'Marketing Objectives',
        brandAnchor: 'Drive first-coat conversion and long-term community retention via atelier mends.',
        narrativeEvidence:
          'Reframing price as cost-per-decade makes a single flagship coat feel like the wisest investment in the closet.',
        expectedResponse: 'Higher direct-to-consumer conversion and repeat engagement through the provenance archive.',
      },
    ],
    revisionChecklist: createDefaultChecklist(true),
    worklog: createDefaultWorklog(true),
  },

  nori: {
    id: 'preset-nori',
    presetKey: 'nori',
    authorName: 'Creative Copywriting Portfolio',
    submissionDate: 'December 2026',
    palette: {
      canvas: '#EAEEF2',
      surface: '#D5DEE6',
      ink: '#121921',
      accent: '#2563EB',
      secondary: '#4C5E70',
    },
    brandName: 'Nori & Salt',
    productCategory: 'Zero-Proof Coastal Botanical Aperitifs',
    campaignTitle: 'Stay for the Second Light',
    bigIdea:
      'Non-alcoholic drinks are usually marketed around denial—what is missing, what you are avoiding tomorrow morning. Nori & Salt celebrates presence instead: complex sea-fennel, roasted kombu, and bitter bergamot crafted for the blue-hour second wind when the best conversations actually begin.',
    emotionalTension:
      'Guests who skip alcohol at dinner parties often feel stuck holding sugary sodas or leaving early, missing the slow, candid twilight hour when guards come down.',
    campaignFormat: 'Blue-Hour Table Film, Culinary Magazine Essays & Restaurant Menu Cards',
    mediaChannels: ['45s Social & Cinema Spot', 'Culinary Print Essays', 'Partner Restaurant Table Cards', 'Host Guide Pamphlets'],
    brainstormNotes: [
      {
        id: 'ns-1',
        category: 'Sensory Anchor',
        text: 'Cold condensation sliding down smoked frosted glass while sea breeze flickers a beeswax taper.',
        starred: true,
      },
      {
        id: 'ns-2',
        category: 'Subverted Trope',
        text: 'Never mention hangovers, detox, or calories—talk purely about taste, ritual, and staying late.',
        starred: true,
      },
      {
        id: 'ns-3',
        category: 'Metaphor Seed',
        text: '“The Second Light” — that twenty-minute stretch after sunset when the sky turns deep cobalt and nobody checks their watch.',
        starred: true,
      },
    ],
    archetype: 'The Lover',
    brandEssence: 'Briny botanical depth for unhurried blue-hour company.',
    brandValues: [
      'Gastronomic Seriousness — layered bitter-saline flavor built for chefs’ tables, never sweet juice substitutes.',
      'Unrushed Hospitality — honoring the pacing of long dinners where nobody reaches for their phone.',
      'Coastal Provenance — wild-harvested sea fennel, charred lemon peel, and roasted kelp steeped in small batches.',
    ],
    usps: [
      'Savory-bitter coastal botanical profile (kombu, sea fennel, bitter bergamot, thyme) with zero refined sugar.',
      'Designed specifically to pair with olive oil, grilled fish, sourdough, and late-evening conversation.',
      'Served chilled over a single clear ice block—carrying the full ceremony of an aperitif.',
    ],
    keyMessages: [
      'Zero proof. Full evening.',
      'Crafted for the hour after sunset when the real stories start.',
      'Bitter, saline, and built to linger.',
    ],
    targetAudience: {
      demographics: 'Curious food-lovers, hosts, and creative urbanites aged 26–44 who dine out and host frequently.',
      psychographics: 'Savor culinary craft and atmospheric evenings; want adult complexity in a glass without the fog of a third cocktail.',
      unspokenDesire: 'To be fully sharp and present for the best part of the night without feeling like an outsider holding sparkling water.',
    },
    toneSummary:
      'Sensory, inviting, and effortlessly witty. Nori & Salt sounds like the friend whose dinner table always runs two hours past dessert—warm, specific about flavor, and never preachy about sobriety.',
    voiceAxes: [
      {
        id: 'ns-va-1',
        leftLabel: 'Formal',
        rightLabel: 'Conversational',
        value: 66,
        note: 'Effortless host warmth—cultured without ever sounding stiff.',
      },
      {
        id: 'ns-va-2',
        leftLabel: 'Poetic',
        rightLabel: 'Direct',
        value: 35,
        note: 'Lush sensory precision: citrus oil, slate, brine, candle smoke.',
      },
      {
        id: 'ns-va-3',
        leftLabel: 'Playful',
        rightLabel: 'Earnest',
        value: 52,
        note: 'Dry coastal charm balanced with sincere appreciation for good company.',
      },
      {
        id: 'ns-va-4',
        leftLabel: 'Bold',
        rightLabel: 'Quiet',
        value: 60,
        note: 'Intimate dusk confidence rather than loud party energy.',
      },
    ],
    weSoundLike: [
      'Culinary tasting imagery (bitter bergamot, toasted kelp, cold slate, sea salt).',
      'Invitations that linger ("pull up one more chair").',
      'Clean, musical pacing.',
    ],
    weNeverSoundLike: [
      'Moralizing wellness copy ("guilt-free, detox your social life").',
      'Soda-pop perkiness ("refreshing fruity fun!").',
      'Clinical nutritional claims.',
    ],
    framework: 'pixar-spine',
    narrative: {
      beginning:
        'Every Friday evening on the stone terrace, the light turns amber at seven and deep cobalt by eight. For years, Elena loved the first hour of dinner—the clink of bread plates, the catch-up jokes—yet always felt a quiet drift around nine o’clock: either hazy from a second negroni or nursing a flat lime soda while everyone else leaned into the deeper part of the evening.',
      middle:
        'One late-summer night, as candles burn halfway down their brass holders and the sea air cools, the table reaches that rare crossroads where small talk ends and real confessions begin. Elena glances at her empty water glass, tempted to call an early cab simply because she has nothing left to hold in her hand that matches the weight of the night.',
      end:
        'Her host lifts a chilled smoked-glass bottle of Nori & Salt from an earthenware bucket, pouring amber botanical liquid over a single cut-glass cube with a twist of charred lemon peel. The first sip is crisp brine, bitter citrus, and coastal thyme—complex enough to slow her down. Elena leans back, laughs, and stays until midnight, remembering every word spoken under the second light.',
      brandPersonalityThread:
        'As The Lover archetype, Nori & Salt never lectures about moderation—it seduces through texture, bitter-saline craft, and the unmistakable pleasure of staying fully awake at the table.',
    },
    emotionalArc: [
      {
        id: 'ns-ea-1',
        stage: 'Opening Hook',
        intensity: 45,
        emotionLabel: 'Warm Anticipation',
        beatNote: 'Golden hour fades into blue hour on a candlelit coastal terrace.',
      },
      {
        id: 'ns-ea-2',
        stage: 'Rising Tension',
        intensity: 60,
        emotionLabel: 'Quiet Detachment',
        beatNote: 'Nursing a flat lime soda while the conversation deepens—feeling slightly outside the ritual.',
      },
      {
        id: 'ns-ea-3',
        stage: 'Turning Point',
        intensity: 74,
        emotionLabel: 'The Crossroads',
        beatNote: 'Hand hovering near her coat—deciding whether to leave early or stay for the real stories.',
      },
      {
        id: 'ns-ea-4',
        stage: 'Brand Reveal',
        intensity: 68,
        emotionLabel: 'Sensory Delight',
        beatNote: 'Cold pour from smoked frosted glass; bitter bergamot and sea salt awaken the palate.',
      },
      {
        id: 'ns-ea-5',
        stage: 'Resolution',
        intensity: 88,
        emotionLabel: 'Unhurried Presence',
        beatNote: 'Coat stays on the chair; laughter rolls past midnight with total clarity.',
      },
    ],
    characters: [
      {
        id: 'ns-ch-1',
        name: 'Elena Morales',
        role: 'Protagonist',
        archetype: 'The Discerning Guest',
        innerWant: 'To linger deep into the evening with a drink that respects her palate and keeps her sharp.',
        externalObstacle: 'Bland non-alcoholic defaults that feel like an afterthought at serious dinner tables.',
        sensoryDetail: 'Twists citrus peel between her thumb and forefinger before taking the first slow sip.',
        sampleLine: '“I never wanted to leave the party early. I just wanted a glass worth staying for.”',
      },
      {
        id: 'ns-ch-2',
        name: 'Tomasz (The Host)',
        role: 'Catalyst',
        archetype: 'The Generous Curator',
        innerWant: 'Every guest at his table to feel equally honored from first olive to last candle.',
        externalObstacle: 'Menus that treat zero-proof guests as an awkward footnote.',
        sensoryDetail: 'Always chills coupes in the freezer twenty minutes before sunset.',
        sampleLine: '“Don’t reach for your coat yet—the best hour of the night just started.”',
      },
    ],
    taglines: [
      {
        id: 'ns-tg-1',
        line: 'Stay for the second light.',
        channel: 'Hero Campaign',
        cadenceNote: 'Five resonant words evoking twilight transition and unhurried presence.',
        rationale: 'Anchors the brand in a poetic evening ritual rather than alcohol-free restriction.',
        isHero: true,
      },
      {
        id: 'ns-tg-2',
        line: 'Zero proof. Full evening.',
        channel: 'Print & OOH',
        cadenceNote: 'Four-word antithesis—punchy, balanced, unmistakable at a glance.',
        rationale: 'Directly reframes zero-proof from subtraction into abundance.',
        isHero: false,
      },
      {
        id: 'ns-tg-3',
        line: 'Bitter citrus, sea salt, and nowhere else to be.',
        channel: 'Digital & Social',
        cadenceNote: 'Rule-of-three tasting note that lands on an emotional reward.',
        rationale: 'Signals culinary rigor while delivering immediate atmospheric warmth.',
        isHero: false,
      },
    ],
    copyPieces: {
      filmScript: `[00:00 – 00:12]
EXT. COASTAL TERRACE – BLUE HOUR. Candles flicker against a deep cobalt horizon. Crumbs of sourdough, bowls of olives, quiet laughter.

[00:13 – 00:26]
Elena swirls a melting ice cube in plain tonic. She glances toward her linen jacket draped over the chair—almost ready to say goodnight.
TITLE CARD: "The best conversations rarely happen before nine."

[00:27 – 00:38]
Close on a frosted smoked-glass bottle lifting from chilled slate. Amber botanicals pour slow over a clear cube; a strip of charred lemon peel drops in.

[00:39 – 00:45]
Elena takes a slow sip—bitter bergamot, toasted kombu, crisp sea breeze. She sets her coat back down and leans into the table.
VO: "Zero proof. Full evening."
SUPER: NORI & SALT — Stay for the second light.`,
      printManifesto: `Every memorable dinner has two chapters.

The first happens under warm lamps—catching up on schedules, passing salt, ordering too much bread. The second begins twenty minutes after sunset, when the sky turns cobalt and the table finally drops its rehearsal voice.

For too long, skipping a third cocktail meant holding a glass of sweet soda and quietly bowing out before chapter two.

We steep wild sea fennel, roasted kombu, and bitter bergamot peel into a chilled coastal aperitif built for serious tables—savory, saline, and layered enough to pace an entire evening.

Nothing missing. Nothing watered down. Just a glass worth staying for.

Nori & Salt. Stay for the second light.`,
      oohSeries: `BOARD 01
Headline: "Zero proof. Full evening."
Subline: Nori & Salt · Coastal Botanical Aperitif.

BOARD 02
Headline: "The best conversations start after nine. Stay sharp for them."
Subline: Roasted kombu, sea fennel, bitter bergamot.

BOARD 03
Headline: "Stay for the second light."
Subline: Nori & Salt · Chilled over clear ice.`,
    },
    alignmentMatrix: [
      {
        id: 'ns-al-1',
        dimension: 'Brand Values Alignment',
        brandAnchor: 'Gastronomic Seriousness & Unrushed Hospitality.',
        narrativeEvidence:
          'Elevated culinary detail (frosted glass, charred lemon, toasted kombu) honors hospitality rituals instead of wellness tropes.',
        expectedResponse: 'Positions Nori & Salt alongside fine vermouths and amari on top restaurant menus.',
      },
      {
        id: 'ns-al-2',
        dimension: 'Target Audience Expectations',
        brandAnchor: 'Taste-driven hosts seeking adult flavor complexity without alcohol fog.',
        narrativeEvidence:
          'Elena’s reluctance to leave early mirrors a real social friction rarely articulated honestly in beverage advertising.',
        expectedResponse: 'High emotional resonance and trial among curious diners and hosts.',
      },
      {
        id: 'ns-al-3',
        dimension: 'Marketing Objectives',
        brandAnchor: 'Win sommelier & hospitality placements while driving direct bottle gifting.',
        narrativeEvidence:
          'Showcasing the bottle as a centerpiece of the host’s table creates clear visual shorthand for gifting and dining occasions.',
        expectedResponse: 'Accelerated on-premise pouring adoption and repeat weekend hosting purchases.',
      },
    ],
    revisionChecklist: createDefaultChecklist(true),
    worklog: createDefaultWorklog(true),
  },

  blank: {
    id: 'preset-blank',
    presetKey: 'blank',
    authorName: '',
    submissionDate: 'December 2026',
    palette: {
      canvas: '#F0F0EC',
      surface: '#DFDFD9',
      ink: '#141413',
      accent: '#2563EB',
      secondary: '#61615B',
    },
    brandName: '',
    productCategory: '',
    campaignTitle: '',
    bigIdea: '',
    emotionalTension: '',
    campaignFormat: '',
    mediaChannels: ['Film / Video', 'Print', 'Out-of-Home'],
    brainstormNotes: [],
    archetype: 'The Creator',
    brandEssence: '',
    brandValues: ['', ''],
    usps: ['', ''],
    keyMessages: ['', ''],
    targetAudience: {
      demographics: '',
      psychographics: '',
      unspokenDesire: '',
    },
    toneSummary: '',
    voiceAxes: [
      { id: 'b-va-1', leftLabel: 'Formal', rightLabel: 'Conversational', value: 50, note: '' },
      { id: 'b-va-2', leftLabel: 'Poetic', rightLabel: 'Direct', value: 50, note: '' },
      { id: 'b-va-3', leftLabel: 'Playful', rightLabel: 'Earnest', value: 50, note: '' },
      { id: 'b-va-4', leftLabel: 'Bold', rightLabel: 'Quiet', value: 50, note: '' },
    ],
    weSoundLike: ['', ''],
    weNeverSoundLike: ['', ''],
    framework: 'three-act',
    narrative: {
      beginning: '',
      middle: '',
      end: '',
      brandPersonalityThread: '',
    },
    emotionalArc: [
      { id: 'b-ea-1', stage: 'Opening Hook', intensity: 35, emotionLabel: 'Curiosity', beatNote: '' },
      { id: 'b-ea-2', stage: 'Rising Tension', intensity: 60, emotionLabel: 'Friction', beatNote: '' },
      { id: 'b-ea-3', stage: 'Turning Point', intensity: 82, emotionLabel: 'Realization', beatNote: '' },
      { id: 'b-ea-4', stage: 'Brand Reveal', intensity: 64, emotionLabel: 'Relief', beatNote: '' },
      { id: 'b-ea-5', stage: 'Resolution', intensity: 80, emotionLabel: 'Resonance', beatNote: '' },
    ],
    characters: [
      {
        id: 'b-ch-1',
        name: '',
        role: 'Protagonist',
        archetype: '',
        innerWant: '',
        externalObstacle: '',
        sensoryDetail: '',
        sampleLine: '',
      },
    ],
    taglines: [
      {
        id: 'b-tg-1',
        line: '',
        channel: 'Hero Campaign',
        cadenceNote: '',
        rationale: '',
        isHero: true,
      },
    ],
    copyPieces: {
      filmScript: '',
      printManifesto: '',
      oohSeries: '',
    },
    alignmentMatrix: [
      {
        id: 'b-al-1',
        dimension: 'Brand Values Alignment',
        brandAnchor: '',
        narrativeEvidence: '',
        expectedResponse: '',
      },
      {
        id: 'b-al-2',
        dimension: 'Target Audience Expectations',
        brandAnchor: '',
        narrativeEvidence: '',
        expectedResponse: '',
      },
      {
        id: 'b-al-3',
        dimension: 'Marketing Objectives',
        brandAnchor: '',
        narrativeEvidence: '',
        expectedResponse: '',
      },
    ],
    revisionChecklist: createDefaultChecklist(false),
    worklog: createDefaultWorklog(false),
  },
};
