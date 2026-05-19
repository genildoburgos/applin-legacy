import { SortAsc } from 'lucide-react';
import { SortOption } from './useResumeListController';

interface ResumeListToolbarProps {
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
}

export function ResumeListToolbar({
  sortBy,
  onSortChange,
}: ResumeListToolbarProps) {
  return (
    <div className="flex justify-end">
      <div className="w-full overflow-x-auto pb-1 md:w-auto md:pb-0">
        <div className="min-w-fit rounded-xl border border-white/10 bg-card/60 px-3 py-1.5">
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
  );
}
