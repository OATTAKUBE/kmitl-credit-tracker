import type React from 'react';
import { useId, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Clock,
  Search,
  X,
} from 'lucide-react';
import type { CategoryId, CurriculumCourse, PrerequisiteStatus } from '../models/types';
import {
  AMBER_WARNING_PILL_CLASSES,
  formatPrerequisiteCourseList,
} from './prerequisiteDisplay';

type MissingCourseFilter = 'all' | 'not_enrolled' | 'in_progress' | 'ready';

export interface MissingCoursesViewProps {
  missing: CurriculumCourse[];
  curriculumName?: string;
  categoryLabels?: Record<string, string>;
  inProgressCourseCodes?: Set<string>;
  prerequisiteStatuses?: Readonly<Record<string, PrerequisiteStatus>>;
}

const DEFAULT_CATEGORY_LABELS: Record<CategoryId, string> = {
  ge_foundation: 'กลุ่มวิชาพื้นฐาน',
  ge_lang: 'กลุ่มภาษาและการสื่อสาร',
  ge_science: 'กลุ่มเกณฑ์คณะวิทยาศาสตร์',
  ge_elective: 'กลุ่มวิชาเลือกทั่วไป',
  math_mandatory: 'วิชาบังคับคณิตศาสตร์และสถิติ',
  cs_mandatory: 'วิชาบังคับวิทยาการคอมพิวเตอร์',
  cs_elective: 'วิชาเลือกวิทยาการคอมพิวเตอร์',
  stat_core: 'กลุ่มวิชาแกนวิทยาศาสตร์และคณิตศาสตร์',
  stat_mandatory: 'วิชาบังคับสถิติประยุกต์',
  stat_elective: 'วิชาเลือกสถิติประยุกต์',
  alternative_study: 'การศึกษาทางเลือก',
  free_elective: 'วิชาเลือกเสรี',
};

const LEGACY_CATEGORY_LABELS: Record<string, string> = {
  stat_track: 'การศึกษาทางเลือก',
};

function normalizeCourseCode(code: string): string {
  return code.trim().toUpperCase();
}

function isCourseInProgress(
  course: CurriculumCourse,
  normalizedInProgressCodes: ReadonlySet<string> | null
): boolean {
  if (!normalizedInProgressCodes) {
    return false;
  }
  if (normalizedInProgressCodes.has(normalizeCourseCode(course.code))) {
    return true;
  }
  return (
    course.choiceCodes?.some((code) =>
      normalizedInProgressCodes.has(normalizeCourseCode(code))
    ) ?? false
  );
}

function getCategoryLabel(
  category: string,
  categoryLabels?: Record<string, string>
): string {
  const customLabel = categoryLabels?.[category];
  if (customLabel) {
    return customLabel;
  }
  if (category in DEFAULT_CATEGORY_LABELS) {
    return DEFAULT_CATEGORY_LABELS[category as CategoryId];
  }
  return LEGACY_CATEGORY_LABELS[category] ?? 'วิชาบังคับ';
}

const sectionCardClasses =
  'bg-[#FCFBF7] border border-[#E2DDD0] rounded-3xl p-4 sm:p-6 shadow-xs space-y-5';

const headerRowClasses =
  'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3';

const headerIconBaseClasses =
  'w-9 h-9 rounded-xl border flex items-center justify-center shrink-0';

const headerIconCompleteClasses =
  'bg-[#E8F3EC] border-[#B4D6C2] text-[#1E6B52]';

const headerIconIncompleteClasses =
  'bg-[#FAEDEB] border-[#E5BEB9] text-[#9E382E]';

const countBadgeBaseClasses =
  'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border tabular-nums shrink-0 self-start sm:self-auto';

const countBadgeCompleteClasses =
  'bg-[#E8F3EC] text-[#1E6B52] border-[#B4D6C2]';

const countBadgeIncompleteClasses =
  'bg-[#FBF3DF] text-[#8F5407] border-[#E8D19A]';

const emptyStateClasses =
  'kt-enter-panel bg-[#E8F3EC] border border-[#B4D6C2] rounded-2xl p-6 text-center space-y-2';

const courseListContainerClasses =
  'divide-y divide-[#E2DDD0] rounded-2xl border border-[#E2DDD0] bg-[#FCFBF7] overflow-hidden';

const courseRowClasses =
  'px-4 py-3.5 transition-colors duration-150 hover:bg-[#F5F2EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3';

const courseCodeBadgeClasses =
  'font-mono tabular-nums text-xs font-semibold text-[#9E382E] bg-[#FAEDEB] px-2 py-0.5 rounded-md border border-[#E5BEB9]';

const categoryBadgeClasses =
  'text-xs font-medium text-[#575248] bg-[#EFECE3] px-2.5 py-0.5 rounded-md border border-[#E2DDD0]';

