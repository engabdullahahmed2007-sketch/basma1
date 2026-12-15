import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import type { IncomingMessage, ServerResponse } from 'http';
import { GoogleGenAI, Type } from '@google/genai';

export interface ApiRequest extends IncomingMessage {
  body?: unknown;
  method?: string;
  headers: IncomingMessage['headers'];
}

export interface ApiResponse extends ServerResponse {
  status?: (code: number) => ApiResponse;
  json?: (data: unknown) => void;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const AUTH_FILE = path.resolve(DATA_DIR, 'dev-auth.json');

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

let fallbackEphemeralSecret: string | null = null;

function isVercelRuntime(): boolean {
  return process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
}

function getEnvPasscode(): string {
  return (process.env.DEVELOPER_PASSCODE || '').trim();
}

function getSessionSecret(): string {
  const explicit = (process.env.SESSION_SECRET || '').trim();
  if (explicit) return explicit;

  const envPasscode = getEnvPasscode();
  if (envPasscode) {
    return crypto
      .createHmac('sha256', 'basma-magazine-session-v1')
      .update(envPasscode)
      .digest('hex');
  }

  if (!fallbackEphemeralSecret) {
    fallbackEphemeralSecret = crypto.randomBytes(32).toString('hex');
  }
  return fallbackEphemeralSecret;
}

function sendJson(res: ApiResponse, statusCode: number, payload: unknown) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const jsonRes = res.status(statusCode);
    if (typeof jsonRes?.json === 'function') {
      jsonRes.json(payload);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(
  req: ApiRequest
): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    try {
      return JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  if (req.readableEnded) {
    return {};
  }

  return await new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let total = 0;
    const limit = 15 * 1024 * 1024;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total <= limit) {
        chunks.push(chunk);
      }
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

function ensureStorageDir() {
  if (isVercelRuntime()) return;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

interface StoredAuthRecord {
  salt: string;
  hash: string;
}

function readStoredAuth(): StoredAuthRecord | null {
  if (isVercelRuntime()) return null;
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const parsed = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8'));
    if (
      parsed &&
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string'
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function isPasscodeConfigured(): boolean {
  return getEnvPasscode().length > 0 || readStoredAuth() !== null;
}

export function verifyPasscode(candidate: string): boolean {
  const envPasscode = getEnvPasscode();
  if (envPasscode.length > 0) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPasscode).digest();
    return crypto.timingSafeEqual(a, b);
  }

  const stored = readStoredAuth();
  if (!stored) return false;
  const derived = crypto.scryptSync(candidate, stored.salt, 64);
  const expected = Buffer.from(stored.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function createSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'developer',
      iat: Date.now(),
      exp: Date.now() + 12 * 60 * 60 * 1000,
      nonce: crypto.randomBytes(12).toString('hex'),
    })
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');

  const a = Buffer.from(sigB64);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    );
    return (
      parsed &&
      parsed.role === 'developer' &&
      typeof parsed.exp === 'number' &&
      parsed.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function authenticateRequest(req: ApiRequest, res: ApiResponse): boolean {
  const rawHeader = req.headers.authorization;
  const header = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader || '';
  if (!header.startsWith('Bearer ')) {
    sendJson(res, 401, { error: 'يرجى تسجيل الدخول في خانة المطورين أولًا.' });
    return false;
  }
  const token = header.slice('Bearer '.length).trim();
  if (!verifySessionToken(token)) {
    sendJson(res, 401, { error: 'انتهت الجلسة أو الرمز غير صالح.' });
    return false;
  }
  return true;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function extractDocxParagraphs(buffer: Buffer): string[] {
  let eocdOffset = -1;
  for (
    let i = buffer.length - 22;
    i >= Math.max(0, buffer.length - 65558);
    i--
  ) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) return [];

  const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
  const totalEntries = buffer.readUInt16LE(eocdOffset + 10);
  let pos = cdOffset;

  for (let idx = 0; idx < totalEntries && pos + 46 <= buffer.length; idx++) {
    if (buffer.readUInt32LE(pos) !== 0x02014b50) break;
    const compressionMethod = buffer.readUInt16LE(pos + 10);
    const compressedSize = buffer.readUInt32LE(pos + 20);
    const fileNameLength = buffer.readUInt16LE(pos + 28);
    const extraLength = buffer.readUInt16LE(pos + 30);
    const commentLength = buffer.readUInt16LE(pos + 32);
    const localHeaderOffset = buffer.readUInt32LE(pos + 42);
    const entryName = buffer.toString(
      'utf8',
      pos + 46,
      pos + 46 + fileNameLength
    );
    pos += 46 + fileNameLength + extraLength + commentLength;

    if (entryName === 'word/document.xml') {
      if (
        localHeaderOffset + 30 > buffer.length ||
        buffer.readUInt32LE(localHeaderOffset) !== 0x04034b50
      ) {
        return [];
      }
      const lhNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
      const lhExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
      const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
      if (dataStart + compressedSize > buffer.length) return [];

      const compressedData = buffer.subarray(
        dataStart,
        dataStart + compressedSize
      );
      const xmlBytes =
        compressionMethod === 8
          ? zlib.inflateRawSync(compressedData)
          : compressedData;
      const xml = xmlBytes.toString('utf8');

      const rawParagraphs = xml.split(/<\/w:p>/);
      const results: string[] = [];
      for (const block of rawParagraphs) {
        const textMatches = Array.from(
          block.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)
        );
        const line = decodeXmlEntities(
          textMatches.map((m) => m[1]).join('')
        ).trim();
        if (line) results.push(line);
      }
      return results;
    }
  }
  return [];
}

function splitPlainTextParagraphs(raw: string): string[] {
  const normalized = raw.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];
  const doubleNewlineBlocks = normalized.split(/\n\s*\n/);
  if (doubleNewlineBlocks.length >= 2) {
    return doubleNewlineBlocks
      .map((block) => block.replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim())
      .filter(Boolean);
  }
  return normalized
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

function normalizeArabicTanween(text: string): string {
  if (!text) return text;
  return text
    .replace(/([\u0621-\u064A]\u0651?)\u0627\u064B/g, '$1\u064B\u0627')
    .replace(/([\u0621-\u064A]\u0651?)\u0649\u064B/g, '$1\u064B\u0649');
}

function buildNormalizedExtraction(
  parsed: Record<string, unknown>,
  fallbackTitle: string,
  fallbackParagraphs: string[]
) {
  const rawParagraphs =
    Array.isArray(parsed.paragraphs) && parsed.paragraphs.length > 0
      ? parsed.paragraphs
          .map((p: unknown) =>
            typeof p === 'string' ? normalizeArabicTanween(p.trim()) : ''
          )
          .filter(Boolean)
      : fallbackParagraphs.map((p) => normalizeArabicTanween(p));

  return {
    title: normalizeArabicTanween(
      (typeof parsed.title === 'string' ? parsed.title : fallbackTitle).trim()
    ),
    author: normalizeArabicTanween(
      (typeof parsed.author === 'string' ? parsed.author : '').trim()
    ),
    excerpt: normalizeArabicTanween(
      (typeof parsed.excerpt === 'string' ? parsed.excerpt : '').trim()
    ),
    pullQuote: normalizeArabicTanween(
      (typeof parsed.pullQuote === 'string' ? parsed.pullQuote : '').trim()
    ),
    paragraphs: rawParagraphs,
  };
}

function heuristicMetaFromParagraphs(
  paragraphs: string[],
  fallbackTitle: string
) {
  const normalizedParagraphs = paragraphs.map((p) => normalizeArabicTanween(p));
  const cleanFallback = normalizeArabicTanween(fallbackTitle);
  const first = normalizedParagraphs[0] || cleanFallback;
  const excerpt =
    first.length > 210 ? `${first.slice(0, 207).trim()}...` : first;
  const quoteCandidate =
    normalizedParagraphs.find((p) => p.length >= 35 && p.length <= 220) ||
    (normalizedParagraphs[Math.floor(normalizedParagraphs.length / 2)] || first).slice(0, 180);

  return {
    title: cleanFallback,
    author: '',
    excerpt,
    pullQuote: quoteCandidate.replace(/^«|»$/g, '').trim(),
    paragraphs: normalizedParagraphs,
  };
}

const EXTRACT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'عنوان النص أو المقال كما ورد في المستند أو أنسب عنوان موجز له.',
    },
    author: {
      type: Type.STRING,
      description: 'اسم الكاتب إن وُجد في المستند، وإلا سلسلة نصية فارغة.',
    },
    excerpt: {
      type: Type.STRING,
      description: 'نبذة تعريفية موجزة من جملتين تمهّد للنص بأسلوب مجلة أدبية فكرية رصينة.',
    },
    pullQuote: {
      type: Type.STRING,
      description: 'اقتباس بليغ واحد من صلب النص يوضع بين علامتي تنصيص.',
    },
    paragraphs: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'فقرات النص الكامل مرتبة وصحيحة لغويًا وإملائيًا دون حذف المحتوى أو تلخيصه.',
    },
  },
  required: ['title', 'author', 'excerpt', 'pullQuote', 'paragraphs'],
};

