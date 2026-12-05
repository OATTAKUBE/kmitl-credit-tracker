import type { CategoryId, CategoryProgress, CurriculumId } from '../models/types';

export type MajorGroupId = 'general_education' | 'major_courses' | 'free_elective';
export type MajorGroupFilter = 'all' | MajorGroupId;

export interface MajorGroupSummary {
  id: MajorGroupId;
  groupTH: string;
  numberedTitleTH: string;
  titleEN: string;
  requiredCredits: number;
  earnedCredits: number;
  inProgressCredits: number;
  earnedPercentage: number;
  inProgressPercentage: number;
  categoryCount: number;
  metCategoryCount: number;
  isMet: boolean;
  categories: CategoryProgress[];
}

export const CANONICAL_CATEGORY_ORDER: readonly CategoryId[] = [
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
] as const;

export const CATEGORY_GROUP_FALLBACK: Readonly<Record<CategoryId, string>> = {
  ge_foundation: 'หมวดวิชาศึกษาทั่วไป',
  ge_lang: 'หมวดวิชาศึกษาทั่วไป',
  ge_science: 'หมวดวิชาศึกษาทั่วไป',
  ge_elective: 'หมวดวิชาศึกษาทั่วไป',
  math_mandatory: 'หมวดวิชาเฉพาะ',
  cs_mandatory: 'หมวดวิชาเฉพาะ',
  cs_elective: 'หมวดวิชาเฉพาะ',
  stat_core: 'หมวดวิชาเฉพาะ',
  stat_mandatory: 'หมวดวิชาเฉพาะ',
  stat_elective: 'หมวดวิชาเฉพาะ',
  alternative_study: 'หมวดวิชาเฉพาะ',
  free_elective: 'หมวดวิชาเลือกเสรี',
};

interface MajorGroupMeta {
  id: MajorGroupId;
  groupTH: string;
  numberedTitleTH: string;
  titleEN: string;
}

const MAJOR_GROUP_ORDER: readonly MajorGroupId[] = [
  'general_education',
  'major_courses',
  'free_elective',
] as const;

const MAJOR_GROUP_METADATA: Readonly<Record<MajorGroupId, MajorGroupMeta>> = {
  general_education: {
    id: 'general_education',
    groupTH: 'หมวดวิชาศึกษาทั่วไป',
    numberedTitleTH: '1. หมวดวิชาศึกษาทั่วไป',
    titleEN: 'General Education',
  },
  major_courses: {
    id: 'major_courses',
    groupTH: 'หมวดวิชาเฉพาะ',
    numberedTitleTH: '2. หมวดวิชาเฉพาะ',
    titleEN: 'Major & Specific Courses',
  },
  free_elective: {
    id: 'free_elective',
    groupTH: 'หมวดวิชาเลือกเสรี',
    numberedTitleTH: '3. หมวดวิชาเลือกเสรี',
    titleEN: 'Free Electives',
  },
};

const ELECTIVE_OVERFLOW_CODE_PATTERN = /^(9064\d{4}|05506\d{3}|05406\d{3})$/;
const CS_ELECTIVE_OVERFLOW_CODE_PATTERN = /^(9064\d{4}|05506\d{3})$/;
const STAT_ELECTIVE_OVERFLOW_CODE_PATTERN = /^(90\d{6}|96641007|05406\d{3}|05106030|05206500|05306003)$/;

export function resolveCategoryGroupTH(
  category: Pick<CategoryProgress, 'id' | 'groupTH'>
): string {
  const explicitGroup = category.groupTH?.trim();
  if (explicitGroup) {
    return explicitGroup;
  }
  return CATEGORY_GROUP_FALLBACK[category.id] ?? 'หมวดวิชาเฉพาะ';
}

export function resolveMajorGroupId(groupTH: string): MajorGroupId {
  if (groupTH.includes('ศึกษาทั่วไป')) {
    return 'general_education';
  }
  if (groupTH.includes('เลือกเสรี')) {
    return 'free_elective';
  }
  return 'major_courses';
}

