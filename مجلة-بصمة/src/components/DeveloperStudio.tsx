import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Camera,
  CheckCircle2,
  Cloud,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  KeyRound,
  Lock,
  LogOut,
  PlusCircle,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AXES } from '../data/basmaData';
import {
  AUTHORIZED_ADMIN_EMAIL,
  deletePublicationFromFirestore,
  isAuthorizedAdminUser,
  publishToFirestore,
  saveWeeklyTitleToFirestore,
  signInAdminWithGoogle,
  signOutAdmin,
} from '../lib/firebase';
import { AxisId, LiteraryStory } from '../types';

interface DeveloperStudioProps {
  devToken: string | null;
  onSetDevToken: (token: string | null) => void;
  firebaseUser: User | null;
  publications: LiteraryStory[];
  weeklyTitle: string;
  onReadPublication: (pub: LiteraryStory) => void;
}

const MAX_FIRESTORE_IMAGE_CHARS = 210000;

async function compressImageForFirestore(file: File): Promise<string> {
  const imageUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('تعذر قراءة الصورة'));
      el.src = imageUrl;
    });

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('تعذر معالجة الصورة');
    }

    const maxDims = [1280, 960, 720, 540];
    const qualities = [0.82, 0.68, 0.54, 0.4];

    for (const maxDim of maxDims) {
      const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
      canvas.width = Math.max(1, Math.round(img.width * ratio));
      canvas.height = Math.max(1, Math.round(img.height * ratio));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      for (const q of qualities) {
        const candidate = canvas.toDataURL('image/jpeg', q);
        if (candidate.length <= MAX_FIRESTORE_IMAGE_CHARS) {
          return candidate;
        }
      }
    }

    throw new Error('حجم الصورة كبير جدًا حتى بعد الضغط، يرجى اختيار صورة أصغر.');
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

