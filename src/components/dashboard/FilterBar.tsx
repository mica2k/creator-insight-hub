import { useState } from 'react';
import { Pencil, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useClients } from '@/hooks/useClients';

type Platform = 'all' | 'instagram' | 'youtube' | 'facebook';
type DateRange = '7D' | '30D' | '90D';

interface FilterBarProps {
  editMode: boolean;
  onToggleEditMode: () => void;
}

export function FilterBar({ editMode, onToggleEditMode }: FilterBarProps) {
  const { clients } = useClients();
  const [selectedCreators, setSelectedCreators] = useState<string[]>([]);
  const [platform, setPlatform] = useState<Platform>('all');
  const [dateRange, setDateRange] = useState<DateRange>('30D');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const platforms: { key: Platform; label: string; className: string }[] = [
    { key: 'all', label: 'ALL', className: '' },
    { key: 'instagram', label: 'IG', className: 'pbi-platform-ig' },
    { key: 'youtube', label: 'YT', className: 'pbi-platform-yt' },
    { key: 'facebook', label: 'FB', className: 'pbi-platform-fb' },
  ];

  const dateRanges: DateRange[] = ['7D', '30D', '90D'];

  const toggleCreator = (id: string) => {
    setSelectedCreators(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  return (
    <>
      {/* Desktop filter bar */}
      <div className="pbi-filter-bar hidden md:flex">
        <div className="flex items-center gap-1.5 flex-1 overflow-x-auto">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground mr-1 shrink-0">Creators</span>
          {creators.filter(c => !c.is_archived).map(creator => (
            <button
              key={creator.id}
              onClick={() => toggleCreator(creator.id)}
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs transition-colors shrink-0 ${
                selectedCreators.includes(creator.id)
                  ? 'bg-muted text-foreground'
                  : 'bg-transparent text-muted-foreground border border-border'
              }`}
            >
              <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: creator.color_hex }} />
              {creator.name.split(' ')[0]}
            </button>
          ))}
        </div>

        <div className="flex items-center bg-secondary rounded overflow-hidden">
          {platforms.map(p => (
            <button
              key={p.key}
              onClick={() => setPlatform(p.key)}
              className={`px-2.5 py-1 text-[11px] font-medium transition-colors ${
                platform === p.key ? 'bg-primary text-primary-foreground' : `text-muted-foreground hover:text-foreground ${p.className}`
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center bg-secondary rounded overflow-hidden">
          {dateRanges.map(d => (
            <button
              key={d}
              onClick={() => setDateRange(d)}
              className={`px-2.5 py-1 text-[11px] font-medium transition-colors ${
                dateRange === d ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 ml-2">
          {editMode && (
            <button className="p-1.5 rounded hover:bg-secondary text-muted-foreground" title="Reset layout">
              <RotateCcw size={14} />
            </button>
          )}
          <button
            onClick={onToggleEditMode}
            className={`p-1.5 rounded transition-colors ${
              editMode ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary text-muted-foreground'
            }`}
            title="Toggle edit mode (E)"
          >
            <Pencil size={14} />
          </button>
        </div>
      </div>

      {/* Mobile filter bar - compact + collapsible */}
      <div className="md:hidden border-b border-border bg-card">
        <div className="flex items-center gap-2 px-3 py-2">
          <div className="flex items-center bg-secondary rounded overflow-hidden flex-1">
            {dateRanges.map(d => (
              <button
                key={d}
                onClick={() => setDateRange(d)}
                className={`flex-1 px-2 py-1.5 text-xs font-medium transition-colors ${
                  dateRange === d ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`p-2 rounded transition-colors ${
              filtersOpen ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
            }`}
            aria-label="Filtres"
          >
            <SlidersHorizontal size={16} />
          </button>
        </div>

        {filtersOpen && (
          <div className="px-3 pb-3 space-y-2 animate-fade-in">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Plateforme</div>
              <div className="flex items-center bg-secondary rounded overflow-hidden">
                {platforms.map(p => (
                  <button
                    key={p.key}
                    onClick={() => setPlatform(p.key)}
                    className={`flex-1 px-2 py-1.5 text-xs font-medium transition-colors ${
                      platform === p.key ? 'bg-primary text-primary-foreground' : `text-muted-foreground ${p.className}`
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Créateurs</div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {creators.filter(c => !c.is_archived).map(creator => (
                  <button
                    key={creator.id}
                    onClick={() => toggleCreator(creator.id)}
                    className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs ${
                      selectedCreators.includes(creator.id)
                        ? 'bg-muted text-foreground'
                        : 'bg-transparent text-muted-foreground border border-border'
                    }`}
                  >
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: creator.color_hex }} />
                    {creator.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
