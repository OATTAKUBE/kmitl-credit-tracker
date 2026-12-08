import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import App from './App';
import { loadAuditState, saveAuditState } from './models/storage';
import * as pdfExtractorModule from './controllers/pdfExtractor';

vi.mock('./controllers/pdfExtractor', () => ({
  extractTextFromPdf: vi.fn(),
}));

function seedCsAuditState() {
  saveAuditState({
    studentInfo: {
      name: 'Mr. Sample Student',
      studentId: '65050000',
      degree: 'Bachelor of Science',
      program: 'Computer Science',
    },
    courses: [
      {
        code: '05506003',
        title: 'PROGRAMMING FUNDAMENTALS',
        credits: 3,
        grade: 'C+',
        semester: '1st Semester, Year, 2024-2025',
        isCompleted: true,
      },
      {
        code: '90641007',
        title: 'DIGITAL CITIZEN',
        credits: 3,
        grade: 'S',
        semester: '1st Semester, Year, 2024-2025',
        isCompleted: true,
      },
      {
        code: '90642144',
        title: 'MAGIC MIRROR',
        credits: 3,
        grade: 'B+',
        semester: '1st Semester, Year, 2024-2025',
        isCompleted: true,
      },
      {
        code: '90642300',
        title: 'DIGITAL DESIGN BASICS',
        credits: 3,
        grade: 'S',
        semester: '1st Semester, Year, 2024-2025',
        isCompleted: true,
      },
      {
        code: '90642211',
        title: 'CODING WITH PYTHON',
        credits: 3,
        grade: 'A',
        semester: '2nd Semester, Year, 2024-2025',
        isCompleted: true,
      },
      {
        code: '90642111',
        title: 'FUN WITH CODING',
        credits: 3,
        grade: 'A',
        semester: '2nd Semester, Year, 2024-2025',
        isCompleted: true,
      },
      {
        code: '90642208',
        title: 'FROM DEV TO THE MOON',
        credits: 3,
        grade: 'B',
        semester: '1st Semester, Year, 2025-2026',
        isCompleted: true,
      },
      {
        code: '90642301',
        title: 'EXTRA GE ELECTIVE OVERFLOW',
        credits: 3,
        grade: 'A',
        semester: '1st Semester, Year, 2025-2026',
        isCompleted: true,
      },
      {
        code: '01006001',
        title: 'PHILOSOPHY OF SCIENCE',
        credits: 3,
        grade: 'A',
        semester: '1st Semester, Year, 2025-2026',
        isCompleted: true,
      },
      {
        code: '05506009',
        title: 'DATA STRUCTURES AND ALGORITHMS (ALIAS)',
        credits: 3,
        grade: '',
        semester: '2nd Semester, Year, 2026-2027',
        isCompleted: false,
      },
      {
        code: '05506014',
        title: 'COMPUTER GRAPHICS',
        credits: 3,
        grade: '',
        semester: '2nd Semester, Year, 2026-2027',
        isCompleted: false,
      },
    ],
    path: 'special_problem',
    curriculumId: 'cs_2564',
    cumulativeGPA: 3.35,
  });
}

function seedStatAuditState() {
  saveAuditState({
    studentInfo: {
      name: 'นางสาวสถิติ ตัวอย่าง',
      studentId: '67050999',
      degree: 'Bachelor of Science',
      program: 'Applied Statistics and Data Analytics',
    },
    courses: [
      {
        code: '90642999',
        title: 'CHARM SCHOOL',
        credits: 3,
        grade: 'S',
        semester: '1/2567',
        isCompleted: true,
      },
      {
        code: '05016201',
        title: 'CALCULUS 1',
        credits: 3,
        grade: 'B',
        semester: '1/2567',
        isCompleted: true,
      },
      {
        code: '05406002',
        title: 'PRINCIPLE STATISTICS',
        credits: 3,
        grade: 'A',
        semester: '1/2567',
        isCompleted: true,
      },
      {
        code: '05406097',
        title: 'OPERATIONS RESEARCH',
        credits: 3,
        grade: '',
        semester: '2/2568',
        isCompleted: false,
      },
      {
        code: '05406169',
        title: 'OVERSEAS TRAINING',
        credits: 6,
        grade: '',
        semester: '2/2570',
        isCompleted: false,
      },
    ],
    path: 'overseas_training',
    curriculumId: 'stat_2565',
    cumulativeGPA: 3.55,
  });
}

