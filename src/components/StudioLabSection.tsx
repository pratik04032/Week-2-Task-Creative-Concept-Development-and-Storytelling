import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { CampaignBrief } from '../types/campaign';
import { AutoTagPanel } from './AutoTagPanel';
import { LiveTranslatePanel } from './LiveTranslatePanel';
import { DocAnalysisPanel } from './DocAnalysisPanel';
import { DeepResearchPanel } from './DeepResearchPanel';
import { SmartMatchPanel } from './SmartMatchPanel';

interface StudioLabSectionProps {
  brief: CampaignBrief;
  user: User | null;
  onUpdate: (patch: Partial<CampaignBrief>) => void;
  onNotify: (msg: string) => void;
}

type LabToolId = 'tags' | 'translate' | 'docs' | 'research' | 'match';

const LAB_TABS: Array<{ id: LabToolId; label: string }> = [
  { id: 'tags', label: 'Auto Tag Generator' },
  { id: 'translate', label: 'Live Translation' },
  { id: 'docs', label: 'Analyze Docs & Files' },
  { id: 'research', label: 'Deep Research' },
  { id: 'match', label: 'Smart Search & Match' },
];

export const StudioLabSection: React.FC<StudioLabSectionProps> = ({
  brief,
  user,
  onUpdate,
  onNotify,
}) => {
  const [activeTool, setActiveTool] = useState<LabToolId>('tags');

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E4E4E0] pb-6">
        <p className="text-xs text-[#575752]">
          Intelligence Workbench · Auto Tagging · Voice Translation · File Extraction · Research · Semantic Match
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="font-display text-3xl font-medium tracking-tight text-[#141413]">
              Studio Intelligence Lab
            </h2>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#575752]">
              Auto-generate strategic campaign tags and hashtags, translate spoken lines live,
              extract insights from PDF and Office files, run cited research, and rank semantic
              matches across your brief.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F1F1EE] p-1">
            {LAB_TABS.map((tab) => {
              const active = activeTool === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTool(tab.id)}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#141413] shadow-xs'
                      : 'text-[#575752] hover:text-[#141413]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        {activeTool === 'tags' && (
          <AutoTagPanel brief={brief} onUpdate={onUpdate} onNotify={onNotify} />
        )}
        {activeTool === 'translate' && (
          <LiveTranslatePanel brief={brief} onUpdate={onUpdate} onNotify={onNotify} />
        )}
        {activeTool === 'docs' && (
          <DocAnalysisPanel brief={brief} user={user} onUpdate={onUpdate} onNotify={onNotify} />
        )}
        {activeTool === 'research' && (
          <DeepResearchPanel brief={brief} user={user} onUpdate={onUpdate} onNotify={onNotify} />
        )}
        {activeTool === 'match' && <SmartMatchPanel brief={brief} />}
      </div>
    </div>
  );
};
