import type React from 'react';
import { useId, useState } from 'react';
import { CheckCircle2, Clock, BookOpen, ChevronDown } from 'lucide-react';
import type { CategoryProgress, CurriculumId } from '../models/types';
import { isElectiveOverflowCourse } from './curriculumHierarchy';

export interface CategoryCardViewProps {
  category: CategoryProgress;
  curriculumId?: CurriculumId;
}

const cardContainerClasses =
  'bg-[#FFFFFF] border border-[#EAE6E1] rounded-2xl p-5 shadow-xs transition-[border-color,box-shadow] duration-150 hover:border-[#D6D0C8] hover:shadow-sm flex flex-col justify-between min-w-0';

const groupBadgeBaseClasses =
  'text-[11px] font-medium tracking-wide px-2.5 py-0.5 rounded-full border truncate max-w-[180px]';

const statusBadgeBaseClasses =
  'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border shrink-0';

const toggleButtonClasses =
  'w-full mt-2.5 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#FAF9F7] hover:bg-[#FEF2F2] text-xs font-medium text-[#52525B] hover:text-[#B91C1C] transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.99] border border-[#EAE6E1] hover:border-[#FECACA] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-1';

const getGroupBadgeClass = (group?: string): string => {
  if (group?.includes('ศึกษาทั่วไป')) {
    return 'bg-[#FAF9F7] text-[#52525B] border-[#EAE6E1]';
  }
  if (group?.includes('เฉพาะ')) {
    return 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]';
  }
  if (group?.includes('เลือกเสรี')) {
    return 'bg-[#FAF9F7] text-[#18181B] border-[#D6D0C8]';
  }
  return 'bg-[#FAF9F7] text-[#52525B] border-[#EAE6E1]';
};

