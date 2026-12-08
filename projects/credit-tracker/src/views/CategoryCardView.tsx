import type React from 'react';
import { useId, useState } from 'react';
import { CheckCircle2, Clock, BookOpen, ChevronDown, ArrowRightLeft } from 'lucide-react';
import type { CategoryProgress, CurriculumId } from '../models/types';
import { isElectiveOverflowCourse } from './curriculumHierarchy';

export interface CategoryCardViewProps {
  category: CategoryProgress;
  curriculumId?: CurriculumId;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

const cardContainerClasses =
  'bg-[#FCFBF7] border border-[#E2DDD0] rounded-2xl p-5 shadow-xs transition-[border-color,box-shadow] duration-150 hover:border-[#CFC8B8] hover:shadow-sm flex flex-col justify-between min-w-0';

const groupBadgeBaseClasses =
  'text-[11px] font-medium tracking-wide px-2.5 py-0.5 rounded-full border truncate max-w-[180px]';

const statusBadgeBaseClasses =
  'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border shrink-0';

const toggleButtonClasses =
  'w-full mt-2.5 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#F5F2EB] hover:bg-[#EAF2ED] text-xs font-medium text-[#575248] hover:text-[#1E563F] transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.99] border border-[#E2DDD0] hover:border-[#B8D4C3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] focus-visible:ring-offset-1';

const getGroupBadgeClass = (group?: string): string => {
  if (group?.includes('ศึกษาทั่วไป')) {
    return 'bg-[#F5F2EB] text-[#575248] border-[#E2DDD0]';
  }
  if (group?.includes('เฉพาะ')) {
    return 'bg-[#EAF2ED] text-[#1E563F] border-[#B8D4C3]';
  }
  if (group?.includes('เลือกเสรี')) {
    return 'bg-[#EFECE3] text-[#23211C] border-[#CFC8B8]';
  }
  return 'bg-[#F5F2EB] text-[#575248] border-[#E2DDD0]';
};

export const CategoryCardView: React.FC<CategoryCardViewProps> = ({
  category,
  curriculumId,
  isExpanded: controlledExpanded,
  onToggleExpand,
}) => {
  const [uncontrolledExpanded, setUncontrolledExpanded] = useState(false);
  const courseListId = useId();
  const isExpanded = controlledExpanded ?? uncontrolledExpanded;

  const handleToggleExpand = () => {
    if (onToggleExpand) {
      onToggleExpand();
    } else {
      setUncontrolledExpanded((prev) => !prev);
    }
  };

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
              className={`${statusBadgeBaseClasses} bg-[#E8F3EC] text-[#1E6B52] border-[#B4D6C2]`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ผ่านแล้ว
            </span>
          ) : (
            <span
              className={`${statusBadgeBaseClasses} bg-[#FBF3DF] text-[#8F5407] border-[#E8D19A]`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ยังไม่ครบ
            </span>
          )}
        </div>

        {/* Row 2: Full-Width Title and English Subtitle */}
        <div className="mb-3.5 min-w-0">
          <h3 className="text-base font-bold text-[#23211C] leading-snug break-words">
            {displayNameTH}
          </h3>
          {nameEN && (
            <p className="text-xs text-[#575248] font-medium mt-0.5 break-words">
              {nameEN}
            </p>
          )}
        </div>

        {/* Row 3: Credits progress text & semantic chips */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="text-2xl font-extrabold text-[#23211C] tracking-tight tabular-nums">
            <span>{earnedCredits} / {requiredCredits}</span>
            <span className="text-xs font-medium text-[#575248] ml-1.5">หน่วยกิต</span>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {inProgressCredits > 0 && (
              <span className="text-xs font-semibold text-[#8F5407] bg-[#FBF3DF] px-2.5 py-0.5 rounded-full border border-[#E8D19A] shrink-0 inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                กำลังเรียน {inProgressCredits} นก.
              </span>
            )}
            {excessCredits > 0 && (
              <span className="text-xs font-semibold text-[#1E6B52] bg-[#E8F3EC] px-2.5 py-0.5 rounded-full border border-[#B4D6C2] shrink-0 inline-flex items-center gap-1 tabular-nums">
                <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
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
          className="w-full bg-[#E2DDD0] rounded-full h-2 overflow-hidden flex mb-3.5"
        >
          <div
            className={`h-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isMet ? 'bg-[#1E6B52]' : 'bg-[#2D6A4F]'
            }`}
            style={{ width: `${earnedPercentage}%` }}
          />
          {inProgressPercentage > 0 && (
            <div
              className="h-full bg-[#C47F17] transition-[width,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ width: `${inProgressPercentage}%` }}
            />
          )}
        </div>
      </div>

      {/* Footer Area: Stats & Level 3 Course Accordion */}
      <div>
        <div className="pt-3 border-t border-[#E2DDD0] flex items-center justify-between gap-2 text-xs text-[#575248]">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <BookOpen className="w-3.5 h-3.5 text-[#575248] shrink-0" aria-hidden="true" />
            <span className="truncate">{footerSummaryText}</span>
          </span>
          <span className="font-semibold text-[#23211C] tabular-nums shrink-0">
            {earnedPercentage}%
          </span>
        </div>

        {courses.length > 0 && (
          <>
            <button
              type="button"
              onClick={handleToggleExpand}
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
                className="kt-expand-reveal mt-2.5 divide-y divide-[#E2DDD0] rounded-xl border border-[#E2DDD0] bg-[#F5F2EB] overflow-hidden max-h-56 overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#CFC8B8_transparent]"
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
                      className="flex items-center justify-between gap-2 text-xs px-3 py-2.5 min-w-0 transition-colors duration-150 hover:bg-[#EFECE3]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span className="font-mono text-[#1E563F] font-semibold text-[11px] tabular-nums shrink-0">
                            {course.code}
                          </span>
                          <span
                            className="text-[#23211C] font-medium text-[11px] truncate min-w-0"
                            title={course.title}
                          >
                            {course.title}
                          </span>
                          {isOverflow && (
                            <span
                              title="หน่วยกิตส่วนเกินโอนเข้าหมวดวิชาเลือกเสรี"
                              className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#1E563F] bg-[#EAF2ED] border border-[#B8D4C3] px-1.5 py-0.5 rounded-md shrink-0"
                            >
                              <ArrowRightLeft className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                              โอนส่วนเกิน
                            </span>
                          )}
                        </div>
                        {course.semester && (
                          <span className="block text-[11px] text-[#575248] mt-0.5 tabular-nums">
                            ภาค {course.semester}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {course.isCompleted ? (
                          <span className="inline-flex items-center gap-1 font-bold text-[#1E6B52] text-xs px-2 py-0.5 rounded-md bg-[#E8F3EC] border border-[#B4D6C2] tabular-nums">
                            <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                            {trimmedGrade || 'ผ่าน'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#8F5407] text-[11px] px-2 py-0.5 rounded-md bg-[#FBF3DF] border border-[#E8D19A]">
                            <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                            {trimmedGrade ? `กำลังเรียน (${trimmedGrade})` : 'กำลังเรียน'}
                          </span>
                        )}
                        <span className="text-[11px] text-[#575248] font-medium tabular-nums">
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
