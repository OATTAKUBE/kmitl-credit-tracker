import type React from 'react';
import { useId, useRef } from 'react';
import { LayoutGrid, AlertCircle, Clock } from 'lucide-react';

export type AuditTabId = 'categories' | 'missing' | 'in_progress';

export interface AuditWorkspaceTabsViewProps {
  activeTab: AuditTabId;
  onTabChange: (tab: AuditTabId) => void;
  missingCount: number;
  inProgressCount: number;
  categoriesPanel: React.ReactNode;
  missingPanel: React.ReactNode;
  inProgressPanel: React.ReactNode;
}

interface TabDescriptor {
  id: AuditTabId;
  label: string;
}

const WORKSPACE_TABS: readonly TabDescriptor[] = [
  { id: 'categories', label: 'โครงสร้างหมวดวิชา' },
  { id: 'missing', label: 'วิชาบังคับที่ยังขาด' },
  { id: 'in_progress', label: 'กำลังเรียนเทอมนี้' },
] as const;

const tablistClasses =
  'relative grid grid-cols-1 sm:grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[#EFECE3] border border-[#E2DDD0] shadow-xs';

const tabBaseClasses =
  'relative z-10 w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-[color,background-color,transform] duration-150 active:scale-[0.99] cursor-pointer min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EFECE3]';

const tabActiveClasses =
  'bg-[#2D6A4F] sm:bg-transparent text-[#FCFBF7] shadow-xs sm:shadow-none hover:bg-[#21513C] sm:hover:bg-transparent';

const tabInactiveClasses =
  'bg-transparent text-[#575248] hover:text-[#23211C] hover:bg-[#FCFBF7]/80';

const badgeBaseClasses =
  'inline-flex items-center justify-center min-w-6 px-2 py-0.5 rounded-full text-xs font-bold tabular-nums shrink-0 transition-colors duration-150';

const activeTabPanelClasses =
  'kt-enter-panel rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F2EB]';

function renderTabIcon(tabId: AuditTabId): React.ReactNode {
  switch (tabId) {
    case 'categories':
      return <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'missing':
      return <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'in_progress':
      return <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />;
    default: {
      const exhaustiveCheck: never = tabId;
      return exhaustiveCheck;
    }
  }
}

function getTabBadge(
  tabId: AuditTabId,
  isActive: boolean,
  missingCount: number,
  inProgressCount: number
): { count: number; classes: string } | null {
  switch (tabId) {
    case 'categories':
      return null;
    case 'missing': {
      const classes = isActive
        ? 'bg-[#FCFBF7] text-[#1E563F]'
        : missingCount > 0
          ? 'bg-[#FAEDEB] text-[#9E382E] border border-[#E5BEB9]'
          : 'bg-[#E8F3EC] text-[#1E6B52] border border-[#B4D6C2]';
      return { count: missingCount, classes };
    }
    case 'in_progress': {
      const classes = isActive
        ? 'bg-[#FCFBF7] text-[#1E563F]'
        : inProgressCount > 0
          ? 'bg-[#FBF3DF] text-[#8F5407] border border-[#E8D19A]'
          : 'bg-[#FCFBF7] text-[#575248] border border-[#E2DDD0]';
      return { count: inProgressCount, classes };
    }
    default: {
      const exhaustiveCheck: never = tabId;
      return exhaustiveCheck;
    }
  }
}

export const AuditWorkspaceTabsView: React.FC<AuditWorkspaceTabsViewProps> = ({
  activeTab,
  onTabChange,
  missingCount,
  inProgressCount,
  categoriesPanel,
  missingPanel,
  inProgressPanel,
}) => {
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const panelMap: Record<AuditTabId, React.ReactNode> = {
    categories: categoriesPanel,
    missing: missingPanel,
    in_progress: inProgressPanel,
  };

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ) => {
    let targetIndex: number | null = null;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      targetIndex = (currentIndex + 1) % WORKSPACE_TABS.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      targetIndex = (currentIndex - 1 + WORKSPACE_TABS.length) % WORKSPACE_TABS.length;
    } else if (event.key === 'Home') {
      targetIndex = 0;
    } else if (event.key === 'End') {
      targetIndex = WORKSPACE_TABS.length - 1;
    }

    if (targetIndex !== null) {
      event.preventDefault();
      const targetTab = WORKSPACE_TABS[targetIndex];
      onTabChange(targetTab.id);
      tabRefs.current[targetIndex]?.focus();
    }
  };

  const activeIndex = Math.max(
    0,
    WORKSPACE_TABS.findIndex((tab) => tab.id === activeTab)
  );

  return (
    <section aria-label="พื้นที่ตรวจสอบรายละเอียดหลักสูตร" className="space-y-5">
      <div
        role="tablist"
        aria-label="มุมมองรายละเอียดผลการตรวจสอบหน่วยกิต"
        className={tablistClasses}
      >
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 w-[calc((100%-24px)/3)] rounded-xl bg-[#2D6A4F] shadow-xs transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ transform: `translateX(calc(${activeIndex} * (100% + 6px)))` }}
        />

        {WORKSPACE_TABS.map((tab, index) => {
          const isActive = activeTab === tab.id;
          const badge = getTabBadge(tab.id, isActive, missingCount, inProgressCount);

          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`${baseId}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onTabChange(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={[
                tabBaseClasses,
                isActive ? tabActiveClasses : tabInactiveClasses,
              ].join(' ')}
            >
              {renderTabIcon(tab.id)}
              <span className="break-words text-center">{tab.label}</span>
              {badge !== null && (
                <span className={[badgeBaseClasses, badge.classes].join(' ')}>
                  {badge.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {WORKSPACE_TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <div
            key={tab.id}
            role="tabpanel"
            id={`${baseId}-panel-${tab.id}`}
            aria-labelledby={`${baseId}-tab-${tab.id}`}
            hidden={!isActive}
            tabIndex={isActive ? 0 : undefined}
            className={isActive ? activeTabPanelClasses : 'hidden'}
          >
            {isActive ? panelMap[tab.id] : null}
          </div>
        );
      })}
    </section>
  );
};
