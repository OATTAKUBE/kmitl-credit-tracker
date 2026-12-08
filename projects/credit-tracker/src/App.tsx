import type React from 'react';
import { useMemo, useState } from 'react';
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
  CategoryGridView,
  MissingCoursesView,
  InProgressView,
  AuditWorkspaceTabsView,
  PrerequisiteBannerView,
  type AuditTabId,
} from './views';

const shellWrapperClasses =
  'min-h-screen bg-[#F5F2EB] text-[#23211C] flex flex-col antialiased selection:bg-[#EAF2ED] selection:text-[#21513C]';

const headerBarClasses =
  'sticky top-0 z-40 w-full border-b border-[#E2DDD0] bg-[#FCFBF7]/95 backdrop-blur-md';

const headerInnerClasses =
  'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-15 py-2.5 sm:py-0 sm:h-15 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-4';

const brandMarkClasses =
  'w-9 h-9 rounded-xl bg-[#2D6A4F] text-[#FCFBF7] shadow-xs flex items-center justify-center shrink-0';

const curriculumBadgeClasses =
  'text-[11px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-[#EAF2ED] text-[#1E563F] border border-[#B8D4C3] tabular-nums';

const selectContainerClasses =
  'flex items-center gap-2 bg-[#F5F2EB] border border-[#E2DDD0] hover:border-[#CFC8B8] px-3 py-1.5 rounded-xl shadow-xs min-w-0 flex-1 sm:flex-initial focus-within:ring-2 focus-within:ring-[#2D6A4F]/25 focus-within:border-[#2D6A4F] transition-[border-color,box-shadow] duration-150';

const selectControlClasses =
  'w-full min-w-0 truncate bg-transparent text-xs font-medium text-[#23211C] tabular-nums cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] rounded pr-1';

const resetButtonClasses =
  'inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[#23211C] hover:text-[#1E563F] bg-[#FCFBF7] hover:bg-[#EAF2ED] border border-[#E2DDD0] hover:border-[#B8D4C3] rounded-xl transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer shadow-xs focus-visible:ring-2 focus-visible:ring-[#2D6A4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCFBF7] focus-visible:outline-none shrink-0';

const footerClasses =
  'border-t border-[#E2DDD0] bg-[#FCFBF7] py-5 text-xs text-[#575248]';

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

  const [activeTab, setActiveTab] = useState<AuditTabId>('categories');

  const curriculumDef = getCurriculum(currentCurriculum);
  const activeCurriculum = curriculumDef.metadata;

  const categoryLabels = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(curriculumDef.requirements).map(([k, v]) => [
          k,
          v.shortNameTH || v.nameTH,
        ])
      ),
    [curriculumDef]
  );

  const inProgressCourseCodes = useMemo(() => {
    const codes = new Set<string>();
    if (!auditResult) {
      return codes;
    }
    for (const course of auditResult.inProgressCourses) {
      const normalized = course.code.trim().toUpperCase();
      if (!normalized) continue;
      codes.add(normalized);
      const alias = curriculumDef.codeAliases[normalized];
      if (alias) {
        codes.add(alias);
      }
    }
    return codes;
  }, [auditResult, curriculumDef]);

  const handleResetWorkspace = () => {
    setActiveTab('categories');
    handleReset();
  };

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
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#23211C]">
                  KMITL Credit Tracker
                </h1>
                <span className={curriculumBadgeClasses}>
                  {activeCurriculum.badgeLabel}
                </span>
              </div>
              <p className="text-xs text-[#575248] hidden sm:block truncate">
                ระบบตรวจสอบหน่วยกิตตาม {activeCurriculum.nameTH}
              </p>
            </div>
          </div>

          {/* Header Actions: Curriculum Selector & Reset Button */}
          <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-2 sm:gap-3 min-w-0">
            {/* Curriculum Selector Dropdown */}
            <div className={selectContainerClasses}>
              <BookCheck className="w-4 h-4 text-[#2D6A4F] shrink-0 hidden sm:block" aria-hidden="true" />
              <label htmlFor="curriculum-select" className="sr-only">
                เลือกหลักสูตรการศึกษา
              </label>
              <select
                id="curriculum-select"
                value={currentCurriculum}
                onChange={(e) => handleCurriculumChange(e.target.value as CurriculumId)}
                className={selectControlClasses}
              >
                {AVAILABLE_CURRICULUMS.map((curr) => (
                  <option key={curr.id} value={curr.id} className="bg-[#FCFBF7] text-[#23211C] py-1">
                    {curr.nameTH} ({curr.totalRequired} นก.)
                  </option>
                ))}
              </select>
            </div>

            {hasLoadedData && (
              <button
                type="button"
                onClick={handleResetWorkspace}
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
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {!auditResult ? (
          <div className="kt-enter-surface max-w-2xl mx-auto my-6 sm:my-10">
            <UploadView
              onFileUpload={handleFileUpload}
              isProcessing={isProcessing}
              error={error}
            />
          </div>
        ) : (
          <div className="kt-enter-surface space-y-5 sm:space-y-6">
            {/* Consolidated Top Summary & Alternative Study Track Switcher */}
            <StudentSummaryView
              studentInfo={auditResult.studentInfo}
              totalEarned={auditResult.totalEarned}
              totalInProgress={auditResult.totalInProgress}
              totalRequired={auditResult.totalRequired}
              cumulativeGPA={auditResult.cumulativeGPA}
              curriculumName={activeCurriculum.nameTH}
              isEligible={auditResult.isEligibleToGraduate}
              missingCount={auditResult.missingMandatory.length}
              inProgressCount={auditResult.inProgressCourses.length}
              currentPath={currentPath}
              curriculumId={currentCurriculum}
              onSelectPath={handlePathChange}
              onNavigateTab={setActiveTab}
            />

            {/* Conditional Advisory Prerequisite Banner (only shown when warnings exist) */}
            <PrerequisiteBannerView warnings={auditResult.prerequisiteWarnings} />

            {/* Segmented Three-Tab Audit Workspace */}
            <AuditWorkspaceTabsView
              activeTab={activeTab}
              onTabChange={setActiveTab}
              missingCount={auditResult.missingMandatory.length}
              inProgressCount={auditResult.inProgressCourses.length}
              categoriesPanel={
                <CategoryGridView
                  categories={auditResult.categories}
                  orderedCategoryIds={auditResult.orderedCategoryIds}
                  curriculumId={currentCurriculum}
                />
              }
              missingPanel={
                <MissingCoursesView
                  missing={auditResult.missingMandatory}
                  curriculumName={activeCurriculum.nameTH}
                  categoryLabels={categoryLabels}
                  inProgressCourseCodes={inProgressCourseCodes}
                  prerequisiteStatuses={auditResult.prerequisiteStatuses}
                />
              }
              inProgressPanel={
                <InProgressView
                  courses={auditResult.inProgressCourses}
                  prerequisiteStatuses={auditResult.prerequisiteStatuses}
                  codeAliases={curriculumDef.codeAliases}
                />
              }
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className={footerClasses}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-2 text-[#575248]">
            <ShieldCheck className="w-4 h-4 text-[#1E6B52] shrink-0" aria-hidden="true" />
            <span>
              ข้อมูลทรานสคริปต์ของคุณถูกประมวลผลบนเบราว์เซอร์ภายในเครื่อง 100% ไม่มีการบันทึกหรือส่งข้อมูลไปยังเซิร์ฟเวอร์ภายนอก
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[#6C665A] tabular-nums">
            <Code2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>KMITL Science Multi-Curriculum Model ({activeCurriculum.badgeLabel})</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
