import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Feather, FileText } from 'lucide-react';
import { LiteraryStory } from '../types';

interface LiteratureSectionProps {
  stories: LiteraryStory[];
  onReadStory: (story: LiteraryStory) => void;
  onOpenContributeLiterature: () => void;
  onBackToAxes?: () => void;
}

function isSafeCoverUrl(url?: string): boolean {
  if (!url) return false;
  return (
    url.startsWith('/api/uploads/') ||
    url.startsWith('/src/assets/') ||
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(url)
  );
}

const StoryCard: React.FC<{
  story: LiteraryStory;
  onReadStory: (story: LiteraryStory) => void;
}> = ({ story, onReadStory }) => {
  const [coverError, setCoverError] = useState(false);
  const safeCover = isSafeCoverUrl(story.coverImage) ? story.coverImage : undefined;

  return (
    <article className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch border border-[#DFD8CA] dark:border-white/10 bg-[#FCFBF8] dark:bg-[#1B1A18] rounded-sm overflow-hidden">
      {/* Editorial Cover Frame */}
      <div className="lg:col-span-5 bg-[#141414] flex items-center justify-center p-5 sm:p-8 border-b lg:border-b-0 lg:border-l border-[#DFD8CA] dark:border-white/10">
        {safeCover && !coverError ? (
          <button
            type="button"
            onClick={() => onReadStory(story)}
            className="w-full max-w-[260px] sm:max-w-[300px] aspect-[3/4] overflow-hidden border border-white/15 rounded-sm cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A977]"
          >
            <img
              src={safeCover}
              alt={story.coverAlt || story.title}
              referrerPolicy="no-referrer"
              onError={() => setCoverError(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onReadStory(story)}
            className="w-full max-w-[260px] aspect-[3/4] border border-white/15 bg-[#191816] text-[#F5F2EB] flex flex-col items-center justify-center p-6 text-center space-y-3 rounded-sm cursor-pointer hover:border-[#C8A977] transition-colors"
          >
            <span className="text-xs text-[#C8A977]">{story.axisTitle}</span>
            <h3 className="font-serif text-2xl font-bold leading-snug">
              {story.title}
            </h3>
            <span className="text-xs text-[#A8A093]">{story.author}</span>
          </button>
        )}
      </div>

      {/* Story Details */}
      <div className="lg:col-span-7 p-5 sm:p-10 flex flex-col justify-between space-y-6">
        <div className="space-y-4">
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
            كتابة:{' '}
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

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onReadStory(story)}
            className="inline-flex items-center justify-center gap-2.5 px-6 min-h-[46px] bg-[#191816] text-[#F7F4EE] hover:bg-[#8B6D3F] dark:bg-[#C8A977] dark:text-[#141414] dark:hover:bg-[#D8BC8E] transition-colors text-sm font-semibold rounded-sm cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" />
            <span>اقرأ العمل كاملًا</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
};

export const LiteratureSection: React.FC<LiteratureSectionProps> = ({
  stories,
  onReadStory,
  onOpenContributeLiterature,
  onBackToAxes,
}) => {
  return (
    <section className="bg-[#F7F4EE] text-[#191816] dark:bg-[#161513] dark:text-[#EFEAE0] py-12 sm:py-16 lg:py-20 border-b border-[#DFD8CA] dark:border-white/10 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8 sm:space-y-12">
        {onBackToAxes && (
          <div>
            <button
              type="button"
              onClick={onBackToAxes}
              className="inline-flex items-center gap-2 min-h-[40px] text-xs sm:text-sm font-medium text-[#5E574E] hover:text-[#191816] dark:text-[#B8B0A3] dark:hover:text-[#F5F2EB] transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة إلى المحاور</span>
            </button>
          </div>
        )}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 sm:pb-8 border-b border-[#DFD8CA] dark:border-white/10">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#8B6D3F] dark:text-[#C8A977]">
              المحور الثالث
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold leading-snug">
              خانة الأدب والفن
            </h2>
            <p className="text-[0.95rem] sm:text-base text-[#5E574E] dark:text-[#B8B0A3] leading-[1.85]">
              نصوص قصصية، شعر، ومقالات أدبية تحفظ الذاكرة والإنسان بلغة حية وصادقة.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenContributeLiterature}
            className="self-start md:self-auto inline-flex items-center gap-2 text-xs font-semibold text-[#8B6D3F] dark:text-[#C8A977] hover:underline cursor-pointer whitespace-nowrap"
          >
            <Feather className="w-3.5 h-3.5" />
            <span>أرسل نصًا أدبيًا للتحرير</span>
          </button>
        </div>

        <div className="space-y-8">
          {stories.map((story) => (
            <StoryCard key={story.id} story={story} onReadStory={onReadStory} />
          ))}
        </div>
      </div>
    </section>
  );
};

