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
        'Hệ thống AI hiện đang có lượng truy cập rất cao (lỗi 503 tạm thời). Vui lòng đợi khoảng 10–15 giây rồi bấm tạo đề lại.',
    };
  }
  return {
    status: 500,
    message: `Không thể tạo nội dung đề thi lúc này: ${raw.slice(0, 220)}`,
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

function cleanPlaceholderDots(val: unknown, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const cleaned = val
    .replace(/\s*(\.{3,}|…)\s*$/g, '.')
    .replace(/^\s*(\.{3,}|…)\s*/g, '')
    .trim();
  return cleaned.length >= 4 ? cleaned : fallback;
}

function enforceReadingQuestions(rawQuestions: unknown): Record<string, unknown>[] {
  const list = Array.isArray(rawQuestions) ? rawQuestions : [];
  const defaultVerbs = [
    'Xác định ',
    'Chỉ ra ',
    'Phân tích ',
    'Nêu ý nghĩa của ',
    'Từ nội dung văn bản, anh/chị hãy rút ra ',
  ];
  const acceptedPrefixVerbs = [
    ['xác định', 'chỉ ra', 'nêu', 'liệt kê', 'nhận biết', 'tìm', 'cho biết', 'kể tên'],
    ['xác định', 'chỉ ra', 'nêu', 'liệt kê', 'nhận biết', 'tìm', 'cho biết', 'kể tên'],
    [
      'phân tích',
      'lí giải',
      'lý giải',
      'giải thích',
      'nêu tác dụng',
      'nêu ý nghĩa',
      'nhận xét',
      'làm rõ',
      'trình bày',
      'chỉ ra tác dụng',
    ],
    [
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
    ],
    [
      'rút ra',
      'đánh giá',
      'bày tỏ',
      'đồng tình',
      'suy nghĩ',
      'thông điệp',
      'bài học',
      'liên hệ',
      'nhận xét',
      'anh/chị',
    ],
  ];

  return [0, 1, 2, 3, 4].map((idx) => {
    const num = idx + 1;
    const item = (list[idx] ?? {}) as Record<string, unknown>;
    const isNB = num <= 2;
    const level = isNB ? 'Nhận biết' : num <= 4 ? 'Thông hiểu' : 'Vận dụng';
    const points = isNB ? '0,5' : '1,0';

    let prompt = cleanPlaceholderDots(
      item.prompt,
      `${defaultVerbs[idx]}yếu tố tiêu biểu của văn bản đọc hiểu trên.`
    );
    const lowerPrompt = prompt.toLowerCase();
    const hasRequiredVerb = acceptedPrefixVerbs[idx].some((v) => lowerPrompt.includes(v));
    if (!hasRequiredVerb) {
      prompt = `${defaultVerbs[idx]}${prompt.charAt(0).toLowerCase()}${prompt.slice(1)}`;
    }

    const rawAnswers = Array.isArray(item.answerLines) ? item.answerLines : [];
    const answerLines = rawAnswers
      .map((a) => cleanPlaceholderDots(a, ''))
      .filter((a) => a.length > 2);
    if (answerLines.length === 0) {
      answerLines.push('- Trả lời đúng trọng tâm yêu cầu câu hỏi dựa trên ngữ liệu đọc hiểu.');
    }

    const defaultScoring = isNB
      ? [
          'Trả lời được như Đáp án hoặc diễn đạt tương đương: 0,5 điểm',
          'Trả lời được một nửa yêu cầu hoặc diễn đạt chưa đầy đủ: 0,25 điểm',
          'Trả lời sai Đáp án hoặc không trả lời: 0,0 điểm',
        ]
      : [
          'Trả lời được đầy đủ, sâu sắc như Đáp án hoặc diễn đạt tương đương: 1,0 điểm',
          'Trả lời đúng trọng tâm nhưng phân tích/lí giải chưa thật sâu: 0,5 - 0,75 điểm',
          'Trả lời chung chung, sơ sài, mới chạm được một phần ý: 0,25 điểm',
          'Trả lời sai Đáp án hoặc không trả lời: 0,0 điểm',
        ];

    const rawScoring = Array.isArray(item.scoringSteps) ? item.scoringSteps : [];
    const cleanedScoring = rawScoring
      .map((s) => cleanPlaceholderDots(s, ''))
      .filter((s) => s.length > 4);

    return {
      number: num,
      level,
      points,
      prompt,
      answerLines,
      scoringSteps: cleanedScoring.length >= 3 ? cleanedScoring : defaultScoring,
    };
  });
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

function normalizeLeadAndPromptServer(
  rawLead: unknown,
  rawPrompt: unknown,
  kind: 'paragraph' | 'essay'
): { lead: string; prompt: string } {
  let lead = typeof rawLead === 'string' ? cleanPlaceholderDots(rawLead, '') : '';
  let prompt =
    typeof rawPrompt === 'string'
      ? cleanPlaceholderDots(
          rawPrompt,
          kind === 'paragraph'
            ? 'Viết đoạn văn nghị luận (khoảng 200 chữ) phân tích một nét đặc sắc về nội dung hoặc nghệ thuật của văn bản đọc hiểu ở phần I.'
            : 'Viết bài văn nghị luận (khoảng 600 chữ) trình bày suy nghĩ của anh/chị về vấn đề có ý nghĩa đối với tuổi trẻ hiện nay.'
        )
      : '';

  const commandPattern =
    /(?:anh\/chị\s+hãy\s+|hãy\s+)?viết\s+(?:một\s+)?(?:đoạn\s+văn|bài\s+văn)|khoảng\s*(?:200|600)\s*chữ/i;

  if (lead) {
    const normLead = lead.toLowerCase().replace(/[\s.,:;!?-]+$/g, '');
    const normPrompt = prompt.toLowerCase();

    if (normPrompt.includes(normLead)) {
      lead = '';
    } else if (commandPattern.test(lead)) {
      const sentences = lead
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      const nonCommandSentences: string[] = [];
      const extractedCommands: string[] = [];

      for (const s of sentences) {
        if (commandPattern.test(s)) {
          extractedCommands.push(s);
        } else {
          nonCommandSentences.push(s);
        }
      }

      lead = nonCommandSentences.join(' ').trim();
      if (!prompt && extractedCommands.length > 0) {
        prompt = extractedCommands.join(' ').trim();
      } else if (extractedCommands.length > 0 && !commandPattern.test(prompt)) {
        prompt = `${extractedCommands.join(' ').trim()} ${prompt}`.trim();
      }
    }
  }

  return {
    lead,
    prompt: dedupeWritingPromptServer(prompt, kind),
  };
}

function enforceStrictExamQuality(data: Record<string, unknown>): Record<string, unknown> {
  const result = { ...data };

  if (Array.isArray(result.passageParagraphs)) {
    const paragraphs = (result.passageParagraphs as unknown[])
      .map((p) => (typeof p === 'string' ? p.trim() : ''))
      .filter(Boolean);

    const trimmedParagraphs: string[] = [];
    let runningWords = 0;
    for (const p of paragraphs) {
      const count = p.split(/\s+/).filter(Boolean).length;
      if (runningWords + count <= 1280 || trimmedParagraphs.length < 2) {
        trimmedParagraphs.push(p);
        runningWords += count;
      } else {
        break;
      }
    }
    result.passageParagraphs = trimmedParagraphs;
  }

  if (typeof result.passageSource === 'string') {
    let src = result.passageSource.trim();
    if (!src) {
      src = '(Trích Tuyển tập Văn học Việt Nam đương đại, NXB Văn học)';
    } else if (!src.startsWith('(')) {
      src = `(${src.replace(/\)+$/, '')})`;
    }
    result.passageSource = src;
  }

  if ('questions' in result) {
    result.questions = enforceReadingQuestions(result.questions);
  }

  if ('question1Prompt' in result || 'question1Lead' in result) {
    const q1 = normalizeLeadAndPromptServer(result.question1Lead, result.question1Prompt, 'paragraph');
    result.question1Lead = q1.lead;
    result.question1Prompt = q1.prompt;
  }

  if ('question2Prompt' in result || 'question2Lead' in result) {
    const q2 = normalizeLeadAndPromptServer(result.question2Lead, result.question2Prompt, 'essay');
    result.question2Lead = q2.lead;
    result.question2Prompt = q2.prompt;
  }

  if (result.paragraphAnswer && typeof result.paragraphAnswer === 'object') {
    const p = { ...(result.paragraphAnswer as Record<string, unknown>) };
    const pFallbacks: Record<string, string> = {
      titleSummary:
        'Viết đoạn văn nghị luận (khoảng 200 chữ) theo đúng yêu cầu của Câu 1 phần Viết.',
      issueIdentification:
        'xác định đúng trọng tâm vấn đề nghị luận đặt ra trong lệnh hỏi Câu 1.',
      presentationNote: 'có thể trình bày đoạn văn theo cách diễn dịch, quy nạp, phối hợp,…',
      evidenceNote: 'dẫn chứng tiêu biểu, xác đáng trích từ văn bản đọc hiểu.',
      y1_1_chuDe: 'Làm rõ chủ đề, tư tưởng trọng tâm được thể hiện trong văn bản đọc hiểu.',
      y1_2_chiTiet:
        'Phân tích được các chi tiết, hình ảnh, tình huống hoặc biểu hiện tiêu biểu trong văn bản.',
      y1_3_thongDiep:
        'Khái quát được ý nghĩa nhân văn và thông điệp sâu sắc mà tác giả gửi gắm.',
      y2_1_ngheThuat1:
        'Chỉ ra và phân tích được đặc trưng thể loại (ngôi kể, điểm nhìn, cấu tứ, hình ảnh, lập luận).',
      y2_2_ngheThuat2:
        'Nhận xét được nét đặc sắc về ngôn ngữ, giọng điệu và các biện pháp tu từ.',
      y2_3_tacDung:
        'Khẳng định hiệu quả thẩm mĩ của các yếu tố nghệ thuật trong việc làm nổi bật chủ đề.',
      rubricIssueDescM4:
        'Xác định đúng và đầy đủ vấn đề nghị luận về nội dung và nghệ thuật theo yêu cầu đề bài.',
    };
    for (const [k, fb] of Object.entries(pFallbacks)) {
      p[k] = cleanPlaceholderDots(p[k], fb);
    }
    result.paragraphAnswer = p;
  }

  if (result.essayAnswer && typeof result.essayAnswer === 'object') {
    const e = { ...(result.essayAnswer as Record<string, unknown>) };
    const eFallbacks: Record<string, string> = {
      titleSummary:
        'Viết bài văn nghị luận (khoảng 600 chữ) theo đúng yêu cầu của Câu 2 phần Viết.',
      issueIdentification: 'xác định đúng vấn đề nghị luận trọng tâm của Câu 2.',
      evidenceNote: 'kết hợp bằng chứng thực tế đời sống và liên hệ từ văn bản đọc hiểu.',
      moBai: 'Giới thiệu trực tiếp hoặc gián tiếp vấn đề nghị luận rõ ràng, thu hút.',
      ketBai: 'Khẳng định lại ý nghĩa của vấn đề và rút ra thông điệp cho thế hệ trẻ.',
      b21_y1_vanDe: 'Xác định chính xác vấn đề cốt lõi cần bàn luận.',
      b21_y2_phamVi: 'Góc nhìn và nhận thức của người trẻ trong bối cảnh xã hội hiện đại.',
      b21_y3_thaoTac:
        'Kết hợp nhuần nhuyễn các thao tác giải thích, phân tích, chứng minh, bình luận, bác bỏ.',
      b21_y4_boCuc: 'Bố cục 3 phần chặt chẽ, hệ thống luận điểm mạch lạc, sáng rõ.',
      b221_y1_giaiThich: 'Giải thích rõ khái niệm, từ khóa và nội hàm của vấn đề nghị luận.',
      b221_y2_bieuHien: 'Nêu những biểu hiện cụ thể, sinh động của vấn đề trong đời sống hôm nay.',
      b221_y3_danChung: 'Đưa dẫn chứng thực tế tiêu biểu, xác thực và giàu sức thuyết phục.',
      b221_y4_nguyenNhanTacDong:
        'Phân tích nguyên nhân khách quan, chủ quan và tác động tới cá nhân, xã hội.',
      b221_y5_1: 'Giúp nâng cao nhận thức và bồi đắp giá trị sống tích cực cho mỗi cá nhân.',
      b221_y5_2:
        'Góp phần xây dựng môi trường xã hội văn minh, nhân ái và phát triển bền vững.',
      b222_y1_matTichCuc:
        'Khẳng định những giá trị tích cực, ý nghĩa thiết thực của vấn đề đối với cuộc sống.',
      b222_y2_matHanChe:
        'Chỉ ra những hệ lụy nếu nhận thức lệch lạc hoặc thiếu hành động đúng đắn.',
      b222_y3_danChungPhanBien:
        'Đưa dẫn chứng đối sánh hoặc ý kiến phản biện sắc sảo để làm rõ các khía cạnh.',
      b222_y4_nguyenNhanTacDong:
        'Lí giải chiều sâu nguyên nhân tâm lí, xã hội và ảnh hưởng lâu dài.',
      b222_y5_giaiPhap:
        'Đề xuất giải pháp khả thi từ nhận thức đến hành động của cá nhân, gia đình, cộng đồng.',
      b222_y6_1: 'Mỗi người trẻ cần chủ động rèn luyện bản lĩnh và tri thức để thích ứng.',
      b222_y6_2: 'Biến nhận thức đúng đắn thành hành động kiên trì, thiết thực mỗi ngày.',
      b23_y1_tamQuanTrong:
        'Khẳng định tầm quan trọng cấp thiết của vấn đề trong giai đoạn hiện nay.',
      b23_y2_moiQuanHe:
        'Nhìn nhận biện chứng mối quan hệ giữa cá nhân và cộng đồng, truyền thống và hiện đại.',
      b23_y3_phanBien: 'Phê phán những biểu hiện tiêu cực, cực đoan hoặc thờ ơ, vô cảm.',
      b23_y4_tinhToanDien:
        'Đánh giá vấn đề đa chiều, khách quan, lập luận giàu sức thuyết phục.',
      b23_noiDung:
        'Khẳng định thông điệp nhân văn và định hướng giá trị sống đúng đắn cho tuổi trẻ.',
      b24_y1_ketNoiVanBan:
        'Liên hệ, đối chiếu tự nhiên với thông điệp từ văn bản đọc hiểu hoặc tác phẩm khác.',
      b24_y2_lienHeBanThan:
        'Rút ra bài học nhận thức và kế hoạch hành động cụ thể cho bản thân học sinh THPT.',
    };
    for (const [k, fb] of Object.entries(eFallbacks)) {
      e[k] = cleanPlaceholderDots(e[k], fb);
    }
    result.essayAnswer = e;
  }

  if ('readingAnswers' in result && Array.isArray(result.readingAnswers)) {
    const rawAnsList = result.readingAnswers as Record<string, unknown>[];
    result.readingAnswers = [0, 1, 2, 3, 4].map((idx) => {
      const num = idx + 1;
      const isNB = num <= 2;
      const item = (rawAnsList[idx] ?? {}) as Record<string, unknown>;
      const rawAnswers = Array.isArray(item.answerLines) ? item.answerLines : [];
      const answerLines = rawAnswers
        .map((a) => cleanPlaceholderDots(a, ''))
        .filter((a) => a.length > 2);
      if (answerLines.length === 0) {
        answerLines.push('- Trả lời đúng trọng tâm yêu cầu câu hỏi dựa trên ngữ liệu đọc hiểu.');
      }
      const defaultScoring = isNB
        ? [
            'Trả lời được như Đáp án hoặc diễn đạt tương đương: 0,5 điểm',
            'Trả lời được một nửa yêu cầu hoặc diễn đạt chưa đầy đủ: 0,25 điểm',
            'Trả lời sai Đáp án hoặc không trả lời: 0,0 điểm',
          ]
        : [
            'Trả lời được đầy đủ, sâu sắc như Đáp án hoặc diễn đạt tương đương: 1,0 điểm',
            'Trả lời đúng trọng tâm nhưng phân tích/lí giải chưa thật sâu: 0,5 - 0,75 điểm',
            'Trả lời chung chung, sơ sài, mới chạm được một phần ý: 0,25 điểm',
            'Trả lời sai Đáp án hoặc không trả lời: 0,0 điểm',
          ];
      const rawScoring = Array.isArray(item.scoringSteps) ? item.scoringSteps : [];
      const cleanedScoring = rawScoring
        .map((s) => cleanPlaceholderDots(s, ''))
        .filter((s) => s.length > 4);
      return {
        number: num,
        answerLines,
        scoringSteps: cleanedScoring.length >= 3 ? cleanedScoring : defaultScoring,
      };
    });
  }

  if (typeof result.rubricIssueDescM4 === 'string') {
    result.rubricIssueDescM4 = cleanPlaceholderDots(
      result.rubricIssueDescM4,
      'Xác định đúng và đầy đủ vấn đề nghị luận về nội dung và nghệ thuật theo yêu cầu của đề.'
    );
  }

  return result;
}

type SupportedModel = 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite' | 'gemini-2.5-flash';

async function streamJsonResponse(
  res: ApiResponse,
  runStreamForModel: (
    model: SupportedModel
  ) => ReturnType<GoogleGenAI['models']['generateContentStream']>,
  initialStageLabel = 'Đang kiểm tra cấu trúc và thiết lập khung ma trận...'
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

  sendLine({ type: 'progress', stage: initialStageLabel });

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
      retryStage: 'Đang chuyển sang mô hình tốc độ cao dự phòng để biên soạn đề...',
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
        let lastNotifiedLen = 0;

        for await (const chunk of stream) {
          const piece = chunk.text ?? '';
          if (piece) {
            fullText += piece;
            if (fullText.length - lastNotifiedLen >= 400) {
              lastNotifiedLen = fullText.length;
              sendLine({
                type: 'progress',
                stage: `${initialStageLabel} (${fullText.length} kí tự)...`,
                chars: fullText.length,
              });
            }
          }
        }

        if (!fullText.trim()) {
          throw new Error('Mô hình trả về dữ liệu trống.');
        }

        const parsed = parseModelJson(fullText);
        const verified = enforceStrictExamQuality(parsed);
        sendLine({ type: 'result', data: verified });
        return;
      } catch (err) {
        lastError = err;
        const canRetry = i < attempts.length - 1 && isTransientOrFallbackError(err);
        if (!canRetry) {
          throw err;
        }
      }
    }

    throw lastError ?? new Error('Không thể tạo nội dung đề thi.');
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

const STAGE_III_QUESTION_PROMPT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    number: { type: Type.INTEGER },
    level: { type: Type.STRING },
    points: { type: Type.STRING },
    prompt: { type: Type.STRING },
  },
  required: ['number', 'level', 'points', 'prompt'],
};