export async function handleDevStatus(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  const configured = isPasscodeConfigured();
  sendJson(res, 200, {
    configured,
    vercelEnvRequired: isVercelRuntime() && !configured,
  });
}

export async function handleDevSetup(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  if (isVercelRuntime()) {
    if (isPasscodeConfigured()) {
      sendJson(res, 409, { error: 'كلمة سر المطورين مهيّأة مسبقًا.' });
      return;
    }
    sendJson(res, 503, {
      error:
        'على منصة Vercel، يرجى إضافة متغير DEVELOPER_PASSCODE في Environment Variables من إعدادات المشروع ثم إعادة النشر.',
    });
    return;
  }

  if (isPasscodeConfigured()) {
    sendJson(res, 409, { error: 'كلمة سر المطورين مهيّأة مسبقًا.' });
    return;
  }

  const body = await readJsonBody(req);
  const passcode =
    typeof body?.passcode === 'string' ? body.passcode.trim() : '';
  if (passcode.length < 6 || passcode.length > 128) {
    sendJson(res, 400, { error: 'يجب أن تتكون كلمة السر من 6 أحرف على الأقل.' });
    return;
  }

  ensureStorageDir();
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');

  try {
    fs.writeFileSync(AUTH_FILE, JSON.stringify({ salt, hash }, null, 2), {
      encoding: 'utf8',
      flag: 'wx',
    });
  } catch {
    sendJson(res, 409, { error: 'تم إعداد كلمة السر بالفعل.' });
    return;
  }

  const token = createSessionToken();
  sendJson(res, 201, { token });
}

