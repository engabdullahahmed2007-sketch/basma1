import React from 'react';
import {
  ArrowLeft,
  Camera,
  Compass,
  Cpu,
  Feather,
  Fingerprint,
  Landmark,
} from 'lucide-react';
import { AXES } from '../data/basmaData';
import { AxisDefinition, AxisId, LiteraryStory } from '../types';

interface AxesDirectoryProps {
  allStories: LiteraryStory[];
  onSelectSection: (axisId: AxisId) => void;
  onOpenContribute: (axisId?: AxisId) => void;
}

const getAxisIcon = (motif: AxisDefinition['motif']) => {
  switch (motif) {
    case 'fingerprint':
      return <Fingerprint className="w-5 h-5 text-[#8B6D3F] dark:text-[#C8A977]" />;
    case 'arch':
      return <Landmark className="w-5 h-5 text-[#8B6D3F] dark:text-[#C8A977]" />;
    case 'ink':
      return <Feather className="w-5 h-5 text-[#8B6D3F] dark:text-[#C8A977]" />;
    case 'circuit':
      return <Cpu className="w-5 h-5 text-[#8B6D3F] dark:text-[#C8A977]" />;
    case 'compass':
      return <Compass className="w-5 h-5 text-[#8B6D3F] dark:text-[#C8A977]" />;
    case 'camera':
      return <Camera className="w-5 h-5 text-[#8B6D3F] dark:text-[#C8A977]" />;
  }
};

export const AxesDirectory: React.FC<AxesDirectoryProps> = ({
  allStories,
  onSelectSection,
  onOpenContribute,
}) => {
  return (
    <section className="bg-[#EFEAE0] text-[#191816] dark:bg-[#121212] dark:text-[#EFEAE0] py-12 sm:py-16 lg:py-20 border-b border-[#DFD8CA] dark:border-white/10 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8 sm:space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 sm:pb-8 border-b border-[#D6CEBE] dark:border-white/10">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#8B6D3F] dark:text-[#C8A977]">
              خريطة النشر والتحرير
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold leading-snug">
              المحاور الأساسية للمجلة
            </h2>
            <p className="text-[0.95rem] sm:text-base text-[#5E574E] dark:text-[#B8B0A3] leading-[1.85]">
              ستة مسارات تحريرية متكاملة تجمع بين الفكر والهوية، نبض المجتمع، الأدب والفن، العلم والتقنية، تجارب المبادرة، والتصوير الفوتوغرافي.
            </p>
          </div>
          <span className="text-xs text-[#6E675D] dark:text-[#9E9689] tabular-nums shrink-0">
            6 محاور رئيسية
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {AXES.map((axis) => {
            const count = allStories.filter((s) => s.axisId === axis.id).length;

            return (
              <button
                key={axis.id}
                type="button"
                onClick={() => onSelectSection(axis.id)}
                className="text-right group bg-[#F7F4EE] dark:bg-[#1A1917] border border-[#D8D0C1] dark:border-white/10 hover:border-[#8B6D3F] dark:hover:border-[#C8A977] p-6 sm:p-7 rounded-sm flex flex-col justify-between gap-6 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6D3F]"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#8B6D3F] dark:text-[#C8A977]">
                      {axis.index}
                    </span>
                    {getAxisIcon(axis.motif)}
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-serif text-xl sm:text-2xl font-bold group-hover:text-[#8B6D3F] dark:group-hover:text-[#C8A977] transition-colors">
                      {axis.title}
                    </h3>
                    <p className="text-xs text-[#787166] dark:text-[#9E9689]">
                      {axis.subtitle}
                    </p>
                  </div>

                  <p className="text-sm text-[#5E574E] dark:text-[#C4BDB0] leading-[1.8]">
                    {axis.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E6DFD2] dark:border-white/10 flex items-center justify-between text-xs">
                  <span className="text-[#6E675D] dark:text-[#9E9689] tabular-nums">
                    {count > 0 ? `${count} منشور` : 'باب المشاركة مفتوح'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#191816] dark:text-[#F5F2EB] group-hover:text-[#8B6D3F] dark:group-hover:text-[#C8A977] transition-colors">
                    <span>
                      {count > 0 ? 'تصفح القسم' : 'افتح القسم'}
                    </span>
                    <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Full-width Editorial Invitation Strip */}
        <button
          type="button"
          onClick={() => onOpenContribute()}
          className="w-full text-right bg-[#191816] text-[#F5F2EB] dark:bg-[#1E1C19] border border-[#2F2C28] dark:border-[#C8A977]/30 hover:border-[#C8A977] p-6 sm:p-8 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors cursor-pointer"
        >
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-medium text-[#C8A977] block">
              مساحة مفتوحة
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-bold leading-snug">
              هل لديك نص أو صورة أو تجربة تستحق التوثيق؟
            </h3>
            <p className="text-sm text-[#C7C0B4] leading-[1.8]">
              منبر بصمة يرحب بالأقلام الشابة والمصورين وأصحاب الخبرة في الداخل والشتات، شريطة أصالة الرؤية وصدق التجربة.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#C8A977] shrink-0">
            <span>إرسال مباشر عبر واتساب التحرير</span>
            <ArrowLeft className="w-4 h-4" />
          </div>
        </button>
      </div>
    </section>
  );
};
