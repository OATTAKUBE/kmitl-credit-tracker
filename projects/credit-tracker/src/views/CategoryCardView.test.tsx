import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CategoryCardView } from './CategoryCardView';
import type { CategoryProgress } from '../models/types';

const mockCategory: CategoryProgress = {
  id: 'math_mandatory',
  nameTH: 'หมวดวิชาเฉพาะ - วิชาบังคับทางคณิตศาสตร์และสถิติ',
  shortNameTH: 'วิชาบังคับคณิตศาสตร์และสถิติ',
  groupTH: 'หมวดวิชาเฉพาะ',
  nameEN: 'Math & Statistics Mandatory',
  requiredCredits: 18,
  earnedCredits: 12,
  inProgressCredits: 3,
  courses: [
    {
      code: '05506232',
      title: 'MATHEMATICS FOR COMPUTER SCIENCE',
      credits: 3,
      grade: 'A',
      isCompleted: true,
      semester: '1/2564',
    },
  ],
  isMet: false,
};

const mockCompletedCategory: CategoryProgress = {
  id: 'ge_foundation',
  nameTH: 'หมวดวิชาศึกษาทั่วไป - กลุ่มวิชาพื้นฐาน',
  shortNameTH: 'กลุ่มวิชาพื้นฐาน',
  groupTH: 'หมวดวิชาศึกษาทั่วไป',
  nameEN: 'GE Foundation',
  requiredCredits: 6,
  earnedCredits: 6,
  inProgressCredits: 0,
  courses: [],
  isMet: true,
};

