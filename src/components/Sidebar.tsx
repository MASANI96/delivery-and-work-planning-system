import {
  BarChart3,
  Building2,
  CalendarDays,
  Calculator,
  Leaf,
  MapPinned,
  X,
} from 'lucide-react';
import { PageId } from '../types';

interface SidebarProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: PageId;
  label: string;
  subLabel: string;
  icon: typeof CalendarDays;
}> = [
  {
    id: 'calendar',
    label: '月間ルートカレンダー',
    subLabel: '予定表・コース確認',
    icon: CalendarDays,
  },
  {
    id: 'route',
    label: '配送ルート作成・マップ',
    subLabel: '順番調整・地図表示',
    icon: MapPinned,
  },
  {
    id: 'efficiency',
    label: '作業効率・ばらつき分析',
    subLabel: '標準時間との差を確認',
    icon: BarChart3,
  },
  {
    id: 'simulation',
    label: '標準時間・新規顧客試算',
    subLabel: '目安時間・コース候補',
    icon: Calculator,
  },
  {
    id: 'master',
    label: '顧客・スタッフ管理',
    subLabel: '一覧・かんたん登録',
    icon: Building2,
  },
];

export function Sidebar({
  activePage,
  onSelectPage,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (id: PageId) => {
    onSelectPage(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-white border-r border-[#DCE3DF]">
      <div className="flex items-center justify-between px-5 py-5 border-b border-[#E7ECE9]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1F6B4A] text-white">
            <Leaf className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-[15px] font-bold leading-tight text-[#1A2822] truncate">
              グリーン事業部
            </div>
            <div className="text-xs text-[#54645C] mt-0.5 truncate">
              配送・作業計画システム
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="メニューを閉じる"
          className="lg:hidden flex h-10 w-10 items-center justify-center rounded-lg text-[#54645C] hover:bg-[#EEF2F0] focus-visible:outline-2 focus-visible:outline-[#1F6B4A]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="主要メニュー">
        <div className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3 rounded-lg px-3.5 py-3 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1F6B4A] ${
                  isActive
                    ? 'bg-[#E6F2EC] text-[#154A33]'
                    : 'text-[#33443C] hover:bg-[#F3F6F4]'
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${
                    isActive ? 'text-[#1F6B4A]' : 'text-[#6A7A72]'
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div
                    className={`text-[14px] leading-snug whitespace-nowrap truncate ${
                      isActive ? 'font-bold' : 'font-normal'
                    }`}
                  >
                    {item.label}
                  </div>
                  <div
                    className={`text-[12px] leading-tight mt-0.5 truncate ${
                      isActive ? 'text-[#2C6B4E]' : 'text-[#6E7E76]'
                    }`}
                  >
                    {item.subLabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-[#E7ECE9] px-5 py-4 text-[12px] text-[#5B6B63] leading-relaxed">
        <div className="font-bold text-[#2F3F38]">出発拠点：柏本社</div>
        <div className="mt-0.5">1tトラック 各担当1台出発</div>
        <div className="mt-2 pt-2 border-t border-[#EEF2F0] text-[11px] text-[#73837B]">
          表示中の名称・数値は提案用の架空データです
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[264px] shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1A2822]/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] h-full shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
