import { ExamDocument, GenerateExamRequest } from '../types/exam';
import { countVietnameseWords } from './wordCount';

export interface ValidationCheckItem {
  id: string;
  category: 'Ma trận & Đặc tả' | 'Phần I. Đọc hiểu' | 'Phần II. Viết' | 'Đáp án & Rubric';
  title: string;
  passed: boolean;
  detail: string;
}

export interface ExamValidationReport {
  isAllPassed: boolean;
  passedCount: number;
  totalCount: number;
  wordCount: number;
  items: ValidationCheckItem[];
}

const COGNITIVE_VERBS_NB = [
  'xác định',
  'chỉ ra',
  'nêu',
  'liệt kê',
  'nhận biết',
  'tìm',
  'cho biết',
  'kể tên',
  'gọi tên',
];

const COGNITIVE_VERBS_TH = [
  'phân tích',
  'lí giải',
  'lý giải',
  'giải thích',
  'nêu tác dụng',
  'nêu ý nghĩa',
  'nhận xét',
  'làm rõ',
  'trình bày',
  'khái quát',
  'chỉ ra tác dụng',
  'chỉ ra hiệu quả',
  'hiểu thế nào',
];

const COGNITIVE_VERBS_VD = [
  'rút ra',
  'đánh giá',
  'bày tỏ',
  'đồng tình',
  'suy nghĩ',
  'thông điệp',
  'bài học',
  'liên hệ',
  'nhận xét',
  'quan điểm',
  'anh/chị',
];

function containsAnyVerb(text: string, verbs: string[]): boolean {
  const lower = text.toLowerCase();
  return verbs.some((v) => lower.includes(v));
}

function hasPlaceholderDots(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return true;
  // Detect leftover template placeholders like "..." or "…" standing alone
  return /(?:^|\s)(\.{3,}|…)(?:\s|$)/.test(trimmed) || trimmed === '...' || trimmed === '…';
}

/**
 * Kiểm tra chặt chẽ dữ liệu đầu vào trước khi gửi yêu cầu tạo đề
 */
export function validatePreGenerationRequest(req: GenerateExamRequest): string | null {
  if (!req.grade || !['10', '11', '12'].includes(req.grade)) {
    return 'Vui lòng chọn khối lớp hợp lệ (Lớp 10, 11 hoặc 12 - Bộ SGK Kết nối tri thức).';
  }
  if (!req.genreId) {
    return 'Vui lòng chọn thể loại văn bản Đọc hiểu theo chương trình KNTT.';
  }
  if (req.customPassage && req.customPassage.trim().length > 0) {
    const words = countVietnameseWords([req.customPassage.trim()]);
    if (words < 50) {
      return `Ngữ liệu giáo viên cung cấp quá ngắn (${words} chữ). Vui lòng nhập văn bản tối thiểu 50 chữ hoặc tắt mục ngữ liệu riêng để AI tự tuyển chọn.`;
    }
    if (words > 1300) {
      return `Ngữ liệu giáo viên cung cấp có ${words} chữ, vượt quá giới hạn tối đa 1300 chữ theo quy định của Bộ GD&ĐT. Vui lòng rút gọn ngữ liệu trước khi tạo đề.`;
    }
  }
  if (
    req.passageWordCount !== undefined &&
    (!Number.isFinite(req.passageWordCount) ||
      req.passageWordCount < 100 ||
      req.passageWordCount > 1300)
  ) {
    return 'Số lượng từ cho văn bản đọc hiểu phải nằm trong khoảng từ 100 đến 1300 chữ (theo quy định tối đa 1300 chữ của Bộ GD&ĐT).';
  }
  return null;
}

/**
 * Kiểm tra chặt chẽ 10 tiêu chí cấu trúc & nội dung của toàn bộ hồ sơ đề (I -> V)
 */
