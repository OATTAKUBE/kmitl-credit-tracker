import React, { useEffect, useRef, useState } from 'react';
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
  totalInProgress?: number;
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

function useAnimatedNumber(target: number, durationMs = 360): number {
  const [displayValue, setDisplayValue] = useState(target);
  const previousRef = useRef(target);

  useEffect(() => {
    const startValue = previousRef.current;
    if (startValue === target) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof requestAnimationFrame !== 'function') {
      previousRef.current = target;
      setDisplayValue(target);
      return;
    }

    let frameId = 0;
    let startTime: number | null = null;

    const tick = (timestamp: number) => {
      if (startTime === null) {
        startTime = timestamp;
      }
      const progress = Math.min(1, (timestamp - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextValue = Math.round(startValue + (target - startValue) * eased);
      setDisplayValue(nextValue);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        previousRef.current = target;
        setDisplayValue(target);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      previousRef.current = target;
    };
  }, [target, durationMs]);

  return displayValue;
}

const summaryCardClasses =
  'bg-[#FCFBF7] border border-[#E2DDD0] rounded-3xl p-5 sm:p-6 shadow-xs';

const metricTileClasses =
  'bg-[#EFECE3] border border-[#E2DDD0] rounded-2xl p-3 text-center';

const pillFocusClasses =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCFBF7]';

