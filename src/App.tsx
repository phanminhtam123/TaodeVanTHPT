import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  ChevronDown,
  Download,
  Eye,
  EyeOff,
  FileCheck2,
  FileDown,
  Loader2,
  Printer,
  Wand2,
} from 'lucide-react';
import {
  DocSectionView,
  ExamDocument,
  GenerateExamRequest,
  GradeLevel,
  RegenerateTarget,
  WritingPairing,
} from './types/exam';
import {
  SAMPLE_EXAM_DE_54,
  buildSpecFromSelection,
  getGenreById,
} from './data/knttTemplates';
import { DocumentPreview } from './components/DocumentPreview';
import { GeneratorPanel } from './components/GeneratorPanel';
import { EditorPanel } from './components/EditorPanel';
import { SavedLibraryPanel } from './components/SavedLibraryPanel';
import { QualityCheckBar } from './components/QualityCheckBar';
import { DocxExportMode, exportExamToDocx } from './utils/exportDocx';
import {
  validateCompleteExamDocument,
  validatePreGenerationRequest,
} from './utils/examValidator';
import {
  countVietnameseWords,
  deleteExamFromStorage,
  exportSavedExamsAsJson,
  importExamsToStorage,
  loadActiveDraft,
  loadSavedExams,
  sanitizeExamDocument,
  saveActiveDraft,
  saveExamToStorage,
} from './utils/wordCount';

type LeftMode = 'generate' | 'edit' | 'library';

