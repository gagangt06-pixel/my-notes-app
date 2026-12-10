import { useEffect } from 'react';
import { Bookmark, Pencil, Trash2, X } from 'lucide-react';
import { Note } from '../types/note';
import { countWords, formatNoteDate } from '../utils/storage';

interface ViewNoteModalProps {
  note: Note | null;
  onClose: () => void;
  onEdit: (note: Note) => void;
  onDelete: (note: Note) => void;
  onTogglePin: (noteId: string) => void;
}

export function ViewNoteModal({
  note,
  onClose,
  onEdit,
  onDelete,
  onTogglePin,
}: ViewNoteModalProps) {
  useEffect(() => {
    if (!note) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [note, onClose]);

  if (!note) return null;

  const words = countWords(note.description);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="view-note-title"
    >
      <div
        className="fixed inset-0 bg-[#1A1429]/40 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-[#E7E2F0] bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#F2EFF8] px-6 py-5 sm:px-7">
          <div className="min-w-0">
            <h2
              id="view-note-title"
              className="font-display text-xl font-bold leading-snug text-[#1A1429] break-words"
            >
              {note.title}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#73698A] tabular-nums">
              <span>Updated {formatNoteDate(note.updatedAt)}</span>
              <span aria-hidden="true">·</span>
              <span>
                {words} {words === 1 ? 'word' : 'words'}
              </span>
              {note.pinned && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#5B21B6]">Pinned</span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close note preview"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#73698A] transition-colors hover:bg-[#FAF8FD] hover:text-[#1A1429] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-6 sm:px-7">
          {note.description.trim() ? (
            <p className="text-base leading-relaxed text-[#38304C] whitespace-pre-wrap break-words">
              {note.description}
            </p>
          ) : (
            <p className="text-sm italic text-[#8B82A3]">
              This note does not have a description yet.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F2EFF8] px-6 py-4 sm:px-7">
          <button
            type="button"
            onClick={() => onTogglePin(note.id)}
            aria-pressed={note.pinned}
            className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] whitespace-nowrap shrink-0 ${
              note.pinned
                ? 'border-[#C4B5FD] bg-[#F3EEFC] text-[#5B21B6]'
                : 'border-[#E7E2F0] bg-white text-[#524966] hover:bg-[#FAF8FD]'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${note.pinned ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{note.pinned ? 'Pinned' : 'Pin'}</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onDelete(note);
              }}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#FECACA] bg-white px-4 py-2 text-sm font-medium text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Delete</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(note);
              }}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#6D28D9] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>Edit Note</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
