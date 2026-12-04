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
      studentId: '65050999',
      degree: 'Bachelor of Science',
      program: 'Applied Statistics and Data Analytics',
    },
    courses: [
      {
        code: '90641001',
        title: 'CHARM SCHOOL',
        credits: 3,
        grade: 'S',
        semester: '1/2565',
        isCompleted: true,
      },
      {
        code: '05016201',
        title: 'CALCULUS 1',
        credits: 3,
        grade: 'B',
        semester: '1/2565',
        isCompleted: true,
      },
      {
        code: '05406002',
        title: 'PRINCIPLES OF STATISTICS',
        credits: 3,
        grade: 'A',
        semester: '1/2565',
        isCompleted: true,
      },
      {
        code: '05406097',
        title: 'OPERATIONS RESEARCH',
        credits: 3,
        grade: '',
        semester: '2/2567',
        isCompleted: false,
      },
      {
        code: '05406169',
        title: 'OVERSEAS PRACTICAL TRAINING 1',
        credits: 3,
        grade: '',
        semester: '2/2567',
        isCompleted: false,
      },
    ],
    path: 'overseas_training',
    curriculumId: 'stat_2564',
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

    // Consolidated Top Summary shows single Earned Credits ratio (not duplicated 3x)
    expect(screen.getAllByText(/\/ 135 นก\./)).toHaveLength(1);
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
      name: /กำลังเรียนเทอมนี้ 2 วิชา/,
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

    // Stat 2564: 9 categories -> 4 GE (with ge_science), 4 Major (with stat_core), 1 Free Elective
    expect(screen.getByText('แสดง 9 จาก 9 กลุ่มวิชา')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: /1\. หมวดวิชาศึกษาทั่วไป/ }));
    expect(screen.getByText('แสดง 4 จาก 9 กลุ่มวิชา')).toBeDefined();
    expect(screen.getByText('กลุ่มเกณฑ์คณะวิทยาศาสตร์')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /2\. หมวดวิชาเฉพาะ/ }));
    expect(screen.getByText('แสดง 4 จาก 9 กลุ่มวิชา')).toBeDefined();
    expect(screen.getByText('กลุ่มวิชาแกนวิทยาศาสตร์และคณิตศาสตร์')).toBeDefined();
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
    expect(within(missingPanel).getByText('05406170')).toBeDefined();
    const overseasMissingCount = Number(tabs[1].textContent?.match(/\d+/)?.[0] ?? 0);

    // Switch track from overseas_training (2 courses) -> coop (1 course)
    fireEvent.click(screen.getByRole('radio', { name: /สหกิจศึกษา/ }));
    const coopMissingCount = Number(tabs[1].textContent?.match(/\d+/)?.[0] ?? 0);
    expect(coopMissingCount).toBe(overseasMissingCount - 1);
    expect(within(missingPanel).getByText('05406168')).toBeDefined();
    expect(within(missingPanel).queryByText('05406170')).toBeNull();

    // Switch back to overseas_training, then switch Curriculum Stat 2564 -> CS 2564
    fireEvent.click(screen.getByRole('radio', { name: /การฝึกงานต่างประเทศ/ }));
    expect(within(missingPanel).getByText('05406170')).toBeDefined();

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

    fireEvent.change(select, { target: { value: 'stat_2564' } });

    expect(select.value).toBe('stat_2564');
    expect(screen.getByText('STAT 2564')).toBeDefined();
    expect(
      screen.getByText(/ระบบตรวจสอบหน่วยกิตตาม วท\.บ\. สถิติประยุกต์และการวิเคราะห์ข้อมูล/)
    ).toBeDefined();
    expect(screen.getByText('KMITL Science Multi-Curriculum Model (STAT 2564)')).toBeDefined();

    fireEvent.change(select, { target: { value: 'cs_2564' } });
    expect(screen.getByText('CS 2564')).toBeDefined();
    expect(screen.getByText('KMITL Science Multi-Curriculum Model (CS 2564)')).toBeDefined();
  });
});
