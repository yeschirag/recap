import { create } from 'zustand';

export const useCatalogFilters = create<{
  program: string;
  semester: number;
  selectProgram(value: string): void;
  selectSemester(value: number): void;
}>((set) => ({
  program: 'CSE',
  semester: 1,
  selectProgram: (program) => set({ program }),
  selectSemester: (semester) => set({ semester }),
}));
