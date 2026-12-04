import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import * as pdfExtractorModule from '../src/controllers/pdfExtractor';
import {
  CS_ELIGIBLE_COOP_TEXT,
  CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT,
  STAT_ELIGIBLE_OVERSEAS_TEXT,
  STAT_FIVE_GE_OVERFLOW_TEXT,
  STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT,
  createNonPdfFile,
  createSyntheticPdfFile,
} from './fixtures/syntheticTranscripts';
import {
  clickReset,
  clickSummaryShortcutPill,
  expectTabBadgeCount,
  findExpandableCategoryCard,
  findMajorGroupButton,
  getActiveTabpanel,
  getCurriculumSelect,
  getDropzone,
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

describe('Tier 3 — Cross-Feature Pairwise Combinations', () => {
  const extractMock = vi.mocked(pdfExtractorModule.extractTextFromPdf);

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('CS 2564 + special_problem + Categories tab + หมวดวิชาศึกษาทั่วไป filter shows 3 GE categories', async () => {
    extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('cs.pdf'));
    await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());

    selectMajorGroupFilter('หมวดวิชาศึกษาทั่วไป');
    const panel = getActiveTabpanel();
    expect(panel.textContent).toContain('GE Foundation');
    expect(panel.textContent).toContain('GE Language & Communication');
    expect(panel.textContent).toContain('GE Electives');
    expect(panel.textContent).not.toContain('CS Electives');
  });

  it('CS 2564 + special_problem + Categories tab + หมวดวิชาเฉพาะ filter shows 4 Major categories', async () => {
    extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('cs.pdf'));
    await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());

    selectMajorGroupFilter('หมวดวิชาเฉพาะ');
    const panel = getActiveTabpanel();
    expect(panel.textContent).toContain('แสดง 4 จาก 8 กลุ่มวิชา');
    const level2Cards = getVisibleCategoryCards();
    expect(level2Cards).toHaveLength(4);
    const level2Text = level2Cards.map((card) => card.textContent || '').join('\n');
    expect(level2Text).toContain('Math & Statistics Mandatory');
    expect(level2Text).toContain('Computer Science Mandatory');
    expect(level2Text).toContain('CS Electives');
    expect(level2Text).toContain('Alternative Study');
    expect(level2Text).not.toContain('Free Electives');
    expect(level2Text).not.toContain('GE Foundation');
  });

  it('CS 2564 + special_problem + หมวดวิชาเลือกเสรี filter + expand reveals overflow 90642106', async () => {
    extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('cs.pdf'));
    await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());

    selectMajorGroupFilter('หมวดวิชาเลือกเสรี');
    toggleCategoryExpansion(/วิชาเลือกเสรี/);
    const panel = getActiveTabpanel();
    expect(panel.textContent).toContain('90642106');
    expect(panel.textContent).not.toContain('GE Foundation');
  });

  it('CS 2564 + coop + Missing Mandatory tab drops missing count 8 -> 7 and swaps 05506098/99 for 05506117', async () => {
    extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('cs.pdf'));
    await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());

    selectWorkspaceTab('วิชาบังคับที่ยังขาด');
    expectTabBadgeCount('วิชาบังคับที่ยังขาด', 8);
    expect(getActiveTabpanel().textContent).toContain('05506098');

    selectTrack('coop');
    expectTabBadgeCount('วิชาบังคับที่ยังขาด', 7);
    expect(getActiveTabpanel().textContent).toContain('05506117');
    expect(getActiveTabpanel().textContent).not.toContain('05506098');
    expect(getActiveTabpanel().textContent).not.toContain('05506099');
  });

  it('CS 2564 + coop + กำลังเรียนเทอมนี้ tab preserves 2 in-progress courses (6 cr) across track switch', async () => {
    extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('cs.pdf'));
    await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());

    selectTrack('coop');
    selectWorkspaceTab('กำลังเรียนเทอมนี้');
    const panel = getActiveTabpanel();
    expect(panel.textContent).toMatch(/2\s*วิชา.*6\s*หน่วยกิต/);
    expect(panel.textContent).toContain('90644010');
    expect(panel.textContent).toContain('05506014');
  });

  it('CS 2564 + Missing shortcut pill + track toggle updates missing list in place', async () => {
    extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('cs.pdf'));
    await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());

    clickSummaryShortcutPill('missing');
    expect(getWorkspaceTab('วิชาบังคับที่ยังขาด').getAttribute('aria-selected')).toBe('true');

    selectTrack('coop');
    expect(getWorkspaceTab('วิชาบังคับที่ยังขาด').getAttribute('aria-selected')).toBe('true');
    expect(getActiveTabpanel().textContent).toContain('05506117');
  });

  it('CS 2564 + In-Progress shortcut pill + curriculum switch to stat_2564 keeps workspace functional', async () => {
    extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('cs.pdf'));
    await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());

    clickSummaryShortcutPill('in_progress');
    expect(getWorkspaceTab('กำลังเรียนเทอมนี้').getAttribute('aria-selected')).toBe('true');

    selectCurriculum('stat_2564');
    expect(getCurriculumSelect().value).toBe('stat_2564');
    expect(getActiveTabpanel().textContent).toContain('05506014');
  });

  it('Stat 2564 + special_problem + หมวดวิชาศึกษาทั่วไป filter displays 4 GE categories including ge_science', async () => {
    extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('stat-partial.pdf'));
    await waitFor(() => expect(screen.getByText('Ms. Test Statistics')).toBeTruthy());

    selectMajorGroupFilter('หมวดวิชาศึกษาทั่วไป');
    const panel = getActiveTabpanel();
    expect(panel.textContent).toContain('GE Foundation');
    expect(panel.textContent).toContain('GE Language & Communication');
    expect(panel.textContent).toContain('Faculty of Science General Courses');
    expect(panel.textContent).toContain('GE Electives');
  });

  it('Stat 2564 + overseas_training + Missing Mandatory tab marks 05406170 กำลังศึกษาเทอมนี้ and excludes 05406169', async () => {
    extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('stat-partial.pdf'));
    await waitFor(() => expect(screen.getByText('Ms. Test Statistics')).toBeTruthy());

    selectTrack('overseas_training');
    selectWorkspaceTab('วิชาบังคับที่ยังขาด');
    const panel = getActiveTabpanel();
    expect(panel.textContent).toContain('05406170');
    expect(panel.textContent).toContain('กำลังศึกษาเทอมนี้');
    expect(panel.textContent).not.toContain('05406169');
  });

  it('Stat 2564 + coop + Missing Mandatory tab requires 05406168 while excluding 05406169/05406170', async () => {
    extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('stat-partial.pdf'));
    await waitFor(() => expect(screen.getByText('Ms. Test Statistics')).toBeTruthy());

    selectTrack('coop');
    selectWorkspaceTab('วิชาบังคับที่ยังขาด');
    const panel = getActiveTabpanel();
    expect(panel.textContent).toContain('05406168');
    expect(panel.textContent).not.toContain('05406170');
  });

  it('Stat 2564 + overseas_training + หมวดวิชาเฉพาะ filter shows all 4 Stat Major categories', async () => {
    extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('stat-partial.pdf'));
    await waitFor(() => expect(screen.getByText('Ms. Test Statistics')).toBeTruthy());

    selectTrack('overseas_training');
    selectMajorGroupFilter('หมวดวิชาเฉพาะ');
    const panel = getActiveTabpanel();
    expect(panel.textContent).toContain('Core Courses');
    expect(panel.textContent).toContain('Applied Statistics Mandatory');
    expect(panel.textContent).toContain('Statistics Electives');
    expect(panel.textContent).toContain('Alternative Study');
  });

  it('Stat 2564 (overseas_training) -> CS 2564 curriculum switch falls back to special_problem with 2 tracks', async () => {
    extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('stat-partial.pdf'));
    await waitFor(() => expect(screen.getByText('Ms. Test Statistics')).toBeTruthy());

    selectTrack('overseas_training');
    selectCurriculum('cs_2564');

    const radios = getTrackRadios();
    expect(radios.length).toBe(2);
    const specialRadio = radios.find((r) => /ปัญหาพิเศษ/.test(r.textContent || ''));
    expect(specialRadio?.getAttribute('aria-checked')).toBe('true');
    expect(getActiveTabpanel().textContent).toContain('Math & Statistics Mandatory');
  });

  it('CS 2564 (coop) -> Stat 2564 curriculum switch preserves coop selection among 3 tracks', async () => {
    extractMock.mockResolvedValueOnce(CS_ELIGIBLE_COOP_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('cs-coop.pdf'));
    await waitFor(() => expect(screen.getByText('Ms. Graduated Computer')).toBeTruthy());

    selectCurriculum('stat_2564');
    const radios = getTrackRadios();
    expect(radios.length).toBe(3);
    const coopRadio = radios.find((r) => /สหกิจศึกษา/.test(r.textContent || ''));
    expect(coopRadio?.getAttribute('aria-checked')).toBe('true');
  });

  it('Eligible CS (coop, 135 cr) -> switch to special_problem flips Eligible to Incomplete with 2 missing courses', async () => {
    extractMock.mockResolvedValueOnce(CS_ELIGIBLE_COOP_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('cs-coop.pdf'));
    await waitFor(() =>
      expect(screen.getAllByText(/มีคุณสมบัติครบถ้วนตามเกณฑ์/).length).toBeGreaterThan(0)
    );

    selectTrack('special_problem');
    expect(screen.getAllByText(/ยังไม่ผ่านเกณฑ์สำเร็จการศึกษา/).length).toBeGreaterThan(0);
    expectTabBadgeCount('วิชาบังคับที่ยังขาด', 2);

    selectWorkspaceTab('วิชาบังคับที่ยังขาด');
    expect(getActiveTabpanel().textContent).toContain('05506098');
    expect(getActiveTabpanel().textContent).toContain('05506099');
  });

  it('Eligible Stat (127 cr overseas) starts incomplete on special_problem (1 missing) -> flips to Eligible on overseas_training', async () => {
    extractMock.mockResolvedValueOnce(STAT_ELIGIBLE_OVERSEAS_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('stat-overseas.pdf'));
    await waitFor(() => expect(screen.getByText('Mr. Graduated Overseas Stat')).toBeTruthy());

    expect(screen.getAllByText(/ยังไม่ผ่านเกณฑ์สำเร็จการศึกษา/).length).toBeGreaterThan(0);
    expectTabBadgeCount('วิชาบังคับที่ยังขาด', 1);

    selectTrack('overseas_training');
    expect(screen.getAllByText(/มีคุณสมบัติครบถ้วนตามเกณฑ์/).length).toBeGreaterThan(0);
    expectTabBadgeCount('วิชาบังคับที่ยังขาด', 0);
  });

  it('Multiple category expansions + Major Group filter roundtrip preserves category accuracy', async () => {
    extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('cs.pdf'));
    await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());

    toggleCategoryExpansion(/กลุ่มวิชาพื้นฐาน/);
    toggleCategoryExpansion(/วิชาเลือกเสรี/);
    expect(getActiveTabpanel().textContent).toContain('90641001');
    expect(getActiveTabpanel().textContent).toContain('90642106');

    selectMajorGroupFilter('หมวดวิชาเฉพาะ');
    expect(getActiveTabpanel().textContent).not.toContain('90641001');

    selectMajorGroupFilter('all');
    expect(getActiveTabpanel().textContent).toContain('GE Foundation');
    expect(getActiveTabpanel().textContent).toContain('Free Electives');
  });

  it('Stat 2564 5th GE course 90649003 overflows free_elective (3/6 -> 0/6) and moves to ge_elective (15/15) on cs_2564 switch', async () => {
    extractMock.mockResolvedValueOnce(STAT_FIVE_GE_OVERFLOW_TEXT);
    renderApp();
    selectCurriculum('stat_2564');
    uploadFileViaInput(createSyntheticPdfFile('stat-five-ge.pdf'));
    await waitFor(() => expect(screen.getByText('Ms. Stat GE Five')).toBeTruthy());
    expect(getCurriculumSelect().value).toBe('stat_2564');

    // Under Stat 2564 (ge_elective req 6), 90649003 overflows into free_elective (3 / 6)
    expect(findMajorGroupButton('หมวดวิชาเลือกเสรี').textContent).toMatch(/3\s*\/\s*6/);
    toggleCategoryExpansion(/วิชาเลือกเสรี/);
    const statFreeCard = findExpandableCategoryCard(/วิชาเลือกเสรี/).card;
    expect(statFreeCard.textContent).toContain('90649003');

    // Switch to CS 2564 (ge_elective req 15): 90649003 moves into ge_elective (15 / 15) and free_elective drops to 0 / 6
    selectCurriculum('cs_2564');
    expect(findMajorGroupButton('หมวดวิชาเลือกเสรี').textContent).toMatch(/0\s*\/\s*6/);
    expect(findMajorGroupButton('หมวดวิชาเลือกเสรี').textContent).not.toMatch(/3\s*\/\s*6/);

    toggleCategoryExpansion(/กลุ่มวิชาเลือกทั่วไป/);
    const csGeElectiveCard = findExpandableCategoryCard(/กลุ่มวิชาเลือกทั่วไป/).card;
    expect(csGeElectiveCard.textContent).toMatch(/15\s*\/\s*15/);
    expect(csGeElectiveCard.textContent).toContain('90642015');
    expect(csGeElectiveCard.textContent).toContain('90642016');
    expect(csGeElectiveCard.textContent).toContain('90649001');
    expect(csGeElectiveCard.textContent).toContain('90649002');
    expect(csGeElectiveCard.textContent).toContain('90649003');
  });

  it('Track switch persists to localStorage and restores selected track on remount', async () => {
    extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
    const { unmount } = renderApp();
    uploadFileViaInput(createSyntheticPdfFile('stat-partial.pdf'));
    await waitFor(() => expect(screen.getByText('Ms. Test Statistics')).toBeTruthy());

    selectTrack('overseas_training');
    const saved = JSON.parse(readAuditStorageRaw() as string);
    expect(saved.path).toBe('overseas_training');

    unmount();
    renderApp();
    expect(screen.getByText('Ms. Test Statistics')).toBeTruthy();
    const overseasRadio = getTrackRadios().find((r) =>
      /ฝึกงานต่างประเทศ|Overseas/i.test(r.textContent || '')
    );
    expect(overseasRadio?.getAttribute('aria-checked')).toBe('true');
  });

  it('Curriculum switch persists to localStorage and restores selected curriculum on remount', async () => {
    extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
    const { unmount } = renderApp();
    uploadFileViaInput(createSyntheticPdfFile('cs.pdf'));
    await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());

    selectCurriculum('stat_2564');
    const saved = JSON.parse(readAuditStorageRaw() as string);
    expect(saved.curriculumId).toBe('stat_2564');

    unmount();
    renderApp();
    expect(getCurriculumSelect().value).toBe('stat_2564');
  });

  it('Tab switch to Missing + Reset + Re-upload defaults activeTab back to โครงสร้างหมวดวิชา', async () => {
    extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('cs.pdf'));
    await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());

    selectWorkspaceTab('วิชาบังคับที่ยังขาด');
    clickReset();

    extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
    uploadFileViaInput(createSyntheticPdfFile('stat-partial.pdf'));
    await waitFor(() => expect(screen.getByText('Ms. Test Statistics')).toBeTruthy());

    expect(getWorkspaceTab('โครงสร้างหมวดวิชา').getAttribute('aria-selected')).toBe('true');
  });

  it('Mobile viewport (375px) + Stat 2564 (3 tracks) + 3-tab switching keeps zero horizontal overflow', async () => {
    setViewportWidth(375);
    extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('stat-partial.pdf'));
    await waitFor(() => expect(screen.getByText('Ms. Test Statistics')).toBeTruthy());

    expect(getTrackRadios().length).toBe(3);
    selectWorkspaceTab('วิชาบังคับที่ยังขาด');
    selectWorkspaceTab('กำลังเรียนเทอมนี้');
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  });

  it('Mobile viewport (375px) + Major Group filter + category expansion shows counted courses without overflow', async () => {
    setViewportWidth(375);
    extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
    renderApp();
    uploadFileViaInput(createSyntheticPdfFile('cs.pdf'));
    await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());

    selectMajorGroupFilter('หมวดวิชาศึกษาทั่วไป');
    toggleCategoryExpansion(/กลุ่มวิชาพื้นฐาน/);
    expect(getActiveTabpanel().textContent).toContain('90641001');
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  });

  it('Keyboard Enter dropzone trigger + tab selection + category expansion works end-to-end', async () => {
    const clickSpy = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {});
    try {
      renderApp();
      fireEvent.keyDown(getDropzone(), { key: 'Enter' });
      expect(clickSpy).toHaveBeenCalledTimes(1);
    } finally {
      clickSpy.mockRestore();
    }

    extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
    uploadFileViaInput(createSyntheticPdfFile('cs.pdf'));
    await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());

    toggleCategoryExpansion(/กลุ่มวิชาพื้นฐาน/);
    expect(getActiveTabpanel().textContent).toContain('90641001');
    selectWorkspaceTab('กำลังเรียนเทอมนี้');
    expect(getActiveTabpanel().textContent).toContain('90644010');
  });

  it('Pre-selecting stat_2564 before uploading CS transcript still auto-detects cs_2564', async () => {
    extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
    renderApp();
    selectCurriculum('stat_2564');
    uploadFileViaInput(createSyntheticPdfFile('cs.pdf'));

    await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());
    expect(getCurriculumSelect().value).toBe('cs_2564');
    expect(screen.getByText('CS 2564')).toBeTruthy();
  });

  it('Pre-selecting cs_2564 before uploading Stat transcript still auto-detects stat_2564', async () => {
    extractMock.mockResolvedValueOnce(STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT);
    renderApp();
    expect(getCurriculumSelect().value).toBe('cs_2564');
    uploadFileViaInput(createSyntheticPdfFile('stat-partial.pdf'));

    await waitFor(() => expect(screen.getByText('Ms. Test Statistics')).toBeTruthy());
    expect(getCurriculumSelect().value).toBe('stat_2564');
    expect(screen.getByText('STAT 2564')).toBeTruthy();
  });

  it('Pre-selecting stat_2564 -> failed non-PDF upload -> valid CS upload clears error and switches to cs_2564', async () => {
    renderApp();
    selectCurriculum('stat_2564');
    uploadFileViaInput(createNonPdfFile('broken.csv'));
    expect(screen.getByRole('alert')).toBeTruthy();

    extractMock.mockResolvedValueOnce(CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT);
    uploadFileViaInput(createSyntheticPdfFile('cs.pdf'));
    await waitFor(() => expect(screen.getByText('Mr. Test Computer')).toBeTruthy());

    expect(screen.queryByRole('alert')).toBeNull();
    expect(getCurriculumSelect().value).toBe('cs_2564');
  });
});
