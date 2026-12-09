import 'dotenv/config';
import express, { Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '4mb' }));

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'Chưa cấu hình khóa GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra mục Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return {
      status: 403,
      message:
        'Khóa API không hợp lệ hoặc bị từ chối quyền truy cập. Vui lòng kiểm tra khóa GEMINI_API_KEY trong phần Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message:
        'Đã vượt quá hạn mức gọi API tạm thời. Vui lòng đợi một lát rồi thử lại hoặc kiểm tra gói hạn mức trong Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: `Không thể tạo nội dung đề thi lúc này: ${raw}`,
  };
}

function parseModelJson(raw: string): Record<string, unknown> {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned) as Record<string, unknown>;
}

/**
 * Streams NDJSON progress heartbeats while Gemini generates structured JSON so
 * reverse-proxy idle timeouts never interrupt long Vietnamese exam generations.
 */
async function streamJsonResponse(
  res: Response,
  runStream: () => ReturnType<GoogleGenAI['models']['generateContentStream']>
) {
  res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const sendLine = (payload: Record<string, unknown>) => {
    if (!res.writableEnded) {
      res.write(`${JSON.stringify(payload)}\n`);
    }
  };

  sendLine({ type: 'progress', stage: 'Đang kết nối và thiết lập khung ma trận...' });

  const heartbeat = setInterval(() => {
    sendLine({ type: 'ping' });
  }, 3000);

  try {
    const stream = await runStream();
    let fullText = '';
    let lastNotifiedLen = 0;

    for await (const chunk of stream) {
      const piece = chunk.text ?? '';
      if (piece) {
        fullText += piece;
        if (fullText.length - lastNotifiedLen >= 400) {
          lastNotifiedLen = fullText.length;
          const stage =
            fullText.length < 1800
              ? 'Đang tuyển chọn ngữ liệu và soạn 5 câu Đọc hiểu...'
              : fullText.length < 4200
                ? 'Đang biên soạn phần Viết và Đáp án chi tiết...'
                : 'Đang hoàn thiện hướng dẫn chấm và đối chiếu Rubric...';
          sendLine({ type: 'progress', stage, chars: fullText.length });
        }
      }
    }

    if (!fullText.trim()) {
      throw new Error('Mô hình trả về dữ liệu trống.');
    }

    const parsed = parseModelJson(fullText);
    sendLine({ type: 'result', data: parsed });
  } catch (err) {
    const formatted = formatGeminiError(err);
    sendLine({ type: 'error', error: formatted.message });
  } finally {
    clearInterval(heartbeat);
    if (!res.writableEnded) {
      res.end();
    }
  }
}

const READING_QUESTION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    number: { type: Type.INTEGER },
    level: { type: Type.STRING },
    points: { type: Type.STRING },
    prompt: { type: Type.STRING },
    answerLines: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    scoringSteps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: ['number', 'level', 'points', 'prompt', 'answerLines', 'scoringSteps'],
};

const PARAGRAPH_ANSWER_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    titleSummary: { type: Type.STRING },
    issueIdentification: { type: Type.STRING },
    presentationNote: { type: Type.STRING },
    evidenceNote: { type: Type.STRING },
    y1_1_chuDe: { type: Type.STRING },
    y1_2_chiTiet: { type: Type.STRING },
    y1_3_thongDiep: { type: Type.STRING },
    y2_1_ngheThuat1: { type: Type.STRING },
    y2_2_ngheThuat2: { type: Type.STRING },
    y2_3_tacDung: { type: Type.STRING },
    rubricIssueDescM4: { type: Type.STRING },
  },
  required: [
    'titleSummary',
    'issueIdentification',
    'presentationNote',
    'evidenceNote',
    'y1_1_chuDe',
    'y1_2_chiTiet',
    'y1_3_thongDiep',
    'y2_1_ngheThuat1',
    'y2_2_ngheThuat2',
    'y2_3_tacDung',
    'rubricIssueDescM4',
  ],
};

