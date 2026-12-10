import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { IncomingMessage, ServerResponse } from 'http';

export const config = {
  maxDuration: 60,
};

export interface ApiRequest extends IncomingMessage {
  body?: unknown;
}

export interface ApiResponse extends ServerResponse {
  status?: (code: number) => ApiResponse;
  json?: (data: unknown) => ApiResponse;
}

function sendJson(res: ApiResponse, statusCode: number, payload: Record<string, unknown>) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function parseRequestBody(req: ApiRequest): Promise<Record<string, any>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, any>;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

function getAiClient(): GoogleGenAI {
  const rawKey =
    process.env.GEMINI_API_KEY ||
    process.env.VITE_GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    '';
  const apiKey = rawKey.trim().replace(/^["']|["']$/g, '');
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'MISSING_API_KEY: Chưa cấu hình khóa GEMINI_API_KEY hợp lệ trên máy chủ. Hãy kiểm tra khóa trong Settings > Secrets (hoặc Vercel Dashboard → Settings → Environment Variables → GEMINI_API_KEY rồi bấm Redeploy).'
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

function isTransientOrFallbackError(err: unknown): boolean {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  return (
    raw.includes('503') ||
    raw.includes('UNAVAILABLE') ||
    raw.includes('404') ||
    raw.includes('NOT_FOUND') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('not found') ||
    lower.includes('is not supported')
  );
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('MISSING_API_KEY:')) {
    return {
      status: 400,
      message: raw.replace('MISSING_API_KEY: ', ''),
    };
  }
  if (
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('API_KEY_INVALID') ||
    raw.includes('UNAUTHENTICATED') ||
    raw.includes('API key not valid') ||
    raw.includes('"code": 401') ||
    raw.includes('401') ||
    raw.includes('403')
  ) {
    return {
      status: 401,
      message:
        'Khóa GEMINI_API_KEY không hợp lệ hoặc bị từ chối xác thực (401/403). Vui lòng kiểm tra lại khóa trong Settings > Secrets (hoặc Vercel → Settings → Environment Variables, không kèm dấu ngoặc kép/khoảng trắng, rồi bấm Redeploy).',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Đã vượt quá hạn mức gọi API tạm thời. Vui lòng đợi một lát rồi thử lại.',
    };
  }
  if (raw.includes('503') || raw.includes('UNAVAILABLE') || raw.toLowerCase().includes('high demand')) {
    return {
      status: 503,
      message:
        'Hệ thống AI hiện đang có lượng truy cập rất cao (lỗi 503 tạm thời). Vui lòng đợi khoảng 10–15 giây rồi bấm tạo lại.',
    };
  }
  return {
    status: 500,
    message: `Không thể tạo lại nội dung lúc này: ${raw.slice(0, 220)}`,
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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function dedupeWritingPromptServer(rawPrompt: string, kind: 'paragraph' | 'essay'): string {
  const isPara = kind === 'paragraph';
  const unit = isPara ? 'đoạn văn' : 'bài văn';
  const wordLimit = isPara ? '200 chữ' : '600 chữ';
  const defaultPrefix = `Viết ${unit} nghị luận (khoảng ${wordLimit})`;

  let text = (rawPrompt || '').trim();
  if (!text) {
    return isPara
      ? `${defaultPrefix} phân tích một nét đặc sắc về nội dung hoặc nghệ thuật của văn bản đọc hiểu ở phần I.`
      : `${defaultPrefix} trình bày suy nghĩ của anh/chị về một vấn đề có ý nghĩa đối với tuổi trẻ hiện nay.`;
  }

  const prefixPattern = isPara
    ? /^(?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?đoạn\s+văn(?:\s+nghị\s+luận)?(?:\s+(?:văn\s+học|xã\s+hội))?(?:\s*\(\s*khoảng\s*200\s*chữ\s*\))?[\s,:;.-]*/i
    : /^(?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?bài\s+văn(?:\s+nghị\s+luận)?(?:\s+(?:văn\s+học|xã\s+hội))?(?:\s*\(\s*khoảng\s*600\s*chữ\s*\))?[\s,:;.-]*/i;

  const anywhereCommandPattern = isPara
    ? /(?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?đoạn\s+văn(?:\s+nghị\s+luận)?/i
    : /(?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?bài\s+văn(?:\s+nghị\s+luận)?/i;

  let match = text.match(prefixPattern);
  while (match && match[0].length < text.length) {
    const remainder = text.slice(match[0].length).trim();
    if (anywhereCommandPattern.test(remainder)) {
      text = remainder.charAt(0).toUpperCase() + remainder.slice(1);
      match = text.match(prefixPattern);
    } else {
      break;
    }
  }

  const repeatedMidPattern = isPara
    ? /((?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?đoạn\s+văn(?:\s+nghị\s+luận)?(?:\s+(?:văn\s+học|xã\s+hội))?(?:\s*\(\s*khoảng\s*200\s*chữ\s*\))?)[\s,:;.-]+(?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?đoạn\s+văn(?:\s+nghị\s+luận)?(?:\s+(?:văn\s+học|xã\s+hội))?(?:\s*\(\s*khoảng\s*200\s*chữ\s*\))?/gi
    : /((?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?bài\s+văn(?:\s+nghị\s+luận)?(?:\s+(?:văn\s+học|xã\s+hội))?(?:\s*\(\s*khoảng\s*600\s*chữ\s*\))?)[\s,:;.-]+(?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?bài\s+văn(?:\s+nghị\s+luận)?(?:\s+(?:văn\s+học|xã\s+hội))?(?:\s*\(\s*khoảng\s*600\s*chữ\s*\))?/gi;
  text = text.replace(repeatedMidPattern, '$1');

  if (!text.toLowerCase().includes(wordLimit)) {
    const insertRegex = isPara
      ? /((?:viết\s+(?:một\s+)?đoạn\s+văn(?:\s+nghị\s+luận)?(?:\s+(?:văn\s+học|xã\s+hội))?))/i
      : /((?:viết\s+(?:một\s+)?bài\s+văn(?:\s+nghị\s+luận)?(?:\s+(?:văn\s+học|xã\s+hội))?))/i;
    if (insertRegex.test(text)) {
      text = text.replace(insertRegex, `$1 (khoảng ${wordLimit})`);
    } else {
      text = `${defaultPrefix} ${text.charAt(0).toLowerCase()}${text.slice(1)}`;
    }
  }

  const dupLimitRegex = isPara
    ? /(\(\s*khoảng\s*200\s*chữ\s*\))(?:\s*\(\s*khoảng\s*200\s*chữ\s*\))+/gi
    : /(\(\s*khoảng\s*600\s*chữ\s*\))(?:\s*\(\s*khoảng\s*600\s*chữ\s*\))+/gi;
  text = text.replace(dupLimitRegex, '$1');

  return text.trim();
}

function normalizeRegeneratedWriting(data: Record<string, unknown>): Record<string, unknown> {
  const result = { ...data };
  const commandPattern =
    /(?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?(?:đoạn\s+văn|bài\s+văn)|khoảng\s*(?:200|600)\s*chữ/i;

  if ('question1Prompt' in result || 'question1Lead' in result) {
    let lead = typeof result.question1Lead === 'string' ? result.question1Lead.trim() : '';
    const prompt = typeof result.question1Prompt === 'string' ? result.question1Prompt.trim() : '';
    if (lead && (prompt.toLowerCase().includes(lead.toLowerCase()) || commandPattern.test(lead))) {
      lead = '';
    }
    result.question1Lead = lead;
    result.question1Prompt = dedupeWritingPromptServer(prompt, 'paragraph');
  }

  if ('question2Prompt' in result || 'question2Lead' in result) {
    let lead = typeof result.question2Lead === 'string' ? result.question2Lead.trim() : '';
    const prompt = typeof result.question2Prompt === 'string' ? result.question2Prompt.trim() : '';
    if (lead && (prompt.toLowerCase().includes(lead.toLowerCase()) || commandPattern.test(lead))) {
      lead = '';
    }
    result.question2Lead = lead;
    result.question2Prompt = dedupeWritingPromptServer(prompt, 'essay');
  }

  return result;
}

type SupportedModel = 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite' | 'gemini-2.5-flash';

async function streamJsonResponse(
  res: ApiResponse,
  runStreamForModel: (
    model: SupportedModel
  ) => ReturnType<GoogleGenAI['models']['generateContentStream']>
) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  const sendLine = (payload: Record<string, unknown>) => {
    if (!res.writableEnded) {
      res.write(`${JSON.stringify(payload)}\n`);
    }
  };

  sendLine({ type: 'progress', stage: 'Đang biên soạn lại mục được chọn...' });

  const heartbeat = setInterval(() => {
    sendLine({ type: 'ping' });
  }, 3000);

  const attempts: {
    model: SupportedModel;
    delayBeforeMs: number;
    retryStage?: string;
  }[] = [
    { model: 'gemini-4-hydrogen', delayBeforeMs: 0 },
    {
      model: 'gemini-3.5-flash-lite',
      delayBeforeMs: 400,
      retryStage: 'Đang chuyển sang mô hình tốc độ cao dự phòng...',
    },
    {
      model: 'gemini-2.5-flash',
      delayBeforeMs: 400,
      retryStage: 'Đang kết nối mô hình dự phòng tương thích máy chủ ngoài...',
    },
  ];

  let lastError: unknown = null;

  try {
    for (let i = 0; i < attempts.length; i++) {
      const attempt = attempts[i];
      if (attempt.delayBeforeMs > 0) {
        if (attempt.retryStage) {
          sendLine({ type: 'progress', stage: attempt.retryStage });
        }
        await sleep(attempt.delayBeforeMs);
      }

      try {
        const stream = await runStreamForModel(attempt.model);
        let fullText = '';

        for await (const chunk of stream) {
          const piece = chunk.text ?? '';
          if (piece) {
            fullText += piece;
          }
        }

        if (!fullText.trim()) {
          throw new Error('Mô hình trả về dữ liệu trống.');
        }

        const parsed = normalizeRegeneratedWriting(parseModelJson(fullText));
        sendLine({ type: 'result', data: parsed });
        return;
      } catch (err) {
        lastError = err;
        const canRetry = i < attempts.length - 1 && isTransientOrFallbackError(err);
        if (!canRetry) {
          throw err;
        }
      }
    }

    throw lastError ?? new Error('Không thể tạo lại nội dung.');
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

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method Not Allowed' });
    return;
  }

  const body = await parseRequestBody(req);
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
    passageWordCount,
    currentPassageText,
    currentPassageTitle,
  } = body;

  if (!target || !['reading', 'writing1', 'writing2'].includes(target)) {
    sendJson(res, 400, { error: 'Mục cần tạo lại không hợp lệ.' });
    return;
  }

  let ai: GoogleGenAI;
  try {
    ai = getAiClient();
  } catch (err) {
    const formatted = formatGeminiError(err);
    sendJson(res, formatted.status, { error: formatted.message });
    return;
  }

  const isDefaultPairing = writingPairing !== 'nlxh_2_nlvh_4';

  const parsedTargetWords = Number(passageWordCount);
  const targetWords =
    Number.isFinite(parsedTargetWords) && parsedTargetWords >= 100 && parsedTargetWords <= 1300
      ? Math.round(parsedTargetWords)
      : 600;
  const minWords = Math.max(80, Math.round(targetWords * 0.85));
  const maxWords = Math.min(1300, Math.round(targetWords * 1.15));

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

    await streamJsonResponse(res, (model) =>
      ai.models.generateContentStream({
        model,
        contents: `Tạo MỚI hoàn toàn phần I. ĐỌC HIỂU (ngữ liệu ngoài SGK Ngữ văn ${grade} KNTT, thể loại: ${genreLabel} - ${machNoiDungDoc}, độ dài bám sát mục tiêu khoảng ${targetWords} chữ, dao động trong khoảng ${minWords}–${maxWords} chữ, tuyệt đối không vượt quá 1300 chữ, có chú thích nguồn gốc rõ ràng) khác với văn bản cũ "${currentPassageTitle || ''}".
${topicHint?.trim() ? `Chủ đề ưu tiên: ${topicHint.trim()}` : ''}
Tạo đủ 5 câu hỏi: Câu 1, 2 (Nhận biết, "0,5" điểm mỗi câu), Câu 3, 4 (Thông hiểu, "1,0" điểm mỗi câu), Câu 5 (Vận dụng, "1,0" điểm) bám sát chỉ báo:
- Nhận biết: ${(nhanBietIndicators || []).join(' | ')}
- Thông hiểu: ${(thongHieuIndicators || []).join(' | ')}
- Vận dụng: ${(vanDungIndicators || []).join(' | ')}
Kèm đáp án và hướng dẫn chấm từng ý khớp chính xác điểm số.`,
        config: {
          ...(model === 'gemini-4-hydrogen'
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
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

    await streamJsonResponse(res, (model) =>
      ai.models.generateContentStream({
        model,
        contents: `Dựa trên văn bản đọc hiểu sau đây:
"${currentPassageTitle || ''}"
${currentPassageText || ''}

Hãy tạo MỚI Câu 1 phần II. VIẾT (2,0 điểm): ${taskDesc}
${topicHint?.trim() ? `Gợi ý thêm: ${topicHint.trim()}` : ''}
Kèm đáp án chi tiết đầy đủ mọi trường trong paragraphAnswer (không để dấu "...").`,
        config: {
          ...(model === 'gemini-4-hydrogen'
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
          systemInstruction: 'Chuyên gia ra đề Ngữ văn THPT chuẩn Bộ GD&ĐT. Trả về JSON chính xác.',
          responseMimeType: 'application/json',
          responseSchema: schema,
        },
      })
    );
    return;
  }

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

  await streamJsonResponse(res, (model) =>
    ai.models.generateContentStream({
      model,
      contents: `Dựa trên ngữ cảnh văn bản đọc hiểu:
"${currentPassageTitle || ''}"
${currentPassageText || ''}

Hãy tạo MỚI Câu 2 phần II. VIẾT (4,0 điểm): ${essayDesc}
${topicHint?.trim() ? `Định hướng chủ đề: ${topicHint.trim()}` : ''}
Điền đầy đủ đáp án chi tiết cho toàn bộ cấu trúc b1, b2.1, b2.2.1, b2.2.2, b2.3, b2.4 trong essayAnswer (không để dấu "...").`,
      config: {
        ...(model === 'gemini-4-hydrogen'
          ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
          : {}),
        systemInstruction: 'Chuyên gia ra đề Ngữ văn THPT chuẩn Bộ GD&ĐT. Trả về JSON chính xác.',
        responseMimeType: 'application/json',
        responseSchema: schema,
      },
    })
  );
}
