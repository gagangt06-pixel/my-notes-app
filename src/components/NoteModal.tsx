import { FormEvent, useEffect, useRef, useState } from 'react';
import { Bookmark, X } from 'lucide-react';
import { Note } from '../types/note';
import { countWords } from '../utils/storage';

interface NoteModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  initialNote?: Note | null;
  onClose: () => void;
  onSave: (data: { title: string; description: string; pinned: boolean }) => void;
}

export function NoteModal({
  isOpen,
  mode,
  initialNote,
  onClose,
  onSave,
}: NoteModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pinned, setPinned] = useState(false);
  const [titleError, setTitleError] = useState('');
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (mode === 'edit' && initialNote) {
      setTitle(initialNote.title);
      setDescription(initialNote.description);
      setPinned(initialNote.pinned);
    } else {
      setTitle('');
      setDescription('');
      setPinned(false);
    }
    setTitleError('');

    const frame = requestAnimationFrame(() => {
      titleInputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen, mode, initialNote]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const words = countWords(description);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError('Please enter a note title.');
      titleInputRef.current?.focus();
      return;
    }
    onSave({
      title: trimmedTitle,
      description: description.trim(),
      pinned,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#1A1429]/40 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-xl rounded-2xl border border-[#E7E2F0] bg-white p-6 shadow-2xl sm:p-7">
        <div className="flex items-center justify-between gap-4 border-b border-[#F2EFF8] pb-4">
          <h2
            id="note-modal-title"
            className="font-display text-xl font-bold text-[#1A1429]"
          >
            {mode === 'create' ? 'Add New Note' : 'Edit Note'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#73698A] transition-colors hover:bg-[#FAF8FD] hover:text-[#1A1429] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
          <div>
            <label
              htmlFor="note-title-input"
              className="block text-sm font-medium text-[#1A1429]"
            >
              Title
            </label>
            <input
              ref={titleInputRef}
              id="note-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (titleError) setTitleError('');
              }}
              placeholder="Give your note a clear title..."
              maxLength={120}
              className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-[#1A1429] placeholder:text-[#9890AD] transition-colors focus:outline-none focus:ring-2 ${
                titleError
                  ? 'border-[#DC2626] focus:ring-[#DC2626]/25'
                  : 'border-[#DFD8EC] focus:border-[#6D28D9] focus:ring-[#6D28D9]/20'
              }`}
            />
            {titleError && (
              <p className="mt-1.5 text-xs font-medium text-[#DC2626]" role="alert">
                {titleError}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="note-description-input"
                className="block text-sm font-medium text-[#1A1429]"
              >
                Description
              </label>
              <span className="font-mono text-xs text-[#73698A] tabular-nums">
                {words} {words === 1 ? 'word' : 'words'}
              </span>
            </div>
            <textarea
              id="note-description-input"
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write your thoughts, checklist, or details here..."
              className="mt-1.5 w-full resize-y rounded-xl border border-[#DFD8EC] bg-white px-4 py-3 text-sm leading-relaxed text-[#1A1429] placeholder:text-[#9890AD] transition-colors focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setPinned((prev) => !prev)}
              aria-pressed={pinned}
              className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] whitespace-nowrap shrink-0 ${
                pinned
                  ? 'border-[#C4B5FD] bg-[#F3EEFC] text-[#5B21B6]'
                  : 'border-[#E7E2F0] bg-white text-[#524966] hover:bg-[#FAF8FD]'
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>{pinned ? 'Pinned to top' : 'Pin note'}</span>
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#E7E2F0] bg-white px-4 py-2 text-sm font-medium text-[#524966] transition-colors hover:bg-[#FAF8FD] hover:text-[#1A1429] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#6D28D9] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
              >
                {mode === 'create' ? 'Save Note' : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