const ESSAY_ANSWER_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    titleSummary: { type: Type.STRING },
    issueIdentification: { type: Type.STRING },
    evidenceNote: { type: Type.STRING },
    moBai: { type: Type.STRING },
    ketBai: { type: Type.STRING },
    b21_y1_vanDe: { type: Type.STRING },
    b21_y2_phamVi: { type: Type.STRING },
    b21_y3_thaoTac: { type: Type.STRING },
    b21_y4_boCuc: { type: Type.STRING },
    b221_y1_giaiThich: { type: Type.STRING },
    b221_y2_bieuHien: { type: Type.STRING },
    b221_y3_danChung: { type: Type.STRING },
    b221_y4_nguyenNhanTacDong: { type: Type.STRING },
    b221_y5_1: { type: Type.STRING },
    b221_y5_2: { type: Type.STRING },
    b222_y1_matTichCuc: { type: Type.STRING },
    b222_y2_matHanChe: { type: Type.STRING },
    b222_y3_danChungPhanBien: { type: Type.STRING },
    b222_y4_nguyenNhanTacDong: { type: Type.STRING },
    b222_y5_giaiPhap: { type: Type.STRING },
    b222_y6_1: { type: Type.STRING },
    b222_y6_2: { type: Type.STRING },
    b23_y1_tamQuanTrong: { type: Type.STRING },
    b23_y2_moiQuanHe: { type: Type.STRING },
    b23_y3_phanBien: { type: Type.STRING },
    b23_y4_tinhToanDien: { type: Type.STRING },
    b23_noiDung: { type: Type.STRING },
    b24_y1_ketNoiVanBan: { type: Type.STRING },
    b24_y2_lienHeBanThan: { type: Type.STRING },
  },
  required: [
    'titleSummary',
    'issueIdentification',
    'evidenceNote',
    'moBai',
    'ketBai',
    'b21_y1_vanDe',
    'b21_y2_phamVi',
    'b21_y3_thaoTac',
    'b21_y4_boCuc',
    'b221_y1_giaiThich',
    'b221_y2_bieuHien',
    'b221_y3_danChung',
    'b221_y4_nguyenNhanTacDong',
    'b221_y5_1',
    'b221_y5_2',
    'b222_y1_matTichCuc',
    'b222_y2_matHanChe',
    'b222_y3_danChungPhanBien',
    'b222_y4_nguyenNhanTacDong',
    'b222_y5_giaiPhap',
    'b222_y6_1',
    'b222_y6_2',
    'b23_y1_tamQuanTrong',
    'b23_y2_moiQuanHe',
    'b23_y3_phanBien',
    'b23_y4_tinhToanDien',
    'b23_noiDung',
    'b24_y1_ketNoiVanBan',
    'b24_y2_lienHeBanThan',
  ],
};

const FULL_EXAM_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    passageTitle: { type: Type.STRING },
    passageParagraphs: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    passageSource: { type: Type.STRING },
    questions: {
      type: Type.ARRAY,
      items: READING_QUESTION_SCHEMA,
    },
    question1Lead: { type: Type.STRING },
    question1Prompt: { type: Type.STRING },
    question2Lead: { type: Type.STRING },
    question2Prompt: { type: Type.STRING },
    paragraphAnswer: PARAGRAPH_ANSWER_SCHEMA,
    essayAnswer: ESSAY_ANSWER_SCHEMA,
  },
  required: [
    'passageTitle',
    'passageParagraphs',
    'passageSource',
    'questions',
    'question1Lead',
    'question1Prompt',
    'question2Lead',
    'question2Prompt',
    'paragraphAnswer',
    'essayAnswer',
  ],
};

