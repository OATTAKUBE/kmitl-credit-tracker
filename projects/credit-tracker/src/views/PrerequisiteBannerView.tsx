import type React from 'react';
import { AlertTriangle } from 'lucide-react';
import type { PrerequisiteWarning } from '../models/types';
import { formatPrerequisiteCourseList } from './prerequisiteDisplay';

export interface PrerequisiteBannerViewProps {
  warnings: readonly PrerequisiteWarning[];
}

const bannerClasses =
  'kt-enter-panel bg-[#FBF3DF] border border-[#E8D19A] rounded-2xl p-4 sm:p-5 shadow-xs';

const iconTileClasses =
  'w-9 h-9 rounded-xl bg-[#FCFBF7] border border-[#E8D19A] text-[#8F5407] flex items-center justify-center shrink-0';

const codeChipClasses =
  'font-mono tabular-nums text-xs font-semibold text-[#8F5407] bg-[#FCFBF7] px-2 py-0.5 rounded-md border border-[#E8D19A]';

export const PrerequisiteBannerView: React.FC<PrerequisiteBannerViewProps> = ({ warnings }) => {
  if (warnings.length === 0) {
    return null;
  }

  return (
    <div
      role="status"
      aria-label="คำแนะนำวิชาบังคับก่อน"
      className={bannerClasses}
    >
      <div className="flex items-start gap-3.5 min-w-0">
        <div className={iconTileClasses}>
          <AlertTriangle className="w-5 h-5" aria-hidden="true" />
        </div>

        <div className="space-y-2 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-bold text-[#23211C]">
              คำแนะนำตรวจสอบวิชาบังคับก่อน (Advisory Prerequisite Check)
            </h2>
            <span className="text-[11px] font-semibold text-[#8F5407] bg-[#FCFBF7] border border-[#E8D19A] px-2.5 py-0.5 rounded-full">
              ไม่หักหน่วยกิตสะสม
            </span>
          </div>

          <p className="text-xs text-[#8F5407] leading-relaxed">
            พบรายวิชาที่มีข้อกำหนดวิชาบังคับก่อนตามมติสภาวิชาการ แต่ยังไม่พบผลสอบผ่านของวิชาบังคับก่อนในใบทรานสคริปต์:
          </p>

          <ul className="space-y-1.5">
            {warnings.map((warning) => (
              <li
                key={warning.courseCode}
                className="flex flex-wrap items-center gap-2 text-xs text-[#23211C] min-w-0"
              >
                <span className={codeChipClasses}>{warning.courseCode}</span>
                <span className="font-medium break-words">{warning.courseTitle}</span>
                <span className="text-[#8F5407] tabular-nums">
                  (
                  {warning.isCompleted ? 'ผ่านแล้ว' : 'กำลังศึกษา'} · ต้องผ่าน{' '}
                  {formatPrerequisiteCourseList(warning.missingPrerequisites)} ก่อน
                  {warning.note ? ` · ${warning.note}` : ''})
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
