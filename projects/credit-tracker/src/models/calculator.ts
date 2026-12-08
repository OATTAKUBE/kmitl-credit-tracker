import type {
  AuditResult,
  CategoryId,
  CategoryProgress,
  CourseEntry,
  CurriculumCourse,
  CurriculumId,
  MandatoryChoiceGroup,
  PrerequisiteRule,
  PrerequisiteStatus,
  PrerequisiteWarning,
  StudentInfo,
  AlternativePath,
} from './types';
import { getCurriculum, DEFAULT_CURRICULUM_ID } from './curriculums/registry';

/**
 * Letter grade to quality points conversion for KMITL GPA calculation.
 * Non-credit or non-graded grades (S, U, W, etc.) are excluded from GPA calculation.
 */
const GRADE_POINTS: Record<string, number> = {
  'A': 4.0,
  'B+': 3.5,
  'B': 3.0,
  'C+': 2.5,
  'C': 2.0,
  'D+': 1.5,
  'D': 1.0,
  'F': 0.0,
};

const GE_CATEGORY_IDS = new Set<CategoryId>([
  'ge_foundation',
  'ge_lang',
  'ge_science',
  'ge_elective',
]);

function hasEarnedRoom(cat: CategoryProgress | undefined, credits: number): cat is CategoryProgress {
  return Boolean(cat && cat.earnedCredits + credits <= cat.requiredCredits);
}

function hasInProgressRoom(
  cat: CategoryProgress | undefined,
  credits: number
): cat is CategoryProgress {
  return Boolean(cat && cat.earnedCredits + cat.inProgressCredits + credits <= cat.requiredCredits);
}

function addCompletedToCategory(cat: CategoryProgress, course: CourseEntry): void {
  cat.courses.push(course);
  cat.earnedCredits += course.credits;
}

function addInProgressToCategory(cat: CategoryProgress, course: CourseEntry): void {
  cat.courses.push(course);
  cat.inProgressCredits += course.credits;
}

function allocateGeInProgress(
  categories: Record<CategoryId, CategoryProgress>,
  primaryCat: CategoryId,
  course: CourseEntry,
  geCascadeOrder: readonly CategoryId[]
): void {
  if (primaryCat !== 'ge_elective' && hasInProgressRoom(categories[primaryCat], course.credits)) {
    addInProgressToCategory(categories[primaryCat], course);
    return;
  }

  for (const targetId of geCascadeOrder) {
    const targetCat = categories[targetId];
    if (hasInProgressRoom(targetCat, course.credits)) {
      addInProgressToCategory(targetCat, course);
      return;
    }
  }

  addInProgressToCategory(categories.free_elective, course);
}

function evaluatePrerequisites(
  rules: Readonly<Record<string, PrerequisiteRule>> | undefined,
  completedCourses: readonly CourseEntry[],
  inProgressCourses: readonly CourseEntry[],
  seenCompletedCanonicalCodes: ReadonlySet<string>,
  getCanonicalCode: (code: string) => string
): {
  prerequisiteStatuses: Readonly<Record<string, PrerequisiteStatus>>;
  prerequisiteWarnings: readonly PrerequisiteWarning[];
} {
  if (!rules) {
    return { prerequisiteStatuses: {}, prerequisiteWarnings: [] };
  }

  const prerequisiteStatuses: Record<string, PrerequisiteStatus> = {};
  for (const [courseCode, rule] of Object.entries(rules)) {
    const missingPrerequisites = rule.requiredCourses.filter((req) => {
      const canonicalReq = getCanonicalCode(req.code);
      return (
        !seenCompletedCanonicalCodes.has(req.code) &&
        !seenCompletedCanonicalCodes.has(canonicalReq)
      );
    });

    prerequisiteStatuses[courseCode] =
      missingPrerequisites.length === 0
        ? {
            courseCode,
            isMet: true,
            requiredCourses: rule.requiredCourses,
            note: rule.note,
          }
        : {
            courseCode,
            isMet: false,
            requiredCourses: rule.requiredCourses,
            missingPrerequisites,
            note: rule.note,
          };
  }

  const prerequisiteWarnings: PrerequisiteWarning[] = [];
  const warnedCodes = new Set<string>();

  for (const course of [...completedCourses, ...inProgressCourses]) {
    const canonical = getCanonicalCode(course.code);
    const status = prerequisiteStatuses[canonical] ?? prerequisiteStatuses[course.code];
    if (!status || status.isMet || warnedCodes.has(course.code)) {
      continue;
    }

    warnedCodes.add(course.code);
    prerequisiteWarnings.push({
      courseCode: course.code,
      courseTitle: course.title,
      isCompleted: course.isCompleted,
      missingPrerequisites: status.missingPrerequisites,
      note: status.note,
    });
  }

  return { prerequisiteStatuses, prerequisiteWarnings };
}