describe('CategoryCardView Component', () => {
  it('should render category name, shortNameTH, groupTH, and credit counts', () => {
    render(<CategoryCardView category={mockCategory} />);
    expect(screen.getByText('วิชาบังคับคณิตศาสตร์และสถิติ')).toBeDefined();
    expect(screen.getByText('หมวดวิชาเฉพาะ')).toBeDefined();
    expect(screen.getByText('Math & Statistics Mandatory')).toBeDefined();
    expect(screen.getByText(/12 \/ 18/)).toBeDefined();
  });

  it('should fallback to nameTH if shortNameTH is not provided and fallback group pill when groupTH is omitted', () => {
    const noShortNameCategory: CategoryProgress = {
      ...mockCategory,
      shortNameTH: undefined,
      groupTH: undefined,
      nameTH: 'วิชาบังคับ คณิตศาสตร์/สถิติ',
    };
    render(<CategoryCardView category={noShortNameCategory} />);
    expect(screen.getByText('วิชาบังคับ คณิตศาสตร์/สถิติ')).toBeDefined();
    expect(screen.getByText('หมวดวิชา')).toBeDefined();
  });

  it('should render "ยังไม่ครบ" badge when category is not met', () => {
    render(<CategoryCardView category={mockCategory} />);
    expect(screen.getByText(/ยังไม่ครบ/)).toBeDefined();
  });

  it('should render "ผ่านแล้ว" badge when category is met', () => {
    render(<CategoryCardView category={mockCompletedCategory} />);
    expect(screen.getByText(/ผ่านแล้ว/)).toBeDefined();
  });

  it('should display in-progress credits indicator if greater than 0 and hide when 0', () => {
    const { rerender } = render(<CategoryCardView category={mockCategory} />);
    expect(screen.getByText(/กำลังเรียน 3 นก\./)).toBeDefined();

    rerender(<CategoryCardView category={mockCompletedCategory} />);
    expect(screen.queryByText(/กำลังเรียน/)).toBeNull();
  });

  it('should expand and collapse course list with proper aria-expanded and aria-controls attributes', () => {
    render(<CategoryCardView category={mockCategory} />);

    expect(screen.queryByText('MATHEMATICS FOR COMPUTER SCIENCE')).toBeNull();

    const toggleButton = screen.getByRole('button', { name: /ดูรายวิชาที่นับแล้ว/ });
    expect(toggleButton.getAttribute('aria-expanded')).toBe('false');
    const controlledId = toggleButton.getAttribute('aria-controls');
    expect(controlledId).toBeTruthy();

    fireEvent.click(toggleButton);

    expect(toggleButton.getAttribute('aria-expanded')).toBe('true');
    const courseList = screen.getByRole('list');
    expect(courseList.getAttribute('id')).toBe(controlledId);
    expect(screen.getByText('MATHEMATICS FOR COMPUTER SCIENCE')).toBeDefined();
    expect(screen.getByText('05506232')).toBeDefined();
    expect(screen.getByText('A')).toBeDefined();

    const collapseButton = screen.getByRole('button', { name: /ซ่อนรายวิชา/ });
    fireEvent.click(collapseButton);
    expect(collapseButton.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText('MATHEMATICS FOR COMPUTER SCIENCE')).toBeNull();
  });

  it('should cap progress bar at 100% when earned credits exceed required credits and show excess badge on free_elective', () => {
    const overflowFreeElective: CategoryProgress = {
      id: 'free_elective',
      nameTH: 'หมวดวิชาเลือกเสรี',
      shortNameTH: 'วิชาเลือกเสรี',
      groupTH: 'หมวดวิชาเลือกเสรี',
      nameEN: 'Free Electives',
      requiredCredits: 6,
      earnedCredits: 9,
      inProgressCredits: 3,
      courses: [],
      isMet: true,
    };

    render(<CategoryCardView category={overflowFreeElective} />);

    const progressBar = screen.getByRole('progressbar');
    expect(progressBar.getAttribute('aria-valuenow')).toBe('100');
    expect(screen.getByText('100%')).toBeDefined();
    expect(screen.getByText('เกินเกณฑ์ +3 นก.')).toBeDefined();

    const barSegments = Array.from(progressBar.children) as HTMLElement[];
    expect(barSegments).toHaveLength(1);
    expect(barSegments[0].style.width).toBe('100%');
  });

  it('should guard requiredCredits === 0 and render 0%', () => {
    const zeroRequired: CategoryProgress = {
      ...mockCompletedCategory,
      requiredCredits: 0,
      earnedCredits: 3,
    };

    render(<CategoryCardView category={zeroRequired} />);
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar.getAttribute('aria-valuenow')).toBe('0');
    expect(screen.getByText('0%')).toBeDefined();
  });

  it('should distinguish completed courses (grade badge) from in-progress courses (amber badge) without blank grade pills', () => {
    const mixedCoursesCategory: CategoryProgress = {
      ...mockCategory,
      courses: [
        {
          code: '05506232',
          title: 'MATHEMATICS FOR COMPUTER SCIENCE',
          credits: 3,
          grade: 'A',
          isCompleted: true,
          semester: '1/2564',
        },
        {
          code: '05506231',
          title: 'STATISTICS AND PROBABILITY',
          credits: 3,
          grade: '',
          isCompleted: false,
          semester: '2/2567',
        },
      ],
    };

    render(<CategoryCardView category={mixedCoursesCategory} />);
    expect(screen.getByText('นับหน่วยกิตแล้ว 1 วิชา · กำลังเรียน 1 วิชา')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /ดูรายวิชาที่นับแล้ว/ }));

    expect(screen.getByText('A')).toBeDefined();
    expect(screen.getByText('กำลังเรียน')).toBeDefined();
  });

  it('should tag Elective Overflow courses in free_elective without tagging regular free electives', () => {
    const freeElectiveWithOverflow: CategoryProgress = {
      id: 'free_elective',
      nameTH: 'หมวดวิชาเลือกเสรี',
      shortNameTH: 'วิชาเลือกเสรี',
      groupTH: 'หมวดวิชาเลือกเสรี',
      nameEN: 'Free Electives',
      requiredCredits: 6,
      earnedCredits: 12,
      inProgressCredits: 0,
      courses: [
        {
          code: '01006001',
          title: 'FREE ELECTIVE ART',
          credits: 3,
          grade: 'A',
          isCompleted: true,
          semester: '1/2565',
        },
        {
          code: '90642106',
          title: 'PHOTOGRAPHY FOR DAILY LIFE',
          credits: 3,
          grade: 'B+',
          isCompleted: true,
          semester: '2/2565',
        },
        {
          code: '05506907',
          title: 'COMPUTER GRAPHICS',
          credits: 3,
          grade: 'A',
          isCompleted: true,
          semester: '1/2566',
        },
        {
          code: '05406901',
          title: 'DATA VISUALIZATION',
          credits: 3,
          grade: 'B',
          isCompleted: true,
          semester: '2/2566',
        },
      ],
      isMet: true,
    };

    render(<CategoryCardView category={freeElectiveWithOverflow} />);
    fireEvent.click(screen.getByRole('button', { name: /ดูรายวิชาที่นับแล้ว/ }));

    expect(screen.getByText('01006001')).toBeDefined();
    expect(screen.getByText('90642106')).toBeDefined();
    expect(screen.getByText('05506907')).toBeDefined();
    expect(screen.getByText('05406901')).toBeDefined();
    expect(screen.getAllByText('โอนส่วนเกิน')).toHaveLength(3);
  });

  it('scopes Elective Overflow detection to active curriculumId and trims whitespace-only grades', () => {
    const csFreeElective: CategoryProgress = {
      id: 'free_elective',
      nameTH: 'หมวดวิชาเลือกเสรี',
      shortNameTH: 'วิชาเลือกเสรี',
      groupTH: 'หมวดวิชาเลือกเสรี',
      nameEN: 'Free Electives',
      requiredCredits: 6,
      earnedCredits: 6,
      inProgressCredits: 3,
      courses: [
        {
          code: '05506907',
          title: 'CS OVERFLOW ELECTIVE',
          credits: 3,
          grade: '   ',
          isCompleted: true,
          semester: '1/2566',
        },
        {
          code: '05406901',
          title: 'DIRECT STAT COURSE TAKEN AS CS FREE ELECTIVE',
          credits: 3,
          grade: 'B',
          isCompleted: true,
          semester: '2/2566',
        },
        {
          code: '90642106',
          title: 'GE OVERFLOW',
          credits: 3,
          grade: '   ',
          isCompleted: false,
          semester: '2/2567',
        },
      ],
      isMet: true,
    };

    render(<CategoryCardView category={csFreeElective} curriculumId="cs_2564" />);
    fireEvent.click(screen.getByRole('button', { name: /ดูรายวิชาที่นับแล้ว/ }));

    expect(screen.getAllByText('โอนส่วนเกิน')).toHaveLength(2);
    expect(screen.getByText('ผ่าน')).toBeDefined();
    expect(screen.getByText('กำลังเรียน')).toBeDefined();
  });
});
