import React, { useState } from 'react';
import { Loader2, Wand2, ChevronDown, ChevronUp } from 'lucide-react';
import {
  ExamDocument,
  GenerateExamRequest,
  GradeLevel,
  WritingPairing,
} from '../types/exam';
import { getGenresByGrade } from '../data/knttTemplates';

interface GeneratorPanelProps {
  exam: ExamDocument;
  isGenerating: boolean;
  errorMessage: string | null;
  onGenerate: (req: GenerateExamRequest) => Promise<void>;
  onSyncAdminFields: (patch: Partial<ExamDocument>) => void;
}

export const GeneratorPanel: React.FC<GeneratorPanelProps> = ({
  exam,
  isGenerating,
  errorMessage,
  onGenerate,
  onSyncAdminFields,
}) => {
  const [grade, setGrade] = useState<GradeLevel>(exam.grade);
  const [genreId, setGenreId] = useState<string>(exam.genreId);
  const [writingPairing, setWritingPairing] = useState<WritingPairing>(exam.writingPairing);
  const [topicHint, setTopicHint] = useState<string>('');
  const [showCustomPassage, setShowCustomPassage] = useState<boolean>(false);
  const [customPassage, setCustomPassage] = useState<string>('');
  const [customPassageSource, setCustomPassageSource] = useState<string>('');
  const [showAdminConfig, setShowAdminConfig] = useState<boolean>(false);

  const genres = getGenresByGrade(grade);
  const selectedGenre = genres.find((g) => g.id === genreId) ?? genres[0];

  const handleGradeChange = (nextGrade: GradeLevel) => {
    setGrade(nextGrade);
    const nextGenres = getGenresByGrade(nextGrade);
    if (nextGenres.length > 0) {
      setGenreId(nextGenres[0].id);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      customPassage: showCustomPassage ? customPassage.trim() || undefined : undefined,
      customPassageSource: showCustomPassage ? customPassageSource.trim() || undefined : undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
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
          onChange={(e) => setGenreId(e.target.value)}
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
              onChange={() => setWritingPairing('nlvh_2_nlxh_4')}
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
              onChange={() => setWritingPairing('nlxh_2_nlvh_4')}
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
          onChange={(e) => setTopicHint(e.target.value)}
          placeholder="VD: Tình cảm gia đình, bản sắc văn hoá, tuổi trẻ và trách nhiệm..."
          className="w-full rounded-lg border border-[#D4DCE6] bg-white px-3 py-2 text-sm text-[#161C24] placeholder:text-[#94A3B8] focus:border-[#9B1C2E] focus:outline-none focus:ring-2 focus:ring-[#9B1C2E]/15"
        />
      </div>

      {/* Collapsible: Custom Reading Passage */}
      <div className="border-t border-[#E2E6EC] pt-3">
        <button
          type="button"
          onClick={() => setShowCustomPassage((v) => !v)}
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
              onChange={(e) => setCustomPassage(e.target.value)}
              placeholder="Dán đoạn trích truyện ngắn, bài thơ hoặc văn bản đọc hiểu ngoài SGK (tối đa 1300 chữ). AI sẽ giữ nguyên văn bản và tự biên soạn 5 câu đọc hiểu, 2 câu viết, đáp án & Rubric..."
              className="w-full rounded-lg border border-[#D4DCE6] bg-white p-2.5 text-xs leading-relaxed text-[#161C24] placeholder:text-[#94A3B8] focus:border-[#9B1C2E] focus:outline-none focus:ring-2 focus:ring-[#9B1C2E]/15"
            />
            <input
              type="text"
              value={customPassageSource}
              onChange={(e) => setCustomPassageSource(e.target.value)}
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

      {/* Error message */}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-[#F5C2C7] bg-[#FDF2F2] px-3 py-2.5 text-xs leading-relaxed text-[#9B1C2E]"
        >
          {errorMessage}
        </div>
      )}

      {/* Primary Action */}
      <button
        type="submit"
        disabled={isGenerating}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#9B1C2E] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7F1524] disabled:cursor-not-allowed disabled:opacity-65"
      >
        {isGenerating ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Đang biên soạn trọn bộ I–V...</span>
          </>
        ) : (
          <>
            <Wand2 className="h-4 w-4" />
            <span>Tạo đề mới theo chuẩn Bộ GD&ĐT</span>
          </>
        )}
      </button>

      <p className="text-[11px] leading-relaxed text-[#64748B]">
        Hệ thống tự động giữ nguyên tỉ lệ Ma trận (22,5% NB · 35% TH · 42,5% VD), khung Đặc tả
        CTGDPT 2018 và cấu trúc Rubric chấm điểm phần Viết theo đúng mẫu đính kèm.
      </p>
    </form>
  );
};