function allocateChoiceGroupCourse(
  course: CourseEntry,
  choiceGroup: MandatoryChoiceGroup,
  targetCat: CategoryProgress | undefined,
  freeElectiveCat: CategoryProgress,
  usedCount: number,
  inProgressCountMap: Map<string, number>,
  completedCountMap: Map<string, number>,
  overflowToFree: CourseEntry[]
): void {
  if (course.isCompleted) {
    const completedCount = completedCountMap.get(choiceGroup.id) ?? 0;
    if (completedCount < choiceGroup.requiredCount && hasEarnedRoom(targetCat, course.credits)) {
      completedCountMap.set(choiceGroup.id, completedCount + 1);
      addCompletedToCategory(targetCat, course);
    } else {
      overflowToFree.push(course);
    }
    return;
  }

  const ipCount = inProgressCountMap.get(choiceGroup.id) ?? 0;
  if (usedCount < choiceGroup.requiredCount && hasInProgressRoom(targetCat, course.credits)) {
    inProgressCountMap.set(choiceGroup.id, ipCount + 1);
    addInProgressToCategory(targetCat, course);
  } else {
    addInProgressToCategory(freeElectiveCat, course);
  }
}

/**
 * Pure domain calculation engine for credit matching, category progress auditing,
 * and graduation eligibility verification against KMITL curricula.
 *
 * @param studentInfo Metadata of the student
 * @param courses Parsed course entries from transcript
 * @param selectedPath Selected alternative study path ('special_problem' | 'coop' | 'overseas_training')
 * @param summaryGPA Optional transcript summary GPA; calculated from letter grades if omitted
 * @param curriculumId Identifier of curriculum to audit against (defaults to 'cs_2564')
 * @returns AuditResult
 */
