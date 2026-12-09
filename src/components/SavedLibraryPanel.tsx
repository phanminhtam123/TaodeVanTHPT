import React from 'react';
import { BookmarkPlus, RotateCcw, Trash2, FileText } from 'lucide-react';
import { ExamDocument } from '../types/exam';

interface SavedLibraryPanelProps {
  currentExam: ExamDocument;
  savedExams: ExamDocument[];
  onSaveCurrent: () => void;
  onLoadExam: (exam: ExamDocument) => void;
  onDeleteExam: (id: string) => void;
  onLoadSampleDe54: () => void;
}

export const SavedLibraryPanel: React.FC<SavedLibraryPanelProps> = ({
  currentExam,
  savedExams,
  onSaveCurrent,
  onLoadExam,
  onDeleteExam,
  onLoadSampleDe54,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onSaveCurrent}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#161C24] px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2C3644]"
        >
          <BookmarkPlus className="h-3.5 w-3.5" />
          <span>Lưu đề hiện tại</span>
        </button>
        <button
          type="button"
          onClick={onLoadSampleDe54}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4DCE6] bg-white px-3 py-2.5 text-xs font-semibold text-[#334155] transition-colors hover:border-[#9B1C2E] hover:text-[#9B1C2E]"
          title="Khôi phục Đề 54 mẫu chuẩn"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Mẫu Đề 54</span>
        </button>
      </div>

      <div className="border-t border-[#E2E6EC] pt-3">
        <div className="mb-2 flex items-center justify-between text-xs text-[#64748B]">
          <span className="font-semibold text-[#334155]">Bộ đề đã lưu trên máy</span>
          <span className="tabular-nums">{savedExams.length} đề</span>
        </div>

        {savedExams.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#FAFBFD] px-4 py-8 text-center">
            <FileText className="mx-auto mb-2 h-6 w-6 text-[#94A3B8]" />
            <p className="text-xs font-medium text-[#475569]">Chưa có đề nào được lưu</p>
            <p className="mt-1 text-[11px] text-[#64748B]">
              Bấm “Lưu đề hiện tại” để giữ lại các bộ đề đã soạn và mở lại bất cứ lúc nào.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E2E6EC] rounded-lg border border-[#E2E6EC] bg-white">
            {savedExams.map((item) => {
              const isActive = item.id === currentExam.id;
              const dateLabel = new Date(item.updatedAt).toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
              });
              return (
                <div
                  key={item.id}
                  className={`flex items-start justify-between gap-2 p-3 transition-colors ${
                    isActive ? 'bg-[#FDF6F7]' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onLoadExam(item)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="truncate text-xs font-semibold text-[#161C24]">
                      {item.examCode ? `${item.examCode} — ` : ''}
                      {item.reading.passageTitle || item.examTitle}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#64748B]">
                      <span>Lớp {item.grade} KNTT</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{dateLabel}</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteExam(item.id)}
                    className="rounded p-1.5 text-[#94A3B8] transition-colors hover:bg-[#FEE2E2] hover:text-[#9B1C2E]"
                    aria-label={`Xóa ${item.examCode || 'đề thi'}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
