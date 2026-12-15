import React from 'react';
import { Code2, ExternalLink } from 'lucide-react';
import { ActiveSection } from './Navbar';

interface FooterProps {
  onNavigate: (section: ActiveSection) => void;
}

const DEVELOPER_PORTFOLIO_URL =
  'https://eng-abdullah-ahmed-electromechanica-ruddy.vercel.app/';

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#EFEAE0] text-[#49433B] dark:bg-[#0E0E0D] dark:text-[#D6D0C4] border-t border-[#DFD8CA] dark:border-white/10 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-10 pb-10 border-b border-[#D6CEBE] dark:border-white/10">
          <div className="md:col-span-5 space-y-3">
            <span className="font-serif text-2xl sm:text-3xl font-bold text-[#191816] dark:text-[#F5F2EB] block">
              مجلة بصمة
            </span>
            <p className="text-sm text-[#5E574E] dark:text-[#A8A093] leading-[1.85] max-w-md">
              منبر فكري وثقافي وإبداعي مستقل، يمنح الصوت لتجارب الشباب الفلسطيني في الداخل والشتات وفي كل بقعة يمتد فيها حضورهم.
            </p>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-semibold text-[#8B6D3F] dark:text-[#C8A977]">
              أقسام المنصة
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#191816] dark:hover:text-[#F5F2EB] transition-colors cursor-pointer"
                >
                  الصفحة الرئيسية
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('axes')}
                  className="hover:text-[#191816] dark:hover:text-[#F5F2EB] transition-colors cursor-pointer"
                >
                  المحاور الستة
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('charter')}
                  className="hover:text-[#191816] dark:hover:text-[#F5F2EB] transition-colors cursor-pointer"
                >
                  الميثاق الفكري والمنهجية
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contribute')}
                  className="hover:text-[#191816] dark:hover:text-[#F5F2EB] transition-colors cursor-pointer"
                >
                  شاركنا قلمك
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('drafts')}
                  className="hover:text-[#191816] dark:hover:text-[#F5F2EB] transition-colors cursor-pointer"
                >
                  مسودّاتي
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('developer')}
                  className="hover:text-[#8B6D3F] dark:hover:text-[#C8A977] text-[#8B6D3F] dark:text-[#C8A977] transition-colors cursor-pointer font-medium"
                >
                  خانة المطورين
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold text-[#8B6D3F] dark:text-[#C8A977]">
              العقد المفتوح
            </h4>
            <p className="text-xs text-[#5E574E] dark:text-[#A8A093] leading-[1.85]">
              لا تمثّل المجلة فصيلًا بعينه أو أجندة حزبية ضيقة، ولا تروّج لخطاب الكراهية أو الإقصاء؛ بل تلتزم بالرصانة والاستقلالية المهنية.
            </p>
          </div>
        </div>

        {/* Copyright, Legal Accountability & Developer Attribution */}
        <div className="pt-6 sm:pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[#6E675D] dark:text-[#8D8579]">
          <div className="space-y-1.5 leading-relaxed max-w-2xl">
            <p className="font-semibold text-[#191816] dark:text-[#EFEAE0]">
              © ٢٠٢٦ مجلة بصمة — كل الحقوق محفوظة.
            </p>
            <p>
              يُمنع نسخ أو اقتباس أو إعادة نشر أي من النصوص أو الصور أو المواد المنشورة في هذه المنصة دون إذنٍ خطي مسبق من إدارة التحرير، وكل مخالفة تعرّض مرتكبها للمساءلة القانونية.
            </p>
          </div>

          <a
            href={DEVELOPER_PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            dir="ltr"
            aria-label="Powered by Abdullah Ahmed — زيارة الموقع الشخصي للمطور"
            className="inline-flex items-center gap-2 px-3.5 py-2 border border-[#D6CEBE] dark:border-white/15 bg-[#F7F4EE] dark:bg-[#171614] text-[#191816] dark:text-[#EFEAE0] hover:border-[#8B6D3F] dark:hover:border-[#C8A977] hover:text-[#8B6D3F] dark:hover:text-[#C8A977] transition-colors rounded-sm shrink-0 whitespace-nowrap"
          >
            <Code2 className="w-4 h-4 text-[#8B6D3F] dark:text-[#C8A977] shrink-0" />
            <span className="font-mono text-xs font-medium tracking-tight">
              Powered by Abdullah Ahmed
            </span>
            <ExternalLink className="w-3.5 h-3.5 opacity-75 shrink-0" />
          </a>
        </div>
      </div>
    </footer>
  );
};
