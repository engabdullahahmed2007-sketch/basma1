import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Feather,
  Lock,
  MessageCircle,
} from 'lucide-react';
import { AXES } from '../data/basmaData';
import { AxisId, UserDraft } from '../types';

const EDITOR_WHATSAPP_NUMBER = '201070182902';
const EDITOR_WHATSAPP_DISPLAY = '+20 107 018 2902';

interface ContributeStudioProps {
  initialAxisId?: AxisId;
  onSaveDraftForReview: (draft: UserDraft) => void;
}

export const ContributeStudio: React.FC<ContributeStudioProps> = ({
  initialAxisId,
  onSaveDraftForReview,
}) => {
  const [axisId, setAxisId] = useState<AxisId>(initialAxisId ?? 'thought-identity');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [author, setAuthor] = useState('');
  const [authorRole, setAuthorRole] = useState('');
  const [location, setLocation] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [pullQuote, setPullQuote] = useState('');
  const [agreedToCharter, setAgreedToCharter] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [sentDraft, setSentDraft] = useState<UserDraft | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialAxisId) {
      setAxisId(initialAxisId);
    }
  }, [initialAxisId]);

  const selectedAxis = useMemo(
    () => AXES.find((a) => a.id === axisId) ?? AXES[0],
    [axisId]
  );

  const isFormReady =
    title.trim().length > 0 &&
    author.trim().length > 0 &&
    bodyText.trim().length > 0 &&
    agreedToCharter;

  const formattedMessage = useMemo(() => {
    const lines = [
      '*مساهمة جديدة لمجلة بصمة*',
      '— — — — — — — —',
      `*المحور:* ${selectedAxis.title}`,
      `*العنوان:* ${title.trim()}`,
    ];

    if (subtitle.trim()) {
      lines.push(`*العنوان الفرعي:* ${subtitle.trim()}`);
    }

    lines.push(`*الكاتب/ة:* ${author.trim()}`);

    if (authorRole.trim()) {
      lines.push(`*الصفة:* ${authorRole.trim()}`);
    }

    if (location.trim()) {
      lines.push(`*المدينة / المكان:* ${location.trim()}`);
    }

    if (pullQuote.trim()) {
      lines.push(`*اقتباس محوري:* «${pullQuote.trim()}»`);
    }

    lines.push('', '*نص البصمة:*', bodyText.trim());
    return lines.join('\n');
  }, [
    selectedAxis.title,
    title,
    subtitle,
    author,
    authorRole,
    location,
    pullQuote,
    bodyText,
  ]);

  const whatsappUrl = useMemo(
    () =>
      `https://wa.me/${EDITOR_WHATSAPP_NUMBER}?text=${encodeURIComponent(
        formattedMessage
      )}`,
    [formattedMessage]
  );

  const handleValidationError = () => {
    if (!title.trim() || !author.trim() || !bodyText.trim()) {
      setErrorMessage('يرجى استكمال عنوان النص، اسم الكاتب، ومتن البصمة أولًا.');
      return;
    }
    if (!agreedToCharter) {
      setErrorMessage('يرجى الإقرار بالالتزام بالخط التحريري وميثاق مجلة بصمة.');
    }
  };

  const handleSendViaWhatsapp = () => {
    setErrorMessage('');
    const draft: UserDraft = {
      id: `draft-${Date.now()}`,
      axisId,
      axisTitle: selectedAxis.title,
      title: title.trim(),
      subtitle: subtitle.trim() || undefined,
      author: author.trim(),
      authorRole: authorRole.trim() || undefined,
      location: location.trim() || undefined,
      pullQuote: pullQuote.trim() || undefined,
      bodyText: bodyText.trim(),
      whatsappUrl,
      formattedMessage,
      createdAt: new Date().toLocaleDateString('ar-EG'),
    };
    onSaveDraftForReview(draft);
    setSentDraft(draft);
    setTitle('');
    setSubtitle('');
    setAuthor('');
    setAuthorRole('');
    setLocation('');
    setBodyText('');
    setPullQuote('');
    setAgreedToCharter(false);
  };

  const handleCopyMessage = async (textToCopy: string) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const inputClass =
    'w-full px-4 py-3 text-sm bg-[#EFEAE0] dark:bg-[#161513] border border-[#D8D0C1] dark:border-white/15 text-[#191816] dark:text-[#EFEAE0] placeholder:text-[#787166] dark:placeholder:text-[#8E867B] rounded-sm focus:outline-none focus:border-[#8B6D3F] dark:focus:border-[#C8A977] transition-colors';

  return (
    <section className="bg-[#F7F4EE] text-[#191816] dark:bg-[#141414] dark:text-[#EFEAE0] py-10 sm:py-16 lg:py-20 min-h-[75vh] transition-colors duration-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 space-y-8 sm:space-y-12">
        <div className="space-y-3 pb-6 sm:pb-8 border-b border-[#DFD8CA] dark:border-white/10">
          <div className="flex items-center gap-2 text-xs font-medium text-[#8B6D3F] dark:text-[#C8A977]">
            <Feather className="w-4 h-4" />
            <span>استوديو إرسال البصمة للتحرير</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-5xl font-bold leading-snug">
            أرسل بصمتك إلى هيئة التحرير
          </h1>
          <p className="text-[0.95rem] sm:text-base text-[#5E574E] dark:text-[#B8B0A3] max-w-2xl leading-[1.85]">
            تفتح بصمة منبرها للأقلام الشابة الجديدة إلى جانب أصحاب الخبرة في الداخل والشتات. تُرسل جميع المساهمات مباشرة إلى المحرر عبر واتساب للمراجعة التحريرية ولا تُنشر للعلن تلقائيًا.
          </p>
        </div>

        {/* Private Editorial Review Notice */}
        <div className="p-4 sm:p-5 border border-[#D8D0C1] dark:border-white/10 bg-[#EFEAE0] dark:bg-[#1B1A18] rounded-sm flex items-start gap-3">
          <Lock className="w-4 h-4 text-[#8B6D3F] dark:text-[#C8A977] mt-1 shrink-0" />
          <div className="space-y-1">
            <p className="text-sm font-semibold">المراجعة التحريرية قبل النشر</p>
            <p className="text-xs sm:text-sm text-[#5E574E] dark:text-[#B8B0A3] leading-[1.8]">
              عند الإرسال، تتحول رسالتك مباشرة إلى رقم التحرير على واتساب (
              <span dir="ltr" className="font-mono font-medium text-[#191816] dark:text-[#F5F2EB] inline-block">
                {EDITOR_WHATSAPP_DISPLAY}
              </span>
              ) ولن تظهر للقرّاء إلا بعد اعتمادها تحريريًا.
            </p>
          </div>
        </div>

        {sentDraft && (
          <div className="p-5 sm:p-8 bg-[#191816] text-[#F5F2EB] border border-[#2F2C28] dark:border-[#C8A977]/30 rounded-sm space-y-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-[#C8A977] text-xs font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>تم تجهيز رسالتك وتوجيهها إلى واتساب التحرير</span>
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold leading-snug">
                {sentDraft.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#C7C0B4] leading-relaxed">
                حُفظت مسودتك في قسم «مسودّاتي» على جهازك فقط، ولم تُنشر على الصفحة العامة.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-3 border-t border-white/10">
              <a
                href={sentDraft.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] bg-[#C8A977] text-[#141414] hover:bg-[#D8BC8E] transition-colors text-xs font-semibold rounded-sm whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>فتح محادثة واتساب مجددًا</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <button
                type="button"
                onClick={() => handleCopyMessage(sentDraft.formattedMessage)}
                className="inline-flex items-center justify-center gap-2 px-4 min-h-[44px] border border-white/20 text-[#F5F2EB] hover:border-[#C8A977] transition-colors text-xs font-medium rounded-sm cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#C8A977]" />
                    <span>تم نسخ نص الرسالة</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ نص الرسالة</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleValidationError();
          }}
          className="bg-[#FCFBF8] dark:bg-[#1B1A18] border border-[#DFD8CA] dark:border-white/10 p-5 sm:p-10 rounded-sm space-y-6 sm:space-y-7"
        >
          {/* Axis Selection */}
          <div className="space-y-2.5">
            <label className="block text-sm font-semibold">اختر المحور التحريري</label>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
            <div className="sm:col-span-2">
              <label htmlFor="contrib-title" className="block text-sm font-semibold mb-2">
                {axisId === 'photography' ? 'عنوان الصورة أو اللقطة' : 'عنوان النص أو البصمة'}
              </label>
              <input
                id="contrib-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setErrorMessage('');
                }}
                placeholder={
                  axisId === 'photography'
                    ? 'عنوان يعبّر عن اللقطة أو المشهد الفوتوغرافي...'
                    : 'عنوان واضح ومعبّر يعكس جوهر الفكرة...'
                }
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="contrib-subtitle" className="block text-sm font-semibold mb-2">
                العنوان الفرعي (اختياري)
              </label>
              <input
                id="contrib-subtitle"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="جملة تمهيدية موجزة توضح زاوية المعالجة..."
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="contrib-author" className="block text-sm font-semibold mb-2">
                {axisId === 'photography' ? 'اسم المصوّر / الكاتب' : 'اسم الكاتب / الكاتبة'}
              </label>
              <input
                id="contrib-author"
                type="text"
                value={author}
                onChange={(e) => {
                  setAuthor(e.target.value);
                  setErrorMessage('');
                }}
                placeholder="الاسم الكامل"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="contrib-location" className="block text-sm font-semibold mb-2">
                المدينة / بلد الإقامة
              </label>
              <input
                id="contrib-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="مثال: القدس، غزة، حيفا، عمّان، برلين"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="contrib-role" className="block text-sm font-semibold mb-2">
                الصفة أو المجال (اختياري)
              </label>
              <input
                id="contrib-role"
                type="text"
                value={authorRole}
                onChange={(e) => setAuthorRole(e.target.value)}
                placeholder="مثال: مصوّر صحفي، طالبة هندسة، كاتب"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="contrib-quote" className="block text-sm font-semibold mb-2">
                اقتباس محوري من النص (اختياري)
              </label>
              <input
                id="contrib-quote"
                type="text"
                value={pullQuote}
                onChange={(e) => setPullQuote(e.target.value)}
                placeholder="جملة تبرز فكرة النص المركزية..."
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="contrib-body" className="block text-sm font-semibold mb-2">
              {axisId === 'photography'
                ? 'الكتابة عن الصورة (حكايتها وتفاصيلها)'
                : 'متن النص الكامل'}
            </label>
            <textarea
              id="contrib-body"
              rows={8}
              value={bodyText}
              onChange={(e) => {
                setBodyText(e.target.value);
                setErrorMessage('');
              }}
              placeholder={
                axisId === 'photography'
                  ? 'اكتب هنا عن الصورة: قصتها، المكان والزمان، وما ترويه اللقطة... وبعد فتح محادثة واتساب يمكنك إرفاق الصورة مع هذه الرسالة مباشرة.'
                  : 'اكتب مقالك أو نصك الأدبي أو توثيق تجربتك هنا... سيُجهّز تلقائيًا لإرساله عبر واتساب لهيئة التحرير.'
              }
              className={`${inputClass} leading-relaxed`}
            />
          </div>

          {/* Charter Commitment */}
          <label className="flex items-start gap-3 p-4 bg-[#EFEAE0] dark:bg-[#161513] border border-[#D8D0C1] dark:border-white/15 rounded-sm cursor-pointer">
            <input
              type="checkbox"
              checked={agreedToCharter}
              onChange={(e) => {
                setAgreedToCharter(e.target.checked);
                setErrorMessage('');
              }}
              className="mt-1 accent-[#8B6D3F] w-4 h-4 shrink-0"
            />
            <span className="text-xs sm:text-sm text-[#49433B] dark:text-[#C4BDB0] leading-[1.8]">
              أقرّ بأن هذا النص أصيل ويعبّر عن تجربة أو رؤية صادقة، ويلتزم بمعايير مجلة بصمة في العقلانية، والاستقلالية عن الأجندات الحزبية الضيقة، والابتعاد عن خطاب الكراهية أو الإقصاء.
            </span>
          </label>

          {errorMessage && (
            <p role="alert" className="text-sm text-[#B45309] dark:text-[#F59E0B] font-medium">
              {errorMessage}
            </p>
          )}

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="text-xs text-[#6E675D] dark:text-[#9E9689] leading-relaxed">
              يُرسل النص مباشرة إلى واتساب التحرير (
              <span dir="ltr" className="inline-block font-mono">
                {EDITOR_WHATSAPP_DISPLAY}
              </span>
              ) ولا يُنشر للجميع تلقائيًا.
            </span>

            {isFormReady ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleSendViaWhatsapp}
                className="inline-flex items-center justify-center gap-2.5 px-7 min-h-[46px] bg-[#191816] text-[#F7F4EE] hover:bg-[#8B6D3F] dark:bg-[#C8A977] dark:text-[#141414] dark:hover:bg-[#D8BC8E] transition-colors text-sm font-semibold rounded-sm cursor-pointer whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>إرسال البصمة عبر واتساب</span>
              </a>
            ) : (
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2.5 px-7 min-h-[46px] bg-[#191816] text-[#F7F4EE] hover:bg-[#2E2B27] dark:bg-[#C8A977] dark:text-[#141414] dark:hover:bg-[#D8BC8E] transition-colors text-sm font-semibold rounded-sm cursor-pointer whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>إرسال البصمة عبر واتساب</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </section>
  );
};