export const StudentSummaryView: React.FC<StudentSummaryViewProps> = ({
  studentInfo,
  totalEarned,
  totalInProgress,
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
  const inProgressCredits = Math.max(0, totalInProgress ?? 0);
  const totalStudied = totalEarned + inProgressCredits;

  const percentage = Math.min(
    100,
    totalRequired > 0 ? Math.round((totalEarned / totalRequired) * 100) : 0
  );

  const remainingCredits = Math.max(0, totalRequired - totalEarned);
  const remainingAfterInProgress = Math.max(0, totalRequired - totalStudied);
  const isComplete = totalRequired > 0 && totalEarned >= totalRequired;
  const effectiveEligible = isEligible ?? (isComplete && (missingCount ?? 0) === 0);

  const animatedEarned = useAnimatedNumber(totalEarned);
  const animatedInProgress = useAnimatedNumber(inProgressCredits);
  const animatedStudied = useAnimatedNumber(totalStudied);
  const animatedRemaining = useAnimatedNumber(remainingCredits);
  const animatedRemainingAfter = useAnimatedNumber(remainingAfterInProgress);
  const animatedPercentage = useAnimatedNumber(percentage);

  // Circular progress calculations
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const earnedRatio = totalRequired > 0 ? Math.min(1, Math.max(0, totalEarned / totalRequired)) : 0;
  const inProgressRatio =
    totalRequired > 0
      ? Math.min(1 - earnedRatio, Math.max(0, inProgressCredits / totalRequired))
      : 0;
  const strokeDashoffset = circumference - earnedRatio * circumference;
  const inProgressStrokeDashoffset =
    circumference - (earnedRatio + inProgressRatio) * circumference;

  const hasShortcutPills =
    missingCount !== undefined || (inProgressCount !== undefined && inProgressCount > 0);

  const hasEmbeddedPath = Boolean(currentPath && onSelectPath);
  const horizonBarWidthPct = `${Math.round(earnedRatio * 100)}%`;
  const horizonIpWidthPct = `${Math.round(inProgressRatio * 100)}%`;

  return (
    <section aria-label="สรุปข้อมูลนักศึกษาและความคืบหน้า" className={summaryCardClasses}>
      <div
        className={
          hasEmbeddedPath
            ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch'
            : 'flex flex-col gap-5'
        }
      >
        {/* Left Notebook Zone: Identity + Progress Gauge + Credit Horizon + 4 Metrics + Quick Jumps */}
        <div
          className={`space-y-4 min-w-0 ${
            hasEmbeddedPath ? 'lg:col-span-8 flex flex-col justify-between' : 'w-full'
          }`}
        >
          {/* Status Pills */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <div className="inline-flex max-w-full min-w-0 items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#EAF2ED] text-[#1E563F] border border-[#B8D4C3]">
              <GraduationCap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="min-w-0 break-words">
                {curriculumName || 'หลักสูตรวิทยาศาสตรบัณฑิต วท.บ.'}
              </span>
            </div>

            {isEligible !== undefined && (
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                  isEligible
                    ? 'bg-[#E8F3EC] text-[#1E6B52] border-[#B4D6C2]'
                    : 'bg-[#FBF3DF] text-[#8F5407] border-[#E8D19A]'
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

          {/* Identity + Compact Circular Progress Ring */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="min-w-0 flex-1 text-center sm:text-left">
              <h2 className="text-xl sm:text-2xl font-bold text-[#23211C] tracking-tight flex items-center justify-center sm:justify-start gap-2.5 min-w-0 break-words">
                <User className="w-5 h-5 text-[#2D6A4F] shrink-0 hidden sm:inline" aria-hidden="true" />
                <span className="min-w-0 break-words">{studentInfo.name || 'ไม่ระบุชื่อนักศึกษา'}</span>
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1.5 text-sm text-[#575248]">
                <span className="font-mono tabular-nums text-xs font-medium text-[#23211C] bg-[#EFECE3] px-2.5 py-0.5 rounded-lg border border-[#E2DDD0]">
                  รหัสนักศึกษา: {studentInfo.studentId || '-'}
                </span>
                <span className="break-words">
                  {studentInfo.program || curriculumName || 'คณะวิทยาศาสตร์'}
                </span>
              </div>
            </div>

            {/* Compact Progress Gauge */}
            <div className="flex flex-col items-center justify-center shrink-0">
              <div className="kt-ring-enter relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center">
                <svg
                  className="w-full h-full -rotate-90 transform"
                  viewBox="0 0 130 130"
                  aria-hidden="true"
                >
                  <circle
                    cx="65"
                    cy="65"
                    r={radius}
                    className="stroke-[#E2DDD0] fill-none"
                    strokeWidth="10"
                  />
                  {inProgressRatio > 0 && (
                    <circle
                      cx="65"
                      cy="65"
                      r={radius}
                      className="fill-none stroke-[#C47F17] transition-[stroke-dashoffset,stroke] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      strokeWidth="10"
                      strokeDasharray={circumference}
                      strokeDashoffset={inProgressStrokeDashoffset}
                      strokeLinecap="round"
                    />
                  )}
                  <circle
                    cx="65"
                    cy="65"
                    r={radius}
                    className={`fill-none transition-[stroke-dashoffset,stroke] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      effectiveEligible ? 'stroke-[#1E6B52]' : 'stroke-[#2D6A4F]'
                    }`}
                    strokeWidth="10"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
                  <span className="text-2xl font-extrabold text-[#23211C] tabular-nums tracking-tight">
                    {animatedPercentage}%
                  </span>
                  <span className="text-[11px] text-[#575248] font-medium">
                    ความคืบหน้ารวม
                  </span>
                </div>
              </div>

              {inProgressCredits > 0 && (
                <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[11px] font-medium text-[#575248] tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        effectiveEligible ? 'bg-[#1E6B52]' : 'bg-[#2D6A4F]'
                      }`}
                      aria-hidden="true"
                    />
                    ผ่าน {animatedPercentage}%
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#C47F17] shrink-0" aria-hidden="true" />
                    เรียน +{animatedInProgress} นก.
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Credit Horizon Proportional Strip */}
          <div className="space-y-1.5">
            <div
              className="w-full h-2.5 rounded-full bg-[#EFECE3] border border-[#E2DDD0] overflow-hidden flex"
              aria-hidden="true"
            >
              <div
                className={`kt-bar-fill h-full transition-[width,background-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  effectiveEligible ? 'bg-[#1E6B52]' : 'bg-[#2D6A4F]'
                }`}
                style={{ width: horizonBarWidthPct }}
              />
              {inProgressRatio > 0 && (
                <div
                  className="kt-bar-fill h-full bg-[#C47F17] transition-[width,background-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ width: horizonIpWidthPct }}
                />
              )}
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className={metricTileClasses}>
              <div className="text-xs font-medium text-[#575248] flex items-center justify-center gap-1.5 mb-1">
                <BookOpen className="w-3.5 h-3.5 text-[#2D6A4F] shrink-0" aria-hidden="true" />
                <span>เรียนผ่านแล้ว (สะสม)</span>
              </div>
              <div className="text-lg sm:text-xl font-bold text-[#1E563F] tabular-nums">
                {animatedEarned}{' '}
                <span className="text-xs font-normal text-[#575248]">/ {totalRequired} นก.</span>
              </div>
            </div>

            <div className={metricTileClasses}>
              <div className="text-xs font-medium text-[#575248] flex items-center justify-center gap-1.5 mb-1">
                <Clock
                  className={`w-3.5 h-3.5 shrink-0 ${
                    inProgressCredits > 0 ? 'text-[#8F5407]' : 'text-[#575248]'
                  }`}
                  aria-hidden="true"
                />
                <span>กำลังเรียนเทอมนี้</span>
              </div>
              <div className="text-lg sm:text-xl font-bold tabular-nums">
                <span className={inProgressCredits > 0 ? 'text-[#8F5407]' : 'text-[#575248]'}>
                  {animatedInProgress} นก.
                </span>
              </div>
              {inProgressCredits > 0 && (
                <div className="mt-0.5 text-[11px] font-medium text-[#575248] tabular-nums">
                  รวมลงเรียน {animatedStudied} จาก {totalRequired} นก.
                </div>
              )}
            </div>

            <div className={metricTileClasses}>
              <div className="text-xs font-medium text-[#575248] flex items-center justify-center gap-1.5 mb-1">
                <Clock
                  className={`w-3.5 h-3.5 shrink-0 ${
                    remainingCredits > 0 ? 'text-[#8F5407]' : 'text-[#1E6B52]'
                  }`}
                  aria-hidden="true"
                />
                <span>หน่วยกิตที่ยังขาด</span>
              </div>
              <div
                className={`text-lg sm:text-xl font-bold tabular-nums ${
                  remainingCredits > 0 ? 'text-[#8F5407]' : 'text-[#1E6B52]'
                }`}
              >
                {animatedRemaining} <span className="text-xs font-normal text-[#575248]">นก.</span>
              </div>
              {inProgressCredits > 0 && remainingCredits > 0 && (
                <div className="mt-0.5 text-[11px] font-medium text-[#575248] tabular-nums">
                  {remainingAfterInProgress > 0
                    ? `หากผ่านเทอมนี้เหลือ ${animatedRemainingAfter} นก.`
                    : 'ครบเกณฑ์เมื่อผ่านเทอมนี้'}
                </div>
              )}
            </div>

            <div className={metricTileClasses}>
              <div className="text-xs font-medium text-[#575248] flex items-center justify-center gap-1.5 mb-1">
                <Award className="w-3.5 h-3.5 text-[#1E6B52] shrink-0" aria-hidden="true" />
                <span>เกรดเฉลี่ยสะสม (GPA)</span>
              </div>
              <div className="text-lg sm:text-xl font-bold text-[#23211C] tabular-nums">
                {cumulativeGPA > 0 ? cumulativeGPA.toFixed(2) : '-'}
              </div>
            </div>
          </div>

          {/* Clickable Status Shortcut Pills */}
          {hasShortcutPills && (
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5">
              {missingCount !== undefined && (
                <button
                  type="button"
                  onClick={() => onNavigateTab?.('missing')}
                  className={`group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer tabular-nums ${pillFocusClasses} ${
                    missingCount > 0
                      ? 'bg-[#FAEDEB] text-[#9E382E] border-[#E5BEB9] hover:bg-[#F5DFDC]'
                      : 'bg-[#E8F3EC] text-[#1E6B52] border-[#B4D6C2] hover:bg-[#D7EBDF]'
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
                  className={`group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#FBF3DF] text-[#8F5407] border border-[#E8D19A] hover:bg-[#F5E7C4] transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer tabular-nums ${pillFocusClasses}`}
                >
                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {inProgressCredits > 0
                      ? `กำลังเรียนเทอมนี้ ${inProgressCount} วิชา (${inProgressCredits} นก.)`
                      : `กำลังเรียนเทอมนี้ ${inProgressCount} วิชา`}
                  </span>
                  <ChevronRight
                    className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Notebook Zone: Integrated Alternative Study Track Switcher */}
        {currentPath && onSelectPath && (
          <div className="lg:col-span-4 lg:border-l lg:border-[#E2DDD0] lg:pl-6 pt-5 border-t border-[#E2DDD0] lg:pt-0 lg:border-t-0 flex flex-col justify-center">
            <PathSelectorView
              currentPath={currentPath}
              onSelectPath={onSelectPath}
              curriculumId={curriculumId}
              layout="stack"
              embedded
            />
          </div>
        )}
      </div>
    </section>
  );
};
