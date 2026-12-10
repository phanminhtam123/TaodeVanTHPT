import React, { useMemo, useState } from 'react';
import {
  Loader2,
  Wand2,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import {
  ExamDocument,
  ExamPipelineState,
  GenerateExamRequest,
  GradeLevel,
  PipelineStageId,
  WritingPairing,
} from '../types/exam';
import { getGenresByGrade } from '../data/knttTemplates';
import { PIPELINE_STAGE_ORDER, countVietnameseWords } from '../utils/wordCount';

interface GeneratorPanelProps {
  exam: ExamDocument;
  pipelineState: ExamPipelineState | null;
  isGenerating: boolean;
  errorMessage: string | null;
  topicHint: string;
  passageWordCount: number;
  showCustomPassage: boolean;
  customPassage: string;
  customPassageSource: string;
  onChangeTopicHint: (val: string) => void;
  onChangePassageWordCount: (val: number) => void;
  onToggleCustomPassage: () => void;
  onChangeCustomPassage: (val: string) => void;
  onChangeCustomPassageSource: (val: string) => void;
  onGenerate: (req: GenerateExamRequest) => Promise<void>;
  onRetryAndContinue: (startFromStage: PipelineStageId) => Promise<void>;
  onSyncAdminFields: (patch: Partial<ExamDocument>) => void;
  onSyncSelectionSpec: (grade: GradeLevel, genreId: string, pairing: WritingPairing) => void;
}

const PASSAGE_WORD_PRESETS = [
  { label: 'Ngắn', sub: '~300 chữ', value: 300 },
  { label: 'Vừa', sub: '~600 chữ', value: 600 },
  { label: 'Dài', sub: '~900 chữ', value: 900 },
  { label: 'Rất dài', sub: '~1150 chữ', value: 1150 },
];

export const GeneratorPanel: React.FC<GeneratorPanelProps> = ({
  exam,
  pipelineState,
  isGenerating,
  errorMessage,
  topicHint,
  passageWordCount,
  showCustomPassage,
  customPassage,
  customPassageSource,
  onChangeTopicHint,
  onChangePassageWordCount,
  onToggleCustomPassage,
  onChangeCustomPassage,
  onChangeCustomPassageSource,
  onGenerate,
  onRetryAndContinue,
  onSyncAdminFields,
  onSyncSelectionSpec,
}) => {
  const [showAdminConfig, setShowAdminConfig] = useState<boolean>(false);
  const [showPreCheckDetails, setShowPreCheckDetails] = useState<boolean>(false);

  const grade = exam.grade;
  const writingPairing = exam.writingPairing;
  const genres = getGenresByGrade(grade);
  const selectedGenre = genres.find((g) => g.id === exam.genreId) ?? genres[0];

  const customPassageWords = useMemo(() => {
    if (!showCustomPassage || !customPassage.trim()) return 0;
    return countVietnameseWords([customPassage.trim()]);
  }, [showCustomPassage, customPassage]);

  const customPassageInvalid =
    showCustomPassage &&
    customPassage.trim().length > 0 &&
    (customPassageWords < 50 || customPassageWords > 1300);

  const resumeStageId: PipelineStageId | null = useMemo(() => {
    if (!pipelineState || !pipelineState.isActive || pipelineState.isCompletedAll) return null;
    for (const id of PIPELINE_STAGE_ORDER) {
      const st = pipelineState.stages[id];
      if (st && (st.status === 'error' || st.status === 'pending')) {
        return id;
      }
    }
    return null;
  }, [pipelineState]);

  const handleGradeChange = (nextGrade: GradeLevel) => {
    const nextGenres = getGenresByGrade(nextGrade);
    if (nextGenres.length > 0) {
      onSyncSelectionSpec(nextGrade, nextGenres[0].id, writingPairing);
    }
  };

  const handleGenreChange = (nextGenreId: string) => {
    onSyncSelectionSpec(grade, nextGenreId, writingPairing);
  };

  const handlePairingChange = (nextPairing: WritingPairing) => {
    onSyncSelectionSpec(grade, selectedGenre.id, nextPairing);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clampedWords = Math.min(1300, Math.max(100, Math.round(passageWordCount || 600)));
    await onGenerate({
      grade,
      genreId: selectedGenre.id,
      writingPairing,
      examTitle: exam.examTitle,
      examCode: exam.examCode,
      departmentName: exam.departmentName,
      schoolName: exam.schoolName,
      schoolYear: exam.schoolYear,
      durationMinutes: exam.durationMinutes,
      topicHint: topicHint.trim() || undefined,
      passageWordCount: clampedWords,
      customPassage: showCustomPassage ? customPassage.trim() || undefined : undefined,
      customPassageSource: showCustomPassage ? customPassageSource.trim() || undefined : undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Grade selector */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
          Khối lớp (Bộ SGK Kết nối tri thức)
        </label>
        <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-[#EDF1F5] p-1">
          {(['12', '11', '10'] as GradeLevel[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => handleGradeChange(g)}
              className={`rounded-md py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                grade === g
                  ? 'bg-white text-[#9B1C2E] shadow-xs'
                  : 'text-[#475569] hover:text-[#161C24]'
              }`}
            >
              Ngữ văn {g}
            </button>
          ))}
        </div>
      </div>

      {/* Genre selector */}
      <div>
        <label htmlFor="genre-select" className="mb-1.5 block text-xs font-semibold text-[#334155]">
          Thể loại văn bản Đọc hiểu (ngoài SGK)
        </label>
        <select
          id="genre-select"
          value={selectedGenre.id}
          onChange={(e) => handleGenreChange(e.target.value)}
          className="w-full rounded-lg border border-[#D4DCE6] bg-white px-3 py-2.5 text-sm text-[#161C24] focus:border-[#9B1C2E] focus:outline-none focus:ring-2 focus:ring-[#9B1C2E]/15"
        >
          {genres.map((g) => (
            <option key={g.id} value={g.id}>
              {g.label}
            </option>
          ))}
        </select>
        <p className="mt-1.5 text-xs text-[#64748B]">{selectedGenre.knttLessonRef}</p>
      </div>

      {/* Passage Word Count Selector */}
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="passage-word-count" className="text-xs font-semibold text-[#334155]">
            Số lượng từ văn bản Đọc hiểu
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id="passage-word-count"
              type="number"
              min={100}
              max={1300}
              step={50}
              value={passageWordCount}
              onChange={(e) => {
                const parsed = Number(e.target.value);
                if (Number.isFinite(parsed)) {
                  onChangePassageWordCount(parsed);
                }
              }}
              onBlur={() => {
                const clamped = Math.min(1300, Math.max(100, Math.round(passageWordCount || 600)));
                onChangePassageWordCount(clamped);
              }}
              className="w-20 rounded-md border border-[#D4DCE6] bg-white px-2 py-1 text-right text-xs font-semibold tabular-nums text-[#161C24] focus:border-[#9B1C2E] focus:outline-none focus:ring-2 focus:ring-[#9B1C2E]/15"
            />
            <span className="text-xs font-medium text-[#475569]">chữ</span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#EDF1F5] p-1">
          {PASSAGE_WORD_PRESETS.map((preset) => {
            const isActive = Math.abs(passageWordCount - preset.value) <= 50;
            return (
              <button
                key={preset.value}
                type="button"
                onClick={() => onChangePassageWordCount(preset.value)}
                className={`rounded-md px-1 py-1.5 text-center transition-colors ${
                  isActive
                    ? 'bg-white text-[#9B1C2E] shadow-xs'
                    : 'text-[#475569] hover:text-[#161C24]'
                }`}
              >
                <div className="text-[11px] font-semibold leading-tight">{preset.label}</div>
                <div className="mt-0.5 text-[10px] tabular-nums opacity-80">{preset.sub}</div>
              </button>
            );
          })}
        </div>

        <input
          type="range"
          min={100}
          max={1300}
          step={50}
          value={Math.min(1300, Math.max(100, passageWordCount || 600))}
          onChange={(e) => onChangePassageWordCount(Number(e.target.value))}
          aria-label="Chọn số lượng từ mục tiêu cho văn bản đọc hiểu"
          className="mt-2 h-1.5 w-full cursor-pointer accent-[#9B1C2E]"
        />

        <div className="mt-1 flex items-center justify-between text-[11px] text-[#64748B] tabular-nums">
          <span>
            {showCustomPassage && customPassage.trim().length > 0
              ? 'Đang ưu tiên ngữ liệu riêng giáo viên nhập'
              : `Mục tiêu: ~${Math.min(1300, Math.max(100, Math.round(passageWordCount || 600)))} chữ (tối đa 1300 chữ)`}
          </span>
          <span>100 – 1300</span>
        </div>
      </div>

      {/* Writing pairing */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
          Cấu trúc Phần II. Viết (6,0 điểm)
        </label>
        <div className="space-y-2">
          <label
            className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition-colors ${
              writingPairing === 'nlvh_2_nlxh_4'
                ? 'border-[#9B1C2E] bg-[#FDF6F7]'
                : 'border-[#E2E6EC] bg-white hover:border-[#CBD5E1]'
            }`}
          >
            <input
              type="radio"
              name="writingPairing"
              value="nlvh_2_nlxh_4"
              checked={writingPairing === 'nlvh_2_nlxh_4'}
              onChange={() => handlePairingChange('nlvh_2_nlxh_4')}
              className="mt-0.5 accent-[#9B1C2E]"
            />
            <div className="text-xs leading-relaxed">
              <div className="font-semibold text-[#161C24]">
                Chuẩn theo mẫu Đề 54 (Khuyên dùng)
              </div>
              <div className="text-[#475569]">
                Câu 1: Đoạn NLVH 200 chữ (2,0đ) · Câu 2: Bài NLXH 600 chữ (4,0đ)
              </div>
            </div>
          </label>

          <label
            className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition-colors ${
              writingPairing === 'nlxh_2_nlvh_4'
                ? 'border-[#9B1C2E] bg-[#FDF6F7]'
                : 'border-[#E2E6EC] bg-white hover:border-[#CBD5E1]'
            }`}
          >
            <input
              type="radio"
              name="writingPairing"
              value="nlxh_2_nlvh_4"
              checked={writingPairing === 'nlxh_2_nlvh_4'}
              onChange={() => handlePairingChange('nlxh_2_nlvh_4')}
              className="mt-0.5 accent-[#9B1C2E]"
            />
            <div className="text-xs leading-relaxed">
              <div className="font-semibold text-[#161C24]">Cấu trúc đảo linh hoạt (Bộ GD&ĐT)</div>
              <div className="text-[#475569]">
                Câu 1: Đoạn NLXH 200 chữ (2,0đ) · Câu 2: Bài NLVH 600 chữ (4,0đ)
              </div>
            </div>
          </label>
        </div>
      </div>

      {/* Optional Topic Hint */}
      <div>
        <label htmlFor="topic-hint" className="mb-1.5 block text-xs font-semibold text-[#334155]">
          Chủ đề / Định hướng nội dung (tùy chọn)
        </label>
        <input
          id="topic-hint"
          type="text"
          value={topicHint}
          onChange={(e) => onChangeTopicHint(e.target.value)}
          placeholder="VD: Tình cảm gia đình, bản sắc văn hoá, tuổi trẻ và trách nhiệm..."
          className="w-full rounded-lg border border-[#D4DCE6] bg-white px-3 py-2 text-sm text-[#161C24] placeholder:text-[#94A3B8] focus:border-[#9B1C2E] focus:outline-none focus:ring-2 focus:ring-[#9B1C2E]/15"
        />
      </div>

      {/* Collapsible: Custom Reading Passage */}
      <div className="border-t border-[#E2E6EC] pt-3">
        <button
          type="button"
          onClick={onToggleCustomPassage}
          className="flex w-full items-center justify-between py-1 text-left text-xs font-semibold text-[#334155] hover:text-[#9B1C2E]"
        >
          <span>Sử dụng ngữ liệu riêng của giáo viên (tùy chọn)</span>
          {showCustomPassage ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showCustomPassage && (
          <div className="mt-2.5 space-y-2.5">
            <textarea
              rows={5}
              value={customPassage}
              onChange={(e) => onChangeCustomPassage(e.target.value)}
              placeholder="Dán đoạn trích truyện ngắn, bài thơ hoặc văn bản đọc hiểu ngoài SGK (50 – 1300 chữ). AI sẽ giữ nguyên văn bản và tự biên soạn 5 câu đọc hiểu, 2 câu viết, đáp án & Rubric..."
              className="w-full rounded-lg border border-[#D4DCE6] bg-white p-2.5 text-xs leading-relaxed text-[#161C24] placeholder:text-[#94A3B8] focus:border-[#9B1C2E] focus:outline-none focus:ring-2 focus:ring-[#9B1C2E]/15"
            />
            {customPassage.trim().length > 0 && (
              <div
                className={`flex items-center justify-between text-[11px] tabular-nums ${
                  customPassageInvalid ? 'font-semibold text-[#9B1C2E]' : 'text-[#15803D]'
                }`}
              >
                <span>Độ dài ngữ liệu đã nhập: {customPassageWords}/1300 chữ</span>
                <span>
                  {customPassageWords < 50
                    ? 'Tối thiểu 50 chữ'
                    : customPassageWords > 1300
                      ? 'Vượt giới hạn 1300 chữ'
                      : 'Đạt chuẩn Bộ GD&ĐT'}
                </span>
              </div>
            )}
            <input
              type="text"
              value={customPassageSource}
              onChange={(e) => onChangeCustomPassageSource(e.target.value)}
              placeholder="Chú thích nguồn gốc: (Trích..., Tác giả..., NXB...)"
              className="w-full rounded-lg border border-[#D4DCE6] bg-white px-3 py-2 text-xs text-[#161C24] placeholder:text-[#94A3B8] focus:border-[#9B1C2E] focus:outline-none focus:ring-2 focus:ring-[#9B1C2E]/15"
            />
          </div>
        )}
      </div>

      {/* Collapsible: Administrative info */}
      <div className="border-t border-[#E2E6EC] pt-3">
        <button
          type="button"
          onClick={() => setShowAdminConfig((v) => !v)}
          className="flex w-full items-center justify-between py-1 text-left text-xs font-semibold text-[#334155] hover:text-[#9B1C2E]"
        >
          <span>Tiêu đề kì thi & Thông tin đơn vị (NĐ30)</span>
          {showAdminConfig ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showAdminConfig && (
          <div className="mt-2.5 grid grid-cols-1 gap-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#475569]">Mã đề</label>
                <input
                  type="text"
                  value={exam.examCode}
                  onChange={(e) => onSyncAdminFields({ examCode: e.target.value })}
                  className="w-full rounded-md border border-[#D4DCE6] bg-white px-2.5 py-1.5 text-xs focus:border-[#9B1C2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#475569]">
                  Thời gian (phút)
                </label>
                <input
                  type="number"
                  min={45}
                  max={180}
                  value={exam.durationMinutes}
                  onChange={(e) =>
                    onSyncAdminFields({ durationMinutes: Number(e.target.value) || 120 })
                  }
                  className="w-full rounded-md border border-[#D4DCE6] bg-white px-2.5 py-1.5 text-xs tabular-nums focus:border-[#9B1C2E] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#475569]">Tên kì thi</label>
              <input
                type="text"
                value={exam.examTitle}
                onChange={(e) => onSyncAdminFields({ examTitle: e.target.value })}
                className="w-full rounded-md border border-[#D4DCE6] bg-white px-2.5 py-1.5 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#475569]">
                Sở GD&ĐT (xuất đề học sinh)
              </label>
              <input
                type="text"
                value={exam.departmentName}
                onChange={(e) => onSyncAdminFields({ departmentName: e.target.value })}
                className="w-full rounded-md border border-[#D4DCE6] bg-white px-2.5 py-1.5 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#475569]">
                  Tên trường
                </label>
                <input
                  type="text"
                  value={exam.schoolName}
                  onChange={(e) => onSyncAdminFields({ schoolName: e.target.value })}
                  className="w-full rounded-md border border-[#D4DCE6] bg-white px-2.5 py-1.5 text-xs focus:border-[#9B1C2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#475569]">Năm học</label>
                <input
                  type="text"
                  value={exam.schoolYear}
                  onChange={(e) => onSyncAdminFields({ schoolYear: e.target.value })}
                  className="w-full rounded-md border border-[#D4DCE6] bg-white px-2.5 py-1.5 text-xs focus:border-[#9B1C2E] focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Pre-Generation Compliance Inspection Box */}
      <div className="rounded-lg border border-[#E2E6EC] bg-[#FAFBFD] p-3">
        <button
          type="button"
          onClick={() => setShowPreCheckDetails((v) => !v)}
          className="flex w-full items-center justify-between text-left text-xs font-semibold text-[#161C24]"
        >
          <span className="flex items-center gap-1.5">
            {customPassageInvalid ? (
              <AlertTriangle className="h-3.5 w-3.5 text-[#B45309]" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" />
            )}
            <span>Quy trình 5 luồng bắt buộc (I → V)</span>
          </span>
          {showPreCheckDetails ? (
            <ChevronUp className="h-3.5 w-3.5 text-[#64748B]" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
          )}
        </button>

        <div className="mt-1.5 text-[11px] leading-relaxed text-[#475569]">
          Luồng I (Ma trận) → Luồng II (Đặc tả) → Luồng III (Đề kiểm tra) → Luồng IV (Đáp án) →
          Luồng V (Rubric). Tự động lưu trữ từng luồng khi thành công.
        </div>

        {pipelineState && pipelineState.isActive && (
          <div className="mt-2.5 grid grid-cols-5 gap-1">
            {PIPELINE_STAGE_ORDER.map((id) => {
              const st = pipelineState.stages[id];
              const isDone = st.status === 'completed';
              const isRun = st.status === 'running';
              const isErr = st.status === 'error';
              return (
                <div
                  key={id}
                  className={`rounded-md border px-1.5 py-1 text-center text-[11px] font-semibold ${
                    isDone
                      ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]'
                      : isRun
                        ? 'border-[#9B1C2E] bg-[#FDF6F7] text-[#9B1C2E]'
                        : isErr
                          ? 'border-[#F5C2C7] bg-[#FDF2F2] text-[#B91C1C]'
                          : 'border-[#E2E6EC] bg-white text-[#64748B]'
                  }`}
                >
                  {id} {isDone ? '✓' : isRun ? '…' : isErr ? '!' : ''}
                </div>
              );
            })}
          </div>
        )}

        {showPreCheckDetails && (
          <div className="mt-2.5 space-y-1.5 border-t border-[#E2E6EC] pt-2 text-[11px] text-[#334155]">
            <div>
              <span className="font-semibold">• Mạch đọc hiểu:</span>{' '}
              {selectedGenre.machNoiDungDoc} ({selectedGenre.nhanBietIndicators.length} chỉ báo NB,{' '}
              {selectedGenre.thongHieuIndicators.length} chỉ báo TH,{' '}
              {selectedGenre.vanDungIndicators.length} chỉ báo VD).
            </div>
            <div>
              <span className="font-semibold">• Câu 1 Viết (2,0đ):</span>{' '}
              {writingPairing === 'nlvh_2_nlxh_4'
                ? selectedGenre.paragraphTargetLabel
                : 'Đoạn văn nghị luận xã hội (khoảng 200 chữ)'}
              .
            </div>
            <div>
              <span className="font-semibold">• Câu 2 Viết (4,0đ):</span>{' '}
              {writingPairing === 'nlvh_2_nlxh_4'
                ? 'Bài văn nghị luận xã hội (khoảng 600 chữ)'
                : 'Bài văn nghị luận văn học (khoảng 600 chữ)'}
              .
            </div>
            <div>
              <span className="font-semibold">• Bảo toàn từng luồng:</span> Nếu luồng nào bị lỗi kết
              nối, các luồng hoàn thành trước đó vẫn được lưu nguyên vẹn; bấm "Tạo lại & Tiếp tục" để
              chạy tiếp tới Luồng V.
            </div>
          </div>
        )}
      </div>

      {/* Error message */}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-[#F5C2C7] bg-[#FDF2F2] px-3 py-2.5 text-xs leading-relaxed text-[#9B1C2E]"
        >
          {errorMessage}
        </div>
      )}

      {/* Resume / Retry Button when a pipeline stage failed or was paused */}
      {!isGenerating && resumeStageId && (
        <button
          type="button"
          onClick={() => onRetryAndContinue(resumeStageId)}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#161C24] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2C3644]"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Tạo lại Luồng {resumeStageId} & Tiếp tục đến V</span>
        </button>
      )}

      {/* Primary Action */}
      <button
        type="submit"
        disabled={isGenerating || customPassageInvalid}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#9B1C2E] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7F1524] disabled:cursor-not-allowed disabled:opacity-65"
      >
        {isGenerating ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>
              Đang chạy Luồng {pipelineState?.currentStageId || 'I'} → V...
            </span>
          </>
        ) : (
          <>
            <Wand2 className="h-4 w-4" />
            <span>
              {resumeStageId
                ? 'Tạo lại mới từ đầu (Luồng I → V)'
                : 'Tạo đề theo luồng I → V chuẩn Bộ GD&ĐT'}
            </span>
          </>
        )}
      </button>
    </form>
  );
};
