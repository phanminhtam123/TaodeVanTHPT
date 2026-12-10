import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Packer,
  PageBreak,
  PageNumber,
  PageOrientation,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';
import { saveAs } from 'file-saver';
import { ExamDocument } from '../types/exam';
import { sanitizeExamDocument } from './wordCount';

export type DocxExportMode = 'full' | 'exam_only' | 'answers_only';

const FONT = 'Times New Roman';
const SIZE_BODY = 26; // 13pt (Chuẩn NĐ30/2020/NĐ-CP)
const SIZE_TITLE = 28; // 14pt
const SIZE_TABLE = 24; // 12pt
const SIZE_RUBRIC = 22; // 11pt

// 1 cm = 566.93 twips
const CM = 567;

const SINGLE_BORDER = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: '000000',
};

const ALL_BORDERS = {
  top: SINGLE_BORDER,
  bottom: SINGLE_BORDER,
  left: SINGLE_BORDER,
  right: SINGLE_BORDER,
};

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

const CELL_MARGINS = {
  top: 80,
  bottom: 80,
  left: 110,
  right: 110,
};

function run(
  text: string,
  opts?: { bold?: boolean; italics?: boolean; size?: number; underline?: boolean }
): TextRun {
  return new TextRun({
    text,
    font: FONT,
    size: opts?.size ?? SIZE_BODY,
    bold: opts?.bold ?? false,
    italics: opts?.italics ?? false,
    underline: opts?.underline ? {} : undefined,
    color: '000000',
  });
}

function para(
  children: (TextRun | string)[],
  opts?: {
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    before?: number;
    after?: number;
    firstLine?: number;
    line?: number;
    size?: number;
    bold?: boolean;
    italics?: boolean;
  }
): Paragraph {
  return new Paragraph({
    alignment: opts?.align ?? AlignmentType.LEFT,
    spacing: {
      before: opts?.before ?? 40,
      after: opts?.after ?? 40,
      line: opts?.line ?? 276, // 1.15 spacing chuẩn NĐ30
    },
    indent: opts?.firstLine ? { firstLine: opts.firstLine } : undefined,
    children: children.map((c) =>
      typeof c === 'string'
        ? run(c, { size: opts?.size, bold: opts?.bold, italics: opts?.italics })
        : c
    ),
  });
}

function cell(
  paragraphs: Paragraph[],
  opts?: {
    rowSpan?: number;
    columnSpan?: number;
    widthPct?: number;
    vAlign?: 'top' | 'center' | 'bottom';
    shade?: string;
    borders?: typeof ALL_BORDERS | typeof NO_BORDERS;
  }
): TableCell {
  return new TableCell({
    rowSpan: opts?.rowSpan,
    columnSpan: opts?.columnSpan,
    verticalAlign: opts?.vAlign ?? VerticalAlign.TOP,
    width: opts?.widthPct ? { size: opts.widthPct, type: WidthType.PERCENTAGE } : undefined,
    shading: opts?.shade
      ? { type: ShadingType.CLEAR, color: 'auto', fill: opts.shade }
      : undefined,
    borders: opts?.borders ?? ALL_BORDERS,
    margins: CELL_MARGINS,
    children: paragraphs,
  });
}

function simpleCell(
  text: string,
  opts?: {
    bold?: boolean;
    italics?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    rowSpan?: number;
    columnSpan?: number;
    widthPct?: number;
    vAlign?: 'top' | 'center' | 'bottom';
    size?: number;
    shade?: string;
  }
): TableCell {
  return cell(
    [
      para([text], {
        align: opts?.align ?? AlignmentType.LEFT,
        bold: opts?.bold,
        italics: opts?.italics,
        size: opts?.size ?? SIZE_TABLE,
        before: 20,
        after: 20,
      }),
    ],
    {
      rowSpan: opts?.rowSpan,
      columnSpan: opts?.columnSpan,
      widthPct: opts?.widthPct,
      vAlign: opts?.vAlign ?? VerticalAlign.CENTER,
      shade: opts?.shade,
    }
  );
}

function buildPageFooter(): Footer {
  return new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [
          new TextRun({
            children: [PageNumber.CURRENT],
            font: FONT,
            size: SIZE_BODY,
          }),
        ],
      }),
    ],
  });
}

function buildDocumentHeaderBlock(exam: ExamDocument): (Paragraph | Table)[] {
  const blocks: (Paragraph | Table)[] = [];

  if (exam.examCode.trim()) {
    blocks.push(
      new Table({
        width: { size: 18, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              simpleCell(exam.examCode.trim(), {
                bold: true,
                align: AlignmentType.CENTER,
                size: SIZE_BODY,
              }),
            ],
          }),
        ],
      })
    );
  }

  blocks.push(
    para([exam.examTitle.toUpperCase()], {
      align: AlignmentType.CENTER,
      bold: true,
      size: SIZE_TITLE,
      before: 100,
      after: 40,
    }),
    para([exam.subjectName.toUpperCase()], {
      align: AlignmentType.CENTER,
      bold: true,
      size: SIZE_TITLE,
      before: 20,
      after: 40,
    }),
    para(['-----oOo-----'], {
      align: AlignmentType.CENTER,
      bold: true,
      size: SIZE_BODY,
      before: 0,
      after: 140,
    })
  );

  return blocks;
}

