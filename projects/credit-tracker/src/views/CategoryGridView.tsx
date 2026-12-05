import type React from 'react';
import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Layers, LayoutGrid } from 'lucide-react';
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
  'w-9 h-9 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] flex items-center justify-center shrink-0';

const allFilterBaseClasses =
  'inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-[color,background-color,border-color,box-shadow,transform] duration-150 active:scale-[0.99] cursor-pointer shrink-0 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F7]';

const allFilterActiveClasses =
  'bg-[#DC2626] text-white border-[#DC2626] shadow-xs hover:bg-[#B91C1C]';

const allFilterInactiveClasses =
  'bg-[#FFFFFF] text-[#18181B] border-[#EAE6E1] hover:border-[#DC2626]/60 hover:bg-[#FEF2F2] hover:text-[#B91C1C] shadow-xs';

const groupCardBaseClasses =
  'w-full text-left rounded-2xl border p-4 sm:p-5 transition-[border-color,background-color,box-shadow,transform] duration-150 active:scale-[0.99] cursor-pointer flex flex-col justify-between gap-3.5 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F7]';

const groupCardSelectedClasses =
  'border-[#DC2626] bg-[#FEF2F2]/60 ring-1 ring-[#DC2626] shadow-sm';

const groupCardUnselectedClasses =
  'border-[#EAE6E1] bg-[#FFFFFF] hover:border-[#DC2626]/50 hover:bg-[#FAF9F7]/60 shadow-xs';

export const CategoryGridView: React.FC<CategoryGridViewProps> = ({
  categories,
  orderedCategoryIds,
  curriculumId,
}) => {
  const [selectedGroup, setSelectedGroup] = useState<MajorGroupFilter>('all');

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

  const totalCategoryCount = useMemo(
    () => majorGroups.reduce((sum, group) => sum + group.categoryCount, 0),
    [majorGroups]
  );

  const handleToggleGroup = (groupId: MajorGroupId) => {
    setSelectedGroup((prev) => (prev === groupId ? 'all' : groupId));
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
              className="text-lg font-bold text-[#18181B] tracking-tight"
            >
              ความคืบหน้ารายหมวดวิชา (Curriculum Categories)
            </h2>
            <p className="text-xs sm:text-sm text-[#52525B]">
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
                    <span className="block text-sm sm:text-base font-bold text-[#18181B] leading-snug break-words">
                      {group.numberedTitleTH}
                    </span>
                    <span className="block text-xs text-[#52525B] font-medium mt-0.5">
                      {group.titleEN}
                    </span>
                  </span>

                  {group.isMet ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0] shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ผ่านแล้ว
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] shrink-0">
                      <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ยังไม่ครบ
                    </span>
                  )}
                </span>

                {/* Credits & In-progress Readout */}
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="block text-xl sm:text-2xl font-extrabold text-[#18181B] tracking-tight tabular-nums">
                    <span>
                      {group.earnedCredits} / {group.requiredCredits}
                    </span>
                    <span className="text-xs font-medium text-[#52525B] ml-1.5">หน่วยกิต</span>
                  </span>

                  {group.inProgressCredits > 0 && (
                    <span className="text-xs font-semibold text-[#B45309] bg-[#FFFBEB] px-2.5 py-0.5 rounded-full border border-[#FDE68A] shrink-0 inline-flex items-center gap-1 tabular-nums">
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
                  className="w-full bg-[#EAE6E1] rounded-full h-2 overflow-hidden flex"
                >
                  <span
                    className={`block h-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      group.isMet ? 'bg-[#059669]' : 'bg-[#DC2626]'
                    }`}
                    style={{ width: `${group.earnedPercentage}%` }}
                  />
                  {group.inProgressPercentage > 0 && (
                    <span
                      className="block h-full bg-[#D97706] transition-[width,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      style={{ width: `${group.inProgressPercentage}%` }}
                    />
                  )}
                </span>
              </span>

              {/* Footer Meta */}
              <span className="pt-2.5 border-t border-[#EAE6E1] flex items-center justify-between gap-2 text-xs text-[#52525B] w-full tabular-nums">
                <span>
                  {group.metCategoryCount}/{group.categoryCount} กลุ่มวิชาผ่านเกณฑ์
                </span>
                <span className="font-semibold text-[#18181B]">{group.earnedPercentage}%</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Level 2: Filtered Curriculum Categories */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#52525B]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[#18181B]">
              {activeGroup ? activeGroup.numberedTitleTH : 'กลุ่มวิชาย่อยทั้งหมด'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FFFFFF] border border-[#EAE6E1] text-xs font-medium text-[#52525B] tabular-nums">
              แสดง {visibleCategories.length} จาก {totalCategoryCount} กลุ่มวิชา
            </span>
          </div>

          {activeGroup && (
            <button
              type="button"
              onClick={() => setSelectedGroup('all')}
              className="text-xs font-semibold text-[#B91C1C] hover:text-[#DC2626] underline underline-offset-4 cursor-pointer rounded px-1 py-0.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F7]"
            >
              แสดงทุกหมวดวิชา
            </button>
          )}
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
            />
          ))}
        </div>
      </div>
    </section>
  );
};
