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
  'bg-[#FCFBF7] border border-[#E2DDD0] rounded-3xl p-4 sm:p-6 shadow-xs space-y-5';

const headerRowClasses =
  'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3';

const headerIconClasses =
  'w-9 h-9 rounded-xl bg-[#FBF3DF] border border-[#E8D19A] flex items-center justify-center text-[#8F5407] shrink-0';

const summaryBadgeClasses =
  'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tabular-nums shrink-0 self-start sm:self-auto bg-[#FBF3DF] text-[#8F5407] border border-[#E8D19A]';

const emptyStateClasses =
  'kt-enter-panel bg-[#F5F2EB] border border-[#E2DDD0] rounded-2xl p-6 text-center space-y-2';

const courseListContainerClasses =
  'divide-y divide-[#E2DDD0] rounded-2xl border border-[#E2DDD0] bg-[#FCFBF7] overflow-hidden';

const courseRowClasses =
  'px-4 py-3.5 transition-colors duration-150 hover:bg-[#F5F2EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3';

const courseCodeBadgeClasses =
  'font-mono tabular-nums text-xs font-semibold text-[#8F5407] bg-[#FBF3DF] px-2 py-0.5 rounded-md border border-[#E8D19A]';

const semesterBadgeClasses =
  'inline-flex items-center gap-1 text-xs text-[#575248] bg-[#EFECE3] px-2 py-0.5 rounded-md border border-[#E2DDD0] tabular-nums';

const statusBadgeClasses =
  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#FBF3DF] text-[#8F5407] border border-[#E8D19A]';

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
            <h2 id={headingId} className="text-base font-semibold text-[#23211C]">
              รายวิชาที่กำลังศึกษา (In-Progress Courses)
            </h2>
            <p className="text-xs sm:text-sm text-[#575248]">
              รายวิชาที่ลงทะเบียนเรียนในภาคการศึกษาปัจจุบันและยังไม่มีผลการเรียน (ยังไม่คิดเป็นหน่วยกิตสะสม)
            </p>
          </div>
        </div>

        <span className={summaryBadgeClasses}>
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {courses.length} วิชา ({totalInProgressCredits} หน่วยกิต)
        </span>
      </div>

      {/* Content */}
      {courses.length === 0 ? (
        <div className={emptyStateClasses}>
          <BookOpen className="w-8 h-8 text-[#6C665A] mx-auto" aria-hidden="true" />
          <p className="text-xs sm:text-sm text-[#575248] leading-relaxed">
            ไม่มีรายวิชาที่กำลังศึกษาอยู่ในขณะนี้ (บันทึกผลการเรียนครบทุกภาคการศึกษาแล้ว)
          </p>
        </div>
      ) : (
        <ul className={courseListContainerClasses}>
          {courses.map((course, idx) => {
            const prereqStatus = resolvePrerequisiteStatus(
              course.code,
              prerequisiteStatuses,
              codeAliases
            );

            return (
              <li
                key={`${course.code}-${course.semester}-${idx}`}
                className={`${courseRowClasses} kt-stagger-row`}
                style={{ '--kt-stagger-index': Math.min(idx, 8) } as React.CSSProperties}
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={courseCodeBadgeClasses}>{course.code}</span>
                    <span className="text-xs font-medium text-[#575248] tabular-nums">
                      {course.credits} หน่วยกิต
                    </span>
                    {course.semester && (
                      <span className={semesterBadgeClasses}>
                        <Calendar className="w-3 h-3 text-[#6C665A] shrink-0" aria-hidden="true" />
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
                  <p className="text-sm font-medium text-[#23211C] leading-snug break-words">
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
