import type React from 'react';
import { useRef, useState } from 'react';
import type { ChangeEvent, DragEvent, KeyboardEvent } from 'react';
import {
  UploadCloud,
  AlertTriangle,
  Loader2,
  FileText,
  ShieldCheck,
  BookCheck,
  Columns2,
  HelpCircle,
  ChevronDown,
} from 'lucide-react';

export interface UploadViewProps {
  onFileUpload: (file: File) => void;
  isProcessing: boolean;
  error: string | null;
}

const dropzoneBaseClasses =
  'group/drop relative border-2 border-dashed rounded-3xl p-6 sm:p-10 text-center transition-[border-color,background-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] select-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F2EB] focus-visible:outline-none';

const dropzoneDragOverClasses =
  'cursor-pointer border-[#2D6A4F] bg-[#EAF2ED] shadow-md scale-[1.01]';

const dropzoneIdleClasses =
  'cursor-pointer border-[#CFC8B8] bg-[#FCFBF7] hover:border-[#2D6A4F]/70 hover:bg-[#EAF2ED]/40 shadow-xs';

const dropzoneProcessingClasses =
  'pointer-events-none cursor-wait border-[#E2DDD0] bg-[#EFECE3] shadow-xs';

const iconTileClasses =
  'w-16 h-16 rounded-2xl border flex items-center justify-center text-[#2D6A4F] transition-[transform,background-color,border-color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]';

const errorAlertClasses =
  'kt-expand-reveal bg-[#FAEDEB] border border-[#E5BEB9] text-[#9E382E] rounded-2xl p-4 flex items-start gap-3.5 shadow-xs';

const trustPillClasses =
  'inline-flex max-w-full items-center gap-1.5 text-left text-xs font-medium px-3 py-1.5 rounded-full border';

const guidePanelClasses =
  'bg-[#FCFBF7] border border-[#E2DDD0] rounded-2xl shadow-xs overflow-hidden';

const guideSummaryClasses =
  'list-none select-none flex items-center justify-between gap-3 px-4 py-3.5 text-xs sm:text-sm font-semibold text-[#23211C] cursor-pointer hover:bg-[#EFECE3]/60 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2D6A4F] [&::-webkit-details-marker]:hidden';

const stepBadgeClasses =
  'w-5 h-5 rounded-full bg-[#EAF2ED] border border-[#B8D4C3] text-[#1E563F] text-[11px] font-bold inline-flex items-center justify-center shrink-0 tabular-nums mt-0.5';