const STAGE_IV_READING_ANSWER_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    number: { type: Type.INTEGER },
    answerLines: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    scoringSteps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: ['number', 'answerLines', 'scoringSteps'],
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

const STAGE_III_EXAM_SCHEMA = {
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
      items: STAGE_III_QUESTION_PROMPT_SCHEMA,
    },
    question1Lead: {
      type: Type.STRING,
      description:
        'Để chuỗi rỗng "" nếu đi thẳng vào lệnh hỏi. Nếu có phần dẫn thì chỉ ghi câu trích dẫn/nhận định, TUYỆT ĐỐI KHÔNG ghi "Viết đoạn văn nghị luận (khoảng 200 chữ)" ở đây.',
    },
    question1Prompt: {
      type: Type.STRING,
      description:
        'Câu lệnh hỏi hoàn chỉnh duy nhất của Câu 1: "Viết đoạn văn nghị luận (khoảng 200 chữ)..."',
    },
    question2Lead: {
      type: Type.STRING,
      description:
        'Để chuỗi rỗng "" hoặc chỉ ghi câu trích dẫn/bối cảnh dẫn dắt. TUYỆT ĐỐI KHÔNG ghi "Viết bài văn nghị luận (khoảng 600 chữ)" ở đây.',
    },
    question2Prompt: {
      type: Type.STRING,
      description:
        'Câu lệnh hỏi hoàn chỉnh duy nhất của Câu 2: "Viết bài văn nghị luận (khoảng 600 chữ)..."',
    },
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
  ],
};

