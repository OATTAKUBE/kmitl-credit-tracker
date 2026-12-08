import type React from 'react';
import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Layers, LayoutGrid, ChevronsUpDown } from 'lucide-react';
import type { CategoryId, CategoryProgress, CurriculumId } from '../models/types';
import { CategoryCardView } from './CategoryCardView';
import {
  aggregateMajorGroups,
  filterCategoriesByGroup,
  type MajorGroupFilter,
  type MajorGroupId,
} from './curriculumHierarchy';

export interface CategoryGridViewProps {
  categories: Record<string, CategoryProgress>;
  orderedCategoryIds?: CategoryId[];
  curriculumId?: CurriculumId;
}

const headerIconTileClasses =
  'w-9 h-9 rounded-xl bg-[#EAF2ED] border border-[#B8D4C3] text-[#2D6A4F] flex items-center justify-center shrink-0';

const allFilterBaseClasses =
  'inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-[color,background-color,border-color,box-shadow,transform] duration-150 active:scale-[0.99] cursor-pointer shrink-0 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F2EB]';

const allFilterActiveClasses =
  'bg-[#2D6A4F] text-[#FCFBF7] border-[#2D6A4F] shadow-xs hover:bg-[#21513C]';

const allFilterInactiveClasses =
  'bg-[#FCFBF7] text-[#23211C] border-[#E2DDD0] hover:border-[#2D6A4F]/60 hover:bg-[#EAF2ED] hover:text-[#1E563F] shadow-xs';

const groupCardBaseClasses =
  'w-full text-left rounded-2xl border p-4 sm:p-5 transition-[border-color,background-color,box-shadow,transform] duration-150 active:scale-[0.99] cursor-pointer flex flex-col justify-between gap-3.5 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F2EB]';

const groupCardSelectedClasses =
  'border-[#2D6A4F] bg-[#EAF2ED]/80 ring-1 ring-[#2D6A4F] shadow-sm';

const groupCardUnselectedClasses =
  'border-[#E2DDD0] bg-[#FCFBF7] hover:border-[#2D6A4F]/50 hover:bg-[#EFECE3]/60 shadow-xs';

