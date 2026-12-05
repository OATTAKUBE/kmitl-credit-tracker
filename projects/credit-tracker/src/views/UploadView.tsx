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
  'group/drop relative border-2 border-dashed rounded-3xl p-6 sm:p-10 text-center transition-[border-color,background-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] select-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F7] focus-visible:outline-none';

const dropzoneDragOverClasses =
  'cursor-pointer border-[#DC2626] bg-[#FEF2F2] shadow-md scale-[1.01]';

const dropzoneIdleClasses =
  'cursor-pointer border-[#EAE6E1] bg-[#FFFFFF] hover:border-[#DC2626]/70 hover:bg-[#FEF2F2]/40 shadow-sm';

const dropzoneProcessingClasses =
  'pointer-events-none cursor-wait border-[#EAE6E1] bg-[#FAF9F7] shadow-sm';

const iconTileClasses =
  'w-16 h-16 rounded-2xl border flex items-center justify-center text-[#DC2626] transition-[transform,background-color,border-color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]';

const errorAlertClasses =
  'kt-expand-reveal bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] rounded-2xl p-4 flex items-start gap-3.5 shadow-xs';

const trustPillClasses =
  'inline-flex max-w-full items-center gap-1.5 text-left text-xs font-medium px-3 py-1.5 rounded-full border';

const guidePanelClasses =
  'bg-[#FFFFFF] border border-[#EAE6E1] rounded-2xl shadow-xs overflow-hidden';

const guideSummaryClasses =
  'list-none select-none flex items-center justify-between gap-3 px-4 py-3.5 text-xs sm:text-sm font-semibold text-[#18181B] cursor-pointer hover:bg-[#FAF9F7] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#DC2626] [&::-webkit-details-marker]:hidden';

const stepBadgeClasses =
  'w-5 h-5 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[11px] font-bold inline-flex items-center justify-center shrink-0 tabular-nums mt-0.5';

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
        <p className="text-sm sm:text-base text-[#52525B] max-w-xl mx-auto leading-relaxed">
          ตรวจสอบหน่วยกิตสะสม รายวิชาบังคับที่ยังขาด และแผนการศึกษาทางเลือกได้ทันทีจากไฟล์{' '}
          <span className="font-semibold text-[#18181B]">Unofficial Transcript (PDF)</span>
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span
            className={`${trustPillClasses} bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]`}
          >
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ประมวลผลบนเบราว์เซอร์ 100%
          </span>
          <span
            className={`${trustPillClasses} bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA] tabular-nums`}
          >
            <BookCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            วิทยาการคอมพิวเตอร์ (2564) · สถิติประยุกต์ฯ (2565)
          </span>
          <span
            className={`${trustPillClasses} bg-[#FFFFFF] text-[#52525B] border-[#EAE6E1]`}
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
                ? '-translate-y-1 scale-105 bg-[#FEE2E2] border-[#DC2626]/50'
                : !isProcessing
                  ? 'bg-[#FEF2F2] border-[#FECACA] group-hover/drop:-translate-y-0.5'
                  : 'bg-[#FEF2F2] border-[#FECACA]'
            }`}
          >
            {isProcessing ? (
              <Loader2 className="w-8 h-8 animate-spin" aria-hidden="true" />
            ) : (
              <UploadCloud className="w-8 h-8" aria-hidden="true" />
            )}
          </div>

          <div className="space-y-1.5">
            <h2 className="text-lg font-semibold text-[#18181B]">
              {isProcessing
                ? 'กำลังประมวลผลไฟล์ใบทรานสคริปต์...'
                : 'ลากไฟล์ใบทรานสคริปต์ (PDF) มาวางที่นี่'}
            </h2>
            <p className="text-sm text-[#52525B]">
              {isProcessing
                ? 'กรุณารอสักครู่ ระบบกำลังอ่านข้อมูลและวิเคราะห์หลักสูตร'
                : 'หรือคลิกเพื่อเลือกไฟล์ PDF จากอุปกรณ์ของคุณ'}
            </p>
          </div>

          <div className="pt-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-[#52525B] bg-[#FAF9F7] px-3 py-1.5 rounded-full border border-[#EAE6E1]">
              <FileText className="w-3.5 h-3.5 text-[#71717A] shrink-0" aria-hidden="true" />
              รองรับไฟล์ใบทรานสคริปต์ฉบับไม่เป็นทางการ (PDF) จากสำนักทะเบียน KMITL
            </span>
          </div>
        </div>
      </div>

      {/* Error Alert Box */}
      {error && (
        <div role="alert" className={errorAlertClasses}>
          <AlertTriangle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1 flex-1">
            <p className="font-semibold text-sm text-[#B91C1C]">เกิดข้อผิดพลาดในการอ่านไฟล์</p>
            <p className="text-xs sm:text-sm text-[#B91C1C] leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {/* Optional Progressive How-To Disclosure */}
      <details className={`group ${guidePanelClasses}`}>
        <summary className={guideSummaryClasses}>
          <span className="inline-flex items-center gap-2 min-w-0">
            <HelpCircle className="w-4 h-4 text-[#DC2626] shrink-0" aria-hidden="true" />
            <span className="break-words">
              วิธีดาวน์โหลดไฟล์ Unofficial Transcript (PDF) จากสำนักทะเบียน สจล.
            </span>
          </span>
          <ChevronDown
            className="w-4 h-4 text-[#52525B] shrink-0 transition-transform duration-200 group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>

        <div className="kt-details-body px-4 pb-4 pt-3 border-t border-[#EAE6E1] space-y-3 text-xs sm:text-sm text-[#52525B]">
          <ol className="space-y-2.5">
            <li className="flex items-start gap-2.5">
              <span className={stepBadgeClasses}>1</span>
              <span>
                เข้าสู่ระบบบริการการศึกษา สจล. แล้วเลือกเมนู{' '}
                <strong className="font-semibold text-[#18181B]">
                  พิมพ์ใบรายงานผลการศึกษา (Unofficial Transcript)
                </strong>
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className={stepBadgeClasses}>2</span>
              <span>
                บันทึกหรือดาวน์โหลดเอกสารเป็นไฟล์{' '}
                <strong className="font-semibold text-[#18181B]">PDF</strong> ต้นฉบับ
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

          <p className="text-xs text-[#71717A] pt-2 border-t border-[#EAE6E1]">
            หมายเหตุ: เครื่องมือนี้จัดทำขึ้นเพื่อช่วยตรวจสอบหน่วยกิตเบื้องต้น ไม่ใช่ระบบทางการของสำนักทะเบียน สจล.
          </p>
        </div>
      </details>
    </div>
  );
};
