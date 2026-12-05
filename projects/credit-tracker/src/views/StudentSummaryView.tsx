import React from 'react';
import {
  GraduationCap,
  Award,
  BookOpen,
  Clock,
  User,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';
import type { AlternativePath, CurriculumId, StudentInfo } from '../models/types';
import { PathSelectorView } from './PathSelectorView';

export type AuditShortcutTab = 'missing' | 'in_progress';

export interface StudentSummaryViewProps {
  studentInfo: StudentInfo;
  totalEarned: number;
  totalRequired: number;
  cumulativeGPA: number;
  curriculumName?: string;
  isEligible?: boolean;
  missingCount?: number;
  inProgressCount?: number;
  currentPath?: AlternativePath;
  curriculumId?: CurriculumId;
  onSelectPath?: (path: AlternativePath) => void;
  onNavigateTab?: (tab: AuditShortcutTab) => void;
}

const summaryCardClasses =
  'bg-[#FFFFFF] border border-[#EAE6E1] rounded-3xl p-5 sm:p-6 md:p-8 shadow-sm';

const metricTileClasses =
  'bg-[#FAF9F7] border border-[#EAE6E1] rounded-2xl p-3.5 text-center';

const pillFocusClasses =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFFFF]';

export const StudentSummaryView: React.FC<StudentSummaryViewProps> = ({
  studentInfo,
  totalEarned,
  totalRequired,
  cumulativeGPA,
  curriculumName,
  isEligible,
  missingCount,
  inProgressCount,
  currentPath,
  curriculumId,
  onSelectPath,
  onNavigateTab,
}) => {
  const percentage = Math.min(
    100,
    totalRequired > 0 ? Math.round((totalEarned / totalRequired) * 100) : 0
  );

  const remainingCredits = Math.max(0, totalRequired - totalEarned);
  const isComplete = totalRequired > 0 && totalEarned >= totalRequired;
  const effectiveEligible = isEligible ?? (isComplete && (missingCount ?? 0) === 0);

  // Circular progress calculations
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const hasShortcutPills =
    missingCount !== undefined || (inProgressCount !== undefined && inProgressCount > 0);

  return (
    <section aria-label="สรุปข้อมูลนักศึกษาและความคืบหน้า" className={summaryCardClasses}>
      <div className="flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-8">
        {/* Left Section: Student Details & Metrics */}
        <div className="space-y-4 flex-1 w-full min-w-0 text-center lg:text-left">
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
            <div className="inline-flex max-w-full min-w-0 items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]">
              <GraduationCap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="min-w-0 break-words">
                {curriculumName || 'หลักสูตรวิทยาศาสตรบัณฑิต วท.บ.'}
              </span>
            </div>

            {isEligible !== undefined && (
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                  isEligible
                    ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                    : 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
                }`}
              >
                {isEligible ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>มีคุณสมบัติครบถ้วนตามเกณฑ์สำเร็จการศึกษา</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>ยังไม่ผ่านเกณฑ์สำเร็จการศึกษา</span>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#18181B] tracking-tight flex items-center justify-center lg:justify-start gap-2.5 min-w-0 break-words">
              <User className="w-6 h-6 text-[#DC2626] shrink-0 hidden sm:inline" aria-hidden="true" />
              <span className="min-w-0 break-words">{studentInfo.name || 'ไม่ระบุชื่อนักศึกษา'}</span>
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1.5 text-sm text-[#52525B]">
              <span className="font-mono tabular-nums text-xs font-medium text-[#18181B] bg-[#FAF9F7] px-2.5 py-0.5 rounded-lg border border-[#EAE6E1]">
                รหัสนักศึกษา: {studentInfo.studentId || '-'}
              </span>
              <span className="break-words">
                {studentInfo.program || curriculumName || 'คณะวิทยาศาสตร์'}
              </span>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className={metricTileClasses}>
              <div className="text-xs font-medium text-[#52525B] flex items-center justify-center gap-1.5 mb-1">
                <BookOpen className="w-3.5 h-3.5 text-[#DC2626] shrink-0" aria-hidden="true" />
                <span>หน่วยกิตสะสม</span>
              </div>
              <div className="text-xl font-bold text-[#18181B] tabular-nums">
                {totalEarned}{' '}
                <span className="text-xs font-normal text-[#52525B]">/ {totalRequired} นก.</span>
              </div>
            </div>

            <div className={metricTileClasses}>
              <div className="text-xs font-medium text-[#52525B] flex items-center justify-center gap-1.5 mb-1">
                <Clock
                  className={`w-3.5 h-3.5 shrink-0 ${
                    remainingCredits > 0 ? 'text-[#B45309]' : 'text-[#047857]'
                  }`}
                  aria-hidden="true"
                />
                <span>หน่วยกิตคงเหลือ</span>
              </div>
              <div
                className={`text-xl font-bold tabular-nums ${
                  remainingCredits > 0 ? 'text-[#B45309]' : 'text-[#047857]'
                }`}
              >
                {remainingCredits} <span className="text-xs font-normal text-[#52525B]">นก.</span>
              </div>
            </div>

            <div className={metricTileClasses}>
              <div className="text-xs font-medium text-[#52525B] flex items-center justify-center gap-1.5 mb-1">
                <Award className="w-3.5 h-3.5 text-[#047857] shrink-0" aria-hidden="true" />
                <span>เกรดเฉลี่ยสะสม (GPA)</span>
              </div>
              <div className="text-xl font-bold text-[#18181B] tabular-nums">
                {cumulativeGPA > 0 ? cumulativeGPA.toFixed(2) : '-'}
              </div>
            </div>
          </div>

          {/* Clickable Status Shortcut Pills */}
          {hasShortcutPills && (
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1">
              {missingCount !== undefined && (
                <button
                  type="button"
                  onClick={() => onNavigateTab?.('missing')}
                  className={`group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer tabular-nums ${pillFocusClasses} ${
                    missingCount > 0
                      ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA] hover:bg-[#FEE2E2]'
                      : 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0] hover:bg-[#D1FAE5]'
                  }`}
                >
                  {missingCount > 0 ? (
                    <>
                      <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>วิชาบังคับที่ยังขาด {missingCount} วิชา</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>ผ่านวิชาบังคับครบแล้ว</span>
                    </>
                  )}
                  <ChevronRight
                    className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              )}

              {inProgressCount !== undefined && inProgressCount > 0 && (
                <button
                  type="button"
                  onClick={() => onNavigateTab?.('in_progress')}
                  className={`group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] hover:bg-[#FEF3C7] transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer tabular-nums ${pillFocusClasses}`}
                >
                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>กำลังเรียนเทอมนี้ {inProgressCount} วิชา</span>
                  <ChevronRight
                    className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Section: Circular Progress Ring */}
        <div className="flex flex-col items-center justify-center shrink-0">
          <div className="kt-ring-enter relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center">
            <svg
              className="w-full h-full -rotate-90 transform"
              viewBox="0 0 130 130"
              aria-hidden="true"
            >
              {/* Background Track */}
              <circle
                cx="65"
                cy="65"
                r={radius}
                className="stroke-[#EAE6E1] fill-none"
                strokeWidth="10"
              />
              {/* Progress Ring */}
              <circle
                cx="65"
                cy="65"
                r={radius}
                className={`fill-none transition-[stroke-dashoffset,stroke] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  effectiveEligible ? 'stroke-[#059669]' : 'stroke-[#DC2626]'
                }`}
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
              <span className="text-3xl font-extrabold text-[#18181B] tabular-nums tracking-tight">
                {percentage}%
              </span>
              <span className="text-[11px] text-[#52525B] font-medium mt-0.5">
                ความคืบหน้ารวม
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Optional Embedded Alternative Study Track Switcher (M5 Integrated Mode) */}
      {currentPath && onSelectPath && (
        <div className="mt-6 pt-5 border-t border-[#EAE6E1]">
          <PathSelectorView
            currentPath={currentPath}
            onSelectPath={onSelectPath}
            curriculumId={curriculumId}
            layout="grid"
            embedded
          />
        </div>
      )}
    </section>
  );
};