export const UploadView: React.FC<UploadViewProps> = ({
  onFileUpload,
  isProcessing,
  error,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isProcessing) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) {
      return;
    }
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (isProcessing) return;

    const file = e.dataTransfer?.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
      // Reset input value to allow uploading the same file again if needed
      e.target.value = '';
    }
  };

  const handleClickUploadZone = () => {
    if (!isProcessing && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleKeyDownZone = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClickUploadZone();
    }
  };

  const dropzoneStateClasses = isProcessing
    ? dropzoneProcessingClasses
    : isDragOver
      ? dropzoneDragOverClasses
      : dropzoneIdleClasses;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-5">
      {/* First-run context & reassurance signals */}
      <div className="text-center space-y-3">
        <p className="text-sm sm:text-base text-[#575248] max-w-xl mx-auto leading-relaxed">
          ตรวจสอบหน่วยกิตสะสม รายวิชาบังคับที่ยังขาด และแผนการศึกษาทางเลือกได้ทันทีจากไฟล์{' '}
          <span className="font-semibold text-[#23211C]">Unofficial Transcript (PDF)</span>
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span
            className={`${trustPillClasses} bg-[#E8F3EC] text-[#1E6B52] border-[#B4D6C2]`}
          >
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ประมวลผลบนเบราว์เซอร์ 100%
          </span>
          <span
            className={`${trustPillClasses} bg-[#EAF2ED] text-[#1E563F] border-[#B8D4C3] tabular-nums`}
          >
            <BookCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            วิทยาการคอมพิวเตอร์ (2564) · สถิติประยุกต์ฯ (2565)
          </span>
          <span
            className={`${trustPillClasses} bg-[#FCFBF7] text-[#575248] border-[#E2DDD0]`}
          >
            <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            รองรับไฟล์ 1 และ 2 คอลัมน์
          </span>
        </div>
      </div>

      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        accept=".pdf,application/pdf"
        className="hidden"
        disabled={isProcessing}
        aria-label="อัปโหลดไฟล์ใบทรานสคริปต์ PDF"
      />

      {/* Drag & Drop Zone */}
      <div
        role="button"
        tabIndex={0}
        aria-label="คลิกหรือลากไฟล์ใบทรานสคริปต์ PDF มาวางที่นี่เพื่ออัปโหลด"
        aria-disabled={isProcessing}
        aria-busy={isProcessing}
        onClick={handleClickUploadZone}
        onKeyDown={handleKeyDownZone}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`${dropzoneBaseClasses} ${dropzoneStateClasses}`}
      >
        <div className="pointer-events-none flex flex-col items-center justify-center space-y-4">
          <div
            className={`${iconTileClasses} ${
              isDragOver
                ? '-translate-y-1 scale-105 bg-[#DCECE2] border-[#2D6A4F]/50'
                : !isProcessing
                  ? 'bg-[#EAF2ED] border-[#B8D4C3] group-hover/drop:-translate-y-0.5'
                  : 'bg-[#EAF2ED] border-[#B8D4C3]'
            }`}
          >
            {isProcessing ? (
              <Loader2 className="w-8 h-8 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            ) : (
              <UploadCloud className="w-8 h-8" aria-hidden="true" />
            )}
          </div>

          <div className="space-y-1.5">
            <h2 className="text-lg font-semibold text-[#23211C]">
              {isProcessing
                ? 'กำลังประมวลผลไฟล์ใบทรานสคริปต์...'
                : 'ลากไฟล์ใบทรานสคริปต์ (PDF) มาวางที่นี่'}
            </h2>
            <p className="text-sm text-[#575248]">
              {isProcessing
                ? 'กรุณารอสักครู่ ระบบกำลังอ่านข้อมูลและวิเคราะห์หลักสูตร'
                : 'หรือคลิกเพื่อเลือกไฟล์ PDF จากอุปกรณ์ของคุณ'}
            </p>
          </div>

          <div className="pt-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-[#575248] bg-[#EFECE3] px-3 py-1.5 rounded-full border border-[#E2DDD0]">
              <FileText className="w-3.5 h-3.5 text-[#6C665A] shrink-0" aria-hidden="true" />
              รองรับไฟล์ใบทรานสคริปต์ฉบับไม่เป็นทางการ (PDF) จากสำนักทะเบียน KMITL
            </span>
          </div>
        </div>
      </div>

      {/* Error Alert Box */}
      {error && (
        <div role="alert" className={errorAlertClasses}>
          <AlertTriangle className="w-5 h-5 text-[#B44237] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1 flex-1">
            <p className="font-semibold text-sm text-[#9E382E]">เกิดข้อผิดพลาดในการอ่านไฟล์</p>
            <p className="text-xs sm:text-sm text-[#9E382E] leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {/* Optional Progressive How-To Disclosure */}
      <details className={`group ${guidePanelClasses}`}>
        <summary className={guideSummaryClasses}>
          <span className="inline-flex items-center gap-2 min-w-0">
            <HelpCircle className="w-4 h-4 text-[#2D6A4F] shrink-0" aria-hidden="true" />
            <span className="break-words">
              วิธีดาวน์โหลดไฟล์ Unofficial Transcript (PDF) จากสำนักทะเบียน สจล.
            </span>
          </span>
          <ChevronDown
            className="w-4 h-4 text-[#575248] shrink-0 transition-transform duration-200 group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>

        <div className="kt-details-body px-4 pb-4 pt-3 border-t border-[#E2DDD0] space-y-3 text-xs sm:text-sm text-[#575248]">
          <ol className="space-y-2.5">
            <li className="flex items-start gap-2.5">
              <span className={stepBadgeClasses}>1</span>
              <span>
                เข้าสู่ระบบบริการการศึกษา สจล. แล้วเลือกเมนู{' '}
                <strong className="font-semibold text-[#23211C]">
                  พิมพ์ใบรายงานผลการศึกษา (Unofficial Transcript)
                </strong>
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className={stepBadgeClasses}>2</span>
              <span>
                บันทึกหรือดาวน์โหลดเอกสารเป็นไฟล์{' '}
                <strong className="font-semibold text-[#23211C]">PDF</strong> ต้นฉบับ
                (ไม่ใช้ภาพแคปหน้าจอหรือไฟล์สแกน)
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className={stepBadgeClasses}>3</span>
              <span>
                ลากไฟล์ PDF มาวางในกรอบด้านบน — ระบบจะตรวจจับหลักสูตรและแยกวิชาตามหมวดให้อัตโนมัติ
              </span>
            </li>
          </ol>

          <p className="text-xs text-[#6C665A] pt-2 border-t border-[#E2DDD0]">
            หมายเหตุ: เครื่องมือนี้จัดทำขึ้นเพื่อช่วยตรวจสอบหน่วยกิตเบื้องต้น ไม่ใช่ระบบทางการของสำนักทะเบียน สจล.
          </p>
        </div>
      </details>
    </div>
  );
};
