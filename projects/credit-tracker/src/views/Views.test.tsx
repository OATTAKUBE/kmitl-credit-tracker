import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  UploadView,
  StudentSummaryView,
  PathSelectorView,
  CategoryGridView,
  MissingCoursesView,
  InProgressView,
  GraduationBannerView,
  AuditWorkspaceTabsView,
  type AuditTabId,
} from './index';
import { CategoryProgress, CurriculumCourse, CourseEntry, StudentInfo } from '../models/types';

describe('UploadView Component', () => {
  it('should render drop zone correctly', () => {
    const handleUpload = vi.fn();
    render(
      <UploadView
        onFileUpload={handleUpload}
        isProcessing={false}
        error={null}
      />
    );

    expect(screen.getByText(/ลากไฟล์ใบทรานสคริปต์/)).toBeDefined();
    expect(screen.getByText(/รองรับไฟล์ใบทรานสคริปต์ฉบับไม่เป็นทางการ/)).toBeDefined();
  });

  it('should display error message when error prop is provided', () => {
    render(
      <UploadView
        onFileUpload={vi.fn()}
        isProcessing={false}
        error="ไฟล์ PDF ไม่ถูกต้องหรือไม่ใช่ใบทรานสคริปต์ KMITL"
      />
    );

    expect(screen.getByText(/เกิดข้อผิดพลาดในการอ่านไฟล์/)).toBeDefined();
    expect(screen.getByText(/ไฟล์ PDF ไม่ถูกต้อง/)).toBeDefined();
  });

  it('should show loading indicator when isProcessing is true', () => {
    render(
      <UploadView
        onFileUpload={vi.fn()}
        isProcessing={true}
        error={null}
      />
    );

    expect(screen.getByText(/กำลังประมวลผลไฟล์ใบทรานสคริปต์/)).toBeDefined();
    const dropzone = screen.getByRole('button', {
      name: /คลิกหรือลากไฟล์ใบทรานสคริปต์ PDF/,
    });
    expect(dropzone.getAttribute('aria-busy')).toBe('true');
    expect(dropzone.getAttribute('aria-disabled')).toBe('true');
  });

  it('should expose role="alert" when error prop is provided and hide demo button', () => {
    render(
      <UploadView
        onFileUpload={vi.fn()}
        isProcessing={false}
        error="กรุณาอัปโหลดไฟล์ PDF เท่านั้น"
      />
    );

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain('เกิดข้อผิดพลาดในการอ่านไฟล์');
    expect(alert.textContent).toContain('กรุณาอัปโหลดไฟล์ PDF เท่านั้น');
    expect(screen.queryByText(/ลองใช้ข้อมูลตัวอย่าง/)).toBeNull();
    expect(screen.getByRole('heading', { level: 2 })).toBeDefined();
  });

  it('should trigger file input click when pressing Enter or Space on dropzone', () => {
    const clickSpy = vi
      .spyOn(HTMLInputElement.prototype, 'click')
      .mockImplementation(() => {});

    try {
      render(
        <UploadView
          onFileUpload={vi.fn()}
          isProcessing={false}
          error={null}
        />
      );

      const dropzone = screen.getByRole('button', {
        name: /คลิกหรือลากไฟล์ใบทรานสคริปต์ PDF/,
      });

      fireEvent.keyDown(dropzone, { key: 'Enter' });
      fireEvent.keyDown(dropzone, { key: ' ' });
      expect(clickSpy).toHaveBeenCalledTimes(2);
    } finally {
      clickSpy.mockRestore();
    }
  });

  it('should delegate dropped files (PDF and non-PDF) to onFileUpload', () => {
    const handleUpload = vi.fn();
    render(
      <UploadView
        onFileUpload={handleUpload}
        isProcessing={false}
        error={null}
      />
    );

    const dropzone = screen.getByRole('button', {
      name: /คลิกหรือลากไฟล์ใบทรานสคริปต์ PDF/,
    });

    const pdfFile = new File(['%PDF-1.4'], 'transcript.pdf', {
      type: 'application/pdf',
    });
    fireEvent.dragOver(dropzone);
    fireEvent.drop(dropzone, { dataTransfer: { files: [pdfFile] } });
    expect(handleUpload).toHaveBeenCalledWith(pdfFile);

    const textFile = new File(['invalid'], 'notes.txt', {
      type: 'text/plain',
    });
    fireEvent.drop(dropzone, { dataTransfer: { files: [textFile] } });
    expect(handleUpload).toHaveBeenCalledWith(textFile);
    expect(handleUpload).toHaveBeenCalledTimes(2);
  });

  it('should preserve drag-over highlight when dragLeave targets a child element and clear it on outside leave', () => {
    render(
      <UploadView
        onFileUpload={vi.fn()}
        isProcessing={false}
        error={null}
      />
    );

    const dropzone = screen.getByRole('button', {
      name: /คลิกหรือลากไฟล์ใบทรานสคริปต์ PDF/,
    });
    const heading = screen.getByRole('heading', { level: 2 });

    fireEvent.dragOver(dropzone);
    expect(dropzone.classList.contains('scale-[1.01]')).toBe(true);
    expect(dropzone.classList.contains('bg-[#EAF2ED]')).toBe(true);

    fireEvent(
      dropzone,
      new MouseEvent('dragleave', {
        bubbles: true,
        relatedTarget: heading,
      })
    );
    expect(dropzone.classList.contains('scale-[1.01]')).toBe(true);
    expect(dropzone.classList.contains('bg-[#EAF2ED]')).toBe(true);

    fireEvent(
      dropzone,
      new MouseEvent('dragleave', {
        bubbles: true,
        relatedTarget: document.body,
      })
    );
    expect(dropzone.classList.contains('scale-[1.01]')).toBe(false);
    expect(dropzone.classList.contains('bg-[#EAF2ED]')).toBe(false);
  });

  it('should keep full-contrast styling without opacity-75 when isProcessing is true', () => {
    render(
      <UploadView
        onFileUpload={vi.fn()}
        isProcessing={true}
        error={null}
      />
    );

    const dropzone = screen.getByRole('button', {
      name: /คลิกหรือลากไฟล์ใบทรานสคริปต์ PDF/,
    });
    expect(dropzone.getAttribute('aria-busy')).toBe('true');
    expect(dropzone.getAttribute('aria-disabled')).toBe('true');
    expect(dropzone.classList.contains('opacity-75')).toBe(false);
    expect(dropzone.classList.contains('cursor-wait')).toBe(true);
    expect(dropzone.classList.contains('pointer-events-none')).toBe(true);
    expect(dropzone.classList.contains('cursor-pointer')).toBe(false);
  });

  it('should display client-side privacy reassurance, supported curricula, and collapsible KMITL transcript guide with a single h2 heading', () => {
    render(
      <UploadView
        onFileUpload={vi.fn()}
        isProcessing={false}
        error={null}
      />
    );

    expect(screen.getByText(/ประมวลผลบนเบราว์เซอร์ 100%/)).toBeDefined();
    expect(screen.getByText(/วิทยาการคอมพิวเตอร์ \(2564\)/)).toBeDefined();
    expect(screen.getByText(/สถิติประยุกต์ฯ \(2565\)/)).toBeDefined();
    expect(screen.getByText(/วิธีดาวน์โหลดไฟล์ Unofficial Transcript/)).toBeDefined();
    expect(screen.getByRole('heading', { level: 2 })).toBeDefined();
    expect(screen.queryByText(/ลองใช้ข้อมูลตัวอย่าง/)).toBeNull();
  });
});

