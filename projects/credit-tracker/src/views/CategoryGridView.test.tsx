import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CategoryGridView } from './CategoryGridView';
import {
  aggregateMajorGroups,
  filterCategoriesByGroup,
  isElectiveOverflowCourse,
} from './curriculumHierarchy';
import { CS_ORDERED_CATEGORIES, CS_REQUIREMENTS } from '../models/curriculums/cs2564';
import { STAT_ORDERED_CATEGORIES, STAT_REQUIREMENTS } from '../models/curriculums/stat2565';
import type { CategoryId, CategoryProgress } from '../models/types';

function buildCategoriesFromCurriculum(
  orderedIds: readonly CategoryId[],
  requirements: Record<string, { nameTH: string; shortNameTH: string; groupTH: string; nameEN: string; requiredCredits: number }>,
  overrides: Partial<Record<CategoryId, Partial<CategoryProgress>>> = {}
): Record<string, CategoryProgress> {
  const result: Record<string, CategoryProgress> = {};
  for (const id of orderedIds) {
    const req = requirements[id];
    const override = overrides[id] ?? {};
    const requiredCredits = override.requiredCredits ?? req.requiredCredits;
    const earnedCredits = override.earnedCredits ?? requiredCredits;
    const inProgressCredits = override.inProgressCredits ?? 0;

    result[id] = {
      id,
      nameTH: override.nameTH ?? req.nameTH,
      shortNameTH: 'shortNameTH' in override ? override.shortNameTH : req.shortNameTH,
      groupTH: 'groupTH' in override ? override.groupTH : req.groupTH,
      nameEN: 'nameEN' in override ? override.nameEN : req.nameEN,
      requiredCredits,
      earnedCredits,
      inProgressCredits,
      courses: override.courses ?? [],
      isMet: override.isMet ?? earnedCredits >= requiredCredits,
    };
  }
  return result;
}

