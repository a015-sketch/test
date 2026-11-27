import { useEffect, useState } from 'react';
import { Menu, Plus, X } from 'lucide-react';
import { NavTab } from '../types/study';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onCreateNote: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'home', label: '홈' },
  { id: 'notes', label: '강의 노트' },
  { id: 'quiz', label: '개념 퀴즈' },
  { id: 'wrong-notes', label: '오답 노트' },
];

export function Navbar({ activeTab, onSelectTab, onCreateNote }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNavigate = (tab: NavTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-14 bg-[#F5F5F7]/85 backdrop-blur-xl border-b border-black/[0.06]">
        <div className="max-w-[1180px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="text-[19px] font-semibold tracking-[-0.02em] text-[#1D1D1F] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded-md px-1"
          >
            Schola
          </button>

          <nav aria-label="주 메뉴" className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`relative py-4 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded-sm ${
                    isActive
                      ? 'text-[#1D1D1F]'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1D1D1F] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onCreateNote}
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] active:scale-[0.98] rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              새 노트 작성
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="메뉴 열기"
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#1D1D1F] hover:bg-black/[0.05] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Menu (<= 768px) */}
      <div
        className={`fixed inset-0 z-50 md:hidden transition-opacity duration-200 ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <div
          className="absolute inset-0 bg-black/25 backdrop-blur-[2px]"
          onClick={() => setMobileMenuOpen(false)}
        />
        <aside
          aria-label="모바일 내비게이션"
          className={`absolute top-0 right-0 h-full w-[280px] max-w-[82vw] bg-white border-l border-black/[0.08] shadow-2xl flex flex-col justify-between p-5 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-black/[0.06]">
              <span className="text-[17px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                Schola
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="메뉴 닫기"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/[0.05]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="mt-4 flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full text-left px-3.5 py-3 rounded-xl text-[15px] font-medium transition-colors ${
                      isActive
                        ? 'bg-[#F5F5F7] text-[#1D1D1F] font-semibold'
                        : 'text-[#6E6E73] hover:bg-[#F5F5F7]/60 hover:text-[#1D1D1F]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t border-black/[0.06]">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onCreateNote();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-[14px] font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] rounded-xl transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              새 노트 작성
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}
