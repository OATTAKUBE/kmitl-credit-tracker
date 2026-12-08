import { describe, it, expect } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import { MissingCoursesView } from './MissingCoursesView';
import { InProgressView } from './InProgressView';
import { STAT_REQUIREMENTS } from '../models/curriculums/stat2565';
import type { CategoryId, CourseEntry, CurriculumCourse } from '../models/types';

const DARK_OR_LEGACY_CLASSES = [
  'bg-slate-',
  'text-slate-',
  'border-slate-',
  'indigo-',
  'text-amber-300',
  'text-amber-400',
  'text-emerald-300',
  'text-emerald-400',
  'backdrop-blur',
  'orange-',
];

function expectNoLegacyDarkClasses(container: HTMLElement): void {
  const html = container.innerHTML;
  for (const token of DARK_OR_LEGACY_CLASSES) {
    expect(html).not.toContain(token);
  }
}

describe('MissingCoursesView — Pearl White & Red Redesign', () => {
  const csMissingCourses: CurriculumCourse[] = [
    {
      code: '05506233',
      titleTH: 'แคลคูลัส 2',
      titleEN: 'CALCULUS 2 FOR COMPUTER SCIENCE AND ENGINEERING',
      credits: 3,
      category: 'math_mandatory',
      yearSem: 'ชั้นปี 1 ภาคเรียนที่ 2',
      isMandatory: true,
    },
    {
      code: '05506013',
      titleTH: 'โครงสร้างข้อมูลและอัลกอริทึม',
      titleEN: 'DATA STRUCTURES AND ALGORITHMS',
      credits: 3,
      category: 'cs_mandatory',
      yearSem: 'ชั้นปี 2 ภาคเรียนที่ 1',
      isMandatory: true,
    },
  ];

  const statMissingCourses: CurriculumCourse[] = [
    {
      code: '05016201',
      titleTH: 'แคลคูลัส 1',
      titleEN: 'CALCULUS 1',
      credits: 3,
      category: 'stat_core',
      isMandatory: true,
    },
    {
      code: '05406173',
      titleTH: 'วิทยาการข้อมูลเบื้องต้น',
      titleEN: 'INTRODUCTION TO DATA SCIENCE',
      credits: 3,
      category: 'stat_mandatory',
      isMandatory: true,
    },
    {
      code: '05406169',
      titleTH: 'การฝึกงานต่างประเทศ',
      titleEN: 'OVERSEAS TRAINING',
      credits: 6,
      category: 'alternative_study',
      isMandatory: true,
    },
  ];

  it('renders CS 2564 missing courses with Pearl White hierarchy, tabular numerals, and non-mono wrapping English titles', () => {
    const { container } = render(
      <MissingCoursesView
        missing={csMissingCourses}
        curriculumName="วท.บ. วิทยาการคอมพิวเตอร์ (2564)"
        categoryLabels={{
          math_mandatory: 'วิชาบังคับคณิตศาสตร์และสถิติ',
          cs_mandatory: 'วิชาบังคับวิทยาการคอมพิวเตอร์',
        }}
      />
    );

    expect(screen.getByText(/ขาดอีก 2 วิชา/)).toBeDefined();
    expect(screen.getByText(/วท\.บ\. วิทยาการคอมพิวเตอร์ \(2564\)/)).toBeDefined();
    expect(screen.getByText('05506233')).toBeDefined();
    expect(screen.getByText('แคลคูลัส 2')).toBeDefined();
    expect(screen.getByText('CALCULUS 2 FOR COMPUTER SCIENCE AND ENGINEERING')).toBeDefined();
    expect(screen.getByText('ชั้นปี 1 ภาคเรียนที่ 2')).toBeDefined();
    expect(screen.getByText('05506013')).toBeDefined();
    expect(screen.getByText('โครงสร้างข้อมูลและอัลกอริทึม')).toBeDefined();
    expect(screen.getByText('ชั้นปี 2 ภาคเรียนที่ 1')).toBeDefined();

    // English title should wrap naturally without font-mono
    const titleEnEl = screen.getByText('CALCULUS 2 FOR COMPUTER SCIENCE AND ENGINEERING');
    expect(titleEnEl.className).toContain('break-words');
    expect(titleEnEl.className).not.toContain('font-mono');

    // Course code uses muted terracotta WCAG AA chip with tabular-nums
    const codeEl = screen.getByText('05506233');
    expect(codeEl.className).toContain('text-[#9E382E]');
    expect(codeEl.className).toContain('bg-[#FAEDEB]');
    expect(codeEl.className).toContain('tabular-nums');

    expectNoLegacyDarkClasses(container);
  });

  it('renders Stat 2565 missing courses with dynamic categoryLabels and omits yearSem cleanly when undefined', () => {
    const statCategoryLabels = Object.fromEntries(
      Object.entries(STAT_REQUIREMENTS).map(([k, v]) => [k, v.shortNameTH || v.nameTH])
    );

    const { container } = render(
      <MissingCoursesView
        missing={statMissingCourses}
        curriculumName="วท.บ. สถิติประยุกต์และการวิเคราะห์ข้อมูล (2565)"
        categoryLabels={statCategoryLabels}
      />
    );

    expect(screen.getByText(/ขาดอีก 3 วิชา/)).toBeDefined();
    expect(screen.getByText('กลุ่มวิชาแกนวิทยาศาสตร์และคณิตศาสตร์')).toBeDefined();
    expect(screen.getByText('วิชาบังคับสถิติประยุกต์')).toBeDefined();
    expect(screen.getByText('การศึกษาทางเลือก')).toBeDefined();
    expect(screen.getByText('6 หน่วยกิต')).toBeDefined();

    // Stat courses have no yearSem; no calendar icon/tag should appear inside listitems
    const items = screen.getAllByRole('listitem');
    expect(items.length).toBe(3);
    for (const item of items) {
      expect(item.querySelector('svg.lucide-calendar')).toBeNull();
    }

    expectNoLegacyDarkClasses(container);
  });

  it('falls back accurately for all CS and Stat CategoryIds and legacy keys when categoryLabels is omitted', () => {
    const allCategoriesCourseList: CurriculumCourse[] = (
      [
        'ge_foundation',
        'ge_lang',
        'ge_science',
        'ge_elective',
        'math_mandatory',
        'cs_mandatory',
        'cs_elective',
        'stat_core',
        'stat_mandatory',
        'stat_elective',
        'alternative_study',
        'free_elective',
      ] as CategoryId[]
    ).map((cat, index) => ({
      code: `990000${index.toString().padStart(2, '0')}`,
      titleTH: `วิชาทดสอบ ${cat}`,
      titleEN: `TEST COURSE ${cat}`,
      credits: 3,
      category: cat,
      isMandatory: true,
    }));

    // Also verify legacy 'stat_track' and unknown category fallback defensively
    const legacyAndUnknown = [
      ...allCategoriesCourseList,
      {
        code: '99000098',
        titleTH: 'วิชาทางเลือกเก่า',
        titleEN: 'LEGACY TRACK',
        credits: 3,
        category: 'stat_track' as CategoryId,
        isMandatory: true,
      },
      {
        code: '99000099',
        titleTH: 'วิชาที่ไม่รู้จักหมวด',
        titleEN: 'UNKNOWN CATEGORY',
        credits: 3,
        category: 'custom_unknown' as CategoryId,
        isMandatory: true,
      },
    ];

    render(<MissingCoursesView missing={legacyAndUnknown} />);

    expect(screen.getByText('กลุ่มวิชาพื้นฐาน')).toBeDefined();
    expect(screen.getByText('กลุ่มภาษาและการสื่อสาร')).toBeDefined();
    expect(screen.getByText('กลุ่มเกณฑ์คณะวิทยาศาสตร์')).toBeDefined();
    expect(screen.getByText('กลุ่มวิชาเลือกทั่วไป')).toBeDefined();
    expect(screen.getByText('วิชาบังคับคณิตศาสตร์และสถิติ')).toBeDefined();
    expect(screen.getByText('วิชาบังคับวิทยาการคอมพิวเตอร์')).toBeDefined();
    expect(screen.getByText('วิชาเลือกวิทยาการคอมพิวเตอร์')).toBeDefined();
    expect(screen.getByText('กลุ่มวิชาแกนวิทยาศาสตร์และคณิตศาสตร์')).toBeDefined();
    expect(screen.getByText('วิชาบังคับสถิติประยุกต์')).toBeDefined();
    expect(screen.getByText('วิชาเลือกสถิติประยุกต์')).toBeDefined();
    expect(screen.getAllByText('การศึกษาทางเลือก').length).toBe(2);
    expect(screen.getByText('วิชาเลือกเสรี')).toBeDefined();
    expect(screen.getByText('วิชาบังคับ')).toBeDefined();
  });

  it('highlights only matching courses as กำลังศึกษาเทอมนี้ with whitespace/case-normalized lookup', () => {
    render(
      <MissingCoursesView
        missing={csMissingCourses}
        inProgressCourseCodes={new Set([' 05506233 '])}
      />
    );

    const items = screen.getAllByRole('listitem');
    expect(items.length).toBe(2);

    const calculusItem = items[0];
    const dataStructItem = items[1];

    const inProgressPill = within(calculusItem).getByText('กำลังศึกษาเทอมนี้');
    expect(inProgressPill.className).toContain('text-[#8F5407]');
    expect(inProgressPill.className).toContain('bg-[#FBF3DF]');
    expect(within(dataStructItem).queryByText('กำลังศึกษาเทอมนี้')).toBeNull();
  });

  it('highlights Core Choice Group entry as กำลังศึกษาเทอมนี้ when any choiceCodes option is in progress', () => {
    const choiceMissing: CurriculumCourse[] = [
      {
        code: '05106030 / 05206500 / 05306003',
        choiceCodes: ['05106030', '05206500', '05306003'],
        titleTH: 'เลือก 1 วิชา: เคมีทั่วไป / ชีววิทยาทั่วไป / ฟิสิกส์ทั่วไป',
        titleEN: 'Choose 1: General Chemistry / General Biology / General Physics',
        credits: 3,
        category: 'stat_core',
        yearSem: 'ชั้นปี 1 ภาคเรียนที่ 1',
        isMandatory: true,
      },
    ];

    render(
      <MissingCoursesView
        missing={choiceMissing}
        inProgressCourseCodes={new Set(['05206500'])}
      />
    );

    expect(screen.getByText('05106030 / 05206500 / 05306003')).toBeDefined();
    expect(screen.getByText('กำลังศึกษาเทอมนี้')).toBeDefined();
  });

  it('renders Emerald or Amber prerequisite readiness badges on missing courses when prerequisiteStatuses is provided', () => {
    const statPackageCourse: CurriculumCourse[] = [
      {
        code: '05406147',
        titleTH: 'โปรแกรมสำเร็จรูปเชิงสถิติ',
        titleEN: 'STATISTICAL PACKAGE',
        credits: 3,
        category: 'stat_mandatory',
        yearSem: 'ชั้นปี 3 ภาคเรียนที่ 1',
        isMandatory: true,
      },
    ];

    const { rerender } = render(
      <MissingCoursesView
        missing={statPackageCourse}
        prerequisiteStatuses={{
          '05406147': {
            courseCode: '05406147',
            isMet: false,
            requiredCourses: [{ code: '05406002', titleTH: 'หลักสถิติ' }],
            missingPrerequisites: [{ code: '05406002', titleTH: 'หลักสถิติ' }],
          },
        }}
      />
    );

    expect(screen.getByText(/ต้องผ่าน 05406002 หลักสถิติ ก่อน/)).toBeDefined();

    rerender(
      <MissingCoursesView
        missing={statPackageCourse}
        prerequisiteStatuses={{
          '05406147': {
            courseCode: '05406147',
            isMet: true,
            requiredCourses: [{ code: '05406002', titleTH: 'หลักสถิติ' }],
          },
        }}
      />
    );

    expect(screen.getByText(/ผ่านวิชาบังคับก่อนแล้ว/)).toBeDefined();
    expect(screen.queryByText(/ต้องผ่าน 05406002 หลักสถิติ ก่อน/)).toBeNull();
  });

  it('renders WCAG AA Emerald empty state when zero mandatory courses remain', () => {
    const { container } = render(
      <MissingCoursesView
        missing={[]}
        curriculumName="วท.บ. สถิติประยุกต์และการวิเคราะห์ข้อมูล"
      />
    );

    expect(screen.queryByRole('list')).toBeNull();

    const badge = screen.getByText('ผ่านครบทุกวิชา');
    expect(badge.className).toContain('bg-[#E8F3EC]');
    expect(badge.className).toContain('text-[#1E6B52]');

    const emptyHeading = screen.getByRole('heading', {
      level: 3,
      name: 'ผ่านวิชาบังคับครบถ้วนทุกรายวิชาแล้ว',
    });
    expect(emptyHeading.className).toContain('text-[#1E6B52]');
    expect(
      screen.getByText(/คุณได้ผ่านรายวิชาบังคับครบถ้วนตามเกณฑ์โครงสร้าง วท\.บ\. สถิติประยุกต์/)
    ).toBeDefined();

    expectNoLegacyDarkClasses(container);
  });

  it('exposes semantic section landmark, ordered h2 heading, ul/li list, aria-hidden icons, and responsive wrap guards', () => {
    const { container } = render(
      <MissingCoursesView
        missing={csMissingCourses}
        inProgressCourseCodes={new Set(['05506233'])}
      />
    );

    const section = container.querySelector('section');
    expect(section).not.toBeNull();
    const heading = screen.getByRole('heading', {
      level: 2,
      name: /วิชาบังคับที่ยังไม่ผ่าน/,
    });
    expect(section?.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(heading.id.length).toBeGreaterThan(0);

    expect(screen.getByRole('list')).toBeDefined();
    expect(screen.getAllByRole('listitem').length).toBe(2);

    const svgs = container.querySelectorAll('svg');
    expect(svgs.length).toBeGreaterThan(0);
    for (const svg of svgs) {
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    }

    // Mobile overflow / word-cramping guard
    expect(container.innerHTML).toContain('min-w-0');
    expect(container.innerHTML).toContain('break-words');
    expect(container.innerHTML).not.toContain('max-h-[420px]');
  });

  it('filters missing courses by search query and quick filter chips with empty-state reset', () => {
    render(
      <MissingCoursesView
        missing={csMissingCourses}
        inProgressCourseCodes={new Set(['05506233'])}
        prerequisiteStatuses={{
          '05506013': {
            courseCode: '05506013',
            isMet: false,
            requiredCourses: [{ code: '05506003', titleTH: 'หลักการเขียนโปรแกรม' }],
            missingPrerequisites: [{ code: '05506003', titleTH: 'หลักการเขียนโปรแกรม' }],
          },
        }}
      />
    );

    // Filter chip: not enrolled
    fireEvent.click(screen.getByRole('button', { name: 'ยังไม่ลงเลย (1)' }));
    expect(screen.getByText('05506013')).toBeDefined();
    expect(screen.queryByText('05506233')).toBeNull();

    // Filter chip: in-progress
    fireEvent.click(screen.getByRole('button', { name: 'กำลังเรียนเทอมนี้ (1)' }));
    expect(screen.getByText('05506233')).toBeDefined();
    expect(screen.queryByText('05506013')).toBeNull();

    // Filter chip: prerequisite-ready
    fireEvent.click(screen.getByRole('button', { name: 'ไม่ติดวิชาบังคับก่อน (1)' }));
    expect(screen.getByText('05506233')).toBeDefined();
    expect(screen.queryByText('05506013')).toBeNull();

    // Reset back to all and test search input + empty result reset
    fireEvent.click(screen.getByRole('button', { name: 'ทั้งหมด (2)' }));
    const searchInput = screen.getByLabelText('ค้นหารหัสวิชาหรือชื่อรายวิชาที่ยังขาด');
    fireEvent.change(searchInput, { target: { value: 'โครงสร้างข้อมูล' } });
    expect(screen.getByText('05506013')).toBeDefined();
    expect(screen.queryByText('05506233')).toBeNull();

    fireEvent.change(searchInput, { target: { value: '99999999' } });
    expect(screen.getByText('ไม่พบรายวิชาที่ตรงกับเงื่อนไขการค้นหาหรือตัวกรอง')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'ล้างคำค้นหาและตัวกรอง' }));
    expect(screen.getByText('05506233')).toBeDefined();
    expect(screen.getByText('05506013')).toBeDefined();
  });
});