export async function handleDevLogin(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  if (!isPasscodeConfigured()) {
    sendJson(res, 400, {
      error: isVercelRuntime()
        ? 'يرجى إضافة متغير DEVELOPER_PASSCODE في إعدادات Vercel أولًا.'
        : 'يرجى تهيئة كلمة سر المطورين أولًا.',
    });
    return;
  }

  const body = await readJsonBody(req);
  const passcode =
    typeof body?.passcode === 'string' ? body.passcode.trim() : '';
  if (!passcode || !verifyPasscode(passcode)) {
    sendJson(res, 401, { error: 'كلمة السر غير صحيحة.' });
    return;
  }

  const token = createSessionToken();
  sendJson(res, 200, { token });
}

export async function handleDevVerify(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  if (!authenticateRequest(req, res)) return;
  sendJson(res, 200, { valid: true });
}

export async function handleExtractDocument(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  if (!authenticateRequest(req, res)) return;

  try {
    const body = await readJsonBody(req);
    const fileName =
      typeof body?.fileName === 'string' ? body.fileName.trim() : '';
    const base64Data =
      typeof body?.base64Data === 'string' ? body.base64Data : '';
    const rawText =
      typeof body?.rawText === 'string' ? body.rawText.trim() : '';

    const fallbackTitle = fileName
      ? fileName.replace(/\.[^/.]+$/, '').trim()
      : '';
    const ext = fileName ? path.extname(fileName).toLowerCase() : '';

    if (rawText && !base64Data) {
      const paragraphs = splitPlainTextParagraphs(rawText);
      if (paragraphs.length === 0) {
        sendJson(res, 400, { error: 'النص فارغ.' });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        sendJson(res, 200, heuristicMetaFromParagraphs(paragraphs, fallbackTitle));
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `أنت محرر أدبي في مجلة بصمة. استخرج من النص العربي التالي العنوان المناسب (أو اتركه كما في العنوان الواضح)، اسم الكاتب إن ورد، نبذة تعريفية موجزة (جملتان)، واقتباسًا بليغًا من صلب النص، مع تنسيق فقرات النص الكاملة بأسلوب سردي مترابط دون حذف أو اختصار:\n\n${rawText.slice(0, 60000)}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: EXTRACT_SCHEMA,
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as Record<string, unknown>;
      sendJson(res, 200, buildNormalizedExtraction(parsed, fallbackTitle, paragraphs));
      return;
    }

    if (!base64Data || !ext) {
      sendJson(res, 400, { error: 'يرجى إرفاق ملف صالح أو كتابة نص.' });
      return;
    }

    const cleanBase64 = base64Data.includes(',')
      ? base64Data.split(',')[1]
      : base64Data;
    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      sendJson(res, 400, {
        error: 'حجم الملف يتجاوز الحد المسموح (10 ميجابايت).',
      });
      return;
    }

    if (ext === '.txt' || ext === '.md') {
      const decoded = buffer.toString('utf8');
      const paragraphs = splitPlainTextParagraphs(decoded);
      if (paragraphs.length === 0) {
        sendJson(res, 400, { error: 'الملف النصي فارغ.' });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        sendJson(res, 200, heuristicMetaFromParagraphs(paragraphs, fallbackTitle));
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `أنت محرر أدبي في مجلة بصمة. نسّق النص التالي بنفس أسلوب المقالات والقصص المنشورة في المجلة (استخرج العنوان، اسم الكاتب إن وُجد، نبذة قصيرة من جملتين، واقتباسًا محوريًا من النص، وحافظ على فقرات النص الكاملة نظيفة ومرتبة):\n\n${decoded.slice(0, 60000)}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: EXTRACT_SCHEMA,
        },
      });
      const parsed = JSON.parse((response.text ?? '{}').trim()) as Record<string, unknown>;
      sendJson(res, 200, buildNormalizedExtraction(parsed, fallbackTitle, paragraphs));
      return;
    }

    if (ext === '.docx') {
      const paragraphs = extractDocxParagraphs(buffer);
      if (paragraphs.length === 0) {
        sendJson(res, 400, {
          error:
            'تعذر قراءة فقرات ملف Word. تأكد أن الملف بصيغة DOCX غير محمي بكلمة سر.',
        });
        return;
      }

      const joined = paragraphs.join('\n\n');
      const ai = getAiClient();
      if (!ai) {
        sendJson(res, 200, heuristicMetaFromParagraphs(paragraphs, fallbackTitle));
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `أنت محرر أدبي في مجلة بصمة. استخرج من هذا النص المستخلص من ملف Word: العنوان، اسم الكاتب إن وُجد (وتجاهل أي أرقام جامعية أو أرقام هوية إن وُجدت)، نبذة قصيرة (جملتان)، اقتباسًا محوريًا، والفقرات الكاملة مرتبة بوضوح دون تلخيص:\n\n${joined.slice(0, 60000)}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: EXTRACT_SCHEMA,
        },
      });
      const parsed = JSON.parse((response.text ?? '{}').trim()) as Record<string, unknown>;
      sendJson(res, 200, buildNormalizedExtraction(parsed, fallbackTitle, paragraphs));
      return;
    }

    const mimeMap: Record<string, string> = {
      '.pdf': 'application/pdf',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.webp': 'image/webp',
    };
    const mimeType = mimeMap[ext];
    if (!mimeType) {
      sendJson(res, 400, {
        error:
          'صيغة الملف غير مدعومة للاستخراج التلقائي. الصيغ المدعومة: PDF, DOCX, TXT, MD, PNG, JPG, WEBP.',
      });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      sendJson(res, 503, {
        error:
          'خدمة تفريغ ملفات PDF غير مهيأة حاليًا. يرجى ضبط متغير GEMINI_API_KEY أو رفع ملف DOCX/TXT أو لصق النص مباشرة.',
      });
      return;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: cleanBase64,
            },
          },
          {
            text: 'أنت محرر في مجلة بصمة. اقرأ هذا المستند بدقة واستخرج منه: (1) العنوان الصحيح، (2) اسم الكاتب إن وجد دون أي رقم جامعي أو تعريف إداري، (3) نبذة تعريفية موجزة من جملتين، (4) اقتباس بليغ واحد من صلب النص، (5) النص الكامل حرفيًا مقسّمًا إلى فقرات عربية سليمة ومرتبة تمامًا كأسلوب المقالات والقصص الأدبية في المجلة دون حذف أو اختصار.',
          },
        ],
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: EXTRACT_SCHEMA,
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as Record<string, unknown>;
    const normalized = buildNormalizedExtraction(parsed, fallbackTitle, []);

    if (normalized.paragraphs.length === 0) {
      sendJson(res, 422, { error: 'لم يتم العثور على نص مقروء داخل هذا الملف.' });
      return;
    }

    sendJson(res, 200, normalized);
  } catch (err) {
    console.error('Document extraction error:', err);
    sendJson(res, 500, {
      error: 'تعذر تفريغ الملف تلقائيًا. يمكنك لصق النص في الحقل أدناه أو المحاولة مجددًا.',
    });
  }
}
