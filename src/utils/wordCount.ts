import { saveAs } from 'file-saver';
import { ExamDocument } from '../types/exam';

export function countVietnameseWords(paragraphs: string[]): number {
  const joined = paragraphs.join(' ').trim();
  if (!joined) return 0;
  return joined.split(/\s+/).filter(Boolean).length;
}

const STORAGE_KEY = 'vande_kntt_saved_exams_v1';
const ACTIVE_DRAFT_KEY = 'vande_kntt_active_draft_v1';

export function dedupeWritingPrompt(rawPrompt: string, kind: 'paragraph' | 'essay'): string {
  const isPara = kind === 'paragraph';
  const unit = isPara ? 'đoạn văn' : 'bài văn';
  const wordLimit = isPara ? '200 chữ' : '600 chữ';
  const defaultPrefix = `Viết ${unit} nghị luận (khoảng ${wordLimit})`;

  let text = (rawPrompt || '').trim();
  if (!text) {
    return isPara
      ? `${defaultPrefix} phân tích một nét đặc sắc về nội dung hoặc nghệ thuật của văn bản đọc hiểu ở phần I.`
      : `${defaultPrefix} trình bày suy nghĩ của anh/chị về một vấn đề có ý nghĩa đối với tuổi trẻ hiện nay.`;
  }

  const prefixPattern = isPara
    ? /^(?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?đoạn\s+văn(?:\s+nghị\s+luận)?(?:\s+(?:văn\s+học|xã\s+hội))?(?:\s*\(\s*khoảng\s*200\s*chữ\s*\))?[\s,:;.-]*/i
    : /^(?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?bài\s+văn(?:\s+nghị\s+luận)?(?:\s+(?:văn\s+học|xã\s+hội))?(?:\s*\(\s*khoảng\s*600\s*chữ\s*\))?[\s,:;.-]*/i;

  const anywhereCommandPattern = isPara
    ? /(?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?đoạn\s+văn(?:\s+nghị\s+luận)?/i
    : /(?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?bài\s+văn(?:\s+nghị\s+luận)?/i;

  let match = text.match(prefixPattern);
  while (match && match[0].length < text.length) {
    const remainder = text.slice(match[0].length).trim();
    if (anywhereCommandPattern.test(remainder)) {
      text = remainder.charAt(0).toUpperCase() + remainder.slice(1);
      match = text.match(prefixPattern);
    } else {
      break;
    }
  }

  const repeatedMidPattern = isPara
    ? /((?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?đoạn\s+văn(?:\s+nghị\s+luận)?(?:\s+(?:văn\s+học|xã\s+hội))?(?:\s*\(\s*khoảng\s*200\s*chữ\s*\))?)[\s,:;.-]+(?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?đoạn\s+văn(?:\s+nghị\s+luận)?(?:\s+(?:văn\s+học|xã\s+hội))?(?:\s*\(\s*khoảng\s*200\s*chữ\s*\))?/gi
    : /((?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?bài\s+văn(?:\s+nghị\s+luận)?(?:\s+(?:văn\s+học|xã\s+hội))?(?:\s*\(\s*khoảng\s*600\s*chữ\s*\))?)[\s,:;.-]+(?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?bài\s+văn(?:\s+nghị\s+luận)?(?:\s+(?:văn\s+học|xã\s+hội))?(?:\s*\(\s*khoảng\s*600\s*chữ\s*\))?/gi;
  text = text.replace(repeatedMidPattern, '$1');

  if (!text.toLowerCase().includes(wordLimit)) {
    const insertRegex = isPara
      ? /((?:viết\s+(?:một\s+)?đoạn\s+văn(?:\s+nghị\s+luận)?(?:\s+(?:văn\s+học|xã\s+hội))?))/i
      : /((?:viết\s+(?:một\s+)?bài\s+văn(?:\s+nghị\s+luận)?(?:\s+(?:văn\s+học|xã\s+hội))?))/i;
    if (insertRegex.test(text)) {
      text = text.replace(insertRegex, `$1 (khoảng ${wordLimit})`);
    } else {
      text = `${defaultPrefix} ${text.charAt(0).toLowerCase()}${text.slice(1)}`;
    }
  }

  const dupLimitRegex = isPara
    ? /(\(\s*khoảng\s*200\s*chữ\s*\))(?:\s*\(\s*khoảng\s*200\s*chữ\s*\))+/gi
    : /(\(\s*khoảng\s*600\s*chữ\s*\))(?:\s*\(\s*khoảng\s*600\s*chữ\s*\))+/gi;
  text = text.replace(dupLimitRegex, '$1');

  return text.trim();
}

export function normalizeWritingLeadAndPrompt(
  rawLead: string,
  rawPrompt: string,
  kind: 'paragraph' | 'essay'
): { lead: string; prompt: string } {
  let lead = (rawLead || '').trim();
  let prompt = (rawPrompt || '').trim();

  const commandPattern =
    /(?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?(?:đoạn\s+văn|bài\s+văn)|khoảng\s*(?:200|600)\s*chữ/i;

  if (lead) {
    const normLead = lead.toLowerCase().replace(/[\s.,:;!?-]+$/g, '');
    const normPrompt = prompt.toLowerCase();

    if (normPrompt.includes(normLead)) {
      lead = '';
    } else if (commandPattern.test(lead)) {
      // Split lead into sentences and remove any sentence that is actually a writing command
      const sentences = lead
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      const nonCommandSentences: string[] = [];
      const extractedCommands: string[] = [];

      for (const s of sentences) {
        if (commandPattern.test(s)) {
          extractedCommands.push(s);
        } else {
          nonCommandSentences.push(s);
        }
      }

      lead = nonCommandSentences.join(' ').trim();
      if (!prompt && extractedCommands.length > 0) {
        prompt = extractedCommands.join(' ').trim();
      } else if (extractedCommands.length > 0 && !commandPattern.test(prompt)) {
        prompt = `${extractedCommands.join(' ').trim()} ${prompt}`.trim();
      }
    }
  }

  return {
    lead,
    prompt: dedupeWritingPrompt(prompt, kind),
  };
}

export function sanitizeExamDocument(exam: ExamDocument): ExamDocument {
  if (!exam || !exam.writing || !exam.answers) return exam;

  const q1 = normalizeWritingLeadAndPrompt(
    exam.writing.question1Lead,
    exam.writing.question1Prompt,
    'paragraph'
  );
  const q2 = normalizeWritingLeadAndPrompt(
    exam.writing.question2Lead,
    exam.writing.question2Prompt,
    'essay'
  );

  return {
    ...exam,
    writing: {
      ...exam.writing,
      question1Lead: q1.lead,
      question1Prompt: q1.prompt,
      question2Lead: q2.lead,
      question2Prompt: q2.prompt,
    },
    answers: {
      ...exam.answers,
      paragraph: exam.answers.paragraph
        ? {
            ...exam.answers.paragraph,
            titleSummary: dedupeWritingPrompt(
              exam.answers.paragraph.titleSummary,
              'paragraph'
            ),
          }
        : exam.answers.paragraph,
      essay: exam.answers.essay
        ? {
            ...exam.answers.essay,
            titleSummary: dedupeWritingPrompt(exam.answers.essay.titleSummary, 'essay'),
          }
        : exam.answers.essay,
    },
  };
}

export function loadActiveDraft(): ExamDocument | null {
  try {
    const raw = localStorage.getItem(ACTIVE_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.reading && parsed.writing && parsed.answers) {
      return sanitizeExamDocument(parsed as ExamDocument);
    }
    return null;
  } catch {
    return null;
  }
}

export function saveActiveDraft(exam: ExamDocument): void {
  try {
    localStorage.setItem(ACTIVE_DRAFT_KEY, JSON.stringify(sanitizeExamDocument(exam)));
  } catch {
    // Ignore quota errors
  }
}

export function loadSavedExams(): ExamDocument[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((item) => sanitizeExamDocument(item)) : [];
  } catch {
    return [];
  }
}

export function saveExamToStorage(exam: ExamDocument): ExamDocument[] {
  const list = loadSavedExams();
  const updatedExam: ExamDocument = sanitizeExamDocument({
    ...exam,
    updatedAt: new Date().toISOString(),
  });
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
      map.set(item.id, sanitizeExamDocument(item));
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
