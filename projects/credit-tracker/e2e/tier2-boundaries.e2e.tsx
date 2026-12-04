import { describe, it, expect, beforeEach, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import * as pdfExtractorModule from '../src/controllers/pdfExtractor';
import {
  AUDIT_STORAGE_KEY,
  CS_ALIAS_DEDUP_OVERFLOW_CAP_TEXT,
  CS_ALL_MANDATORY_ONLY_TEXT,
  CS_ELIGIBLE_COOP_TEXT,
  CS_MANDATORY_DONE_WITH_INPROGRESS_GE_TEXT,
  CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT,
  CS_THAI_NAME_S_GRADE_ONLY_TEXT,
  NON_TRANSCRIPT_TEXT,
  STAT_ELIGIBLE_COOP_TEXT,
  STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT,
  createNonPdfFile,
  createStoredCsState,
  createStoredStatState,
  createSyntheticPdfFile,
} from './fixtures/syntheticTranscripts';
import {
  clickReset,
  clickSummaryShortcutPill,
  dropFileOnDropzone,
  expectTabBadgeCount,
  getActiveTabpanel,
  getCurriculumSelect,
  getDropzone,
  getTrackRadios,
  getVisibleCategoryCards,
  getWorkspaceTabs,
  querySummaryShortcutPill,
  readAuditStorageRaw,
  renderApp,
  seedAuditStorage,
  selectCurriculum,
  selectMajorGroupFilter,
  selectTrack,
  selectWorkspaceTab,
  setViewportWidth,
  toggleCategoryExpansion,
  uploadFileViaInput,
} from './helpers/e2eActions';

const DARK_SURFACE_TOKENS =
  /(?:bg-slate-900|bg-slate-950|bg-slate-800|bg-indigo-|bg-emerald-950|bg-amber-950|bg-\[#0b0f19\])/;

vi.mock('../src/controllers/pdfExtractor', () => ({
  extractTextFromPdf: vi.fn(),
}));

describe('Tier 2 — E2E Boundary & Corner Cases', () => {
  const extractMock = vi.mocked(pdfExtractorModule.extractTextFromPdf);

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('Upload, Validation & Async Extraction Boundaries', () => {
    it('rejects non-PDF file via file input with exact Thai error message', () => {
      renderApp();
      uploadFileViaInput(createNonPdfFile('notes.txt', 'text/plain'));

      const alert = screen.getByRole('alert');
      expect(alert.textContent).toContain('กรุณาอัปโหลดไฟล์ PDF เท่านั้น');
      expect(extractMock).not.toHaveBeenCalled();
    });

    it('rejects non-PDF file via drag-and-drop with exact Thai error message', () => {
      renderApp();
      dropFileOnDropzone(createNonPdfFile('image.png', 'image/png'));

      const alert = screen.getByRole('alert');
      expect(alert.textContent).toContain('กรุณาอัปโหลดไฟล์ PDF เท่านั้น');
      expect(extractMock).not.toHaveBeenCalled();
    });

    it('accepts uppercase .PDF filename even when MIME type is empty string', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();

      const upperCasePdf = new File(['%PDF-1.4'], 'TRANSCRIPT.PDF', { type: '' });
      uploadFileViaInput(upperCasePdf);

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });
    });

    it('rejects valid PDF lacking KMITL transcript markers (NON_TRANSCRIPT_TEXT)', async () => {
      extractMock.mockResolvedValueOnce(NON_TRANSCRIPT_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('random.pdf'));

      await waitFor(() => {
        expect(screen.getByRole('alert').textContent).toContain(
          'ไม่พบข้อมูลทรานสคริปต์ KMITL ที่ถูกต้องในไฟล์นี้ กรุณาตรวจสอบไฟล์อีกครั้ง'
        );
      });
    });

    it('rejects valid PDF returning empty extracted text string', async () => {
      extractMock.mockResolvedValueOnce('   ');
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('blank.pdf'));

      await waitFor(() => {
        expect(screen.getByRole('alert').textContent).toContain(
          'ไม่พบข้อมูลทรานสคริปต์ KMITL ที่ถูกต้องในไฟล์นี้ กรุณาตรวจสอบไฟล์อีกครั้ง'
        );
      });
    });

    it('handles PDF extraction rejection with processing error message', async () => {
      extractMock.mockRejectedValueOnce(new Error('Corrupted PDF stream'));
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('corrupt.pdf'));

      await waitFor(() => {
        expect(screen.getByRole('alert').textContent).toContain(
          'เกิดข้อผิดพลาดในการประมวลผลไฟล์ กรุณาลองใหม่อีกครั้ง'
        );
      });
    });

    it('shows loading spinner and aria-busy while async PDF parse is pending, then resolves', async () => {
      let resolvePromise: (value: string) => void = () => {};
      const pendingPromise = new Promise<string>((resolve) => {
        resolvePromise = resolve;
      });
      extractMock.mockReturnValueOnce(pendingPromise);

      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('slow.pdf'));

      await waitFor(() => {
        const dropzone = getDropzone();
        expect(dropzone.getAttribute('aria-busy')).toBe('true');
        expect(dropzone.getAttribute('aria-disabled')).toBe('true');
      });
      expect(screen.getByText('กำลังประมวลผลไฟล์ใบทรานสคริปต์...')).toBeTruthy();

      resolvePromise(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });
    });

    it('ignores additional drop events while PDF extraction is actively processing', async () => {
      let resolvePromise: (value: string) => void = () => {};
      extractMock.mockReturnValueOnce(
        new Promise<string>((resolve) => {
          resolvePromise = resolve;
        })
      );

      renderApp();
      dropFileOnDropzone(createSyntheticPdfFile('first.pdf'));

      await waitFor(() => {
        expect(getDropzone().getAttribute('aria-busy')).toBe('true');
      });

      dropFileOnDropzone(createSyntheticPdfFile('second.pdf'));
      expect(extractMock).toHaveBeenCalledTimes(1);

      resolvePromise(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });
    });

    it('clears prior error alert when a subsequent valid PDF upload succeeds', async () => {
      renderApp();
      uploadFileViaInput(createNonPdfFile('bad.docx'));
      expect(screen.getByRole('alert')).toBeTruthy();

      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      uploadFileViaInput(createSyntheticPdfFile('good.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });
      expect(screen.queryByRole('alert')).toBeNull();
    });
  });

  describe('LocalStorage & Legacy Payload Boundaries', () => {
    it('renders Upload screen cleanly when localStorage is empty', () => {
      renderApp();
      expect(screen.getByText('ลากไฟล์ใบทรานสคริปต์ (PDF) มาวางที่นี่')).toBeTruthy();
      expect(readAuditStorageRaw()).toBeNull();
    });

    it('falls back to Upload screen without crashing when localStorage has malformed JSON', () => {
      seedAuditStorage('{not-valid-json');
      renderApp();
      expect(screen.getByText('ลากไฟล์ใบทรานสคริปต์ (PDF) มาวางที่นี่')).toBeTruthy();
    });

    it('falls back to Upload screen when cached JSON lacks studentId', () => {
      seedAuditStorage(
        JSON.stringify({
          studentInfo: { name: 'No ID', studentId: '', degree: '', program: '' },
          courses: [],
          path: 'special_problem',
        })
      );
      renderApp();
      expect(screen.getByText('ลากไฟล์ใบทรานสคริปต์ (PDF) มาวางที่นี่')).toBeTruthy();
    });

    it('falls back to Upload screen when cached JSON has invalid track path', () => {
      seedAuditStorage(
        JSON.stringify({
          studentInfo: { name: 'Bad Path', studentId: '66059099', degree: '', program: '' },
          courses: [],
          path: 'unknown_track',
        })
      );
      renderApp();
      expect(screen.getByText('ลากไฟล์ใบทรานสคริปต์ (PDF) มาวางที่นี่')).toBeTruthy();
    });

    it('defaults curriculumId to cs_2564 when legacy StoredAuditState omits curriculumId', () => {
      const legacyState = createStoredCsState();
      delete legacyState.curriculumId;
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(legacyState));

      renderApp();
      expect(screen.getByText('Mr. Cached Computer')).toBeTruthy();
      expect(getCurriculumSelect().value).toBe('cs_2564');
    });
  });

  describe('Transcript Parsing, Aliases, Deduplication & GPA Boundaries', () => {
    it('parses Thai student name and zero-GPA S-grade-only transcript without NaN', async () => {
      extractMock.mockResolvedValueOnce(CS_THAI_NAME_S_GRADE_ONLY_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('thai-s-only.pdf'));

      await waitFor(() => {
        expect(screen.getByText('นาย ทดสอบ เกรดเอส')).toBeTruthy();
      });
      const mainEl = document.querySelector('main') as HTMLElement;
      const mainText = mainEl.textContent || '';
      expect(mainText).toContain('66059003');
      expect(mainText).toMatch(/\b9\s*\/\s*135\b/);
      expect(mainText).not.toContain('NaN');
      const hasZeroGpaToken =
        within(mainEl).queryAllByText(/^-$|^0\.00$/).length > 0 ||
        /GPA[^0-9]*(?:-|0\.00)/i.test(mainText);
      expect(hasZeroGpaToken).toBe(true);
    });

    it('parses wrapped multi-line course title (05506235) cleanly in eligible transcript', async () => {
      extractMock.mockResolvedValueOnce(CS_ELIGIBLE_COOP_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('multiline.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Graduated Computer')).toBeTruthy();
      });

      toggleCategoryExpansion(/วิชาบังคับวิทยาการคอมพิวเตอร์/);
      const panel = getActiveTabpanel();
      expect(panel.textContent).toContain('05506235');
      expect(panel.textContent).toContain('IN DISRUPTIVE ERA');
    });

    it('deduplicates repeated canonical course (90641007 + 90641002) and keeps GE Foundation at 6/6', async () => {
      extractMock.mockResolvedValueOnce(CS_ALIAS_DEDUP_OVERFLOW_CAP_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('dedup-alias.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Alias Overflow')).toBeTruthy();
      });

      const mainText = document.querySelector('main')?.textContent || '';
      expect(mainText).toContain('37');
      expect(mainText).toMatch(/\b37\s*\/\s*135\b/);

      const panel = getActiveTabpanel();
      expect(panel.textContent).toMatch(/6\s*\/\s*6/);
      expect(panel.textContent).toMatch(/21\s*\/\s*30/);
    });

    it('resolves all 3 CS legacy aliases (90641007, 05506009, 05506018) so 05506236 and 05506013 are not marked missing', async () => {
      extractMock.mockResolvedValueOnce(CS_ALIAS_DEDUP_OVERFLOW_CAP_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('aliases.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Alias Overflow')).toBeTruthy();
      });

      selectWorkspaceTab('วิชาบังคับที่ยังขาด');
      const panel = getActiveTabpanel();
      expect(panel.textContent).not.toContain('05506236');
      expect(panel.textContent).not.toContain('05506013');
      expect(panel.textContent).toContain('05506003');
    });

    it('preserves pre-selected curriculum when transcript has equal 05506xxx and 05406xxx course counts', async () => {
      const tieTranscript = `
Unofficial Transcript
Name Mr. Tie Student Student ID 66059009
Degree Bachelor of Science Date of Graduation -
Program General Science Date Issued 04/12/2026

1st Semester, Year, 2024-2025
05506003 FUNDAMENTAL COMPUTER PROGRAMMING 3 A
05406096 STATISTICAL ANALYSIS 3 A

Total number of credit earned : 6
Cumulative GPA : 4.00
      `.trim();

      extractMock.mockResolvedValueOnce(tieTranscript);
      renderApp();
      selectCurriculum('stat_2564');
      uploadFileViaInput(createSyntheticPdfFile('tie.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Tie Student')).toBeTruthy();
      });
      expect(getCurriculumSelect().value).toBe('stat_2564');
    });
  });

  describe('Category Overflow, Stat Core Nuance & Track Fallback Boundaries', () => {
    it('caps free_elective progress bar at 100% even when earnedCredits exceeds required (12 / 6)', async () => {
      extractMock.mockResolvedValueOnce(CS_ALIAS_DEDUP_OVERFLOW_CAP_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('overflow-cap.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Alias Overflow')).toBeTruthy();
      });

      selectMajorGroupFilter('หมวดวิชาเลือกเสรี');
      const panel = getActiveTabpanel();
      expect(panel.textContent).toMatch(/12\s*\/\s*6/);
      expect(panel.textContent).toContain('100%');
      expect(panel.textContent).not.toContain('200%');
    });

    it('lists all overflow and direct free_elective courses inside expanded free_elective card', async () => {
      extractMock.mockResolvedValueOnce(CS_ALIAS_DEDUP_OVERFLOW_CAP_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('overflow-list.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Alias Overflow')).toBeTruthy();
      });

      toggleCategoryExpansion(/วิชาเลือกเสรี/);
      const panel = getActiveTabpanel();
      expect(panel.textContent).toContain('90642106');
      expect(panel.textContent).toContain('01006001');
      expect(panel.textContent).toContain('01006002');
      expect(panel.textContent).toContain('01006003');
    });

    it('shows stat_core 12/15 as ยังไม่ครบ without listing stat_core courses in Missing Mandatory tab', async () => {
      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-core-nuance.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Test Statistics')).toBeTruthy();
      });

      selectMajorGroupFilter('หมวดวิชาเฉพาะ');
      let panel = getActiveTabpanel();
      expect(panel.textContent).toContain('กลุ่มวิชาแกนวิทยาศาสตร์และคณิตศาสตร์');
      expect(panel.textContent).toMatch(/12\s*\/\s*15/);
      expect(panel.textContent).toContain('ยังไม่ครบ');

      selectWorkspaceTab('วิชาบังคับที่ยังขาด');
      panel = getActiveTabpanel();
      expect(panel.textContent).not.toContain('05016201');
      expect(panel.textContent).not.toContain('05016210');
      expect(panel.textContent).not.toContain('05406002');
      expect(panel.textContent).not.toContain('05406003');
    });

    it('classifies 90642999 into ge_science under stat_2564 vs ge_foundation under cs_2564', async () => {
      const course90642999Transcript = `
Unofficial Transcript
Name Ms. Dual GE Student ID 66059010
Degree Bachelor of Science Date of Graduation -
Program Applied Statistics and Data Analytics Date Issued 04/12/2026

1st Semester, Year, 2024-2025
90642999 DESIGN THINKING 3 S
05406096 STATISTICAL ANALYSIS 3 A

Total number of credit earned : 6
Cumulative GPA : 4.00
      `.trim();

      extractMock.mockResolvedValueOnce(course90642999Transcript);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('dual-ge.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Dual GE')).toBeTruthy();
      });

      expect(getCurriculumSelect().value).toBe('stat_2564');
      toggleCategoryExpansion(/กลุ่มเกณฑ์คณะวิทยาศาสตร์/);
      expect(getActiveTabpanel().textContent).toContain('90642999');

      selectCurriculum('cs_2564');
      toggleCategoryExpansion(/กลุ่มวิชาพื้นฐาน/);
      expect(getActiveTabpanel().textContent).toContain('90642999');
    });

    it('falls back cleanly from overseas_training to special_problem when switching stat_2564 to cs_2564', () => {
      seedAuditStorage(createStoredStatState({ path: 'overseas_training' }));
      renderApp();

      expect(getTrackRadios().length).toBe(3);
      selectCurriculum('cs_2564');

      const csRadios = getTrackRadios();
      expect(csRadios.length).toBe(2);
      const specialProblemRadio = csRadios.find((r) => /ปัญหาพิเศษ/.test(r.textContent || ''));
      expect(specialProblemRadio?.getAttribute('aria-checked')).toBe('true');

      const storedRaw = readAuditStorageRaw();
      expect(storedRaw).toBeTruthy();
      expect(JSON.parse(storedRaw as string).path).toBe('special_problem');
    });

    it('shows 0 missing Emerald empty state when all mandatory courses pass even while total credits remain incomplete', async () => {
      extractMock.mockResolvedValueOnce(CS_ALL_MANDATORY_ONLY_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('all-mandatory.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Mandatory Done')).toBeTruthy();
      });

      expect(screen.getAllByText(/ยังไม่ผ่านเกณฑ์สำเร็จการศึกษา/).length).toBeGreaterThan(0);
      expect(document.querySelector('main')?.textContent).toContain('54');
      expectTabBadgeCount('วิชาบังคับที่ยังขาด', 0);

      selectWorkspaceTab('วิชาบังคับที่ยังขาด');
      expect(getActiveTabpanel().textContent).toContain('ผ่านวิชาบังคับครบถ้วนทุกรายวิชาแล้ว');
    });

    it('shows 0 badge and clean empty state on กำลังเรียนเทอมนี้ tab when zero courses are in progress', async () => {
      extractMock.mockResolvedValueOnce(CS_ALL_MANDATORY_ONLY_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('zero-inprogress.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Mandatory Done')).toBeTruthy();
      });

      expectTabBadgeCount('กำลังเรียนเทอมนี้', 0);
      selectWorkspaceTab('กำลังเรียนเทอมนี้');
      expect(getActiveTabpanel().textContent).toContain('ไม่มีรายวิชาที่กำลังศึกษาอยู่ในขณะนี้');
    });

    it('renders 0 / 30 and 0 / 6 Major Group totals cleanly when entire group has zero earned credits', async () => {
      extractMock.mockResolvedValueOnce(CS_ALL_MANDATORY_ONLY_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('zero-ge-free.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Mandatory Done')).toBeTruthy();
      });

      const panel = getActiveTabpanel();
      expect(panel.textContent).toMatch(/0\s*\/\s*30/);
      expect(panel.textContent).toMatch(/0\s*\/\s*6/);
    });

    it('displays empty-course indicator without expand accordion on categories with 0 counted courses', async () => {
      extractMock.mockResolvedValueOnce(CS_ALL_MANDATORY_ONLY_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('empty-cat.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Mandatory Done')).toBeTruthy();
      });

      selectMajorGroupFilter('หมวดวิชาศึกษาทั่วไป');
      const panel = getActiveTabpanel();
      const cards = getVisibleCategoryCards();
      expect(cards).toHaveLength(3);
      expect(cards.every((card) => (card.textContent || '').includes('ยังไม่มีวิชาที่นับแล้ว'))).toBe(true);
      expect(panel.querySelectorAll('button[aria-expanded]').length).toBe(0);
    });

    it('auto-detects coop track for CS 2564 when 05506117 is in transcript', async () => {
      extractMock.mockResolvedValueOnce(CS_ELIGIBLE_COOP_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-coop.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Graduated Computer')).toBeTruthy();
      });

      const coopRadio = getTrackRadios().find((r) => /สหกิจศึกษา/.test(r.textContent || ''));
      expect(coopRadio?.getAttribute('aria-checked')).toBe('true');
    });

    it('auto-detects coop track for Stat 2564 when 05406168 is in transcript', async () => {
      extractMock.mockResolvedValueOnce(STAT_ELIGIBLE_COOP_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-coop.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Coop Statistics')).toBeTruthy();
      });

      const coopRadio = getTrackRadios().find((r) => /สหกิจศึกษา/.test(r.textContent || ''));
      expect(coopRadio?.getAttribute('aria-checked')).toBe('true');
    });

    it('defaults to special_problem on upload even when overseas course 05406169 is present, allowing manual track switch', async () => {
      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-overseas-default.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Test Statistics')).toBeTruthy();
      });

      const specialRadio = getTrackRadios().find((r) => /ปัญหาพิเศษ/.test(r.textContent || ''));
      expect(specialRadio?.getAttribute('aria-checked')).toBe('true');

      selectTrack('overseas_training');
      const overseasRadio = getTrackRadios().find((r) =>
        /ฝึกงานต่างประเทศ|Overseas/i.test(r.textContent || '')
      );
      expect(overseasRadio?.getAttribute('aria-checked')).toBe('true');
    });

    it('shows in-progress mandatory course in BOTH Missing Mandatory (with badge) and In-Progress tabs', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('both-tabs.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      selectWorkspaceTab('วิชาบังคับที่ยังขาด');
      expect(getActiveTabpanel().textContent).toContain('05506014');
      expect(getActiveTabpanel().textContent).toContain('กำลังศึกษาเทอมนี้');

      selectWorkspaceTab('กำลังเรียนเทอมนี้');
      expect(getActiveTabpanel().textContent).toContain('05506014');
    });

    it('shows non-mandatory in-progress elective (90644010) ONLY in In-Progress tab and NOT in Missing Mandatory', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('only-inprogress.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      selectWorkspaceTab('วิชาบังคับที่ยังขาด');
      expect(getActiveTabpanel().textContent).not.toContain('90644010');

      selectWorkspaceTab('กำลังเรียนเทอมนี้');
      expect(getActiveTabpanel().textContent).toContain('90644010');
    });

    it('switches header curriculum on upload landing screen without writing spurious localStorage state', () => {
      renderApp();
      selectCurriculum('stat_2564');

      expect(getCurriculumSelect().value).toBe('stat_2564');
      expect(screen.getByText('STAT 2564')).toBeTruthy();
      expect(readAuditStorageRaw()).toBeNull();
    });

    it('treats F and W grades as incomplete so they do not add to earned credits', async () => {
      const failedWithdrawnTranscript = `
Unofficial Transcript
Name Mr. Retake Boundary Student ID 66059011
Degree Bachelor of Science Date of Graduation -
Program Computer Science Date Issued 04/12/2026

1st Semester, Year, 2024-2025
05506003 FUNDAMENTAL COMPUTER PROGRAMMING 3 A
05506233 CALCULUS FOR COMPUTER SCIENCE 3 F
05506004 OBJECT-ORIENTED PROGRAMMING 3 W

Total number of credit earned : 3
Cumulative GPA : 2.00
      `.trim();

      extractMock.mockResolvedValueOnce(failedWithdrawnTranscript);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('failed-withdrawn.pdf'));

      await waitFor(() => expect(screen.getByText('Mr. Retake Boundary')).toBeTruthy());
      const mainText = document.querySelector('main')?.textContent || '';
      expect(mainText).toMatch(/\b3\s*\/\s*135\b/);
      expect(mainText).toMatch(/\b132\b/);

      selectWorkspaceTab('วิชาบังคับที่ยังขาด');
      expect(getActiveTabpanel().textContent).toContain('05506233');
      expect(getActiveTabpanel().textContent).toContain('05506004');
    });

    it('computes GPA from letter grades cleanly when cached state omits cumulativeGPA', () => {
      seedAuditStorage(
        createStoredCsState({
          cumulativeGPA: undefined,
          courses: [
            {
              code: '05506003',
              title: 'FUNDAMENTAL COMPUTER PROGRAMMING',
              credits: 3,
              grade: 'A',
              semester: '1st Semester, Year, 2024-2025',
              isCompleted: true,
            },
            {
              code: '05506004',
              title: 'OBJECT-ORIENTED PROGRAMMING',
              credits: 3,
              grade: 'B',
              semester: '1st Semester, Year, 2024-2025',
              isCompleted: true,
            },
          ],
        })
      );

      renderApp();
      expect(document.querySelector('main')?.textContent).toContain('3.50');
    });
  });

  describe('Theme, Footer, Shortcut Pill, Responsive & Privacy Boundaries', () => {
    it('keeps Pearl White theme and high-contrast Crimson alert inside main on upload error', () => {
      renderApp();
      uploadFileViaInput(createNonPdfFile('error-theme.txt'));

      const main = document.querySelector('main') as HTMLElement;
      expect(screen.getByRole('alert')).toBeTruthy();
      expect(main.innerHTML).toContain('#FEF2F2');
      expect(main.innerHTML).toContain('#B91C1C');
      expect(main.innerHTML).not.toMatch(DARK_SURFACE_TOKENS);
      expect(main.innerHTML).not.toMatch(/orange-500|#F97316|#EA580C/i);
    });

    it('keeps Pearl White surfaces free of dark tokens across eligible dashboard and Reset transition', async () => {
      extractMock.mockResolvedValueOnce(CS_ELIGIBLE_COOP_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('eligible-theme.pdf'));

      await waitFor(() => expect(screen.getByText('Ms. Graduated Computer')).toBeTruthy());

      let main = document.querySelector('main') as HTMLElement;
      expect(document.documentElement.classList.contains('dark')).toBe(false);
      expect(main.innerHTML).toMatch(/#FFFFFF|#FAF9F7|bg-white/);
      expect(main.innerHTML).not.toMatch(DARK_SURFACE_TOKENS);
      expect(main.innerHTML).not.toMatch(/orange-500|#F97316|#EA580C/i);

      clickReset();
      main = document.querySelector('main') as HTMLElement;
      expect(main.innerHTML).not.toMatch(DARK_SURFACE_TOKENS);
    });

    it('preserves client-side privacy footer and updates model label across error, Stat audit, and Reset', async () => {
      renderApp();
      uploadFileViaInput(createNonPdfFile('bad.txt'));
      const footer = document.querySelector('footer') as HTMLElement;
      expect(footer.textContent).toContain(
        'ข้อมูลทรานสคริปต์ของคุณถูกประมวลผลบนเบราว์เซอร์ภายในเครื่อง 100%'
      );
      expect(footer.textContent).toContain('CS 2564');

      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      uploadFileViaInput(createSyntheticPdfFile('stat-footer.pdf'));
      await waitFor(() => expect(screen.getByText('Ms. Test Statistics')).toBeTruthy());
      expect(footer.textContent).toContain('STAT 2564');

      clickReset();
      expect(footer.textContent).toContain('CS 2564');
    });

    it('handles Top Summary shortcut pills cleanly when missing === 0 and inProgress === 0', async () => {
      extractMock.mockResolvedValueOnce(CS_ALL_MANDATORY_ONLY_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('zero-pills.pdf'));

      await waitFor(() => expect(screen.getByText('Mr. Mandatory Done')).toBeTruthy());

      expectTabBadgeCount('วิชาบังคับที่ยังขาด', 0);
      expectTabBadgeCount('กำลังเรียนเทอมนี้', 0);

      const missingPill = querySummaryShortcutPill('missing');
      if (missingPill) {
        expect(missingPill.textContent).toMatch(/(?:^|\D)0(?:\D|$)/);
        clickSummaryShortcutPill('missing');
        expect(getActiveTabpanel().textContent).toContain('ผ่านวิชาบังคับครบถ้วนทุกรายวิชาแล้ว');
      } else {
        expect(document.querySelector('main')?.textContent || '').not.toMatch(/ขาดอีก\s*[1-9]/);
      }

      const inProgressPill = querySummaryShortcutPill('in_progress');
      if (inProgressPill) {
        expect(inProgressPill.textContent).toMatch(/(?:^|\D)0(?:\D|$)/);
        clickSummaryShortcutPill('in_progress');
        expect(getActiveTabpanel().textContent).toContain('ไม่มีรายวิชาที่กำลังศึกษาอยู่ในขณะนี้');
      } else {
        expect(document.querySelector('main')?.textContent || '').not.toMatch(/กำลังเรียน\s*[1-9]/);
      }
    });

    it('activates in_progress shortcut pill when missing === 0 and inProgress > 0 (66059013)', async () => {
      extractMock.mockResolvedValueOnce(CS_MANDATORY_DONE_WITH_INPROGRESS_GE_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('pending-ge-only.pdf'));

      await waitFor(() => expect(screen.getByText('Ms. Mandatory Done Pending GE')).toBeTruthy());

      expectTabBadgeCount('วิชาบังคับที่ยังขาด', 0);
      expectTabBadgeCount('กำลังเรียนเทอมนี้', 1);

      clickSummaryShortcutPill('in_progress');
      const panel = getActiveTabpanel();
      expect(panel.textContent).toMatch(/1\s*วิชา.*3\s*หน่วยกิต/);
      expect(panel.textContent).toContain('90644010');
    });

    it('renders Thai student name and wrapped multi-line course title cleanly at 375px mobile width', async () => {
      setViewportWidth(375);
      extractMock.mockResolvedValueOnce(CS_THAI_NAME_S_GRADE_ONLY_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('mobile-thai.pdf'));

      await waitFor(() => expect(screen.getByText('นาย ทดสอบ เกรดเอส')).toBeTruthy());
      expect(document.querySelector('header')).toBeTruthy();
      expect(document.querySelector('main')).toBeTruthy();
      expect(document.querySelector('footer')).toBeTruthy();
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    });

    it('preserves 3-track Stat radiogroup and 3-tab ARIA roles at narrow 320px mobile width', async () => {
      setViewportWidth(320);
      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('mobile-320-stat.pdf'));

      await waitFor(() => expect(screen.getByText('Ms. Test Statistics')).toBeTruthy());
      expect(getTrackRadios().length).toBe(3);
      expect(getWorkspaceTabs().length).toBe(3);
      expect(getWorkspaceTabs().every((t) => t.hasAttribute('aria-selected'))).toBe(true);
    });

    it('never writes localStorage or exposes demo buttons/real PDF names after failed uploads', async () => {
      renderApp();
      uploadFileViaInput(createNonPdfFile('reject-me.txt'));
      expect(screen.getByRole('alert')).toBeTruthy();
      expect(readAuditStorageRaw()).toBeNull();
      expect(screen.queryByText(/ลองใช้ข้อมูลตัวอย่าง|ตัวอย่าง|Demo/i)).toBeNull();

      extractMock.mockResolvedValueOnce(NON_TRANSCRIPT_TEXT);
      uploadFileViaInput(createSyntheticPdfFile('reject-non-transcript.pdf'));
      await waitFor(() => {
        expect(screen.getByRole('alert').textContent).toContain('ไม่พบข้อมูลทรานสคริปต์ KMITL');
      });
      expect(readAuditStorageRaw()).toBeNull();
      expect(document.body.innerHTML).not.toMatch(/nan\.pdf|oat\.pdf|stat\.pdf/i);
    });

    it('never exposes demo controls or real PDF filenames across Stat upload and Reset boundary', async () => {
      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-privacy-check.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Test Statistics')).toBeTruthy();
      });
      expect(document.body.innerHTML).not.toMatch(/nan\.pdf|oat\.pdf|stat\.pdf/i);
      expect(screen.queryByText(/ลองใช้ข้อมูลตัวอย่าง|Demo/i)).toBeNull();

      clickReset();
      expect(readAuditStorageRaw()).toBeNull();
      expect(screen.queryByText(/ลองใช้ข้อมูลตัวอย่าง|ตัวอย่าง|Demo/i)).toBeNull();
      expect(document.body.innerHTML).not.toMatch(/nan\.pdf|oat\.pdf|stat\.pdf/i);
    });
  });
});
