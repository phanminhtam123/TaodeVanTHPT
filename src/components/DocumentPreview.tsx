import React from 'react';
import { DocSectionView, ExamDocument } from '../types/exam';
import { sanitizeExamDocument } from '../utils/wordCount';

interface DocumentPreviewProps {
  exam: ExamDocument;
  activeSection: DocSectionView;
  showRedGuides: boolean;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  exam: rawExam,
  activeSection,
  showRedGuides,
}) => {
  const exam = sanitizeExamDocument(rawExam);
  const show = (sec: Exclude<DocSectionView, 'all'>) =>
    activeSection === 'all' || activeSection === sec;

  const { spec, reading, writing, answers } = exam;
  const pAns = answers.paragraph;
  const eAns = answers.essay;

  return (
    <div className="space-y-8 pb-16">
      {/* Portrait A4 Sheet: Sections I -> IV */}
      {(show('matrix') || show('spec') || show('exam') || show('answers')) && (
        <article className="doc-paper mx-auto w-full max-w-[820px] rounded-sm border border-[#D8DEE6] bg-white px-6 py-10 shadow-[0_1px_3px_rgba(16,24,40,0.06)] sm:px-12 sm:py-12">
          {/* Top Document Title (Shown on All or Matrix) */}
          {(activeSection === 'all' || activeSection === 'matrix') && (
            <div className="mb-6">
              {exam.examCode.trim() && (
                <div className="mb-3">
                  <span className="inline-block border border-black px-3 py-0.5 text-[13pt] font-bold">
                    {exam.examCode}
                  </span>
                </div>
              )}
              <div className="text-center">
                <h1 className="text-[14pt] font-bold uppercase tracking-wide">
                  {exam.examTitle}
                </h1>
                <div className="mt-0.5 text-[14pt] font-bold uppercase">{exam.subjectName}</div>
                <div className="mt-0.5 text-[13pt] font-bold">-----oOo-----</div>
              </div>
            </div>
          )}

          {/* ==================== I. MA TRẬN ĐỀ KIỂM TRA ==================== */}
          {show('matrix') && (
            <section id="sec-matrix" className="mb-8 scroll-mt-24">
              <h2 className="mb-3 pl-8 text-[13pt] font-bold">I. MA TRẬN ĐỀ KIỂM TRA</h2>
              <div className="overflow-x-auto">
                <table className="tabular-nums">
                  <thead>
                    <tr>
                      <th rowSpan={3} className="w-[5%]">
                        TT
                      </th>
                      <th rowSpan={3} className="w-[16%]">
                        Thành phần năng lực
                      </th>
                      <th rowSpan={3} className="w-[16%]">
                        Mạch nội dung
                      </th>
                      <th rowSpan={3} className="w-[7%]">
                        Số câu
                      </th>
                      <th colSpan={7}>Cấp độ tư duy</th>
                    </tr>
                    <tr>
                      <th colSpan={2}>Nhận biết</th>
                      <th colSpan={2}>Thông hiểu</th>
                      <th colSpan={2}>Vận dụng</th>
                      <th rowSpan={2} className="w-[8%]">
                        Tổng %
                      </th>
                    </tr>
                    <tr>
                      <th className="w-[7%] font-normal">Số câu</th>
                      <th className="w-[8%] font-normal">Tỉ lệ</th>
                      <th className="w-[7%] font-normal">Số câu</th>
                      <th className="w-[8%] font-normal">Tỉ lệ</th>
                      <th className="w-[7%] font-normal">Số câu</th>
                      <th className="w-[11%] font-normal">Tỉ lệ</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="text-center align-middle">I</td>
                      <td className="align-middle">Năng lực Đọc</td>
                      <td className="align-middle">Văn bản đọc hiểu</td>
                      <td className="text-center align-middle">5</td>
                      <td className="text-center align-middle">2</td>
                      <td className="text-center align-middle">10%</td>
                      <td className="text-center align-middle">2</td>
                      <td className="text-center align-middle">20%</td>
                      <td className="text-center align-middle">1</td>
                      <td className="text-center align-middle">10%</td>
                      <td className="text-center align-middle">40%</td>
                    </tr>
                    <tr>
                      <td rowSpan={2} className="text-center align-middle">
                        II
                      </td>
                      <td rowSpan={2} className="align-middle">
                        Năng lực viết
                      </td>
                      <td className="align-middle">Đoạn văn nghị luận</td>
                      <td className="text-center align-middle">1</td>
                      <td colSpan={2} className="text-center align-middle">
                        5%
                      </td>
                      <td colSpan={2} className="text-center align-middle">
                        5%
                      </td>
                      <td colSpan={2} className="text-center align-middle">
                        10%
                      </td>
                      <td className="text-center align-middle">20%</td>
                    </tr>
                    <tr>
                      <td className="align-middle">Bài văn nghị luận</td>
                      <td className="text-center align-middle">1</td>
                      <td colSpan={2} className="text-center align-middle">
                        7,5%
                      </td>
                      <td colSpan={2} className="text-center align-middle">
                        10%
                      </td>
                      <td colSpan={2} className="text-center align-middle">
                        22,5%
                      </td>
                      <td className="text-center align-middle">40%</td>
                    </tr>
                    <tr>
                      <td colSpan={3} className="text-center font-bold">
                        Tỉ lệ %
                      </td>
                      <td className="text-center" />
                      <td colSpan={2} className="text-center">
                        22,5%
                      </td>
                      <td colSpan={2} className="text-center">
                        35%
                      </td>
                      <td colSpan={2} className="text-center">
                        42,5%
                      </td>
                      <td className="text-center">100%</td>
                    </tr>
                    <tr>
                      <td colSpan={3} className="text-center font-bold">
                        Tổng
                      </td>
                      <td className="text-center font-bold">7</td>
                      <td colSpan={7} className="text-center font-bold">
                        100%
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ==================== II. ĐẶC TẢ MA TRẬN ==================== */}
          {show('spec') && (
            <section id="sec-spec" className="mb-8 scroll-mt-24">
              <h2 className="mb-3 pl-8 text-[13pt] font-bold">II. ĐẶC TẢ MA TRẬN</h2>
              <div className="overflow-x-auto">
                <table>
                  <thead>
                    <tr>
                      <th className="w-[5%]">TT</th>
                      <th className="w-[9%]">Phần</th>
                      <th className="w-[20%]">Mạch nội dung</th>
                      <th className="w-[12%]">Câu hỏi</th>
                      <th className="w-[54%]">
                        Mức độ kiến thức, kĩ năng cần kiểm tra, đánh giá
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Phần I: Đọc */}
                    <tr>
                      <td rowSpan={3} className="text-center font-bold">
                        I
                      </td>
                      <td rowSpan={3} className="font-bold">
                        Đọc
                      </td>
                      <td rowSpan={3}>{spec.machNoiDungDoc}</td>
                      <td className="text-center align-middle font-bold">
                        1,2
                        <br />
                        (Nhận biết)
                      </td>
                      <td className="text-justify">
                        {showRedGuides && (
                          <p className="mb-1.5 text-[#C00000]">
                            Người ra đề lựa chọn hai trong số các chỉ báo sau để ra câu hỏi. Mỗi chỉ
                            báo chỉ lựa chọn một nội dung để hỏi (tuỳ vào ngữ liệu và đối tượng được
                            kiểm tra đánh giá).
                          </p>
                        )}
                        {spec.nhanBietIndicators.map((ind, idx) => (
                          <p key={idx} className="mb-1">
                            - {ind}
                          </p>
                        ))}
                      </td>
                    </tr>
                    <tr>
                      <td className="text-center align-middle font-bold">
                        3,4
                        <br />
                        (Thông hiểu)
                      </td>
                      <td className="text-justify">
                        {showRedGuides && (
                          <p className="mb-1.5 text-[#C00000]">
                            Người ra đề lựa chọn hai trong số các chỉ báo sau để ra câu hỏi. Mỗi chỉ
                            báo chỉ lựa chọn một nội dung để hỏi (tuỳ vào ngữ liệu và đối tượng được
                            kiểm tra đánh giá).
                          </p>
                        )}
                        {spec.thongHieuIndicators.map((ind, idx) => (
                          <p key={idx} className="mb-1">
                            - {ind}
                          </p>
                        ))}
                      </td>
                    </tr>
                    <tr>
                      <td className="text-center align-middle font-bold">
                        5
                        <br />
                        (Vận dụng)
                      </td>
                      <td className="text-justify">
                        {showRedGuides && (
                          <p className="mb-1.5 text-[#C00000]">
                            Người ra đề lựa chọn một nội dung để hỏi (tuỳ vào ngữ liệu và đối tượng
                            được kiểm tra đánh giá).
                          </p>
                        )}
                        {spec.vanDungIndicators.map((ind, idx) => (
                          <p key={idx} className="mb-1">
                            - {ind}
                          </p>
                        ))}
                      </td>
                    </tr>

                    {/* Phần II: Viết */}
                    <tr>
                      <td rowSpan={2} className="text-center font-bold">
                        II
                      </td>
                      <td rowSpan={2} className="font-bold">
                        Viết
                      </td>
                      <td>{spec.paragraphMachNoiDung}</td>
                      <td className="text-center font-bold">1</td>
                      <td className="text-justify">{spec.paragraphSpecDesc}</td>
                    </tr>
                    <tr>
                      <td>{spec.essayMachNoiDung}</td>
                      <td className="text-center font-bold">2</td>
                      <td className="text-justify">
                        <p className="font-bold">Nhận biết:</p>
                        {spec.essayNhanBiet.map((ind, idx) => (
                          <p key={`nb-${idx}`} className="mb-0.5">
                            - {ind}
                          </p>
                        ))}
                        <p className="mt-1.5 font-bold">Thông hiểu:</p>
                        {spec.essayThongHieu.map((ind, idx) => (
                          <p key={`th-${idx}`} className="mb-0.5">
                            - {ind}
                          </p>
                        ))}
                        <p className="mt-1.5 font-bold">Vận dụng:</p>
                        {spec.essayVanDung.map((ind, idx) => (
                          <p key={`vd-${idx}`} className="mb-0.5">
                            - {ind}
                          </p>
                        ))}
                        <p className="mt-1.5 font-bold">Vận dụng cao:</p>
                        {spec.essayVanDungCao.map((ind, idx) => (
                          <p key={`vdc-${idx}`} className="mb-0.5">
                            - {ind}
                          </p>
                        ))}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ==================== III. ĐỀ KIỂM TRA ==================== */}
          {show('exam') && (
            <section
              id="sec-exam"
              className={`scroll-mt-24 ${activeSection === 'all' ? 'mt-10 border-t border-dashed border-[#CBD5E1] pt-8' : ''}`}
            >
              <h2 className="mb-2 pl-8 text-[13pt] font-bold">III. ĐỀ KIỂM TRA</h2>

              <p className="pl-8 font-bold">I. ĐỌC (4,0 điểm)</p>
              <p className="mt-1 pl-8 font-bold">Đọc văn bản:</p>

              {showRedGuides && (
                <div className="my-1.5 pl-8 text-[12pt] font-bold text-[#C00000]">
                  <p>- Yêu cầu văn bản có chú thích nguồn gốc rõ ràng</p>
                  <p>- Độ dài văn bản tối đa 1300 chữ</p>
                </div>
              )}

              {reading.passageTitle.trim() && (
                <h3 className="mt-3 mb-2 text-center text-[13pt] font-bold uppercase">
                  {reading.passageTitle}
                </h3>
              )}

              <div className="space-y-2 text-justify">
                {reading.passageParagraphs.map((para, idx) => (
                  <p key={idx} className="indent-8">
                    {para}
                  </p>
                ))}
              </div>

              {reading.passageSource.trim() && (
                <p className="mt-2 mb-4 text-right italic">{reading.passageSource}</p>
              )}

              <p className="mt-3 pl-8 font-bold">Thực hiện các yêu cầu sau:</p>
              {showRedGuides && (
                <p className="my-1 pl-8 text-[12pt] font-bold text-[#C00000]">
                  (Câu hỏi cần ra đúng các động từ miêu tả các mức độ nhận thức. Điều này được thể
                  hiện trong chương trình môn Ngữ văn, CTGDPT 2018)
                </p>
              )}

              <div className="mt-2 space-y-1.5 text-justify">
                {reading.questions.map((q) => (
                  <p key={q.number} className="indent-8">
                    <span className="font-bold">Câu {q.number}.</span> ({q.points} điểm) {q.prompt}
                  </p>
                ))}
              </div>

              <p className="mt-5 pl-8 font-bold">II. VIẾT (6,0 điểm)</p>

              <div className="mt-2 space-y-1 text-justify">
                <p className="indent-8">
                  <span className="font-bold">Câu 1.</span> (2,0 điểm)
                </p>
                {writing.question1Lead.trim() && (
                  <p className="indent-8">
                    {showRedGuides && <span className="text-[#C00000]">Phần dẫn: </span>}
                    {writing.question1Lead}
                  </p>
                )}
                <p className="indent-8">
                  {showRedGuides && <span className="text-[#C00000]">Phần lệnh hỏi: </span>}
                  {writing.question1Prompt}
                </p>
              </div>

              <div className="mt-4 space-y-1 text-justify">
                <p className="indent-8">
                  <span className="font-bold">Câu 2.</span> (4,0 điểm)
                </p>
                {writing.question2Lead.trim() && (
                  <p className="indent-8">
                    {showRedGuides && <span className="text-[#C00000]">Phần dẫn: </span>}
                    {writing.question2Lead}
                  </p>
                )}
                <p className="indent-8">
                  {showRedGuides && <span className="text-[#C00000]">Phần lệnh hỏi: </span>}
                  {writing.question2Prompt}
                </p>
              </div>

              <p className="mt-6 text-center font-bold">-----------HẾT-----------</p>
            </section>
          )}

          {/* ==================== IV. ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM ==================== */}
          {show('answers') && (
            <section
              id="sec-answers"
              className={`scroll-mt-24 ${activeSection === 'all' ? 'mt-10 border-t border-dashed border-[#CBD5E1] pt-8' : ''}`}
            >
              <h2 className="mb-1 pl-8 text-[13pt] font-bold">IV. ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM</h2>
              {showRedGuides && (
                <p className="mb-2 text-[12pt] italic text-[#C00000]">
                  (Các ý trong Đáp án là gợi ý theo kiểu đề của câu Viết số 1 và số 2. Người ra đề
                  thay dấu “…” bằng nội dung cụ thể, thêm, bớt hoặc điều chỉnh ý cho phù hợp với đề;
                  phân điểm từng ý theo mẫu hướng dẫn chấm, tổng điểm các ý phải khớp với điểm của
                  từng câu.)
                </p>
              )}
              <p className="mb-2 font-bold">Đáp án và hướng dẫn chấm</p>

              <div className="overflow-x-auto">
                <table className="tabular-nums">
                  <thead>
                    <tr>
                      <th className="w-[8%]">Phần</th>
                      <th className="w-[8%]">Câu</th>
                      <th className="w-[74%]">Nội dung</th>
                      <th className="w-[10%]">Điểm</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Phần I Header */}
                    <tr>
                      <td rowSpan={6} className="text-center font-bold">
                        I
                      </td>
                      <td />
                      <td className="text-justify">
                        <p className="mb-1 text-center font-bold">ĐỌC HIỂU</p>
                        <p>
                          Giám khảo đánh giá bài làm của thí sinh theo các yêu cầu cần đạt về{' '}
                          {spec.machNoiDungDoc.toLowerCase()} của Chương trình Ngữ văn 2018, cụ thể:
                        </p>
                        {reading.docHieuEvalCriteria.map((c, idx) => (
                          <p key={idx}>+ {c}</p>
                        ))}
                        <p>
                          - Bài làm chỉ cần trả lời ngắn gọn, đúng yêu cầu trọng tâm của các câu hỏi
                          đọc hiểu; chấp nhận cách trình bày gạch đầu dòng các ý cần nêu.
                        </p>
                      </td>
                      <td className="text-center font-bold">4,0</td>
                    </tr>

                    {/* 5 Reading Questions */}
                    {reading.questions.map((q) => (
                      <tr key={q.number}>
                        <td className="text-center">{q.number}</td>
                        <td className="text-justify">
                          {q.answerLines.map((line, idx) => (
                            <p key={idx} className="mb-0.5">
                              {line}
                            </p>
                          ))}
                          <p className="mt-1.5 font-bold italic">Hướng dẫn chấm:</p>
                          {q.scoringSteps.map((step, idx) => (
                            <p key={idx} className="italic">
                              - {step}
                            </p>
                          ))}
                        </td>
                        <td className="text-center">{q.points}</td>
                      </tr>
                    ))}

                    {/* Phần II Header */}
                    <tr>
                      <td rowSpan={7} className="text-center font-bold">
                        II
                      </td>
                      <td />
                      <td className="text-center font-bold">VIẾT</td>
                      <td className="text-center font-bold">6,0</td>
                    </tr>

                    {/* Câu 1 Title */}
                    <tr>
                      <td rowSpan={3} className="text-center">
                        1
                      </td>
                      <td className="text-justify">
                        <p className="font-bold">{pAns.titleSummary}</p>
                        <p className="italic">(Thực hiện theo Rubric chấm điểm chi tiết ở mục V)</p>
                      </td>
                      <td className="text-center font-bold">2,0</td>
                    </tr>

                    {/* Câu 1a */}
                    <tr>
                      <td className="text-justify">
                        <p>Đoạn văn đáp ứng được các yêu cầu sau:</p>
                        <p>
                          <span className="font-bold italic">a. Yêu cầu chung:</span> Xác định đúng
                          vấn đề; bảo đảm yêu cầu về hình thức, ngôn ngữ, dung lượng và sử dụng bằng
                          chứng.
                        </p>
                        <p>- Xác định đúng vấn đề nghị luận: {pAns.issueIdentification}</p>
                        <p>- Cách trình bày: {pAns.presentationNote}</p>
                        <p>- Dung lượng đoạn văn: khoảng 200 chữ.</p>
                        <p>- Bằng chứng: {pAns.evidenceNote}</p>
                      </td>
                      <td className="text-center">0,5</td>
                    </tr>

                    {/* Câu 1b */}
                    <tr>
                      <td className="text-justify">
                        <p>
                          <span className="font-bold italic">b. Yêu cầu cụ thể:</span> Thí sinh
                          triển khai đoạn văn theo trình tự hợp lí và sử dụng đúng các kĩ năng nghị
                          luận.
                        </p>
                        <p className="mt-1 font-bold">- Ý 1) Về nội dung:</p>
                        <p>+ Ý 1.1) Vấn đề, chủ đề được đặt ra: {pAns.y1_1_chuDe}</p>
                        <p>+ Ý 1.2) Nhân vật, tình huống, chi tiết tiêu biểu: {pAns.y1_2_chiTiet}</p>
                        <p>+ Ý 1.3) Ý nghĩa, thông điệp: {pAns.y1_3_thongDiep}</p>
                        <p className="mt-1 font-bold">- Ý 2) Về nghệ thuật:</p>
                        <p>+ Ý 2.1) Ngôi kể, điểm nhìn, cốt truyện, tình huống: {pAns.y2_1_ngheThuat1}</p>
                        <p>+ Ý 2.2) Ngôn ngữ, giọng điệu: {pAns.y2_2_ngheThuat2}</p>
                        <p>+ Ý 2.3) Tác dụng của các yếu tố nghệ thuật: {pAns.y2_3_tacDung}</p>
                        <p className="mt-1">
                          <span className="font-bold">- Sáng tạo:</span>{' '}
                          <span className="italic">(đánh giá ở tiêu chí III của Rubric)</span>
                        </p>
                        <p>+ Có ý tưởng đột phá, vượt ra ngoài Đáp án nhưng có sức thuyết phục.</p>
                        <p>+ Có cách diễn đạt tinh tế, độc đáo.</p>
                      </td>
                      <td className="text-center">1,5</td>
                    </tr>

                    {/* Câu 2 Title */}
                    <tr>
                      <td rowSpan={3} className="text-center">
                        2
                      </td>
                      <td className="text-justify">
                        <p className="font-bold">{eAns.titleSummary}</p>
                        <p className="italic">(Thực hiện theo Rubric chấm điểm chi tiết ở mục V)</p>
                      </td>
                      <td className="text-center font-bold">4,0</td>
                    </tr>

                    {/* Câu 2a */}
                    <tr>
                      <td className="text-justify">
                        <p>Bài văn đáp ứng được các yêu cầu sau:</p>
                        <p>
                          <span className="font-bold italic">a. Yêu cầu chung:</span> Xác định đúng
                          vấn đề; bảo đảm yêu cầu về ngôn ngữ, dung lượng và sử dụng bằng chứng.
                        </p>
                        <p>- Xác định đúng vấn đề nghị luận: {eAns.issueIdentification}</p>
                        <p>- Bảo đảm yêu cầu về dung lượng bài văn: khoảng 600 chữ.</p>
                        <p>- Sử dụng bằng chứng: {eAns.evidenceNote}</p>
                      </td>
                      <td className="text-center">0,5</td>
                    </tr>

                    {/* Câu 2b */}
                    <tr>
                      <td className="space-y-0.5 text-justify">
                        <p>
                          <span className="font-bold italic">b. Yêu cầu cụ thể:</span> Thí sinh
                          triển khai bài viết theo trình tự hợp lí và sử dụng đúng các kĩ năng nghị
                          luận. Cần bảo đảm các yêu cầu sau:
                        </p>
                        <p className="pt-1 font-bold italic">
                          b1. Viết được mở bài và kết bài cho bài văn nghị luận
                        </p>
                        <p>- Mở bài: {eAns.moBai}</p>
                        <p>- Kết bài: {eAns.ketBai}</p>

                        <p className="pt-1 font-bold italic">b2. Triển khai vấn đề nghị luận</p>
                        <p className="font-bold italic">
                          b2.1. Nhận diện được vấn đề nghị luận, phạm vi bàn luận, thao tác nghị
                          luận chính và hệ thống luận điểm
                        </p>
                        <p>- Ý 1) Vấn đề nghị luận: {eAns.b21_y1_vanDe}</p>
                        <p>- Ý 2) Phạm vi, đối tượng bàn luận: {eAns.b21_y2_phamVi}</p>
                        <p>- Ý 3) Thao tác nghị luận chính: {eAns.b21_y3_thaoTac}</p>
                        <p>- Ý 4) Bố cục và hệ thống luận điểm: {eAns.b21_y4_boCuc}</p>

                        <p className="pt-1 font-bold italic">
                          b2.2. Phân tích được các nội dung của vấn đề nghị luận
                        </p>
                        <p className="font-bold italic">
                          b2.2.1. Giải thích và nêu biểu hiện của vấn đề
                        </p>
                        <p className="italic">* Nêu được các yếu tố hình thức/ biểu hiện:</p>
                        <p>- Ý 1) Giải thích vấn đề (khái niệm, nội hàm): {eAns.b221_y1_giaiThich}</p>
                        <p>- Ý 2) Biểu hiện, thực trạng của vấn đề: {eAns.b221_y2_bieuHien}</p>
                        <p>- Ý 3) Dẫn chứng tiêu biểu từ đời sống và văn bản: {eAns.b221_y3_danChung}</p>
                        <p className="italic">* Phân tích các yếu tố đó để rút ra được các nội dung:</p>
                        <p>- Ý 4) Nguyên nhân, tác động của vấn đề: {eAns.b221_y4_nguyenNhanTacDong}</p>
                        <p>- Ý 5) Ý nghĩa, bài học:</p>
                        <p>+ Ý 5.1) {eAns.b221_y5_1}</p>
                        <p>+ Ý 5.2) {eAns.b221_y5_2}</p>

                        <p className="pt-1 font-bold italic">
                          b2.2.2. Phân tích nguyên nhân, tác động và đề xuất giải pháp
                        </p>
                        <p className="italic">* Nêu được các yếu tố hình thức/ biểu hiện:</p>
                        <p>- Ý 1) Mặt tích cực, ý nghĩa của vấn đề: {eAns.b222_y1_matTichCuc}</p>
                        <p>- Ý 2) Mặt hạn chế, hệ quả của vấn đề: {eAns.b222_y2_matHanChe}</p>
                        <p>- Ý 3) Dẫn chứng, ý kiến phản biện tiêu biểu: {eAns.b222_y3_danChungPhanBien}</p>
                        <p className="italic">* Phân tích các yếu tố đó để rút ra được các nội dung:</p>
                        <p>- Ý 4) Nguyên nhân, tác động của vấn đề: {eAns.b222_y4_nguyenNhanTacDong}</p>
                        <p>- Ý 5) Giải pháp, bài học nhận thức và hành động: {eAns.b222_y5_giaiPhap}</p>
                        <p>- Ý 6) Ý nghĩa, bài học:</p>
                        <p>+ Ý 6.1) {eAns.b222_y6_1}</p>
                        <p>+ Ý 6.2) {eAns.b222_y6_2}</p>

                        <p className="pt-1 font-bold italic">b2.3. Đánh giá, mở rộng vấn đề</p>
                        <p className="italic">* Đánh giá:</p>
                        <p>- Ý 1) Tầm quan trọng, ý nghĩa của vấn đề: {eAns.b23_y1_tamQuanTrong}</p>
                        <p>- Ý 2) Mối quan hệ giữa các mặt của vấn đề: {eAns.b23_y2_moiQuanHe}</p>
                        <p>- Ý 3) Phản biện, đối thoại với ý kiến khác: {eAns.b23_y3_phanBien}</p>
                        <p>- Ý 4) Tính toàn diện, thuyết phục của lập luận: {eAns.b23_y4_tinhToanDien}</p>
                        <p>
                          <span className="italic">* Nội dung:</span> {eAns.b23_noiDung}
                        </p>

                        <p className="pt-1 font-bold italic">b2.4. Liên hệ, mở rộng</p>
                        <p>
                          - Ý 1) Kết nối với các văn bản, tác phẩm khác để mở rộng, làm sâu sắc vấn
                          đề: {eAns.b24_y1_ketNoiVanBan}
                        </p>
                        <p>
                          - Ý 2) Liên hệ với thực tế đời sống hoặc bản thân để rút ra bài học nhận
                          thức và hành động: {eAns.b24_y2_lienHeBanThan}
                        </p>

                        <p className="pt-1">
                          <span className="font-bold italic">b3. Sáng tạo</span>{' '}
                          <span className="italic">(đánh giá ở tiêu chí III của Rubric)</span>
                        </p>
                        <p>- Có những ý đột phá, vượt ra ngoài Đáp án nhưng có sức thuyết phục.</p>
                        <p>- Có cách diễn đạt tinh tế, độc đáo.</p>
                      </td>
                      <td className="text-center">3,5</td>
                    </tr>

                    {/* Tổng điểm */}
                    <tr>
                      <td colSpan={3} className="text-center font-bold">
                        Tổng điểm
                      </td>
                      <td className="text-center font-bold">10,0</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </article>
      )}

      {/* Landscape A4 Sheet: Section V (Rubric) */}
      {show('rubric') && (
        <article
          id="sec-rubric"
          className="doc-paper doc-rubric mx-auto w-full max-w-[1060px] scroll-mt-24 rounded-sm border border-[#D8DEE6] bg-white px-6 py-8 shadow-[0_1px_3px_rgba(16,24,40,0.06)] sm:px-10 sm:py-10"
        >
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 className="pl-6 text-[13pt] font-bold">V. RUBRIC CHẤM ĐIỂM PHẦN “II. VIẾT”</h2>
            <span className="font-sans text-xs text-[#64748B]">Khổ ngang A4 khi xuất Word</span>
          </div>

          {showRedGuides && (
            <p className="mb-3 text-[11.5pt] italic text-[#C00000]">
              (Rubric mẫu theo khung Rubric chấm điểm phần “II. Viết” của Bộ Giáo dục và Đào tạo.
              Người ra đề cụ thể hoá mô tả các mức theo Đáp án của đề; giữ nguyên tiêu chí, thành
              phần nội dung, khoảng điểm và tổng điểm từng tiêu chí.)
            </p>
          )}

          <div className="overflow-x-auto">
            <table className="min-w-[820px] tabular-nums">
              <thead>
                <tr>
                  <th className="w-[7%]">Câu</th>
                  <th className="w-[11%]">Tiêu chí</th>
                  <th className="w-[14%]">Thành phần nội dung</th>
                  <th className="w-[22%]">Mức 4</th>
                  <th className="w-[16%]">Mức 3</th>
                  <th className="w-[15%]">Mức 2</th>
                  <th className="w-[15%]">Mức 1</th>
                </tr>
              </thead>
              <tbody>
                {/* ===== CÂU 1 (2,0 điểm) ===== */}
                <tr>
                  <td rowSpan={9} className="text-center font-bold">
                    Câu 1
                    <br />
                    <span className="italic">(2,0 điểm)</span>
                  </td>
                  <td colSpan={2} />
                  <td className="text-center font-bold">(1,75 – 2,0 điểm)</td>
                  <td className="text-center font-bold">(1,25 – 1,5 điểm)</td>
                  <td className="text-center font-bold">(0,75 – 1,0 điểm)</td>
                  <td className="text-center font-bold">(0,0 – 0,5 điểm)</td>
                </tr>
                <tr>
                  <td rowSpan={4} className="font-bold">
                    I. Nội dung kiến thức (1,25 điểm)
                  </td>
                  <td rowSpan={2} className="font-bold">
                    Xác định đúng vấn đề nghị luận (0,25 điểm)
                  </td>
                  <td>- {pAns.rubricIssueDescM4}</td>
                  <td>- Xác định đúng vấn đề nhưng chưa đầy đủ.</td>
                  <td>- Xác định được một phần vấn đề, còn chung chung.</td>
                  <td>- Không xác định được hoặc xác định sai vấn đề nghị luận.</td>
                </tr>
                <tr>
                  <td colSpan={3} className="text-center">
                    0,25 điểm
                  </td>
                  <td className="text-center">0,0 điểm</td>
                </tr>
                <tr>
                  <td rowSpan={2} className="font-bold">
                    Các ý triển khai (1,0 điểm)
                  </td>
                  <td>
                    Nêu đủ 03 ý trong ý 1 (ý 1.1, 1.2, 1.3) và nêu được 01 ý trong ý 2 (ý 2.1, 2.2,
                    2.3) ở mục “b. Yêu cầu cụ thể” của Đáp án.
                  </td>
                  <td>- Nêu được 02 ý trong ý 1 và 01 ý trong ý 2.</td>
                  <td>
                    - Nêu được 01 ý trong ý 1 và 01 ý trong ý 2; hoặc nêu được 03 ý trong ý 1; hoặc
                    nêu được 03 ý trong ý 2.
                  </td>
                  <td>
                    - Nêu được 01 ý trong ý 1; hoặc nêu được 01 ý trong ý 2; hoặc nêu được 02 ý
                    trong ý 2.
                  </td>
                </tr>
                <tr>
                  <td className="text-center">1,0 điểm</td>
                  <td className="text-center">0,75 điểm</td>
                  <td className="text-center">0,5 điểm</td>
                  <td className="text-center">0,25 điểm</td>
                </tr>
                <tr>
                  <td colSpan={2} rowSpan={2} className="font-bold">
                    II. Kĩ năng phân tích và lập luận (0,5 điểm)
                  </td>
                  <td>
                    <p>- Trình bày được quan điểm của bản thân.</p>
                    <p>- Lựa chọn được thao tác nghị luận phù hợp.</p>
                    <p>- Lập luận chặt chẽ, logic, có 01 bằng chứng thuyết phục.</p>
                  </td>
                  <td>- Đáp ứng được 02 trong 03 yêu cầu như Mức 4.</td>
                  <td>- Đáp ứng được 01 trong 03 yêu cầu như Mức 4.</td>
                  <td>- Không đáp ứng được yêu cầu nào như Mức 4.</td>
                </tr>
                <tr>
                  <td className="text-center">0,5 điểm</td>
                  <td className="text-center">0,25 điểm</td>
                  <td colSpan={2} className="text-center">
                    0,0 điểm
                  </td>
                </tr>
                <tr>
                  <td colSpan={2} rowSpan={2} className="font-bold">
                    III. Hình thức, ngôn ngữ và sáng tạo (0,25 điểm)
                  </td>
                  <td>
                    <p>- Bảo đảm cách thức trình bày đoạn văn.</p>
                    <p>- Dung lượng: 200 ± 100 chữ.</p>
                    <p>
                      - Hành văn trong sáng, giàu cảm xúc, đúng ngữ pháp tiếng Việt, không có lỗi
                      chính tả; trình bày khoa học, rõ ràng, sạch đẹp.
                    </p>
                    <p>
                      - Sáng tạo: có ý đột phá, vượt ra ngoài Đáp án nhưng có sức thuyết phục; có
                      cách diễn đạt tinh tế, độc đáo.
                    </p>
                  </td>
                  <td>- Thí sinh đáp ứng được 03 trong 04 yêu cầu như Mức 4.</td>
                  <td>- Thí sinh đáp ứng được 02 trong 04 yêu cầu như Mức 4.</td>
                  <td>- Thí sinh đáp ứng được 01 trong 04 yêu cầu như Mức 4.</td>
                </tr>
                <tr>
                  <td colSpan={2} className="text-center">
                    0,25 điểm
                  </td>
                  <td colSpan={2} className="text-center">
                    0,0 điểm
                  </td>
                </tr>

                {/* ===== CÂU 2 (4,0 điểm) ===== */}
                <tr>
                  <td rowSpan={15} className="text-center font-bold">
                    Câu 2
                    <br />
                    <span className="italic">(4,0 điểm)</span>
                  </td>
                  <td colSpan={2} />
                  <td className="text-center font-bold">(3,0 – 4,0 điểm)</td>
                  <td className="text-center font-bold">(2,0 – 2,75 điểm)</td>
                  <td className="text-center font-bold">(0,75 – 1,75 điểm)</td>
                  <td className="text-center font-bold">(0,0 – 0,5 điểm)</td>
                </tr>
                <tr>
                  <td rowSpan={10} className="font-bold">
                    I. Nội dung kiến thức (2,5 điểm)
                  </td>
                  <td rowSpan={2} className="font-bold">
                    b2.1. Vấn đề nghị luận, phạm vi bàn luận, thao tác nghị luận chính và hệ thống
                    luận điểm (0,25 điểm)
                  </td>
                  <td>
                    - Nêu được chính xác các yếu tố: vấn đề nghị luận, phạm vi bàn luận, thao tác
                    nghị luận chính và hệ thống luận điểm như Đáp án.
                  </td>
                  <td>
                    <p>- Nêu được chính xác 03 trong 04 ý.</p>
                    <p>- Nêu được 04 ý nhưng chưa đầy đủ.</p>
                  </td>
                  <td>
                    <p>- Nêu được chính xác 02 trong 04 ý.</p>
                    <p>- Nêu được 03 ý nhưng chưa đầy đủ.</p>
                  </td>
                  <td>- Nêu được chính xác 01 trong 04 ý.</td>
                </tr>
                <tr>
                  <td colSpan={3} className="text-center">
                    0,25 điểm
                  </td>
                  <td className="text-center">0,0 điểm</td>
                </tr>
                <tr>
                  <td rowSpan={2} className="font-bold">
                    b2.2.1. Giải thích và nêu biểu hiện của vấn đề (0,75 điểm)
                  </td>
                  <td>
                    <p>
                      - Nêu được đầy đủ các yếu tố hình thức/ biểu hiện như Đáp án (ý 1, ý 2, ý 3).
                    </p>
                    <p>- Phân tích được các yếu tố đó để rút ra nội dung như Đáp án (ý 4, ý 5).</p>
                  </td>
                  <td>
                    <p>- Nêu được chính xác 02 trong 03 ý hình thức/ biểu hiện.</p>
                    <p>- Phân tích được ý 4 và ý 5.1 hoặc ý 5.2.</p>
                  </td>
                  <td>
                    <p>- Nêu được chính xác 01 trong 03 ý hình thức/ biểu hiện.</p>
                    <p>- Phân tích được ý 4 hoặc ý 5.1 hoặc ý 5.2.</p>
                  </td>
                  <td>- Không nêu được ý nào.</td>
                </tr>
                <tr>
                  <td className="text-center">0,75 điểm</td>
                  <td className="text-center">0,5 điểm</td>
                  <td className="text-center">0,25 điểm</td>
                  <td className="text-center">0,0 điểm</td>
                </tr>
                <tr>
                  <td rowSpan={2} className="font-bold">
                    b2.2.2. Phân tích nguyên nhân, tác động và đề xuất giải pháp (0,75 điểm)
                  </td>
                  <td>
                    <p>
                      - Nêu được đầy đủ các yếu tố hình thức/ biểu hiện như Đáp án (ý 1, ý 2, ý 3).
                    </p>
                    <p>
                      - Phân tích được các yếu tố đó để rút ra nội dung như Đáp án (ý 4, ý 5, ý 6).
                    </p>
                  </td>
                  <td>
                    <p>- Nêu được chính xác 02 trong 03 ý hình thức/ biểu hiện.</p>
                    <p>- Phân tích được ý 4, ý 5 và ý 6.1 hoặc ý 6.2.</p>
                  </td>
                  <td>
                    <p>- Nêu được chính xác 01 trong 03 ý hình thức/ biểu hiện.</p>
                    <p>- Phân tích được ý 4 hoặc ý 5 hoặc ý 6.1 hoặc ý 6.2.</p>
                  </td>
                  <td>- Không nêu được ý nào.</td>
                </tr>
                <tr>
                  <td className="text-center">0,75 điểm</td>
                  <td className="text-center">0,5 điểm</td>
                  <td className="text-center">0,25 điểm</td>
                  <td className="text-center">0,0 điểm</td>
                </tr>
                <tr>
                  <td rowSpan={2} className="font-bold">
                    b2.3. Đánh giá, mở rộng vấn đề (0,5 điểm)
                  </td>
                  <td>
                    <p>
                      - Đánh giá được 03 trong 04 ý (đặc sắc nghệ thuật/ khía cạnh đánh giá) như Đáp
                      án.
                    </p>
                    <p>- Đánh giá được nội dung như Đáp án.</p>
                  </td>
                  <td>
                    <p>- Đánh giá được 02 trong 04 ý.</p>
                    <p>- Đánh giá được nội dung.</p>
                  </td>
                  <td>
                    <p>- Đánh giá được 01 trong 04 ý.</p>
                    <p>- Đánh giá được nội dung.</p>
                  </td>
                  <td>- Chưa đánh giá được ý nào.</td>
                </tr>
                <tr>
                  <td className="text-center">0,5 điểm</td>
                  <td colSpan={2} className="text-center">
                    0,25 điểm
                  </td>
                  <td className="text-center">0,0 điểm</td>
                </tr>
                <tr>
                  <td rowSpan={2} className="font-bold">
                    b2.4. Liên hệ, mở rộng (0,25 điểm)
                  </td>
                  <td>
                    <p>
                      - Kết nối với các văn bản khác để mở rộng, làm sâu sắc vấn đề một cách thuyết
                      phục.
                    </p>
                    <p>- Rút ra được bài học nhận thức và hành động sâu sắc, có ý nghĩa.</p>
                  </td>
                  <td>- Triển khai được 01 trong 02 ý.</td>
                  <td>- Triển khai được 01 ý nhưng còn chung chung.</td>
                  <td>- Chưa triển khai được cả 02 ý.</td>
                </tr>
                <tr>
                  <td colSpan={3} className="text-center">
                    0,25 điểm
                  </td>
                  <td className="text-center">0,0 điểm</td>
                </tr>
                <tr>
                  <td colSpan={2} rowSpan={2} className="font-bold">
                    II. Kĩ năng phân tích và lập luận (0,75 điểm)
                  </td>
                  <td>
                    <p>
                      - Biết lựa chọn các luận điểm, lí lẽ, bằng chứng tiêu biểu và mối quan hệ giữa
                      chúng để làm rõ vấn đề.
                    </p>
                    <p>
                      - Sử dụng thành thạo các kĩ năng nghị luận (xác định, triển khai vấn đề nghị
                      luận; sử dụng lí lẽ, bằng chứng; các thao tác nghị luận) để phân tích, đánh
                      giá vấn đề.
                    </p>
                    <p>
                      - Biết liên hệ, kết nối với các văn bản khác và đời sống một cách thuyết phục.
                    </p>
                  </td>
                  <td>- Đáp ứng được 02 trong 03 yêu cầu như Mức 4.</td>
                  <td>
                    - Đáp ứng được 01 trong 03 yêu cầu như Mức 4 (chưa thành thạo các kĩ năng nghị
                    luận).
                  </td>
                  <td>
                    <p>- Chưa lựa chọn được các chi tiết, luận điểm tiêu biểu.</p>
                    <p>- Chưa biết cách tổ chức lập luận.</p>
                  </td>
                </tr>
                <tr>
                  <td className="text-center">0,75 điểm</td>
                  <td className="text-center">0,5 điểm</td>
                  <td className="text-center">0,25 điểm</td>
                  <td className="text-center">0,0 điểm</td>
                </tr>
                <tr>
                  <td colSpan={2} rowSpan={2} className="font-bold">
                    III. Hình thức, ngôn ngữ và sáng tạo (0,75 điểm)
                  </td>
                  <td>
                    <p>- Bố cục 3 phần rõ ràng (Mở bài - Thân bài - Kết bài).</p>
                    <p>- Dung lượng: 600 ± 200 chữ.</p>
                    <p>
                      - Hành văn trong sáng, giàu cảm xúc, đúng ngữ pháp tiếng Việt, không có lỗi
                      chính tả; trình bày khoa học, rõ ràng, sạch đẹp.
                    </p>
                    <p>
                      - Sáng tạo: có những ý đột phá, vượt ra ngoài Đáp án nhưng có sức thuyết phục;
                      có cách diễn đạt tinh tế, độc đáo.
                    </p>
                  </td>
                  <td>- Đáp ứng được 03 trong 04 yêu cầu như Mức 4.</td>
                  <td>- Đáp ứng được 02 trong 04 yêu cầu như Mức 4.</td>
                  <td>
                    - Đáp ứng được 01 trong 04 yêu cầu như Mức 4 hoặc chỉ viết được mở bài mà không
                    có thân bài, kết bài.
                  </td>
                </tr>
                <tr>
                  <td className="text-center">0,75 điểm</td>
                  <td className="text-center">0,5 điểm</td>
                  <td colSpan={2} className="text-center">
                    0,25 điểm
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="mt-6 text-center font-bold">----------- HẾT -----------</p>
          {showRedGuides && (
            <p className="mt-2 text-[11.5pt] font-bold text-[#C00000]">
              Lưu ý: Những phần màu đỏ là phần chỉ dẫn, người ra đề phải xoá đi khi hoàn thiện đề
              kiểm tra (Ứng dụng tự động loại bỏ các dòng màu đỏ khi xuất file Word TT30).
            </p>
          )}
        </article>
      )}
    </div>
  );
};