export default function App() {
  const [exam, setExam] = useState<ExamDocument>(() => loadActiveDraft() ?? SAMPLE_EXAM_DE_54);
  const [leftMode, setLeftMode] = useState<LeftMode>('generate');
  const [activeSection, setActiveSection] = useState<DocSectionView>('all');
  const [showRedGuides, setShowRedGuides] = useState<boolean>(false);
  const [savedExams, setSavedExams] = useState<ExamDocument[]>(() => loadSavedExams());

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStage, setGenerationStage] = useState<string>('');
  const [regeneratingTarget, setRegeneratingTarget] = useState<RegenerateTarget | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportMenuOpen, setExportMenuOpen] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [topicHint, setTopicHint] = useState<string>('');
  const [showCustomPassage, setShowCustomPassage] = useState<boolean>(false);
  const [customPassage, setCustomPassage] = useState<string>('');
  const [customPassageSource, setCustomPassageSource] = useState<string>('');

  const exportMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveActiveDraft(exam);
  }, [exam]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  /** Reads either streaming NDJSON progress lines or a standard JSON response safely */
  async function readApiStreamOrJson<T>(
    response: Response,
    onProgress?: (stage: string) => void
  ): Promise<T> {
    const contentType = (response.headers.get('content-type') || '').toLowerCase();

    if (!response.ok && !contentType.includes('ndjson')) {
      const text = await response.text();
      let serverErrorMsg: string | null = null;
      try {
        const parsedErr = JSON.parse(text);
        if (parsedErr && typeof parsedErr.error === 'string') {
          serverErrorMsg = parsedErr.error;
        }
      } catch {
        // Not a JSON body
      }
      if (serverErrorMsg) {
        throw new Error(serverErrorMsg);
      }
      throw new Error(
        `Kết nối máy chủ bị gián đoạn (${response.status}). Vui lòng thử bấm tạo đề lại.`
      );
    }

    if (contentType.includes('ndjson') && response.body) {
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let finalData: T | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line) continue;
          let msg: { type?: string; stage?: string; data?: T; error?: string };
          try {
            msg = JSON.parse(line);
          } catch {
            continue;
          }
          if (msg.type === 'progress' && msg.stage && onProgress) {
            onProgress(msg.stage);
          } else if (msg.type === 'error') {
            throw new Error(msg.error || 'Không thể tạo nội dung đề thi lúc này.');
          } else if (msg.type === 'result' && msg.data !== undefined) {
            finalData = msg.data;
          }
        }
      }

      if (buffer.trim()) {
        try {
          const msg = JSON.parse(buffer.trim()) as {
            type?: string;
            data?: T;
            error?: string;
          };
          if (msg.type === 'error') {
            throw new Error(msg.error || 'Không thể tạo nội dung đề thi lúc này.');
          }
          if (msg.type === 'result' && msg.data !== undefined) {
            finalData = msg.data;
          }
        } catch (e) {
          if (e instanceof Error && !e.message.includes('JSON')) {
            throw e;
          }
        }
      }

      if (finalData === null) {
        throw new Error('Luồng phản hồi bị ngắt trước khi hoàn tất. Vui lòng thử lại.');
      }
      return finalData;
    }

    const rawText = await response.text();
    try {
      const parsed = JSON.parse(rawText);
      if (parsed?.error) {
        throw new Error(parsed.error);
      }
      return parsed.data as T;
    } catch (e) {
      if (e instanceof Error && !e.message.includes('JSON')) {
        throw e;
      }
      throw new Error(
        'Máy chủ trả về phản hồi không đúng định dạng (có thể do quá thời gian chờ). Vui lòng thử lại.'
      );
    }
  }

  const passageWordCount = useMemo(
    () => countVietnameseWords(exam.reading.passageParagraphs),
    [exam.reading.passageParagraphs]
  );

  const isOverWordLimit = passageWordCount > 1300;

  const validationReport = useMemo(
    () => validateCompleteExamDocument(exam),
    [exam]
  );

  const handleSyncSelectionSpec = (
    nextGrade: GradeLevel,
    nextGenreId: string,
    nextPairing: WritingPairing
  ) => {
    const genre = getGenreById(nextGenreId);
    const nextSpec = buildSpecFromSelection(genre, nextPairing);
    setExam((prev) => ({
      ...prev,
      grade: nextGrade,
      genreId: genre.id,
      writingPairing: nextPairing,
      spec: nextSpec,
      reading: {
        ...prev.reading,
        docHieuEvalCriteria: [...genre.docHieuEvalCriteria],
      },
    }));
  };

  const handleNavJump = (sec: Exclude<DocSectionView, 'all'>) => {
    if (activeSection === 'all') {
      const el = document.getElementById(`sec-${sec}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    setActiveSection(sec);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerate = async (req: GenerateExamRequest) => {
    const preCheckError = validatePreGenerationRequest(req);
    if (preCheckError) {
      setErrorMessage(preCheckError);
      return;
    }

    setIsGenerating(true);
    setGenerationStage('Đang kiểm tra tiêu chí & khởi tạo khung ma trận Bộ GD&ĐT...');
    setErrorMessage(null);
    const genre = getGenreById(req.genreId);
    const nextSpec = buildSpecFromSelection(genre, req.writingPairing);

    try {
      const apiUrl = new URL('api/generate-exam', window.location.href).toString();
      const response = await fetch(apiUrl, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade: req.grade,
          genreLabel: genre.label,
          knttLessonRef: genre.knttLessonRef,
          machNoiDungDoc: nextSpec.machNoiDungDoc,
          nhanBietIndicators: nextSpec.nhanBietIndicators,
          thongHieuIndicators: nextSpec.thongHieuIndicators,
          vanDungIndicators: nextSpec.vanDungIndicators,
          writingPairing: req.writingPairing,
          topicHint: req.topicHint,
          customPassage: req.customPassage,
          customPassageSource: req.customPassageSource,
        }),
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const generated = await readApiStreamOrJson<any>(response, (stage) =>
        setGenerationStage(stage)
      );

      const normalizedQuestions = (generated.questions || []).slice(0, 5).map(
        (
          q: {
            number?: number;
            level?: string;
            points?: string;
            prompt?: string;
            answerLines?: string[];
            scoringSteps?: string[];
          },
          idx: number
        ) => {
          const num = (idx + 1) as 1 | 2 | 3 | 4 | 5;
          const level: 'Nhận biết' | 'Thông hiểu' | 'Vận dụng' =
            num <= 2 ? 'Nhận biết' : num <= 4 ? 'Thông hiểu' : 'Vận dụng';
          const points = num <= 2 ? '0,5' : '1,0';
          return {
            number: num,
            level,
            points,
            prompt: q.prompt || '',
            answerLines: Array.isArray(q.answerLines) ? q.answerLines : [],
            scoringSteps: Array.isArray(q.scoringSteps) ? q.scoringSteps : [],
          };
        }
      );

      const nextExam: ExamDocument = {
        id: `exam-${Date.now()}`,
        updatedAt: new Date().toISOString(),
        departmentName: req.departmentName,
        schoolName: req.schoolName,
        examCode: req.examCode,
        examTitle: req.examTitle,
        subjectName: 'NGỮ VĂN',
        schoolYear: req.schoolYear,
        durationMinutes: req.durationMinutes,
        grade: req.grade,
        genreId: genre.id,
        writingPairing: req.writingPairing,
        spec: nextSpec,
        reading: {
          passageTitle: generated.passageTitle || '',
          passageParagraphs: Array.isArray(generated.passageParagraphs)
            ? generated.passageParagraphs
            : [],
          passageSource: generated.passageSource || '',
          docHieuEvalCriteria: [...genre.docHieuEvalCriteria],
          questions:
            normalizedQuestions.length === 5
              ? normalizedQuestions
              : SAMPLE_EXAM_DE_54.reading.questions,
        },
        writing: {
          question1Lead: generated.question1Lead || '',
          question1Prompt: generated.question1Prompt || '',
          question2Lead: generated.question2Lead || '',
          question2Prompt: generated.question2Prompt || '',
        },
        answers: {
          paragraph: generated.paragraphAnswer,
          essay: generated.essayAnswer,
        },
      };

      const sanitizedExam = sanitizeExamDocument(nextExam);
      setExam(sanitizedExam);
      const updatedSaved = saveExamToStorage(sanitizedExam);
      setSavedExams(updatedSaved);
      showToast('Đã tạo trọn bộ Ma trận, Đặc tả, Đề, Đáp án & Rubric thành công.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Đã xảy ra lỗi khi kết nối máy chủ tạo đề.'
      );
      setLeftMode('generate');
    } finally {
      setIsGenerating(false);
      setGenerationStage('');
    }
  };

  const handleQuickGenerate = async () => {
    if (isGenerating) return;
    await handleGenerate({
      grade: exam.grade,
      genreId: exam.genreId,
      writingPairing: exam.writingPairing,
      examTitle: exam.examTitle,
      examCode: exam.examCode,
      departmentName: exam.departmentName,
      schoolName: exam.schoolName,
      schoolYear: exam.schoolYear,
      durationMinutes: exam.durationMinutes,
      topicHint: topicHint.trim() || undefined,
      customPassage: showCustomPassage ? customPassage.trim() || undefined : undefined,
      customPassageSource: showCustomPassage ? customPassageSource.trim() || undefined : undefined,
    });
  };

  const handleRegenerateSection = async (target: RegenerateTarget) => {
    setRegeneratingTarget(target);
    setGenerationStage('Đang biên soạn lại nội dung mục được chọn...');
    setErrorMessage(null);
    const genre = getGenreById(exam.genreId);

    try {
      const apiUrl = new URL('api/regenerate-section', window.location.href).toString();
      const response = await fetch(apiUrl, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target,
          grade: exam.grade,
          genreLabel: genre.label,
          machNoiDungDoc: exam.spec.machNoiDungDoc,
          nhanBietIndicators: exam.spec.nhanBietIndicators,
          thongHieuIndicators: exam.spec.thongHieuIndicators,
          vanDungIndicators: exam.spec.vanDungIndicators,
          writingPairing: exam.writingPairing,
          currentPassageTitle: exam.reading.passageTitle,
          currentPassageText: exam.reading.passageParagraphs.join('\n\n'),
        }),
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data = await readApiStreamOrJson<any>(response, (stage) => setGenerationStage(stage));
      if (target === 'reading') {
        const normalizedQuestions = (data.questions || []).slice(0, 5).map(
          (
            q: { prompt?: string; answerLines?: string[]; scoringSteps?: string[] },
            idx: number
          ) => {
            const num = (idx + 1) as 1 | 2 | 3 | 4 | 5;
            return {
              number: num,
              level: (num <= 2 ? 'Nhận biết' : num <= 4 ? 'Thông hiểu' : 'Vận dụng') as
                | 'Nhận biết'
                | 'Thông hiểu'
                | 'Vận dụng',
              points: num <= 2 ? '0,5' : '1,0',
              prompt: q.prompt || '',
              answerLines: Array.isArray(q.answerLines) ? q.answerLines : [],
              scoringSteps: Array.isArray(q.scoringSteps) ? q.scoringSteps : [],
            };
          }
        );

        setExam((prev) => ({
          ...prev,
          updatedAt: new Date().toISOString(),
          reading: {
            ...prev.reading,
            passageTitle: data.passageTitle || prev.reading.passageTitle,
            passageParagraphs: Array.isArray(data.passageParagraphs)
              ? data.passageParagraphs
              : prev.reading.passageParagraphs,
            passageSource: data.passageSource || prev.reading.passageSource,
            questions:
              normalizedQuestions.length === 5 ? normalizedQuestions : prev.reading.questions,
          },
        }));
        showToast('Đã thay mới ngữ liệu & 5 câu hỏi Đọc hiểu.');
      } else if (target === 'writing1') {
        setExam((prev) =>
          sanitizeExamDocument({
            ...prev,
            updatedAt: new Date().toISOString(),
            writing: {
              ...prev.writing,
              question1Lead: data.question1Lead || '',
              question1Prompt: data.question1Prompt || prev.writing.question1Prompt,
            },
            answers: {
              ...prev.answers,
              paragraph: data.paragraphAnswer || prev.answers.paragraph,
            },
          })
        );
        showToast('Đã tạo mới Câu 1 phần Viết (200 chữ) và đáp án.');
      } else {
        setExam((prev) =>
          sanitizeExamDocument({
            ...prev,
            updatedAt: new Date().toISOString(),
            writing: {
              ...prev.writing,
              question2Lead: data.question2Lead || '',
              question2Prompt: data.question2Prompt || prev.writing.question2Prompt,
            },
            answers: {
              ...prev.answers,
              essay: data.essayAnswer || prev.answers.essay,
            },
          })
        );
        showToast('Đã tạo mới Câu 2 phần Viết (600 chữ) và đáp án.');
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Không thể tạo lại nội dung lúc này.'
      );
      setLeftMode('generate');
    } finally {
      setRegeneratingTarget(null);
      setGenerationStage('');
    }
  };

  const handleExport = async (mode: DocxExportMode) => {
    setIsExporting(true);
    setExportMenuOpen(false);
    try {
      await exportExamToDocx(exam, mode);
      const label =
        mode === 'exam_only'
          ? 'Đề kiểm tra học sinh (.docx)'
          : mode === 'answers_only'
            ? 'Đáp án & Rubric (.docx)'
            : 'Trọn bộ Ma trận – Đề – Đáp án – Rubric (.docx)';
      showToast(`Đã xuất file ${label} chuẩn thể thức Nghị định 30.`);
    } catch {
      showToast('Có lỗi khi tạo file Word. Vui lòng thử lại.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleSaveCurrent = () => {
    const next = saveExamToStorage(exam);
    setSavedExams(next);
    showToast('Đã lưu bộ đề vào kho cá nhân trên trình duyệt.');
  };

  const handleDeleteExam = (id: string) => {
    const next = deleteExamFromStorage(id);
    setSavedExams(next);
    showToast('Đã xóa đề khỏi kho lưu trữ.');
  };

  const handleLoadSampleDe54 = () => {
    setExam({ ...SAMPLE_EXAM_DE_54, updatedAt: new Date().toISOString() });
    showToast('Đã khôi phục mẫu Đề 54 chuẩn Bộ GD&ĐT.');
  };

  const sectionTabs: { id: DocSectionView; label: string }[] = [
    { id: 'all', label: 'Toàn bộ (I–V)' },
    { id: 'matrix', label: 'I. Ma trận' },
    { id: 'spec', label: 'II. Đặc tả' },
    { id: 'exam', label: 'III. Đề thi' },
    { id: 'answers', label: 'IV. Đáp án' },
    { id: 'rubric', label: 'V. Rubric' },
  ];

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#161C24]">
      {/* Top Bar Contract: Strict 3 zones, 1 row, gap-8 */}
      <header className="no-print sticky top-0 z-30 border-b border-[#E2E6EC] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-[1520px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single text wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('all');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg font-bold tracking-tight text-[#161C24] whitespace-nowrap shrink-0"
          >
            Soạn Đề Ngữ Văn
          </a>

          {/* Zone 2: 5 concise single-line section links */}
          <nav
            aria-label="Điều hướng các mục đề thi"
            className="hidden items-center gap-6 text-sm font-medium text-[#475569] md:flex"
          >
            {(
              [
                { id: 'matrix', label: 'I. Ma trận' },
                { id: 'spec', label: 'II. Đặc tả' },
                { id: 'exam', label: 'III. Đề thi' },
                { id: 'answers', label: 'IV. Đáp án' },
                { id: 'rubric', label: 'V. Rubric' },
              ] as { id: Exclude<DocSectionView, 'all'>; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavJump(item.id)}
                className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  activeSection === item.id
                    ? 'border-[#9B1C2E] text-[#161C24]'
                    : 'border-transparent hover:border-[#CBD5E1] hover:text-[#161C24]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Quick Generate + Export Actions */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleQuickGenerate}
              className="inline-flex items-center gap-2 rounded-lg border border-[#161C24] bg-[#161C24] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2C3644] disabled:cursor-not-allowed disabled:opacity-65 whitespace-nowrap shrink-0"
            >
              {isGenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Wand2 className="h-3.5 w-3.5" />
              )}
              <span>{isGenerating ? 'Đang tạo đề...' : 'Tạo đề'}</span>
            </button>

            <div className="relative shrink-0" ref={exportMenuRef}>
              <button
                type="button"
                disabled={isExporting}
                onClick={() => setExportMenuOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#9B1C2E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7F1524] disabled:opacity-65 whitespace-nowrap shrink-0"
              >
                {isExporting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FileDown className="h-3.5 w-3.5" />
                )}
                <span>Xuất Word TT30</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-85" />
              </button>

            {exportMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-lg border border-[#E2E6EC] bg-white p-1.5 shadow-lg">
                <button
                  type="button"
                  onClick={() => handleExport('full')}
                  className="flex w-full items-start gap-2.5 rounded-md px-3 py-2.5 text-left transition-colors hover:bg-[#F6F7F9]"
                >
                  <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9B1C2E]" />
                  <div>
                    <div className="text-xs font-semibold text-[#161C24]">
                      Trọn bộ hồ sơ (Mục I – V)
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#64748B]">
                      Ma trận, Đặc tả, Đề, Đáp án (dọc) & Rubric (ngang) chuẩn NĐ30
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('exam_only')}
                  className="flex w-full items-start gap-2.5 rounded-md px-3 py-2.5 text-left transition-colors hover:bg-[#F6F7F9]"
                >
                  <Download className="mt-0.5 h-4 w-4 shrink-0 text-[#334155]" />
                  <div>
                    <div className="text-xs font-semibold text-[#161C24]">
                      Riêng Đề thi phát học sinh
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#64748B]">
                      Có tiêu đề Sở/Trường, thời gian {exam.durationMinutes} phút, sạch đáp án
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('answers_only')}
                  className="flex w-full items-start gap-2.5 rounded-md px-3 py-2.5 text-left transition-colors hover:bg-[#F6F7F9]"
                >
                  <Download className="mt-0.5 h-4 w-4 shrink-0 text-[#334155]" />
                  <div>
                    <div className="text-xs font-semibold text-[#161C24]">
                      Riêng Đáp án & Rubric chấm
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#64748B]">
                      Gồm mục IV (Hướng dẫn chấm) và mục V (Rubric khổ ngang)
                    </div>
                  </div>
                </button>
              </div>
            )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Two-Zone Workspace (1440px Desktop Baseline) */}
      <main id="top" className="mx-auto flex max-w-[1520px] flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start lg:px-8">
        {/* Left Zone: Control & Authoring Deck */}
        <aside className="no-print w-full shrink-0 lg:sticky lg:top-22 lg:w-[390px] xl:w-[410px]">
          <div className="rounded-xl border border-[#E2E6EC] bg-white p-5">
            <div className="mb-4">
              <h1 className="font-display text-lg font-semibold leading-snug text-[#161C24]">
                Biên soạn đề Ngữ văn THPT
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                Bám sát cấu trúc TN.THPT mới nhất của Bộ GD&ĐT và bộ SGK Kết nối tri thức với cuộc
                sống (KNTT).
              </p>
            </div>

            {/* Mode switcher inside Authoring Deck */}
            <div className="mb-5 grid grid-cols-3 gap-1 rounded-lg bg-[#EDF1F5] p-1">
              {(
                [
                  { id: 'generate', label: 'Tạo đề AI' },
                  { id: 'edit', label: 'Chỉnh sửa' },
                  { id: 'library', label: `Kho đề (${savedExams.length})` },
                ] as { id: LeftMode; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLeftMode(tab.id)}
                  className={`rounded-md py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    leftMode === tab.id
                      ? 'bg-white text-[#161C24] shadow-xs'
                      : 'text-[#475569] hover:text-[#161C24]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="max-h-[calc(100vh-250px)] overflow-y-auto pr-1">
              {leftMode === 'generate' && (
                <GeneratorPanel
                  exam={exam}
                  isGenerating={isGenerating}
                  errorMessage={errorMessage}
                  topicHint={topicHint}
                  showCustomPassage={showCustomPassage}
                  customPassage={customPassage}
                  customPassageSource={customPassageSource}
                  onChangeTopicHint={setTopicHint}
                  onToggleCustomPassage={() => setShowCustomPassage((v) => !v)}
                  onChangeCustomPassage={setCustomPassage}
                  onChangeCustomPassageSource={setCustomPassageSource}
                  onGenerate={handleGenerate}
                  onSyncAdminFields={(patch) => setExam((prev) => ({ ...prev, ...patch }))}
                  onSyncSelectionSpec={handleSyncSelectionSpec}
                />
              )}

              {leftMode === 'edit' && (
                <EditorPanel
                  exam={exam}
                  regeneratingTarget={regeneratingTarget}
                  onChange={(next) => setExam(next)}
                  onRegenerateSection={handleRegenerateSection}
                />
              )}

              {leftMode === 'library' && (
                <SavedLibraryPanel
                  currentExam={exam}
                  savedExams={savedExams}
                  onSaveCurrent={handleSaveCurrent}
                  onLoadExam={(loaded) => {
                    setExam(loaded);
                    showToast(`Đã mở ${loaded.examCode || 'đề thi'}.`);
                  }}
                  onDeleteExam={handleDeleteExam}
                  onLoadSampleDe54={handleLoadSampleDe54}
                  onExportJsonBackup={() => {
                    exportSavedExamsAsJson(savedExams, exam);
                    showToast('Đã xuất tệp sao lưu kho đề (.json) về máy.');
                  }}
                  onImportJsonBackup={(incoming) => {
                    const merged = importExamsToStorage(incoming);
                    setSavedExams(merged);
                    if (incoming[0]) {
                      setExam(incoming[0]);
                    }
                    showToast(`Đã nhập và lưu trữ ${incoming.length} bộ đề vào Kho.`);
                  }}
                />
              )}
            </div>
          </div>
        </aside>

        {/* Right Zone: Authentic A4 Document Stage */}
        <section className="min-w-0 flex-1">
          {/* Document Workspace Toolbar (Clean, Zero Pills) */}
          <div className="no-print mb-4 flex flex-col gap-3 border-b border-[#E2E6EC] pb-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Section view filter */}
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#E9EEF4] p-1">
              {sectionTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSection(tab.id)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeSection === tab.id
                      ? 'bg-white text-[#161C24] shadow-xs'
                      : 'text-[#475569] hover:text-[#161C24]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Utility Controls */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={handleSaveCurrent}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#161C24] bg-[#161C24] px-3 py-1.5 font-semibold text-white transition-colors hover:bg-[#2C3644] whitespace-nowrap"
              >
                <BookmarkPlus className="h-3.5 w-3.5" />
                <span>Lưu trữ đề</span>
              </button>

              <button
                type="button"
                onClick={() => setShowRedGuides((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#D4DCE6] bg-white px-2.5 py-1.5 font-medium text-[#334155] transition-colors hover:border-[#9B1C2E] hover:text-[#9B1C2E] whitespace-nowrap"
              >
                {showRedGuides ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>{showRedGuides ? 'Ẩn chỉ dẫn đỏ' : 'Hiện chỉ dẫn mẫu'}</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#D4DCE6] bg-white px-2.5 py-1.5 font-medium text-[#334155] transition-colors hover:border-[#161C24] hover:text-[#161C24] whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>In / PDF</span>
              </button>
            </div>
          </div>

          {/* Quiet Unboxed Inline Metadata Line (Zero Pill Discipline) */}
          <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#475569]">
            <div className="flex flex-wrap items-center gap-2 tabular-nums">
              <span className="font-semibold text-[#161C24]">
                {exam.examCode || 'Chưa đặt mã đề'}
              </span>
              <span aria-hidden="true">·</span>
              <span>Ngữ văn {exam.grade} (KNTT)</span>
              <span aria-hidden="true">·</span>
              <span>Tổng 10,0 điểm (7 câu)</span>
              <span aria-hidden="true">·</span>
              <span className={isOverWordLimit ? 'font-semibold text-[#9B1C2E]' : 'text-[#166534]'}>
                Độ dài ngữ liệu: {passageWordCount}/1300 chữ
                {isOverWordLimit ? ' (Vượt giới hạn 1300 chữ)' : ' (Đạt chuẩn)'}
              </span>
            </div>
            <div className="text-[11px] text-[#64748B]">
              Thể thức Word NĐ30: Times New Roman 13pt · Lề 2–2–3–1,5cm
            </div>
          </div>

          {/* Real-time 9-Criteria Compliance Bar */}
          <QualityCheckBar report={validationReport} />

          {/* Loading overlay banner when generating */}
          {(isGenerating || regeneratingTarget !== null) && (
            <div className="no-print mb-5 flex items-center gap-3 rounded-lg border border-[#E2E6EC] bg-white px-4 py-3 text-xs text-[#334155]">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#9B1C2E]" />
              <span>
                {generationStage ||
                  (isGenerating
                    ? 'Hệ thống đang tuyển chọn ngữ liệu ngoài SGK và biên soạn trọn bộ 5 phần (Ma trận, Đặc tả, Đề kiểm tra, Đáp án, Rubric)...'
                    : 'Đang biên soạn lại nội dung mục được chọn theo đúng khung chuẩn Bộ GD&ĐT...')}
              </span>
            </div>
          )}

          {/* Authentic A4 Preview Canvas */}
          <DocumentPreview
            exam={exam}
            activeSection={activeSection}
            showRedGuides={showRedGuides}
          />
        </section>
      </main>

      {/* Subtle Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          className="no-print fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-lg bg-[#161C24] px-4 py-3 text-xs font-medium text-white shadow-lg"
        >
          <Check className="h-4 w-4 text-[#4ADE80]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
