import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  Loader2,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  DocSectionView,
  ExamPipelineState,
  PipelineStageId,
} from '../types/exam';
import { PIPELINE_STAGE_ORDER } from '../utils/wordCount';

interface PipelineTrackerProps {
  pipelineState: ExamPipelineState | null;
  isGenerating: boolean;
  onRetryAndContinue: (startFromStage: PipelineStageId) => void;
  onJumpToSection: (section: Exclude<DocSectionView, 'all'>) => void;
}

export const PipelineTracker: React.FC<PipelineTrackerProps> = ({
  pipelineState,
  isGenerating,
  onRetryAndContinue,
  onJumpToSection,
}) => {
  if (!pipelineState || !pipelineState.isActive) {
    return null;
  }

  const stages = PIPELINE_STAGE_ORDER.map((id) => pipelineState.stages[id]);
  const completedCount = stages.filter((s) => s.status === 'completed').length;
  const failedStage = stages.find((s) => s.status === 'error') ?? null;
  const firstPendingStage = stages.find((s) => s.status === 'pending') ?? null;
  const resumeTargetStageId: PipelineStageId | null =
    failedStage?.id ?? firstPendingStage?.id ?? null;

  return (
    <div className="no-print mb-5 rounded-xl border border-[#D4DCE6] bg-white p-4 shadow-xs">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6EC] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-bold text-[#161C24]">
              Tiến trình tạo đề theo 5 luồng chuẩn (Luồng I → V)
            </span>
            <span className="text-xs font-semibold tabular-nums text-[#9B1C2E]">
              ({completedCount}/5 luồng đã lưu)
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#475569]">
            Mỗi luồng hoàn thành được lưu tự động ngay trên trình duyệt. Bắt buộc hoàn thành đủ từ
            Luồng I đến Luồng V để cấp mã Đề số chính thức và xuất hồ sơ hoàn chỉnh.
          </p>
        </div>

        {/* Retry & Continue button if paused/failed */}
        {!isGenerating && !pipelineState.isCompletedAll && resumeTargetStageId && (
          <button
            type="button"
            onClick={() => onRetryAndContinue(resumeTargetStageId)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#9B1C2E] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7F1524] whitespace-nowrap"
          >
            {failedStage ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Tạo lại Luồng {resumeTargetStageId} & Tiếp tục đến V</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>Tiếp tục từ Luồng {resumeTargetStageId} đến V</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Horizontal 5-Stage Stepper Grid */}
      <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-5">
        {stages.map((stage) => {
          const isDone = stage.status === 'completed';
          const isRunning = stage.status === 'running';
          const isError = stage.status === 'error';

          return (
            <div
              key={stage.id}
              className={`flex flex-col justify-between rounded-lg border p-3 transition-colors ${
                isDone
                  ? 'border-[#BBF7D0] bg-[#F0FDF4]'
                  : isRunning
                    ? 'border-[#9B1C2E] bg-[#FDF6F7]'
                    : isError
                      ? 'border-[#F5C2C7] bg-[#FDF2F2]'
                      : 'border-[#E2E6EC] bg-[#FAFBFD]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-xs font-bold text-[#161C24]">Luồng {stage.roman}</span>
                  {isDone && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Đã lưu</span>
                    </span>
                  )}
                  {isRunning && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9B1C2E]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Đang tạo...</span>
                    </span>
                  )}
                  {isError && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B91C1C]">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>Lỗi</span>
                    </span>
                  )}
                  {stage.status === 'pending' && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                      <Clock className="h-3 w-3" />
                      <span>Chờ lượt</span>
                    </span>
                  )}
                </div>

                <div className="mt-1 text-xs font-semibold leading-snug text-[#1E293B]">
                  {stage.title.replace(/^Luồng\s+[IVX]+:\s*/i, '')}
                </div>
                <div className="mt-1 text-[11px] leading-relaxed text-[#475569]">
                  {stage.description}
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-black/5 pt-2">
                {isDone ? (
                  <button
                    type="button"
                    onClick={() => onJumpToSection(stage.sectionView)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D] hover:underline"
                  >
                    <Eye className="h-3 w-3" />
                    <span>Xem mục {stage.roman}</span>
                  </button>
                ) : isError && !isGenerating ? (
                  <button
                    type="button"
                    onClick={() => onRetryAndContinue(stage.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9B1C2E] hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Tạo lại & Tiếp tục</span>
                  </button>
                ) : (
                  <span className="text-[11px] text-[#64748B]">
                    {isRunning ? 'Đang xử lý...' : 'Bắt buộc hoàn thành'}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Error Detail & Recovery Banner */}
      {failedStage && !isGenerating && (
        <div className="mt-3 flex flex-col gap-2.5 rounded-lg border border-[#F5C2C7] bg-[#FDF2F2] p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs leading-relaxed text-[#9B1C2E]">
            <span className="font-bold">
              Luồng {failedStage.roman} ({failedStage.title.replace(/^Luồng\s+[IVX]+:\s*/i, '')}) gặp
              sự cố:
            </span>{' '}
            {failedStage.error || 'Kết nối máy chủ bị gián đoạn.'}{' '}
            <span className="font-medium text-[#161C24]">
              Các luồng hoàn thành trước đó đã được bảo toàn trong bộ nhớ.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onRetryAndContinue(failedStage.id)}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#9B1C2E] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#7F1524] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Tạo lại Luồng {failedStage.roman} & Tiếp tục</span>
          </button>
        </div>
      )}
    </div>
  );
};
