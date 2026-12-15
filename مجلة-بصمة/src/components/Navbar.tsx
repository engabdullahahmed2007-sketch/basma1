import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type ActiveSection =
  | 'home'
  | 'literature'
  | 'axes'
  | 'section'
  | 'charter'
  | 'drafts'
  | 'contribute'
  | 'developer';

interface NavbarProps {
  activeSection: ActiveSection;
  onNavigate: (section: ActiveSection) => void;
  onOpenContribute: () => void;
  draftsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onNavigate,
  onOpenContribute,
  draftsCount,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: ActiveSection; label: string }[] = [
    { id: 'home', label: 'الرئيسية' },
    { id: 'axes', label: 'المحاور' },
    { id: 'charter', label: 'الميثاق الفكري' },
    { id: 'developer', label: 'خانة المطورين' },
  ];

  const mobileNavItems: { id: ActiveSection; label: string }[] = [
    ...navItems,
    { id: 'drafts', label: draftsCount > 0 ? `مسودّاتي (${draftsCount})` : 'مسودّاتي' },
  ];

  const handleSelect = (id: ActiveSection) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FCFBF8]/95 dark:bg-[#141414]/95 backdrop-blur-md border-b border-[#DFD8CA] dark:border-white/10 text-[#191816] dark:text-[#F5F2EB] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#191816] dark:text-[#F5F2EB] hover:text-[#8B6D3F] dark:hover:text-[#C8A977] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6D3F] rounded-sm px-1"
        >
          بصمة
        </button>

        {/* Zone 2: Clean single-line text links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive =
              activeSection === item.id ||
              (item.id === 'axes' &&
                (activeSection === 'section' || activeSection === 'literature'));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6D3F] rounded-sm ${
                  isActive
                    ? 'text-[#191816] dark:text-[#F5F2EB]'
                    : 'text-[#635C52] hover:text-[#191816] dark:text-[#A8A093] dark:hover:text-[#F5F2EB]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px bg-[#8B6D3F] dark:bg-[#C8A977] transition-transform duration-200 origin-right ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA button (+ mobile toggle on small screens) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenContribute}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-xs font-semibold bg-[#191816] text-[#F7F4EE] hover:bg-[#8B6D3F] dark:bg-[#C8A977] dark:text-[#141414] dark:hover:bg-[#D8BC8E] transition-colors duration-200 rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6D3F]"
          >
            أرسل بصمتك
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#191816] dark:text-[#F5F2EB] hover:text-[#8B6D3F] dark:hover:text-[#C8A977] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FCFBF8] dark:bg-[#191816] border-t border-[#DFD8CA] dark:border-white/10 px-4 py-4 space-y-1.5">
          {mobileNavItems.map((item) => {
            const isActive =
              activeSection === item.id ||
              (item.id === 'axes' &&
                (activeSection === 'section' || activeSection === 'literature'));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`block w-full text-right min-h-[44px] px-3.5 text-[0.95rem] leading-relaxed transition-colors rounded-sm ${
                  isActive
                    ? 'bg-[#EFEAE0] text-[#191816] dark:bg-white/10 dark:text-[#F5F2EB] font-semibold'
                    : 'text-[#575148] hover:text-[#191816] dark:text-[#B5AEA2] dark:hover:text-[#F5F2EB]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-3 border-t border-[#DFD8CA] dark:border-white/10">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenContribute();
              }}
              className="w-full min-h-[44px] px-4 text-sm font-semibold bg-[#191816] text-[#F7F4EE] dark:bg-[#C8A977] dark:text-[#141414] rounded-sm"
            >
              أرسل بصمتك للتحرير
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
