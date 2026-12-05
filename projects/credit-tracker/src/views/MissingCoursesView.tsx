import type React from 'react';
import { useId, useMemo } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Calendar, Clock } from 'lucide-react';
import type { CategoryId, CurriculumCourse, PrerequisiteStatus } from '../models/types';
import {
  AMBER_WARNING_PILL_CLASSES,
  formatPrerequisiteCourseList,
} from './prerequisiteDisplay';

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
  'bg-[#FFFFFF] border border-[#EAE6E1] rounded-3xl p-4 sm:p-6 shadow-xs space-y-5';

const headerRowClasses =
  'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3';

const headerIconBaseClasses =
  'w-9 h-9 rounded-xl border flex items-center justify-center shrink-0';

const headerIconCompleteClasses =
  'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]';

const headerIconIncompleteClasses =
  'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]';

const countBadgeBaseClasses =
  'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border tabular-nums shrink-0 self-start sm:self-auto';

const countBadgeCompleteClasses =
  'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]';

const countBadgeIncompleteClasses =
  'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]';

const emptyStateClasses =
  'kt-enter-panel bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl p-6 text-center space-y-2';

const courseRowClasses =
  'bg-[#FFFFFF] border border-[#EAE6E1] hover:border-[#FECACA] rounded-2xl p-3.5 sm:p-4 transition-[border-color,background-color] duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3';

const courseCodeBadgeClasses =
  'font-mono tabular-nums text-xs font-semibold text-[#B91C1C] bg-[#FEF2F2] px-2 py-0.5 rounded-md border border-[#FECACA]';

const categoryBadgeClasses =
  'text-xs font-medium text-[#52525B] bg-[#FAF9F7] px-2.5 py-0.5 rounded-md border border-[#EAE6E1]';

const inProgressBadgeClasses =
  'inline-flex items-center gap-1 text-xs font-medium text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] px-2.5 py-0.5 rounded-full shrink-0';

const prereqMetBadgeClasses =
  'inline-flex items-center gap-1 text-xs font-medium text-[#047857] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 rounded-full shrink-0 tabular-nums';

const prereqUnmetBadgeClasses = AMBER_WARNING_PILL_CLASSES;

const yearSemBadgeClasses =
  'inline-flex items-center gap-1.5 text-xs text-[#52525B] bg-[#FAF9F7] px-2.5 py-1 rounded-lg border border-[#EAE6E1] tabular-nums';

export const MissingCoursesView: React.FC<MissingCoursesViewProps> = ({
  missing,
  curriculumName,
  categoryLabels,
  inProgressCourseCodes,
  prerequisiteStatuses,
}) => {
  const headingId = useId();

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
            <h2 id={headingId} className="text-base font-semibold text-[#18181B]">
              วิชาบังคับที่ยังไม่ผ่าน (Missing Mandatory Courses)
            </h2>
            <p className="text-xs sm:text-sm text-[#52525B]">
              รายวิชาบังคับตามโครงสร้าง{curriculumContextText} ที่ยังไม่มีประวัติผลการเรียนผ่าน
            </p>
          </div>
        </div>

        <span
          className={`${countBadgeBaseClasses} ${
            isComplete ? countBadgeCompleteClasses : countBadgeIncompleteClasses
          }`}
        >
          {isComplete ? 'ผ่านครบทุกวิชา' : `ขาดอีก ${missing.length} วิชา`}
        </span>
      </div>

      {/* Content */}
      {isComplete ? (
        <div className={emptyStateClasses}>
          <CheckCircle2 className="w-10 h-10 text-[#047857] mx-auto" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-[#047857]">
            ผ่านวิชาบังคับครบถ้วนทุกรายวิชาแล้ว
          </h3>
          <p className="text-xs sm:text-sm text-[#047857] max-w-md mx-auto leading-relaxed">
            คุณได้ผ่านรายวิชาบังคับครบถ้วนตามเกณฑ์โครงสร้าง{curriculumContextText}
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {missing.map((course) => {
            const isInProgress = isCourseInProgress(course, normalizedInProgressCodes);
            const prereqStatus = prerequisiteStatuses?.[course.code];
            return (
              <li key={course.code} className={courseRowClasses}>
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
                    <span className="text-xs font-medium text-[#52525B] tabular-nums">
                      {course.credits} หน่วยกิต
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#18181B] leading-snug break-words">
                    {course.titleTH}
                  </p>
                  <p className="text-xs text-[#52525B] leading-snug break-words">
                    {course.titleEN}
                  </p>
                </div>

                {course.yearSem && (
                  <div className="shrink-0 self-start sm:self-center">
                    <div className={yearSemBadgeClasses}>
                      <Calendar className="w-3.5 h-3.5 text-[#71717A] shrink-0" aria-hidden="true" />
                      <span>{course.yearSem}</span>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
