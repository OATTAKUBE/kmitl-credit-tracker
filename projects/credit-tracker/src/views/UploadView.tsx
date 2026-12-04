import type React from 'react';
import { useRef, useState } from 'react';
import type { ChangeEvent, DragEvent, KeyboardEvent } from 'react';
import { UploadCloud, AlertTriangle, Loader2, FileText } from 'lucide-react';

export interface UploadViewProps {
  onFileUpload: (file: File) => void;
  isProcessing: boolean;
  error: string | null;
}

const dropzoneBaseClasses =
  'relative border-2 border-dashed rounded-3xl p-6 sm:p-10 text-center transition-all select-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F7] focus-visible:outline-none';

const dropzoneDragOverClasses =
  'cursor-pointer border-[#DC2626] bg-[#FEF2F2] shadow-md scale-[1.01]';

const dropzoneIdleClasses =
  'cursor-pointer border-[#EAE6E1] bg-[#FFFFFF] hover:border-[#DC2626]/70 hover:bg-[#FEF2F2]/40 shadow-sm';

const dropzoneProcessingClasses =
  'pointer-events-none cursor-wait border-[#EAE6E1] bg-[#FAF9F7] shadow-sm';

const iconTileClasses =
  'w-16 h-16 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center text-[#DC2626]';

const errorAlertClasses =
  'bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] rounded-2xl p-4 flex items-start gap-3.5 shadow-xs';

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
    <div className="w-full max-w-2xl mx-auto space-y-6">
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
          <div className={iconTileClasses}>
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
    </div>
  );
};