function buildSectionIMatrix(exam: ExamDocument): (Paragraph | Table)[] {
  const matrixTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      // Header row 1
      new TableRow({
        tableHeader: true,
        children: [
          simpleCell('TT', { bold: true, align: AlignmentType.CENTER, rowSpan: 3, widthPct: 5 }),
          simpleCell('Thành phần năng lực', {
            bold: true,
            align: AlignmentType.CENTER,
            rowSpan: 3,
            widthPct: 16,
          }),
          simpleCell('Mạch nội dung', {
            bold: true,
            align: AlignmentType.CENTER,
            rowSpan: 3,
            widthPct: 16,
          }),
          simpleCell('Số câu', { bold: true, align: AlignmentType.CENTER, rowSpan: 3, widthPct: 7 }),
          simpleCell('Cấp độ tư duy', {
            bold: true,
            align: AlignmentType.CENTER,
            columnSpan: 7,
            widthPct: 56,
          }),
        ],
      }),
      // Header row 2
      new TableRow({
        tableHeader: true,
        children: [
          simpleCell('Nhận biết', { bold: true, align: AlignmentType.CENTER, columnSpan: 2 }),
          simpleCell('Thông hiểu', { bold: true, align: AlignmentType.CENTER, columnSpan: 2 }),
          simpleCell('Vận dụng', { bold: true, align: AlignmentType.CENTER, columnSpan: 2 }),
          simpleCell('Tổng %', { bold: true, align: AlignmentType.CENTER, rowSpan: 2 }),
        ],
      }),
      // Header row 3
      new TableRow({
        tableHeader: true,
        children: [
          simpleCell('Số câu', { align: AlignmentType.CENTER }),
          simpleCell('Tỉ lệ', { align: AlignmentType.CENTER }),
          simpleCell('Số câu', { align: AlignmentType.CENTER }),
          simpleCell('Tỉ lệ', { align: AlignmentType.CENTER }),
          simpleCell('Số câu', { align: AlignmentType.CENTER }),
          simpleCell('Tỉ lệ', { align: AlignmentType.CENTER }),
        ],
      }),
      // Row I: Năng lực Đọc
      new TableRow({
        children: [
          simpleCell('I', { align: AlignmentType.CENTER }),
          simpleCell('Năng lực Đọc', { align: AlignmentType.LEFT }),
          simpleCell('Văn bản đọc hiểu', { align: AlignmentType.LEFT }),
          simpleCell('5', { align: AlignmentType.CENTER }),
          simpleCell('2', { align: AlignmentType.CENTER }),
          simpleCell('10%', { align: AlignmentType.CENTER }),
          simpleCell('2', { align: AlignmentType.CENTER }),
          simpleCell('20%', { align: AlignmentType.CENTER }),
          simpleCell('1', { align: AlignmentType.CENTER }),
          simpleCell('10%', { align: AlignmentType.CENTER }),
          simpleCell('40%', { align: AlignmentType.CENTER }),
        ],
      }),
      // Row II.1: Đoạn văn nghị luận
      new TableRow({
        children: [
          simpleCell('II', { align: AlignmentType.CENTER, rowSpan: 2 }),
          simpleCell('Năng lực viết', { align: AlignmentType.LEFT, rowSpan: 2 }),
          simpleCell('Đoạn văn nghị luận', { align: AlignmentType.LEFT }),
          simpleCell('1', { align: AlignmentType.CENTER }),
          simpleCell('5%', { align: AlignmentType.CENTER, columnSpan: 2 }),
          simpleCell('5%', { align: AlignmentType.CENTER, columnSpan: 2 }),
          simpleCell('10%', { align: AlignmentType.CENTER, columnSpan: 2 }),
          simpleCell('20%', { align: AlignmentType.CENTER }),
        ],
      }),
      // Row II.2: Bài văn nghị luận
      new TableRow({
        children: [
          simpleCell('Bài văn nghị luận', { align: AlignmentType.LEFT }),
          simpleCell('1', { align: AlignmentType.CENTER }),
          simpleCell('7,5%', { align: AlignmentType.CENTER, columnSpan: 2 }),
          simpleCell('10%', { align: AlignmentType.CENTER, columnSpan: 2 }),
          simpleCell('22,5%', { align: AlignmentType.CENTER, columnSpan: 2 }),
          simpleCell('40%', { align: AlignmentType.CENTER }),
        ],
      }),
      // Row Tỉ lệ %
      new TableRow({
        children: [
          simpleCell('Tỉ lệ %', { bold: true, align: AlignmentType.CENTER, columnSpan: 3 }),
          simpleCell('', { align: AlignmentType.CENTER }),
          simpleCell('22,5%', { align: AlignmentType.CENTER, columnSpan: 2 }),
          simpleCell('35%', { align: AlignmentType.CENTER, columnSpan: 2 }),
          simpleCell('42,5%', { align: AlignmentType.CENTER, columnSpan: 2 }),
          simpleCell('100%', { align: AlignmentType.CENTER }),
        ],
      }),
      // Row Tổng
      new TableRow({
        children: [
          simpleCell('Tổng', { bold: true, align: AlignmentType.CENTER, columnSpan: 3 }),
          simpleCell('7', { bold: true, align: AlignmentType.CENTER }),
          simpleCell('100%', { bold: true, align: AlignmentType.CENTER, columnSpan: 7 }),
        ],
      }),
    ],
  });

  return [
    para(['I. MA TRẬN ĐỀ KIỂM TRA'], {
      bold: true,
      size: SIZE_BODY,
      before: 120,
      after: 100,
      firstLine: 500,
    }),
    matrixTable,
  ];
}

function buildSectionIISpec(exam: ExamDocument): (Paragraph | Table)[] {
  const { spec } = exam;

  const bulletParas = (items: string[]) =>
    items.map((item) =>
      para([`- ${item}`], {
        size: SIZE_TABLE,
        before: 25,
        after: 25,
        align: AlignmentType.JUSTIFIED,
      })
    );

  const essayCellParas: Paragraph[] = [
    para(['Nhận biết:'], { bold: true, size: SIZE_TABLE, before: 30, after: 20 }),
    ...bulletParas(spec.essayNhanBiet),
    para(['Thông hiểu:'], { bold: true, size: SIZE_TABLE, before: 40, after: 20 }),
    ...bulletParas(spec.essayThongHieu),
    para(['Vận dụng:'], { bold: true, size: SIZE_TABLE, before: 40, after: 20 }),
    ...bulletParas(spec.essayVanDung),
    para(['Vận dụng cao:'], { bold: true, size: SIZE_TABLE, before: 40, after: 20 }),
    ...bulletParas(spec.essayVanDungCao),
  ];

  const specTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          simpleCell('TT', { bold: true, align: AlignmentType.CENTER, widthPct: 5 }),
          simpleCell('Phần', { bold: true, align: AlignmentType.CENTER, widthPct: 9 }),
          simpleCell('Mạch nội dung', { bold: true, align: AlignmentType.CENTER, widthPct: 20 }),
          simpleCell('Câu hỏi', { bold: true, align: AlignmentType.CENTER, widthPct: 11 }),
          simpleCell('Mức độ kiến thức, kĩ năng cần kiểm tra, đánh giá', {
            bold: true,
            align: AlignmentType.CENTER,
            widthPct: 55,
          }),
        ],
      }),
      // I. Đọc - 1,2 Nhận biết
      new TableRow({
        children: [
          simpleCell('I', { bold: true, align: AlignmentType.CENTER, rowSpan: 3, vAlign: VerticalAlign.TOP }),
          simpleCell('Đọc', { bold: true, align: AlignmentType.LEFT, rowSpan: 3, vAlign: VerticalAlign.TOP }),
          simpleCell(spec.machNoiDungDoc, {
            align: AlignmentType.LEFT,
            rowSpan: 3,
            vAlign: VerticalAlign.TOP,
          }),
          simpleCell('1,2\n(Nhận biết)', {
            bold: true,
            align: AlignmentType.CENTER,
            vAlign: VerticalAlign.CENTER,
          }),
          cell(bulletParas(spec.nhanBietIndicators)),
        ],
      }),
      // I. Đọc - 3,4 Thông hiểu
      new TableRow({
        children: [
          simpleCell('3,4\n(Thông hiểu)', {
            bold: true,
            align: AlignmentType.CENTER,
            vAlign: VerticalAlign.CENTER,
          }),
          cell(bulletParas(spec.thongHieuIndicators)),
        ],
      }),
      // I. Đọc - 5 Vận dụng
      new TableRow({
        children: [
          simpleCell('5\n(Vận dụng)', {
            bold: true,
            align: AlignmentType.CENTER,
            vAlign: VerticalAlign.CENTER,
          }),
          cell(bulletParas(spec.vanDungIndicators)),
        ],
      }),
      // II. Viết - Câu 1
      new TableRow({
        children: [
          simpleCell('II', { bold: true, align: AlignmentType.CENTER, rowSpan: 2, vAlign: VerticalAlign.TOP }),
          simpleCell('Viết', { bold: true, align: AlignmentType.LEFT, rowSpan: 2, vAlign: VerticalAlign.TOP }),
          simpleCell(spec.paragraphMachNoiDung, {
            align: AlignmentType.LEFT,
            vAlign: VerticalAlign.TOP,
          }),
          simpleCell('1', { bold: true, align: AlignmentType.CENTER, vAlign: VerticalAlign.TOP }),
          cell([
            para([spec.paragraphSpecDesc], {
              size: SIZE_TABLE,
              align: AlignmentType.JUSTIFIED,
              before: 25,
              after: 25,
            }),
          ]),
        ],
      }),
      // II. Viết - Câu 2
      new TableRow({
        children: [
          simpleCell(spec.essayMachNoiDung, {
            align: AlignmentType.LEFT,
            vAlign: VerticalAlign.TOP,
          }),
          simpleCell('2', { bold: true, align: AlignmentType.CENTER, vAlign: VerticalAlign.TOP }),
          cell(essayCellParas),
        ],
      }),
    ],
  });

  return [
    para(['II. ĐẶC TẢ MA TRẬN'], {
      bold: true,
      size: SIZE_BODY,
      before: 180,
      after: 100,
      firstLine: 500,
    }),
    specTable,
  ];
}