describe('StudentSummaryView Component', () => {
  const mockStudent: StudentInfo = {
    name: 'นายสมชาย สายโค้ด',
    studentId: '64050099',
    degree: 'วิทยาศาสตรบัณฑิต',
    program: 'สาขาวิชาวิทยาการคอมพิวเตอร์',
  };

  it('should render student name, id, and credit metrics', () => {
    render(
      <StudentSummaryView
        studentInfo={mockStudent}
        totalEarned={102}
        totalRequired={135}
        cumulativeGPA={3.45}
      />
    );

    expect(screen.getByText('นายสมชาย สายโค้ด')).toBeDefined();
    expect(screen.getByText(/64050099/)).toBeDefined();
    expect(screen.getByText('3.45')).toBeDefined();
    expect(screen.getAllByText(/102/).length).toBeGreaterThan(0);
    expect(screen.getByText(/33/)).toBeDefined(); // Remaining credits (135 - 102)
  });
});

describe('PathSelectorView Component', () => {
  it('should render paths and trigger onSelectPath when clicked', () => {
    const handleSelect = vi.fn();
    render(
      <PathSelectorView
        currentPath="special_problem"
        onSelectPath={handleSelect}
      />
    );

    expect(screen.getByText('ปัญหาพิเศษ 1 & 2 (Special Problem)')).toBeDefined();
    expect(screen.getByText('สหกิจศึกษา (Cooperative Education)')).toBeDefined();

    const coopBtn = screen.getByText('สหกิจศึกษา (Cooperative Education)').closest('button');
    expect(coopBtn).toBeDefined();
    if (coopBtn) {
      fireEvent.click(coopBtn);
      expect(handleSelect).toHaveBeenCalledWith('coop');
    }
  });
});

