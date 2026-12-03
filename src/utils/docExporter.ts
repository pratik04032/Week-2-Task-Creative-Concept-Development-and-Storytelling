import { CampaignBrief } from '../types/campaign';
import { NARRATIVE_FRAMEWORKS } from '../data/presets';
import { computeBriefMetrics } from './copyMetrics';

function escapeXml(value: string): string {
  return (value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeHtml(value: string): string {
  return (value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugifyFilename(brand: string, title: string): string {
  const base = `${brand || 'creative-concept'}-${title || 'storytelling-brief'}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return base || 'week2-creative-concept-brief';
}

/* ============================================================================
 * ZERO-DEPENDENCY OOXML (.DOCX) ZIP BUILDER (CRC32 + STORE METHOD 0)
 * Produces a 100% spec-compliant Microsoft Word .docx document in the browser.
 * ========================================================================== */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZipStore(entries: Array<{ name: string; content: string }>): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = encoder.encode(entry.content);
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    // Local file header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed
    lv.setUint16(6, 0x0800, true); // UTF-8 flag
    lv.setUint16(8, 0, true); // Compression: 0 (STORE)
    lv.setUint16(10, 0, true); // Mod time
    lv.setUint16(12, 0x5821, true); // Mod date
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true); // Extra field length
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    // Central directory header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central dir signature
    cv.setUint16(4, 20, true); // Version made by
    cv.setUint16(6, 20, true); // Version needed
    cv.setUint16(8, 0x0800, true); // UTF-8 flag
    cv.setUint16(10, 0, true); // Compression: STORE
    cv.setUint16(12, 0, true); // Mod time
    cv.setUint16(14, 0x5821, true); // Mod date
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true); // Extra length
    cv.setUint16(32, 0, true); // Comment length
    cv.setUint16(34, 0, true); // Disk number
    cv.setUint16(36, 0, true); // Internal attrs
    cv.setUint32(38, 0, true); // External attrs
    cv.setUint32(42, offset, true); // Relative offset of local header
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);

  // End of central directory record (22 bytes)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const allParts = [...localParts, ...centralParts, eocd];
  const totalBytes = allParts.reduce((sum, part) => sum + part.length, 0);
  const combined = new Uint8Array(new ArrayBuffer(totalBytes));
  let cursor = 0;
  for (const part of allParts) {
    combined.set(part, cursor);
    cursor += part.length;
  }

  return new Blob([combined], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}

function wParagraph(
  text: string,
  options?: {
    bold?: boolean;
    italic?: boolean;
    sizeHalfPt?: number;
    color?: string;
    spaceBefore?: number;
    spaceAfter?: number;
    font?: string;
    borderBottom?: boolean;
  }
): string {
  const {
    bold = false,
    italic = false,
    sizeHalfPt = 21,
    color = '1C1C1A',
    spaceBefore = 0,
    spaceAfter = 140,
    font = 'Calibri',
    borderBottom = false,
  } = options || {};

  const pBdr = borderBottom
    ? `<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="6" w:color="D6D6D1"/></w:pBdr>`
    : '';

  const lines = (text || '—').split('\n');
  const runs = lines
    .map((line, index) => {
      const br = index > 0 ? '<w:br/>' : '';
      return `<w:r><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}"/>${
        bold ? '<w:b/>' : ''
      }${italic ? '<w:i/>' : ''}<w:color w:val="${color}"/><w:sz w:val="${sizeHalfPt}"/></w:rPr>${br}<w:t xml:space="preserve">${escapeXml(
        line
      )}</w:t></w:r>`;
    })
    .join('');

  return `<w:p><w:pPr><w:spacing w:before="${spaceBefore}" w:after="${spaceAfter}" w:line="276" w:lineRule="auto"/>${pBdr}</w:pPr>${runs}</w:p>`;
}

function wHeading(numberLabel: string, title: string): string {
  return wParagraph(`${numberLabel}. ${title}`, {
    bold: true,
    sizeHalfPt: 30,
    color: '141413',
    spaceBefore: 320,
    spaceAfter: 160,
    font: 'Georgia',
    borderBottom: true,
  });
}

function wSubheading(title: string): string {
  return wParagraph(title, {
    bold: true,
    sizeHalfPt: 23,
    color: '2563EB',
    spaceBefore: 200,
    spaceAfter: 90,
    font: 'Georgia',
  });
}

function wBullet(text: string): string {
  return wParagraph(`•  ${text}`, {
    sizeHalfPt: 21,
    color: '242422',
    spaceAfter: 90,
  });
}

function wTable(headers: string[], rows: string[][]): string {
  const headerCells = headers
    .map(
      (h) =>
        `<w:tc><w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="F1F1EE"/><w:tcMar><w:top w:w="100" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/><w:left w:w="130" w:type="dxa"/><w:right w:w="130" w:type="dxa"/></w:tcMar></w:tcPr>${wParagraph(
          h,
          { bold: true, sizeHalfPt: 19, color: '141413', spaceAfter: 0 }
        )}</w:tc>`
    )
    .join('');

  const bodyRows = rows
    .map((row) => {
      const cells = row
        .map(
          (cell) =>
            `<w:tc><w:tcPr><w:tcMar><w:top w:w="90" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/><w:left w:w="130" w:type="dxa"/><w:right w:w="130" w:type="dxa"/></w:tcMar></w:tcPr>${wParagraph(
              cell || '—',
              { sizeHalfPt: 19, color: '242422', spaceAfter: 0 }
            )}</w:tc>`
        )
        .join('');
      return `<w:tr>${cells}</w:tr>`;
    })
    .join('');

  return `<w:tbl>
    <w:tblPr>
      <w:tblW w:w="9360" w:type="dxa"/>
      <w:tblBorders>
        <w:top w:val="single" w:sz="4" w:space="0" w:color="D6D6D1"/>
        <w:bottom w:val="single" w:sz="4" w:space="0" w:color="D6D6D1"/>
        <w:left w:val="none"/>
        <w:right w:val="none"/>
        <w:insideH w:val="single" w:sz="4" w:space="0" w:color="E4E4E0"/>
        <w:insideV w:val="single" w:sz="4" w:space="0" w:color="E4E4E0"/>
      </w:tblBorders>
    </w:tblPr>
    <w:tr>${headerCells}</w:tr>
    ${bodyRows}
  </w:tbl>${wParagraph('', { spaceAfter: 100 })}`;
}

function buildDocumentXml(brief: CampaignBrief): string {
  const fw = NARRATIVE_FRAMEWORKS[brief.framework];
  const metrics = computeBriefMetrics(brief);
  const heroTagline = brief.taglines.find((t) => t.isHero) || brief.taglines[0];

  const blocks: string[] = [];

  // Monograph Cover Block
  blocks.push(
    wParagraph('WEEK 2 PORTFOLIO DELIVERABLE · CREATIVE CONCEPT & STORYTELLING BRIEF', {
      bold: true,
      sizeHalfPt: 18,
      color: '2563EB',
      spaceAfter: 100,
    })
  );
  blocks.push(
    wParagraph(brief.campaignTitle || 'Untitled Campaign Concept', {
      bold: true,
      sizeHalfPt: 44,
      color: '141413',
      spaceAfter: 100,
      font: 'Georgia',
    })
  );
  blocks.push(
    wParagraph(
      `${brief.brandName || 'Hypothetical Brand'} — ${brief.productCategory || 'Brand Category'}`,
      {
        italic: true,
        sizeHalfPt: 25,
        color: '575752',
        spaceAfter: 160,
        font: 'Georgia',
        borderBottom: true,
      }
    )
  );
  blocks.push(
    wParagraph(
      `Prepared by: ${brief.authorName || 'Copywriting Portfolio Author'}   |   Date: ${
        brief.submissionDate || '2026'
      }   |   Word Count: ${metrics.totalWords} words   |   Hero Tagline: "${
        heroTagline?.line || '—'
      }"`,
      { sizeHalfPt: 19, color: '575752', spaceAfter: 240 }
    )
  );

  // 01. Executive Concept
  blocks.push(wHeading('01', 'Creative Concept & Big Idea'));
  blocks.push(wSubheading('Central Premise (The Big Idea)'));
  blocks.push(wParagraph(brief.bigIdea));
  blocks.push(wSubheading('Core Emotional Tension'));
  blocks.push(wParagraph(brief.emotionalTension));
  blocks.push(wSubheading('Campaign Format & Channels'));
  blocks.push(
    wParagraph(
      `${brief.campaignFormat || 'Integrated Advertising Campaign'} · Channels: ${
        brief.mediaChannels.filter(Boolean).join(', ') || 'Film, Print, Out-of-Home'
      }`
    )
  );
  if (brief.brainstormNotes.length > 0) {
    blocks.push(wSubheading('Selected Brainstorming Seeds'));
    for (const note of brief.brainstormNotes) {
      blocks.push(wBullet(`[${note.category}] ${note.text}`));
    }
  }

  // 02. Brand Characterization & Voice
  blocks.push(wHeading('02', 'Brand Characterization & Tone of Voice'));
  blocks.push(
    wParagraph(
      `Brand Archetype: ${brief.archetype}   |   Brand Essence: ${brief.brandEssence || '—'}`,
      { bold: true, sizeHalfPt: 21, color: '141413', spaceAfter: 140 }
    )
  );
  blocks.push(wSubheading('Brand Values'));
  brief.brandValues.filter(Boolean).forEach((v) => blocks.push(wBullet(v)));

  blocks.push(wSubheading('Unique Selling Propositions (USPs)'));
  brief.usps.filter(Boolean).forEach((u) => blocks.push(wBullet(u)));

  blocks.push(wSubheading('Key Messaging Points'));
  brief.keyMessages.filter(Boolean).forEach((m) => blocks.push(wBullet(m)));

  blocks.push(wSubheading('Target Audience Profile'));
  blocks.push(
    wTable(
      ['Audience Dimension', 'Strategic Insight'],
      [
        ['Demographics', brief.targetAudience.demographics],
        ['Psychographics & Taste', brief.targetAudience.psychographics],
        ['Unspoken Emotional Desire', brief.targetAudience.unspokenDesire],
      ]
    )
  );

  blocks.push(wSubheading('Tone of Voice & Copywriting Guardrails'));
  blocks.push(wParagraph(brief.toneSummary));
  blocks.push(
    wTable(
      ['Voice Spectrum', 'Position (0–100)', 'Editorial Direction'],
      brief.voiceAxes.map((ax) => [
        `${ax.leftLabel} ↔ ${ax.rightLabel}`,
        `${ax.value} / 100`,
        ax.note || 'Balanced calibration',
      ])
    )
  );
  blocks.push(
    wTable(
      ['We Sound Like', 'We Never Sound Like'],
      Array.from(
        { length: Math.max(brief.weSoundLike.length, brief.weNeverSoundLike.length) },
        (_, i) => [brief.weSoundLike[i] || '', brief.weNeverSoundLike[i] || '']
      )
    )
  );

  // 03. Narrative Outline
  blocks.push(wHeading('03', `Narrative Outline (${fw.name})`));
  blocks.push(wSubheading(`Beginning — ${fw.beginningLabel}`));
  blocks.push(wParagraph(brief.narrative.beginning));
  blocks.push(wSubheading(`Middle — ${fw.middleLabel}`));
  blocks.push(wParagraph(brief.narrative.middle));
  blocks.push(wSubheading(`End — ${fw.endLabel}`));
  blocks.push(wParagraph(brief.narrative.end));
  blocks.push(wSubheading('How Brand Personality Emerges Through the Story'));
  blocks.push(wParagraph(brief.narrative.brandPersonalityThread));

  blocks.push(wSubheading('Emotional Arc & Pacing Beats'));
  blocks.push(
    wTable(
      ['Story Stage', 'Emotional Register', 'Intensity', 'Narrative Beat'],
      brief.emotionalArc.map((b) => [b.stage, b.emotionLabel, `${b.intensity}%`, b.beatNote])
    )
  );

  // 04. Characters
  blocks.push(wHeading('04', 'Character Definitions'));
  blocks.push(
    wTable(
      ['Character & Role', 'Archetype', 'Inner Want & External Obstacle', 'Sensory Anchor & Signature Line'],
      brief.characters.map((c) => [
        `${c.name || 'Unnamed'}\n(${c.role})`,
        c.archetype,
        `Want: ${c.innerWant}\nObstacle: ${c.externalObstacle}`,
        `Detail: ${c.sensoryDetail}\nLine: ${c.sampleLine}`,
      ])
    )
  );

  // 05. Taglines & Hero Copy
  blocks.push(wHeading('05', 'Taglines, Slogans & Campaign Copy'));
  blocks.push(wSubheading('Tagline & Slogan Suite'));
  blocks.push(
    wTable(
      ['Tagline / Slogan', 'Channel Fit', 'Cadence & Strategic Rationale'],
      brief.taglines.map((t) => [
        `${t.isHero ? '[HERO] ' : ''}${t.line}`,
        t.channel,
        `${t.cadenceNote}\nRationale: ${t.rationale}`,
      ])
    )
  );

  blocks.push(wSubheading('60-Second Anthem Film Script'));
  blocks.push(wParagraph(brief.copyPieces.filmScript, { font: 'Consolas', sizeHalfPt: 19 }));

  blocks.push(wSubheading('Long-Form Print Manifesto'));
  blocks.push(wParagraph(brief.copyPieces.printManifesto, { font: 'Georgia', sizeHalfPt: 21 }));

  blocks.push(wSubheading('Out-of-Home (OOH) Headline Series'));
  blocks.push(wParagraph(brief.copyPieces.oohSeries));

  // 06. Brand & Audience Alignment
  blocks.push(wHeading('06', 'Brand Values, Audience & Marketing Alignment'));
  blocks.push(
    wTable(
      ['Alignment Dimension', 'Brand / Audience Anchor', 'Narrative Evidence', 'Expected Impact'],
      brief.alignmentMatrix.map((a) => [
        a.dimension,
        a.brandAnchor,
        a.narrativeEvidence,
        a.expectedResponse,
      ])
    )
  );

  // 07. Revision & Worklog
  blocks.push(wHeading('07', 'Revision Audit & Production Log'));
  blocks.push(
    wTable(
      ['Workflow Stage', 'Target Effort', 'Logged Hours', 'Editorial Revision Notes'],
      brief.worklog.map((w) => [w.step, w.targetHours, `${w.loggedHours} hrs`, w.notes || '—'])
    )
  );

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${blocks.join('\n')}
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720"/>
    </w:sectPr>
  </w:body>
