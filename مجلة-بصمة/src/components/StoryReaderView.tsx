import React, { useEffect, useState } from 'react';
import { ArrowRight, Download, FileText } from 'lucide-react';
import { normalizeArabicTanween } from '../lib/arabicText';
import { LiteraryStory } from '../types';

interface StoryReaderViewProps {
  story: LiteraryStory;
  onBack: () => void;
  backLabel?: string;
}

type FontScale = 'normal' | 'comfortable' | 'large';

function isSafeImageUrl(url?: string): boolean {
  if (!url) return false;
  return (
    url.startsWith('/api/uploads/') ||
    url.startsWith('/src/assets/') ||
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(url)
  );
}

function isSafeAttachmentUrl(url?: string): boolean {
  if (!url) return false;
  return url.startsWith('/api/uploads/') || url.startsWith('/src/assets/');
}

export const StoryReaderView: React.FC<StoryReaderViewProps> = ({
  story,
  onBack,
  backLabel = 'العودة إلى القسم',
}) => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [fontScale, setFontScale] = useState<FontScale>('comfortable');
  const [coverError, setCoverError] = useState(false);

  const safeCover = isSafeImageUrl(story.coverImage)
    ? story.coverImage
    : undefined;
  const safeAttachment = isSafeAttachmentUrl(story.attachmentUrl)
    ? story.attachmentUrl
    : undefined;
  const isPhotography = story.axisId === 'photography';
  const displayTitle = normalizeArabicTanween(story.title);
  const displayAxisTitle = normalizeArabicTanween(story.axisTitle);
  const displayAuthor = normalizeArabicTanween(story.author);
  const displayExcerpt = normalizeArabicTanween(story.excerpt);
  const displayPullQuote = story.pullQuote
    ? normalizeArabicTanween(story.pullQuote)
    : undefined;
  const displayCoverAlt = story.coverAlt
    ? normalizeArabicTanween(story.coverAlt)
    : undefined;
  const displayParagraphs = story.paragraphs.map((p) =>
    normalizeArabicTanween(p)
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setScrollProgress(0);
    setCoverError(false);
  }, [story.id]);

  useEffect(() => {
    const handleScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(100);
        return;
      }
      const pct = Math.min(
        100,
        Math.max(0, Math.round((window.scrollY / docHeight) * 100))
      );
      setScrollProgress(pct);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const proseSizeClass = {
    normal: 'text-[0.98rem] sm:text-base leading-[1.95]',
    comfortable: 'text-[1.06rem] sm:text-[1.14rem] leading-[2]',
    large: 'text-[1.18rem] sm:text-[1.28rem] leading-[2.05]',
  }[fontScale];

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#191816] dark:bg-[#141414] dark:text-[#EAE4D7] transition-colors duration-200">
      {/* Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-14 sm:top-16 inset-x-0 z-30 h-[2px] bg-transparent"
      >
        <div
          className="h-full bg-[#8B6D3F] dark:bg-[#C8A977] transition-[width] duration-100"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Reader Bar */}
      <div className="bg-[#EFEAE0] dark:bg-[#1A1917] border-b border-[#DFD8CA] dark:border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[40px] text-xs sm:text-sm font-medium hover:text-[#8B6D3F] dark:hover:text-[#C8A977] transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>{backLabel}</span>
          </button>

          <div
            role="group"
            aria-label="حجم خط القراءة"
            className="flex items-center gap-1 p-1 border border-[#D8D0C1] dark:border-white/15 rounded-sm"
          >
            {(
              [
                { id: 'normal', label: 'أ' },
                { id: 'comfortable', label: 'أ+' },
                { id: 'large', label: 'أ++' },
              ] as { id: FontScale; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFontScale(opt.id)}
                className={`px-2.5 py-1 text-xs rounded-sm transition-colors cursor-pointer ${
                  fontScale === opt.id
                    ? 'bg-[#191816] text-[#F7F4EE] dark:bg-[#C8A977] dark:text-[#141414] font-semibold'
                    : 'text-[#575148] dark:text-[#A8A093]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Story / Photo Essay Content */}
      <article className="max-w-5xl mx-auto px-4 sm:px-8 py-10 sm:py-16">
        <header className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center pb-10 mb-10 border-b border-[#DFD8CA] dark:border-white/10">
          {!isPhotography && safeCover && !coverError ? (
            <div className="md:col-span-5 flex justify-center">
              <div className="w-full max-w-[240px] sm:max-w-[280px] aspect-[3/4] border border-[#DFD8CA] dark:border-white/15 bg-[#141414] rounded-sm overflow-hidden">
                <img
                  src={safeCover}
                  alt={story.coverAlt || story.title}
                  referrerPolicy="no-referrer"
                  onError={() => setCoverError(true)}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          ) : null}

          <div
            className={
              !isPhotography && safeCover && !coverError
                ? 'md:col-span-7 space-y-4'
                : 'md:col-span-12 space-y-4 max-w-3xl'
            }
          >
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#787166] dark:text-[#A8A093]">
              <span className="font-semibold text-[#8B6D3F] dark:text-[#C8A977]">
                {displayAxisTitle}
              </span>
              {story.createdAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{story.createdAt}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{story.readMinutes} دقائق قراءة</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-[1.35]">
              {displayTitle}
            </h1>

            <p className="text-sm sm:text-base text-[#5E574E] dark:text-[#C4BDB0]">
              {isPhotography ? 'عدسة وكتابة: ' : 'كتابة: '}
              <span className="font-semibold text-[#191816] dark:text-[#F5F2EB]">
                {displayAuthor}
              </span>
            </p>

            <p className="text-sm sm:text-base text-[#5E574E] dark:text-[#B8B0A3] leading-[1.85]">
              {displayExcerpt}
            </p>

            {safeAttachment && (
              <div className="pt-2">
                <a
                  href={safeAttachment}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 min-h-[42px] bg-[#191816] text-[#F7F4EE] hover:bg-[#8B6D3F] dark:bg-[#C8A977] dark:text-[#141414] dark:hover:bg-[#D8BC8E] transition-colors text-xs font-semibold rounded-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>فتح / تحميل الملف المرفق ({story.attachmentName || 'ملف'})</span>
                </a>
              </div>
            )}
          </div>
        </header>

        {/* Full Gallery Photograph Frame for Photography Axis */}
        {isPhotography && safeCover && !coverError && (
          <figure className="max-w-4xl mx-auto mb-10 space-y-3">
            <div className="border border-[#DFD8CA] dark:border-white/15 bg-[#141414] rounded-sm overflow-hidden">
              <img
                src={safeCover}
                alt={story.coverAlt || story.title}
                referrerPolicy="no-referrer"
                onError={() => setCoverError(true)}
                className="w-full max-h-[75vh] object-contain mx-auto"
              />
            </div>
            {displayCoverAlt && displayCoverAlt !== displayTitle && (
              <figcaption className="text-xs sm:text-sm text-[#6E675D] dark:text-[#A8A093] text-center leading-relaxed">
                {displayCoverAlt}
              </figcaption>
            )}
          </figure>
        )}

        {/* Inline PDF Preview if attachment is a PDF */}
        {safeAttachment && story.attachmentKind === 'pdf' && (
          <div className="max-w-4xl mx-auto mb-10 border border-[#DFD8CA] dark:border-white/15 rounded-sm overflow-hidden bg-[#EFEAE0] dark:bg-[#1B1A18]">
            <div className="px-4 py-2.5 border-b border-[#DFD8CA] dark:border-white/10 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-2 font-medium">
                <FileText className="w-4 h-4 text-[#8B6D3F] dark:text-[#C8A977]" />
                <span>{story.attachmentName || 'مستند PDF'}</span>
              </span>
              <a
                href={safeAttachment}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#8B6D3F] dark:text-[#C8A977] hover:underline"
              >
                فتح في نافذة مستقلة
              </a>
            </div>
            <iframe
              src={safeAttachment}
              title={story.title}
              className="w-full h-[520px] sm:h-[680px] bg-white"
            />
          </div>
        )}

        {/* Long-form Story Prose */}
        {displayParagraphs.length > 0 && (
          <div className={`max-w-[68ch] mx-auto space-y-6 sm:space-y-7 ${proseSizeClass}`}>
            {displayParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        )}

        {/* Pull Quote below the full text */}
        {displayPullQuote && (
          <blockquote className="max-w-[68ch] mx-auto mt-10 py-6 px-4 border-y border-[#DFD8CA] dark:border-white/15 text-center">
            <p className="font-serif italic text-xl sm:text-3xl leading-relaxed text-[#191816] dark:text-[#F5F2EB]">
              «{displayPullQuote}»
            </p>
          </blockquote>
        )}

        {/* Bottom Return Action */}
        <div className="max-w-[68ch] mx-auto mt-14 pt-8 border-t border-[#DFD8CA] dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
          <span className="text-xs text-[#6E675D] dark:text-[#9E9689]">
            نُشر في قسم {displayAxisTitle} · بقلم {displayAuthor}
          </span>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-5 min-h-[44px] border border-[#191816] dark:border-white/25 text-xs font-semibold hover:bg-[#191816] hover:text-[#F7F4EE] dark:hover:bg-[#C8A977] dark:hover:text-[#141414] transition-colors rounded-sm cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>{backLabel}</span>
          </button>
        </div>
      </article>
    </div>
  );
};
