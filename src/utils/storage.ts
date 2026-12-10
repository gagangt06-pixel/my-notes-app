import { Note } from '../types/note';

export const NOTES_STORAGE_KEY = 'my_notes';

export function loadNotes(): Note[] {
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (item): item is Record<string, unknown> =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as Record<string, unknown>).id === 'string' &&
          typeof (item as Record<string, unknown>).title === 'string'
      )
      .map((item) => {
        const fallbackNow = new Date().toISOString();
        return {
          id: item.id as string,
          title: item.title as string,
          description:
            typeof item.description === 'string' ? item.description : '',
          pinned: Boolean(item.pinned),
          createdAt:
            typeof item.createdAt === 'string' ? item.createdAt : fallbackNow,
          updatedAt:
            typeof item.updatedAt === 'string' ? item.updatedAt : fallbackNow,
        };
      });
  } catch {
    return [];
  }
}

export function saveNotes(notes: Note[]): void {
  try {
    window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function createNoteId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `note_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function formatNoteDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}