function buildStudentAdminHeader(exam: ExamDocument): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          cell(
            [
              para([exam.departmentName.toUpperCase()], {
                align: AlignmentType.CENTER,
                size: SIZE_TABLE,
                before: 10,
                after: 10,
              }),
              para([exam.schoolName.toUpperCase()], {
                align: AlignmentType.CENTER,
                bold: true,
                size: SIZE_TABLE,
                before: 10,
                after: 20,
              }),
              para([exam.examCode ? `(${exam.examCode})` : '(Đề thi gồm có 02 trang)'], {
                align: AlignmentType.CENTER,
                italics: true,
                size: SIZE_RUBRIC,
                before: 10,
                after: 10,
              }),
            ],
            { widthPct: 45, borders: NO_BORDERS, vAlign: VerticalAlign.TOP }
          ),
          cell(
            [
              para([exam.examTitle.toUpperCase()], {
                align: AlignmentType.CENTER,
                bold: true,
                size: SIZE_TABLE,
                before: 10,
                after: 10,
              }),
              para([exam.schoolYear.toUpperCase()], {
                align: AlignmentType.CENTER,
                bold: true,
                size: SIZE_TABLE,
                before: 10,
                after: 10,
              }),
              para([`Môn: ${exam.subjectName.toUpperCase()} – Lớp ${exam.grade}`], {
                align: AlignmentType.CENTER,
                bold: true,
                size: SIZE_TABLE,
                before: 10,
                after: 10,
              }),
              para(
                [`Thời gian làm bài: ${exam.durationMinutes} phút, không kể thời gian phát đề`],
                {
                  align: AlignmentType.CENTER,
                  italics: true,
                  size: SIZE_RUBRIC,
                  before: 10,
                  after: 10,
                }
              ),
            ],
            { widthPct: 55, borders: NO_BORDERS, vAlign: VerticalAlign.TOP }
          ),
        ],
      }),
    ],
  });
}

function buildSectionIIIExamPaper(exam: ExamDocument, standalone: boolean): (Paragraph | Table)[] {
  const blocks: (Paragraph | Table)[] = [];

  if (standalone) {
    blocks.push(buildStudentAdminHeader(exam));
    blocks.push(
      para(['--------------------------------------------------------------------------------'], {
        align: AlignmentType.CENTER,
        before: 40,
        after: 100,
        size: SIZE_RUBRIC,
      })
    );
  } else {
    blocks.push(
      para(['III. ĐỀ KIỂM TRA'], {
        bold: true,
        size: SIZE_BODY,
        before: 180,
        after: 80,
        firstLine: 500,
      })
    );
  }

  blocks.push(
    para(['I. ĐỌC (4,0 điểm)'], {
      bold: true,
      size: SIZE_BODY,
      before: 60,
      after: 40,
      firstLine: 500,
    }),
    para(['Đọc văn bản:'], {
      bold: true,
      size: SIZE_BODY,
      before: 40,
      after: 60,
      firstLine: 500,
    })
  );

  if (exam.reading.passageTitle.trim()) {
    blocks.push(
      para([exam.reading.passageTitle.trim().toUpperCase()], {
        bold: true,
        align: AlignmentType.CENTER,
        size: SIZE_BODY,
        before: 60,
        after: 60,
      })
    );
  }

  exam.reading.passageParagraphs.forEach((p) => {
    if (p.trim()) {
      blocks.push(
        para([p.trim()], {
          align: AlignmentType.JUSTIFIED,
          firstLine: 500,
          before: 35,
          after: 35,
        })
      );
    }
  });

  if (exam.reading.passageSource.trim()) {
    blocks.push(
      para([exam.reading.passageSource.trim()], {
        align: AlignmentType.RIGHT,
        italics: true,
        before: 40,
        after: 80,
      })
    );
  }

  blocks.push(
    para(['Thực hiện các yêu cầu sau:'], {
      bold: true,
      firstLine: 500,
      before: 60,
      after: 50,
    })
  );

  exam.reading.questions.forEach((q) => {
    blocks.push(
      para(
        [
          run(`Câu ${q.number}. `, { bold: true }),
          run(`(${q.points} điểm) `),
          run(q.prompt),
        ],
        {
          align: AlignmentType.JUSTIFIED,
          firstLine: 500,
          before: 35,
          after: 35,
        }
      )
    );
  });

  blocks.push(
    para(['II. VIẾT (6,0 điểm)'], {
      bold: true,
      firstLine: 500,
      before: 120,
      after: 60,
    }),
    para([run('Câu 1. ', { bold: true }), run('(2,0 điểm)')], {
      firstLine: 500,
      before: 40,
      after: 30,
    })
  );

  if (exam.writing.question1Lead.trim()) {
    blocks.push(
      para([exam.writing.question1Lead.trim()], {
        align: AlignmentType.JUSTIFIED,
        firstLine: 500,
        before: 25,
        after: 25,
      })
    );
  }
  blocks.push(
    para([exam.writing.question1Prompt.trim()], {
      align: AlignmentType.JUSTIFIED,
      firstLine: 500,
      before: 25,
      after: 60,
    })
  );

  blocks.push(
    para([run('Câu 2. ', { bold: true }), run('(4,0 điểm)')], {
      firstLine: 500,
      before: 60,
      after: 30,
    })
  );

  if (exam.writing.question2Lead.trim()) {
    blocks.push(
      para([exam.writing.question2Lead.trim()], {
        align: AlignmentType.JUSTIFIED,
        firstLine: 500,
        before: 25,
        after: 25,
      })
    );
  }
  blocks.push(
    para([exam.writing.question2Prompt.trim()], {
      align: AlignmentType.JUSTIFIED,
      firstLine: 500,
      before: 25,
      after: 100,
    }),
    para(['-----------HẾT-----------'], {
      align: AlignmentType.CENTER,
      bold: true,
      before: 120,
      after: 60,
    })
  );

  if (standalone) {
    blocks.push(
      para(['(Thí sinh không được sử dụng tài liệu. Giám thị không giải thích gì thêm.)'], {
        align: AlignmentType.CENTER,
        italics: true,
        size: SIZE_TABLE,
        before: 40,
        after: 40,
      })
    );
  }

  return blocks;
}

