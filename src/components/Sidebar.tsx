import { Bookmark, FileText, NotebookPen, X } from 'lucide-react';
import { NoteFilter } from '../types/note';

interface SidebarProps {
  activeFilter: NoteFilter;
  onFilterChange: (filter: NoteFilter) => void;
  totalCount: number;
  pinnedCount: number;
  totalWords: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeFilter,
  onFilterChange,
  totalCount,
  pinnedCount,
  totalWords,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navItems: { id: NoteFilter; label: string; count: number; icon: typeof FileText }[] = [
    { id: 'all', label: 'All Notes', count: totalCount, icon: FileText },
    { id: 'pinned', label: 'Pinned', count: pinnedCount, icon: Bookmark },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-5 py-6">
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#6D28D9] text-white">
              <NotebookPen className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-[#1A1429] whitespace-nowrap">
              My Notes
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#524966] hover:bg-[#F3EEFC] hover:text-[#1A1429] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="mt-8 space-y-1.5" aria-label="Note views">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onFilterChange(item.id);
                  onCloseMobile();
                }}
                className={`flex min-h-10 w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] ${
                  isActive
                    ? 'bg-[#F3EEFC] text-[#5B21B6]'
                    : 'text-[#524966] hover:bg-[#FAF8FD] hover:text-[#1A1429]'
                }`}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isActive ? 'text-[#5B21B6]' : 'text-[#73698A]'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="mt-8 border-t border-[#EEEAF7] pt-6">
          <h2 className="text-xs font-semibold text-[#73698A]">Overview</h2>
          <dl className="mt-3 space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-[#524966]">Saved notes</dt>
              <dd className="font-mono text-xs font-medium text-[#1A1429] tabular-nums">
                {totalCount}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#524966]">Pinned notes</dt>
              <dd className="font-mono text-xs font-medium text-[#1A1429] tabular-nums">
                {pinnedCount}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#524966]">Total words</dt>
              <dd className="font-mono text-xs font-medium text-[#1A1429] tabular-nums">
                {totalWords.toLocaleString()}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="border-t border-[#EEEAF7] pt-4">
        <p className="text-xs leading-relaxed text-[#73698A]">
          Notes are saved automatically in your browser storage.
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-[#E7E2F0] bg-white lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-[#1A1429]/35 backdrop-blur-[2px] transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 z-50 w-72 border-r border-[#E7E2F0] bg-white shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