app.post('/api/generate-exam', async (req, res) => {
  const {
    grade,
    genreLabel,
    knttLessonRef,
    machNoiDungDoc,
    nhanBietIndicators,
    thongHieuIndicators,
    vanDungIndicators,
    writingPairing,
    topicHint,
    customPassage,
    customPassageSource,
  } = req.body ?? {};

  if (!grade || !genreLabel) {
    res.status(400).json({ error: 'Thiếu thông tin khối lớp hoặc thể loại đọc hiểu.' });
    return;
  }

  let ai: GoogleGenAI;
  try {
    ai = getAiClient();
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
    return;
  }

  const isDefaultPairing = writingPairing !== 'nlxh_2_nlvh_4';

  const writingInstruction = isDefaultPairing
    ? `Phần II. VIẾT (6,0 điểm) — THEO ĐÚNG MẪU ĐỀ 54:
- Câu 1 (2,0 điểm): Viết đoạn văn nghị luận văn học (khoảng 200 chữ) phân tích/cảm nhận một phương diện nội dung hoặc nghệ thuật (nhân vật, chi tiết, hình ảnh, chủ đề...) của văn bản đọc hiểu ở phần I.
- Câu 2 (4,0 điểm): Viết bài văn nghị luận xã hội (khoảng 600 chữ) bàn về một vấn đề xã hội có ý nghĩa, có sự kết nối tự nhiên với thông điệp từ văn bản đọc hiểu, phù hợp với góc nhìn người trẻ/học sinh THPT.`
    : `Phần II. VIẾT (6,0 điểm) — CẤU TRÚC ĐẢO CỦA BỘ GD&ĐT:
- Câu 1 (2,0 điểm): Viết đoạn văn nghị luận xã hội (khoảng 200 chữ) trình bày suy nghĩ về một khía cạnh của vấn đề đời sống gợi ra từ văn bản đọc hiểu.
- Câu 2 (4,0 điểm): Viết bài văn nghị luận văn học (khoảng 600 chữ) phân tích, đánh giá chủ đề và những nét đặc sắc về nghệ thuật của văn bản đọc hiểu ở phần I.`;

  const passageInstruction = customPassage?.trim()
    ? `SỬ DỤNG CHÍNH XÁC NGỮ LIỆU DO GIÁO VIÊN CUNG CẤP DƯỚI ĐÂY (không thay đổi nội dung văn bản gốc, chia thành mảng các đoạn passageParagraphs giữ nguyên văn):
---
${customPassage.trim()}
---
Nguồn gốc giáo viên cung cấp: ${customPassageSource?.trim() || '(Chú thích theo nguồn ngữ liệu giáo viên cung cấp)'}`
    : `TẠO HOẶC TRÍCH CHỌN MỘT NGỮ LIỆU NGOÀI SGK NGỮ VĂN ${grade} KẾT NỐI TRI THỨC VỚI CUỘC SỐNG (KNTT):
- Thể loại: ${genreLabel} (${knttLessonRef || ''})
- Độ dài ngữ liệu: khoảng 450 - 750 chữ (tuyệt đối KHÔNG vượt quá 1300 chữ), chia thành 4-5 đoạn văn (hoặc khổ thơ nếu là thể loại thơ) giàu giá trị văn học, giáo dục, thẩm mĩ, ngôn ngữ tiếng Việt chuẩn mực, giàu cảm xúc.
- Có chú thích nguồn gốc rõ ràng đặt trong ngoặc đơn ở trường passageSource.
- TUYỆT ĐỐI KHÔNG lấy các tác phẩm đã có trong SGK Ngữ văn 10, 11, 12 bộ Kết nối tri thức với cuộc sống.`;

  const prompt = `Bạn là chuyên gia khảo thí và biên soạn đề thi môn Ngữ văn THPT của Bộ Giáo dục và Đào tạo Việt Nam, am hiểu sâu sắc Chương trình GDPT 2018 và bộ sách giáo khoa Kết nối tri thức với cuộc sống (KNTT).

Hãy biên soạn một ĐỀ KIỂM TRA VÀ ĐÁP ÁN HƯỚNG DẪN CHẤM HOÀN CHỈNH cho môn Ngữ văn Lớp ${grade} (KNTT), bám sát TUYỆT ĐỐI cấu trúc mới nhất của Bộ GD&ĐT (mẫu Đề 54):

1. MẠCH NỘI DUNG ĐỌC HIỂU:
- ${machNoiDungDoc || genreLabel}
${topicHint?.trim() ? `- Định hướng chủ đề / tác giả / vấn đề giáo viên mong muốn: ${topicHint.trim()}` : ''}

2. YÊU CẦU NGỮ LIỆU:
${passageInstruction}

3. CẤU TRÚC 5 CÂU HỎI ĐỌC HIỂU (4,0 điểm) — DÙNG ĐÚNG ĐỘNG TỪ ĐO LƯỜNG MỨC ĐỘ NHẬN THỨC CTGDPT 2018:
- Câu 1 (Nhận biết — "0,5" điểm): Chọn 01 chỉ báo trong nhóm Nhận biết: ${(nhanBietIndicators || []).join(' | ')}
- Câu 2 (Nhận biết — "0,5" điểm): Chọn 01 chỉ báo khác trong nhóm Nhận biết.
- Câu 3 (Thông hiểu — "1,0" điểm): Chọn 01 chỉ báo trong nhóm Thông hiểu: ${(thongHieuIndicators || []).join(' | ')}
- Câu 4 (Thông hiểu — "1,0" điểm): Chọn 01 chỉ báo khác trong nhóm Thông hiểu.
- Câu 5 (Vận dụng — "1,0" điểm): Chọn 01 chỉ báo trong nhóm Vận dụng: ${(vanDungIndicators || []).join(' | ')}
Mỗi câu có answerLines (súc tích, trúng ý) và scoringSteps (chia thang điểm chi tiết 0,5 / 0,25 / 0,0 hoặc 1,0 / 0,5 / 0,25 / 0,0 khớp tổng điểm).

4. YÊU CẦU PHẦN VIẾT (6,0 điểm):
${writingInstruction}
- Điền đầy đủ nội dung cụ thể, súc tích (1-2 câu rõ ý cho mỗi tiểu mục) thay thế toàn bộ dấu "..." cho cả paragraphAnswer và essayAnswer. Không chứa chỉ dẫn màu đỏ hay dấu ba chấm "...".`;

  await streamJsonResponse(res, () =>
    ai.models.generateContentStream({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'Bạn là chuyên gia biên soạn đề thi Ngữ văn THPT chuẩn Bộ GD&ĐT (CTGDPT 2018, SGK Kết nối tri thức với cuộc sống). Trả về JSON đúng schema, đầy đủ, sâu sắc, súc tích và chuẩn mực tiếng Việt.',
        responseMimeType: 'application/json',
        responseSchema: FULL_EXAM_SCHEMA,
      },
    })
  );
});

