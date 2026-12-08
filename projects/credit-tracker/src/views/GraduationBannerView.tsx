import React from 'react';
import { GraduationCap, CheckCircle2, AlertTriangle, BookOpen, Clock } from 'lucide-react';

export interface GraduationBannerViewProps {
  isEligible: boolean;
  totalEarned: number;
  totalRequired: number;
  missingCount: number;
  curriculumName?: string;
}

const eligibleBannerClasses =
  'bg-[#E8F3EC] border border-[#B4D6C2] rounded-3xl p-5 sm:p-6 md:p-8 shadow-xs';

const incompleteBannerClasses =
  'bg-[#FCFBF7] border border-[#E8D19A] rounded-3xl p-5 sm:p-6 md:p-8 shadow-xs';

export const GraduationBannerView: React.FC<GraduationBannerViewProps> = ({
  isEligible,
  totalEarned,
  totalRequired,
  missingCount,
  curriculumName,
}) => {
  const remainingCredits = Math.max(0, totalRequired - totalEarned);

  if (isEligible) {
    return (
      <section aria-label="สถานะเกณฑ์สำเร็จการศึกษา" className={eligibleBannerClasses}>
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
          <div className="w-14 h-14 rounded-2xl bg-[#FCFBF7] border border-[#B4D6C2] flex items-center justify-center text-[#1E6B52] shrink-0 shadow-xs">
            <GraduationCap className="w-8 h-8" aria-hidden="true" />
          </div>

          <div className="space-y-2 flex-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FCFBF7] text-[#1E6B52] border border-[#B4D6C2]">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              มีคุณสมบัติครบถ้วนตามเกณฑ์
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-[#23211C] tracking-tight break-words">
              ยินดีด้วย! คุณมีคุณสมบัติครบถ้วนตามเกณฑ์สำเร็จการศึกษา
            </h2>
            <p className="text-sm text-[#1E6B52] leading-relaxed max-w-2xl break-words">
              คุณได้สะสมหน่วยกิตครบถ้วนตามโครงสร้างหลักสูตร (
              <span className="font-semibold tabular-nums">
                {totalEarned} / {totalRequired}
              </span>{' '}
              หน่วยกิต) และผ่านรายวิชาบังคับครบทุกรายวิชาของ
              {curriculumName ? `หลักสูตร ${curriculumName}` : 'หลักสูตร'}
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="สถานะเกณฑ์สำเร็จการศึกษา" className={incompleteBannerClasses}>
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
        <div className="w-14 h-14 rounded-2xl bg-[#FBF3DF] border border-[#E8D19A] flex items-center justify-center text-[#8F5407] shrink-0">
          <AlertTriangle className="w-7 h-7" aria-hidden="true" />
        </div>

        <div className="space-y-2.5 flex-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FBF3DF] text-[#8F5407] border border-[#E8D19A]">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            ยังไม่ผ่านเกณฑ์สำเร็จการศึกษา
          </div>

          <h2 className="text-xl md:text-2xl font-bold text-[#23211C] tracking-tight break-words">
            ยังไม่ผ่านเกณฑ์สำเร็จการศึกษา
          </h2>

          <p className="text-sm text-[#575248] leading-relaxed max-w-2xl break-words">
            คุณยังต้องสะสมหน่วยกิตหรือลงทะเบียนเรียนวิชาบังคับให้ครบถ้วนตามโครงสร้างหลักสูตร{' '}
            <span className="font-semibold text-[#23211C] tabular-nums">{totalRequired}</span>{' '}
            หน่วยกิต
          </p>

          <div className="flex flex-wrap gap-2.5 pt-1 justify-center sm:justify-start">
            {remainingCredits > 0 && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8F5407] bg-[#FBF3DF] px-3 py-1.5 rounded-xl border border-[#E8D19A] tabular-nums">
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ขาดอีก {remainingCredits} หน่วยกิต (สะสมได้ {totalEarned} / {totalRequired})
              </span>
            )}
            {missingCount > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9E382E] bg-[#FAEDEB] px-3 py-1.5 rounded-xl border border-[#E5BEB9] tabular-nums">
                <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                มีวิชาบังคับที่ยังไม่ผ่าน {missingCount} วิชา
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E6B52] bg-[#E8F3EC] px-3 py-1.5 rounded-xl border border-[#B4D6C2]">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ผ่านวิชาบังคับครบทุกวิชาแล้ว
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
