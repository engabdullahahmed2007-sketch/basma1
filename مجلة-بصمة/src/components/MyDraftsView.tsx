import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Feather,
  MessageCircle,
  Trash2,
} from 'lucide-react';
import { UserDraft } from '../types';

interface MyDraftsViewProps {
  drafts: UserDraft[];
  onDeleteDraft: (draftId: string) => void;
  onOpenContribute: () => void;
}

export const MyDraftsView: React.FC<MyDraftsViewProps> = ({
  drafts,
  onDeleteDraft,
  onOpenContribute,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (draft: UserDraft) => {
    try {
      await navigator.clipboard.writeText(draft.formattedMessage);
      setCopiedId(draft.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section className="bg-[#F7F4EE] text-[#191816] dark:bg-[#141414] dark:text-[#EFEAE0] py-10 sm:py-16 lg:py-20 min-h-[75vh] transition-colors duration-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 space-y-8 sm:space-y-12">
        <div className="space-y-3 pb-6 sm:pb-8 border-b border-[#DFD8CA] dark:border-white/10">
          <span className="text-xs font-medium text-[#8B6D3F] dark:text-[#C8A977] block">
            مساحتك الخاصة
          </span>
          <h1 className="font-serif text-2xl sm:text-5xl font-bold leading-snug">
            مسودّاتي المرسلة للتحرير
          </h1>
          <p className="text-[0.95rem] sm:text-base text-[#5E574E] dark:text-[#B8B0A3] max-w-2xl leading-[1.85]">
            تُحفظ هنا المساهمات التي قمت بكتابتها وإرسالها إلى واتساب التحرير على جهازك فقط، ولا يطّلع عليها أحد سواك.
          </p>
        </div>

        {drafts.length === 0 ? (
          <div className="p-7 sm:p-12 border border-[#DFD8CA] dark:border-white/10 bg-[#FCFBF8] dark:bg-[#1B1A18] rounded-sm text-center space-y-4">
            <Feather className="w-6 h-6 text-[#8B6D3F] dark:text-[#C8A977] mx-auto" />
            <p className="font-serif text-xl font-bold">
              لا توجد مسودّات محفوظة بعد
            </p>
            <p className="text-sm text-[#635C52] dark:text-[#A8A093] max-w-md mx-auto leading-relaxed">
              عند كتابة نص في «شاركنا قلمك» وتوجيهه إلى واتساب التحرير، تُحفظ نسخة خاصة لك هنا لتتمكن من الرجوع إليها أو إعادة إرسالها.
            </p>
            <button
              type="button"
              onClick={onOpenContribute}
              className="px-6 min-h-[44px] text-xs font-semibold bg-[#191816] text-[#F7F4EE] hover:bg-[#8B6D3F] dark:bg-[#C8A977] dark:text-[#141414] dark:hover:bg-[#D8BC8E] transition-colors rounded-sm cursor-pointer"
            >
              اكتب وأرسل بصمتك الآن
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {drafts.map((draft) => {
              const isExpanded = expandedId === draft.id;
              return (
                <div
                  key={draft.id}
                  className="border border-[#DFD8CA] dark:border-white/10 bg-[#FCFBF8] dark:bg-[#1B1A18] rounded-sm p-5 sm:p-8 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#787166] dark:text-[#A8A093]">
                        <span className="font-semibold text-[#8B6D3F] dark:text-[#C8A977]">
                          {draft.axisTitle}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{draft.author}</span>
                        {draft.location && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{draft.location}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{draft.createdAt}</span>
                      </div>
                      <h2 className="font-serif text-xl sm:text-2xl font-bold leading-snug">
                        {draft.title}
                      </h2>
                      {draft.subtitle && (
                        <p className="text-sm text-[#5E574E] dark:text-[#B8B0A3]">
                          {draft.subtitle}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      aria-label="حذف المسودة"
                      onClick={() => onDeleteDraft(draft.id)}
                      className="self-start p-2.5 border border-[#DFD8CA] dark:border-white/15 text-[#787166] dark:text-[#A8A093] hover:text-[#9A3412] hover:border-[#9A3412] transition-colors rounded-sm cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="pt-4 border-t border-[#EBE5D9] dark:border-white/10 space-y-3 text-sm sm:text-base leading-[1.9] text-[#35322D] dark:text-[#D0C9BC] whitespace-pre-line">
                      {draft.bodyText}
                    </div>
                  )}

                  <div className="pt-4 border-t border-[#EBE5D9] dark:border-white/10 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : draft.id)
                      }
                      className="px-4 min-h-[40px] border border-[#D8D0C1] dark:border-white/15 text-xs font-semibold hover:border-[#8B6D3F] dark:hover:border-[#C8A977] transition-colors rounded-sm cursor-pointer"
                    >
                      {isExpanded ? 'إخفاء النص' : 'عرض نص المسودة'}
                    </button>

                    <a
                      href={draft.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 min-h-[40px] bg-[#191816] text-[#F7F4EE] hover:bg-[#8B6D3F] dark:bg-[#C8A977] dark:text-[#141414] dark:hover:bg-[#D8BC8E] transition-colors text-xs font-semibold rounded-sm"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>إرسال عبر واتساب</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleCopy(draft)}
                      className="inline-flex items-center gap-1.5 px-4 min-h-[40px] border border-[#D8D0C1] dark:border-white/15 text-xs font-medium hover:border-[#8B6D3F] dark:hover:border-[#C8A977] transition-colors rounded-sm cursor-pointer"
                    >
                      {copiedId === draft.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#8B6D3F]" />
                          <span>تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>نسخ النص</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