function resolveOrderedCategoryKeys(
  categories: Record<string, CategoryProgress>,
  orderedCategoryIds?: readonly CategoryId[]
): string[] {
  const seen = new Set<string>();
  const resolved: string[] = [];

  if (orderedCategoryIds && orderedCategoryIds.length > 0) {
    for (const id of orderedCategoryIds) {
      if (!seen.has(id) && categories[id]) {
        seen.add(id);
        resolved.push(id);
      }
    }
    return resolved;
  }

  for (const id of CANONICAL_CATEGORY_ORDER) {
    if (!seen.has(id) && categories[id]) {
      seen.add(id);
      resolved.push(id);
    }
  }

  for (const id of Object.keys(categories)) {
    if (!seen.has(id) && categories[id]) {
      seen.add(id);
      resolved.push(id);
    }
  }

  return resolved;
}

function clampPercentage(value: number, max: number): number {
  return Math.min(max, Math.max(0, Math.round(value)));
}

export function aggregateMajorGroups(
  categories: Record<string, CategoryProgress>,
  orderedCategoryIds?: readonly CategoryId[]
): MajorGroupSummary[] {
  const buckets: Record<MajorGroupId, CategoryProgress[]> = {
    general_education: [],
    major_courses: [],
    free_elective: [],
  };

  const orderedKeys = resolveOrderedCategoryKeys(categories, orderedCategoryIds);

  for (const key of orderedKeys) {
    const category = categories[key];
    if (!category) continue;

    const groupTH = resolveCategoryGroupTH(category);
    const groupId = resolveMajorGroupId(groupTH);
    buckets[groupId].push(category);
  }

  const summaries: MajorGroupSummary[] = [];

  for (const groupId of MAJOR_GROUP_ORDER) {
    const groupCategories = buckets[groupId];
    if (groupCategories.length === 0) continue;

    const meta = MAJOR_GROUP_METADATA[groupId];
    const requiredCredits = groupCategories.reduce((sum, cat) => sum + cat.requiredCredits, 0);
    const earnedCredits = groupCategories.reduce((sum, cat) => sum + cat.earnedCredits, 0);
    const inProgressCredits = groupCategories.reduce((sum, cat) => sum + cat.inProgressCredits, 0);

    const earnedPercentage =
      requiredCredits > 0 ? clampPercentage((earnedCredits / requiredCredits) * 100, 100) : 0;
    const inProgressPercentage =
      requiredCredits > 0
        ? clampPercentage((inProgressCredits / requiredCredits) * 100, 100 - earnedPercentage)
        : 0;

    const metCategoryCount = groupCategories.filter((cat) => cat.isMet).length;
    const isMet =
      groupCategories.length > 0 &&
      earnedCredits >= requiredCredits &&
      metCategoryCount === groupCategories.length;

    summaries.push({
      id: meta.id,
      groupTH: meta.groupTH,
      numberedTitleTH: meta.numberedTitleTH,
      titleEN: meta.titleEN,
      requiredCredits,
      earnedCredits,
      inProgressCredits,
      earnedPercentage,
      inProgressPercentage,
      categoryCount: groupCategories.length,
      metCategoryCount,
      isMet,
      categories: groupCategories,
    });
  }

  return summaries;
}

export function filterCategoriesByGroup(
  groups: readonly MajorGroupSummary[],
  selectedGroup: MajorGroupFilter
): CategoryProgress[] {
  switch (selectedGroup) {
    case 'all':
      return groups.flatMap((group) => group.categories);
    case 'general_education':
    case 'major_courses':
    case 'free_elective': {
      const target = groups.find((group) => group.id === selectedGroup);
      return target ? target.categories : [];
    }
    default: {
      const exhaustiveCheck: never = selectedGroup;
      return exhaustiveCheck;
    }
  }
}

export function isElectiveOverflowCourse(
  categoryId: CategoryId,
  courseCode: string,
  curriculumId?: CurriculumId
): boolean {
  if (categoryId !== 'free_elective') {
    return false;
  }

  const trimmedCode = courseCode.trim();
  switch (curriculumId) {
    case 'cs_2564':
      return CS_ELECTIVE_OVERFLOW_CODE_PATTERN.test(trimmedCode);
    case 'stat_2565':
      return STAT_ELECTIVE_OVERFLOW_CODE_PATTERN.test(trimmedCode);
    case undefined:
      return ELECTIVE_OVERFLOW_CODE_PATTERN.test(trimmedCode);
    default: {
      const exhaustiveCheck: never = curriculumId;
      return exhaustiveCheck;
    }
  }
}