export const DeveloperStudio: React.FC<DeveloperStudioProps> = ({
  devToken,
  onSetDevToken,
  firebaseUser,
  publications,
  weeklyTitle,
  onReadPublication,
}) => {
  const [statusLoading, setStatusLoading] = useState(true);
  const [isConfigured, setIsConfigured] = useState<boolean>(true);
  const [vercelEnvRequired, setVercelEnvRequired] = useState<boolean>(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Google Admin Auth state
  const [googleAuthBusy, setGoogleAuthBusy] = useState(false);
  const [googleAuthError, setGoogleAuthError] = useState('');

  // Weekly homepage title state
  const [weeklyTitleInput, setWeeklyTitleInput] = useState(weeklyTitle);
  const [weeklyTitleSaving, setWeeklyTitleSaving] = useState(false);
  const [weeklyTitleError, setWeeklyTitleError] = useState('');
  const [weeklyTitleSuccess, setWeeklyTitleSuccess] = useState('');

  // Publishing form state
  const [axisId, setAxisId] = useState<AxisId>('photography');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [pullQuote, setPullQuote] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [coverImageDataUrl, setCoverImageDataUrl] = useState<string | undefined>(
    undefined
  );
  const [coverAlt, setCoverAlt] = useState('');
  const [coverFileName, setCoverFileName] = useState('');

  const [extractingFile, setExtractingFile] = useState(false);
  const [extractedFileName, setExtractedFileName] = useState('');
  const [compressingImage, setCompressingImage] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState('');
  const [publishSuccess, setPublishSuccess] = useState('');

  const isGoogleAdmin = isAuthorizedAdminUser(firebaseUser);
  const isPhotography = axisId === 'photography';

  useEffect(() => {
    setWeeklyTitleInput(weeklyTitle);
  }, [weeklyTitle]);

  useEffect(() => {
    let cancelled = false;
    const checkStatus = async () => {
      try {
        const res = await fetch('/api/dev/status');
        const data = await res.json();
        if (!cancelled) {
          setIsConfigured(Boolean(data?.configured));
          setVercelEnvRequired(Boolean(data?.vercelEnvRequired));
        }
      } catch {
        if (!cancelled) {
          setIsConfigured(true);
          setVercelEnvRequired(false);
        }
      } finally {
        if (!cancelled) {
          setStatusLoading(false);
        }
      }
    };
    checkStatus();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    const trimmed = passcodeInput.trim();
    if (!trimmed) {
      setAuthError('يرجى إدخال كلمة السر.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint = isConfigured ? '/api/dev/login' : '/api/dev/setup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: trimmed }),
      });
      const data = await res.json();
      if (!res.ok || !data?.token) {
        setAuthError(data?.error || 'تعذر التحقق من كلمة السر.');
        return;
      }
      setIsConfigured(true);
      onSetDevToken(data.token);
      setPasscodeInput('');
    } catch {
      setAuthError('تعذر الاتصال بالخادم. حاول مجددًا.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleAuthError('');
    setGoogleAuthBusy(true);
    try {
      if (firebaseUser && !isAuthorizedAdminUser(firebaseUser)) {
        await signOutAdmin();
      }
      await signInAdminWithGoogle();
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err && typeof err.code === 'string'
          ? err.code
          : '';
      const msg =
        err instanceof Error ? err.message : 'تعذر إتمام تسجيل الدخول عبر Google.';
      if (code === 'auth/popup-closed-by-user' || msg.includes('popup-closed-by-user')) {
        setGoogleAuthError('تم إغلاق نافذة تسجيل الدخول قبل إتمامها.');
      } else if (
        code === 'auth/unauthorized-domain' ||
        msg.includes('unauthorized-domain')
      ) {
        const host =
          typeof window !== 'undefined' ? window.location.hostname : 'نطاق الموقع الحالي';
        setGoogleAuthError(
          `هذا النطاق (${host}) غير مضاف بعد في نطاقات المصادقة المصرّح بها داخل Firebase. أضفه من: Firebase Console -> Authentication -> Settings -> Authorized domains.`
        );
      } else {
        setGoogleAuthError(msg);
      }
    } finally {
      setGoogleAuthBusy(false);
    }
  };

  const handleGoogleSignOut = async () => {
    setGoogleAuthError('');
    try {
      await signOutAdmin();
    } catch {
      // Ignore signout error
    }
  };

  const handleSaveWeeklyTitle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!devToken) return;
    setWeeklyTitleError('');
    setWeeklyTitleSuccess('');

    if (!isGoogleAdmin) {
      setWeeklyTitleError(
        'يرجى تأكيد حساب المشرف عبر Google أولًا لحفظ عنوان الأسبوع.'
      );
      return;
    }

    const trimmed = weeklyTitleInput.trim();
    if (!trimmed) {
      setWeeklyTitleError('يرجى كتابة عنوان الأسبوع أولًا.');
      return;
    }

    setWeeklyTitleSaving(true);
    try {
      const saved = await saveWeeklyTitleToFirestore(trimmed);
      setWeeklyTitleInput(saved);
      setWeeklyTitleSuccess(
        `تم تحديث عنوان الأسبوع إلى «${saved}» — يظهر الآن في الصفحة الرئيسية للجميع.`
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'تعذر حفظ عنوان الأسبوع.';
      if (msg.includes('Missing or insufficient permissions')) {
        setWeeklyTitleError(
          'تتطلب صلاحية عنوان الأسبوع تحديث قواعد Firestore في لوحة Firebase من ملف firestore.rules.'
        );
      } else {
        setWeeklyTitleError(msg);
      }
    } finally {
      setWeeklyTitleSaving(false);
    }
  };

  const readFileAsBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('تعذر قراءة الملف'));
      reader.readAsDataURL(file);
    });

  const handleDocumentExtract = async (file: File) => {
    if (!devToken) return;
    setPublishError('');
    setPublishSuccess('');

    if (file.size > 3 * 1024 * 1024) {
      setPublishError(
        'حجم الملف يتجاوز 3 ميجابايت (الحد المناسب للاستخراج السريع على الاستضافة). يرجى ضغط ملف PDF أو لصق النص مباشرة في المحرر أدناه.'
      );
      return;
    }

    setExtractingFile(true);
    try {
      const base64Data = await readFileAsBase64(file);
      const res = await fetch('/api/extract-document', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${devToken}`,
        },
        body: JSON.stringify({
          fileName: file.name,
          base64Data,
        }),
      });
      if (res.status === 413) {
        setPublishError(
          'حجم الملف كبير جدًا على الخادم السحابي. يرجى تصغير حجم الملف أو لصق النص مباشرة.'
        );
        return;
      }
      const data = await res.json();

      if (res.status === 401) {
        onSetDevToken(null);
        setAuthError('انتهت جلسة المطور. يرجى إدخال كلمة السر مجددًا.');
        return;
      }

      if (!res.ok) {
        setPublishError(data?.error || 'تعذر تفريغ الملف.');
        return;
      }

      setExtractedFileName(file.name);
      if (data.title) setTitle(data.title);
      if (data.author) setAuthor(data.author);
      if (data.excerpt) setExcerpt(data.excerpt);
      if (data.pullQuote) setPullQuote(data.pullQuote);
      if (Array.isArray(data.paragraphs) && data.paragraphs.length > 0) {
        setBodyText(data.paragraphs.join('\n\n'));
      }
    } catch {
      setPublishError('حدث خطأ أثناء تفريغ الملف.');
    } finally {
      setExtractingFile(false);
    }
  };

  const handleFormatRawText = async () => {
    if (!devToken || !bodyText.trim()) return;
    setPublishError('');
    setExtractingFile(true);
    try {
      const res = await fetch('/api/extract-document', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${devToken}`,
        },
        body: JSON.stringify({
          fileName: title.trim() || 'نص منسق',
          rawText: bodyText.trim(),
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        onSetDevToken(null);
        return;
      }
      if (!res.ok) {
        setPublishError(data?.error || 'تعذر تنسيق النص.');
        return;
      }
      if (data.title && !title.trim()) setTitle(data.title);
      if (data.author && !author.trim()) setAuthor(data.author);
      if (data.excerpt && !excerpt.trim()) setExcerpt(data.excerpt);
      if (data.pullQuote && !pullQuote.trim()) setPullQuote(data.pullQuote);
      if (Array.isArray(data.paragraphs) && data.paragraphs.length > 0) {
        setBodyText(data.paragraphs.join('\n\n'));
      }
    } catch {
      setPublishError('تعذر الاتصال بخدمة التنسيق.');
    } finally {
      setExtractingFile(false);
    }
  };

  const handleImageUpload = async (file: File) => {
    setPublishError('');
    setCompressingImage(true);
    try {
      const compressedDataUrl = await compressImageForFirestore(file);
      setCoverImageDataUrl(compressedDataUrl);
      setCoverFileName(file.name);
      if (isPhotography && !title.trim()) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
    } catch (err) {
      setPublishError(
        err instanceof Error ? err.message : 'تعذر معالجة الصورة المختارة.'
      );
    } finally {
      setCompressingImage(false);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!devToken) return;
    setPublishError('');
    setPublishSuccess('');

    if (!isGoogleAdmin) {
      setPublishError(
        'يرجى تأكيد حساب المشرف عبر Google أولًا لتفعيل الحفظ السحابي الدائم.'
      );
      return;
    }

    if (!title.trim()) {
      setPublishError(
        isPhotography
          ? 'يرجى كتابة عنوان الصورة أو اللقطة.'
          : 'يرجى كتابة عنوان العمل أو النص.'
      );
      return;
    }

    if (isPhotography && !coverImageDataUrl) {
      setPublishError('يرجى رفع الصورة الفوتوغرافية أولًا.');
      return;
    }

    const paragraphs = bodyText
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (paragraphs.length === 0 && coverAlt.trim()) {
      paragraphs.push(coverAlt.trim());
    }

    if (paragraphs.length === 0) {
      setPublishError(
        isPhotography
          ? 'يرجى كتابة نبذة أو قصة عن الصورة في حقل الكتابة.'
          : 'يرجى كتابة النص أو تفريغ ملف قبل النشر.'
      );
      return;
    }

    const selectedAxis = AXES.find((a) => a.id === axisId) ?? AXES[0];
    setPublishing(true);
    try {
      await publishToFirestore({
        axisId: selectedAxis.id,
        axisTitle: selectedAxis.title,
        title: title.trim(),
        author: author.trim() || 'هيئة تحرير بصمة',
        excerpt: excerpt.trim(),
        pullQuote: pullQuote.trim(),
        paragraphs,
        coverImage: coverImageDataUrl,
        coverAlt: coverAlt.trim() || title.trim(),
      });

      setPublishSuccess(
        `تم حفظ ونشر «${title.trim()}» بشكل دائم في قسم «${selectedAxis.title}» — سيظهر تلقائيًا لجميع الزوار.`
      );
      setTitle('');
      setAuthor('');
      setExcerpt('');
      setPullQuote('');
      setBodyText('');
      setCoverImageDataUrl(undefined);
      setCoverAlt('');
      setCoverFileName('');
      setExtractedFileName('');
    } catch (err) {
      setPublishError(
        err instanceof Error
          ? err.message
          : 'تعذر النشر في قاعدة البيانات السحابية.'
      );
    } finally {
      setPublishing(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!isGoogleAdmin) return;
    try {
      await deletePublicationFromFirestore(id);
    } catch {
      // Errors surfaced by Firebase helper
    }
  };

  const inputClass =
    'w-full px-4 py-3 text-sm bg-[#EFEAE0] dark:bg-[#161513] border border-[#D8D0C1] dark:border-white/15 text-[#191816] dark:text-[#EFEAE0] placeholder:text-[#787166] dark:placeholder:text-[#8E867B] rounded-sm focus:outline-none focus:border-[#8B6D3F] dark:focus:border-[#C8A977] transition-colors';

  // Gate view when passcode not entered
  if (!devToken) {
    return (
      <section className="bg-[#F7F4EE] text-[#191816] dark:bg-[#141414] dark:text-[#EFEAE0] py-14 sm:py-24 min-h-[75vh] transition-colors duration-200">
        <div className="max-w-lg mx-auto px-4 sm:px-6">
          <div className="border border-[#DFD8CA] dark:border-white/10 bg-[#FCFBF8] dark:bg-[#1B1A18] p-6 sm:p-10 rounded-sm space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-[#8B6D3F] dark:text-[#C8A977]">
                <Lock className="w-4 h-4" />
                <span>بوابة محمية</span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold leading-snug">
                {statusLoading
                  ? 'خانة المطورين'
                  : isConfigured
                    ? 'دخول خانة المطورين'
                    : 'تهيئة كلمة سر خانة المطورين'}
              </h1>
              <p className="text-sm text-[#5E574E] dark:text-[#B8B0A3] leading-relaxed">
                {isConfigured
                  ? 'هذه المساحة مخصصة لمطوري ومحرري مجلة بصمة فقط لرفع الملفات والصور ونشر النصوص في الأقسام بشكل دائم.'
                  : 'التشغيل الأول: أدخل كلمة سر المطورين لاعتمادها وحفظها بشكل مشفّر على الخادم، وبعدها لن يدخل إلا من يملكها.'}
              </p>
            </div>

            {!statusLoading && vercelEnvRequired && (
              <div
                role="status"
                className="p-4 border border-[#8B6D3F]/40 dark:border-[#C8A977]/40 bg-[#EFEAE0] dark:bg-[#161513] rounded-sm text-xs sm:text-sm text-[#5E574E] dark:text-[#C5BEB2] leading-relaxed space-y-1"
              >
                <p className="font-semibold text-[#8B6D3F] dark:text-[#C8A977]">
                  إعداد مطلوب على استضافة Vercel:
                </p>
                <p>
                  أضف المتغير <span dir="ltr" className="font-mono font-semibold">DEVELOPER_PASSCODE</span> (ويُستحسن إضافة <span dir="ltr" className="font-mono font-semibold">SESSION_SECRET</span> و<span dir="ltr" className="font-mono font-semibold">GEMINI_API_KEY</span>) من إعدادات المشروع في Vercel ثم أعد النشر لتفعيل الدخول.
                </p>
              </div>
            )}

            {!statusLoading && (
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="dev-passcode"
                    className="block text-sm font-semibold mb-2"
                  >
                    كلمة السر
                  </label>
                  <div className="relative">
                    <input
                      id="dev-passcode"
                      type={showPasscode ? 'text' : 'password'}
                      dir="ltr"
                      value={passcodeInput}
                      onChange={(e) => {
                        setPasscodeInput(e.target.value);
                        setAuthError('');
                      }}
                      placeholder="••••••••••••"
                      autoComplete="current-password"
                      className={`${inputClass} pl-11 text-left font-mono`}
                    />
                    <button
                      type="button"
                      aria-label={showPasscode ? 'إخفاء كلمة السر' : 'إظهار كلمة السر'}
                      onClick={() => setShowPasscode((prev) => !prev)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6E675D] hover:text-[#191816] dark:text-[#A8A093] dark:hover:text-[#F5F2EB] cursor-pointer"
                    >
                      {showPasscode ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {authError && (
                  <p
                    role="alert"
                    className="text-xs sm:text-sm text-[#B45309] dark:text-[#F59E0B] font-medium"
                  >
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-6 bg-[#191816] text-[#F7F4EE] hover:bg-[#8B6D3F] dark:bg-[#C8A977] dark:text-[#141414] dark:hover:bg-[#D8BC8E] transition-colors text-sm font-semibold rounded-sm cursor-pointer disabled:opacity-60"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>
                    {authSubmitting
                      ? 'جارٍ التحقق...'
                      : isConfigured
                        ? 'دخول إلى خانة المطورين'
                        : 'اعتماد كلمة السر والدخول'}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    );
  }

  // Unlocked Developer Studio
  return (
    <section className="bg-[#F7F4EE] text-[#191816] dark:bg-[#141414] dark:text-[#EFEAE0] py-10 sm:py-16 lg:py-20 min-h-[75vh] transition-colors duration-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 space-y-8 sm:space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#DFD8CA] dark:border-white/10">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-[#8B6D3F] dark:text-[#C8A977] block">
              لوحة النشر والتحكم السحابي الدائم
            </span>
            <h1 className="font-serif text-2xl sm:text-4xl font-bold">
              خانة المطورين
            </h1>
            <p className="text-sm text-[#5E574E] dark:text-[#B8B0A3]">
              ارفع صورة أو مستندًا أو اكتب نصًا وحدد القسم المطلوب، وسيُنشر ويُحفظ بشكل دائم ليظهر لجميع الزوار تلقائيًا.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSetDevToken(null)}
            className="self-start inline-flex items-center gap-2 px-4 min-h-[42px] border border-[#D8D0C1] dark:border-white/15 text-xs font-semibold hover:border-[#8B6D3F] dark:hover:border-[#C8A977] transition-colors rounded-sm cursor-pointer shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>قفل الخانة</span>
          </button>
        </div>

        {/* Cloud Database Google Admin Verification Card */}
        <div className="border border-[#DFD8CA] dark:border-white/15 bg-[#EFEAE0] dark:bg-[#1B1A18] p-5 sm:p-6 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#8B6D3F] dark:text-[#C8A977]">
              <Cloud className="w-4 h-4" />
              <span>حالة التخزين السحابي الدائم (Firebase Firestore)</span>
            </div>
            {isGoogleAdmin ? (
              <p className="text-sm text-[#191816] dark:text-[#EFEAE0]">
                متصل بحساب المشرف ({firebaseUser?.email}) — كل ما تنشره محفوظ بشكل دائم ويظهر تلقائيًا لجميع الناس.
              </p>
            ) : firebaseUser ? (
              <p className="text-sm text-[#B45309] dark:text-[#F59E0B]">
                الحساب الحالي ({firebaseUser.email}) غير مخوّل بالنشر الدائم. يرجى تسجيل الدخول بحساب المشرف ({AUTHORIZED_ADMIN_EMAIL}).
              </p>
            ) : (
              <p className="text-sm text-[#5E574E] dark:text-[#B8B0A3]">
                أكّد حساب المشرف عبر Google لربط النشر بقاعدة البيانات السحابية الدائمة.
              </p>
            )}
            {googleAuthError && (
              <p className="text-xs text-[#B45309] dark:text-[#F59E0B] pt-1">
                {googleAuthError}
              </p>
            )}
          </div>

          {isGoogleAdmin ? (
            <button
              type="button"
              onClick={handleGoogleSignOut}
              className="self-start sm:self-center inline-flex items-center gap-2 px-4 min-h-[40px] border border-[#C7BDA9] dark:border-white/20 text-xs font-medium rounded-sm hover:border-[#8B6D3F] dark:hover:border-[#C8A977] cursor-pointer shrink-0"
            >
              <span>فصل حساب Google</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={googleAuthBusy}
              onClick={handleGoogleSignIn}
              className="self-start sm:self-center inline-flex items-center justify-center gap-2 px-5 min-h-[44px] bg-[#191816] text-[#F7F4EE] hover:bg-[#8B6D3F] dark:bg-[#C8A977] dark:text-[#141414] dark:hover:bg-[#D8BC8E] transition-colors text-xs font-semibold rounded-sm cursor-pointer disabled:opacity-60 shrink-0"
            >
              <Cloud className="w-4 h-4" />
              <span>
                {googleAuthBusy
                  ? 'جارٍ الربط...'
                  : 'تأكيد حساب المشرف عبر Google'}
              </span>
            </button>
          )}
        </div>

        {/* Weekly Homepage Title Editor */}
        <form
          onSubmit={handleSaveWeeklyTitle}
          className="bg-[#FCFBF8] dark:bg-[#1B1A18] border border-[#DFD8CA] dark:border-white/10 p-5 sm:p-8 rounded-sm space-y-4"
        >
          <div className="space-y-1">
            <label
              htmlFor="dev-weekly-title"
              className="block font-serif text-lg sm:text-xl font-bold"
            >
              عنوان الأسبوع (يظهر في الصفحة الرئيسية)
            </label>
            <p className="text-xs sm:text-sm text-[#5E574E] dark:text-[#B8B0A3]">
              اكتب هنا عنوان أو شعار الأسبوع ليظهر مباشرة في أعلى الصفحة الرئيسية، ويتحدّث لجميع الزوار في كل مرة تغيّره.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              id="dev-weekly-title"
              type="text"
              maxLength={140}
              value={weeklyTitleInput}
              onChange={(e) => {
                setWeeklyTitleInput(e.target.value);
                setWeeklyTitleError('');
                setWeeklyTitleSuccess('');
              }}
              placeholder="مثال: أسبوع الذاكرة والتطريز"
              className={`${inputClass} flex-1`}
            />
            <button
              type="submit"
              disabled={weeklyTitleSaving}
              className="inline-flex items-center justify-center gap-2 px-6 min-h-[46px] bg-[#191816] text-[#F7F4EE] hover:bg-[#8B6D3F] dark:bg-[#C8A977] dark:text-[#141414] dark:hover:bg-[#D8BC8E] transition-colors text-xs sm:text-sm font-semibold rounded-sm cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <span>
                {weeklyTitleSaving ? 'جارٍ التحديث...' : 'حفظ عنوان الأسبوع'}
              </span>
            </button>
          </div>

          {weeklyTitleSuccess && (
            <p className="text-xs sm:text-sm text-[#8B6D3F] dark:text-[#C8A977] font-medium">
              {weeklyTitleSuccess}
            </p>
          )}
          {weeklyTitleError && (
            <p role="alert" className="text-xs sm:text-sm text-[#B45309] dark:text-[#F59E0B] font-medium">
              {weeklyTitleError}
            </p>
          )}
        </form>

        {publishSuccess && (
          <div className="p-4 sm:p-5 bg-[#191816] text-[#F5F2EB] border border-[#C8A977]/40 rounded-sm flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#C8A977] shrink-0" />
            <p className="text-sm font-medium">{publishSuccess}</p>
          </div>
        )}

        <form
          onSubmit={handlePublish}
          className="bg-[#FCFBF8] dark:bg-[#1B1A18] border border-[#DFD8CA] dark:border-white/10 p-5 sm:p-10 rounded-sm space-y-6"
        >
          {/* Section Picker */}
          <div className="space-y-2.5">
            <label className="block text-sm font-semibold">
              اختر القسم الذي تريد النشر فيه
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {AXES.map((axis) => {
                const selected = axisId === axis.id;
                return (
                  <button
                    key={axis.id}
                    type="button"
                    onClick={() => setAxisId(axis.id)}
                    className={`p-3.5 min-h-[48px] text-right border rounded-sm transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#191816] text-[#F5F2EB] border-[#191816] dark:bg-[#C8A977] dark:text-[#141414] dark:border-[#C8A977]'
                        : 'bg-[#F7F4EE] dark:bg-[#161513] text-[#191816] dark:text-[#EFEAE0] border-[#D8D0C1] dark:border-white/15 hover:border-[#8B6D3F] dark:hover:border-[#C8A977]'
                    }`}
                  >
                    <span
                      className={`block text-[11px] mb-0.5 ${
                        selected
                          ? 'text-[#C8A977] dark:text-[#141414]/80'
                          : 'text-[#8B6D3F] dark:text-[#C8A977]'
                      }`}
                    >
                      {axis.index}
                    </span>
                    <span className="font-serif text-base sm:text-lg font-bold block">
                      {axis.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Photo / Cover Uploader & Document Extractor */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label
              className={`border border-dashed p-5 rounded-sm cursor-pointer flex flex-col items-center justify-center text-center gap-2 transition-colors ${
                isPhotography
                  ? 'border-[#8B6D3F] dark:border-[#C8A977] bg-[#EFEAE0]/70 dark:bg-[#221F1A]'
                  : 'border-[#C7BDA9] dark:border-white/20 bg-[#F7F4EE] dark:bg-[#161513] hover:border-[#8B6D3F] dark:hover:border-[#C8A977]'
              }`}
            >
              {isPhotography ? (
                <Camera className="w-5 h-5 text-[#8B6D3F] dark:text-[#C8A977]" />
              ) : (
                <ImageIcon className="w-5 h-5 text-[#8B6D3F] dark:text-[#C8A977]" />
              )}
              <span className="text-sm font-semibold">
                {compressingImage
                  ? 'جارٍ ضغط الصورة وتجهيزها...'
                  : isPhotography
                    ? 'رفع الصورة الفوتوغرافية (مطلوب)'
                    : 'رفع صورة غلاف (اختياري)'}
              </span>
              <span className="text-xs text-[#6E675D] dark:text-[#9E9689]">
                {coverFileName
                  ? `تم اختيار: ${coverFileName}`
                  : 'PNG, JPG, WEBP — تُحفظ سحابيًا للجميع'}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={compressingImage}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file);
                  e.target.value = '';
                }}
                className="sr-only"
              />
            </label>

            <label className="border border-dashed border-[#C7BDA9] dark:border-white/20 bg-[#F7F4EE] dark:bg-[#161513] hover:border-[#8B6D3F] dark:hover:border-[#C8A977] p-5 rounded-sm cursor-pointer flex flex-col items-center justify-center text-center gap-2 transition-colors">
              <Upload className="w-5 h-5 text-[#8B6D3F] dark:text-[#C8A977]" />
              <span className="text-sm font-semibold">
                {extractingFile
                  ? 'جارٍ تفريغ وتنسيق الملف...'
                  : 'تفريغ ملف نصي / PDF / DOCX'}
              </span>
              <span className="text-xs text-[#6E675D] dark:text-[#9E9689]">
                {extractedFileName
                  ? `تم تفريغ: ${extractedFileName}`
                  : 'يستخرج العنوان والفقرات تلقائيًا داخل المحرر'}
              </span>
              <input
                type="file"
                accept=".pdf,.docx,.txt,.md"
                disabled={extractingFile}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleDocumentExtract(file);
                  e.target.value = '';
                }}
                className="sr-only"
              />
            </label>
          </div>

          {/* Image Preview */}
          {coverImageDataUrl && (
            <div className="border border-[#DFD8CA] dark:border-white/15 bg-[#141414] rounded-sm p-4 space-y-3">
              <div className="flex items-center justify-between text-xs text-[#C8A977]">
                <span>معاينة الصورة المرفوعة</span>
                <button
                  type="button"
                  onClick={() => {
                    setCoverImageDataUrl(undefined);
                    setCoverFileName('');
                  }}
                  className="inline-flex items-center gap-1 text-[#EFEAE0] hover:text-[#C8A977] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>إزالة الصورة</span>
                </button>
              </div>
              <img
                src={coverImageDataUrl}
                alt={coverAlt || title || 'معاينة الصورة'}
                className="max-h-72 mx-auto rounded-sm object-contain"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="dev-title" className="block text-sm font-semibold mb-2">
                {isPhotography ? 'عنوان الصورة / اللقطة' : 'عنوان المادة أو النص'}
              </label>
              <input
                id="dev-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  isPhotography
                    ? 'مثال: نافذة على البلدة القديمة...'
                    : 'العنوان كما سيظهر في القسم...'
                }
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="dev-author" className="block text-sm font-semibold mb-2">
                {isPhotography ? 'اسم المصوّر / الكاتب' : 'اسم الكاتب / المصدر'}
              </label>
              <input
                id="dev-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="مثال: المهندس عبد الله أحمد"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="dev-excerpt" className="block text-sm font-semibold mb-2">
                {isPhotography
                  ? 'جملة تمهيدية عن المشهد (اختياري)'
                  : 'نبذة مختصرة (اختياري)'}
              </label>
              <input
                id="dev-excerpt"
                type="text"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="سطر تعريفي موجز..."
                className={inputClass}
              />
            </div>

            {isPhotography ? (
              <div>
                <label htmlFor="dev-cover-alt" className="block text-sm font-semibold mb-2">
                  تعليق مختصر أسفل الصورة (اختياري)
                </label>
                <input
                  id="dev-cover-alt"
                  type="text"
                  value={coverAlt}
                  onChange={(e) => setCoverAlt(e.target.value)}
                  placeholder="المكان، التوقيت، أو وصف سريع للقطة..."
                  className={inputClass}
                />
              </div>
            ) : (
              <div>
                <label htmlFor="dev-quote" className="block text-sm font-semibold mb-2">
                  اقتباس بارز (اختياري)
                </label>
                <input
                  id="dev-quote"
                  type="text"
                  value={pullQuote}
                  onChange={(e) => setPullQuote(e.target.value)}
                  placeholder="جملة محورية من النص..."
                  className={inputClass}
                />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="dev-body" className="block text-sm font-semibold">
                {isPhotography
                  ? 'الكتابة عن الصورة (الحكاية، السياق، والتفاصيل)'
                  : 'النص الكامل (أو سيُملأ تلقائيًا عند تفريغ ملف)'}
              </label>
              {bodyText.trim().length > 20 && (
                <button
                  type="button"
                  disabled={extractingFile}
                  onClick={handleFormatRawText}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B6D3F] dark:text-[#C8A977] hover:underline cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{extractingFile ? 'جارٍ التنسيق...' : 'تنسيق النص واستخراج النبذة'}</span>
                </button>
              )}
            </div>
            <textarea
              id="dev-body"
              rows={8}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              placeholder={
                isPhotography
                  ? 'اكتب هنا عن الصورة: قصتها، توقيتها، المكان، والمشاعر أو الفكرة التي توثقها...'
                  : 'اكتب أو الصق المحتوى هنا...'
              }
              className={`${inputClass} leading-relaxed`}
            />
          </div>

          {publishError && (
            <p role="alert" className="text-sm text-[#B45309] dark:text-[#F59E0B] font-medium">
              {publishError}
            </p>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={publishing || compressingImage || extractingFile}
              className="inline-flex items-center justify-center gap-2.5 px-7 min-h-[46px] bg-[#191816] text-[#F7F4EE] hover:bg-[#8B6D3F] dark:bg-[#C8A977] dark:text-[#141414] dark:hover:bg-[#D8BC8E] transition-colors text-sm font-semibold rounded-sm cursor-pointer disabled:opacity-60"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{publishing ? 'جارٍ النشر السحابي...' : 'نشر وحفظ دائم في القسم المختار'}</span>
            </button>
          </div>
        </form>

        {/* Manage Permanent Published Items */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#DFD8CA] dark:border-white/10">
            <h2 className="font-serif text-xl sm:text-2xl font-bold">
              المنشورات الدائمة المحفوظة سحابيًا
            </h2>
            <span className="text-xs text-[#6E675D] dark:text-[#9E9689] tabular-nums">
              {publications.length} منشور
            </span>
          </div>

          {publications.length === 0 ? (
            <p className="text-sm text-[#635C52] dark:text-[#A8A093] py-4">
              لم تضف أي منشورات عبر خانة المطورين بعد.
            </p>
          ) : (
            <div className="divide-y divide-[#DFD8CA] dark:divide-white/10 border border-[#DFD8CA] dark:border-white/10 bg-[#FCFBF8] dark:bg-[#1B1A18] rounded-sm px-5 sm:px-6">
              {publications.map((pub) => (
                <div
                  key={pub.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    {pub.coverImage && (
                      <img
                        src={pub.coverImage}
                        alt={pub.coverAlt || pub.title}
                        className="w-14 h-14 object-cover rounded-sm border border-[#DFD8CA] dark:border-white/15 shrink-0"
                      />
                    )}
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#787166] dark:text-[#A8A093]">
                        <span className="font-semibold text-[#8B6D3F] dark:text-[#C8A977]">
                          {pub.axisTitle}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{pub.author}</span>
                        {pub.createdAt && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{pub.createdAt}</span>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onReadPublication(pub)}
                        className="text-right block cursor-pointer hover:text-[#8B6D3F] dark:hover:text-[#C8A977] transition-colors"
                      >
                        <h3 className="font-serif text-lg sm:text-xl font-bold flex items-center gap-2">
                          <FileText className="w-4 h-4 text-[#8B6D3F] dark:text-[#C8A977] shrink-0" />
                          <span>{pub.title}</span>
                        </h3>
                      </button>
                    </div>
                  </div>

                  {isGoogleAdmin && (
                    <button
                      type="button"
                      aria-label="حذف المنشور"
                      onClick={() => handleDelete(pub.id)}
                      className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-2 border border-[#DFD8CA] dark:border-white/15 text-xs text-[#787166] dark:text-[#A8A093] hover:text-[#9A3412] hover:border-[#9A3412] transition-colors rounded-sm cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
