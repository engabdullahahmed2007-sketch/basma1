import React, { useState } from 'react';
import { ArrowLeft, Feather } from 'lucide-react';

interface HeroMastheadProps {
  weeklyTitle?: string;
  onOpenContribute: () => void;
  onNavigateToCharter: () => void;
}

export const HeroMasthead: React.FC<HeroMastheadProps> = ({
  weeklyTitle,
  onOpenContribute,
  onNavigateToCharter,
}) => {
  const [logoError, setLogoError] = useState(false);
  const displayWeeklyTitle = weeklyTitle?.trim() || 'العدد الافتتاحي';

  return (
    <section className="relative bg-[#F7F4EE] text-[#191816] dark:bg-[#141414] dark:text-[#F5F2EB] border-b border-[#DFD8CA] dark:border-white/10 overflow-hidden transition-colors duration-200">
      {/* Subtle architectural hairline lattice */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045] dark:opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to left, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Right Column (RTL Start): Editorial Statement */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6 sm:space-y-8">
            <div className="space-y-4 sm:space-y-6">
              {/* Unboxed Editorial Metadata */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#8B6D3F] dark:text-[#C8A977]">
                  <span>عنوان الأسبوع</span>
                  <span aria-hidden="true">·</span>
                  <span>شتاء ٢٠٢٦</span>
                  <span aria-hidden="true">·</span>
                  <span>منبر شبابي فلسطيني مستقل</span>
                </div>
                <p className="font-serif text-lg sm:text-2xl font-bold text-[#8B6D3F] dark:text-[#C8A977] leading-snug">
                  {displayWeeklyTitle}
                </p>
              </div>

              <h1 className="font-serif text-[1.7rem] leading-[1.5] sm:text-4xl sm:leading-[1.35] lg:text-[3.15rem] lg:leading-[1.28] font-bold text-[#191816] dark:text-[#F5F2EB]">
                الشباب الفلسطيني: الفاعل الحيّ، وحامل الذاكرة المتجددة، وصانع الأسئلة الحقيقية
              </h1>

              <p className="text-[0.95rem] leading-[1.9] sm:text-lg sm:leading-[1.85] text-[#4D473F] dark:text-[#CBC4B8] max-w-2xl">
                مساحة حرة، رصينة، وجريئة في آنٍ واحد؛ لا تكتفي بتكرار الشعارات الجاهزة ولا تنكفئ على خطاب الرثاء، بل تسعى لبناء وعي مركّب يربط بين العمق التاريخي والثقافي وأدوات العصر الحديث، وتمنح الصوت لتجارب الشباب في الداخل والشتات.
              </p>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 sm:gap-5 pt-1">
              <button
                type="button"
                onClick={onOpenContribute}
                className="inline-flex items-center justify-center gap-2.5 px-6 min-h-[46px] bg-[#191816] text-[#F7F4EE] hover:bg-[#8B6D3F] dark:bg-[#C8A977] dark:text-[#141414] dark:hover:bg-[#D8BC8E] transition-colors duration-200 text-sm font-semibold rounded-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6D3F]"
              >
                <Feather className="w-4 h-4" />
                <span>أرسل بصمتك للعدد الأول</span>
              </button>

              <button
                type="button"
                onClick={onNavigateToCharter}
                className="inline-flex items-center justify-center sm:justify-start gap-2 min-h-[44px] px-3 text-sm font-medium text-[#35322D] hover:text-[#8B6D3F] dark:text-[#E5DFD3] dark:hover:text-[#C8A977] transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 group"
              >
                <span>اقرأ الميثاق الفكري والمنطلقات</span>
                <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
              </button>
            </div>

            {/* Editorial Opening Note Strip */}
            <div className="pt-6 border-t border-[#DFD8CA] dark:border-white/10">
              <p className="text-xs sm:text-sm leading-relaxed text-[#635C52] dark:text-[#A8A093]">
                باب المشاركة مفتوح الآن لاستقبال المقالات، الدراسات، النصوص الأدبية، وتوثيق المبادرات الشبابية عبر بوابة التحرير.
              </p>
            </div>
          </div>

          {/* Left Column (RTL End): Framed Official Basma Fingerprint Emblem */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-[#141414] text-[#F5F2EB] border border-[#2C2925] dark:border-white/10 p-5 sm:p-8 rounded-sm">
            <div className="flex items-center justify-between text-xs text-[#9E9689] pb-3.5 border-b border-white/10">
              <span>هوية المنبر</span>
              <span className="font-mono tabular-nums tracking-wider">ISSUE 01 / 2026</span>
            </div>

            <div className="flex-1 flex items-center justify-center py-5 sm:py-6">
              {!logoError ? (
                <div className="relative w-full max-w-[200px] sm:max-w-[270px] aspect-square flex items-center justify-center">
                  <img
                    src="/assets/aistudio/photo_2026-12-15_00-38-28_23002806.jpg"
                    alt="شعار مجلة بصمة - بصمة الهوية والذاكرة"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoError(true)}
                    className="w-full h-full object-contain mix-blend-lighten select-none"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle, transparent 58%, #141414 96%)',
                    }}
                  />
                </div>
              ) : (
                <div className="w-48 h-48 flex flex-col items-center justify-center border border-white/15 text-center p-6">
                  <span className="font-serif text-5xl font-bold text-[#F5F2EB]">بصمة</span>
                  <span className="text-xs text-[#C8A977] mt-3">منبر الشباب الفلسطيني</span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-white/10 text-center">
              <p className="font-serif text-sm sm:text-base text-[#D6D0C4] leading-[1.8]">
                «أن يبقى الشاب الفلسطيني حاضرًا بوعيه، حرًا في فكره، قادرًا على صياغة روايته ومستقبله بلغته هو.»
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
