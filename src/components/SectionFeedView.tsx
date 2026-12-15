import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Feather, FileText } from 'lucide-react';
import { AxisDefinition, AxisId, LiteraryStory } from '../types';

interface SectionFeedViewProps {
  axis: AxisDefinition;
  stories: LiteraryStory[];
  onReadStory: (story: LiteraryStory) => void;
  onBackToAxes: () => void;
  onOpenContribute: (axisId: AxisId) => void;
}

function isSafeCoverUrl(url?: string): boolean {
  if (!url) return false;
  return (
    url.startsWith('/api/uploads/') ||
    url.startsWith('/src/assets/') ||
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(url)
  );
}

export const SectionFeedView: React.FC<SectionFeedViewProps> = ({
  axis,
  stories,
  onReadStory,
  onBackToAxes,
  onOpenContribute,
}) => {
  const isPhotography = axis.id === 'photography';

  return (
    <section className="bg-[#F7F4EE] text-[#191816] dark:bg-[#141414] dark:text-[#EFEAE0] py-10 sm:py-16 lg:py-20 min-h-[70vh] border-b border-[#DFD8CA] dark:border-white/10 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToAxes}
            className="inline-flex items-center gap-2 min-h-[42px] text-xs sm:text-sm font-medium text-[#5E574E] hover:text-[#191816] dark:text-[#B8B0A3] dark:hover:text-[#F5F2EB] transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى المحاور</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenContribute(axis.id)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#8B6D3F] dark:text-[#C8A977] hover:underline cursor-pointer"
          >
            <Feather className="w-3.5 h-3.5" />
            <span>
              {isPhotography
                ? 'أرسل صورة وحكايتها للتحرير'
                : 'أرسل مساهمة في هذا المحور'}
            </span>
          </button>
        </div>

        {/* Section Header */}
        <div className="pb-8 border-b border-[#DFD8CA] dark:border-white/10 space-y-3 max-w-3xl">
          <p className="text-xs font-medium text-[#8B6D3F] dark:text-[#C8A977]">
            {axis.index} · {axis.subtitle}
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-snug">
            {axis.title}
          </h1>
          <p className="text-[0.95rem] sm:text-base text-[#5E574E] dark:text-[#B8B0A3] leading-[1.9]">
            {axis.description}
          </p>
        </div>

        {/* Published Items */}
        {stories.length === 0 ? (
          <div className="border border-[#DFD8CA] dark:border-white/10 bg-[#FCFBF8] dark:bg-[#1B1A18] p-8 sm:p-12 rounded-sm max-w-2xl space-y-4">
            <h2 className="font-serif text-xl sm:text-2xl font-bold">
              {isPhotography
                ? 'لا توجد صور منشورة في هذا المحور بعد'
                : 'لا توجد منشورات في هذا المحور بعد'}
            </h2>
            <p className="text-sm text-[#5E574E] dark:text-[#B8B0A3] leading-[1.85]">
              {isPhotography
                ? 'يمكنك رفع الصور الفوتوغرافية والكتابة عنها من خانة المطورين، أو إرسال صورتك مرفقة بقصتها عبر واتساب التحرير.'
                : `باب النشر في محور «${axis.title}» مفتوح لاستقبال النصوص والأبحاث والتجارب عبر واتساب التحرير، كما يمكن لمحرري المجلة النشر هنا مباشرة من خانة المطورين.`}
            </p>
            <button
              type="button"
              onClick={() => onOpenContribute(axis.id)}
              className="inline-flex items-center justify-center gap-2 px-6 min-h-[44px] bg-[#191816] text-[#F7F4EE] hover:bg-[#8B6D3F] dark:bg-[#C8A977] dark:text-[#141414] dark:hover:bg-[#D8BC8E] transition-colors text-xs sm:text-sm font-semibold rounded-sm cursor-pointer"
            >
              <Feather className="w-4 h-4" />
              <span>أرسل بصمتك في هذا المحور</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {stories.map((story) => {
              const safeCover = isSafeCoverUrl(story.coverImage)
                ? story.coverImage
                : undefined;

              return (
                <article
                  key={story.id}
                  className="border border-[#DFD8CA] dark:border-white/10 bg-[#FCFBF8] dark:bg-[#1B1A18] rounded-sm overflow-hidden flex flex-col justify-between"
                >
                  {safeCover && (
                    <button
                      type="button"
                      onClick={() => onReadStory(story)}
                      className="block w-full aspect-[16/10] bg-[#141414] overflow-hidden border-b border-[#DFD8CA] dark:border-white/10 cursor-pointer group"
                    >
                      <img
                        src={safeCover}
                        alt={story.coverAlt || story.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </button>
                  )}

                  <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#787166] dark:text-[#A8A093]">
                        <span className="font-semibold text-[#8B6D3F] dark:text-[#C8A977]">
                          {story.axisTitle}
                        </span>
                        {story.createdAt && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{story.createdAt}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {story.readMinutes} دقائق قراءة
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onReadStory(story)}
                        className="text-right block cursor-pointer group"
                      >
                        <h2 className="font-serif text-xl sm:text-2xl font-bold leading-snug group-hover:text-[#8B6D3F] dark:group-hover:text-[#C8A977] transition-colors">
                          {story.title}
                        </h2>
                      </button>

                      <p className="text-xs sm:text-sm font-medium text-[#49433B] dark:text-[#D0C9BC]">
                        {isPhotography ? 'عدسة وكتابة: ' : 'بقلم: '}
                        <span className="font-semibold text-[#191816] dark:text-[#F5F2EB]">
                          {story.author}
                        </span>
                      </p>

                      <p className="text-sm text-[#5E574E] dark:text-[#C4BDB0] leading-[1.85]">
                        {story.excerpt}
                      </p>

                      {story.attachmentName && (
                        <div className="inline-flex items-center gap-1.5 text-xs text-[#8B6D3F] dark:text-[#C8A977] pt-1">
                          <FileText className="w-3.5 h-3.5" />
                          <span>مرفق: {story.attachmentName}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#E6DFD2] dark:border-white/10">
                      <button
                        type="button"
                        onClick={() => onReadStory(story)}
                        className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#191816] dark:text-[#F5F2EB] hover:text-[#8B6D3F] dark:hover:text-[#C8A977] transition-colors cursor-pointer"
                      >
                        <BookOpen className="w-4 h-4" />
                        <span>
                          {isPhotography
                            ? 'تأمل الصورة واقرأ حكايتها'
                            : 'اقرأ / افتح المادة'}
                        </span>
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
