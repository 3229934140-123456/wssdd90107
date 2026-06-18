import { useAppStore } from '../../store/useAppStore';
import { ArtistInfo } from './ArtistInfo';
import { CampaignOverview } from './CampaignOverview';
import { HotSearchGroup } from './HotSearchGroup';

export function ArtistBoard() {
  const { hotSearches } = useAppStore();

  const positiveSearches = hotSearches.filter((hs) => hs.category === 'positive');
  const controversialSearches = hotSearches.filter((hs) => hs.category === 'controversial');
  const competitorSearches = hotSearches.filter((hs) => hs.category === 'competitor');

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="p-3 border-b border-border">
        <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
          <span className="w-1 h-5 bg-primary rounded-full"></span>
          艺人看板
        </h2>
      </div>

      <div className="flex-1 min-h-0 flex flex-col p-3 gap-3 overflow-hidden">
        <ArtistInfo />

        <CampaignOverview />

        <div className="flex-1 min-h-0 flex gap-3">
          <HotSearchGroup
            title="正向曝光"
            category="positive"
            hotSearches={positiveSearches}
          />
          <HotSearchGroup
            title="争议扩散"
            category="controversial"
            hotSearches={controversialSearches}
          />
          <HotSearchGroup
            title="竞品抢位"
            category="competitor"
            hotSearches={competitorSearches}
          />
        </div>
      </div>
    </div>
  );
}