describe('MissingCoursesView Component', () => {
  const mockMissing: CurriculumCourse[] = [
    {
      code: '05506233',
      titleTH: 'แคลคูลัส 2',
      titleEN: 'CALCULUS 2',
      credits: 3,
      category: 'math_mandatory',
      yearSem: 'ชั้นปี 1 ภาคเรียนที่ 2',
      isMandatory: true,
    },
  ];

  it('should render list of missing courses with dynamic category and in-progress badge', () => {
    render(
      <MissingCoursesView
        missing={mockMissing}
        curriculumName="วท.บ. วิทยาการคอมพิวเตอร์"
        categoryLabels={{ math_mandatory: 'บังคับคณิตศาสตร์และสถิติ' }}
        inProgressCourseCodes={new Set(['05506233'])}
      />
    );
    expect(screen.getByText('05506233')).toBeDefined();
    expect(screen.getByText('แคลคูลัส 2')).toBeDefined();
    expect(screen.getByText('บังคับคณิตศาสตร์และสถิติ')).toBeDefined();
    expect(screen.getByText('กำลังศึกษาเทอมนี้')).toBeDefined();
    expect(screen.getByText(/ขาดอีก 1 วิชา/)).toBeDefined();
  });

  it('should render success state when missing is empty', () => {
    render(<MissingCoursesView missing={[]} />);
    expect(screen.getByText(/ผ่านวิชาบังคับครบถ้วนทุกรายวิชาแล้ว/)).toBeDefined();
  });
});

describe('InProgressView Component', () => {
  const mockInProgress: CourseEntry[] = [
    {
      code: '05506099',
      title: 'SPECIAL PROBLEM 2',
      credits: 3,
      grade: '',
      semester: '2/2567',
      isCompleted: false,
    },
  ];

  it('should render in-progress courses', () => {
    render(<InProgressView courses={mockInProgress} />);
    expect(screen.getByText('05506099')).toBeDefined();
    expect(screen.getByText('SPECIAL PROBLEM 2')).toBeDefined();
    expect(screen.getAllByText(/กำลังศึกษา/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/3 หน่วยกิต/).length).toBeGreaterThan(0);
  });

  it('should render empty state message when no courses in progress', () => {
    render(<InProgressView courses={[]} />);
    expect(screen.getByText(/ไม่มีรายวิชาที่กำลังศึกษาอยู่ในขณะนี้/)).toBeDefined();
  });
});

describe('GraduationBannerView Component', () => {
  it('should render congratulatory banner when eligible', () => {
    render(
      <GraduationBannerView
        isEligible={true}
        totalEarned={135}
        totalRequired={135}
        missingCount={0}
      />
    );
    expect(screen.getByText(/ยินดีด้วย! คุณมีคุณสมบัติครบถ้วนตามเกณฑ์สำเร็จการศึกษา/)).toBeDefined();
  });

  it('should render remaining requirement notice when not eligible', () => {
    render(
      <GraduationBannerView
        isEligible={false}
        totalEarned={120}
        totalRequired={135}
        missingCount={2}
      />
    );
    expect(screen.getAllByText(/ยังไม่ผ่านเกณฑ์สำเร็จการศึกษา/).length).toBeGreaterThan(0);
    expect(screen.getByText(/ขาดอีก 15 หน่วยกิต/)).toBeDefined();
    expect(screen.getByText(/มีวิชาบังคับที่ยังไม่ผ่าน 2 วิชา/)).toBeDefined();
  });
});

