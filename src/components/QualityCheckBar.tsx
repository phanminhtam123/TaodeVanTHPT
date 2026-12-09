import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import { ExamValidationReport } from '../utils/examValidator';

interface QualityCheckBarProps {
  report: ExamValidationReport;
}

export const QualityCheckBar: React.FC<QualityCheckBarProps> = ({ report }) => {
  const [expanded, setExpanded] = useState<boolean>(false);

  return (
    <div className="no-print mb-5 rounded-lg border border-[#D8DEE6] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          {report.isAllPassed ? (
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#15803D]" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-[#B45309]" />
          )}
          <div className="text-xs">
            <span className="font-semibold text-[#161C24]">
              Kiểm duyệt cấu trúc & nội dung đề chuẩn Bộ GD&ĐT:
            </span>{' '}
            <span
              className={`font-semibold tabular-nums ${
                report.isAllPassed ? 'text-[#15803D]' : 'text-[#B45309]'
              }`}
            >
              Đạt {report.passedCount}/{report.totalCount} tiêu chí bắt buộc
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#334155] transition-colors hover:text-[#9B1C2E]"
        >
          <span>{expanded ? 'Thu gọn bảng đối soát' : 'Xem chi tiết 9 tiêu chí đối soát'}</span>
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {expanded && (
        <div className="border-t border-[#E2E6EC] bg-[#FAFBFD] px-4 py-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {report.items.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-2 rounded-md border border-[#E2E6EC] bg-white p-2.5 text-xs"
              >
                {item.passed ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                ) : (
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-[#161C24]">{item.title}</div>
                  <div className="mt-0.5 text-[11px] leading-relaxed text-[#64748B]">
                    {item.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
