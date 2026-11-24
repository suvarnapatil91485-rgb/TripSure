import { Building2, ClipboardCheck, Compass, LayoutDashboard } from 'lucide-react';
import { AppScreen } from '../types/civic';

interface MobileBottomNavProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

const MOBILE_TABS: { id: AppScreen; label: string; Icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'facilities', label: 'Facilities', Icon: Building2 },
  { id: 'checklists', label: 'Checklists', Icon: ClipboardCheck },
  { id: 'route', label: 'Route', Icon: Compass },
];

export function MobileBottomNav({ activeScreen, onNavigate }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#E2E8F0] no-print"
    >
      <div className="grid grid-cols-4 h-14">
        {MOBILE_TABS.map(({ id, label, Icon }) => {
          const isActive = activeScreen === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                isActive ? 'text-[#0037B0] font-semibold' : 'text-[#434655]'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