describe('CategoryGridView Component', () => {
  const mockCategories: Record<string, CategoryProgress> = {
    ge_foundation: { id: 'ge_foundation', nameTH: 'หมวดวิชาศึกษาทั่วไป - กลุ่มวิชาพื้นฐาน', requiredCredits: 6, earnedCredits: 6, inProgressCredits: 0, courses: [], isMet: true },
    ge_lang: { id: 'ge_lang', nameTH: 'หมวดวิชาศึกษาทั่วไป - กลุ่มวิชาด้านภาษาและการสื่อสาร', requiredCredits: 9, earnedCredits: 9, inProgressCredits: 0, courses: [], isMet: true },
    ge_elective: { id: 'ge_elective', nameTH: 'หมวดวิชาศึกษาทั่วไป - กลุ่มวิชาเลือก', requiredCredits: 15, earnedCredits: 15, inProgressCredits: 0, courses: [], isMet: true },
    math_mandatory: { id: 'math_mandatory', nameTH: 'หมวดวิชาเฉพาะ - วิชาบังคับทางคณิตศาสตร์และสถิติ', requiredCredits: 18, earnedCredits: 18, inProgressCredits: 0, courses: [], isMet: true },
    cs_mandatory: { id: 'cs_mandatory', nameTH: 'หมวดวิชาเฉพาะ - วิชาบังคับทางวิทยาการคอมพิวเตอร์', requiredCredits: 57, earnedCredits: 57, inProgressCredits: 0, courses: [], isMet: true },
    cs_elective: { id: 'cs_elective', nameTH: 'หมวดวิชาเฉพาะ - วิชาเลือก', requiredCredits: 18, earnedCredits: 18, inProgressCredits: 0, courses: [], isMet: true },
    alternative_study: { id: 'alternative_study', nameTH: 'หมวดวิชาเฉพาะ - การศึกษาทางเลือก', requiredCredits: 6, earnedCredits: 6, inProgressCredits: 0, courses: [], isMet: true },
    free_elective: { id: 'free_elective', nameTH: 'หมวดวิชาเลือกเสรี', requiredCredits: 6, earnedCredits: 6, inProgressCredits: 0, courses: [], isMet: true },
  };

  it('should render all 8 categories in grid', () => {
    render(<CategoryGridView categories={mockCategories} />);
    expect(screen.getByText('หมวดวิชาศึกษาทั่วไป - กลุ่มวิชาพื้นฐาน')).toBeDefined();
    expect(screen.getByText('หมวดวิชาเฉพาะ - วิชาบังคับทางวิทยาการคอมพิวเตอร์')).toBeDefined();
    expect(screen.getByText('หมวดวิชาเลือกเสรี')).toBeDefined();
  });
});