</w:document>`;
}

export function downloadDocx(brief: CampaignBrief): void {
  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`;

  const documentXml = buildDocumentXml(brief);

  const blob = buildZipStore([
    { name: '[Content_Types].xml', content: contentTypes },
    { name: '_rels/.rels', content: rootRels },
    { name: 'word/_rels/document.xml.rels', content: docRels },
    { name: 'word/document.xml', content: documentXml },
  ]);

  triggerDownload(blob, `${slugifyFilename(brief.brandName, brief.campaignTitle)}.docx`);
}

export function downloadWordDoc(brief: CampaignBrief): void {
  const fw = NARRATIVE_FRAMEWORKS[brief.framework];
  const heroTagline = brief.taglines.find((t) => t.isHero) || brief.taglines[0];

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(brief.campaignTitle || 'Creative Concept & Storytelling Brief')}</title>
<style>
  @page { size: 8.5in 11in; margin: 1in; }
  body { font-family: Georgia, serif; color: #141413; line-height: 1.55; font-size: 11pt; }
  .kicker { font-family: Arial, sans-serif; font-size: 9pt; letter-spacing: 0.08em; color: #2563EB; font-weight: bold; }
  h1 { font-size: 24pt; margin: 8pt 0 4pt 0; color: #141413; }
  .subtitle { font-size: 13pt; color: #575752; font-style: italic; margin-bottom: 14pt; border-bottom: 1pt solid #D6D6D1; padding-bottom: 10pt; }
  h2 { font-size: 15pt; margin-top: 22pt; margin-bottom: 8pt; border-bottom: 1pt solid #E4E4E0; padding-bottom: 4pt; }
  h3 { font-family: Arial, sans-serif; font-size: 10.5pt; color: #2563EB; margin-top: 14pt; margin-bottom: 4pt; }
  p { margin: 0 0 9pt 0; }
  ul { margin: 4pt 0 10pt 18pt; }
  li { margin-bottom: 4pt; }
  table { width: 100%; border-collapse: collapse; margin: 10pt 0 14pt 0; font-family: Arial, sans-serif; font-size: 9.5pt; }
  th { background: #F1F1EE; text-align: left; padding: 6pt 8pt; border: 1pt solid #D6D6D1; font-weight: bold; }
  td { padding: 6pt 8pt; border: 1pt solid #E4E4E0; vertical-align: top; }
  pre { font-family: Consolas, monospace; font-size: 9.5pt; white-space: pre-wrap; background: #F8F8F6; padding: 10pt; border: 1pt solid #E4E4E0; }
</style>
</head>
<body>
  <div class="kicker">WEEK 2 PORTFOLIO DELIVERABLE · CREATIVE CONCEPT &amp; STORYTELLING BRIEF</div>
  <h1>${escapeHtml(brief.campaignTitle || 'Untitled Campaign Concept')}</h1>
  <div class="subtitle">${escapeHtml(brief.brandName)} — ${escapeHtml(brief.productCategory)}</div>
  <p style="font-family: Arial, sans-serif; font-size: 9.5pt; color: #575752;">
    <strong>Prepared by:</strong> ${escapeHtml(brief.authorName || 'Copywriting Portfolio Author')} &nbsp;|&nbsp;
    <strong>Date:</strong> ${escapeHtml(brief.submissionDate)} &nbsp;|&nbsp;
    <strong>Hero Tagline:</strong> “${escapeHtml(heroTagline?.line || '—')}”
  </p>

  <h2>01. Creative Concept &amp; Big Idea</h2>
  <h3>Big Idea</h3>
  <p>${escapeHtml(brief.bigIdea)}</p>
  <h3>Core Emotional Tension</h3>
  <p>${escapeHtml(brief.emotionalTension)}</p>
  <h3>Campaign Format &amp; Media Channels</h3>
  <p>${escapeHtml(brief.campaignFormat)} — ${escapeHtml(brief.mediaChannels.join(', '))}</p>

  <h2>02. Brand Characterization &amp; Tone of Voice</h2>
  <p><strong>Archetype:</strong> ${escapeHtml(brief.archetype)} &nbsp;|&nbsp; <strong>Brand Essence:</strong> ${escapeHtml(brief.brandEssence)}</p>
  <h3>Brand Values</h3>
  <ul>${brief.brandValues.filter(Boolean).map((v) => `<li>${escapeHtml(v)}</li>`).join('')}</ul>
  <h3>Unique Selling Propositions</h3>
  <ul>${brief.usps.filter(Boolean).map((u) => `<li>${escapeHtml(u)}</li>`).join('')}</ul>
  <h3>Key Messaging Points</h3>
  <ul>${brief.keyMessages.filter(Boolean).map((m) => `<li>${escapeHtml(m)}</li>`).join('')}</ul>
  <h3>Tone of Voice</h3>
  <p>${escapeHtml(brief.toneSummary)}</p>
  <table>
    <thead><tr><th>Spectrum</th><th>Calibration</th><th>Guidance</th></tr></thead>
    <tbody>
      ${brief.voiceAxes
        .map(
          (ax) =>
            `<tr><td>${escapeHtml(ax.leftLabel)} ↔ ${escapeHtml(ax.rightLabel)}</td><td>${ax.value} / 100</td><td>${escapeHtml(ax.note)}</td></tr>`
        )
        .join('')}
    </tbody>
  </table>

  <h2>03. Narrative Outline (${escapeHtml(fw.name)})</h2>
  <h3>Beginning — ${escapeHtml(fw.beginningLabel)}</h3>
  <p>${escapeHtml(brief.narrative.beginning)}</p>
  <h3>Middle — ${escapeHtml(fw.middleLabel)}</h3>
  <p>${escapeHtml(brief.narrative.middle)}</p>
  <h3>End — ${escapeHtml(fw.endLabel)}</h3>
  <p>${escapeHtml(brief.narrative.end)}</p>
  <h3>Brand Personality Thread</h3>
  <p>${escapeHtml(brief.narrative.brandPersonalityThread)}</p>

  <h2>04. Character Definitions</h2>
  <table>
    <thead><tr><th>Name &amp; Role</th><th>Archetype</th><th>Inner Want &amp; Obstacle</th><th>Sensory Detail &amp; Line</th></tr></thead>
    <tbody>
      ${brief.characters
        .map(
          (c) =>
            `<tr><td><strong>${escapeHtml(c.name)}</strong><br/>${escapeHtml(c.role)}</td><td>${escapeHtml(c.archetype)}</td><td><strong>Want:</strong> ${escapeHtml(c.innerWant)}<br/><strong>Obstacle:</strong> ${escapeHtml(c.externalObstacle)}</td><td>${escapeHtml(c.sensoryDetail)}<br/><em>${escapeHtml(c.sampleLine)}</em></td></tr>`
        )
        .join('')}
    </tbody>
  </table>

  <h2>05. Taglines, Slogans &amp; Campaign Copy</h2>
  <table>
    <thead><tr><th>Tagline</th><th>Channel</th><th>Cadence &amp; Rationale</th></tr></thead>
    <tbody>
      ${brief.taglines
        .map(
          (t) =>
            `<tr><td>${t.isHero ? '<strong>[HERO]</strong> ' : ''}${escapeHtml(t.line)}</td><td>${escapeHtml(t.channel)}</td><td>${escapeHtml(t.cadenceNote)}<br/>${escapeHtml(t.rationale)}</td></tr>`
        )
        .join('')}
    </tbody>
  </table>

  <h3>60-Second Film Script</h3>
  <pre>${escapeHtml(brief.copyPieces.filmScript)}</pre>
  <h3>Print Manifesto</h3>
  <p style="white-space: pre-line;">${escapeHtml(brief.copyPieces.printManifesto)}</p>
  <h3>Out-of-Home Series</h3>
  <pre>${escapeHtml(brief.copyPieces.oohSeries)}</pre>

  <h2>06. Brand Values, Audience &amp; Marketing Alignment</h2>
  <table>
    <thead><tr><th>Dimension</th><th>Brand / Audience Anchor</th><th>Narrative Evidence</th><th>Expected Response</th></tr></thead>
    <tbody>
      ${brief.alignmentMatrix
        .map(
          (a) =>
            `<tr><td><strong>${escapeHtml(a.dimension)}</strong></td><td>${escapeHtml(a.brandAnchor)}</td><td>${escapeHtml(a.narrativeEvidence)}</td><td>${escapeHtml(a.expectedResponse)}</td></tr>`
        )
        .join('')}
    </tbody>
  </table>
</body>
</html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  triggerDownload(blob, `${slugifyFilename(brief.brandName, brief.campaignTitle)}.doc`);
}

export function downloadMarkdown(brief: CampaignBrief): void {
  const fw = NARRATIVE_FRAMEWORKS[brief.framework];
  const heroTagline = brief.taglines.find((t) => t.isHero) || brief.taglines[0];

  const md = `# ${brief.campaignTitle || 'Untitled Campaign Concept'}
**Brand:** ${brief.brandName} · ${brief.productCategory}
**Author:** ${brief.authorName || 'Copywriting Portfolio Author'} · **Date:** ${brief.submissionDate}
**Hero Tagline:** "${heroTagline?.line || '—'}"

---

## 01. Creative Concept & Big Idea
**Big Idea:** ${brief.bigIdea}

**Core Emotional Tension:** ${brief.emotionalTension}

**Format & Channels:** ${brief.campaignFormat} (${brief.mediaChannels.join(', ')})

## 02. Brand Characterization & Tone of Voice
- **Archetype:** ${brief.archetype}
- **Brand Essence:** ${brief.brandEssence}

### Brand Values
${brief.brandValues.filter(Boolean).map((v) => `- ${v}`).join('\n')}

### Unique Selling Propositions
${brief.usps.filter(Boolean).map((u) => `- ${u}`).join('\n')}

### Key Messaging Points
${brief.keyMessages.filter(Boolean).map((m) => `- ${m}`).join('\n')}

### Target Audience
- **Demographics:** ${brief.targetAudience.demographics}
- **Psychographics:** ${brief.targetAudience.psychographics}
- **Unspoken Desire:** ${brief.targetAudience.unspokenDesire}

### Tone of Voice
${brief.toneSummary}

## 03. Narrative Outline (${fw.name})
### Beginning (${fw.beginningLabel})
${brief.narrative.beginning}

### Middle (${fw.middleLabel})
${brief.narrative.middle}

### End (${fw.endLabel})
${brief.narrative.end}

### Brand Personality Thread
${brief.narrative.brandPersonalityThread}

## 04. Character Definitions
${brief.characters
  .map(
    (c) =>
      `### ${c.name} (${c.role} · ${c.archetype})\n- **Inner Want:** ${c.innerWant}\n- **External Obstacle:** ${c.externalObstacle}\n- **Sensory Detail:** ${c.sensoryDetail}\n- **Signature Line:** ${c.sampleLine}`
  )
  .join('\n\n')}

## 05. Taglines & Campaign Copy
${brief.taglines
  .map((t) => `- ${t.isHero ? '**[HERO]** ' : ''}"${t.line}" *(${t.channel})* — ${t.rationale}`)
  .join('\n')}

### 60s Anthem Film Script
\`\`\`
${brief.copyPieces.filmScript}
\`\`\`

### Long-Form Print Manifesto
${brief.copyPieces.printManifesto}

### OOH Headline Series
\`\`\`
${brief.copyPieces.oohSeries}
\`\`\`

## 06. Brand & Audience Alignment
${brief.alignmentMatrix
  .map(
    (a) =>
      `### ${a.dimension}\n- **Anchor:** ${a.brandAnchor}\n- **Narrative Evidence:** ${a.narrativeEvidence}\n- **Expected Response:** ${a.expectedResponse}`
  )
  .join('\n\n')}
`;

  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  triggerDownload(blob, `${slugifyFilename(brief.brandName, brief.campaignTitle)}.md`);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
