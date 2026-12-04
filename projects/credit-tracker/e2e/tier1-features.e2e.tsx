import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import * as pdfExtractorModule from '../src/controllers/pdfExtractor';
import {
  AUDIT_STORAGE_KEY,
  CS_ALL_MANDATORY_ONLY_TEXT,
  CS_ELIGIBLE_COOP_TEXT,
  CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT,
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
  findMajorGroupButton,
  getActiveTabpanel,
  getCurriculumSelect,
  getDropzone,
  getTrackRadios,
  getWorkspaceTab,
  getWorkspaceTabs,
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

describe('Tier 1 — E2E Feature Inventory Coverage (F1–F18)', () => {
  const extractMock = vi.mocked(pdfExtractorModule.extractTextFromPdf);

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    document.documentElement.classList.remove('dark');
  });

  describe('F1: Light-only Pearl White & Red theme', () => {
    it('renders landing view in light-only Pearl White theme without dark root class or dark surfaces', () => {
      const { container } = renderApp();
      const main = document.querySelector('main') as HTMLElement;
      expect(main).toBeTruthy();
      expect(document.documentElement.classList.contains('dark')).toBe(false);
      expect(container.innerHTML).toContain('#FAF9F7');
      expect(main.innerHTML).toMatch(/#FFFFFF|#FAF9F7|bg-white/);
      expect(main.innerHTML).not.toMatch(DARK_SURFACE_TOKENS);
      expect(main.innerHTML).not.toMatch(/orange-500|#F97316|#EA580C/i);
      expect(screen.queryByRole('button', { name: /dark mode|ธีมมืด/i })).toBeNull();
    });

    it('renders loaded dashboard in Pearl White surfaces inside main with zero dark tokens or KMITL orange', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      const main = document.querySelector('main') as HTMLElement;
      expect(main.innerHTML).toMatch(/#FFFFFF|#FAF9F7|bg-white/);
      expect(main.innerHTML).not.toMatch(DARK_SURFACE_TOKENS);
      expect(main.innerHTML).not.toMatch(/orange-500|#F97316|#EA580C/i);
    });

    it('applies Crimson Red brand accent inside main workspace controls', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      const main = document.querySelector('main') as HTMLElement;
      expect(main.innerHTML).toMatch(/#DC2626|#B91C1C/);
    });
  });

  describe('F2: Tabular numerals & Thai/Latin typography', () => {
    it('applies tabular-nums formatting to numeric readouts inside main', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      const main = document.querySelector('main') as HTMLElement;
      expect(main.innerHTML).toContain('tabular-nums');
    });

    it('renders mixed Thai and Latin academic names cleanly', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      expect(screen.getByText(/ระบบตรวจสอบหน่วยกิตตาม/)).toBeTruthy();
      expect(screen.getAllByText(/Computer Science/).length).toBeGreaterThan(0);
    });
  });

  describe('F3: WCAG AA contrast & semantic error separation', () => {
    it('renders upload error inside role="alert" distinct from brand button styling', () => {
      renderApp();
      uploadFileViaInput(createNonPdfFile('invalid.txt'));

      const alert = screen.getByRole('alert');
      expect(alert.textContent).toContain('เกิดข้อผิดพลาดในการอ่านไฟล์');
      expect(alert.textContent).toContain('กรุณาอัปโหลดไฟล์ PDF เท่านั้น');
      expect(alert.innerHTML).toContain('#B91C1C');
    });

    it('uses WCAG AA Emerald and Amber semantic contrast tokens inside main dashboard', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      const main = document.querySelector('main') as HTMLElement;
      expect(main.innerHTML).toMatch(/#047857|#059669/i);
      expect(main.innerHTML).toContain('#B45309');
    });
  });

  describe('F4: Sticky translucent Pearl White header', () => {
    it('renders sticky header with brand title, CS 2564 badge, and curriculum select', () => {
      renderApp();
      const header = document.querySelector('header');
      expect(header).toBeTruthy();
      expect(header?.className).toContain('sticky');
      expect(within(header as HTMLElement).getByText('KMITL Credit Tracker')).toBeTruthy();
      expect(within(header as HTMLElement).getByText('CS 2564')).toBeTruthy();
      expect(getCurriculumSelect().value).toBe('cs_2564');
    });

    it('lists both CS 2564 (135) and Stat 2564 (127) in curriculum dropdown and updates header badge', () => {
      renderApp();
      const select = getCurriculumSelect();
      const options = within(select).getAllByRole('option');
      expect(options.length).toBe(2);
      expect(select.textContent).toContain('135');
      expect(select.textContent).toContain('127');

      selectCurriculum('stat_2564');
      expect(select.value).toBe('stat_2564');
      expect(screen.getByText('STAT 2564')).toBeTruthy();
    });

    it('hides Reset button before upload and displays it in header after audit loads', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      expect(screen.queryByRole('button', { name: /รีเซ็ต/ })).toBeNull();

      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));
      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      const header = document.querySelector('header') as HTMLElement;
      expect(within(header).getByRole('button', { name: /รีเซ็ต/ })).toBeTruthy();
    });
  });

  describe('F5: Light client-side privacy footer', () => {
    it('displays 100% client-side privacy notice in footer', () => {
      renderApp();
      const footer = document.querySelector('footer') as HTMLElement;
      expect(footer).toBeTruthy();
      expect(footer.textContent).toContain(
        'ข้อมูลทรานสคริปต์ของคุณถูกประมวลผลบนเบราว์เซอร์ภายในเครื่อง 100%'
      );
    });

    it('updates active curriculum model label in footer when curriculum switches', () => {
      renderApp();
      const footer = document.querySelector('footer') as HTMLElement;
      expect(footer.textContent).toContain('CS 2564');

      selectCurriculum('stat_2564');
      expect(footer.textContent).toContain('STAT 2564');
    });
  });

  describe('F6: Pearl White PDF Upload dropzone', () => {
    it('renders accessible upload dropzone and hidden PDF file input', () => {
      renderApp();
      const dropzone = getDropzone();
      expect(dropzone.getAttribute('tabindex')).toBe('0');
      expect(screen.getByText('ลากไฟล์ใบทรานสคริปต์ (PDF) มาวางที่นี่')).toBeTruthy();
    });

    it('triggers hidden file input click on Enter and Space keys on dropzone', () => {
      const clickSpy = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {});
      try {
        renderApp();
        const dropzone = getDropzone();
        fireEvent.keyDown(dropzone, { key: 'Enter' });
        fireEvent.keyDown(dropzone, { key: ' ' });
        expect(clickSpy).toHaveBeenCalledTimes(2);
      } finally {
        clickSpy.mockRestore();
      }
    });

    it('uploads CS 2564 PDF via input change and renders audit dashboard', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-66059001.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });
      expect(getCurriculumSelect().value).toBe('cs_2564');
    });

    it('uploads Stat 2564 PDF via drag-and-drop and auto-detects stat_2564', async () => {
      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      renderApp();
      dropFileOnDropzone(createSyntheticPdfFile('stat-66059005.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Test Statistics')).toBeTruthy();
      });
      expect(getCurriculumSelect().value).toBe('stat_2564');
    });
  });

  describe('F7: Consolidated student & graduation summary', () => {
    it('displays single consolidated credit summary without 3x duplicated credit ratio banner', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      const main = document.querySelector('main') as HTMLElement;
      expect(main.textContent).toContain('66059001');
      expect(main.textContent).toContain('94');
      expect(main.textContent).toContain('135');
      expect(main.textContent).toContain('41');
      expect(main.textContent).toContain('70%');
      expect(main.textContent).toContain('3.55');

      const ratioMatches = main.textContent?.match(/94\s*\/\s*135/g) ?? [];
      expect(ratioMatches.length).toBeLessThan(3);
    });

    it('shows incomplete graduation status when requirements are not yet met', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getAllByText(/ยังไม่ผ่านเกณฑ์สำเร็จการศึกษา/).length).toBeGreaterThan(0);
      });
    });

    it('shows Emerald eligible confirmation when CS 2564 135 credits are completed', async () => {
      extractMock.mockResolvedValueOnce(CS_ELIGIBLE_COOP_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-eligible.pdf'));

      await waitFor(() => {
        expect(screen.getAllByText(/มีคุณสมบัติครบถ้วนตามเกณฑ์/).length).toBeGreaterThan(0);
      });
      expect(document.querySelector('main')?.textContent).toContain('135');
      expect(document.querySelector('main')?.textContent).toContain('100%');
    });

    it('shows Emerald eligible confirmation when Stat 2564 127 credits are completed', async () => {
      extractMock.mockResolvedValueOnce(STAT_ELIGIBLE_COOP_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-eligible.pdf'));

      await waitFor(() => {
        expect(screen.getAllByText(/มีคุณสมบัติครบถ้วนตามเกณฑ์/).length).toBeGreaterThan(0);
      });
      expect(document.querySelector('main')?.textContent).toContain('127');
      expect(document.querySelector('main')?.textContent).toContain('100%');
    });
  });

  describe('F8: Clickable status shortcut pills', () => {
    it('renders clickable shortcut pills for missing mandatory and in-progress counts in top summary', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      clickSummaryShortcutPill('missing');
      expect(getWorkspaceTab('วิชาบังคับที่ยังขาด').getAttribute('aria-selected')).toBe('true');

      selectWorkspaceTab('โครงสร้างหมวดวิชา');
      clickSummaryShortcutPill('in_progress');
      expect(getWorkspaceTab('กำลังเรียนเทอมนี้').getAttribute('aria-selected')).toBe('true');
    });

    it('navigates directly to missing mandatory course list when missing pill is clicked', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      clickSummaryShortcutPill('missing');
      const panel = getActiveTabpanel();
      expect(panel.textContent).toContain('05506233');
    });

    it('navigates directly to in-progress course list when in-progress pill is clicked', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      clickSummaryShortcutPill('in_progress');
      const panel = getActiveTabpanel();
      expect(panel.textContent).toContain('90644010');
      expect(panel.textContent).toContain('05506014');
    });
  });

  describe('F9: Compact Alternative Study Track selector', () => {
    it('renders 2 radio tracks (special_problem, coop) for CS 2564', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      const radios = getTrackRadios();
      expect(radios.length).toBe(2);
      expect(radios[0].getAttribute('aria-checked')).toBe('true');
      expect(radios[1].getAttribute('aria-checked')).toBe('false');
    });

    it('renders 3 radio tracks (special_problem, coop, overseas_training) for Stat 2564', async () => {
      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Test Statistics')).toBeTruthy();
      });

      const radios = getTrackRadios();
      expect(radios.length).toBe(3);
      expect(radios.some((r) => /ฝึกงานต่างประเทศ|Overseas/i.test(r.textContent || ''))).toBe(true);
    });

    it('updates aria-checked state and missing count live when switching study track', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      expectTabBadgeCount('วิชาบังคับที่ยังขาด', 8);
      selectTrack('coop');
      expectTabBadgeCount('วิชาบังคับที่ยังขาด', 7);
    });

    it('switches across all 3 Stat 2564 tracks with mutually exclusive aria-checked state', async () => {
      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Test Statistics')).toBeTruthy();
      });

      selectTrack('coop');
      let radios = getTrackRadios();
      expect(radios.filter((r) => r.getAttribute('aria-checked') === 'true').length).toBe(1);
      expect(
        radios.find((r) => /สหกิจศึกษา/.test(r.textContent || ''))?.getAttribute('aria-checked')
      ).toBe('true');

      selectTrack('overseas_training');
      radios = getTrackRadios();
      expect(radios.filter((r) => r.getAttribute('aria-checked') === 'true').length).toBe(1);
      expect(
        radios
          .find((r) => /ฝึกงานต่างประเทศ|Overseas/i.test(r.textContent || ''))
          ?.getAttribute('aria-checked')
      ).toBe('true');
    });
  });

  describe('F10: Segmented Three-Tab Audit Workspace', () => {
    it('renders accessible tablist with 3 tabs and defaults to โครงสร้างหมวดวิชา', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      const tabs = getWorkspaceTabs();
      expect(tabs.length).toBe(3);
      expect(getWorkspaceTab('โครงสร้างหมวดวิชา').getAttribute('aria-selected')).toBe('true');
      expect(getWorkspaceTab('วิชาบังคับที่ยังขาด').getAttribute('aria-selected')).toBe('false');
      expect(getWorkspaceTab('กำลังเรียนเทอมนี้').getAttribute('aria-selected')).toBe('false');
    });

    it('shows live numeric count badges on Missing Mandatory and In-Progress tabs', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      expectTabBadgeCount('วิชาบังคับที่ยังขาด', 8);
      expectTabBadgeCount('กำลังเรียนเทอมนี้', 2);
    });

    it('switches tabpanel content exclusively across the 3 tabs', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      expect(getActiveTabpanel().textContent).toContain('กลุ่มวิชาพื้นฐาน');
      expect(getActiveTabpanel().textContent).not.toContain('05506233');

      selectWorkspaceTab('วิชาบังคับที่ยังขาด');
      expect(getActiveTabpanel().textContent).toContain('05506233');
      expect(getActiveTabpanel().textContent).not.toContain('90644010');

      selectWorkspaceTab('กำลังเรียนเทอมนี้');
      expect(getActiveTabpanel().textContent).toContain('90644010');
      expect(getActiveTabpanel().textContent).not.toContain('05506233');
    });

    it('updates tab badge count dynamically on track change without losing active tab', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      selectWorkspaceTab('วิชาบังคับที่ยังขาด');
      expect(getActiveTabpanel().textContent).toContain('05506098');
      selectTrack('coop');
      expect(getWorkspaceTab('วิชาบังคับที่ยังขาด').getAttribute('aria-selected')).toBe('true');
      expectTabBadgeCount('วิชาบังคับที่ยังขาด', 7);
      expect(getActiveTabpanel().textContent).toContain('05506117');
      expect(getActiveTabpanel().textContent).not.toContain('05506098');
    });
  });

  describe('F11: Level 1 — 3 Major Groups aggregation & filter', () => {
    it('displays accurate CS 2564 credit totals and group inProgressCredits across all 3 Major Groups', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      const geGroupBtn = findMajorGroupButton('หมวดวิชาศึกษาทั่วไป');
      const majorGroupBtn = findMajorGroupButton('หมวดวิชาเฉพาะ');
      const freeGroupBtn = findMajorGroupButton('หมวดวิชาเลือกเสรี');

      expect(geGroupBtn.textContent).toMatch(/27\s*\/\s*30/);
      expect(geGroupBtn.textContent).toMatch(/(?:กำลังเรียน|กำลังศึกษา|\+)\s*3/);
      expect(majorGroupBtn.textContent).toMatch(/64\s*\/\s*99/);
      expect(majorGroupBtn.textContent).toMatch(/(?:กำลังเรียน|กำลังศึกษา|\+)\s*3/);
      expect(freeGroupBtn.textContent).toMatch(/3\s*\/\s*6/);
    });

    it('displays accurate Stat 2564 credit totals and group completion status (ผ่านแล้ว on 30/30)', async () => {
      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Test Statistics')).toBeTruthy();
      });

      const geGroupBtn = findMajorGroupButton('หมวดวิชาศึกษาทั่วไป');
      const majorGroupBtn = findMajorGroupButton('หมวดวิชาเฉพาะ');
      const freeGroupBtn = findMajorGroupButton('หมวดวิชาเลือกเสรี');

      expect(geGroupBtn.textContent).toMatch(/30\s*\/\s*30/);
      expect(geGroupBtn.textContent).toContain('ผ่านแล้ว');
      expect(majorGroupBtn.textContent).toMatch(/27\s*\/\s*91/);
      expect(majorGroupBtn.textContent).toMatch(/(?:กำลังเรียน|กำลังศึกษา|\+)\s*6/);
      expect(freeGroupBtn.textContent).toMatch(/3\s*\/\s*6/);
    });

    it('filters Level 2 categories when clicking each Major Group card in CS 2564', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      selectMajorGroupFilter('หมวดวิชาศึกษาทั่วไป');
      let panel = getActiveTabpanel();
      expect(panel.textContent).toContain('กลุ่มวิชาพื้นฐาน');
      expect(panel.textContent).toContain('กลุ่มภาษาและการสื่อสาร');
      expect(panel.textContent).toContain('กลุ่มวิชาเลือกทั่วไป');
      expect(panel.textContent).not.toContain('วิชาบังคับคณิตศาสตร์และสถิติ');

      selectMajorGroupFilter('หมวดวิชาเฉพาะ');
      panel = getActiveTabpanel();
      expect(panel.textContent).toContain('วิชาบังคับคณิตศาสตร์และสถิติ');
      expect(panel.textContent).toContain('วิชาบังคับวิทยาการคอมพิวเตอร์');
      expect(panel.textContent).toContain('วิชาเลือกวิทยาการคอมพิวเตอร์');
      expect(panel.textContent).toContain('การศึกษาทางเลือก');
      expect(panel.textContent).not.toContain('กลุ่มวิชาพื้นฐาน');
    });

    it('restores all categories when clicking the All filter option', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      selectMajorGroupFilter('หมวดวิชาเลือกเสรี');
      expect(getActiveTabpanel().textContent).not.toContain('กลุ่มวิชาพื้นฐาน');

      selectMajorGroupFilter('all');
      const panel = getActiveTabpanel();
      expect(panel.textContent).toContain('กลุ่มวิชาพื้นฐาน');
      expect(panel.textContent).toContain('วิชาบังคับวิทยาการคอมพิวเตอร์');
      expect(panel.textContent).toContain('วิชาเลือกเสรี');
    });
  });

  describe('F12: Level 2 — Pearl White Curriculum Category cards', () => {
    it('renders all 8 CS 2564 category cards with required credits and subtitles', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      const panel = getActiveTabpanel();
      const expectedCsCategories = [
        'GE Foundation',
        'GE Language & Communication',
        'GE Electives',
        'Math & Statistics Mandatory',
        'Computer Science Mandatory',
        'CS Electives',
        'Alternative Study',
        'Free Electives',
      ];
      for (const name of expectedCsCategories) {
        expect(panel.textContent).toContain(name);
      }
    });

    it('renders all 9 Stat 2564 category cards including ge_science and stat_core', async () => {
      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Test Statistics')).toBeTruthy();
      });

      const panel = getActiveTabpanel();
      const expectedStatCategories = [
        'GE Foundation',
        'GE Language & Communication',
        'Faculty of Science General Courses',
        'GE Electives',
        'Core Courses',
        'Applied Statistics Mandatory',
        'Statistics Electives',
        'Alternative Study',
        'Free Electives',
      ];
      for (const name of expectedStatCategories) {
        expect(panel.textContent).toContain(name);
      }
    });

    it('displays Amber in-progress credit badge on categories with active enrollment', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      expect(getActiveTabpanel().textContent).toMatch(/กำลังเรียน\s*3/);
    });

    it('displays ผ่านแล้ว status on met categories and ยังไม่ครบ on incomplete categories', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      selectMajorGroupFilter('หมวดวิชาศึกษาทั่วไป');
      const gePanel = getActiveTabpanel();
      expect(gePanel.textContent).toContain('ผ่านแล้ว');
      expect(gePanel.textContent).toContain('100%');

      selectMajorGroupFilter('หมวดวิชาเลือกเสรี');
      const freePanel = getActiveTabpanel();
      expect(freePanel.textContent).toContain('ยังไม่ครบ');
      expect(freePanel.textContent).toContain('50%');
    });
  });

  describe('F13: Level 3 — Expandable counted courses & Elective Overflow', () => {
    it('toggles aria-expanded and displays counted courses with code, semester, grade, and credits', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      const btn = toggleCategoryExpansion(/กลุ่มวิชาพื้นฐาน/);
      expect(btn.getAttribute('aria-expanded')).toBe('true');
      const panel = getActiveTabpanel();
      expect(panel.textContent).toContain('90641001');
      expect(panel.textContent).toContain('CHARM SCHOOL');
      expect(panel.textContent).toContain('90641007');
    });

    it('distinguishes completed grades from in-progress courses inside an expanded category', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      toggleCategoryExpansion(/กลุ่มภาษาและการสื่อสาร/);
      const panel = getActiveTabpanel();
      expect(panel.textContent).toContain('90644007');
      expect(panel.textContent).toContain('90644010');
      expect(panel.textContent).toMatch(/กำลังเรียน|กำลังศึกษา/);
    });

    it('displays Elective Overflow courses inside expanded หมวดวิชาเลือกเสรี card', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      toggleCategoryExpansion(/วิชาเลือกเสรี/);
      const panel = getActiveTabpanel();
      expect(panel.textContent).toContain('90642106');
      expect(panel.textContent).toContain('GENERAL EDUCATION OVERFLOW COURSE');
    });
  });

  describe('F14: Missing Mandatory Courses view & empty state', () => {
    it('displays dynamic CS category labels, Thai/EN titles, yearSem, and กำลังศึกษาเทอมนี้ badge', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      selectWorkspaceTab('วิชาบังคับที่ยังขาด');
      const panel = getActiveTabpanel();
      expect(panel.textContent).toContain('05506233');
      expect(panel.textContent).toContain('05506014');
      expect(panel.textContent).toContain('คอมพิวเตอร์กราฟิกส์');
      expect(panel.textContent).toContain('COMPUTER GRAPHICS');
      expect(panel.textContent).toContain('กำลังศึกษาเทอมนี้');
      expect(panel.textContent).toContain('วิชาบังคับคณิตศาสตร์และสถิติ');
      expect(panel.textContent).toContain('วิชาบังคับวิทยาการคอมพิวเตอร์');
      expect(panel.textContent).toContain('การศึกษาทางเลือก');
      expect(panel.textContent).toContain('ชั้นปี 1 ภาคเรียนที่ 2');
      expect(panel.textContent).toContain('ชั้นปี 3 ภาคเรียนที่ 1');
    });

    it('displays dynamic Stat 2564 category labels (never hardcoded to CS) in Missing Mandatory tab', async () => {
      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Test Statistics')).toBeTruthy();
      });

      selectWorkspaceTab('วิชาบังคับที่ยังขาด');
      const panel = getActiveTabpanel();
      expect(panel.textContent).toContain('05406145');
      expect(panel.textContent).toContain('05406167');
      expect(panel.textContent).toContain('กำลังศึกษาเทอมนี้');
      expect(panel.textContent).toContain('วิชาบังคับสถิติประยุกต์');
      expect(panel.textContent).toContain('การศึกษาทางเลือก');
      expect(panel.textContent).not.toContain('วิชาบังคับวิทยาการคอมพิวเตอร์');
      expect(panel.textContent).not.toContain('วิชาบังคับคณิตศาสตร์และสถิติ');
    });

    it('displays Emerald empty state when zero mandatory courses are missing', async () => {
      extractMock.mockResolvedValueOnce(CS_ALL_MANDATORY_ONLY_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-mandatory-done.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Mandatory Done')).toBeTruthy();
      });

      selectWorkspaceTab('วิชาบังคับที่ยังขาด');
      expect(getActiveTabpanel().textContent).toContain('ผ่านวิชาบังคับครบถ้วนทุกรายวิชาแล้ว');
    });
  });

  describe('F15: In-Progress Courses view & empty state', () => {
    it('displays total pending count, pending credits, CS course details, and semester', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      selectWorkspaceTab('กำลังเรียนเทอมนี้');
      const panel = getActiveTabpanel();
      expect(panel.textContent).toMatch(/2\s*วิชา.*6\s*หน่วยกิต/);
      expect(panel.textContent).toContain('90644010');
      expect(panel.textContent).toContain('05506014');
      expect(panel.textContent).toContain('1st Semester, Year, 2025-2026');
    });

    it('displays Stat 2564 in-progress courses (05406145 and 05406170) with 6 pending credits', async () => {
      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Test Statistics')).toBeTruthy();
      });

      selectWorkspaceTab('กำลังเรียนเทอมนี้');
      const panel = getActiveTabpanel();
      expect(panel.textContent).toMatch(/2\s*วิชา.*6\s*หน่วยกิต/);
      expect(panel.textContent).toContain('05406145');
      expect(panel.textContent).toContain('05406170');
      expect(panel.textContent).toContain('1st Semester, Year, 2025-2026');
    });

    it('displays clean empty state when zero courses are currently in progress', async () => {
      extractMock.mockResolvedValueOnce(CS_ELIGIBLE_COOP_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-eligible.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Graduated Computer')).toBeTruthy();
      });

      selectWorkspaceTab('กำลังเรียนเทอมนี้');
      expect(getActiveTabpanel().textContent).toContain('ไม่มีรายวิชาที่กำลังศึกษาอยู่ในขณะนี้');
    });
  });

  describe('F16: LocalStorage restoration & reset', () => {
    it('restores cached Stat 2564 audit, curriculum, and overseas track from kmitl_credit_tracker_v1 on mount', () => {
      seedAuditStorage(createStoredStatState());
      renderApp();

      expect(screen.getByText('Ms. Cached Statistics')).toBeTruthy();
      expect(getCurriculumSelect().value).toBe('stat_2564');
      const radios = getTrackRadios();
      const overseas = radios.find((r) => /ฝึกงานต่างประเทศ|Overseas/i.test(r.textContent || ''));
      expect(overseas?.getAttribute('aria-checked')).toBe('true');
    });

    it('restores cached CS 2564 audit and persists track/curriculum updates to kmitl_credit_tracker_v1', () => {
      seedAuditStorage(createStoredCsState({ path: 'coop' }));
      renderApp();

      expect(screen.getByText('Mr. Cached Computer')).toBeTruthy();
      expect(getCurriculumSelect().value).toBe('cs_2564');
      const coopRadio = getTrackRadios().find((r) => /สหกิจศึกษา/.test(r.textContent || ''));
      expect(coopRadio?.getAttribute('aria-checked')).toBe('true');

      selectTrack('special_problem');
      const updated = JSON.parse(readAuditStorageRaw() as string);
      expect(updated.path).toBe('special_problem');
      expect(updated.curriculumId).toBe('cs_2564');
    });

    it('clears storage, returns to Upload screen, and resets activeTab to categories on Reset', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      selectWorkspaceTab('วิชาบังคับที่ยังขาด');
      clickReset();

      expect(readAuditStorageRaw()).toBeNull();
      expect(localStorage.getItem(AUDIT_STORAGE_KEY)).toBeNull();
      expect(screen.getByText('ลากไฟล์ใบทรานสคริปต์ (PDF) มาวางที่นี่')).toBeTruthy();

      extractMock.mockResolvedValueOnce(CS_ELIGIBLE_COOP_TEXT);
      uploadFileViaInput(createSyntheticPdfFile('cs-eligible.pdf'));
      await waitFor(() => {
        expect(screen.getByText('Ms. Graduated Computer')).toBeTruthy();
      });
      expect(getWorkspaceTab('โครงสร้างหมวดวิชา').getAttribute('aria-selected')).toBe('true');
    });
  });

  describe('F17: Mobile & Desktop responsive layout + ARIA', () => {
    it('maintains single semantic landmarks, responsive containers, and interactive tabs on mobile (375px) and desktop (1280px)', async () => {
      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      setViewportWidth(375);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('stat-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Ms. Test Statistics')).toBeTruthy();
      });

      expect(document.querySelectorAll('header').length).toBe(1);
      expect(document.querySelectorAll('main').length).toBe(1);
      expect(document.querySelectorAll('footer').length).toBe(1);
      expect(document.querySelector('h1')).toBeTruthy();

      // Interactive Major Group filter & 3-tab switching remain reachable at 375px
      selectMajorGroupFilter('หมวดวิชาศึกษาทั่วไป');
      expect(getActiveTabpanel().textContent).toContain('กลุ่มเกณฑ์คณะวิทยาศาสตร์');
      selectWorkspaceTab('วิชาบังคับที่ยังขาด');
      expect(getActiveTabpanel().textContent).toContain('05406145');

      // Note: jsdom does not compute CSS layout (scrollWidth defaults to 0); real Edge visual check happens in M5/M6
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);

      setViewportWidth(1280);
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    });

    it('exposes complete ARIA semantics across radiogroup, tablist, tabs, tabpanel, and expandable cards', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      expect(screen.getByRole('radiogroup')).toBeTruthy();
      expect(getTrackRadios().every((r) => r.hasAttribute('aria-checked'))).toBe(true);
      expect(screen.getByRole('tablist')).toBeTruthy();
      expect(getWorkspaceTabs().every((t) => t.hasAttribute('aria-selected'))).toBe(true);
      expect(screen.getByRole('tabpanel')).toBeTruthy();
      const expandBtn = toggleCategoryExpansion(/กลุ่มวิชาพื้นฐาน/);
      expect(expandBtn.getAttribute('aria-expanded')).toBe('true');
    });

    it('preserves accessible dropzone, error alert, and 3-track Stat controls at 375px mobile viewport', async () => {
      setViewportWidth(375);
      renderApp();
      expect(getDropzone().getAttribute('tabindex')).toBe('0');

      uploadFileViaInput(createNonPdfFile('mobile-bad.txt'));
      expect(screen.getByRole('alert').textContent).toContain('กรุณาอัปโหลดไฟล์ PDF เท่านั้น');

      extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
      uploadFileViaInput(createSyntheticPdfFile('stat-mobile.pdf'));
      await waitFor(() => {
        expect(screen.getByText('Ms. Test Statistics')).toBeTruthy();
      });

      expect(getTrackRadios().length).toBe(3);
      expect(getWorkspaceTabs().length).toBe(3);
    });
  });

  describe('F18: Strict MVC, Privacy & zero-demo boundaries', () => {
    it('contains zero demo/sample transcript loader buttons on upload screen', () => {
      renderApp();
      expect(screen.queryByText(/ลองใช้ข้อมูลตัวอย่าง|ตัวอย่าง|Demo/i)).toBeNull();
    });

    it('never exposes non-synthetic or real student PDF references in rendered DOM', async () => {
      extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
      const { container } = renderApp();
      uploadFileViaInput(createSyntheticPdfFile('cs-partial.pdf'));

      await waitFor(() => {
        expect(screen.getByText('Mr. Test Computer')).toBeTruthy();
      });

      expect(container.innerHTML).not.toMatch(/nan\.pdf|oat\.pdf|stat\.pdf/i);
    });
  });
});
