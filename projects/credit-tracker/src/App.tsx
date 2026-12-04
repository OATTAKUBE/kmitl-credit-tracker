import type React from 'react';
import {
  GraduationCap,
  RotateCcw,
  ShieldCheck,
  Code2,
  BookCheck,
} from 'lucide-react';
import { useCreditTrackerController } from './controllers/useCreditTrackerController';
import { AVAILABLE_CURRICULUMS, getCurriculum } from './models/curriculum';
import type { CurriculumId } from './models/types';
import {
  UploadView,
  StudentSummaryView,
  PathSelectorView,
  CategoryGridView,
  MissingCoursesView,
  InProgressView,
  GraduationBannerView,
} from './views';

const shellWrapperClasses =
  'min-h-screen bg-[#FAF9F7] text-[#18181B] flex flex-col antialiased selection:bg-[#FEF2F2] selection:text-[#B91C1C]';

const headerBarClasses =
  'sticky top-0 z-40 w-full border-b border-[#EAE6E1] bg-white/90 backdrop-blur-md';

const headerInnerClasses =
  'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-16 py-2.5 sm:py-0 sm:h-16 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-4';

const brandMarkClasses =
  'w-10 h-10 rounded-xl bg-[#DC2626] text-white shadow-sm flex items-center justify-center shrink-0';

const curriculumBadgeClasses =
  'text-[11px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] tabular-nums';

const selectContainerClasses =
  'flex items-center gap-2 bg-[#FFFFFF] border border-[#EAE6E1] px-3 py-1.5 rounded-xl shadow-xs min-w-0 flex-1 sm:flex-initial focus-within:ring-2 focus-within:ring-[#DC2626]/20 focus-within:border-[#DC2626] transition-colors';

const selectControlClasses =
  'w-full min-w-0 truncate bg-transparent text-xs font-medium text-[#18181B] tabular-nums cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] rounded pr-1';

const resetButtonClasses =
  'inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[#18181B] hover:text-[#B91C1C] bg-[#FFFFFF] hover:bg-[#FEF2F2] border border-[#EAE6E1] hover:border-[#FECACA] rounded-xl transition-colors cursor-pointer shadow-xs focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:outline-none shrink-0';

const footerClasses =
  'border-t border-[#EAE6E1] bg-[#FFFFFF] py-6 text-xs text-[#52525B]';

export const App: React.FC = () => {
  const {
    auditResult,
    isProcessing,
    error,
    currentPath,
    currentCurriculum,
    hasLoadedData,
    handleFileUpload,
    handlePathChange,
    handleCurriculumChange,
    handleReset,
  } = useCreditTrackerController();

  const curriculumDef = getCurriculum(currentCurriculum);
  const activeCurriculum = curriculumDef.metadata;

  return (
    <div className={shellWrapperClasses}>
      {/* Top Navigation Bar */}
      <header className={headerBarClasses}>
        <div className={headerInnerClasses}>
          {/* Logo & Branding */}
          <div className="flex items-center gap-3 min-w-0">
            <div className={brandMarkClasses}>
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#18181B]">
                  KMITL Credit Tracker
                </h1>
                <span className={curriculumBadgeClasses}>
                  {activeCurriculum.badgeLabel}
                </span>
              </div>
              <p className="text-xs text-[#52525B] hidden sm:block truncate">
                ระบบตรวจสอบหน่วยกิตตาม {activeCurriculum.nameTH}
              </p>
            </div>
          </div>

          {/* Header Actions: Curriculum Selector & Reset Button */}
          <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-2 sm:gap-3 min-w-0">
            {/* Curriculum Selector Dropdown */}
            <div className={selectContainerClasses}>
              <BookCheck className="w-4 h-4 text-[#DC2626] shrink-0 hidden sm:block" aria-hidden="true" />
              <label htmlFor="curriculum-select" className="sr-only">
                เลือกหลักสูตรการศึกษา
              </label>
              <select
                id="curriculum-select"
                aria-label="เลือกหลักสูตรการศึกษา"
                value={currentCurriculum}
                onChange={(e) => handleCurriculumChange(e.target.value as CurriculumId)}
                className={selectControlClasses}
              >
                {AVAILABLE_CURRICULUMS.map((curr) => (
                  <option key={curr.id} value={curr.id} className="bg-[#FFFFFF] text-[#18181B] py-1">
                    {curr.nameTH} ({curr.totalRequired} นก.)
                  </option>
                ))}
              </select>
            </div>

            {hasLoadedData && (
              <button
                type="button"
                onClick={handleReset}
                className={resetButtonClasses}
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">รีเซ็ต / อัปโหลดใหม่</span>
                <span className="sm:hidden">รีเซ็ต</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!auditResult ? (
          <div className="max-w-2xl mx-auto my-6 sm:my-10">
            <UploadView
              onFileUpload={handleFileUpload}
              isProcessing={isProcessing}
              error={error}
            />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Graduation Eligibility Status Banner */}
            <GraduationBannerView
              isEligible={auditResult.isEligibleToGraduate}
              totalEarned={auditResult.totalEarned}
              totalRequired={auditResult.totalRequired}
              missingCount={auditResult.missingMandatory.length}
              curriculumName={activeCurriculum.nameTH}
            />

            {/* Student Profile & Plan Track Selection (Side-by-side) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 flex flex-col">
                <StudentSummaryView
                  studentInfo={auditResult.studentInfo}
                  totalEarned={auditResult.totalEarned}
                  totalRequired={auditResult.totalRequired}
                  cumulativeGPA={auditResult.cumulativeGPA}
                  curriculumName={activeCurriculum.nameTH}
                />
              </div>
              <div className="lg:col-span-5 flex flex-col">
                <PathSelectorView
                  currentPath={currentPath}
                  onSelectPath={handlePathChange}
                  curriculumId={currentCurriculum}
                />
              </div>
            </div>

            {/* Full-width Category Progress Grid (Adapts to Active Curriculum Categories) */}
            <CategoryGridView
              categories={auditResult.categories}
              orderedCategoryIds={auditResult.orderedCategoryIds}
            />

            {/* Missing and In-Progress Courses */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <MissingCoursesView
                missing={auditResult.missingMandatory}
                curriculumName={activeCurriculum.nameTH}
                categoryLabels={Object.fromEntries(
                  Object.entries(curriculumDef.requirements).map(([k, v]) => [
                    k,
                    v.shortNameTH || v.nameTH,
                  ])
                )}
                inProgressCourseCodes={new Set(auditResult.inProgressCourses.map((c) => c.code))}
              />
              <InProgressView courses={auditResult.inProgressCourses} />
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className={footerClasses}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-2 text-[#52525B]">
            <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0" aria-hidden="true" />
            <span>
              ข้อมูลทรานสคริปต์ของคุณถูกประมวลผลบนเบราว์เซอร์ภายในเครื่อง 100% ไม่มีการบันทึกหรือส่งข้อมูลไปยังเซิร์ฟเวอร์ภายนอก
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[#71717A] tabular-nums">
            <Code2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>KMITL Science Multi-Curriculum Model ({activeCurriculum.badgeLabel})</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
