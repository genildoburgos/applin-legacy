import { Search, SortAsc } from 'lucide-react';
import { SortOption, FilterStatus } from './useResumeListController';

interface ResumeListToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  filterBy: FilterStatus;
  onFilterChange: (value: FilterStatus) => void;
}

export function ResumeListToolbar({
  searchTerm,
  onSearchChange,
  sortBy,
  onSortChange,
  filterBy,
  onFilterChange,
}: ResumeListToolbarProps) {
  return (
    <div className="mb-8 flex flex-col gap-4">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div className="group relative w-full max-w-xl flex-1">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-brand">
            <Search size={18} />
          </div>
          <input
            type="text"
            placeholder="Buscar por vaga, empresa ou titulo..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-2xl border border-border/60 bg-white py-3 pl-11 pr-4 text-sm shadow-sm outline-none transition-all placeholder:text-muted-foreground/50 focus:border-brand/30 focus:ring-2 focus:ring-brand/10"
          />
        </div>

        <div className="w-full overflow-x-auto pb-1 md:w-auto md:pb-0">
          <div className="min-w-fit rounded-xl border border-border/60 bg-white px-3 py-1.5 shadow-sm">
            <label className="flex items-center gap-2">
              <SortAsc size={14} className="text-muted-foreground" />
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="cursor-pointer border-none bg-transparent text-xs font-semibold text-foreground outline-none focus:ring-0"
              >
                <option value="latest">Mais recente</option>
                <option value="oldest">Mais antigo</option>
                <option value="title">Titulo (A-Z)</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      <div className="scrollbar-hide flex items-center gap-2 overflow-x-auto pb-2">
        {(['all', 'ready', 'exported', 'draft'] as FilterStatus[]).map((status) => (
          <button
            key={status}
            onClick={() => onFilterChange(status)}
            className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-bold transition-all ${
              filterBy === status
                ? 'border-brand bg-brand text-white shadow-md'
                : 'border-border/60 bg-white text-muted-foreground hover:border-brand/30 hover:bg-brand/5'
            }`}
          >
            {status === 'all' && 'Todos'}
            {status === 'ready' && 'Para revisão'}
            {status === 'exported' && 'Exportados'}
            {status === 'draft' && 'Rascunhos'}
          </button>
        ))}
      </div>
    </div>
  );
}