const inProgressBadgeClasses =
  'inline-flex items-center gap-1 text-xs font-medium text-[#8F5407] bg-[#FBF3DF] border border-[#E8D19A] px-2.5 py-0.5 rounded-full shrink-0';

const prereqMetBadgeClasses =
  'inline-flex items-center gap-1 text-xs font-medium text-[#1E6B52] bg-[#E8F3EC] border border-[#B4D6C2] px-2.5 py-0.5 rounded-full shrink-0 tabular-nums';

const prereqUnmetBadgeClasses = AMBER_WARNING_PILL_CLASSES;

const yearSemBadgeClasses =
  'inline-flex items-center gap-1.5 text-xs text-[#575248] bg-[#EFECE3] px-2.5 py-1 rounded-lg border border-[#E2DDD0] tabular-nums';

export const MissingCoursesView: React.FC<MissingCoursesViewProps> = ({
  missing,
  curriculumName,
  categoryLabels,
  inProgressCourseCodes,
  prerequisiteStatuses,
}) => {
  const headingId = useId();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<MissingCourseFilter>('all');

  const normalizedInProgressCodes = useMemo(() => {
    if (!inProgressCourseCodes || inProgressCourseCodes.size === 0) {
      return null;
    }
    const next = new Set<string>();
    for (const code of inProgressCourseCodes) {
      const normalized = normalizeCourseCode(code);
      if (normalized) {
        next.add(normalized);
      }
    }
    return next;
  }, [inProgressCourseCodes]);

  const enrichedMissing = useMemo(
    () =>
      missing.map((course) => {
        const isInProgress = isCourseInProgress(course, normalizedInProgressCodes);
        const prereqStatus = prerequisiteStatuses?.[course.code];
        const isPrereqBlocked = prereqStatus !== undefined && !prereqStatus.isMet;
        return { course, isInProgress, prereqStatus, isPrereqBlocked };
      }),
    [missing, normalizedInProgressCodes, prerequisiteStatuses]
  );

  const inProgressMissingCount = enrichedMissing.filter((item) => item.isInProgress).length;
  const notEnrolledCount = enrichedMissing.length - inProgressMissingCount;
  const hasBlockedPrerequisites = enrichedMissing.some((item) => item.isPrereqBlocked);
  const readyCount = enrichedMissing.filter((item) => !item.isPrereqBlocked).length;

  const effectiveFilter: MissingCourseFilter =
    (activeFilter === 'in_progress' && inProgressMissingCount === 0) ||
    (activeFilter === 'ready' && !hasBlockedPrerequisites)
      ? 'all'
      : activeFilter;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredMissing = enrichedMissing.filter(({ course, isInProgress, isPrereqBlocked }) => {
    if (effectiveFilter === 'not_enrolled' && isInProgress) {
      return false;
    }
    if (effectiveFilter === 'in_progress' && !isInProgress) {
      return false;
    }
    if (effectiveFilter === 'ready' && isPrereqBlocked) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      course.code.toLowerCase().includes(normalizedQuery) ||
      course.titleTH.toLowerCase().includes(normalizedQuery) ||
      course.titleEN.toLowerCase().includes(normalizedQuery) ||
      getCategoryLabel(course.category, categoryLabels).toLowerCase().includes(normalizedQuery)
    );
  });

  const filterChips: ReadonlyArray<{ id: MissingCourseFilter; label: string }> = [
    { id: 'all', label: `ทั้งหมด (${missing.length})` },
    ...(inProgressMissingCount > 0
      ? [
          { id: 'not_enrolled' as const, label: `ยังไม่ลงเลย (${notEnrolledCount})` },
          { id: 'in_progress' as const, label: `กำลังเรียนเทอมนี้ (${inProgressMissingCount})` },
        ]
      : []),
    ...(hasBlockedPrerequisites
      ? [{ id: 'ready' as const, label: `ไม่ติดวิชาบังคับก่อน (${readyCount})` }]
      : []),
  ];

  const isComplete = missing.length === 0;
  const curriculumContextText = curriculumName ? ` ${curriculumName}` : 'หลักสูตร';

  return (
    <section aria-labelledby={headingId} className={sectionCardClasses}>
      {/* Header */}
      <div className={headerRowClasses}>
        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
          <div
            className={`${headerIconBaseClasses} ${
              isComplete ? headerIconCompleteClasses : headerIconIncompleteClasses
            }`}
          >
            {isComplete ? (
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-5 h-5" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h2 id={headingId} className="text-base font-semibold text-[#23211C]">
              วิชาบังคับที่ยังไม่ผ่าน (Missing Mandatory Courses)
            </h2>
            <p className="text-xs sm:text-sm text-[#575248]">
              รายวิชาบังคับตามโครงสร้าง{curriculumContextText} ที่ยังไม่มีประวัติผลการเรียนผ่าน
            </p>
          </div>
        </div>

        <span
          className={`${countBadgeBaseClasses} ${
            isComplete ? countBadgeCompleteClasses : countBadgeIncompleteClasses
          }`}
        >
          {isComplete ? (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          {isComplete ? 'ผ่านครบทุกวิชา' : `ขาดอีก ${missing.length} วิชา`}
        </span>
      </div>

      {/* Content */}
      {isComplete ? (
        <div className={emptyStateClasses}>
          <CheckCircle2 className="w-10 h-10 text-[#1E6B52] mx-auto" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-[#1E6B52]">
            ผ่านวิชาบังคับครบถ้วนทุกรายวิชาแล้ว
          </h3>
          <p className="text-xs sm:text-sm text-[#1E6B52] max-w-md mx-auto leading-relaxed">
            คุณได้ผ่านรายวิชาบังคับครบถ้วนตามเกณฑ์โครงสร้าง{curriculumContextText}
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {/* Quick Search & Filter Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
            <div className="relative flex-1 min-w-0 max-w-md">
              <Search
                className="w-4 h-4 text-[#6C665A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="ค้นหารหัสวิชาหรือชื่อรายวิชาที่ยังขาด"
                placeholder="ค้นหารหัสหรือชื่อวิชา (เช่น 0550, แคลคูลัส)..."
                className="w-full pl-9 pr-8 py-2 rounded-xl text-xs sm:text-sm bg-[#F5F2EB] text-[#23211C] placeholder:text-[#6C665A] border border-[#E2DDD0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] focus-visible:border-[#2D6A4F] transition-[border-color,box-shadow] duration-150"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="ล้างคำค้นหา"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-md text-[#6C665A] hover:text-[#23211C] hover:bg-[#EFECE3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {filterChips.length > 1 && (
              <div
                role="group"
                aria-label="กรองรายวิชาบังคับที่ยังไม่ผ่าน"
                className="flex flex-wrap items-center gap-1.5"
              >
                {filterChips.map((chip) => {
                  const isActive = effectiveFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActiveFilter(chip.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] focus-visible:ring-offset-1 ${
                        isActive
                          ? 'bg-[#2D6A4F] text-[#FCFBF7] border-[#2D6A4F]'
                          : 'bg-[#F5F2EB] text-[#575248] border-[#E2DDD0] hover:bg-[#EAF2ED] hover:text-[#1E563F] hover:border-[#B8D4C3]'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {filteredMissing.length === 0 ? (
            <div className="bg-[#F5F2EB] border border-[#E2DDD0] rounded-2xl p-6 text-center space-y-2.5">
              <p className="text-xs sm:text-sm text-[#575248]">
                ไม่พบรายวิชาที่ตรงกับเงื่อนไขการค้นหาหรือตัวกรอง
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveFilter('all');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#FCFBF7] text-[#1E563F] border border-[#B8D4C3] hover:bg-[#EAF2ED] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F]"
              >
                ล้างคำค้นหาและตัวกรอง
              </button>
            </div>
          ) : (
            <ul className={courseListContainerClasses}>
              {filteredMissing.map(({ course, isInProgress, prereqStatus }, index) => (
                <li
                  key={course.code}
                  className={`${courseRowClasses} kt-stagger-row`}
                  style={{ '--kt-stagger-index': Math.min(index, 8) } as React.CSSProperties}
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={courseCodeBadgeClasses}>{course.code}</span>
                      <span className={categoryBadgeClasses}>
                        {getCategoryLabel(course.category, categoryLabels)}
                      </span>
                      {isInProgress && (
                        <span className={inProgressBadgeClasses}>
                          <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                          กำลังศึกษาเทอมนี้
                        </span>
                      )}
                      {prereqStatus && (
                        prereqStatus.isMet ? (
                          <span className={prereqMetBadgeClasses}>
                            <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                            ผ่านวิชาบังคับก่อนแล้ว ({prereqStatus.requiredCourses.map((c) => c.code).join(', ')})
                          </span>
                        ) : (
                          <span className={prereqUnmetBadgeClasses}>
                            <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
                            ต้องผ่าน{' '}
                            {formatPrerequisiteCourseList(prereqStatus.missingPrerequisites)}{' '}
                            ก่อน
                          </span>
                        )
                      )}
                      <span className="text-xs font-medium text-[#575248] tabular-nums">
                        {course.credits} หน่วยกิต
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#23211C] leading-snug break-words">
                      {course.titleTH}
                    </p>
                    <p className="text-xs text-[#575248] leading-snug break-words">
                      {course.titleEN}
                    </p>
                  </div>

                  {course.yearSem && (
                    <div className="shrink-0 self-start sm:self-center">
                      <div className={yearSemBadgeClasses}>
                        <Calendar className="w-3.5 h-3.5 text-[#6C665A] shrink-0" aria-hidden="true" />
                        <span>{course.yearSem}</span>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
};
