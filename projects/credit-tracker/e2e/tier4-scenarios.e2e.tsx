import { describe, it, expect, beforeEach, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import * as pdfExtractorModule from '../src/controllers/pdfExtractor';
import {
  CS_ELIGIBLE_COOP_TEXT,
  CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT,
  CS_THAI_NAME_S_GRADE_ONLY_TEXT,
  NON_TRANSCRIPT_TEXT,
  STAT_ELIGIBLE_COOP_TEXT,
  STAT_ELIGIBLE_OVERSEAS_TEXT,
  STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT,
  createNonPdfFile,
  createSyntheticPdfFile,
} from './fixtures/syntheticTranscripts';
import {
  clickReset,
  clickSummaryShortcutPill,
  dropFileOnDropzone,
  expectTabBadgeCount,
  getActiveTabpanel,
  getCurriculumSelect,
  getTrackRadios,
  getVisibleCategoryCards,
  getWorkspaceTab,
  readAuditStorageRaw,
  renderApp,
  selectCurriculum,
  selectMajorGroupFilter,
  selectTrack,
  selectWorkspaceTab,
  setViewportWidth,
  toggleCategoryExpansion,
  uploadFileViaInput,
} from './helpers/e2eActions';

vi.mock('../src/controllers/pdfExtractor', () => ({
  extractTextFromPdf: vi.fn(),
}));

describe('Tier 4 — Real-World Multi-Step User Journeys', () => {
  const extractMock = vi.mocked(pdfExtractorModule.extractTextFromPdf);

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('Journey 1: CS 2564 Graduating Student (135 cr, coop, Emerald eligible)', () => {
    it('completes full upload -> 3 Major Groups -> category drilldown -> empty Missing/In-Progress tabs -> reload', async () => {
      extractMock.mockResolvedValueOnce(CS_ELIGIBLE_COOP_TEXT);
      const { unmount } = renderApp();

      uploadFileViaInput(createSyntheticPdfFile('cs-grad-66059002.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Graduated Computer')).toBeTruthy();
      });

      expect(getCurriculumSelect().value).toBe('cs_2564');
      expect(screen.getAllByText(/มีคุณสมบัติครบถ้วนตามเกณฑ์/).length).toBeGreaterThan(0);
      const mainText = document.querySelector('main')?.textContent || '';
      expect(mainText).toContain('66059002');
      expect(mainText).toContain('135');
      expect(mainText).toContain('100%');
      expect(mainText).toContain('3.82');

      const coopRadio = getTrackRadios().find((r) => /สหกิจศึกษา/.test(r.textContent || ''));
      expect(coopRadio?.getAttribute('aria-checked')).toBe('true');

      // Check 3 Major Groups (30/30, 99/99, 6/6)
      const panel = getActiveTabpanel();
      expect(panel.textContent).toMatch(/30\s*\/\s*30/);
      expect(panel.textContent).toMatch(/99\s*\/\s*99/);
      expect(panel.textContent).toMatch(/6\s*\/\s*6/);

      // Drill down into Major -> Alternative Study -> verify 05506117
      selectMajorGroupFilter('หมวดวิชาเฉพาะ');
      toggleCategoryExpansion(/การศึกษาทางเลือก/);
      expect(getActiveTabpanel().textContent).toContain('05506117');
      expect(getActiveTabpanel().textContent).toContain('COOPERATIVE EDUCATION');

      // Check Missing Mandatory & In-Progress empty states
      expectTabBadgeCount('วิชาบังคับที่ยังขาด', 0);
      expectTabBadgeCount('กำลังเรียนเทอมนี้', 0);

      selectWorkspaceTab('วิชาบังคับที่ยังขาด');
      expect(getActiveTabpanel().textContent).toContain('ผ่านวิชาบังคับครบถ้วนทุกรายวิชาแล้ว');

      selectWorkspaceTab('กำลังเรียนเทอมนี้');
      expect(getActiveTabpanel().textContent).toContain('ไม่มีรายวิชาที่กำลังศึกษาอยู่ในขณะนี้');

      // Simulate browser reload
      unmount();
      renderApp();
      expect(screen.getByText('Ms. Graduated Computer')).toBeTruthy();
      expect(screen.getAllByText(/มีคุณสมบัติครบถ้วนตามเกณฑ์/).length).toBeGreaterThan(0);
    });

    it('lets eligible CS student compare special_problem vs coop tracks and return to eligible state', async () => {
      extractMock.mockResolvedValueOnce(CS_ELIGIBLE_COOP_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-grad-compare.pdf'));

      await waitFor(() =>
        expect(screen.getAllByText(/มีคุณสมบัติครบถ้วนตามเกณฑ์/).length).toBeGreaterThan(0)
      );

      selectTrack('special_problem');
      expect(screen.getAllByText(/ยังไม่ผ่านเกณฑ์สำเร็จการศึกษา/).length).toBeGreaterThan(0);
      expectTabBadgeCount('วิชาบังคับที่ยังขาด', 2);

      selectTrack('coop');
      expect(screen.getAllByText(/มีคุณสมบัติครบถ้วนตามเกณฑ์/).length).toBeGreaterThan(0);
      expectTabBadgeCount('วิชาบังคับที่ยังขาด', 0);
    });

    it('lets eligible CS student filter across all 3 Major Groups and inspect 8 met categories', async () => {
      extractMock.mockResolvedValueOnce(CS_ELIGIBLE_COOP_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-grad-groups.pdf'));

      await waitFor(() => expect(screen.getByText('Ms. Graduated Computer')).toBeTruthy());

      selectMajorGroupFilter('หมวดวิชาศึกษาทั่วไป');
      expect(getActiveTabpanel().textContent).toContain('แสดง 3 จาก 8 กลุ่มวิชา');
      const geLevel2Cards = getVisibleCategoryCards();
      expect(geLevel2Cards).toHaveLength(3);
      const geLevel2Text = geLevel2Cards.map((card) => card.textContent || '').join('\n');
      expect(geLevel2Text).toContain('GE Foundation');
      expect(geLevel2Text).not.toContain('Free Electives');
      expect(geLevel2Text).not.toContain('Computer Science Mandatory');

      selectMajorGroupFilter('หมวดวิชาเลือกเสรี');
      expect(getVisibleCategoryCards()).toHaveLength(1);
      toggleCategoryExpansion(/วิชาเลือกเสรี/);
      expect(getActiveTabpanel().textContent).toContain('01006001');

      selectMajorGroupFilter('all');
      const allLevel2Cards = getVisibleCategoryCards();
      expect(allLevel2Cards).toHaveLength(8);
      expect(allLevel2Cards.map((card) => card.textContent || '').join('\n')).toContain(
        'Computer Science Mandatory'
      );
    });
  });

  describe('Journey 2: CS 2564 Student with In-Progress Mandatory Courses + GE Elective Overflow', () => {
    it('audits 94 earned + 6 pending credits, traces GE overflow in free_elective, and jumps via shortcut pills', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial-66059001.pdf'));

      await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());

      const mainText = document.querySelector('main')?.textContent || '';
      expect(mainText).toContain('94');
      expect(mainText).toContain('41');
      expect(mainText).toContain('70%');
      expect(mainText).toContain('3.55');

      // Level 1 -> Level 2 -> Level 3 trace for GE overflow
      selectMajorGroupFilter('หมวดวิชาเลือกเสรี');
      expect(getActiveTabpanel().textContent).toMatch(/3\s*\/\s*6/);
      toggleCategoryExpansion(/วิชาเลือกเสรี/);
      expect(getActiveTabpanel().textContent).toContain('90642106');

      // Shortcut pill -> Missing Mandatory
      clickSummaryShortcutPill('missing');
      expect(getWorkspaceTab('วิชาบังคับที่ยังขาด').getAttribute('aria-selected')).toBe('true');
      expect(getActiveTabpanel().textContent).toContain('05506014');
      expect(getActiveTabpanel().textContent).toContain('กำลังศึกษาเทอมนี้');
      expect(getActiveTabpanel().textContent).toContain('05506233');

      // Compare coop track while staying on Missing tab
      selectTrack('coop');
      expectTabBadgeCount('วิชาบังคับที่ยังขาด', 7);
      expect(getActiveTabpanel().textContent).toContain('05506117');

      // Jump to In-Progress tab
      clickSummaryShortcutPill('in_progress');
      expect(getWorkspaceTab('กำลังเรียนเทอมนี้').getAttribute('aria-selected')).toBe('true');
      expect(getActiveTabpanel().textContent).toMatch(/2\s*วิชา.*6\s*หน่วยกิต/);
      expect(getActiveTabpanel().textContent).toContain('90644010');
      expect(getActiveTabpanel().textContent).toContain('05506014');
    });

    it('lets partial CS student inspect completed and in-progress courses inside GE Language category', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial-gelang.pdf'));

      await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());

      selectMajorGroupFilter('หมวดวิชาศึกษาทั่วไป');
      toggleCategoryExpansion(/กลุ่มภาษาและการสื่อสาร/);
      const panel = getActiveTabpanel();
      expect(panel.textContent).toContain('90644007');
      expect(panel.textContent).toContain('90644008');
      expect(panel.textContent).toContain('90644010');
      expect(panel.textContent).toMatch(/กำลังเรียน|กำลังศึกษา/);
    });

    it('supports full CS partial student audit workflow on mobile viewport (375px) without overflow', async () => {
      setViewportWidth(375);
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-mobile-journey.pdf'));

      await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());

      selectMajorGroupFilter('หมวดวิชาเฉพาะ');
      toggleCategoryExpansion(/วิชาบังคับคณิตศาสตร์และสถิติ/);
      expect(getActiveTabpanel().textContent).toContain('05506232');

      clickSummaryShortcutPill('missing');
      expect(getActiveTabpanel().textContent).toContain('05506233');
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    });
  });

  describe('Journey 3: Stat 2564 Coop Student (127 cr, auto-detected coop, 9 categories)', () => {
    it('auto-detects stat_2564 and coop, verifies 30/91/6 Major Groups and 9 categories', async () => {
      extractMock.mockResolvedValueOnce(STAT_ELIGIBLE_COOP_TEXT);
      renderApp();
      dropFileOnDropzone(createSyntheticPdfFile('stat-coop-66059007.pdf'));

      await waitFor(() => expect(screen.getByText('Ms. Coop Statistics')).toBeTruthy());

      expect(getCurriculumSelect().value).toBe('stat_2564');
      expect(screen.getAllByText(/มีคุณสมบัติครบถ้วนตามเกณฑ์/).length).toBeGreaterThan(0);

      const coopRadio = getTrackRadios().find((r) => /สหกิจศึกษา/.test(r.textContent || ''));
      expect(coopRadio?.getAttribute('aria-checked')).toBe('true');

      const panel = getActiveTabpanel();
      expect(panel.textContent).toMatch(/30\s*\/\s*30/);
      expect(panel.textContent).toMatch(/91\s*\/\s*91/);
      expect(panel.textContent).toMatch(/6\s*\/\s*6/);

      selectMajorGroupFilter('หมวดวิชาศึกษาทั่วไป');
      expect(getActiveTabpanel().textContent).toContain('Faculty of Science General Courses');

      selectMajorGroupFilter('หมวดวิชาเฉพาะ');
      toggleCategoryExpansion(/การศึกษาทางเลือก/);
      expect(getActiveTabpanel().textContent).toContain('05406168');

      selectWorkspaceTab('วิชาบังคับที่ยังขาด');
      expect(getActiveTabpanel().textContent).toContain('ผ่านวิชาบังคับครบถ้วนทุกรายวิชาแล้ว');
    });

    it('confirms 0 in-progress courses and 100% progress for graduating Stat Coop student', async () => {
      extractMock.mockResolvedValueOnce(STAT_ELIGIBLE_COOP_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-coop-zero-pending.pdf'));

      await waitFor(() => expect(screen.getByText('Ms. Coop Statistics')).toBeTruthy());

      expectTabBadgeCount('กำลังเรียนเทอมนี้', 0);
      selectWorkspaceTab('กำลังเรียนเทอมนี้');
      expect(getActiveTabpanel().textContent).toContain('ไม่มีรายวิชาที่กำลังศึกษาอยู่ในขณะนี้');
    });

    it('persists auto-detected Stat Coop eligibility across simulated reload and inspects stat_core courses', async () => {
      extractMock.mockResolvedValueOnce(STAT_ELIGIBLE_COOP_TEXT);
      const { unmount } = renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-coop-reload.pdf'));

      await waitFor(() => expect(screen.getByText('Ms. Coop Statistics')).toBeTruthy());
      unmount();

      renderApp();
      expect(screen.getAllByText(/มีคุณสมบัติครบถ้วนตามเกณฑ์/).length).toBeGreaterThan(0);
      selectMajorGroupFilter('หมวดวิชาเฉพาะ');
      toggleCategoryExpansion(/กลุ่มวิชาแกนวิทยาศาสตร์และคณิตศาสตร์/);
      expect(getActiveTabpanel().textContent).toContain('05106030');
    });
  });

  describe('Journey 4: Stat 2564 Overseas Training Student (3 tracks, stat_core 12/15 nuance)', () => {
    it('selects overseas_training, verifies stat_core 12/15 is unmet yet absent from Missing tab, and inspects 05406170', async () => {
      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-overseas-66059005.pdf'));

      await waitFor(() => expect(screen.getByText('Ms. Test Statistics')).toBeTruthy());

      expect(getTrackRadios().length).toBe(3);
      selectTrack('overseas_training');

      selectMajorGroupFilter('หมวดวิชาเฉพาะ');
      expect(getActiveTabpanel().textContent).toContain('กลุ่มวิชาแกนวิทยาศาสตร์และคณิตศาสตร์');
      expect(getActiveTabpanel().textContent).toMatch(/12\s*\/\s*15/);
      expect(getActiveTabpanel().textContent).toContain('ยังไม่ครบ');

      clickSummaryShortcutPill('missing');
      const missingPanel = getActiveTabpanel();
      expect(missingPanel.textContent).toContain('05406145');
      expect(missingPanel.textContent).toContain('05406170');
      expect(missingPanel.textContent).toContain('กำลังศึกษาเทอมนี้');
      expect(missingPanel.textContent).not.toContain('05406169');
      expect(missingPanel.textContent).not.toContain('05016201');

      clickSummaryShortcutPill('in_progress');
      expect(getActiveTabpanel().textContent).toMatch(/2\s*วิชา.*6\s*หน่วยกิต/);
      expect(getActiveTabpanel().textContent).toContain('05406145');
      expect(getActiveTabpanel().textContent).toContain('05406170');
    });

    it('flips 127-credit Stat overseas student from Incomplete (special_problem) to Eligible upon selecting overseas_training', async () => {
      extractMock.mockResolvedValueOnce(STAT_ELIGIBLE_OVERSEAS_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-overseas-eligible.pdf'));

      await waitFor(() => expect(screen.getByText('Mr. Graduated Overseas Stat')).toBeTruthy());

      expect(screen.getAllByText(/ยังไม่ผ่านเกณฑ์สำเร็จการศึกษา/).length).toBeGreaterThan(0);
      expectTabBadgeCount('วิชาบังคับที่ยังขาด', 1);

      selectTrack('overseas_training');
      expect(screen.getAllByText(/มีคุณสมบัติครบถ้วนตามเกณฑ์/).length).toBeGreaterThan(0);
      expectTabBadgeCount('วิชาบังคับที่ยังขาด', 0);
    });

    it('compares all 3 Stat tracks sequentially (special_problem -> coop -> overseas_training) on Missing tab', async () => {
      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-3-tracks.pdf'));

      await waitFor(() => expect(screen.getByText('Ms. Test Statistics')).toBeTruthy());

      selectWorkspaceTab('วิชาบังคับที่ยังขาด');
      expect(getActiveTabpanel().textContent).toContain('05406167');

      selectTrack('coop');
      expect(getActiveTabpanel().textContent).toContain('05406168');
      expect(getActiveTabpanel().textContent).not.toContain('05406167');

      selectTrack('overseas_training');
      expect(getActiveTabpanel().textContent).toContain('05406170');
      expect(getActiveTabpanel().textContent).toContain('กำลังศึกษาเทอมนี้');
    });
  });

  describe('Journey 5: Stat (overseas_training) -> CS Curriculum Switch Fallback + Reload Persistence', () => {
    it('falls back from overseas_training to special_problem on Stat -> CS switch and persists across reload', async () => {
      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      const { unmount } = renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-switch.pdf'));

      await waitFor(() => expect(screen.getByText('Ms. Test Statistics')).toBeTruthy());

      selectTrack('overseas_training');
      expect(JSON.parse(readAuditStorageRaw() as string).path).toBe('overseas_training');

      selectCurriculum('cs_2564');
      expect(getCurriculumSelect().value).toBe('cs_2564');
      expect(getTrackRadios().length).toBe(2);
      const specialRadio = getTrackRadios().find((r) => /ปัญหาพิเศษ/.test(r.textContent || ''));
      expect(specialRadio?.getAttribute('aria-checked')).toBe('true');

      const savedAfterSwitch = JSON.parse(readAuditStorageRaw() as string);
      expect(savedAfterSwitch.curriculumId).toBe('cs_2564');
      expect(savedAfterSwitch.path).toBe('special_problem');

      // Reload simulation
      unmount();
      renderApp();
      expect(screen.getByText('Ms. Test Statistics')).toBeTruthy();
      expect(getCurriculumSelect().value).toBe('cs_2564');
      expect(getTrackRadios().length).toBe(2);

      // Switch back to Stat 2564
      selectCurriculum('stat_2564');
      expect(getTrackRadios().length).toBe(3);
      expect(screen.getByText('STAT 2564')).toBeTruthy();
    });

    it('switches Stat -> CS while viewing Missing Mandatory tab and updates missing course catalog live', async () => {
      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-missing-switch.pdf'));

      await waitFor(() => expect(screen.getByText('Ms. Test Statistics')).toBeTruthy());

      selectTrack('overseas_training');
      selectWorkspaceTab('วิชาบังคับที่ยังขาด');
      expect(getActiveTabpanel().textContent).toContain('05406170');

      selectCurriculum('cs_2564');
      expect(getActiveTabpanel().textContent).toContain('05506098');
      expect(getActiveTabpanel().textContent).not.toContain('05406170');
    });
  });

  describe('Journey 6: Error Recovery -> Audit Exploration -> Reset -> Re-upload Other Curriculum', () => {
    it('recovers from non-PDF and non-transcript errors, audits CS, resets cleanly, then audits Stat', async () => {
      renderApp();

      // Step 1: Pre-select Stat, then drop non-PDF
      selectCurriculum('stat_2564');
      dropFileOnDropzone(createNonPdfFile('bad.txt'));
      expect(screen.getByRole('alert').textContent).toContain('กรุณาอัปโหลดไฟล์ PDF เท่านั้น');

      // Step 2: Upload non-transcript PDF
      extractMock.mockResolvedValueOnce(NON_TRANSCRIPT_TEXT);
      uploadFileViaInput(createSyntheticPdfFile('not-transcript.pdf'));
      await waitFor(() => {
        expect(screen.getByRole('alert').textContent).toContain('ไม่พบข้อมูลทรานสคริปต์ KMITL');
      });

      // Step 3: Upload valid CS transcript -> clears error and auto-detects cs_2564
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      uploadFileViaInput(createSyntheticPdfFile('cs-valid.pdf'));
      await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());
      expect(screen.queryByRole('alert')).toBeNull();
      expect(getCurriculumSelect().value).toBe('cs_2564');

      // Step 4: Explore tabs & reset
      selectWorkspaceTab('กำลังเรียนเทอมนี้');
      clickReset();
      expect(readAuditStorageRaw()).toBeNull();
      expect(screen.getByText('ลากไฟล์ใบทรานสคริปต์ (PDF) มาวางที่นี่')).toBeTruthy();

      // Step 5: Re-upload Stat transcript -> clean dashboard on default Categories tab
      extractMock.mockResolvedValueOnce(STAT_ELIGIBLE_COOP_TEXT);
      uploadFileViaInput(createSyntheticPdfFile('stat-valid.pdf'));
      await waitFor(() => expect(screen.getByText('Ms. Coop Statistics')).toBeTruthy());

      expect(getCurriculumSelect().value).toBe('stat_2564');
      expect(getWorkspaceTab('โครงสร้างหมวดวิชา').getAttribute('aria-selected')).toBe('true');
      expect(screen.getAllByText(/มีคุณสมบัติครบถ้วนตามเกณฑ์/).length).toBeGreaterThan(0);
    });

    it('recovers from PDF extraction exception, audits Thai-name S-grade transcript, then resets cleanly', async () => {
      extractMock.mockRejectedValueOnce(new Error('Stream error'));
      renderApp();

      uploadFileViaInput(createSyntheticPdfFile('broken-stream.pdf'));
      await waitFor(() => {
        expect(screen.getByRole('alert').textContent).toContain('เกิดข้อผิดพลาดในการประมวลผลไฟล์');
      });

      extractMock.mockResolvedValueOnce(CS_THAI_NAME_S_GRADE_ONLY_TEXT);
      uploadFileViaInput(createSyntheticPdfFile('thai-s-valid.pdf'));
      await waitFor(() => expect(screen.getByText('นาย ทดสอบ เกรดเอส')).toBeTruthy());

      expect(screen.queryByRole('alert')).toBeNull();
      expect(document.querySelector('main')?.textContent).toContain('66059003');

      clickReset();
      expect(readAuditStorageRaw()).toBeNull();
      expect(screen.getByText('ลากไฟล์ใบทรานสคริปต์ (PDF) มาวางที่นี่')).toBeTruthy();
    });
  });
});
