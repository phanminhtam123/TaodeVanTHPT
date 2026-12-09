import { ExamDocument } from '../types/exam';

export function countVietnameseWords(paragraphs: string[]): number {
  const joined = paragraphs.join(' ').trim();
  if (!joined) return 0;
  return joined.split(/\s+/).filter(Boolean).length;
}

const STORAGE_KEY = 'vande_kntt_saved_exams_v1';

export function loadSavedExams(): ExamDocument[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveExamToStorage(exam: ExamDocument): ExamDocument[] {
  const list = loadSavedExams();
  const updatedExam: ExamDocument = {
    ...exam,
    updatedAt: new Date().toISOString(),
  };
  const existingIdx = list.findIndex((item) => item.id === updatedExam.id);
  const nextList =
    existingIdx >= 0
      ? list.map((item, idx) => (idx === existingIdx ? updatedExam : item))
      : [updatedExam, ...list];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return nextList;
}

export function deleteExamFromStorage(id: string): ExamDocument[] {
  const list = loadSavedExams().filter((item) => item.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore
  }
  return list;
}