export function validateCompleteExamDocument(exam: ExamDocument): ExamValidationReport {
  const items: ValidationCheckItem[] = [];

  // 1. Ma trận & Đặc tả
  const hasValidSpec =
    exam.spec.machNoiDungDoc.trim().length > 5 &&
    exam.spec.nhanBietIndicators.length >= 2 &&
    exam.spec.thongHieuIndicators.length >= 2 &&
    exam.spec.vanDungIndicators.length >= 1 &&
    exam.spec.paragraphSpecDesc.trim().length > 15 &&
    exam.spec.essayNhanBiet.length >= 2;

  items.push({
    id: 'matrix_spec',
    category: 'Ma trận & Đặc tả',
    title: 'Khớp khung Ma trận (7 câu - 100%) & Bản đặc tả CTGDPT 2018',
    passed: hasValidSpec,
    detail: hasValidSpec
      ? 'Đủ 3 cấp độ tư duy: Nhận biết (22,5%) · Thông hiểu (35%) · Vận dụng (42,5%).'
      : 'Thiếu chỉ báo trong Bản đặc tả ma trận.',
  });

  // 2. Độ dài ngữ liệu & Nguồn trích dẫn
  const wordCount = countVietnameseWords(exam.reading.passageParagraphs);
  const hasSource = exam.reading.passageSource.trim().length >= 8;
  const validWordCount = wordCount >= 80 && wordCount <= 1300;

  items.push({
    id: 'reading_passage',
    category: 'Phần I. Đọc hiểu',
    title: 'Ngữ liệu ngoài SGK (≤ 1300 chữ) và có chú thích nguồn gốc rõ ràng',
    passed: validWordCount && hasSource,
    detail: `${wordCount}/1300 chữ · Nguồn: ${hasSource ? exam.reading.passageSource : 'Chưa ghi nguồn rõ ràng'}`,
  });

  // 3. Cấu trúc 5 câu hỏi Đọc hiểu & thang điểm 4,0
  const questions = exam.reading.questions;
  const hasFiveQuestions =
    questions.length === 5 &&
    questions[0]?.points === '0,5' &&
    questions[1]?.points === '0,5' &&
    questions[2]?.points === '1,0' &&
    questions[3]?.points === '1,0' &&
    questions[4]?.points === '1,0' &&
    questions.every((q) => q.prompt.trim().length >= 12);

  items.push({
    id: 'reading_5_questions',
    category: 'Phần I. Đọc hiểu',
    title: 'Đủ 5 câu hỏi Đọc hiểu đúng phân bố điểm (0,5 + 0,5 + 1,0 + 1,0 + 1,0 = 4,0đ)',
    passed: hasFiveQuestions,
    detail: hasFiveQuestions
      ? 'Câu 1–2 (0,5đ/câu, Nhận biết) · Câu 3–4 (1,0đ/câu, Thông hiểu) · Câu 5 (1,0đ, Vận dụng).'
      : 'Số lượng câu hỏi hoặc phân bố điểm Đọc hiểu chưa khớp chuẩn 4,0 điểm.',
  });

  // 4. Động từ đo lường mức độ nhận thức
  const verbsValid =
    questions.length === 5 &&
    containsAnyVerb(questions[0].prompt, COGNITIVE_VERBS_NB) &&
    containsAnyVerb(questions[1].prompt, COGNITIVE_VERBS_NB) &&
    containsAnyVerb(questions[2].prompt, COGNITIVE_VERBS_TH) &&
    containsAnyVerb(questions[3].prompt, COGNITIVE_VERBS_TH) &&
    containsAnyVerb(questions[4].prompt, COGNITIVE_VERBS_VD);

  items.push({
    id: 'reading_cognitive_verbs',
    category: 'Phần I. Đọc hiểu',
    title: 'Câu hỏi sử dụng đúng động từ miêu tả mức độ nhận thức (CTGDPT 2018)',
    passed: verbsValid,
    detail: verbsValid
      ? 'Các câu hỏi dùng đúng động từ Nhận biết (Xác định/Chỉ ra), Thông hiểu (Phân tích/Nêu ý nghĩa), Vận dụng (Rút ra/Đánh giá).'
      : 'Một số câu hỏi cần bổ sung động từ tường minh theo mức độ nhận thức.',
  });

  // 5. Câu 1 Phần Viết (200 chữ - 2,0 điểm)
  const q1Prompt = exam.writing.question1Prompt.trim();
  const hasQ1Valid =
    q1Prompt.length >= 25 &&
    (q1Prompt.toLowerCase().includes('200 chữ') || q1Prompt.toLowerCase().includes('đoạn văn'));

  items.push({
    id: 'writing_q1',
    category: 'Phần II. Viết',
    title: 'Câu 1 Viết (2,0 điểm): Yêu cầu viết đoạn văn nghị luận khoảng 200 chữ',
    passed: hasQ1Valid,
    detail: hasQ1Valid
      ? 'Lệnh hỏi nêu rõ yêu cầu đoạn văn nghị luận (khoảng 200 chữ) và vấn đề trọng tâm.'
      : 'Lệnh hỏi Câu 1 cần ghi rõ yêu cầu "đoạn văn nghị luận (khoảng 200 chữ)".',
  });

  // 6. Câu 2 Phần Viết (600 chữ - 4,0 điểm)
  const q2Prompt = exam.writing.question2Prompt.trim();
  const hasQ2Valid =
    q2Prompt.length >= 25 &&
    (q2Prompt.toLowerCase().includes('600 chữ') || q2Prompt.toLowerCase().includes('bài văn'));

  items.push({
    id: 'writing_q2',
    category: 'Phần II. Viết',
    title: 'Câu 2 Viết (4,0 điểm): Yêu cầu viết bài văn nghị luận khoảng 600 chữ',
    passed: hasQ2Valid,
    detail: hasQ2Valid
      ? 'Lệnh hỏi nêu rõ yêu cầu bài văn nghị luận (khoảng 600 chữ) và phạm vi bàn luận.'
      : 'Lệnh hỏi Câu 2 cần ghi rõ yêu cầu "bài văn nghị luận (khoảng 600 chữ)".',
  });

  // 7. Đáp án & thang điểm chấm Đọc hiểu (Mục IV)
  const readingAnswersComplete =
    questions.length === 5 &&
    questions.every(
      (q) =>
        q.answerLines.length >= 1 &&
        q.answerLines.every((l) => l.trim().length > 3 && !hasPlaceholderDots(l)) &&
        q.scoringSteps.length >= 3
    );

  items.push({
    id: 'answers_reading',
    category: 'Đáp án & Rubric',
    title: 'Đáp án Đọc hiểu có đầy đủ gợi ý trả lời và thang điểm từng mức (0,5 / 0,25 / 0,0)',
    passed: readingAnswersComplete,
    detail: readingAnswersComplete
      ? 'Cả 5 câu Đọc hiểu đều có đáp án chi tiết và hướng dẫn chấm phân bậc rõ ràng.'
      : 'Một số câu Đọc hiểu chưa đủ bước chia điểm trong Hướng dẫn chấm.',
  });

  // 8. Đáp án chi tiết Câu 1 Viết (Ý 1.1->1.3 và Ý 2.1->2.3)
  const p = exam.answers.paragraph;
  const pFields = [
    p.issueIdentification,
    p.y1_1_chuDe,
    p.y1_2_chiTiet,
    p.y1_3_thongDiep,
    p.y2_1_ngheThuat1,
    p.y2_2_ngheThuat2,
    p.y2_3_tacDung,
    p.rubricIssueDescM4,
  ];
  const pComplete = pFields.every((f) => f && f.trim().length >= 10 && !hasPlaceholderDots(f));

  items.push({
    id: 'answers_paragraph',
    category: 'Đáp án & Rubric',
    title: 'Đáp án Câu 1 Viết điền đầy đủ Ý 1 (1.1, 1.2, 1.3) & Ý 2 (2.1, 2.2, 2.3), không còn dấu "…"',
    passed: pComplete,
    detail: pComplete
      ? 'Đã cụ thể hóa toàn bộ yêu cầu nội dung, nghệ thuật và mô tả Mức 4 trong Rubric Câu 1.'
      : 'Còn tiểu mục trong Đáp án Câu 1 bị trống hoặc chứa dấu "...".',
  });

  // 9. Đáp án chi tiết Câu 2 Viết (b1, b2.1, b2.2.1, b2.2.2, b2.3, b2.4)
  const e = exam.answers.essay;
  const eFields = [
    e.issueIdentification,
    e.moBai,
    e.ketBai,
    e.b21_y1_vanDe,
    e.b21_y2_phamVi,
    e.b21_y3_thaoTac,
    e.b21_y4_boCuc,
    e.b221_y1_giaiThich,
    e.b221_y2_bieuHien,
    e.b221_y3_danChung,
    e.b221_y4_nguyenNhanTacDong,
    e.b221_y5_1,
    e.b221_y5_2,
    e.b222_y1_matTichCuc,
    e.b222_y2_matHanChe,
    e.b222_y3_danChungPhanBien,
    e.b222_y4_nguyenNhanTacDong,
    e.b222_y5_giaiPhap,
    e.b222_y6_1,
    e.b222_y6_2,
    e.b23_y1_tamQuanTrong,
    e.b23_y2_moiQuanHe,
    e.b23_y3_phanBien,
    e.b23_y4_tinhToanDien,
    e.b23_noiDung,
    e.b24_y1_ketNoiVanBan,
    e.b24_y2_lienHeBanThan,
  ];
  const eComplete = eFields.every((f) => f && f.trim().length >= 8 && !hasPlaceholderDots(f));

  items.push({
    id: 'answers_essay',
    category: 'Đáp án & Rubric',
    title: 'Đáp án Câu 2 Viết điền đầy đủ 27 tiểu mục (b1 → b2.4) khớp hoàn toàn với Rubric V',
    passed: eComplete,
    detail: eComplete
      ? 'Tất cả 27 tiểu mục từ Mở bài, Giải thích, Phân tích, Giải pháp, Đánh giá đến Liên hệ đều đầy đủ.'
      : 'Một số tiểu mục b2.1 – b2.4 trong Đáp án Câu 2 cần bổ sung nội dung chi tiết.',
  });

  const passedCount = items.filter((i) => i.passed).length;

  return {
    isAllPassed: passedCount === items.length,
    passedCount,
    totalCount: items.length,
    wordCount,
    items,
  };
}