function buildSectionIVAnswers(exam: ExamDocument): (Paragraph | Table)[] {
  const { reading, answers } = exam;
  const pAns = answers.paragraph;
  const eAns = answers.essay;

  const readingHeaderContent: Paragraph[] = [
    para(['ĐỌC HIỂU'], { bold: true, align: AlignmentType.CENTER, size: SIZE_TABLE, before: 20, after: 30 }),
    para(
      [
        `Giám khảo đánh giá bài làm của thí sinh theo các yêu cầu cần đạt về ${exam.spec.machNoiDungDoc.toLowerCase()} của Chương trình Ngữ văn 2018, cụ thể:`,
      ],
      { size: SIZE_TABLE, align: AlignmentType.JUSTIFIED }
    ),
    ...reading.docHieuEvalCriteria.map((c) =>
      para([`+ ${c}`], { size: SIZE_TABLE, align: AlignmentType.JUSTIFIED })
    ),
    para(
      [
        '- Bài làm chỉ cần trả lời ngắn gọn, đúng yêu cầu trọng tâm của các câu hỏi đọc hiểu; chấp nhận cách trình bày gạch đầu dòng các ý cần nêu.',
      ],
      { size: SIZE_TABLE, align: AlignmentType.JUSTIFIED }
    ),
  ];

  const readingQuestionRows = reading.questions.map(
    (q) =>
      new TableRow({
        children: [
          simpleCell(String(q.number), { align: AlignmentType.CENTER, vAlign: VerticalAlign.TOP }),
          cell([
            ...q.answerLines.map((line) =>
              para([line], { size: SIZE_TABLE, align: AlignmentType.JUSTIFIED, before: 20, after: 20 })
            ),
            para(['Hướng dẫn chấm:'], {
              bold: true,
              italics: true,
              size: SIZE_TABLE,
              before: 40,
              after: 20,
            }),
            ...q.scoringSteps.map((step) =>
              para([`- ${step}`], {
                italics: true,
                size: SIZE_TABLE,
                align: AlignmentType.JUSTIFIED,
                before: 15,
                after: 15,
              })
            ),
          ]),
          simpleCell(q.points, { align: AlignmentType.CENTER, vAlign: VerticalAlign.TOP }),
        ],
      })
  );

  const paragraphSpecificParas: Paragraph[] = [
    para(
      [
        run('b. Yêu cầu cụ thể: ', { bold: true, italics: true, size: SIZE_TABLE }),
        run(
          'Thí sinh triển khai đoạn văn theo trình tự hợp lí và sử dụng đúng các kĩ năng nghị luận.',
          { size: SIZE_TABLE }
        ),
      ],
      { align: AlignmentType.JUSTIFIED }
    ),
    para(['- Ý 1) Về nội dung:'], { bold: true, size: SIZE_TABLE }),
    para([`+ Ý 1.1) Vấn đề, chủ đề được đặt ra: ${pAns.y1_1_chuDe}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para([`+ Ý 1.2) Nhân vật, tình huống, chi tiết tiêu biểu: ${pAns.y1_2_chiTiet}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para([`+ Ý 1.3) Ý nghĩa, thông điệp: ${pAns.y1_3_thongDiep}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para(['- Ý 2) Về nghệ thuật:'], { bold: true, size: SIZE_TABLE }),
    para([`+ Ý 2.1) Ngôi kể, điểm nhìn, cốt truyện, tình huống: ${pAns.y2_1_ngheThuat1}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para([`+ Ý 2.2) Ngôn ngữ, giọng điệu: ${pAns.y2_2_ngheThuat2}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para([`+ Ý 2.3) Tác dụng của các yếu tố nghệ thuật: ${pAns.y2_3_tacDung}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para(
      [
        run('- Sáng tạo: ', { bold: true, size: SIZE_TABLE }),
        run('(đánh giá ở tiêu chí III của Rubric)', { italics: true, size: SIZE_TABLE }),
      ],
      { align: AlignmentType.JUSTIFIED }
    ),
    para(['+ Có ý tưởng đột phá, vượt ra ngoài Đáp án nhưng có sức thuyết phục.'], {
      size: SIZE_TABLE,
    }),
    para(['+ Có cách diễn đạt tinh tế, độc đáo.'], { size: SIZE_TABLE }),
  ];

  const essaySpecificParas: Paragraph[] = [
    para(
      [
        run('b. Yêu cầu cụ thể: ', { bold: true, italics: true, size: SIZE_TABLE }),
        run(
          'Thí sinh triển khai bài viết theo trình tự hợp lí và sử dụng đúng các kĩ năng nghị luận. Cần bảo đảm các yêu cầu sau:',
          { size: SIZE_TABLE }
        ),
      ],
      { align: AlignmentType.JUSTIFIED }
    ),
    para(['b1. Viết được mở bài và kết bài cho bài văn nghị luận'], {
      bold: true,
      italics: true,
      size: SIZE_TABLE,
    }),
    para([`- Mở bài: ${eAns.moBai}`], { size: SIZE_TABLE, align: AlignmentType.JUSTIFIED }),
    para([`- Kết bài: ${eAns.ketBai}`], { size: SIZE_TABLE, align: AlignmentType.JUSTIFIED }),
    para(['b2. Triển khai vấn đề nghị luận'], { bold: true, italics: true, size: SIZE_TABLE }),
    para(
      [
        'b2.1. Nhận diện được vấn đề nghị luận, phạm vi bàn luận, thao tác nghị luận chính và hệ thống luận điểm',
      ],
      { bold: true, italics: true, size: SIZE_TABLE }
    ),
    para([`- Ý 1) Vấn đề nghị luận: ${eAns.b21_y1_vanDe}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para([`- Ý 2) Phạm vi, đối tượng bàn luận: ${eAns.b21_y2_phamVi}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para([`- Ý 3) Thao tác nghị luận chính: ${eAns.b21_y3_thaoTac}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para([`- Ý 4) Bố cục và hệ thống luận điểm: ${eAns.b21_y4_boCuc}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para(['b2.2. Phân tích được các nội dung của vấn đề nghị luận'], {
      bold: true,
      italics: true,
      size: SIZE_TABLE,
    }),
    para(['b2.2.1. Giải thích và nêu biểu hiện của vấn đề'], {
      bold: true,
      italics: true,
      size: SIZE_TABLE,
    }),
    para(['* Nêu được các yếu tố hình thức/ biểu hiện:'], { italics: true, size: SIZE_TABLE }),
    para([`- Ý 1) Giải thích vấn đề (khái niệm, nội hàm): ${eAns.b221_y1_giaiThich}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para([`- Ý 2) Biểu hiện, thực trạng của vấn đề: ${eAns.b221_y2_bieuHien}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para([`- Ý 3) Dẫn chứng tiêu biểu từ đời sống và văn bản: ${eAns.b221_y3_danChung}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para(['* Phân tích các yếu tố đó để rút ra được các nội dung:'], {
      italics: true,
      size: SIZE_TABLE,
    }),
    para([`- Ý 4) Nguyên nhân, tác động của vấn đề: ${eAns.b221_y4_nguyenNhanTacDong}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para(['- Ý 5) Ý nghĩa, bài học:'], { size: SIZE_TABLE }),
    para([`+ Ý 5.1) ${eAns.b221_y5_1}`], { size: SIZE_TABLE, align: AlignmentType.JUSTIFIED }),
    para([`+ Ý 5.2) ${eAns.b221_y5_2}`], { size: SIZE_TABLE, align: AlignmentType.JUSTIFIED }),
    para(['b2.2.2. Phân tích nguyên nhân, tác động và đề xuất giải pháp'], {
      bold: true,
      italics: true,
      size: SIZE_TABLE,
    }),
    para(['* Nêu được các yếu tố hình thức/ biểu hiện:'], { italics: true, size: SIZE_TABLE }),
    para([`- Ý 1) Mặt tích cực, ý nghĩa của vấn đề: ${eAns.b222_y1_matTichCuc}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para([`- Ý 2) Mặt hạn chế, hệ quả của vấn đề: ${eAns.b222_y2_matHanChe}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para([`- Ý 3) Dẫn chứng, ý kiến phản biện tiêu biểu: ${eAns.b222_y3_danChungPhanBien}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para(['* Phân tích các yếu tố đó để rút ra được các nội dung:'], {
      italics: true,
      size: SIZE_TABLE,
    }),
    para([`- Ý 4) Nguyên nhân, tác động của vấn đề: ${eAns.b222_y4_nguyenNhanTacDong}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para([`- Ý 5) Giải pháp, bài học nhận thức và hành động: ${eAns.b222_y5_giaiPhap}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para(['- Ý 6) Ý nghĩa, bài học:'], { size: SIZE_TABLE }),
    para([`+ Ý 6.1) ${eAns.b222_y6_1}`], { size: SIZE_TABLE, align: AlignmentType.JUSTIFIED }),
    para([`+ Ý 6.2) ${eAns.b222_y6_2}`], { size: SIZE_TABLE, align: AlignmentType.JUSTIFIED }),
    para(['b2.3. Đánh giá, mở rộng vấn đề'], { bold: true, italics: true, size: SIZE_TABLE }),
    para(['* Đánh giá:'], { italics: true, size: SIZE_TABLE }),
    para([`- Ý 1) Tầm quan trọng, ý nghĩa của vấn đề: ${eAns.b23_y1_tamQuanTrong}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para([`- Ý 2) Mối quan hệ giữa các mặt của vấn đề: ${eAns.b23_y2_moiQuanHe}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para([`- Ý 3) Phản biện, đối thoại với ý kiến khác: ${eAns.b23_y3_phanBien}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para([`- Ý 4) Tính toàn diện, thuyết phục của lập luận: ${eAns.b23_y4_tinhToanDien}`], {
      size: SIZE_TABLE,
      align: AlignmentType.JUSTIFIED,
    }),
    para(
      [
        run('* Nội dung: ', { italics: true, size: SIZE_TABLE }),
        run(eAns.b23_noiDung, { size: SIZE_TABLE }),
      ],
      { align: AlignmentType.JUSTIFIED }
    ),
    para(['b2.4. Liên hệ, mở rộng'], { bold: true, italics: true, size: SIZE_TABLE }),
    para(
      [
        `- Ý 1) Kết nối với các văn bản, tác phẩm khác để mở rộng, làm sâu sắc vấn đề: ${eAns.b24_y1_ketNoiVanBan}`,
      ],
      { size: SIZE_TABLE, align: AlignmentType.JUSTIFIED }
    ),
    para(
      [
        `- Ý 2) Liên hệ với thực tế đời sống hoặc bản thân để rút ra bài học nhận thức và hành động: ${eAns.b24_y2_lienHeBanThan}`,
      ],
      { size: SIZE_TABLE, align: AlignmentType.JUSTIFIED }
    ),
    para(
      [
        run('b3. Sáng tạo ', { bold: true, italics: true, size: SIZE_TABLE }),
        run('(đánh giá ở tiêu chí III của Rubric)', { italics: true, size: SIZE_TABLE }),
      ],
      { align: AlignmentType.JUSTIFIED }
    ),
    para(['- Có những ý đột phá, vượt ra ngoài Đáp án nhưng có sức thuyết phục.'], {
      size: SIZE_TABLE,
    }),
    para(['- Có cách diễn đạt tinh tế, độc đáo.'], { size: SIZE_TABLE }),
  ];

  const answersTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          simpleCell('Phần', { bold: true, align: AlignmentType.CENTER, widthPct: 8 }),
          simpleCell('Câu', { bold: true, align: AlignmentType.CENTER, widthPct: 8 }),
          simpleCell('Nội dung', { bold: true, align: AlignmentType.CENTER, widthPct: 74 }),
          simpleCell('Điểm', { bold: true, align: AlignmentType.CENTER, widthPct: 10 }),
        ],
      }),
      // Phần I header row (rowSpan 6 = header + 5 reading questions)
      new TableRow({
        children: [
          simpleCell('I', { bold: true, align: AlignmentType.CENTER, rowSpan: 6, vAlign: VerticalAlign.TOP }),
          simpleCell('', { align: AlignmentType.CENTER }),
          cell(readingHeaderContent),
          simpleCell('4,0', { bold: true, align: AlignmentType.CENTER, vAlign: VerticalAlign.TOP }),
        ],
      }),
      ...readingQuestionRows,
      // Phần II header row (rowSpan 7 = header + Q1 title + Q1a + Q1b + Q2 title + Q2a + Q2b)
      new TableRow({
        children: [
          simpleCell('II', { bold: true, align: AlignmentType.CENTER, rowSpan: 7, vAlign: VerticalAlign.TOP }),
          simpleCell('', { align: AlignmentType.CENTER }),
          simpleCell('VIẾT', { bold: true, align: AlignmentType.CENTER }),
          simpleCell('6,0', { bold: true, align: AlignmentType.CENTER }),
        ],
      }),
      // Câu 1 Title
      new TableRow({
        children: [
          simpleCell('1', { align: AlignmentType.CENTER, rowSpan: 3, vAlign: VerticalAlign.TOP }),
          cell([
            para([pAns.titleSummary], { bold: true, size: SIZE_TABLE, align: AlignmentType.JUSTIFIED }),
            para(['(Thực hiện theo Rubric chấm điểm chi tiết ở mục V)'], {
              italics: true,
              size: SIZE_TABLE,
            }),
          ]),
          simpleCell('2,0', { bold: true, align: AlignmentType.CENTER, vAlign: VerticalAlign.TOP }),
        ],
      }),
      // Câu 1 a
      new TableRow({
        children: [
          cell([
            para(['Đoạn văn đáp ứng được các yêu cầu sau:'], { size: SIZE_TABLE }),
            para(
              [
                run('a. Yêu cầu chung: ', { bold: true, italics: true, size: SIZE_TABLE }),
                run(
                  'Xác định đúng vấn đề; bảo đảm yêu cầu về hình thức, ngôn ngữ, dung lượng và sử dụng bằng chứng.',
                  { size: SIZE_TABLE }
                ),
              ],
              { align: AlignmentType.JUSTIFIED }
            ),
            para([`- Xác định đúng vấn đề nghị luận: ${pAns.issueIdentification}`], {
              size: SIZE_TABLE,
              align: AlignmentType.JUSTIFIED,
            }),
            para([`- Cách trình bày: ${pAns.presentationNote}`], { size: SIZE_TABLE }),
            para(['- Dung lượng đoạn văn: khoảng 200 chữ.'], { size: SIZE_TABLE }),
            para([`- Bằng chứng: ${pAns.evidenceNote}`], {
              size: SIZE_TABLE,
              align: AlignmentType.JUSTIFIED,
            }),
          ]),
          simpleCell('0,5', { align: AlignmentType.CENTER, vAlign: VerticalAlign.TOP }),
        ],
      }),
      // Câu 1 b
      new TableRow({
        children: [
          cell(paragraphSpecificParas),
          simpleCell('1,5', { align: AlignmentType.CENTER, vAlign: VerticalAlign.TOP }),
        ],
      }),
      // Câu 2 Title
      new TableRow({
        children: [
          simpleCell('2', { align: AlignmentType.CENTER, rowSpan: 3, vAlign: VerticalAlign.TOP }),
          cell([
            para([eAns.titleSummary], { bold: true, size: SIZE_TABLE, align: AlignmentType.JUSTIFIED }),
            para(['(Thực hiện theo Rubric chấm điểm chi tiết ở mục V)'], {
              italics: true,
              size: SIZE_TABLE,
            }),
          ]),
          simpleCell('4,0', { bold: true, align: AlignmentType.CENTER, vAlign: VerticalAlign.TOP }),
        ],
      }),
      // Câu 2 a
      new TableRow({
        children: [
          cell([
            para(['Bài văn đáp ứng được các yêu cầu sau:'], { size: SIZE_TABLE }),
            para(
              [
                run('a. Yêu cầu chung: ', { bold: true, italics: true, size: SIZE_TABLE }),
                run(
                  'Xác định đúng vấn đề; bảo đảm yêu cầu về ngôn ngữ, dung lượng và sử dụng bằng chứng.',
                  { size: SIZE_TABLE }
                ),
              ],
              { align: AlignmentType.JUSTIFIED }
            ),
            para([`- Xác định đúng vấn đề nghị luận: ${eAns.issueIdentification}`], {
              size: SIZE_TABLE,
              align: AlignmentType.JUSTIFIED,
            }),
            para(['- Bảo đảm yêu cầu về dung lượng bài văn: khoảng 600 chữ.'], { size: SIZE_TABLE }),
            para([`- Sử dụng bằng chứng: ${eAns.evidenceNote}`], {
              size: SIZE_TABLE,
              align: AlignmentType.JUSTIFIED,
            }),
          ]),
          simpleCell('0,5', { align: AlignmentType.CENTER, vAlign: VerticalAlign.TOP }),
        ],
      }),
      // Câu 2 b
      new TableRow({
        children: [
          cell(essaySpecificParas),
          simpleCell('3,5', { align: AlignmentType.CENTER, vAlign: VerticalAlign.TOP }),
        ],
      }),
      // Tổng điểm
      new TableRow({
        children: [
          simpleCell('Tổng điểm', { bold: true, align: AlignmentType.CENTER, columnSpan: 3 }),
          simpleCell('10,0', { bold: true, align: AlignmentType.CENTER }),
        ],
      }),
    ],
  });

  return [
    para(['IV. ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM'], {
      bold: true,
      size: SIZE_BODY,
      before: 100,
      after: 60,
      firstLine: 500,
    }),
    para(['Đáp án và hướng dẫn chấm'], {
      bold: true,
      size: SIZE_BODY,
      before: 40,
      after: 80,
    }),
    answersTable,
  ];
}

function buildSectionVRubric(exam: ExamDocument): (Paragraph | Table)[] {
  const m4IssueDesc =
    exam.answers.paragraph.rubricIssueDescM4 ||
    'Xác định đúng vấn đề nghị luận: khía cạnh nội dung hoặc nghệ thuật của văn bản theo yêu cầu của đề.';

  const rPara = (lines: string[]) =>
    lines.map((l) => para([l], { size: SIZE_RUBRIC, before: 15, after: 15, align: AlignmentType.LEFT }));

  const rubricTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      // Header Row
      new TableRow({
        tableHeader: true,
        children: [
          simpleCell('Câu', { bold: true, align: AlignmentType.CENTER, widthPct: 7, size: SIZE_RUBRIC }),
          simpleCell('Tiêu chí', { bold: true, align: AlignmentType.CENTER, widthPct: 11, size: SIZE_RUBRIC }),
          simpleCell('Thành phần nội dung', {
            bold: true,
            align: AlignmentType.CENTER,
            widthPct: 14,
            size: SIZE_RUBRIC,
          }),
          simpleCell('Mức 4', { bold: true, align: AlignmentType.CENTER, widthPct: 22, size: SIZE_RUBRIC }),
          simpleCell('Mức 3', { bold: true, align: AlignmentType.CENTER, widthPct: 16, size: SIZE_RUBRIC }),
          simpleCell('Mức 2', { bold: true, align: AlignmentType.CENTER, widthPct: 15, size: SIZE_RUBRIC }),
          simpleCell('Mức 1', { bold: true, align: AlignmentType.CENTER, widthPct: 15, size: SIZE_RUBRIC }),
        ],
      }),

      // ============ CÂU 1 (2,0 điểm) — 9 rows total ============
      // Row 1: Score brackets
      new TableRow({
        children: [
          simpleCell('Câu 1\n(2,0 điểm)', {
            bold: true,
            align: AlignmentType.CENTER,
            rowSpan: 9,
            vAlign: VerticalAlign.TOP,
            size: SIZE_RUBRIC,
          }),
          simpleCell('', { columnSpan: 2, size: SIZE_RUBRIC }),
          simpleCell('(1,75 – 2,0 điểm)', { bold: true, align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('(1,25 – 1,5 điểm)', { bold: true, align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('(0,75 – 1,0 điểm)', { bold: true, align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('(0,0 – 0,5 điểm)', { bold: true, align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
        ],
      }),
      // Row 2: I. Nội dung kiến thức -> Xác định đúng vấn đề (desc)
      new TableRow({
        children: [
          simpleCell('I. Nội dung kiến thức\n(1,25 điểm)', {
            bold: true,
            align: AlignmentType.LEFT,
            rowSpan: 4,
            vAlign: VerticalAlign.TOP,
            size: SIZE_RUBRIC,
          }),
          simpleCell('Xác định đúng vấn đề nghị luận (0,25 điểm)', {
            bold: true,
            align: AlignmentType.LEFT,
            rowSpan: 2,
            vAlign: VerticalAlign.TOP,
            size: SIZE_RUBRIC,
          }),
          cell(rPara([`- ${m4IssueDesc}`])),
          cell(rPara(['- Xác định đúng vấn đề nhưng chưa đầy đủ.'])),
          cell(rPara(['- Xác định được một phần vấn đề, còn chung chung.'])),
          cell(rPara(['- Không xác định được hoặc xác định sai vấn đề nghị luận.'])),
        ],
      }),
      // Row 3: Scores for Xác định đúng vấn đề
      new TableRow({
        children: [
          simpleCell('0,25 điểm', { align: AlignmentType.CENTER, columnSpan: 3, size: SIZE_RUBRIC }),
          simpleCell('0,0 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
        ],
      }),
      // Row 4: Các ý triển khai (desc)
      new TableRow({
        children: [
          simpleCell('Các ý triển khai\n(1,0 điểm)', {
            bold: true,
            align: AlignmentType.LEFT,
            rowSpan: 2,
            vAlign: VerticalAlign.TOP,
            size: SIZE_RUBRIC,
          }),
          cell(
            rPara([
              'Nêu đủ 03 ý trong ý 1 (ý 1.1, 1.2, 1.3) và nêu được 01 ý trong ý 2 (ý 2.1, 2.2, 2.3) ở mục “b. Yêu cầu cụ thể” của Đáp án.',
            ])
          ),
          cell(rPara(['- Nêu được 02 ý trong ý 1 và 01 ý trong ý 2.'])),
          cell(
            rPara([
              '- Nêu được 01 ý trong ý 1 và 01 ý trong ý 2; hoặc nêu được 03 ý trong ý 1; hoặc nêu được 03 ý trong ý 2.',
            ])
          ),
          cell(
            rPara([
              '- Nêu được 01 ý trong ý 1; hoặc nêu được 01 ý trong ý 2; hoặc nêu được 02 ý trong ý 2.',
            ])
          ),
        ],
      }),
      // Row 5: Scores for Các ý triển khai
      new TableRow({
        children: [
          simpleCell('1,0 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('0,75 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('0,5 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('0,25 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
        ],
      }),
      // Row 6: II. Kĩ năng phân tích và lập luận (desc)
      new TableRow({
        children: [
          simpleCell('II. Kĩ năng phân tích và lập luận (0,5 điểm)', {
            bold: true,
            align: AlignmentType.LEFT,
            rowSpan: 2,
            columnSpan: 2,
            vAlign: VerticalAlign.TOP,
            size: SIZE_RUBRIC,
          }),
          cell(
            rPara([
              '- Trình bày được quan điểm của bản thân.',
              '- Lựa chọn được thao tác nghị luận phù hợp.',
              '- Lập luận chặt chẽ, logic, có 01 bằng chứng thuyết phục.',
            ])
          ),
          cell(rPara(['- Đáp ứng được 02 trong 03 yêu cầu như Mức 4.'])),
          cell(rPara(['- Đáp ứng được 01 trong 03 yêu cầu như Mức 4.'])),
          cell(rPara(['- Không đáp ứng được yêu cầu nào như Mức 4.'])),
        ],
      }),
      // Row 7: Scores for II
      new TableRow({
        children: [
          simpleCell('0,5 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('0,25 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('0,0 điểm', { align: AlignmentType.CENTER, columnSpan: 2, size: SIZE_RUBRIC }),
        ],
      }),
      // Row 8: III. Hình thức, ngôn ngữ và sáng tạo (desc)
      new TableRow({
        children: [
          simpleCell('III. Hình thức, ngôn ngữ và sáng tạo (0,25 điểm)', {
            bold: true,
            align: AlignmentType.LEFT,
            rowSpan: 2,
            columnSpan: 2,
            vAlign: VerticalAlign.TOP,
            size: SIZE_RUBRIC,
          }),
          cell(
            rPara([
              '- Bảo đảm cách thức trình bày đoạn văn.',
              '- Dung lượng: 200 ± 100 chữ.',
              '- Hành văn trong sáng, giàu cảm xúc, đúng ngữ pháp tiếng Việt, không có lỗi chính tả; trình bày khoa học, rõ ràng, sạch đẹp.',
              '- Sáng tạo: có ý đột phá, vượt ra ngoài Đáp án nhưng có sức thuyết phục; có cách diễn đạt tinh tế, độc đáo.',
            ])
          ),
          cell(rPara(['- Thí sinh đáp ứng được 03 trong 04 yêu cầu như Mức 4.'])),
          cell(rPara(['- Thí sinh đáp ứng được 02 trong 04 yêu cầu như Mức 4.'])),
          cell(rPara(['- Thí sinh đáp ứng được 01 trong 04 yêu cầu như Mức 4.'])),
        ],
      }),
      // Row 9: Scores for III
      new TableRow({
        children: [
          simpleCell('0,25 điểm', { align: AlignmentType.CENTER, columnSpan: 2, size: SIZE_RUBRIC }),
          simpleCell('0,0 điểm', { align: AlignmentType.CENTER, columnSpan: 2, size: SIZE_RUBRIC }),
        ],
      }),

      // ============ CÂU 2 (4,0 điểm) — 15 rows total ============
      // Row 1: Score brackets
      new TableRow({
        children: [
          simpleCell('Câu 2\n(4,0 điểm)', {
            bold: true,
            align: AlignmentType.CENTER,
            rowSpan: 15,
            vAlign: VerticalAlign.TOP,
            size: SIZE_RUBRIC,
          }),
          simpleCell('', { columnSpan: 2, size: SIZE_RUBRIC }),
          simpleCell('(3,0 – 4,0 điểm)', { bold: true, align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('(2,0 – 2,75 điểm)', { bold: true, align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('(0,75 – 1,75 điểm)', { bold: true, align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('(0,0 – 0,5 điểm)', { bold: true, align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
        ],
      }),
      // Row 2: I. Nội dung kiến thức (rowSpan 10) -> b2.1
      new TableRow({
        children: [
          simpleCell('I. Nội dung kiến thức\n(2,5 điểm)', {
            bold: true,
            align: AlignmentType.LEFT,
            rowSpan: 10,
            vAlign: VerticalAlign.TOP,
            size: SIZE_RUBRIC,
          }),
          simpleCell(
            'b2.1. Vấn đề nghị luận, phạm vi bàn luận, thao tác nghị luận chính và hệ thống luận điểm (0,25 điểm)',
            { bold: true, align: AlignmentType.LEFT, rowSpan: 2, vAlign: VerticalAlign.TOP, size: SIZE_RUBRIC }
          ),
          cell(
            rPara([
              '- Nêu được chính xác các yếu tố: vấn đề nghị luận, phạm vi bàn luận, thao tác nghị luận chính và hệ thống luận điểm như Đáp án.',
            ])
          ),
          cell(
            rPara(['- Nêu được chính xác 03 trong 04 ý.', '- Nêu được 04 ý nhưng chưa đầy đủ.'])
          ),
          cell(
            rPara(['- Nêu được chính xác 02 trong 04 ý.', '- Nêu được 03 ý nhưng chưa đầy đủ.'])
          ),
          cell(rPara(['- Nêu được chính xác 01 trong 04 ý.'])),
        ],
      }),
      // Row 3: Scores b2.1
      new TableRow({
        children: [
          simpleCell('0,25 điểm', { align: AlignmentType.CENTER, columnSpan: 3, size: SIZE_RUBRIC }),
          simpleCell('0,0 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
        ],
      }),
      // Row 4: b2.2.1
      new TableRow({
        children: [
          simpleCell('b2.2.1. Giải thích và nêu biểu hiện của vấn đề (0,75 điểm)', {
            bold: true,
            align: AlignmentType.LEFT,
            rowSpan: 2,
            vAlign: VerticalAlign.TOP,
            size: SIZE_RUBRIC,
          }),
          cell(
            rPara([
              '- Nêu được đầy đủ các yếu tố hình thức/ biểu hiện như Đáp án (ý 1, ý 2, ý 3).',
              '- Phân tích được các yếu tố đó để rút ra nội dung như Đáp án (ý 4, ý 5).',
            ])
          ),
          cell(
            rPara([
              '- Nêu được chính xác 02 trong 03 ý hình thức/ biểu hiện.',
              '- Phân tích được ý 4 và ý 5.1 hoặc ý 5.2.',
            ])
          ),
          cell(
            rPara([
              '- Nêu được chính xác 01 trong 03 ý hình thức/ biểu hiện.',
              '- Phân tích được ý 4 hoặc ý 5.1 hoặc ý 5.2.',
            ])
          ),
          cell(rPara(['- Không nêu được ý nào.'])),
        ],
      }),
      // Row 5: Scores b2.2.1
      new TableRow({
        children: [
          simpleCell('0,75 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('0,5 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('0,25 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('0,0 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
        ],
      }),
      // Row 6: b2.2.2
      new TableRow({
        children: [
          simpleCell('b2.2.2. Phân tích nguyên nhân, tác động và đề xuất giải pháp (0,75 điểm)', {
            bold: true,
            align: AlignmentType.LEFT,
            rowSpan: 2,
            vAlign: VerticalAlign.TOP,
            size: SIZE_RUBRIC,
          }),
          cell(
            rPara([
              '- Nêu được đầy đủ các yếu tố hình thức/ biểu hiện như Đáp án (ý 1, ý 2, ý 3).',
              '- Phân tích được các yếu tố đó để rút ra nội dung như Đáp án (ý 4, ý 5, ý 6).',
            ])
          ),
          cell(
            rPara([
              '- Nêu được chính xác 02 trong 03 ý hình thức/ biểu hiện.',
              '- Phân tích được ý 4, ý 5 và ý 6.1 hoặc ý 6.2.',
            ])
          ),
          cell(
            rPara([
              '- Nêu được chính xác 01 trong 03 ý hình thức/ biểu hiện.',
              '- Phân tích được ý 4 hoặc ý 5 hoặc ý 6.1 hoặc ý 6.2.',
            ])
          ),
          cell(rPara(['- Không nêu được ý nào.'])),
        ],
      }),
      // Row 7: Scores b2.2.2
      new TableRow({
        children: [
          simpleCell('0,75 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('0,5 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('0,25 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('0,0 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
        ],
      }),
      // Row 8: b2.3
      new TableRow({
        children: [
          simpleCell('b2.3. Đánh giá, mở rộng vấn đề (0,5 điểm)', {
            bold: true,
            align: AlignmentType.LEFT,
            rowSpan: 2,
            vAlign: VerticalAlign.TOP,
            size: SIZE_RUBRIC,
          }),
          cell(
            rPara([
              '- Đánh giá được 03 trong 04 ý (đặc sắc nghệ thuật/ khía cạnh đánh giá) như Đáp án.',
              '- Đánh giá được nội dung như Đáp án.',
            ])
          ),
          cell(rPara(['- Đánh giá được 02 trong 04 ý.', '- Đánh giá được nội dung.'])),
          cell(rPara(['- Đánh giá được 01 trong 04 ý.', '- Đánh giá được nội dung.'])),
          cell(rPara(['- Chưa đánh giá được ý nào.'])),
        ],
      }),
      // Row 9: Scores b2.3
      new TableRow({
        children: [
          simpleCell('0,5 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('0,25 điểm', { align: AlignmentType.CENTER, columnSpan: 2, size: SIZE_RUBRIC }),
          simpleCell('0,0 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
        ],
      }),
      // Row 10: b2.4
      new TableRow({
        children: [
          simpleCell('b2.4. Liên hệ, mở rộng (0,25 điểm)', {
            bold: true,
            align: AlignmentType.LEFT,
            rowSpan: 2,
            vAlign: VerticalAlign.TOP,
            size: SIZE_RUBRIC,
          }),
          cell(
            rPara([
              '- Kết nối với các văn bản khác để mở rộng, làm sâu sắc vấn đề một cách thuyết phục.',
              '- Rút ra được bài học nhận thức và hành động sâu sắc, có ý nghĩa.',
            ])
          ),
          cell(rPara(['- Triển khai được 01 trong 02 ý.'])),
          cell(rPara(['- Triển khai được 01 ý nhưng còn chung chung.'])),
          cell(rPara(['- Chưa triển khai được cả 02 ý.'])),
        ],
      }),
      // Row 11: Scores b2.4
      new TableRow({
        children: [
          simpleCell('0,25 điểm', { align: AlignmentType.CENTER, columnSpan: 3, size: SIZE_RUBRIC }),
          simpleCell('0,0 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
        ],
      }),
      // Row 12: II. Kĩ năng phân tích và lập luận (0,75 điểm)
      new TableRow({
        children: [
          simpleCell('II. Kĩ năng phân tích và lập luận (0,75 điểm)', {
            bold: true,
            align: AlignmentType.LEFT,
            rowSpan: 2,
            columnSpan: 2,
            vAlign: VerticalAlign.TOP,
            size: SIZE_RUBRIC,
          }),
          cell(
            rPara([
              '- Biết lựa chọn các luận điểm, lí lẽ, bằng chứng tiêu biểu và mối quan hệ giữa chúng để làm rõ vấn đề.',
              '- Sử dụng thành thạo các kĩ năng nghị luận (xác định, triển khai vấn đề nghị luận; sử dụng lí lẽ, bằng chứng; các thao tác nghị luận) để phân tích, đánh giá vấn đề.',
              '- Biết liên hệ, kết nối với các văn bản khác và đời sống một cách thuyết phục.',
            ])
          ),
          cell(rPara(['- Đáp ứng được 02 trong 03 yêu cầu như Mức 4.'])),
          cell(
            rPara(['- Đáp ứng được 01 trong 03 yêu cầu như Mức 4 (chưa thành thạo các kĩ năng nghị luận).'])
          ),
          cell(
            rPara([
              '- Chưa lựa chọn được các chi tiết, luận điểm tiêu biểu.',
              '- Chưa biết cách tổ chức lập luận.',
            ])
          ),
        ],
      }),
      // Row 13: Scores II
      new TableRow({
        children: [
          simpleCell('0,75 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('0,5 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('0,25 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('0,0 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
        ],
      }),
      // Row 14: III. Hình thức, ngôn ngữ và sáng tạo (0,75 điểm)
      new TableRow({
        children: [
          simpleCell('III. Hình thức, ngôn ngữ và sáng tạo (0,75 điểm)', {
            bold: true,
            align: AlignmentType.LEFT,
            rowSpan: 2,
            columnSpan: 2,
            vAlign: VerticalAlign.TOP,
            size: SIZE_RUBRIC,
          }),
          cell(
            rPara([
              '- Bố cục 3 phần rõ ràng (Mở bài - Thân bài - Kết bài).',
              '- Dung lượng: 600 ± 200 chữ.',
              '- Hành văn trong sáng, giàu cảm xúc, đúng ngữ pháp tiếng Việt, không có lỗi chính tả; trình bày khoa học, rõ ràng, sạch đẹp.',
              '- Sáng tạo: có những ý đột phá, vượt ra ngoài Đáp án nhưng có sức thuyết phục; có cách diễn đạt tinh tế, độc đáo.',
            ])
          ),
          cell(rPara(['- Đáp ứng được 03 trong 04 yêu cầu như Mức 4.'])),
          cell(rPara(['- Đáp ứng được 02 trong 04 yêu cầu như Mức 4.'])),
          cell(
            rPara([
              '- Đáp ứng được 01 trong 04 yêu cầu như Mức 4 hoặc chỉ viết được mở bài mà không có thân bài, kết bài.',
            ])
          ),
        ],
      }),
      // Row 15: Scores III
      new TableRow({
        children: [
          simpleCell('0,75 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('0,5 điểm', { align: AlignmentType.CENTER, size: SIZE_RUBRIC }),
          simpleCell('0,25 điểm', { align: AlignmentType.CENTER, columnSpan: 2, size: SIZE_RUBRIC }),
        ],
      }),
    ],
  });

  return [
    para(['V. RUBRIC CHẤM ĐIỂM PHẦN “II. VIẾT”'], {
      bold: true,
      size: SIZE_BODY,
      before: 60,
      after: 100,
      firstLine: 500,
    }),
    rubricTable,
    para(['----------- HẾT -----------'], {
      align: AlignmentType.CENTER,
      bold: true,
      before: 160,
      after: 40,
    }),
  ];
}

export async function exportExamToDocx(
  rawExam: ExamDocument,
  mode: DocxExportMode
): Promise<void> {
  const exam = sanitizeExamDocument(rawExam);
  const portraitProps = {
    page: {
      size: {
        width: 11906, // A4 210mm
        height: 16838, // A4 297mm
        orientation: PageOrientation.PORTRAIT,
      },
      // Chuẩn Nghị định 30/2020/NĐ-CP: Trên 2cm, Dưới 2cm, Trái 3cm, Phải 1.5cm
      margin: {
        top: Math.round(2.0 * CM),
        bottom: Math.round(2.0 * CM),
        left: Math.round(3.0 * CM),
        right: Math.round(1.5 * CM),
      },
    },
  };

  const landscapeProps = {
    page: {
      size: {
        width: 11906,
        height: 16838,
        orientation: PageOrientation.LANDSCAPE,
      },
      // Khổ ngang cho bảng Rubric 7 cột (đúng theo mẫu trang 7–10)
      margin: {
        top: Math.round(1.5 * CM),
        bottom: Math.round(1.5 * CM),
        left: Math.round(2.0 * CM),
        right: Math.round(2.0 * CM),
      },
    },
  };

  const sections = [];

  if (mode === 'exam_only') {
    sections.push({
      properties: portraitProps,
      footers: { default: buildPageFooter() },
      children: buildSectionIIIExamPaper(exam, true),
    });
  } else if (mode === 'answers_only') {
    sections.push(
      {
        properties: portraitProps,
        footers: { default: buildPageFooter() },
        children: [...buildDocumentHeaderBlock(exam), ...buildSectionIVAnswers(exam)],
      },
      {
        properties: landscapeProps,
        footers: { default: buildPageFooter() },
        children: buildSectionVRubric(exam),
      }
    );
  } else {
    // Full official 5-section dossier matching MA_TRAN_54 PDF
    sections.push(
      {
        properties: portraitProps,
        footers: { default: buildPageFooter() },
        children: [
          ...buildDocumentHeaderBlock(exam),
          ...buildSectionIMatrix(exam),
          ...buildSectionIISpec(exam),
          new Paragraph({ children: [new PageBreak()] }),
          ...buildSectionIIIExamPaper(exam, false),
          new Paragraph({ children: [new PageBreak()] }),
          ...buildSectionIVAnswers(exam),
        ],
      },
      {
        properties: landscapeProps,
        footers: { default: buildPageFooter() },
        children: buildSectionVRubric(exam),
      }
    );
  }

  const doc = new Document({
    creator: 'Soạn Đề Ngữ Văn THPT (KNTT)',
    title: `${exam.examTitle} - ${exam.subjectName}`,
    description: 'Biên soạn theo cấu trúc mới nhất của Bộ GD&ĐT và chuẩn thể thức Nghị định 30/2020/NĐ-CP',
    sections,
  });

  const blob = await Packer.toBlob(doc);
  const safeCode = (exam.examCode || 'DE_NGU_VAN')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');

  const suffix =
    mode === 'exam_only'
      ? 'DE_THI'
      : mode === 'answers_only'
        ? 'DAP_AN_RUBRIC'
        : 'TRON_BO_MA_TRAN_DE_HDC';

  saveAs(blob, `${safeCode}_NguVan${exam.grade}_KNTT_${suffix}_TT30.docx`);
}