app.post('/api/regenerate-section', async (req, res) => {
  const {
    target,
    grade,
    genreLabel,
    machNoiDungDoc,
    nhanBietIndicators,
    thongHieuIndicators,
    vanDungIndicators,
    writingPairing,
    topicHint,
    currentPassageText,
    currentPassageTitle,
  } = req.body ?? {};

  if (!target || !['reading', 'writing1', 'writing2'].includes(target)) {
    res.status(400).json({ error: 'Mục cần tạo lại không hợp lệ.' });
    return;
  }

  let ai: GoogleGenAI;
  try {
    ai = getAiClient();
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
    return;
  }

  const isDefaultPairing = writingPairing !== 'nlxh_2_nlvh_4';

  if (target === 'reading') {
    const schema = {
      type: Type.OBJECT,
      properties: {
        passageTitle: { type: Type.STRING },
        passageParagraphs: { type: Type.ARRAY, items: { type: Type.STRING } },
        passageSource: { type: Type.STRING },
        questions: { type: Type.ARRAY, items: READING_QUESTION_SCHEMA },
      },
      required: ['passageTitle', 'passageParagraphs', 'passageSource', 'questions'],
    };

    await streamJsonResponse(res, () =>
      ai.models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents: `Tạo MỚI hoàn toàn phần I. ĐỌC HIỂU (ngữ liệu ngoài SGK Ngữ văn ${grade} KNTT, thể loại: ${genreLabel} - ${machNoiDungDoc}, độ dài 450-750 chữ, có chú thích nguồn gốc rõ ràng) khác với văn bản cũ "${currentPassageTitle || ''}".
${topicHint?.trim() ? `Chủ đề ưu tiên: ${topicHint.trim()}` : ''}
Tạo đủ 5 câu hỏi: Câu 1, 2 (Nhận biết, "0,5" điểm mỗi câu), Câu 3, 4 (Thông hiểu, "1,0" điểm mỗi câu), Câu 5 (Vận dụng, "1,0" điểm) bám sát chỉ báo:
- Nhận biết: ${(nhanBietIndicators || []).join(' | ')}
- Thông hiểu: ${(thongHieuIndicators || []).join(' | ')}
- Vận dụng: ${(vanDungIndicators || []).join(' | ')}
Kèm đáp án và hướng dẫn chấm từng ý khớp chính xác điểm số.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: 'Chuyên gia ra đề Ngữ văn THPT chuẩn Bộ GD&ĐT. Trả về JSON chính xác.',
          responseMimeType: 'application/json',
          responseSchema: schema,
        },
      })
    );
    return;
  }

  if (target === 'writing1') {
    const schema = {
      type: Type.OBJECT,
      properties: {
        question1Lead: { type: Type.STRING },
        question1Prompt: { type: Type.STRING },
        paragraphAnswer: PARAGRAPH_ANSWER_SCHEMA,
      },
      required: ['question1Lead', 'question1Prompt', 'paragraphAnswer'],
    };

    const taskDesc = isDefaultPairing
      ? 'Viết đoạn văn nghị luận văn học (khoảng 200 chữ) phân tích/cảm nhận một khía cạnh nội dung hoặc nghệ thuật mới mẻ của văn bản đọc hiểu.'
      : 'Viết đoạn văn nghị luận xã hội (khoảng 200 chữ) trình bày suy nghĩ về một khía cạnh đời sống gợi ra từ văn bản đọc hiểu.';

    await streamJsonResponse(res, () =>
      ai.models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents: `Dựa trên văn bản đọc hiểu sau đây:
"${currentPassageTitle || ''}"
${currentPassageText || ''}

Hãy tạo MỚI Câu 1 phần II. VIẾT (2,0 điểm): ${taskDesc}
${topicHint?.trim() ? `Gợi ý thêm: ${topicHint.trim()}` : ''}
Kèm đáp án chi tiết đầy đủ mọi trường trong paragraphAnswer (không để dấu "...").`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: 'Chuyên gia ra đề Ngữ văn THPT chuẩn Bộ GD&ĐT. Trả về JSON chính xác.',
          responseMimeType: 'application/json',
          responseSchema: schema,
        },
      })
    );
    return;
  }

  // writing2
  const schema = {
    type: Type.OBJECT,
    properties: {
      question2Lead: { type: Type.STRING },
      question2Prompt: { type: Type.STRING },
      essayAnswer: ESSAY_ANSWER_SCHEMA,
    },
    required: ['question2Lead', 'question2Prompt', 'essayAnswer'],
  };

  const essayDesc = isDefaultPairing
    ? 'Viết bài văn nghị luận xã hội (khoảng 600 chữ) bàn về một vấn đề xã hội sâu sắc, thiết thực với tuổi trẻ, có kết nối với văn bản đọc hiểu.'
    : 'Viết bài văn nghị luận văn học (khoảng 600 chữ) phân tích, đánh giá chủ đề và đặc sắc nghệ thuật của văn bản đọc hiểu.';

  await streamJsonResponse(res, () =>
    ai.models.generateContentStream({
      model: 'gemini-4-hydrogen',
      contents: `Dựa trên ngữ cảnh văn bản đọc hiểu:
"${currentPassageTitle || ''}"
${currentPassageText || ''}

Hãy tạo MỚI Câu 2 phần II. VIẾT (4,0 điểm): ${essayDesc}
${topicHint?.trim() ? `Định hướng chủ đề: ${topicHint.trim()}` : ''}
Điền đầy đủ đáp án chi tiết cho toàn bộ cấu trúc b1, b2.1, b2.2.1, b2.2.2, b2.3, b2.4 trong essayAnswer (không để dấu "...").`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction: 'Chuyên gia ra đề Ngữ văn THPT chuẩn Bộ GD&ĐT. Trả về JSON chính xác.',
        responseMimeType: 'application/json',
        responseSchema: schema,
      },
    })
  );
});

async function startServer() {
  const PORT = 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