describe('curriculumHierarchy helper', () => {
  it('aggregates CS 2564 (8 categories) into 3 Major Groups with exact raw totals', () => {
    const csCategories = buildCategoriesFromCurriculum(CS_ORDERED_CATEGORIES, CS_REQUIREMENTS, {
      ge_foundation: { earnedCredits: 6, inProgressCredits: 0, isMet: true },
      ge_lang: { earnedCredits: 6, inProgressCredits: 3, isMet: false },
      ge_elective: { earnedCredits: 12, inProgressCredits: 3, isMet: false },
      math_mandatory: { earnedCredits: 18, inProgressCredits: 0, isMet: true },
      cs_mandatory: { earnedCredits: 51, inProgressCredits: 6, isMet: false },
      cs_elective: { earnedCredits: 15, inProgressCredits: 3, isMet: false },
      alternative_study: { earnedCredits: 3, inProgressCredits: 3, isMet: false },
      free_elective: { earnedCredits: 9, inProgressCredits: 0, isMet: true },
    });

    const groups = aggregateMajorGroups(csCategories, CS_ORDERED_CATEGORIES);
    expect(groups).toHaveLength(3);

    const [ge, major, free] = groups;
    expect(ge.id).toBe('general_education');
    expect(ge.numberedTitleTH).toBe('1. หมวดวิชาศึกษาทั่วไป');
    expect(ge.categoryCount).toBe(3);
    expect(ge.metCategoryCount).toBe(1);
    expect(ge.requiredCredits).toBe(30);
    expect(ge.earnedCredits).toBe(24);
    expect(ge.inProgressCredits).toBe(6);
    expect(ge.earnedPercentage).toBe(80);
    expect(ge.inProgressPercentage).toBe(20);
    expect(ge.isMet).toBe(false);

    expect(major.id).toBe('major_courses');
    expect(major.numberedTitleTH).toBe('2. หมวดวิชาเฉพาะ');
    expect(major.categoryCount).toBe(4);
    expect(major.metCategoryCount).toBe(1);
    expect(major.requiredCredits).toBe(99);
    expect(major.earnedCredits).toBe(87);
    expect(major.inProgressCredits).toBe(12);
    expect(major.isMet).toBe(false);

    expect(free.id).toBe('free_elective');
    expect(free.numberedTitleTH).toBe('3. หมวดวิชาเลือกเสรี');
    expect(free.categoryCount).toBe(1);
    expect(free.metCategoryCount).toBe(1);
    expect(free.requiredCredits).toBe(6);
    expect(free.earnedCredits).toBe(9);
    expect(free.earnedPercentage).toBe(100);
    expect(free.inProgressPercentage).toBe(0);
    expect(free.isMet).toBe(true);
  });

  it('aggregates Stat 2565 (9 categories including ge_science and stat_core) into 3 Major Groups', () => {
    const statCategories = buildCategoriesFromCurriculum(STAT_ORDERED_CATEGORIES, STAT_REQUIREMENTS, {
      ge_science: { earnedCredits: 6, inProgressCredits: 3, isMet: false },
      stat_core: { earnedCredits: 12, inProgressCredits: 3, isMet: false },
    });

    const groups = aggregateMajorGroups(statCategories, STAT_ORDERED_CATEGORIES);
    expect(groups).toHaveLength(3);

    const [ge, major, free] = groups;
    expect(ge.categoryCount).toBe(4);
    expect(ge.requiredCredits).toBe(30);
    expect(ge.earnedCredits).toBe(27);
    expect(ge.inProgressCredits).toBe(3);
    expect(ge.categories.map((c) => c.id)).toContain('ge_science');

    expect(major.categoryCount).toBe(4);
    expect(major.requiredCredits).toBe(91);
    expect(major.earnedCredits).toBe(88);
    expect(major.inProgressCredits).toBe(3);
    expect(major.categories.map((c) => c.id)).toEqual([
      'stat_core',
      'stat_mandatory',
      'stat_elective',
      'alternative_study',
    ]);

    expect(free.categoryCount).toBe(1);
    expect(free.requiredCredits).toBe(6);
    expect(free.earnedCredits).toBe(6);
  });

  it('falls back to canonical CategoryId -> groupTH mapping and canonical order when groupTH and orderedCategoryIds are omitted', () => {
    const allTwelveCategories: Record<string, CategoryProgress> = {
      free_elective: { id: 'free_elective', nameTH: 'หมวดวิชาเลือกเสรี', requiredCredits: 6, earnedCredits: 6, inProgressCredits: 0, courses: [], isMet: true },
      stat_elective: { id: 'stat_elective', nameTH: 'วิชาเลือกสถิติ', requiredCredits: 15, earnedCredits: 15, inProgressCredits: 0, courses: [], isMet: true },
      stat_mandatory: { id: 'stat_mandatory', nameTH: 'วิชาบังคับสถิติ', requiredCredits: 55, earnedCredits: 55, inProgressCredits: 0, courses: [], isMet: true },
      stat_core: { id: 'stat_core', nameTH: 'วิชาแกน', requiredCredits: 15, earnedCredits: 15, inProgressCredits: 0, courses: [], isMet: true },
      alternative_study: { id: 'alternative_study', nameTH: 'การศึกษาทางเลือก', requiredCredits: 6, earnedCredits: 6, inProgressCredits: 0, courses: [], isMet: true },
      cs_elective: { id: 'cs_elective', nameTH: 'วิชาเลือก CS', requiredCredits: 18, earnedCredits: 18, inProgressCredits: 0, courses: [], isMet: true },
      cs_mandatory: { id: 'cs_mandatory', nameTH: 'วิชาบังคับ CS', requiredCredits: 57, earnedCredits: 57, inProgressCredits: 0, courses: [], isMet: true },
      math_mandatory: { id: 'math_mandatory', nameTH: 'วิชาบังคับคณิต', requiredCredits: 18, earnedCredits: 18, inProgressCredits: 0, courses: [], isMet: true },
      ge_elective: { id: 'ge_elective', nameTH: 'GE เลือก', requiredCredits: 15, earnedCredits: 15, inProgressCredits: 0, courses: [], isMet: true },
      ge_science: { id: 'ge_science', nameTH: 'GE วิทย์', requiredCredits: 9, earnedCredits: 9, inProgressCredits: 0, courses: [], isMet: true },
      ge_lang: { id: 'ge_lang', nameTH: 'GE ภาษา', requiredCredits: 9, earnedCredits: 9, inProgressCredits: 0, courses: [], isMet: true },
      ge_foundation: { id: 'ge_foundation', nameTH: 'GE พื้นฐาน', requiredCredits: 6, earnedCredits: 6, inProgressCredits: 0, courses: [], isMet: true },
    };

    const groups = aggregateMajorGroups(allTwelveCategories);
    expect(groups[0].categories.map((c) => c.id)).toEqual([
      'ge_foundation',
      'ge_lang',
      'ge_science',
      'ge_elective',
    ]);
    expect(groups[1].categories.map((c) => c.id)).toEqual([
      'math_mandatory',
      'cs_mandatory',
      'cs_elective',
      'stat_core',
      'stat_mandatory',
      'stat_elective',
      'alternative_study',
    ]);
    expect(groups[2].categories.map((c) => c.id)).toEqual(['free_elective']);
  });

  it('caps Major Group percentages at 100%, guards requiredCredits <= 0, and requires every sub-category to be met for group isMet', () => {
    const categories: Record<string, CategoryProgress> = {
      ge_foundation: { id: 'ge_foundation', nameTH: 'GE พื้นฐาน', requiredCredits: 6, earnedCredits: 9, inProgressCredits: 0, courses: [], isMet: true },
      ge_lang: { id: 'ge_lang', nameTH: 'GE ภาษา', requiredCredits: 9, earnedCredits: 12, inProgressCredits: 0, courses: [], isMet: true },
      ge_elective: { id: 'ge_elective', nameTH: 'GE เลือก', requiredCredits: 15, earnedCredits: 9, inProgressCredits: 3, courses: [], isMet: false },
      free_elective: { id: 'free_elective', nameTH: 'เลือกเสรี', requiredCredits: 0, earnedCredits: 3, inProgressCredits: 3, courses: [], isMet: true },
    };

    const groups = aggregateMajorGroups(categories);
    const ge = groups.find((g) => g.id === 'general_education');
    const free = groups.find((g) => g.id === 'free_elective');

    expect(ge).toBeDefined();
    expect(ge?.earnedCredits).toBe(30);
    expect(ge?.requiredCredits).toBe(30);
    expect(ge?.earnedPercentage).toBe(100);
    expect(ge?.inProgressPercentage).toBe(0);
    expect(ge?.isMet).toBe(false);

    expect(free?.earnedPercentage).toBe(0);
    expect(free?.inProgressPercentage).toBe(0);

    expect(filterCategoriesByGroup(groups, 'all')).toHaveLength(4);
    expect(filterCategoriesByGroup(groups, 'general_education')).toHaveLength(3);
    expect(filterCategoriesByGroup(groups, 'major_courses')).toHaveLength(0);
  });

  it('detects Elective Overflow courses only inside free_elective', () => {
    expect(isElectiveOverflowCourse('free_elective', '90642106')).toBe(true);
    expect(isElectiveOverflowCourse('free_elective', '05506907')).toBe(true);
    expect(isElectiveOverflowCourse('free_elective', '05406901')).toBe(true);
    expect(isElectiveOverflowCourse('free_elective', '05306003', 'stat_2565')).toBe(true);
    expect(isElectiveOverflowCourse('free_elective', '96641007', 'stat_2565')).toBe(true);
    expect(isElectiveOverflowCourse('free_elective', '01006001')).toBe(false);
    expect(isElectiveOverflowCourse('ge_elective', '90642106')).toBe(false);
    expect(isElectiveOverflowCourse('cs_elective', '05506907')).toBe(false);
  });
});