describe('AuditWorkspaceTabsView Component', () => {
  it('renders 3 ARIA tabs defaulting to categories, mounts only active panel, and shows live badges', () => {
    const handleTabChange = vi.fn();
    const { container } = render(
      <AuditWorkspaceTabsView
        activeTab="categories"
        onTabChange={handleTabChange}
        missingCount={8}
        inProgressCount={5}
        categoriesPanel={<div>CATEGORIES_PANEL_CONTENT</div>}
        missingPanel={<div>MISSING_PANEL_CONTENT</div>}
        inProgressPanel={<div>IN_PROGRESS_PANEL_CONTENT</div>}
      />
    );

    const tablist = screen.getByRole('tablist', {
      name: 'มุมมองรายละเอียดผลการตรวจสอบหน่วยกิต',
    });
    expect(tablist).toBeDefined();

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(3);

    expect(tabs[0].textContent).toContain('โครงสร้างหมวดวิชา');
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[0].getAttribute('tabindex')).toBe('0');

    expect(tabs[1].textContent).toContain('วิชาบังคับที่ยังขาด');
    expect(tabs[1].textContent).toContain('8');
    expect(tabs[1].getAttribute('aria-selected')).toBe('false');
    expect(tabs[1].getAttribute('tabindex')).toBe('-1');

    expect(tabs[2].textContent).toContain('กำลังเรียนเทอมนี้');
    expect(tabs[2].textContent).toContain('5');
    expect(tabs[2].getAttribute('aria-selected')).toBe('false');
    expect(tabs[2].getAttribute('tabindex')).toBe('-1');

    const activePanel = screen.getByRole('tabpanel');
    expect(activePanel.getAttribute('id')).toBe(tabs[0].getAttribute('aria-controls'));
    expect(activePanel.getAttribute('aria-labelledby')).toBe(tabs[0].getAttribute('id'));
    expect(screen.getByText('CATEGORIES_PANEL_CONTENT')).toBeDefined();
    expect(screen.queryByText('MISSING_PANEL_CONTENT')).toBeNull();
    expect(screen.queryByText('IN_PROGRESS_PANEL_CONTENT')).toBeNull();

    fireEvent.click(tabs[1]);
    expect(handleTabChange).toHaveBeenCalledWith('missing');
    fireEvent.click(tabs[2]);
    expect(handleTabChange).toHaveBeenCalledWith('in_progress');

    expect(container.innerHTML).not.toMatch(/slate-900|slate-950|indigo-|orange-/);
  });

  it('supports WAI-ARIA ArrowRight, ArrowLeft, Home, and End keyboard navigation with focus transfer', () => {
    const selectedTabs: AuditTabId[] = [];
    const { rerender } = render(
      <AuditWorkspaceTabsView
        activeTab="categories"
        onTabChange={(tab) => selectedTabs.push(tab)}
        missingCount={0}
        inProgressCount={0}
        categoriesPanel={<div>CATEGORIES_PANEL_CONTENT</div>}
        missingPanel={<div>MISSING_PANEL_CONTENT</div>}
        inProgressPanel={<div>IN_PROGRESS_PANEL_CONTENT</div>}
      />
    );

    const tabs = screen.getAllByRole('tab');
    tabs[0].focus();

    fireEvent.keyDown(tabs[0], { key: 'ArrowRight' });
    expect(selectedTabs[selectedTabs.length - 1]).toBe('missing');
    expect(document.activeElement).toBe(tabs[1]);

    rerender(
      <AuditWorkspaceTabsView
        activeTab="missing"
        onTabChange={(tab) => selectedTabs.push(tab)}
        missingCount={0}
        inProgressCount={0}
        categoriesPanel={<div>CATEGORIES_PANEL_CONTENT</div>}
        missingPanel={<div>MISSING_PANEL_CONTENT</div>}
        inProgressPanel={<div>IN_PROGRESS_PANEL_CONTENT</div>}
      />
    );

    expect(screen.getByText('MISSING_PANEL_CONTENT')).toBeDefined();
    expect(screen.queryByText('CATEGORIES_PANEL_CONTENT')).toBeNull();

    fireEvent.keyDown(tabs[1], { key: 'End' });
    expect(selectedTabs[selectedTabs.length - 1]).toBe('in_progress');
    expect(document.activeElement).toBe(tabs[2]);

    fireEvent.keyDown(tabs[2], { key: 'ArrowRight' });
    expect(selectedTabs[selectedTabs.length - 1]).toBe('categories');
    expect(document.activeElement).toBe(tabs[0]);

    fireEvent.keyDown(tabs[0], { key: 'ArrowLeft' });
    expect(selectedTabs[selectedTabs.length - 1]).toBe('in_progress');
    expect(document.activeElement).toBe(tabs[2]);

    fireEvent.keyDown(tabs[2], { key: 'Home' });
    expect(selectedTabs[selectedTabs.length - 1]).toBe('categories');
    expect(document.activeElement).toBe(tabs[0]);
  });
});