describe('InProgressView — Pearl White & Red Redesign', () => {
  const sampleCourses: CourseEntry[] = [
    {
      code: '05506099',
      title: 'SPECIAL PROBLEM 2',
      credits: 3,
      grade: '',
      semester: '2/2567',
      isCompleted: false,
    },
    {
      code: '05506099',
      title: 'SPECIAL PROBLEM 2 (RETAKE)',
      credits: 3,
      grade: '',
      semester: '1/2568',
      isCompleted: false,
    },
    {
      code: '90201099',
      title: 'PHYSICAL EDUCATION ACTIVITY',
      credits: 1,
      grade: '',
      semester: '',
      isCompleted: false,
    },
  ];

  it('renders populated courses, sums total credits accurately, handles duplicate codes across semesters, and omits empty semester tags', () => {
    const { container } = render(<InProgressView courses={sampleCourses} />);

    const summaryBadge = screen.getByText('3 วิชา (7 หน่วยกิต)');
    expect(summaryBadge.className).toContain('bg-[#FBF3DF]');
    expect(summaryBadge.className).toContain('text-[#8F5407]');
    expect(summaryBadge.className).toContain('tabular-nums');

    const items = screen.getAllByRole('listitem');
    expect(items.length).toBe(3);

    expect(within(items[0]).getByText('05506099')).toBeDefined();
    expect(within(items[0]).getByText('2/2567')).toBeDefined();
    expect(within(items[0]).getByText('3 หน่วยกิต')).toBeDefined();
    expect(within(items[0]).getByText('กำลังศึกษา')).toBeDefined();

    expect(within(items[1]).getByText('SPECIAL PROBLEM 2 (RETAKE)')).toBeDefined();
    expect(within(items[1]).getByText('1/2568')).toBeDefined();

    expect(within(items[2]).getByText('90201099')).toBeDefined();
    expect(within(items[2]).getByText('1 หน่วยกิต')).toBeDefined();
    // Empty semester must not render a stray calendar pill
    expect(items[2].querySelector('svg.lucide-calendar')).toBeNull();

    // Warm Honey-Ochre WCAG AA token verification
    const codeChip = within(items[0]).getByText('05506099');
    expect(codeChip.className).toContain('text-[#8F5407]');
    expect(codeChip.className).toContain('bg-[#FBF3DF]');
    expect(codeChip.className).toContain('tabular-nums');

    expectNoLegacyDarkClasses(container);
  });

  it('renders clean Soft Oat Paper light empty state when no courses are in progress', () => {
    const { container } = render(<InProgressView courses={[]} />);

    expect(screen.getByText('0 วิชา (0 หน่วยกิต)')).toBeDefined();
    expect(screen.queryByRole('list')).toBeNull();
    expect(
      screen.getByText(
        'ไม่มีรายวิชาที่กำลังศึกษาอยู่ในขณะนี้ (บันทึกผลการเรียนครบทุกภาคการศึกษาแล้ว)'
      )
    ).toBeDefined();

    expect(container.innerHTML).toContain('bg-[#F5F2EB]');
    expect(container.innerHTML).toContain('text-[#575248]');
    expectNoLegacyDarkClasses(container);
  });

  it('exposes semantic section landmark, ordered h2 heading, aria-hidden icons, and responsive wrap guards', () => {
    const { container } = render(<InProgressView courses={sampleCourses} />);

    const section = container.querySelector('section');
    expect(section).not.toBeNull();
    const heading = screen.getByRole('heading', {
      level: 2,
      name: /รายวิชาที่กำลังศึกษา/,
    });
    expect(section?.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(heading.id.length).toBeGreaterThan(0);

    const svgs = container.querySelectorAll('svg');
    expect(svgs.length).toBeGreaterThan(0);
    for (const svg of svgs) {
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    }

    expect(container.innerHTML).toContain('min-w-0');
    expect(container.innerHTML).toContain('break-words');
    expect(container.innerHTML).not.toContain('max-h-[380px]');
  });

  it('renders Amber prerequisite warning badge on in-progress courses with unmet prerequisites and hides it when met', () => {
    const statInProgress: CourseEntry[] = [
      {
        code: '05406174',
        title: 'STATISTICAL PACKAGE',
        credits: 3,
        grade: '',
        semester: '1/2569',
        isCompleted: false,
      },
    ];

    const { rerender } = render(
      <InProgressView
        courses={statInProgress}
        codeAliases={{ '05406174': '05406147' }}
        prerequisiteStatuses={{
          '05406147': {
            courseCode: '05406147',
            isMet: false,
            requiredCourses: [{ code: '05406002', titleTH: 'หลักสถิติ' }],
            missingPrerequisites: [{ code: '05406002', titleTH: 'หลักสถิติ' }],
          },
        }}
      />
    );

    expect(screen.getByText(/ยังไม่มีผลผ่านวิชาบังคับก่อน: 05406002 หลักสถิติ/)).toBeDefined();

    rerender(
      <InProgressView
        courses={statInProgress}
        codeAliases={{ '05406174': '05406147' }}
        prerequisiteStatuses={{
          '05406147': {
            courseCode: '05406147',
            isMet: true,
            requiredCourses: [{ code: '05406002', titleTH: 'หลักสถิติ' }],
          },
        }}
      />
    );

    expect(screen.queryByText(/ยังไม่มีผลผ่านวิชาบังคับก่อน/)).toBeNull();
  });
});
