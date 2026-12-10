import { Bookmark, Pencil, Trash2 } from 'lucide-react';
import { Note } from '../types/note';
import { countWords, formatNoteDate } from '../utils/storage';

interface NoteCardProps {
  note: Note;
  onView: (note: Note) => void;
  onEdit: (note: Note) => void;
  onDelete: (note: Note) => void;
  onTogglePin: (noteId: string) => void;
}

export function NoteCard({
  note,
  onView,
  onEdit,
  onDelete,
  onTogglePin,
}: NoteCardProps) {
  const words = countWords(note.description);
  const formattedDate = formatNoteDate(note.updatedAt);

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-[#E7E2F0] bg-white p-6 transition-all duration-150 hover:border-[#C4B5FD] hover:shadow-[0_6px_20px_-6px_rgba(109,40,217,0.12)]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => onView(note)}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] rounded"
          >
            <h3 className="font-display text-base font-semibold leading-snug text-[#1A1429] transition-colors group-hover:text-[#5B21B6] line-clamp-2">
              {note.title}
            </h3>
          </button>

          <button
            type="button"
            onClick={() => onTogglePin(note.id)}
            aria-label={note.pinned ? `Unpin ${note.title}` : `Pin ${note.title}`}
            aria-pressed={note.pinned}
            title={note.pinned ? 'Unpin note' : 'Pin note'}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] ${
              note.pinned
                ? 'bg-[#F3EEFC] text-[#6D28D9]'
                : 'text-[#8B82A3] hover:bg-[#FAF8FD] hover:text-[#5B21B6]'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${note.pinned ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onView(note)}
          className="mt-2.5 block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] rounded"
        >
          {note.description.trim() ? (
            <p className="text-sm leading-relaxed text-[#524966] whitespace-pre-line line-clamp-4">
              {note.description}
            </p>
          ) : (
            <p className="text-sm italic text-[#8B82A3]">No description added.</p>
          )}
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F2EFF8] pt-4">
        <div className="flex items-center gap-1.5 text-xs text-[#73698A] tabular-nums">
          <span>{formattedDate}</span>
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

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(note)}
            aria-label={`Edit ${note.title}`}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#5B21B6] transition-colors duration-150 hover:bg-[#F3EEFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] whitespace-nowrap shrink-0"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(note)}
            aria-label={`Delete ${note.title}`}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#B91C1C] transition-colors duration-150 hover:bg-[#FEF2F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </article>
  );
}
