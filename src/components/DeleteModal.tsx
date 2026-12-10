import { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Note } from '../types/note';

interface DeleteModalProps {
  note: Note | null;
  onCancel: () => void;
  onConfirm: (noteId: string) => void;
}

export function DeleteModal({ note, onCancel, onConfirm }: DeleteModalProps) {
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!note) return;
    const frame = requestAnimationFrame(() => {
      cancelBtnRef.current?.focus();
    });
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [note, onCancel]);

  if (!note) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      aria-describedby="delete-modal-desc"
    >
      <div
        className="fixed inset-0 bg-[#1A1429]/40 backdrop-blur-[2px] transition-opacity"
        onClick={onCancel}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#E7E2F0] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#DC2626]">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#73698A] transition-colors hover:bg-[#FAF8FD] hover:text-[#1A1429] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <h2
          id="delete-modal-title"
          className="mt-4 font-display text-lg font-bold text-[#1A1429]"
        >
          Delete note?
        </h2>
        <p
          id="delete-modal-desc"
          className="mt-2 text-sm leading-relaxed text-[#524966]"
        >
          Are you sure you want to delete{' '}
          <span className="font-semibold text-[#1A1429]">
            &ldquo;{note.title}&rdquo;
          </span>
          ? This action cannot be undone.
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#E7E2F0] bg-white px-4 py-2 text-sm font-medium text-[#524966] transition-colors hover:bg-[#FAF8FD] hover:text-[#1A1429] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(note.id)}
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#DC2626] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            Delete Note
          </button>
        </div>
      </div>
    </div>
  );
}
