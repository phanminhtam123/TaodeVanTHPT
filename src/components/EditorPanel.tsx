import React, { useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { ExamDocument, RegenerateTarget } from '../types/exam';

interface EditorPanelProps {
  exam: ExamDocument;
  regeneratingTarget: RegenerateTarget | null;
  onChange: (next: ExamDocument) => void;
  onRegenerateSection: (target: RegenerateTarget) => Promise<void>;
}

type EditorTab = 'header' | 'reading' | 'writing1' | 'writing2';

export const EditorPanel: React.FC<EditorPanelProps> = ({
  exam,
  regeneratingTarget,
  onChange,
  onRegenerateSection,
}) => {
  const [subTab, setSubTab] = useState<EditorTab>('reading');

  const updateReadingQuestion = (
    index: number,
    patch: Partial<ExamDocument['reading']['questions'][number]>
  ) => {
    const nextQuestions = exam.reading.questions.map((q, idx) =>
      idx === index ? { ...q, ...patch } : q
    );
    onChange({
      ...exam,
      reading: {
        ...exam.reading,
        questions: nextQuestions,
      },
    });
  };

  const updateParagraphAnswer = (
    patch: Partial<ExamDocument['answers']['paragraph']>
  ) => {
    onChange({
      ...exam,
      answers: {
        ...exam.answers,
        paragraph: {
          ...exam.answers.paragraph,
          ...patch,
        },
      },
    });
  };

  const updateEssayAnswer = (patch: Partial<ExamDocument['answers']['essay']>) => {
    onChange({
      ...exam,
      answers: {
        ...exam.answers,
        essay: {
          ...exam.answers.essay,
          ...patch,
        },
      },
    });
  };

  return (
    <div className="space-y-4">
      {/* Sub-tabs */}
      <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#EDF1F5] p-1">
        {(
          [
            { id: 'header', label: 'Tiêu đề' },
            { id: 'reading', label: 'Đọc hiểu' },
            { id: 'writing1', label: 'Câu 1 Viết' },
            { id: 'writing2', label: 'Câu 2 Viết' },
          ] as { id: EditorTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`rounded-md py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
              subTab === tab.id
                ? 'bg-white text-[#9B1C2E] shadow-xs'
                : 'text-[#475569] hover:text-[#161C24]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* HEADER & ADMIN TAB */}
      {subTab === 'header' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#475569]">Mã đề</label>
              <input
                type="text"
                value={exam.examCode}
                onChange={(e) => onChange({ ...exam, examCode: e.target.value })}
                className="w-full rounded-lg border border-[#D4DCE6] bg-white px-3 py-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#475569]">Thời gian (phút)</label>
              <input
                type="number"
                value={exam.durationMinutes}
                onChange={(e) =>
                  onChange({ ...exam, durationMinutes: Number(e.target.value) || 120 })
                }
                className="w-full rounded-lg border border-[#D4DCE6] bg-white px-3 py-2 text-xs tabular-nums focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Tên kì thi</label>
            <input
              type="text"
              value={exam.examTitle}
              onChange={(e) => onChange({ ...exam, examTitle: e.target.value })}
              className="w-full rounded-lg border border-[#D4DCE6] bg-white px-3 py-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              Mạch nội dung Đọc hiểu (Mục II. Đặc tả)
            </label>
            <input
              type="text"
              value={exam.spec.machNoiDungDoc}
              onChange={(e) =>
                onChange({
                  ...exam,
                  spec: { ...exam.spec, machNoiDungDoc: e.target.value },
                })
              }
              className="w-full rounded-lg border border-[#D4DCE6] bg-white px-3 py-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Sở GD&ĐT</label>
            <input
              type="text"
              value={exam.departmentName}
              onChange={(e) => onChange({ ...exam, departmentName: e.target.value })}
              className="w-full rounded-lg border border-[#D4DCE6] bg-white px-3 py-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#475569]">Trường THPT</label>
              <input
                type="text"
                value={exam.schoolName}
                onChange={(e) => onChange({ ...exam, schoolName: e.target.value })}
                className="w-full rounded-lg border border-[#D4DCE6] bg-white px-3 py-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#475569]">Năm học</label>
              <input
                type="text"
                value={exam.schoolYear}
                onChange={(e) => onChange({ ...exam, schoolYear: e.target.value })}
                className="w-full rounded-lg border border-[#D4DCE6] bg-white px-3 py-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* READING TAB */}
      {subTab === 'reading' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#161C24]">
              Ngữ liệu & 5 câu Đọc hiểu (4,0 điểm)
            </span>
            <button
              type="button"
              disabled={regeneratingTarget !== null}
              onClick={() => onRegenerateSection('reading')}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D4DCE6] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#334155] hover:border-[#9B1C2E] hover:text-[#9B1C2E] disabled:opacity-50"
            >
              {regeneratingTarget === 'reading' ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <RefreshCw className="h-3 w-3" />
              )}
              <span>Đổi phần Đọc hiểu</span>
            </button>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Nhan đề văn bản</label>
            <input
              type="text"
              value={exam.reading.passageTitle}
              onChange={(e) =>
                onChange({
                  ...exam,
                  reading: { ...exam.reading, passageTitle: e.target.value },
                })
              }
              className="w-full rounded-lg border border-[#D4DCE6] bg-white px-3 py-2 text-xs font-medium focus:border-[#9B1C2E] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              Nội dung ngữ liệu (mỗi dòng là 1 đoạn văn)
            </label>
            <textarea
              rows={6}
              value={exam.reading.passageParagraphs.join('\n\n')}
              onChange={(e) =>
                onChange({
                  ...exam,
                  reading: {
                    ...exam.reading,
                    passageParagraphs: e.target.value
                      .split(/\n+/)
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                })
              }
              className="w-full rounded-lg border border-[#D4DCE6] bg-white p-2.5 text-xs leading-relaxed focus:border-[#9B1C2E] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              Chú thích nguồn gốc văn bản
            </label>
            <input
              type="text"
              value={exam.reading.passageSource}
              onChange={(e) =>
                onChange({
                  ...exam,
                  reading: { ...exam.reading, passageSource: e.target.value },
                })
              }
              className="w-full rounded-lg border border-[#D4DCE6] bg-white px-3 py-2 text-xs italic focus:border-[#9B1C2E] focus:outline-none"
            />
          </div>

          <div className="space-y-3 border-t border-[#E2E6EC] pt-3">
            {exam.reading.questions.map((q, idx) => (
              <div key={q.number} className="space-y-2 border-b border-[#EDF1F5] pb-3 last:border-b-0">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#161C24]">
                    Câu {q.number} · {q.level}
                  </span>
                  <span className="tabular-nums text-[#64748B]">{q.points} điểm</span>
                </div>
                <textarea
                  rows={2}
                  value={q.prompt}
                  onChange={(e) => updateReadingQuestion(idx, { prompt: e.target.value })}
                  className="w-full rounded-md border border-[#D4DCE6] bg-white p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
                  placeholder="Lệnh hỏi..."
                />
                <textarea
                  rows={3}
                  value={q.answerLines.join('\n')}
                  onChange={(e) =>
                    updateReadingQuestion(idx, {
                      answerLines: e.target.value.split('\n').filter((l) => l.trim().length > 0),
                    })
                  }
                  className="w-full rounded-md border border-[#E2E6EC] bg-[#FAFBFD] p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
                  placeholder="Đáp án chi tiết..."
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* WRITING 1 TAB */}
      {subTab === 'writing1' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#161C24]">
              Câu 1 Viết — Đoạn văn 200 chữ (2,0 điểm)
            </span>
            <button
              type="button"
              disabled={regeneratingTarget !== null}
              onClick={() => onRegenerateSection('writing1')}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D4DCE6] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#334155] hover:border-[#9B1C2E] hover:text-[#9B1C2E] disabled:opacity-50"
            >
              {regeneratingTarget === 'writing1' ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <RefreshCw className="h-3 w-3" />
              )}
              <span>Đổi Câu 1</span>
            </button>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Phần dẫn (nếu có)</label>
            <textarea
              rows={2}
              value={exam.writing.question1Lead}
              onChange={(e) =>
                onChange({ ...exam, writing: { ...exam.writing, question1Lead: e.target.value } })
              }
              className="w-full rounded-lg border border-[#D4DCE6] bg-white p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Phần lệnh hỏi</label>
            <textarea
              rows={3}
              value={exam.writing.question1Prompt}
              onChange={(e) =>
                onChange({ ...exam, writing: { ...exam.writing, question1Prompt: e.target.value } })
              }
              className="w-full rounded-lg border border-[#D4DCE6] bg-white p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
            />
          </div>

          <div className="space-y-2.5 border-t border-[#E2E6EC] pt-3">
            <p className="text-xs font-semibold text-[#334155]">Đáp án chi tiết mục IV & Rubric V</p>
            <div>
              <label className="mb-1 block text-[11px] text-[#475569]">
                Xác định vấn đề nghị luận
              </label>
              <input
                type="text"
                value={exam.answers.paragraph.issueIdentification}
                onChange={(e) => updateParagraphAnswer({ issueIdentification: e.target.value })}
                className="w-full rounded-md border border-[#D4DCE6] bg-white px-2.5 py-1.5 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[#475569]">Ý 1.1) Vấn đề, chủ đề</label>
              <textarea
                rows={2}
                value={exam.answers.paragraph.y1_1_chuDe}
                onChange={(e) => updateParagraphAnswer({ y1_1_chuDe: e.target.value })}
                className="w-full rounded-md border border-[#D4DCE6] bg-white p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[#475569]">
                Ý 1.2) Nhân vật, tình huống, chi tiết tiêu biểu
              </label>
              <textarea
                rows={2}
                value={exam.answers.paragraph.y1_2_chiTiet}
                onChange={(e) => updateParagraphAnswer({ y1_2_chiTiet: e.target.value })}
                className="w-full rounded-md border border-[#D4DCE6] bg-white p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[#475569]">Ý 1.3) Ý nghĩa, thông điệp</label>
              <textarea
                rows={2}
                value={exam.answers.paragraph.y1_3_thongDiep}
                onChange={(e) => updateParagraphAnswer({ y1_3_thongDiep: e.target.value })}
                className="w-full rounded-md border border-[#D4DCE6] bg-white p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[#475569]">
                Ý 2.1) Ngôi kể, điểm nhìn, cốt truyện, tình huống
              </label>
              <textarea
                rows={2}
                value={exam.answers.paragraph.y2_1_ngheThuat1}
                onChange={(e) => updateParagraphAnswer({ y2_1_ngheThuat1: e.target.value })}
                className="w-full rounded-md border border-[#D4DCE6] bg-white p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[#475569]">Ý 2.2) Ngôn ngữ, giọng điệu</label>
              <textarea
                rows={2}
                value={exam.answers.paragraph.y2_2_ngheThuat2}
                onChange={(e) => updateParagraphAnswer({ y2_2_ngheThuat2: e.target.value })}
                className="w-full rounded-md border border-[#D4DCE6] bg-white p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[#475569]">
                Ý 2.3) Tác dụng các yếu tố nghệ thuật
              </label>
              <textarea
                rows={2}
                value={exam.answers.paragraph.y2_3_tacDung}
                onChange={(e) => updateParagraphAnswer({ y2_3_tacDung: e.target.value })}
                className="w-full rounded-md border border-[#D4DCE6] bg-white p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* WRITING 2 TAB */}
      {subTab === 'writing2' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#161C24]">
              Câu 2 Viết — Bài văn 600 chữ (4,0 điểm)
            </span>
            <button
              type="button"
              disabled={regeneratingTarget !== null}
              onClick={() => onRegenerateSection('writing2')}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D4DCE6] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#334155] hover:border-[#9B1C2E] hover:text-[#9B1C2E] disabled:opacity-50"
            >
              {regeneratingTarget === 'writing2' ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <RefreshCw className="h-3 w-3" />
              )}
              <span>Đổi Câu 2</span>
            </button>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Phần dẫn</label>
            <textarea
              rows={2}
              value={exam.writing.question2Lead}
              onChange={(e) =>
                onChange({ ...exam, writing: { ...exam.writing, question2Lead: e.target.value } })
              }
              className="w-full rounded-lg border border-[#D4DCE6] bg-white p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Phần lệnh hỏi</label>
            <textarea
              rows={3}
              value={exam.writing.question2Prompt}
              onChange={(e) =>
                onChange({ ...exam, writing: { ...exam.writing, question2Prompt: e.target.value } })
              }
              className="w-full rounded-lg border border-[#D4DCE6] bg-white p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
            />
          </div>

          <div className="space-y-2.5 border-t border-[#E2E6EC] pt-3">
            <p className="text-xs font-semibold text-[#334155]">Các ý chính Đáp án Câu 2 (b1 – b2.4)</p>
            <div>
              <label className="mb-1 block text-[11px] text-[#475569]">
                Xác định đúng vấn đề nghị luận
              </label>
              <textarea
                rows={2}
                value={exam.answers.essay.issueIdentification}
                onChange={(e) => updateEssayAnswer({ issueIdentification: e.target.value })}
                className="w-full rounded-md border border-[#D4DCE6] bg-white p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[#475569]">
                b2.2.1 — Giải thích vấn đề (khái niệm, nội hàm)
              </label>
              <textarea
                rows={2}
                value={exam.answers.essay.b221_y1_giaiThich}
                onChange={(e) => updateEssayAnswer({ b221_y1_giaiThich: e.target.value })}
                className="w-full rounded-md border border-[#D4DCE6] bg-white p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[#475569]">
                b2.2.1 — Biểu hiện, thực trạng
              </label>
              <textarea
                rows={2}
                value={exam.answers.essay.b221_y2_bieuHien}
                onChange={(e) => updateEssayAnswer({ b221_y2_bieuHien: e.target.value })}
                className="w-full rounded-md border border-[#D4DCE6] bg-white p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[#475569]">
                b2.2.2 — Giải pháp, bài học nhận thức và hành động
              </label>
              <textarea
                rows={2}
                value={exam.answers.essay.b222_y5_giaiPhap}
                onChange={(e) => updateEssayAnswer({ b222_y5_giaiPhap: e.target.value })}
                className="w-full rounded-md border border-[#D4DCE6] bg-white p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[#475569]">
                b2.3 — Phản biện, đối thoại với ý kiến khác
              </label>
              <textarea
                rows={2}
                value={exam.answers.essay.b23_y3_phanBien}
                onChange={(e) => updateEssayAnswer({ b23_y3_phanBien: e.target.value })}
                className="w-full rounded-md border border-[#D4DCE6] bg-white p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[#475569]">
                b2.4 — Kết nối văn bản & Liên hệ bản thân
              </label>
              <textarea
                rows={2}
                value={exam.answers.essay.b24_y2_lienHeBanThan}
                onChange={(e) => updateEssayAnswer({ b24_y2_lienHeBanThan: e.target.value })}
                className="w-full rounded-md border border-[#D4DCE6] bg-white p-2 text-xs focus:border-[#9B1C2E] focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
