import type React from 'react';
import { useId } from 'react';
import { AlertTriangle, Clock, BookOpen, Calendar } from 'lucide-react';
import type { CourseEntry, PrerequisiteStatus } from '../models/types';
import {
  AMBER_WARNING_PILL_CLASSES,
  formatPrerequisiteCourseList,
} from './prerequisiteDisplay';

export interface InProgressViewProps {
  courses: CourseEntry[];
  prerequisiteStatuses?: Readonly<Record<string, PrerequisiteStatus>>;
  codeAliases?: Readonly<Record<string, string>>;
}

const sectionCardClasses =
  'bg-[#FFFFFF] border border-[#EAE6E1] rounded-3xl p-4 sm:p-6 shadow-xs space-y-5';

const headerRowClasses =
  'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3';

const headerIconClasses =
  'w-9 h-9 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex items-center justify-center text-[#B45309] shrink-0';

const summaryBadgeClasses =
  'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tabular-nums shrink-0 self-start sm:self-auto bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]';

const emptyStateClasses =
  'kt-enter-panel bg-[#FAF9F7] border border-[#EAE6E1] rounded-2xl p-6 text-center space-y-2';

const courseRowClasses =
  'bg-[#FFFFFF] border border-[#EAE6E1] hover:border-[#FDE68A] rounded-2xl p-3.5 sm:p-4 transition-[border-color,background-color] duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3';

const courseCodeBadgeClasses =
  'font-mono tabular-nums text-xs font-semibold text-[#B45309] bg-[#FFFBEB] px-2 py-0.5 rounded-md border border-[#FDE68A]';

const semesterBadgeClasses =
  'inline-flex items-center gap-1 text-xs text-[#52525B] bg-[#FAF9F7] px-2 py-0.5 rounded-md border border-[#EAE6E1] tabular-nums';

const statusBadgeClasses =
  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]';

const prereqWarningBadgeClasses = AMBER_WARNING_PILL_CLASSES;

function resolvePrerequisiteStatus(
  code: string,
  prerequisiteStatuses?: Readonly<Record<string, PrerequisiteStatus>>,
  codeAliases?: Readonly<Record<string, string>>
): PrerequisiteStatus | undefined {
  if (!prerequisiteStatuses) {
    return undefined;
  }
  const canonical = codeAliases?.[code] ?? code;
  return prerequisiteStatuses[canonical] ?? prerequisiteStatuses[code];
}

export const InProgressView: React.FC<InProgressViewProps> = ({
  courses,
  prerequisiteStatuses,
  codeAliases,
}) => {
  const headingId = useId();
  const totalInProgressCredits = courses.reduce((sum, c) => sum + c.credits, 0);

  return (
    <section aria-labelledby={headingId} className={sectionCardClasses}>
      {/* Header */}
      <div className={headerRowClasses}>
        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
          <div className={headerIconClasses}>
            <Clock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id={headingId} className="text-base font-semibold text-[#18181B]">
              รายวิชาที่กำลังศึกษา (In-Progress Courses)
            </h2>
            <p className="text-xs sm:text-sm text-[#52525B]">
              รายวิชาที่ลงทะเบียนเรียนในภาคการศึกษาปัจจุบันและยังไม่มีผลการเรียน (ยังไม่คิดเป็นหน่วยกิตสะสม)
            </p>
          </div>
        </div>

        <span className={summaryBadgeClasses}>
          {courses.length} วิชา ({totalInProgressCredits} หน่วยกิต)
        </span>
      </div>

      {/* Content */}
      {courses.length === 0 ? (
        <div className={emptyStateClasses}>
          <BookOpen className="w-8 h-8 text-[#71717A] mx-auto" aria-hidden="true" />
          <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed">
            ไม่มีรายวิชาที่กำลังศึกษาอยู่ในขณะนี้ (บันทึกผลการเรียนครบทุกภาคการศึกษาแล้ว)
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {courses.map((course, idx) => {
            const prereqStatus = resolvePrerequisiteStatus(
              course.code,
              prerequisiteStatuses,
              codeAliases
            );

            return (
              <li
                key={`${course.code}-${course.semester}-${idx}`}
                className={courseRowClasses}
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={courseCodeBadgeClasses}>{course.code}</span>
                    <span className="text-xs font-medium text-[#52525B] tabular-nums">
                      {course.credits} หน่วยกิต
                    </span>
                    {course.semester && (
                      <span className={semesterBadgeClasses}>
                        <Calendar className="w-3 h-3 text-[#71717A] shrink-0" aria-hidden="true" />
                        {course.semester}
                      </span>
                    )}
                    {!prereqStatus?.isMet && prereqStatus && (
                      <span className={prereqWarningBadgeClasses}>
                        <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
                        ยังไม่มีผลผ่านวิชาบังคับก่อน:{' '}
                        {formatPrerequisiteCourseList(prereqStatus.missingPrerequisites)}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-[#18181B] leading-snug break-words">
                    {course.title}
                  </p>
                </div>

                <div className="shrink-0 self-start sm:self-center">
                  <span className={statusBadgeClasses}>
                    <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    กำลังศึกษา
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