export const CategoryGridView: React.FC<CategoryGridViewProps> = ({
  categories,
  orderedCategoryIds,
  curriculumId,
}) => {
  const [selectedGroup, setSelectedGroup] = useState<MajorGroupFilter>('all');
  const [expandedCategoryIds, setExpandedCategoryIds] = useState<ReadonlySet<CategoryId>>(
    () => new Set()
  );

  const majorGroups = useMemo(
    () => aggregateMajorGroups(categories, orderedCategoryIds),
    [categories, orderedCategoryIds]
  );

  const activeGroup = useMemo(
    () => majorGroups.find((group) => group.id === selectedGroup),
    [majorGroups, selectedGroup]
  );

  const effectiveSelectedGroup: MajorGroupFilter =
    selectedGroup !== 'all' && !activeGroup ? 'all' : selectedGroup;

  const visibleCategories = useMemo(
    () => filterCategoriesByGroup(majorGroups, effectiveSelectedGroup),
    [majorGroups, effectiveSelectedGroup]
  );

  const expandableCategoryIds = useMemo(
    () => visibleCategories.filter((cat) => cat.courses.length > 0).map((cat) => cat.id),
    [visibleCategories]
  );

  const allVisibleExpanded =
    expandableCategoryIds.length > 0 &&
    expandableCategoryIds.every((id) => expandedCategoryIds.has(id));

  const totalCategoryCount = useMemo(
    () => majorGroups.reduce((sum, group) => sum + group.categoryCount, 0),
    [majorGroups]
  );

  const handleToggleGroup = (groupId: MajorGroupId) => {
    setSelectedGroup((prev) => (prev === groupId ? 'all' : groupId));
  };

  const handleToggleSingleCategory = (categoryId: CategoryId) => {
    setExpandedCategoryIds((prev) => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  };

  const handleToggleAllCategories = () => {
    setExpandedCategoryIds((prev) => {
      const next = new Set(prev);
      if (allVisibleExpanded) {
        for (const id of expandableCategoryIds) {
          next.delete(id);
        }
      } else {
        for (const id of expandableCategoryIds) {
          next.add(id);
        }
      }
      return next;
    });
  };

  return (
    <section className="space-y-6" aria-labelledby="curriculum-categories-heading">
      {/* Section Header + "All" Filter Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className={headerIconTileClasses}>
            <LayoutGrid className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2
              id="curriculum-categories-heading"
              className="text-lg font-bold text-[#23211C] tracking-tight"
            >
              ความคืบหน้ารายหมวดวิชา (Curriculum Categories)
            </h2>
            <p className="text-xs sm:text-sm text-[#575248]">
              เลือกหมวดวิชาหลักด้านล่างเพื่อกรองกลุ่มวิชาย่อย หรือดูภาพรวมทั้งหมด
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-pressed={effectiveSelectedGroup === 'all'}
          onClick={() => setSelectedGroup('all')}
          className={`${allFilterBaseClasses} ${
            effectiveSelectedGroup === 'all' ? allFilterActiveClasses : allFilterInactiveClasses
          }`}
        >
          <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>ดูทั้งหมด ({totalCategoryCount} กลุ่มวิชา)</span>
        </button>
      </div>

      {/* Level 1: 3 Major Group Summary Selector Cards */}
      <div
        role="group"
        aria-label="หมวดวิชาหลัก 3 หมวด"
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {majorGroups.map((group) => {
          const isSelected = effectiveSelectedGroup === group.id;

          return (
            <button
              key={group.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => handleToggleGroup(group.id)}
              className={`${groupCardBaseClasses} ${
                isSelected ? groupCardSelectedClasses : groupCardUnselectedClasses
              }`}
            >
              <span className="block space-y-3 w-full">
                {/* Title & Status Badge */}
                <span className="flex items-start justify-between gap-2">
                  <span className="block min-w-0">
                    <span className="block text-sm sm:text-base font-bold text-[#23211C] leading-snug break-words">
                      {group.numberedTitleTH}
                    </span>
                    <span className="block text-xs text-[#575248] font-medium mt-0.5">
                      {group.titleEN}
                    </span>
                  </span>

                  {group.isMet ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#E8F3EC] text-[#1E6B52] border border-[#B4D6C2] shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ผ่านแล้ว
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FBF3DF] text-[#8F5407] border border-[#E8D19A] shrink-0">
                      <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ยังไม่ครบ
                    </span>
                  )}
                </span>

                {/* Credits & In-progress Readout */}
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="block text-xl sm:text-2xl font-extrabold text-[#23211C] tracking-tight tabular-nums">
                    <span>
                      {group.earnedCredits} / {group.requiredCredits}
                    </span>
                    <span className="text-xs font-medium text-[#575248] ml-1.5">หน่วยกิต</span>
                  </span>

                  {group.inProgressCredits > 0 && (
                    <span className="text-xs font-semibold text-[#8F5407] bg-[#FBF3DF] px-2.5 py-0.5 rounded-full border border-[#E8D19A] shrink-0 inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                      กำลังเรียน {group.inProgressCredits} นก.
                    </span>
                  )}
                </span>

                {/* Group Progress Bar */}
                <span
                  role="progressbar"
                  aria-valuenow={group.earnedPercentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`ความคืบหน้า ${group.groupTH}`}
                  className="w-full bg-[#E2DDD0] rounded-full h-2 overflow-hidden flex"
                >
                  <span
                    className={`block h-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      group.isMet ? 'bg-[#1E6B52]' : 'bg-[#2D6A4F]'
                    }`}
                    style={{ width: `${group.earnedPercentage}%` }}
                  />
                  {group.inProgressPercentage > 0 && (
                    <span
                      className="block h-full bg-[#C47F17] transition-[width,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      style={{ width: `${group.inProgressPercentage}%` }}
                    />
                  )}
                </span>
              </span>

              {/* Footer Meta */}
              <span className="pt-2.5 border-t border-[#E2DDD0] flex items-center justify-between gap-2 text-xs text-[#575248] w-full tabular-nums">
                <span>
                  {group.metCategoryCount}/{group.categoryCount} กลุ่มวิชาผ่านเกณฑ์
                </span>
                <span className="font-semibold text-[#23211C]">{group.earnedPercentage}%</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Level 2: Filtered Curriculum Categories */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#575248]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[#23211C]">
              {activeGroup ? activeGroup.numberedTitleTH : 'กลุ่มวิชาย่อยทั้งหมด'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FCFBF7] border border-[#E2DDD0] text-xs font-medium text-[#575248] tabular-nums">
              แสดง {visibleCategories.length} จาก {totalCategoryCount} กลุ่มวิชา
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {expandableCategoryIds.length > 0 && (
              <button
                type="button"
                onClick={handleToggleAllCategories}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#575248] hover:text-[#1E563F] bg-[#FCFBF7] hover:bg-[#EAF2ED] border border-[#E2DDD0] hover:border-[#B8D4C3] px-2.5 py-1 rounded-lg transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F2EB]"
              >
                <ChevronsUpDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{allVisibleExpanded ? 'พับรายวิชาทั้งหมด' : 'กางรายวิชาทุกหมวด'}</span>
              </button>
            )}

            {activeGroup && (
              <button
                type="button"
                onClick={() => setSelectedGroup('all')}
                className="text-xs font-semibold text-[#1E563F] hover:text-[#2D6A4F] underline underline-offset-4 cursor-pointer rounded px-1 py-0.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F2EB]"
              >
                แสดงทุกหมวดวิชา
              </button>
            )}
          </div>
        </div>

        <div
          key={effectiveSelectedGroup}
          className="kt-enter-panel grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {visibleCategories.map((category) => (
            <CategoryCardView
              key={category.id}
              category={category}
              curriculumId={curriculumId}
              isExpanded={expandedCategoryIds.has(category.id)}
              onToggleExpand={() => handleToggleSingleCategory(category.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
