import React, { useState } from 'react';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import {
  BASMA_MANIFESTO,
  EDITORIAL_METHODOLOGY,
  IDEOLOGICAL_PILLARS,
} from '../data/basmaData';
import { AxisId } from '../types';

interface CharterViewProps {
  onExploreAxis: (axisId: AxisId) => void;
  onOpenContribute: (axisId?: AxisId) => void;
}

export const CharterView: React.FC<CharterViewProps> = ({
  onExploreAxis,
  onOpenContribute,
}) => {
  const [activePillarId, setActivePillarId] = useState<string>(
    IDEOLOGICAL_PILLARS[0].id
  );

  const activePillar =
    IDEOLOGICAL_PILLARS.find((p) => p.id === activePillarId) ??
    IDEOLOGICAL_PILLARS[0];

  return (
    <section className="bg-[#F7F4EE] text-[#191816] dark:bg-[#141414] dark:text-[#EFEAE0] transition-colors duration-200">
      {/* Section 1: Introduction & Intellectual Premise */}
      <div className="border-b border-[#DFD8CA] dark:border-white/10 py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-start">
          <div className="lg:col-span-4 space-y-2.5">
            <span className="text-xs font-medium text-[#8B6D3F] dark:text-[#C8A977] block">
              الوثيقة التأسيسية
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold leading-snug">
              أولًا: {BASMA_MANIFESTO.introTitle}
            </h2>
          </div>

          <div className="lg:col-span-8 space-y-5 max-w-3xl">
            {BASMA_MANIFESTO.introParagraphs.map((para, idx) => (
              <p
                key={idx}
                className="text-[0.95rem] sm:text-lg leading-[1.9] text-[#35322D] dark:text-[#CBC4B8]"
              >
                {para}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* Section 2: Interactive Ideological Pillars */}
      <div className="bg-[#EFEAE0] dark:bg-[#181715] border-b border-[#DFD8CA] dark:border-white/10 py-12 sm:py-16 lg:py-20 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8 sm:space-y-10">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-medium text-[#8B6D3F] dark:text-[#C8A977] block">
              المرجعية الفكرية والقيمية
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold leading-snug">
              ثانيًا: الركائز الأيديولوجية والمرجعية
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
            {/* Pillar Selector Column */}
            <div className="lg:col-span-5 flex flex-col divide-y divide-[#D6CEBE] dark:divide-white/10 border border-[#D6CEBE] dark:border-white/10 bg-[#F7F4EE] dark:bg-[#1D1C19] rounded-sm">
              {IDEOLOGICAL_PILLARS.map((pillar) => {
                const isSelected = pillar.id === activePillar.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActivePillarId(pillar.id)}
                    className={`p-4 sm:p-6 text-right transition-colors duration-200 cursor-pointer flex items-start justify-between gap-4 ${
                      isSelected
                        ? 'bg-[#191816] text-[#F5F2EB] dark:bg-[#C8A977] dark:text-[#141414]'
                        : 'hover:bg-[#EFEAE0] dark:hover:bg-white/5 text-[#191816] dark:text-[#EFEAE0]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <span
                        className={`block text-xs font-mono ${
                          isSelected
                            ? 'text-[#C8A977] dark:text-[#141414]/80'
                            : 'text-[#8B6D3F] dark:text-[#C8A977]'
                        }`}
                      >
                        الركيزة {pillar.number}
                      </span>
                      <h3 className="font-serif text-lg sm:text-xl font-bold leading-snug">
                        {pillar.title}
                      </h3>
                      <p
                        className={`text-xs leading-[1.75] ${
                          isSelected
                            ? 'text-[#C7C0B4] dark:text-[#141414]/85'
                            : 'text-[#6E675D] dark:text-[#A8A093]'
                        }`}
                      >
                        {pillar.summary}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Pillar Reading Panel */}
            <div className="lg:col-span-7 bg-[#FCFBF8] dark:bg-[#1B1A18] border border-[#D6CEBE] dark:border-white/10 p-5 sm:p-10 rounded-sm flex flex-col justify-between space-y-7">
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-[#E6DFD2] dark:border-white/10">
                  <span className="text-xs font-semibold text-[#8B6D3F] dark:text-[#C8A977]">
                    الركيزة {activePillar.number}
                  </span>
                  <span className="text-xs text-[#787166] dark:text-[#9E9689]">
                    الميثاق الفكري
                  </span>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl font-bold leading-snug">
                  {activePillar.title}
                </h3>

                <ul className="space-y-4 sm:space-y-5">
                  {activePillar.points.map((point, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3.5 text-[0.95rem] sm:text-base leading-[1.85] text-[#35322D] dark:text-[#D0C9BC]"
                    >
                      <span className="font-mono text-xs text-[#8B6D3F] dark:text-[#C8A977] pt-1.5 shrink-0 tabular-nums">
                        ٠{index + 1}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-[#E6DFD2] dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-[#6E675D] dark:text-[#9E9689]">
                  شارك بكتابة أو تجربة ضمن هذه الركيزة
                </span>
                <button
                  type="button"
                  onClick={() => onExploreAxis(activePillar.linkedAxisId)}
                  className="inline-flex items-center gap-2 min-h-[40px] text-xs font-semibold text-[#191816] dark:text-[#F5F2EB] hover:text-[#8B6D3F] dark:hover:text-[#C8A977] transition-colors cursor-pointer group"
                >
                  <span>أرسل بصمتك في هذا المحور</span>
                  <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Editorial Line & Methodology */}
      <div className="border-b border-[#DFD8CA] dark:border-white/10 py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8 sm:space-y-10">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-medium text-[#8B6D3F] dark:text-[#C8A977] block">
              أخلاقيات النشر واللغة
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold leading-snug">
              ثالثًا: الخط التحريري والمنهجية
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
            {EDITORIAL_METHODOLOGY.map((item) => (
              <div
                key={item.number}
                className="p-5 sm:p-7 border border-[#DFD8CA] dark:border-white/10 bg-[#FCFBF8] dark:bg-[#1B1A18] rounded-sm space-y-2.5"
              >
                <span className="font-mono text-xs text-[#8B6D3F] dark:text-[#C8A977] block">
                  {item.number}
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-bold">
                  {item.title}
                </h3>
                <p className="text-[0.92rem] sm:text-base text-[#575148] dark:text-[#C4BDB0] leading-[1.85]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 5 & 6: What Basma Does NOT Represent + Open Contract Conclusion */}
      <div className="bg-[#141414] text-[#F5F2EB] py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-stretch">
          <div className="lg:col-span-5 border border-white/10 bg-[#1B1A18] p-6 sm:p-8 rounded-sm space-y-5">
            <div className="flex items-center gap-2.5 text-[#C8A977]">
              <ShieldAlert className="w-4 h-4" />
              <span className="text-xs font-medium">حدود الاستقلالية</span>
            </div>

            <h3 className="font-serif text-2xl sm:text-3xl font-bold leading-snug">
              خامسًا: {BASMA_MANIFESTO.notRepresentedTitle}
            </h3>

            <ul className="divide-y divide-white/10">
              {BASMA_MANIFESTO.notRepresented.map((rule, idx) => (
                <li
                  key={idx}
                  className="py-4 text-[0.95rem] sm:text-base text-[#D6D0C4] leading-[1.85]"
                >
                  {rule}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 border border-white/10 p-6 sm:p-10 rounded-sm flex flex-col justify-between space-y-7">
            <div className="space-y-4">
              <span className="text-xs font-medium text-[#C8A977] block">
                سادسًا: العهد التحريري
              </span>
              <h3 className="font-serif text-2xl sm:text-4xl font-bold leading-snug">
                {BASMA_MANIFESTO.conclusionTitle}
              </h3>
              <p className="font-serif text-lg sm:text-2xl leading-[1.9] text-[#EAE4D7]">
                «{BASMA_MANIFESTO.conclusionText}»
              </p>
            </div>

            <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <span className="text-xs text-[#A8A093] leading-relaxed">
                منبر حر يتطوّر بنمو تجربة قرّائه وكُتّابه
              </span>
              <button
                type="button"
                onClick={() => onOpenContribute()}
                className="px-6 min-h-[44px] bg-[#C8A977] text-[#141414] hover:bg-[#D8BC8E] transition-colors text-xs sm:text-sm font-semibold rounded-sm cursor-pointer whitespace-nowrap"
              >
                كن جزءًا من الكتّاب والمساهمين
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