export function auditGraduation(
  studentInfo: StudentInfo,
  courses: CourseEntry[],
  selectedPath: AlternativePath = 'special_problem',
  summaryGPA?: number,
  curriculumId: CurriculumId = DEFAULT_CURRICULUM_ID
): AuditResult {
  const curriculum = getCurriculum(curriculumId);
  const categoryKeys = curriculum.orderedCategoryIds;

  // Resolve alternative path option (fallback to first available if selectedPath is invalid for this curriculum)
  const activePathOption =
    curriculum.alternativePaths[selectedPath] ??
    Object.values(curriculum.alternativePaths).find((p) => p !== undefined);

  const activeAlternativeCodes = new Set(
    activePathOption ? activePathOption.courses.map((c) => c.code) : []
  );

  /**
   * Returns canonical course code by resolving legacy or alternate codes.
   */
  function getCanonicalCode(code: string): string {
    return curriculum.codeAliases[code] ?? code;
  }

  /**
   * Categorizes a course using curriculum classification rules.
   */
  function categorizeCourse(code: string): CategoryId {
    const canonical = getCanonicalCode(code);
    if (activeAlternativeCodes.has(canonical)) {
      return 'alternative_study';
    }
    return curriculum.classifyCourse(canonical);
  }

  // Initialize category progress buckets
  const categories = {} as Record<CategoryId, CategoryProgress>;
  for (const id of categoryKeys) {
    const req = curriculum.requirements[id];
    categories[id] = {
      id,
      nameTH: req?.nameTH || id,
      shortNameTH: req?.shortNameTH,
      groupTH: req?.groupTH,
      nameEN: req?.nameEN,
      requiredCredits: req?.requiredCredits || 0,
      earnedCredits: 0,
      inProgressCredits: 0,
      courses: [],
      isMet: false,
    };
  }

  // Ensure free_elective bucket exists even if not in orderedCategoryIds
  if (!categories.free_elective) {
    categories.free_elective = {
      id: 'free_elective',
      nameTH: 'หมวดวิชาเลือกเสรี',
      shortNameTH: 'วิชาเลือกเสรี',
      groupTH: 'หมวดวิชาเลือกเสรี',
      nameEN: 'Free Electives',
      requiredCredits: 6,
      earnedCredits: 0,
      inProgressCredits: 0,
      courses: [],
      isMet: false,
    };
  }

  // 1. Separate completed vs. in-progress courses
  const completedCourses: CourseEntry[] = [];
  const inProgressCourses: CourseEntry[] = [];
  const seenCompletedCanonicalCodes = new Set<string>();

  for (const course of courses) {
    if (course.isCompleted) {
      const canonical = getCanonicalCode(course.code);
      if (!seenCompletedCanonicalCodes.has(canonical)) {
        seenCompletedCanonicalCodes.add(canonical);
        completedCourses.push(course);
      }
    } else {
      inProgressCourses.push(course);
    }
  }

  // Total earned credits is the sum of all unique completed courses; in-progress summed separately
  const totalEarned = completedCourses.reduce((sum, c) => sum + c.credits, 0);
  const totalInProgress = inProgressCourses.reduce((sum, c) => sum + c.credits, 0);

  // Build choice-group lookup by canonical course code
  const choiceGroups = curriculum.mandatoryChoiceGroups ?? [];
  const choiceGroupByCode = new Map<string, MandatoryChoiceGroup>();
  for (const group of choiceGroups) {
    for (const optionCode of group.optionCodes) {
      choiceGroupByCode.set(getCanonicalCode(optionCode), group);
    }
  }
  const choiceCompletedCount = new Map<string, number>();
  const choiceInProgressCount = new Map<string, number>();

  // 2. Allocate completed courses to category buckets
  const overflowToFree: CourseEntry[] = [];
  const geOverflowPool: CourseEntry[] = [];
  const geCascadeOrder = curriculum.geCascadeOrder;

  for (const course of completedCourses) {
    const canonical = getCanonicalCode(course.code);
    const primaryCat = categorizeCourse(course.code);
    const choiceGroup = choiceGroupByCode.get(canonical);

    if (choiceGroup && primaryCat === choiceGroup.category) {
      allocateChoiceGroupCourse(
        course,
        choiceGroup,
        categories[primaryCat],
        categories.free_elective,
        choiceCompletedCount.get(choiceGroup.id) ?? 0,
        choiceInProgressCount,
        choiceCompletedCount,
        overflowToFree
      );
      continue;
    }

    if (geCascadeOrder && GE_CATEGORY_IDS.has(primaryCat)) {
      if (primaryCat !== 'ge_elective' && hasEarnedRoom(categories[primaryCat], course.credits)) {
        addCompletedToCategory(categories[primaryCat], course);
      } else {
        geOverflowPool.push(course);
      }
      continue;
    }

    switch (primaryCat) {
      case 'math_mandatory':
      case 'cs_mandatory':
      case 'stat_core':
      case 'stat_mandatory':
      case 'alternative_study':
      case 'ge_foundation': {
        if (categories[primaryCat]) {
          addCompletedToCategory(categories[primaryCat], course);
        } else {
          overflowToFree.push(course);
        }
        break;
      }
      case 'ge_lang':
      case 'ge_science':
      case 'ge_elective':
      case 'cs_elective':
      case 'stat_elective': {
        const catProgress = categories[primaryCat];
        if (hasEarnedRoom(catProgress, course.credits)) {
          addCompletedToCategory(catProgress, course);
        } else {
          overflowToFree.push(course);
        }
        break;
      }
      case 'free_elective':
      default: {
        overflowToFree.push(course);
        break;
      }
    }
  }

  // Pass 2 (GE Cascading Overflow): fill unfilled GE buckets in priority order before free_elective
  if (geCascadeOrder) {
    for (const course of geOverflowPool) {
      const targetCat = geCascadeOrder
        .map((id) => categories[id])
        .find((cat) => hasEarnedRoom(cat, course.credits));

      if (targetCat) {
        addCompletedToCategory(targetCat, course);
      } else {
        overflowToFree.push(course);
      }
    }
  }

  // Add free electives and overflow courses into free_elective category
  for (const course of overflowToFree) {
    addCompletedToCategory(categories.free_elective, course);
  }

  // 3. Allocate in-progress courses
  for (const course of inProgressCourses) {
    const canonical = getCanonicalCode(course.code);
    const primaryCat = categorizeCourse(course.code);
    const choiceGroup = choiceGroupByCode.get(canonical);

    if (choiceGroup && primaryCat === choiceGroup.category) {
      const usedCount =
        (choiceCompletedCount.get(choiceGroup.id) ?? 0) +
        (choiceInProgressCount.get(choiceGroup.id) ?? 0);
      allocateChoiceGroupCourse(
        course,
        choiceGroup,
        categories[primaryCat],
        categories.free_elective,
        usedCount,
        choiceInProgressCount,
        choiceCompletedCount,
        overflowToFree
      );
      continue;
    }

    if (geCascadeOrder && GE_CATEGORY_IDS.has(primaryCat)) {
      allocateGeInProgress(categories, primaryCat, course, geCascadeOrder);
      continue;
    }
    if (categories[primaryCat]) {
      addInProgressToCategory(categories[primaryCat], course);
    }
  }

  // 4. Update isMet flags for each category
  for (const id of categoryKeys) {
    if (categories[id]) {
      categories[id].isMet = categories[id].earnedCredits >= categories[id].requiredCredits;
    }
  }

  // 5. Determine missing mandatory courses
  const missingMandatory: CurriculumCourse[] = [];
  const mandatoryCatalog: CurriculumCourse[] = [...curriculum.mandatoryCourses];

  if (activePathOption) {
    mandatoryCatalog.push(
      ...activePathOption.courses.map((c) => ({ ...c, isMandatory: true }))
    );
  }

  for (const mc of mandatoryCatalog) {
    const canonical = getCanonicalCode(mc.code);
    const isCompleted =
      seenCompletedCanonicalCodes.has(mc.code) ||
      seenCompletedCanonicalCodes.has(canonical);

    if (!isCompleted) {
      missingMandatory.push(mc);
    }
  }

  for (const group of choiceGroups) {
    const completedCount = choiceCompletedCount.get(group.id) ?? 0;
    if (completedCount < group.requiredCount) {
      missingMandatory.push({
        code: group.optionCodes.join(' / '),
        choiceCodes: group.optionCodes,
        titleTH: group.titleTH,
        titleEN: group.titleEN,
        credits: group.credits,
        category: group.category,
        yearSem: group.yearSem,
        isMandatory: true,
      });
    }
  }

  // 6. Calculate or assign cumulative GPA
  let cumulativeGPA = 0;
  if (summaryGPA !== undefined) {
    cumulativeGPA = summaryGPA;
  } else {
    let totalQualityPoints = 0;
    let totalGradedCredits = 0;

    for (const course of completedCourses) {
      const grade = course.grade.trim().toUpperCase();
      const points = GRADE_POINTS[grade];
      if (points !== undefined) {
        totalQualityPoints += points * course.credits;
        totalGradedCredits += course.credits;
      }
    }

    cumulativeGPA =
      totalGradedCredits > 0
        ? Math.round((totalQualityPoints / totalGradedCredits) * 100) / 100
        : 0;
  }

  // 7. Advisory prerequisite checks (non-blocking; never affects earned credits or graduation)
  const { prerequisiteStatuses, prerequisiteWarnings } = evaluatePrerequisites(
    curriculum.prerequisites,
    completedCourses,
    inProgressCourses,
    seenCompletedCanonicalCodes,
    getCanonicalCode
  );

  // 8. Determine graduation eligibility
  const allCategoriesMet = categoryKeys.every((id) => categories[id]?.isMet ?? false);
  const totalRequired = curriculum.metadata.totalRequired;
  const isEligibleToGraduate =
    totalEarned >= totalRequired && missingMandatory.length === 0 && allCategoriesMet;

  return {
    studentInfo,
    curriculumId,
    totalEarned,
    totalInProgress,
    totalRequired,
    cumulativeGPA,
    isEligibleToGraduate,
    categories,
    orderedCategoryIds: categoryKeys,
    missingMandatory,
    inProgressCourses,
    currentPath: selectedPath,
    prerequisiteStatuses,
    prerequisiteWarnings,
  };
}
