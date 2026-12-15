import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Feather, FileText } from 'lucide-react';
import { LiteraryStory } from '../types';

interface LatestReleasesSectionProps {
  stories: LiteraryStory[];
  onReadStory: (story: LiteraryStory) => void;
  onExploreAxes: () => void;
}

function isSafeCoverUrl(url?: string): boolean {
  if (!url) return false;
  return (
    url.startsWith('/api/uploads/') ||
    url.startsWith('/src/assets/') ||
    url.startsWith('/assets/') ||
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(url)
  );
}

const LeadReleaseCard: React.FC<{
  story: LiteraryStory;
  onReadStory: (story: LiteraryStory) => void;
}> = ({ story, onReadStory }) => {
  const [imgError, setImgError] = useState(false);
  const safeCover = isSafeCoverUrl(story.coverImage) ? story.coverImage : undefined;
  const isPhotography = story.axisId === 'photography';

  return (
    <article className="grid grid-cols-1 lg:grid-cols-12 gap-0 border border-[#DFD8CA] dark:border-white/10 bg-[#FCFBF8] dark:bg-[#1B1A18] rounded-sm overflow-hidden">
      {/* Cover Artwork / Archival Frame */}
      <div className="lg:col-span-5 bg-[#141414] flex items-center justify-center p-6 sm:p-8 border-b lg:border-b-0 lg:border-l border-[#DFD8CA] dark:border-white/10">
        {safeCover && !imgError ? (
          <button
            type="button"
            onClick={() => onReadStory(story)}
            className="w-full max-w-[260px] sm:max-w-[300px] aspect-[3/4] overflow-hidden border border-white/15 rounded-sm cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A977]"
          >
            <img
              src={safeCover}
              alt={story.coverAlt || story.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onReadStory(story)}
            className="w-full max-w-[260px] sm:max-w-[300px] aspect-[3/4] border border-white/15 bg-[#191816] text-[#F5F2EB] flex flex-col items-center justify-center p-6 text-center space-y-3 rounded-sm cursor-pointer hover:border-[#C8A977] transition-colors"
          >
            <span className="text-xs text-[#C8A977]">{story.axisTitle}</span>
            <h3 className="font-serif text-2xl font-bold leading-snug">
              {story.title}
            </h3>
            <span className="text-xs text-[#A8A093]">{story.author}</span>
          </button>
        )}
      </div>

      {/* Editorial Narrative & Metadata */}
      <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-6">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#787166] dark:text-[#A8A093]">
            <span className="font-semibold text-[#8B6D3F] dark:text-[#C8A977]">
              أحدث إصدار
            </span>
            <span aria-hidden="true">·</span>
            <span>{story.axisTitle}</span>
            {story.createdAt && (
              <>
                <span aria-hidden="true">·</span>
                <span>{story.createdAt}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{story.readMinutes} دقائق قراءة</span>
          </div>

          <button
            type="button"
            onClick={() => onReadStory(story)}
            className="text-right block group cursor-pointer"
          >
            <h3 className="font-serif text-2xl sm:text-4xl font-bold leading-snug text-[#191816] dark:text-[#F5F2EB] group-hover:text-[#8B6D3F] dark:group-hover:text-[#C8A977] transition-colors">
              {story.title}
            </h3>
          </button>

          <p className="text-sm font-medium text-[#49433B] dark:text-[#D0C9BC]">
            {isPhotography ? 'عدسة وكتابة: ' : 'كتابة: '}
            <span className="font-semibold text-[#191816] dark:text-[#F5F2EB]">
              {story.author}
            </span>
          </p>

          <p className="text-[0.95rem] sm:text-base text-[#5E574E] dark:text-[#C4BDB0] leading-[1.9]">
            {story.excerpt}
          </p>

          {story.attachmentName && (
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B6D3F] dark:text-[#C8A977]">
              <FileText className="w-3.5 h-3.5" />
              <span>ملف مرفق: {story.attachmentName}</span>
            </div>
          )}

          {story.pullQuote && (
            <blockquote className="py-4 border-y border-[#E6DFD2] dark:border-white/10">
              <p className="font-serif italic text-lg sm:text-xl text-[#191816] dark:text-[#F5F2EB] leading-relaxed">
                «{story.pullQuote}»
              </p>
            </blockquote>
          )}
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onReadStory(story)}
            className="inline-flex items-center justify-center gap-2.5 px-6 min-h-[46px] bg-[#191816] text-[#F7F4EE] hover:bg-[#8B6D3F] dark:bg-[#C8A977] dark:text-[#141414] dark:hover:bg-[#D8BC8E] transition-colors duration-200 text-sm font-semibold rounded-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6D3F]"
          >
            <BookOpen className="w-4 h-4" />
            <span>
              {isPhotography ? 'تأمل الصورة واقرأ حكايتها' : 'اقرأ العمل كاملًا'}
            </span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
};

const SecondaryReleaseCard: React.FC<{
  story: LiteraryStory;
  onReadStory: (story: LiteraryStory) => void;
}> = ({ story, onReadStory }) => {
  const [imgError, setImgError] = useState(false);
  const safeCover = isSafeCoverUrl(story.coverImage) ? story.coverImage : undefined;
  const isPhotography = story.axisId === 'photography';

  return (
    <article className="border border-[#DFD8CA] dark:border-white/10 bg-[#FCFBF8] dark:bg-[#1B1A18] rounded-sm overflow-hidden flex flex-col justify-between">
      {safeCover && !imgError && (
        <button
          type="button"
          onClick={() => onReadStory(story)}
          className="block w-full aspect-[16/10] bg-[#141414] overflow-hidden border-b border-[#DFD8CA] dark:border-white/10 cursor-pointer group"
        >
          <img
            src={safeCover}
            alt={story.coverAlt || story.title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </button>
      )}

      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2.5">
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
            <span className="tabular-nums">{story.readMinutes} دقائق</span>
          </div>

          <button
            type="button"
            onClick={() => onReadStory(story)}
            className="text-right block group cursor-pointer"
          >
            <h3 className="font-serif text-xl sm:text-2xl font-bold leading-snug text-[#191816] dark:text-[#F5F2EB] group-hover:text-[#8B6D3F] dark:group-hover:text-[#C8A977] transition-colors">
              {story.title}
            </h3>
          </button>

          <p className="text-xs font-medium text-[#5E574E] dark:text-[#C4BDB0]">
            {isPhotography ? 'عدسة وكتابة: ' : 'بقلم: '}
            <span className="font-semibold text-[#191816] dark:text-[#F5F2EB]">
              {story.author}
            </span>
          </p>

          <p className="text-sm text-[#5E574E] dark:text-[#B8B0A3] leading-[1.8]">
            {story.excerpt}
          </p>
        </div>

        <div className="pt-4 border-t border-[#E6DFD2] dark:border-white/10">
          <button
            type="button"
            onClick={() => onReadStory(story)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#191816] dark:text-[#F5F2EB] hover:text-[#8B6D3F] dark:hover:text-[#C8A977] transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>اقرأ المادة</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};

export const LatestReleasesSection: React.FC<LatestReleasesSectionProps> = ({
  stories,
  onReadStory,
  onExploreAxes,
}) => {
  if (stories.length === 0) return null;

  const latestStories = stories.slice(0, 4);
  const [leadStory, ...secondaryStories] = latestStories;

  return (
    <section className="bg-[#F7F4EE] text-[#191816] dark:bg-[#161513] dark:text-[#EFEAE0] py-12 sm:py-16 lg:py-20 border-b border-[#DFD8CA] dark:border-white/10 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8 sm:space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 sm:pb-8 border-b border-[#DFD8CA] dark:border-white/10">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#8B6D3F] dark:text-[#C8A977]">
              على واجهة العدد
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold leading-snug">
              أحدث ما نُشر في بصمة
            </h2>
            <p className="text-[0.95rem] sm:text-base text-[#5E574E] dark:text-[#B8B0A3] leading-[1.85]">
              مختارات متجددة من النصوص الأدبية، المقالات الفكرية، والتوثيق البصري فور نشرها عبر أقسام المجلة.
            </p>
          </div>

          <button
            type="button"
            onClick={onExploreAxes}
            className="self-start md:self-auto inline-flex items-center gap-2 text-xs font-semibold text-[#8B6D3F] dark:text-[#C8A977] hover:underline cursor-pointer whitespace-nowrap shrink-0"
          >
            <Feather className="w-3.5 h-3.5" />
            <span>تصفح جميع المحاور</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        <LeadReleaseCard story={leadStory} onReadStory={onReadStory} />

        {secondaryStories.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {secondaryStories.map((story) => (
              <SecondaryReleaseCard
                key={story.id}
                story={story}
                onReadStory={onReadStory}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
