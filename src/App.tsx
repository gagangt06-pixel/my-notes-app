import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  Bookmark,
  Menu,
  NotebookPen,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { DeleteModal } from './components/DeleteModal';
import { NoteCard } from './components/NoteCard';
import { NoteModal } from './components/NoteModal';
import { Sidebar } from './components/Sidebar';
import { ViewNoteModal } from './components/ViewNoteModal';
import { Note, NoteFilter, NoteSort } from './types/note';
import {
  NOTES_STORAGE_KEY,
  countWords,
  createNoteId,
  loadNotes,
  saveNotes,
} from './utils/storage';

export default function App() {
  const [notes, setNotes] = useState<Note[]>(() => loadNotes());
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<NoteFilter>('all');
  const [sortBy, setSortBy] = useState<NoteSort>('updated-desc');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [viewingNoteId, setViewingNoteId] = useState<string | null>(null);
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Persist synchronously whenever notes change, and also keep cross-tab state synced.
  const updateNotes = useCallback((updater: (prev: Note[]) => Note[]) => {
    setNotes((prev) => {
      const next = updater(prev);
      saveNotes(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === NOTES_STORAGE_KEY) {
        setNotes(loadNotes());
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isInputFocused =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if (event.key === '/' && !isInputFocused) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const editingNote = useMemo(
    () => notes.find((note) => note.id === editingNoteId) ?? null,
    [notes, editingNoteId]
  );

  const viewingNote = useMemo(
    () => notes.find((note) => note.id === viewingNoteId) ?? null,
    [notes, viewingNoteId]
  );

  const deletingNote = useMemo(
    () => notes.find((note) => note.id === deletingNoteId) ?? null,
    [notes, deletingNoteId]
  );

  const pinnedCount = useMemo(
    () => notes.filter((note) => note.pinned).length,
    [notes]
  );

  const totalWords = useMemo(
    () => notes.reduce((sum, note) => sum + countWords(note.description), 0),
    [notes]
  );

  const filteredAndSortedNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = notes.filter((note) => {
      if (activeFilter === 'pinned' && !note.pinned) {
        return false;
      }
      if (!query) return true;
      return (
        note.title.toLowerCase().includes(query) ||
        note.description.toLowerCase().includes(query)
      );
    });

    return [...filtered].sort((a, b) => {
      if (a.pinned !== b.pinned) {
        return a.pinned ? -1 : 1;
      }
      if (sortBy === 'title-asc') {
        return a.title.localeCompare(b.title);
      }
      const timeA = new Date(a.updatedAt).getTime();
      const timeB = new Date(b.updatedAt).getTime();
      return sortBy === 'updated-asc' ? timeA - timeB : timeB - timeA;
    });
  }, [notes, searchQuery, activeFilter, sortBy]);

  const openCreateModal = () => {
    setEditingNoteId(null);
    setModalMode('create');
  };

  const openEditModal = (note: Note) => {
    setEditingNoteId(note.id);
    setModalMode('edit');
  };

  const closeNoteModal = () => {
    setModalMode(null);
    setEditingNoteId(null);
  };

  const handleSaveNote = (data: {
    title: string;
    description: string;
    pinned: boolean;
  }) => {
    const now = new Date().toISOString();

    if (modalMode === 'edit' && editingNoteId) {
      updateNotes((prev) =>
        prev.map((note) =>
          note.id === editingNoteId
            ? {
                ...note,
                title: data.title,
                description: data.description,
                pinned: data.pinned,
                updatedAt: now,
              }
            : note
        )
      );
    } else {
      const newNote: Note = {
        id: createNoteId(),
        title: data.title,
        description: data.description,
        pinned: data.pinned,
        createdAt: now,
        updatedAt: now,
      };
      updateNotes((prev) => [newNote, ...prev]);

      // Ensure the newly created note is immediately visible in the dashboard.
      if (activeFilter === 'pinned' && !newNote.pinned) {
        setActiveFilter('all');
      }
      const query = searchQuery.trim().toLowerCase();
      if (
        query &&
        !newNote.title.toLowerCase().includes(query) &&
        !newNote.description.toLowerCase().includes(query)
      ) {
        setSearchQuery('');
      }
    }

    closeNoteModal();
  };

  const handleConfirmDelete = (noteId: string) => {
    updateNotes((prev) => prev.filter((note) => note.id !== noteId));
    setDeletingNoteId(null);
    if (viewingNoteId === noteId) {
      setViewingNoteId(null);
    }
    if (editingNoteId === noteId) {
      closeNoteModal();
    }
  };

  const handleTogglePin = (noteId: string) => {
    updateNotes((prev) =>
      prev.map((note) =>
        note.id === noteId
          ? {
              ...note,
              pinned: !note.pinned,
              updatedAt: new Date().toISOString(),
            }
          : note
      )
    );
  };

  const hasSearchQuery = searchQuery.trim().length > 0;

  return (
    <div className="flex min-h-screen bg-[#FAF8FD] text-[#1A1429]">
      <Sidebar
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        totalCount={notes.length}
        pinnedCount={pinnedCount}
        totalWords={totalWords}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#E7E2F0] bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:gap-6 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E7E2F0] bg-white text-[#524966] transition-colors hover:bg-[#FAF8FD] hover:text-[#1A1429] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9]"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <span className="font-display text-base font-bold tracking-tight text-[#1A1429] whitespace-nowrap sm:text-lg">
                My Notes
              </span>
            </div>

            <div className="relative flex-1 max-w-xl">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#73698A]"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes by title or description..."
                aria-label="Search notes by title or description"
                className="h-10 w-full rounded-xl border border-[#DFD8EC] bg-[#FAF8FD] pl-10 pr-9 text-sm text-[#1A1429] placeholder:text-[#8B82A3] transition-colors focus:border-[#6D28D9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20"
              />
              {hasSearchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#73698A] transition-colors hover:bg-[#EDE7F9] hover:text-[#1A1429] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#6D28D9] px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#5B21B6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2 sm:px-5 whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Note</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EAE5F4] pb-5">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#1A1429] sm:text-3xl">
                {activeFilter === 'pinned' ? 'Pinned Notes' : 'All Notes'}
              </h1>
              <p className="mt-1 text-sm text-[#6B6182] tabular-nums">
                {notes.length === 0
                  ? 'No saved notes yet'
                  : `${filteredAndSortedNotes.length} ${
                      filteredAndSortedNotes.length === 1 ? 'note' : 'notes'
                    } shown · ${notes.length} total`}
              </p>
            </div>

            {notes.length > 0 && (
              <div className="flex items-center gap-2.5">
                <div className="flex items-center rounded-xl border border-[#E7E2F0] bg-white p-1 lg:hidden">
                  <button
                    type="button"
                    onClick={() => setActiveFilter('all')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      activeFilter === 'all'
                        ? 'bg-[#6D28D9] text-white'
                        : 'text-[#524966] hover:text-[#1A1429]'
                    }`}
                  >
                    All ({notes.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveFilter('pinned')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      activeFilter === 'pinned'
                        ? 'bg-[#6D28D9] text-white'
                        : 'text-[#524966] hover:text-[#1A1429]'
                    }`}
                  >
                    Pinned ({pinnedCount})
                  </button>
                </div>

                <label htmlFor="sort-notes-select" className="sr-only">
                  Sort notes
                </label>
                <div className="relative flex items-center">
                  <ArrowUpDown
                    className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#73698A]"
                    aria-hidden="true"
                  />
                  <select
                    id="sort-notes-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as NoteSort)}
                    className="h-10 appearance-none rounded-xl border border-[#E7E2F0] bg-white pl-8 pr-8 text-xs font-medium text-[#38304C] transition-colors hover:border-[#C4B5FD] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20"
                  >
                    <option value="updated-desc">Newest first</option>
                    <option value="updated-asc">Oldest first</option>
                    <option value="title-asc">Title A–Z</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {notes.length === 0 ? (
            <section
              aria-label="Empty notes state"
              className="mx-auto mt-12 max-w-lg rounded-2xl border border-[#E7E2F0] bg-white px-6 py-14 text-center"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3EEFC] text-[#6D28D9]">
                <NotebookPen className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-display text-xl font-bold text-[#1A1429]">
                No notes yet
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#524966]">
                You don&apos;t have any saved notes right now. Add your first note
                to capture ideas, meeting takeaways, or daily reminders.
              </p>
              <div className="mt-7 flex justify-center">
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#6D28D9] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Your First Note</span>
                </button>
              </div>
            </section>
          ) : filteredAndSortedNotes.length === 0 ? (
            <section
              aria-label="No matching notes"
              className="mx-auto mt-12 max-w-lg rounded-2xl border border-[#E7E2F0] bg-white px-6 py-12 text-center"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3EEFC] text-[#6D28D9]">
                {hasSearchQuery ? (
                  <Search className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <Bookmark className="h-6 w-6" aria-hidden="true" />
                )}
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-[#1A1429]">
                {hasSearchQuery ? 'No matching notes found' : 'No pinned notes yet'}
              </h2>
              <p className="mt-1.5 text-sm text-[#524966]">
                {hasSearchQuery
                  ? `No notes matched "${searchQuery.trim()}" in their title or description.`
                  : 'Pin important notes using the bookmark icon on any card to keep them handy here.'}
              </p>
              <div className="mt-6 flex justify-center gap-3">
                {hasSearchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#6D28D9] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] whitespace-nowrap shrink-0"
                  >
                    Clear Search
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveFilter('all')}
                    className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#6D28D9] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] whitespace-nowrap shrink-0"
                  >
                    View All Notes
                  </button>
                )}
              </div>
            </section>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredAndSortedNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onView={(selected) => setViewingNoteId(selected.id)}
                  onEdit={openEditModal}
                  onDelete={(selected) => setDeletingNoteId(selected.id)}
                  onTogglePin={handleTogglePin}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      <NoteModal
        isOpen={modalMode !== null}
        mode={modalMode === 'edit' ? 'edit' : 'create'}
        initialNote={editingNote}
        onClose={closeNoteModal}
        onSave={handleSaveNote}
      />

      <ViewNoteModal
        note={viewingNote}
        onClose={() => setViewingNoteId(null)}
        onEdit={openEditModal}
        onDelete={(selected) => setDeletingNoteId(selected.id)}
        onTogglePin={handleTogglePin}
      />

      <DeleteModal
        note={deletingNote}
        onCancel={() => setDeletingNoteId(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