export const CategoryCardView: React.FC<CategoryCardViewProps> = ({
  category,
  curriculumId,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const courseListId = useId();

  const {
    id,
    nameTH,
    shortNameTH,
    groupTH,
    nameEN,
    requiredCredits,
    earnedCredits,
    inProgressCredits,
    isMet,
    courses,
  } = category;

  const displayNameTH = shortNameTH || nameTH;
  const excessCredits = id === 'free_elective' && earnedCredits > requiredCredits
    ? earnedCredits - requiredCredits
    : 0;

  const earnedPercentage =
    requiredCredits > 0 ? Math.min(100, Math.max(0, Math.round((earnedCredits / requiredCredits) * 100))) : 0;

  const inProgressPercentage =
    requiredCredits > 0
      ? Math.min(100 - earnedPercentage, Math.max(0, Math.round((inProgressCredits / requiredCredits) * 100)))
      : 0;

  const completedCoursesCount = courses.filter((course) => course.isCompleted).length;
  const inProgressCoursesCount = courses.length - completedCoursesCount;

  const footerSummaryText = (() => {
    if (completedCoursesCount > 0 && inProgressCoursesCount > 0) {
      return `นับหน่วยกิตแล้ว ${completedCoursesCount} วิชา · กำลังเรียน ${inProgressCoursesCount} วิชา`;
    }
    if (completedCoursesCount > 0) {
      return `นับหน่วยกิตแล้ว ${completedCoursesCount} วิชา`;
    }
    if (inProgressCoursesCount > 0) {
      return `กำลังเรียน ${inProgressCoursesCount} วิชา`;
    }
    return 'ยังไม่มีวิชาที่นับแล้ว';
  })();

  const seenRowKeys = new Map<string, number>();

  return (
    <article className={cardContainerClasses} title={nameTH}>
      <div>
        {/* Row 1: Group Pill on Left & Status Badge on Right */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className={`${groupBadgeBaseClasses} ${getGroupBadgeClass(groupTH)}`}>
            {groupTH || 'หมวดวิชา'}
          </span>

          {isMet ? (
            <span
              className={`${statusBadgeBaseClasses} bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ผ่านแล้ว
            </span>
          ) : (
            <span
              className={`${statusBadgeBaseClasses} bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ยังไม่ครบ
            </span>
          )}
        </div>

        {/* Row 2: Full-Width Title and English Subtitle */}
        <div className="mb-3.5 min-w-0">
          <h3 className="text-base font-bold text-[#18181B] leading-snug break-words">
            {displayNameTH}
          </h3>
          {nameEN && (
            <p className="text-xs text-[#52525B] font-medium mt-0.5 break-words">
              {nameEN}
            </p>
          )}
        </div>

        {/* Row 3: Credits progress text & semantic chips */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="text-2xl font-extrabold text-[#18181B] tracking-tight tabular-nums">
            <span>{earnedCredits} / {requiredCredits}</span>
            <span className="text-xs font-medium text-[#52525B] ml-1.5">หน่วยกิต</span>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {inProgressCredits > 0 && (
              <span className="text-xs font-semibold text-[#B45309] bg-[#FFFBEB] px-2.5 py-0.5 rounded-full border border-[#FDE68A] shrink-0 inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                กำลังเรียน {inProgressCredits} นก.
              </span>
            )}
            {excessCredits > 0 && (
              <span className="text-xs font-semibold text-[#047857] bg-[#ECFDF5] px-2.5 py-0.5 rounded-full border border-[#A7F3D0] shrink-0 tabular-nums">
                เกินเกณฑ์ +{excessCredits} นก.
              </span>
            )}
          </div>
        </div>

        {/* Row 4: Progress Bar */}
        <div
          role="progressbar"
          aria-valuenow={earnedPercentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`ความคืบหน้า ${displayNameTH}`}
          className="w-full bg-[#EAE6E1] rounded-full h-2 overflow-hidden flex mb-3.5"
        >
          <div
            className={`h-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isMet ? 'bg-[#059669]' : 'bg-[#DC2626]'
            }`}
            style={{ width: `${earnedPercentage}%` }}
          />
          {inProgressPercentage > 0 && (
            <div
              className="h-full bg-[#D97706] transition-[width,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ width: `${inProgressPercentage}%` }}
            />
          )}
        </div>
      </div>

      {/* Footer Area: Stats & Level 3 Course Accordion */}
      <div>
        <div className="pt-3 border-t border-[#EAE6E1] flex items-center justify-between gap-2 text-xs text-[#52525B]">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <BookOpen className="w-3.5 h-3.5 text-[#52525B] shrink-0" aria-hidden="true" />
            <span className="truncate">{footerSummaryText}</span>
          </span>
          <span className="font-semibold text-[#18181B] tabular-nums shrink-0">
            {earnedPercentage}%
          </span>
        </div>

        {courses.length > 0 && (
          <>
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              aria-controls={courseListId}
              className={toggleButtonClasses}
            >
              <span>{isExpanded ? 'ซ่อนรายวิชา' : `ดูรายวิชาที่นับแล้ว (${courses.length})`}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isExpanded ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {isExpanded && (
              <ul
                id={courseListId}
                className="kt-expand-reveal mt-2.5 pt-2.5 border-t border-[#EAE6E1] space-y-1.5 max-h-56 overflow-y-auto pr-1 [scrollbar-width:thin] [scrollbar-color:#D6D0C8_transparent]"
              >
                {courses.map((course) => {
                  const baseKey = `${course.code}-${course.semester || 'na'}-${
                    course.isCompleted ? 'done' : 'ip'
                  }`;
                  const count = (seenRowKeys.get(baseKey) ?? 0) + 1;
                  seenRowKeys.set(baseKey, count);
                  const rowKey = count === 1 ? baseKey : `${baseKey}-${count}`;
                  const isOverflow = isElectiveOverflowCourse(id, course.code, curriculumId);
                  const trimmedGrade = course.grade.trim();

                  return (
                    <li
                      key={rowKey}
                      className="flex items-center justify-between gap-2 text-xs bg-[#FAF9F7] p-2.5 rounded-xl border border-[#EAE6E1] min-w-0"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span className="font-mono text-[#B91C1C] font-semibold text-[11px] tabular-nums shrink-0">
                            {course.code}
                          </span>
                          <span
                            className="text-[#18181B] font-medium text-[11px] truncate min-w-0"
                            title={course.title}
                          >
                            {course.title}
                          </span>
                          {isOverflow && (
                            <span
                              title="หน่วยกิตส่วนเกินโอนเข้าหมวดวิชาเลือกเสรี"
                              className="text-[10px] font-semibold text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] px-1.5 py-0.5 rounded-md shrink-0"
                            >
                              โอนส่วนเกิน
                            </span>
                          )}
                        </div>
                        {course.semester && (
                          <span className="block text-[11px] text-[#52525B] mt-0.5 tabular-nums">
                            ภาค {course.semester}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {course.isCompleted ? (
                          <span className="font-bold text-[#047857] text-xs px-2 py-0.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] tabular-nums">
                            {trimmedGrade || 'ผ่าน'}
                          </span>
                        ) : (
                          <span className="font-semibold text-[#B45309] text-[11px] px-2 py-0.5 rounded-md bg-[#FFFBEB] border border-[#FDE68A]">
                            {trimmedGrade ? `กำลังเรียน (${trimmedGrade})` : 'กำลังเรียน'}
                          </span>
                        )}
                        <span className="text-[11px] text-[#52525B] font-medium tabular-nums">
                          {course.credits} นก.
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </article>
  );
};