describe('App Component', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders upload view by default when no transcript is loaded and hides demo button', () => {
    render(<App />);

    expect(screen.getByText('KMITL Credit Tracker')).toBeDefined();
    expect(screen.getByText('ลากไฟล์ใบทรานสคริปต์ (PDF) มาวางที่นี่')).toBeDefined();
    expect(screen.queryByText(/ลองใช้ข้อมูลตัวอย่าง/)).toBeNull();
    expect(screen.queryByRole('button', { name: /รีเซ็ต/ })).toBeNull();
    expect(
      screen.getByText(/ข้อมูลทรานสคริปต์ของคุณถูกประมวลผลบนเบราว์เซอร์ภายในเครื่อง 100%/)
    ).toBeDefined();
  });

  it('renders consolidated top summary, single Earned Credits ratio, and 3-tab workspace from cached data', () => {
    seedCsAuditState();

    const { container } = render(<App />);

    expect(screen.getByText('Mr. Sample Student')).toBeDefined();
    expect(screen.getByText(/65050000/)).toBeDefined();
    expect(screen.getByText('3.35')).toBeDefined();
    expect(screen.getByText('รีเซ็ต / อัปโหลดใหม่')).toBeDefined();

    // Consolidated Top Summary shows single Earned Credits ratio (not duplicated 3x) and total in-progress credits
    expect(screen.getAllByText(/\/ 135 นก\./)).toHaveLength(1);
    expect(screen.getByText('6 นก.')).toBeDefined();
    expect(screen.getByText('รวมลงเรียน 33 จาก 135 นก.')).toBeDefined();
    expect(screen.getByText('ยังไม่ผ่านเกณฑ์สำเร็จการศึกษา')).toBeDefined();
    expect(screen.getByText('แผนการศึกษาทางเลือก (Alternative Study Track)')).toBeDefined();

    // Three-tab ARIA workspace defaults to โครงสร้างหมวดวิชา
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(3);
    expect(tabs[0].textContent).toContain('โครงสร้างหมวดวิชา');
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[1].textContent).toContain('วิชาบังคับที่ยังขาด');
    expect(tabs[2].textContent).toContain('กำลังเรียนเทอมนี้');
    expect(tabs[2].textContent).toContain('2');

    // Only default categories panel is mounted initially
    expect(screen.getByText('ความคืบหน้ารายหมวดวิชา (Curriculum Categories)')).toBeDefined();
    expect(screen.queryByText('วิชาบังคับที่ยังไม่ผ่าน (Missing Mandatory Courses)')).toBeNull();
    expect(screen.queryByText('รายวิชาที่กำลังศึกษา (In-Progress Courses)')).toBeNull();

    // Light-only Pearl White & Red theme (no dark mode or KMITL orange)
    expect(container.innerHTML).not.toMatch(/slate-900|slate-950|indigo-|orange-/);
  });

  it('switches tabs via tablist clicks, keyboard arrows, and top summary shortcut pills with alias resolution', () => {
    seedCsAuditState();

    render(<App />);

    const tabs = screen.getAllByRole('tab');
    const missingBadgeText = tabs[1].textContent ?? '';
    const missingCountMatch = missingBadgeText.match(/\d+/);
    expect(missingCountMatch).not.toBeNull();

    // Jump to Missing tab via Top Summary shortcut pill
    const missingPill = screen.getByRole('button', {
      name: new RegExp(`วิชาบังคับที่ยังขาด ${missingCountMatch?.[0]} วิชา`),
    });
    fireEvent.click(missingPill);

    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('วิชาบังคับที่ยังไม่ผ่าน (Missing Mandatory Courses)')).toBeDefined();
    // Legacy in-progress code 05506009 resolves via CS_CODE_ALIASES to highlight mandatory 05506236
    expect(screen.getByText('05506236')).toBeDefined();
    expect(screen.getAllByText('กำลังศึกษาเทอมนี้').length).toBeGreaterThan(0);

    // Jump to In-Progress tab via Top Summary shortcut pill
    const inProgressPill = screen.getByRole('button', {
      name: /กำลังเรียนเทอมนี้ 2 วิชา \(6 นก\.\)/,
    });
    fireEvent.click(inProgressPill);

    expect(tabs[2].getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('รายวิชาที่กำลังศึกษา (In-Progress Courses)')).toBeDefined();
    expect(screen.getByText('COMPUTER GRAPHICS')).toBeDefined();

    // Keyboard navigation from tab 3 -> Home back to tab 1 -> ArrowRight to tab 2
    tabs[2].focus();
    fireEvent.keyDown(tabs[2], { key: 'Home' });
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('ความคืบหน้ารายหมวดวิชา (Curriculum Categories)')).toBeDefined();

    fireEvent.keyDown(tabs[0], { key: 'ArrowRight' });
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('วิชาบังคับที่ยังไม่ผ่าน (Missing Mandatory Courses)')).toBeDefined();
  });

  it('supports 3 Major Group filtering and Level 3 expansion with Elective Overflow across CS and Stat', () => {
    seedCsAuditState();

    const { unmount } = render(<App />);

    // CS 2564: 8 categories -> filter GE (3), Major (4), Free Elective (1)
    expect(screen.getByText('แสดง 8 จาก 8 กลุ่มวิชา')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /1\. หมวดวิชาศึกษาทั่วไป/ }));
    expect(screen.getByText('แสดง 3 จาก 8 กลุ่มวิชา')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /2\. หมวดวิชาเฉพาะ/ }));
    expect(screen.getByText('แสดง 4 จาก 8 กลุ่มวิชา')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /3\. หมวดวิชาเลือกเสรี/ }));
    expect(screen.getByText('แสดง 1 จาก 8 กลุ่มวิชา')).toBeDefined();

    // Expand Level 3 course list on Free Elective to inspect counted courses and Elective Overflow tag
    fireEvent.click(screen.getByRole('button', { name: /ดูรายวิชาที่นับแล้ว/ }));
    expect(screen.getByText('PHILOSOPHY OF SCIENCE')).toBeDefined();
    expect(screen.getByText('EXTRA GE ELECTIVE OVERFLOW')).toBeDefined();
    expect(screen.getByText('โอนส่วนเกิน')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /ดูทั้งหมด/ }));
    expect(screen.getByText('แสดง 8 จาก 8 กลุ่มวิชา')).toBeDefined();

    unmount();
    localStorage.clear();
    seedStatAuditState();

    render(<App />);

    // Stat 2565: 9 categories -> 4 GE (with ge_science), 4 Major (with stat_core), 1 Free Elective
    expect(screen.getByText('แสดง 9 จาก 9 กลุ่มวิชา')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: /1\. หมวดวิชาศึกษาทั่วไป/ }));
    expect(screen.getByText('แสดง 4 จาก 9 กลุ่มวิชา')).toBeDefined();
    expect(screen.getByText('กลุ่มเกณฑ์คณะวิทยาศาสตร์')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /2\. หมวดวิชาเฉพาะ/ }));
    expect(screen.getByText('แสดง 4 จาก 9 กลุ่มวิชา')).toBeDefined();
    expect(screen.getByText('กลุ่มวิชาแกนวิทยาศาสตร์และคณิตศาสตร์')).toBeDefined();
  });

  it('displays STAT 2565 GE Cascading Overflow in Free Electives with โอนส่วนเกิน badge', () => {
    saveAuditState({
      studentInfo: {
        name: 'นางสาวสถิติ คาสเคด',
        studentId: '67050555',
        degree: 'Bachelor of Science',
        program: 'Applied Statistics and Data Analytics',
      },
      courses: [
        { code: '90642999', title: 'CHARM SCHOOL', credits: 3, grade: 'S', semester: '1/2567', isCompleted: true },
        { code: '90641007', title: 'DIGITAL CITIZEN', credits: 3, grade: 'S', semester: '2/2567', isCompleted: true },
        { code: '90644007', title: 'FOUNDATION ENGLISH 1', credits: 3, grade: 'S', semester: '1/2567', isCompleted: true },
        { code: '90644008', title: 'FOUNDATION ENGLISH 2', credits: 3, grade: 'S', semester: '2/2567', isCompleted: true },
        { code: '90644036', title: 'ENGLISH SKILL DEV', credits: 3, grade: 'B', semester: '1/2568', isCompleted: true },
        { code: '90642152', title: 'GE CASCADE 1', credits: 3, grade: 'A', semester: '1/2568', isCompleted: true },
        { code: '90642120', title: 'GE CASCADE 2', credits: 3, grade: 'A', semester: '1/2568', isCompleted: true },
        { code: '90642138', title: 'GE CASCADE 3', credits: 3, grade: 'A', semester: '1/2568', isCompleted: true },
        { code: '90642888', title: 'GE CASCADE 4', credits: 3, grade: 'S', semester: '2/2568', isCompleted: true },
        { code: '90643023', title: 'GE CASCADE 5', credits: 3, grade: 'A', semester: '2/2568', isCompleted: true },
        { code: '90643040', title: 'GE OVERFLOW TO FREE', credits: 3, grade: 'A', semester: '2/2568', isCompleted: true },
      ],
      path: 'special_problem',
      curriculumId: 'stat_2565',
      cumulativeGPA: 3.8,
    });

    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /3\. หมวดวิชาเลือกเสรี/ }));
    expect(screen.getAllByText('3 / 6')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: /ดูรายวิชาที่นับแล้ว/ }));
    expect(screen.getByText('GE OVERFLOW TO FREE')).toBeDefined();
    expect(screen.getByText('โอนส่วนเกิน')).toBeDefined();
  });

  it('tracks STAT 2565 Core Choice Group missing/in-progress state and overflows extra science course to free_elective', () => {
    saveAuditState({
      studentInfo: {
        name: 'นางสาวสถิติ วิทย์แกน',
        studentId: '67050666',
        degree: 'Bachelor of Science',
        program: 'Applied Statistics and Data Analytics',
      },
      courses: [
        { code: '05016201', title: 'CALCULUS 1', credits: 3, grade: 'B', semester: '1/2567', isCompleted: true },
        { code: '05406002', title: 'PRINCIPLE STATISTICS', credits: 3, grade: 'A', semester: '1/2567', isCompleted: true },
        { code: '05016210', title: 'LINEAR ALGEBRA 1', credits: 3, grade: 'B', semester: '2/2567', isCompleted: true },
        { code: '05406003', title: 'PROBABILITY', credits: 3, grade: 'B', semester: '1/2568', isCompleted: true },
        // In-progress biology option when no science option has been passed yet
        { code: '05206500', title: 'GENERAL BIOLOGY', credits: 3, grade: '', semester: '1/2569', isCompleted: false },
      ],
      path: 'special_problem',
      curriculumId: 'stat_2565',
      cumulativeGPA: 3.3,
    });

    const { unmount } = render(<App />);

    const tabs = screen.getAllByRole('tab');
    fireEvent.click(tabs[1]);
    const missingPanel = screen.getByRole('tabpanel');
    const choiceCodeEl = within(missingPanel).getByText('05106030 / 05206500 / 05306003');
    expect(choiceCodeEl).toBeDefined();
    const choiceRow = choiceCodeEl.closest('li');
    expect(choiceRow).not.toBeNull();
    expect(within(choiceRow!).getByText('กำลังศึกษาเทอมนี้')).toBeDefined();

    unmount();
    localStorage.clear();

    // Completed 2 science choices -> second science overflows to free_elective with โอนส่วนเกิน badge
    saveAuditState({
      studentInfo: {
        name: 'นางสาวสถิติ สองวิทย์',
        studentId: '67050667',
        degree: 'Bachelor of Science',
        program: 'Applied Statistics and Data Analytics',
      },
      courses: [
        { code: '05016201', title: 'CALCULUS 1', credits: 3, grade: 'B', semester: '1/2567', isCompleted: true },
        { code: '05406002', title: 'PRINCIPLE STATISTICS', credits: 3, grade: 'A', semester: '1/2567', isCompleted: true },
        { code: '05016210', title: 'LINEAR ALGEBRA 1', credits: 3, grade: 'B', semester: '2/2567', isCompleted: true },
        { code: '05406003', title: 'PROBABILITY', credits: 3, grade: 'B', semester: '1/2568', isCompleted: true },
        { code: '05106030', title: 'GENERAL CHEMISTRY', credits: 3, grade: 'B', semester: '1/2567', isCompleted: true },
        { code: '05306003', title: 'GENERAL PHYSICS', credits: 3, grade: 'A', semester: '2/2567', isCompleted: true },
      ],
      path: 'special_problem',
      curriculumId: 'stat_2565',
      cumulativeGPA: 3.4,
    });

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /3\. หมวดวิชาเลือกเสรี/ }));
    fireEvent.click(screen.getByRole('button', { name: /ดูรายวิชาที่นับแล้ว/ }));
    expect(screen.getByText('GENERAL PHYSICS')).toBeDefined();
    expect(screen.getByText('โอนส่วนเกิน')).toBeDefined();
  });

  it('shows conditional advisory prerequisite banner and badges for unmet 05406002 and hides banner when satisfied', () => {
    // 1. Unmet prerequisite: 05406147 in-progress + 05406152 completed without 05406002
    saveAuditState({
      studentInfo: {
        name: 'นางสาวสถิติ บังคับก่อน',
        studentId: '67050777',
        degree: 'Bachelor of Science',
        program: 'Applied Statistics and Data Analytics',
      },
      courses: [
        { code: '05406152', title: 'NONPARAMETRIC STATISTICS', credits: 3, grade: 'A', semester: '2/2568', isCompleted: true },
        { code: '05406147', title: 'STATISTICAL PACKAGE', credits: 3, grade: '', semester: '1/2569', isCompleted: false },
      ],
      path: 'special_problem',
      curriculumId: 'stat_2565',
      cumulativeGPA: 4.0,
    });

    const { unmount } = render(<App />);

    // Advisory banner appears above the 3-tab workspace without deducting earned credits (still 3 / 127)
    expect(screen.getAllByText(/\/ 127 นก\./)).toHaveLength(1);
    const advisoryBanner = screen.getByRole('status', { name: /คำแนะนำวิชาบังคับก่อน/ });
    expect(advisoryBanner.textContent).toContain('05406152');
    expect(advisoryBanner.textContent).toContain('05406147');
    expect(advisoryBanner.textContent).toContain('05406002');
    expect(screen.getAllByRole('tab')).toHaveLength(3);

    // Missing tab shows Amber requirement badge on 05406147
    const tabs = screen.getAllByRole('tab');
    fireEvent.click(tabs[1]);
    const missingPanel = screen.getByRole('tabpanel');
    expect(within(missingPanel).getByText(/ต้องผ่าน 05406002 หลักสถิติ ก่อน/)).toBeDefined();

    // In-Progress tab shows Amber warning badge on 05406147
    fireEvent.click(tabs[2]);
    const inProgressPanel = screen.getByRole('tabpanel');
    expect(within(inProgressPanel).getByText(/ยังไม่มีผลผ่านวิชาบังคับก่อน: 05406002 หลักสถิติ/)).toBeDefined();

    unmount();
    localStorage.clear();

    // 2. Satisfied prerequisite: 05406002 completed -> advisory banner hidden, Missing tab shows Emerald readiness
    saveAuditState({
      studentInfo: {
        name: 'นางสาวสถิติ ผ่านก่อน',
        studentId: '67050778',
        degree: 'Bachelor of Science',
        program: 'Applied Statistics and Data Analytics',
      },
      courses: [
        { code: '05406002', title: 'PRINCIPLE STATISTICS', credits: 3, grade: 'B+', semester: '1/2567', isCompleted: true },
        { code: '05406152', title: 'NONPARAMETRIC STATISTICS', credits: 3, grade: 'A', semester: '2/2568', isCompleted: true },
      ],
      path: 'special_problem',
      curriculumId: 'stat_2565',
      cumulativeGPA: 3.75,
    });

    render(<App />);
    expect(screen.queryByRole('status', { name: /คำแนะนำวิชาบังคับก่อน/ })).toBeNull();
    fireEvent.click(screen.getAllByRole('tab')[1]);
    expect(screen.getByText(/ผ่านวิชาบังคับก่อนแล้ว/)).toBeDefined();
  });

  it('updates tab badges, missing courses, and track fallback live when switching tracks and curriculums', () => {
    seedStatAuditState();

    render(<App />);

    const tabs = screen.getAllByRole('tab');
    const radiosStat = screen.getAllByRole('radio');
    expect(radiosStat).toHaveLength(3);
    expect(radiosStat[2].getAttribute('aria-checked')).toBe('true');

    // Switch to Missing tab first so live updates inside the tab are directly observable
    fireEvent.click(tabs[1]);
    const missingPanel = screen.getByRole('tabpanel');
    expect(within(missingPanel).getByText('05406169')).toBeDefined();
    expect(within(missingPanel).getByText('05406173')).toBeDefined();
    const overseasMissingCount = Number(tabs[1].textContent?.match(/\d+/)?.[0] ?? 0);

    // Switch track from overseas_training (1 course: 05406169) -> coop (1 course: 05406168)
    fireEvent.click(screen.getByRole('radio', { name: /สหกิจศึกษา/ }));
    const coopMissingCount = Number(tabs[1].textContent?.match(/\d+/)?.[0] ?? 0);
    expect(coopMissingCount).toBe(overseasMissingCount);
    expect(within(missingPanel).getByText('05406168')).toBeDefined();
    expect(within(missingPanel).queryByText('05406169')).toBeNull();

    // Switch back to overseas_training, then switch Curriculum Stat 2565 -> CS 2564
    fireEvent.click(screen.getByRole('radio', { name: /การฝึกงานต่างประเทศ/ }));
    expect(within(missingPanel).getByText('05406169')).toBeDefined();

    const select = screen.getByLabelText('เลือกหลักสูตรการศึกษา') as HTMLSelectElement;
    fireEvent.change(select, { target: { value: 'cs_2564' } });

    expect(select.value).toBe('cs_2564');
    expect(screen.getAllByText(/\/ 135 นก\./)).toHaveLength(1);
    // Track normalizes from overseas_training -> special_problem (2 tracks in CS)
    const radiosCs = screen.getAllByRole('radio');
    expect(radiosCs).toHaveLength(2);
    expect(radiosCs[0].getAttribute('aria-checked')).toBe('true');
    expect(loadAuditState()?.curriculumId).toBe('cs_2564');
    expect(loadAuditState()?.path).toBe('special_problem');

    // Active tab stayed on 'missing' and now shows CS mandatory courses
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(within(missingPanel).getByText('05506098')).toBeDefined();

    // Switching back to Categories tab reflects CS 8 categories
    fireEvent.click(tabs[0]);
    expect(screen.getByText('แสดง 8 จาก 8 กลุ่มวิชา')).toBeDefined();
  });

  it('clears storage on reset from non-default tab and opens fresh upload at default categories tab', async () => {
    seedCsAuditState();
    const extractMock = vi.mocked(pdfExtractorModule.extractTextFromPdf);
    extractMock.mockResolvedValueOnce(`
Name Miss Fresh Student Student ID 66050123
Degree Bachelor of Science Date of Graduation N/A
Program Computer Science
COURSE TITLE CREDIT GRADE COURSE TITLE CREDIT GRADE
1st Semester, Year, 2025-2026
05506003 PROGRAMMING FUNDAMENTALS 3 A
Total number of credit earned: 3
Cumulative GPA: 4.00
`);

    render(<App />);

    // Move away from default tab to 'in_progress'
    const tabsBeforeReset = screen.getAllByRole('tab');
    fireEvent.click(tabsBeforeReset[2]);
    expect(tabsBeforeReset[2].getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('รายวิชาที่กำลังศึกษา (In-Progress Courses)')).toBeDefined();

    // Reset workspace
    fireEvent.click(screen.getByText('รีเซ็ต / อัปโหลดใหม่'));

    expect(loadAuditState()).toBeNull();
    expect(screen.queryByText('Mr. Sample Student')).toBeNull();
    expect(screen.getByText('ลากไฟล์ใบทรานสคริปต์ (PDF) มาวางที่นี่')).toBeDefined();
    expect(screen.queryByRole('button', { name: /รีเซ็ต/ })).toBeNull();

    // Subsequent PDF upload opens at default 'categories' tab
    const dropzone = screen.getByRole('button', {
      name: /คลิกหรือลากไฟล์ใบทรานสคริปต์ PDF/,
    });
    const validPdf = new File(['%PDF-1.4...'], 'fresh.pdf', { type: 'application/pdf' });
    fireEvent.drop(dropzone, { dataTransfer: { files: [validPdf] } });

    await waitFor(() => {
      expect(screen.getByText('Miss Fresh Student')).toBeDefined();
    });

    const tabsAfterUpload = screen.getAllByRole('tab');
    expect(tabsAfterUpload[0].getAttribute('aria-selected')).toBe('true');
    expect(tabsAfterUpload[2].getAttribute('aria-selected')).toBe('false');
    expect(screen.getByText('ความคืบหน้ารายหมวดวิชา (Curriculum Categories)')).toBeDefined();
  });

  it('hides reset button when no data is loaded and switches curriculum in header dropdown', () => {
    render(<App />);

    expect(screen.queryByRole('button', { name: /รีเซ็ต/ })).toBeNull();

    const select = screen.getByLabelText('เลือกหลักสูตรการศึกษา') as HTMLSelectElement;
    expect(select.value).toBe('cs_2564');
    expect(screen.getByText('CS 2564')).toBeDefined();
    expect(screen.getByText('KMITL Science Multi-Curriculum Model (CS 2564)')).toBeDefined();

    fireEvent.change(select, { target: { value: 'stat_2565' } });

    expect(select.value).toBe('stat_2565');
    expect(screen.getByText('STAT 2565')).toBeDefined();
    expect(
      screen.getByText(/ระบบตรวจสอบหน่วยกิตตาม วท\.บ\. สถิติประยุกต์และการวิเคราะห์ข้อมูล \(หลักสูตร 2565\)/)
    ).toBeDefined();
    expect(screen.getByText('KMITL Science Multi-Curriculum Model (STAT 2565)')).toBeDefined();

    fireEvent.change(select, { target: { value: 'cs_2564' } });
    expect(screen.getByText('CS 2564')).toBeDefined();
    expect(screen.getByText('KMITL Science Multi-Curriculum Model (CS 2564)')).toBeDefined();
  });
});
