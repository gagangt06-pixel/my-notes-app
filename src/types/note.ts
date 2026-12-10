export interface Note {
  id: string;
  title: string;
  description: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export type NoteFilter = 'all' | 'pinned';
export type NoteSort = 'updated-desc' | 'updated-asc' | 'title-asc';