describe('CategoryGridView Component', () => {
  it('renders Level 1 3 Major Group cards, "ดูทั้งหมด" active by default, and all 8 CS 2564 categories', () => {
    const csCategories = buildCategoriesFromCurriculum(CS_ORDERED_CATEGORIES, CS_REQUIREMENTS, {
      ge_lang: { earnedCredits: 6, inProgressCredits: 3, isMet: false },
      free_elective: { earnedCredits: 9, inProgressCredits: 0, isMet: true },
    });

    render(<CategoryGridView categories={csCategories} orderedCategoryIds={CS_ORDERED_CATEGORIES} />);

    expect(screen.getByText('ความคืบหน้ารายหมวดวิชา (Curriculum Categories)')).toBeDefined();

    const allButton = screen.getByRole('button', { name: /ดูทั้งหมด/ });
    expect(allButton.getAttribute('aria-pressed')).toBe('true');

    const geButton = screen.getByRole('button', { name: /1\. หมวดวิชาศึกษาทั่วไป/ });
    const majorButton = screen.getByRole('button', { name: /2\. หมวดวิชาเฉพาะ/ });
    const freeButton = screen.getByRole('button', { name: /3\. หมวดวิชาเลือกเสรี/ });
    expect(geButton.getAttribute('aria-pressed')).toBe('false');
    expect(majorButton.getAttribute('aria-pressed')).toBe('false');
    expect(freeButton.getAttribute('aria-pressed')).toBe('false');

    expect(screen.getByText('แสดง 8 จาก 8 กลุ่มวิชา')).toBeDefined();
    expect(screen.getByText('กลุ่มวิชาพื้นฐาน')).toBeDefined();
    expect(screen.getByText('วิชาบังคับวิทยาการคอมพิวเตอร์')).toBeDefined();
    expect(screen.getByText('วิชาเลือกเสรี')).toBeDefined();
  });

  it('filters CS 2564 categories by Major Group and restores all via "ดูทั้งหมด" or re-clicking active group', () => {
    const csCategories = buildCategoriesFromCurriculum(CS_ORDERED_CATEGORIES, CS_REQUIREMENTS);

    render(<CategoryGridView categories={csCategories} orderedCategoryIds={CS_ORDERED_CATEGORIES} />);

    const geButton = screen.getByRole('button', { name: /1\. หมวดวิชาศึกษาทั่วไป/ });
    fireEvent.click(geButton);

    expect(geButton.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: /ดูทั้งหมด/ }).getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByText('แสดง 3 จาก 8 กลุ่มวิชา')).toBeDefined();
    expect(screen.getByText('กลุ่มวิชาพื้นฐาน')).toBeDefined();
    expect(screen.queryByText('วิชาบังคับวิทยาการคอมพิวเตอร์')).toBeNull();
    expect(screen.queryByText('วิชาเลือกเสรี')).toBeNull();

    const majorButton = screen.getByRole('button', { name: /2\. หมวดวิชาเฉพาะ/ });
    fireEvent.click(majorButton);

    expect(majorButton.getAttribute('aria-pressed')).toBe('true');
    expect(geButton.getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByText('แสดง 4 จาก 8 กลุ่มวิชา')).toBeDefined();
    expect(screen.getByText('วิชาบังคับวิทยาการคอมพิวเตอร์')).toBeDefined();
    expect(screen.queryByText('กลุ่มวิชาพื้นฐาน')).toBeNull();

    // Re-clicking active group restores all 8 categories
    fireEvent.click(majorButton);
    expect(majorButton.getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByText('แสดง 8 จาก 8 กลุ่มวิชา')).toBeDefined();

    // Filter to Free Elective then restore via "ดูทั้งหมด"
    const freeButton = screen.getByRole('button', { name: /3\. หมวดวิชาเลือกเสรี/ });
    fireEvent.click(freeButton);
    expect(screen.getByText('แสดง 1 จาก 8 กลุ่มวิชา')).toBeDefined();
    expect(screen.getByText('วิชาเลือกเสรี')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /ดูทั้งหมด/ }));
    expect(screen.getByText('แสดง 8 จาก 8 กลุ่มวิชา')).toBeDefined();
  });

  it('adapts dynamically to Stat 2565 (9 categories: 4 GE, 4 Major, 1 Free Elective)', () => {
    const statCategories = buildCategoriesFromCurriculum(STAT_ORDERED_CATEGORIES, STAT_REQUIREMENTS);

    render(<CategoryGridView categories={statCategories} orderedCategoryIds={STAT_ORDERED_CATEGORIES} />);

    expect(screen.getByText('แสดง 9 จาก 9 กลุ่มวิชา')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /1\. หมวดวิชาศึกษาทั่วไป/ }));
    expect(screen.getByText('แสดง 4 จาก 9 กลุ่มวิชา')).toBeDefined();
    expect(screen.getByText('กลุ่มเกณฑ์คณะวิทยาศาสตร์')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /2\. หมวดวิชาเฉพาะ/ }));
    expect(screen.getByText('แสดง 4 จาก 9 กลุ่มวิชา')).toBeDefined();
    expect(screen.getByText('กลุ่มวิชาแกนวิทยาศาสตร์และคณิตศาสตร์')).toBeDefined();
    expect(screen.getByText('วิชาบังคับสถิติประยุกต์')).toBeDefined();
    expect(screen.getByText('วิชาเลือกสถิติประยุกต์')).toBeDefined();
  });

  it('supports Level 3 drill-down inside filtered Major Group including Elective Overflow and in-progress courses', () => {
    const csCategories = buildCategoriesFromCurriculum(CS_ORDERED_CATEGORIES, CS_REQUIREMENTS, {
      free_elective: {
        earnedCredits: 6,
        inProgressCredits: 3,
        isMet: true,
        courses: [
          {
            code: '01006001',
            title: 'INTRO TO PHILOSOPHY',
            credits: 3,
            grade: 'A',
            semester: '1/2565',
            isCompleted: true,
          },
          {
            code: '90642106',
            title: 'CREATIVE THINKING',
            credits: 3,
            grade: 'B+',
            semester: '2/2565',
            isCompleted: true,
          },
          {
            code: '05506907',
            title: 'CLOUD COMPUTING',
            credits: 3,
            grade: '',
            semester: '2/2567',
            isCompleted: false,
          },
        ],
      },
    });

    render(<CategoryGridView categories={csCategories} orderedCategoryIds={CS_ORDERED_CATEGORIES} />);

    fireEvent.click(screen.getByRole('button', { name: /3\. หมวดวิชาเลือกเสรี/ }));
    expect(screen.getByText('แสดง 1 จาก 8 กลุ่มวิชา')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /ดูรายวิชาที่นับแล้ว/ }));
    expect(screen.getByText('INTRO TO PHILOSOPHY')).toBeDefined();
    expect(screen.getByText('CREATIVE THINKING')).toBeDefined();
    expect(screen.getByText('CLOUD COMPUTING')).toBeDefined();
    expect(screen.getAllByText('โอนส่วนเกิน')).toHaveLength(2);
    expect(screen.getByText('กำลังเรียน')).toBeDefined();
  });

  it('keeps exact "หมวดวิชาเลือกเสรี" text unique when groupTH and shortNameTH are omitted (Views.test.tsx regression guard)', () => {
    const syntheticCategories: Record<string, CategoryProgress> = {
      ge_foundation: { id: 'ge_foundation', nameTH: 'หมวดวิชาศึกษาทั่วไป - กลุ่มวิชาพื้นฐาน', requiredCredits: 6, earnedCredits: 6, inProgressCredits: 0, courses: [], isMet: true },
      ge_lang: { id: 'ge_lang', nameTH: 'หมวดวิชาศึกษาทั่วไป - กลุ่มวิชาด้านภาษาและการสื่อสาร', requiredCredits: 9, earnedCredits: 9, inProgressCredits: 0, courses: [], isMet: true },
      ge_elective: { id: 'ge_elective', nameTH: 'หมวดวิชาศึกษาทั่วไป - กลุ่มวิชาเลือก', requiredCredits: 15, earnedCredits: 15, inProgressCredits: 0, courses: [], isMet: true },
      math_mandatory: { id: 'math_mandatory', nameTH: 'หมวดวิชาเฉพาะ - วิชาบังคับทางคณิตศาสตร์และสถิติ', requiredCredits: 18, earnedCredits: 18, inProgressCredits: 0, courses: [], isMet: true },
      cs_mandatory: { id: 'cs_mandatory', nameTH: 'หมวดวิชาเฉพาะ - วิชาบังคับทางวิทยาการคอมพิวเตอร์', requiredCredits: 57, earnedCredits: 57, inProgressCredits: 0, courses: [], isMet: true },
      cs_elective: { id: 'cs_elective', nameTH: 'หมวดวิชาเฉพาะ - วิชาเลือก', requiredCredits: 18, earnedCredits: 18, inProgressCredits: 0, courses: [], isMet: true },
      alternative_study: { id: 'alternative_study', nameTH: 'หมวดวิชาเฉพาะ - การศึกษาทางเลือก', requiredCredits: 6, earnedCredits: 6, inProgressCredits: 0, courses: [], isMet: true },
      free_elective: { id: 'free_elective', nameTH: 'หมวดวิชาเลือกเสรี', requiredCredits: 6, earnedCredits: 6, inProgressCredits: 0, courses: [], isMet: true },
    };

    render(<CategoryGridView categories={syntheticCategories} />);
    expect(screen.getByText('หมวดวิชาเลือกเสรี')).toBeDefined();
  });

  it('expands and collapses all visible categories with courses via bulk toggle button', () => {
    const csCategories = buildCategoriesFromCurriculum(CS_ORDERED_CATEGORIES, CS_REQUIREMENTS, {
      ge_foundation: {
        courses: [
          { code: '90642999', title: 'CHARM SCHOOL', credits: 3, grade: 'S', semester: '1/2565', isCompleted: true },
        ],
      },
      cs_mandatory: {
        courses: [
          { code: '05506003', title: 'PROGRAMMING FUNDAMENTALS', credits: 3, grade: 'A', semester: '1/2565', isCompleted: true },
        ],
      },
    });

    render(<CategoryGridView categories={csCategories} orderedCategoryIds={CS_ORDERED_CATEGORIES} />);

    expect(screen.queryByText('CHARM SCHOOL')).toBeNull();
    expect(screen.queryByText('PROGRAMMING FUNDAMENTALS')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'กางรายวิชาทุกหมวด' }));

    expect(screen.getByText('CHARM SCHOOL')).toBeDefined();
    expect(screen.getByText('PROGRAMMING FUNDAMENTALS')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'พับรายวิชาทั้งหมด' }));

    expect(screen.queryByText('CHARM SCHOOL')).toBeNull();
    expect(screen.queryByText('PROGRAMMING FUNDAMENTALS')).toBeNull();
  });
});
