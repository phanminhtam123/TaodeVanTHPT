import { saveAs } from 'file-saver';
import { ExamDocument } from '../types/exam';

export function countVietnameseWords(paragraphs: string[]): number {
  const joined = paragraphs.join(' ').trim();
  if (!joined) return 0;
  return joined.split(/\s+/).filter(Boolean).length;
}

const STORAGE_KEY = 'vande_kntt_saved_exams_v1';
const ACTIVE_DRAFT_KEY = 'vande_kntt_active_draft_v1';

export function loadActiveDraft(): ExamDocument | null {
  try {
    const raw = localStorage.getItem(ACTIVE_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.reading && parsed.writing && parsed.answers) {
      return parsed as ExamDocument;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveActiveDraft(exam: ExamDocument): void {
  try {
    localStorage.setItem(ACTIVE_DRAFT_KEY, JSON.stringify(exam));
  } catch {
    // Ignore quota errors
  }
}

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

export function importExamsToStorage(incoming: ExamDocument[]): ExamDocument[] {
  const current = loadSavedExams();
  const map = new Map<string, ExamDocument>();
  current.forEach((item) => map.set(item.id, item));
  incoming.forEach((item) => {
    if (item && item.id && item.reading && item.writing && item.answers) {
      map.set(item.id, item);
    }
  });
  const merged = Array.from(map.values()).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore
  }
  return merged;
}

export function exportSavedExamsAsJson(exams: ExamDocument[], currentExam: ExamDocument): void {
  const list = exams.length > 0 ? exams : [currentExam];
  const blob = new Blob([JSON.stringify(list, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const dateStr = new Date().toISOString().slice(0, 10);
  saveAs(blob, `Kho_De_Ngu_Van_THPT_KNTT_${dateStr}.json`);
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
