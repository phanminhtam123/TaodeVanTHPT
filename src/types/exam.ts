export type GradeLevel = '12' | '11' | '10';

export type WritingPairing = 'nlvh_2_nlxh_4' | 'nlxh_2_nlvh_4';

export interface GenreSpec {
  id: string;
  grade: GradeLevel;
  label: string;
  knttLessonRef: string;
  machNoiDungDoc: string;
  paragraphTargetLabel: string;
  docHieuEvalCriteria: string[];
  nhanBietIndicators: string[];
  thongHieuIndicators: string[];
  vanDungIndicators: string[];
  paragraphSpecDescription: string;
}

export interface ReadingQuestion {
  number: 1 | 2 | 3 | 4 | 5;
  level: 'Nhận biết' | 'Thông hiểu' | 'Vận dụng';
  points: string; // "0,5" or "1,0"
  prompt: string;
  answerLines: string[];
  scoringSteps: string[];
}

export interface WritingParagraphAnswer {
  titleSummary: string; // "Viết đoạn văn nghị luận (khoảng 200 chữ) trình bày ..."
  issueIdentification: string; // Xác định đúng vấn đề nghị luận: ...
  presentationNote: string; // Cách trình bày...
  evidenceNote: string; // Bằng chứng...
  // b. Yêu cầu cụ thể (1,5 điểm)
  y1_1_chuDe: string; // + Ý 1.1) Vấn đề, chủ đề được đặt ra: ...
  y1_2_chiTiet: string; // + Ý 1.2) Nhân vật, tình huống, chi tiết tiêu biểu: ...
  y1_3_thongDiep: string; // + Ý 1.3) Ý nghĩa, thông điệp: ...
  y2_1_ngheThuat1: string; // + Ý 2.1) Ngôi kể, điểm nhìn, cốt truyện, tình huống: ...
  y2_2_ngheThuat2: string; // + Ý 2.2) Ngôn ngữ, giọng điệu: ...
  y2_3_tacDung: string; // + Ý 2.3) Tác dụng của các yếu tố nghệ thuật: ...
  rubricIssueDescM4: string; // Mô tả cụ thể cho Rubric Câu 1 - Xác định đúng vấn đề nghị luận (Mức 4)
}

export interface WritingEssayAnswer {
  titleSummary: string; // "Viết bài văn nghị luận (khoảng 600 chữ) ..."
  issueIdentification: string; // Xác định đúng vấn đề nghị luận: vấn đề xã hội ...
  evidenceNote: string; // Sử dụng bằng chứng...
  // b1
  moBai: string;
  ketBai: string;
  // b2.1
  b21_y1_vanDe: string;
  b21_y2_phamVi: string;
  b21_y3_thaoTac: string;
  b21_y4_boCuc: string;
  // b2.2.1 Giải thích và nêu biểu hiện của vấn đề
  b221_y1_giaiThich: string;
  b221_y2_bieuHien: string;
  b221_y3_danChung: string;
  b221_y4_nguyenNhanTacDong: string;
  b221_y5_1: string;
  b221_y5_2: string;
  // b2.2.2 Phân tích nguyên nhân, tác động và đề xuất giải pháp
  b222_y1_matTichCuc: string;
  b222_y2_matHanChe: string;
  b222_y3_danChungPhanBien: string;
  b222_y4_nguyenNhanTacDong: string;
  b222_y5_giaiPhap: string;
  b222_y6_1: string;
  b222_y6_2: string;
  // b2.3 Đánh giá, mở rộng vấn đề
  b23_y1_tamQuanTrong: string;
  b23_y2_moiQuanHe: string;
  b23_y3_phanBien: string;
  b23_y4_tinhToanDien: string;
  b23_noiDung: string;
  // b2.4 Liên hệ, mở rộng
  b24_y1_ketNoiVanBan: string;
  b24_y2_lienHeBanThan: string;
}

export interface ExamDocument {
  id: string;
  updatedAt: string;
  // Administrative & Header Metadata
  departmentName: string; // SỞ GIÁO DỤC VÀ ĐÀO TẠO ...
  schoolName: string; // TRƯỜNG THPT ...
  examCode: string; // ĐỀ 54
  examTitle: string; // ĐỀ THAM KHẢO KÌ THI TN.THPT
  subjectName: string; // NGỮ VĂN
  schoolYear: string; // Năm học 2025 - 2026
  durationMinutes: number; // 120
  grade: GradeLevel;
  genreId: string;
  writingPairing: WritingPairing;

  // Section II custom/synced spec fields
  spec: {
    machNoiDungDoc: string;
    nhanBietIndicators: string[];
    thongHieuIndicators: string[];
    vanDungIndicators: string[];
    paragraphMachNoiDung: string;
    paragraphSpecDesc: string;
    essayMachNoiDung: string;
    essayNhanBiet: string[];
    essayThongHieu: string[];
    essayVanDung: string[];
    essayVanDungCao: string[];
  };

  // Section III: Exam Paper
  reading: {
    passageTitle: string;
    passageParagraphs: string[];
    passageSource: string; // Chú thích nguồn gốc rõ ràng
    docHieuEvalCriteria: string[];
    questions: ReadingQuestion[]; // Exactly 5 items
  };

  writing: {
    question1Lead: string; // Phần dẫn
    question1Prompt: string; // Phần lệnh hỏi (Viết đoạn văn nghị luận (khoảng 200 chữ)...)
    question2Lead: string; // Phần dẫn
    question2Prompt: string; // Phần lệnh hỏi (Viết bài văn nghị luận (khoảng 600 chữ)...)
  };

  // Section IV & V detailed answers
  answers: {
    paragraph: WritingParagraphAnswer;
    essay: WritingEssayAnswer;
  };
}

export interface GenerateExamRequest {
  grade: GradeLevel;
  genreId: string;
  writingPairing: WritingPairing;
  examTitle: string;
  examCode: string;
  departmentName: string;
  schoolName: string;
  schoolYear: string;
  durationMinutes: number;
  topicHint?: string;
  passageWordCount?: number;
  customPassage?: string;
  customPassageSource?: string;
}

export type RegenerateTarget = 'reading' | 'writing1' | 'writing2';

export type DocSectionView = 'all' | 'matrix' | 'spec' | 'exam' | 'answers' | 'rubric';

export type PipelineStageId = 'I' | 'II' | 'III' | 'IV' | 'V';

export type PipelineStageStatus = 'pending' | 'running' | 'completed' | 'error';

export interface PipelineStageInfo {
  id: PipelineStageId;
  roman: 'I' | 'II' | 'III' | 'IV' | 'V';
  title: string;
  description: string;
  sectionView: Exclude<DocSectionView, 'all'>;
  status: PipelineStageStatus;
  savedAt?: string;
  error?: string;
}

export interface ExamPipelineState {
  isActive: boolean;
  isCompletedAll: boolean;
  currentStageId: PipelineStageId | null;
  failedStageId: PipelineStageId | null;
  request: GenerateExamRequest;
  assignedExamCode: string;
  stages: Record<PipelineStageId, PipelineStageInfo>;
  partialExam: ExamDocument;
  updatedAt: string;
}