const STAGE_IV_ANSWERS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    readingAnswers: {
      type: Type.ARRAY,
      items: STAGE_IV_READING_ANSWER_SCHEMA,
    },
    paragraphAnswer: PARAGRAPH_ANSWER_SCHEMA,
    essayAnswer: ESSAY_ANSWER_SCHEMA,
  },
  required: ['readingAnswers', 'paragraphAnswer', 'essayAnswer'],
};

const STAGE_V_RUBRIC_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    rubricIssueDescM4: {
      type: Type.STRING,
      description:
        'Mô tả Mức 4 của tiêu chí "Xác định đúng vấn đề nghị luận (0,25 điểm)" ở Câu 1 Rubric, khớp chính xác với yêu cầu Câu 1 phần Viết.',
    },
  },
  required: ['rubricIssueDescM4'],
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
    question1Lead: {
      type: Type.STRING,
      description:
        'Để chuỗi rỗng "" nếu đi thẳng vào lệnh hỏi. Nếu có phần dẫn thì chỉ ghi câu trích dẫn/nhận định, TUYỆT ĐỐI KHÔNG ghi "Viết đoạn văn nghị luận (khoảng 200 chữ)" ở đây.',
    },
    question1Prompt: {
      type: Type.STRING,
      description:
        'Câu lệnh hỏi hoàn chỉnh duy nhất của Câu 1: "Viết đoạn văn nghị luận (khoảng 200 chữ)..."',
    },
    question2Lead: {
      type: Type.STRING,
      description:
        'Để chuỗi rỗng "" hoặc chỉ ghi câu trích dẫn/bối cảnh dẫn dắt. TUYỆT ĐỐI KHÔNG ghi "Viết bài văn nghị luận (khoảng 600 chữ)" ở đây.',
    },
    question2Prompt: {
      type: Type.STRING,
      description:
        'Câu lệnh hỏi hoàn chỉnh duy nhất của Câu 2: "Viết bài văn nghị luận (khoảng 600 chữ)..."',
    },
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

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method Not Allowed' });
    return;
  }

  const body = await parseRequestBody(req);
  const {
    step,
    grade,
    genreLabel,
    knttLessonRef,
    machNoiDungDoc,
    nhanBietIndicators,
    thongHieuIndicators,
    vanDungIndicators,
    writingPairing,
    topicHint,
    passageWordCount,
    customPassage,
    customPassageSource,
    passageTitle,
    passageParagraphs,
    readingQuestions,
    question1Prompt,
    question2Prompt,
    paragraphAnswer,
    essayAnswer,
  } = body;

  if (!grade || !genreLabel) {
    sendJson(res, 400, { error: 'Thiếu thông tin khối lớp hoặc thể loại đọc hiểu.' });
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
  const paragraphSuggestion =
    targetWords <= 350
      ? '2 - 3 đoạn văn ngắn (hoặc 3 - 4 khổ thơ nếu là thể loại thơ)'
      : targetWords <= 750
        ? '4 - 5 đoạn văn (hoặc 4 - 6 khổ thơ nếu là thể loại thơ)'
        : '6 - 8 đoạn văn giàu chi tiết, diễn biến đầy đặn (hoặc trường đoạn văn học/bài thơ dài tương ứng)';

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
- Độ dài ngữ liệu BẮT BUỘC bám sát mục tiêu giáo viên đã chọn: khoảng ${targetWords} chữ (dao động chuẩn trong khoảng ${minWords} - ${maxWords} chữ, tuyệt đối KHÔNG vượt quá 1300 chữ), chia thành ${paragraphSuggestion}, giàu giá trị văn học, giáo dục, thẩm mĩ, ngôn ngữ tiếng Việt chuẩn mực, giàu cảm xúc.
- Có chú thích nguồn gốc rõ ràng đặt trong ngoặc đơn ở trường passageSource.
- TUYỆT ĐỐI KHÔNG lấy các tác phẩm đã có trong SGK Ngữ văn 10, 11, 12 bộ Kết nối tri thức với cuộc sống.`;

  // ==================== LUỒNG III: III. ĐỀ KIỂM TRA ====================
  if (step === 'exam_III') {
    const promptIII = `Bạn là chuyên gia khảo thí môn Ngữ văn THPT của Bộ GD&ĐT (CTGDPT 2018, SGK Kết nối tri thức với cuộc sống).
Hãy biên soạn RIÊNG MỤC "III. ĐỀ KIỂM TRA" cho môn Ngữ văn Lớp ${grade} (KNTT), bám sát Bản đặc tả ở Luồng II:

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

4. YÊU CẦU PHẦN II. VIẾT (6,0 điểm):
${writingInstruction}
Lưu ý: question1Lead và question2Lead để rỗng "" nếu không có câu trích dẫn dẫn dắt; tuyệt đối KHÔNG lặp lại cụm từ "Viết đoạn văn nghị luận (khoảng 200 chữ)" hay "Viết bài văn nghị luận (khoảng 600 chữ)" ở trường Lead.`;

    await streamJsonResponse(
      res,
      (model) =>
        ai.models.generateContentStream({
          model,
          contents: promptIII,
          config: {
            ...(model === 'gemini-4-hydrogen'
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
            systemInstruction:
              'Chuyên gia biên soạn đề thi Ngữ văn THPT chuẩn Bộ GD&ĐT (CTGDPT 2018, SGK KNTT). Trả về JSON đúng schema cho mục III. Đề kiểm tra.',
            responseMimeType: 'application/json',
            responseSchema: STAGE_III_EXAM_SCHEMA,
          },
        }),
      'Luồng III: Đang tuyển chọn ngữ liệu ngoài SGK và biên soạn 7 câu hỏi Đề kiểm tra...'
    );
    return;
  }

  // ==================== LUỒNG IV: IV. ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM ====================
  if (step === 'answers_IV') {
    const passageText = Array.isArray(passageParagraphs) ? passageParagraphs.join('\n\n') : '';
    const qListText = Array.isArray(readingQuestions)
      ? readingQuestions
          .map(
            (q: { number?: number; points?: string; level?: string; prompt?: string }, idx: number) =>
              `Câu ${q.number ?? idx + 1} (${q.points ?? (idx < 2 ? '0,5' : '1,0')} điểm - ${q.level ?? ''}): ${q.prompt ?? ''}`
          )
          .join('\n')
      : '';

    const promptIV = `Bạn là chuyên gia khảo thí môn Ngữ văn THPT của Bộ GD&ĐT.
Dựa trên CHÍNH XÁC Đề kiểm tra đã được tạo và lưu ở Luồng III dưới đây, hãy biên soạn MỤC "IV. ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM" đầy đủ, chi tiết, chuẩn xác:

NGỮ LIỆU ĐỌC HIỂU: "${passageTitle || ''}"
${passageText}

5 CÂU HỎI ĐỌC HIỂU (4,0 điểm):
${qListText}

2 CÂU HỎI PHẦN II. VIẾT (6,0 điểm):
- Câu 1 (2,0 điểm): ${question1Prompt || ''}
- Câu 2 (4,0 điểm): ${question2Prompt || ''}

YÊU CẦU BIÊN SOẠN ĐÁP ÁN (MỤC IV):
1. readingAnswers: Đủ 5 câu hỏi Đọc hiểu (number từ 1 đến 5). Mỗi câu có answerLines (trúng ý, bám sát ngữ liệu) và scoringSteps (chia thang điểm chi tiết 0,5 / 0,25 / 0,0 cho Câu 1-2 và 1,0 / 0,5 / 0,25 / 0,0 cho Câu 3-5).
2. paragraphAnswer: Điền đầy đủ nội dung cụ thể cho Ý 1 (1.1 chủ đề, 1.2 chi tiết, 1.3 thông điệp) và Ý 2 (2.1 đặc trưng thể loại, 2.2 ngôn ngữ giọng điệu, 2.3 tác dụng) cùng rubricIssueDescM4.
3. essayAnswer: Điền đầy đủ 27 tiểu mục từ Mở bài, Kết bài, b2.1 (4 ý), b2.2.1 (ý 1->5.2), b2.2.2 (ý 1->6.2), b2.3 (ý 1->4 & nội dung), b2.4 (ý 1->2). Không để dấu ba chấm "...".`;

    await streamJsonResponse(
      res,
      (model) =>
        ai.models.generateContentStream({
          model,
          contents: promptIV,
          config: {
            ...(model === 'gemini-4-hydrogen'
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
            systemInstruction:
              'Chuyên gia khảo thí Ngữ văn THPT Bộ GD&ĐT. Biên soạn Đáp án và Hướng dẫn chấm (Mục IV) đầy đủ, súc tích, không chứa dấu "...".',
            responseMimeType: 'application/json',
            responseSchema: STAGE_IV_ANSWERS_SCHEMA,
          },
        }),
      'Luồng IV: Đang biên soạn Đáp án 5 câu Đọc hiểu và 27 tiểu mục Hướng dẫn chấm phần Viết...'
    );
    return;
  }

  // ==================== LUỒNG V: V. RUBRIC CHẤM ĐIỂM PHẦN II. VIẾT ====================
  if (step === 'rubric_V') {
    const promptV = `Bạn là chuyên gia khảo thí môn Ngữ văn THPT của Bộ GD&ĐT.
Dựa trên Đề kiểm tra (Luồng III) và Đáp án (Luồng IV) đã lưu:
- Văn bản đọc hiểu: "${passageTitle || ''}"
- Câu 1 Viết (2,0 điểm): ${question1Prompt || ''}
- Vấn đề nghị luận Câu 1 trong Đáp án: ${paragraphAnswer?.issueIdentification || ''}
- Ý 1.1 -> 1.3 Câu 1: ${paragraphAnswer?.y1_1_chuDe || ''} | ${paragraphAnswer?.y1_2_chiTiet || ''} | ${paragraphAnswer?.y1_3_thongDiep || ''}
- Câu 2 Viết (4,0 điểm): ${question2Prompt || ''}
- Vấn đề nghị luận Câu 2 trong Đáp án: ${essayAnswer?.issueIdentification || ''}

Hãy cụ thể hóa mô tả Mức 4 cho tiêu chí "Xác định đúng vấn đề nghị luận (0,25 điểm)" của Câu 1 trong bảng "V. RUBRIC CHẤM ĐIỂM PHẦN II. VIẾT" (trường rubricIssueDescM4) sao cho khớp tuyệt đối với Đáp án Câu 1 và chuẩn khung Rubric của Bộ GD&ĐT.`;

    await streamJsonResponse(
      res,
      (model) =>
        ai.models.generateContentStream({
          model,
          contents: promptV,
          config: {
            ...(model === 'gemini-4-hydrogen'
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
            systemInstruction:
              'Chuyên gia khảo thí Ngữ văn THPT Bộ GD&ĐT. Cụ thể hóa mô tả Rubric Mục V chính xác, ngắn gọn, chuẩn mực.',
            responseMimeType: 'application/json',
            responseSchema: STAGE_V_RUBRIC_SCHEMA,
          },
        }),
      'Luồng V: Đang cụ thể hóa bảng Rubric chấm điểm phần Viết và đối soát 9 tiêu chí I–V...'
    );
    return;
  }

  // ==================== FALLBACK: FULL EXAM ====================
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

  await streamJsonResponse(res, (model) =>
    ai.models.generateContentStream({
      model,
      contents: prompt,
      config: {
        ...(model === 'gemini-4-hydrogen'
          ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
          : {}),
        systemInstruction:
          'Bạn là chuyên gia biên soạn đề thi Ngữ văn THPT chuẩn Bộ GD&ĐT (CTGDPT 2018, SGK Kết nối tri thức với cuộc sống). Trả về JSON đúng schema, đầy đủ, sâu sắc, súc tích và chuẩn mực tiếng Việt.',
        responseMimeType: 'application/json',
        responseSchema: FULL_EXAM_SCHEMA,
      },
    })
  );
}
