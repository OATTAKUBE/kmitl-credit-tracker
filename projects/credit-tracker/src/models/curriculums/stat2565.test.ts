import { describe, it, expect } from 'vitest';
import { STAT_2565_CURRICULUM, classifyStatCourse } from './stat2565';
import { detectCurriculum } from './registry';
import { auditGraduation } from '../calculator';
import type { CourseEntry, StudentInfo } from '../types';

describe('Applied Statistics 2565 Curriculum Model', () => {
  it('has valid metadata and 127 total required credits', () => {
    expect(STAT_2565_CURRICULUM.metadata.id).toBe('stat_2565');
    expect(STAT_2565_CURRICULUM.metadata.year).toBe(2565);
    expect(STAT_2565_CURRICULUM.metadata.badgeLabel).toBe('STAT 2565');
    expect(STAT_2565_CURRICULUM.metadata.totalRequired).toBe(127);
    expect(STAT_2565_CURRICULUM.orderedCategoryIds.length).toBe(9);
  });

  it('verifies exact category credit distribution sums to 127 credits', () => {
    const req = STAT_2565_CURRICULUM.requirements;
    const totalCredits =
      req.ge_foundation.requiredCredits +
      req.ge_lang.requiredCredits +
      req.ge_science.requiredCredits +
      req.ge_elective.requiredCredits +
      req.stat_core.requiredCredits +
      req.stat_mandatory.requiredCredits +
      req.stat_elective.requiredCredits +
      req.alternative_study.requiredCredits +
      req.free_elective.requiredCredits;

    expect(totalCredits).toBe(127);
    expect(req.ge_foundation.requiredCredits).toBe(6);
    expect(req.ge_lang.requiredCredits).toBe(9);
    expect(req.ge_science.requiredCredits).toBe(9);
    expect(req.ge_elective.requiredCredits).toBe(6);
    expect(req.stat_core.requiredCredits).toBe(15);
    expect(req.stat_mandatory.requiredCredits).toBe(55);
    expect(req.stat_elective.requiredCredits).toBe(15);
    expect(req.alternative_study.requiredCredits).toBe(6);
    expect(req.free_elective.requiredCredits).toBe(6);
  });

  it('includes 19 mandatory courses (55 credits) with 05406173 replacing 05406096 and official yearSem labels', () => {
    const statMandatory = STAT_2565_CURRICULUM.mandatoryCourses.filter(
      (c) => c.category === 'stat_mandatory'
    );
    expect(statMandatory).toHaveLength(19);
    expect(statMandatory.reduce((sum, c) => sum + c.credits, 0)).toBe(55);

    const codes = statMandatory.map((c) => c.code);
    expect(codes).toContain('05406173');
    expect(codes).not.toContain('05406096');
    expect(statMandatory.every((c) => Boolean(c.yearSem))).toBe(true);
    expect(classifyStatCourse('05406096')).toBe('stat_elective');
    expect(classifyStatCourse('05406173')).toBe('stat_mandatory');
  });

  it('defines single 6-credit alternative study paths for 2565', () => {
    const paths = STAT_2565_CURRICULUM.alternativePaths;
    expect(paths.special_problem?.courses.map((c) => c.code)).toEqual(['05406172']);
    expect(paths.special_problem?.courses[0].credits).toBe(6);
    expect(paths.coop?.courses.map((c) => c.code)).toEqual(['05406168']);
    expect(paths.coop?.courses[0].credits).toBe(6);
    expect(paths.overseas_training?.courses.map((c) => c.code)).toEqual(['05406169']);
    expect(paths.overseas_training?.courses[0].credits).toBe(6);
  });

  it('resolves all 6 STAT 2565 code aliases and classifies inactive track courses as stat_elective', () => {
    expect(STAT_2565_CURRICULUM.codeAliases).toEqual({
      '90642999': '90641001',
      '90641007': '90641002',
      '96641007': '90641002',
      '05406174': '05406147',
      '05406167': '05406172',
      '05406170': '05406169',
    });

    expect(classifyStatCourse('90642999')).toBe('ge_foundation');
    expect(classifyStatCourse('90641007')).toBe('ge_foundation');
    expect(classifyStatCourse('96641007')).toBe('ge_foundation');
    expect(classifyStatCourse('05406174')).toBe('stat_mandatory');
    expect(classifyStatCourse('05406172')).toBe('stat_elective');
    expect(classifyStatCourse('05406168')).toBe('stat_elective');
    expect(classifyStatCourse('05406169')).toBe('stat_elective');
  });

  it('correctly classifies courses according to STAT 2565 rules', () => {
    expect(classifyStatCourse('90641001')).toBe('ge_foundation');
    expect(classifyStatCourse('90644007')).toBe('ge_lang');
    // Explicit 13 Faculty of Science GE courses classify directly as ge_science
    expect(classifyStatCourse('90642015')).toBe('ge_science');
    expect(classifyStatCourse('90643021')).toBe('ge_science');
    // Non-explicit 90xxxxxx GE courses classify as ge_elective (cascading via GE pool)
    expect(classifyStatCourse('90642152')).toBe('ge_elective');
    expect(classifyStatCourse('90643023')).toBe('ge_elective');
    expect(classifyStatCourse('90649999')).toBe('ge_elective');
    expect(classifyStatCourse('05016201')).toBe('stat_core');
    expect(classifyStatCourse('05406002')).toBe('stat_core');
    expect(classifyStatCourse('05406143')).toBe('stat_mandatory');
    expect(classifyStatCourse('05406149')).toBe('stat_elective');
    expect(classifyStatCourse('05406152')).toBe('stat_elective');
    expect(classifyStatCourse('99999999')).toBe('free_elective');
  });

  describe('Curriculum Auto-Detection', () => {
    it('detects stat_2565 when courses predominantly belong to 05406xxx', () => {
      const statCourses: CourseEntry[] = [
        { code: '05406173', title: 'INTRO TO DATA SCIENCE', credits: 3, grade: 'B', semester: '1/2567', isCompleted: true },
        { code: '05406143', title: 'PYTHON', credits: 3, grade: 'A', semester: '1/2567', isCompleted: true },
        { code: '05406145', title: 'DATABASE', credits: 3, grade: 'B+', semester: '2/2567', isCompleted: true },
        { code: '90642999', title: 'CHARM SCHOOL', credits: 3, grade: 'S', semester: '1/2567', isCompleted: true },
      ];
      expect(detectCurriculum(statCourses)).toBe('stat_2565');
    });

    it('detects cs_2564 when courses predominantly belong to 05506xxx', () => {
      const csCourses: CourseEntry[] = [
        { code: '05506003', title: 'PROG FUND', credits: 3, grade: 'A', semester: '1/2565', isCompleted: true },
        { code: '05506006', title: 'DATA STRUCTURES', credits: 3, grade: 'B', semester: '2/2565', isCompleted: true },
        { code: '90641001', title: 'CHARM', credits: 3, grade: 'S', semester: '1/2565', isCompleted: true },
      ];
      expect(detectCurriculum(csCourses)).toBe('cs_2564');
    });
  });

  describe('Auditing STAT 2565 Student with Calculator Engine', () => {
    const mockStatStudent: StudentInfo = {
      name: 'นางสาวสถิติ ข้อมูลดี',
      studentId: '67050999',
      degree: 'วิทยาศาสตรบัณฑิต',
      program: 'สถิติประยุกต์และการวิเคราะห์ข้อมูล',
    };

    it('calculates audit metrics against stat_2565 curriculum and excludes inactive track courses from alternative_study', () => {
      const courses: CourseEntry[] = [
        // Core (6 cr)
        { code: '05016201', title: 'CALCULUS 1', credits: 3, grade: 'B', semester: '1/2567', isCompleted: true },
        { code: '05406002', title: 'PRINCIPLE STATISTICS', credits: 3, grade: 'A', semester: '1/2567', isCompleted: true },
        // Mandatory (9 cr) including 05406173 & alias 05406174
        { code: '05406173', title: 'INTRODUCTION TO DATA SCIENCE', credits: 3, grade: 'A', semester: '2/2567', isCompleted: true },
        { code: '05406174', title: 'STATISTICAL PACKAGE', credits: 3, grade: 'A', semester: '1/2569', isCompleted: true },
        { code: '05406144', title: 'JAVA', credits: 3, grade: 'B+', semester: '1/2568', isCompleted: true },
        // GE Foundation via aliases (6 cr)
        { code: '90642999', title: 'CHARM SCHOOL', credits: 3, grade: 'S', semester: '1/2567', isCompleted: true },
        { code: '96641007', title: 'DIGITAL CITIZEN', credits: 3, grade: 'S', semester: '2/2567', isCompleted: true },
        // Inactive alternative track course (05406172 when active path is coop) -> stat_elective
        { code: '05406172', title: 'SPECIAL PROBLEM', credits: 6, grade: 'A', semester: '2/2570', isCompleted: true },
      ];

      const audit = auditGraduation(mockStatStudent, courses, 'coop', undefined, 'stat_2565');

      expect(audit.curriculumId).toBe('stat_2565');
      expect(audit.totalRequired).toBe(127);
      expect(audit.totalEarned).toBe(27);
      expect(audit.categories.stat_core.earnedCredits).toBe(6);
      expect(audit.categories.stat_mandatory.earnedCredits).toBe(9);
      expect(audit.categories.ge_foundation.earnedCredits).toBe(6);
      expect(audit.categories.stat_elective.earnedCredits).toBe(6);
      expect(audit.categories.alternative_study.earnedCredits).toBe(0);
      expect(audit.missingMandatory.map((c) => c.code)).toContain('05406168');
      expect(audit.missingMandatory.map((c) => c.code)).not.toContain('05406173');
      expect(audit.missingMandatory.map((c) => c.code)).not.toContain('05406147');
      expect(audit.isEligibleToGraduate).toBe(false);
    });

    it('cascades GE courses across 1.3 -> 1.2 -> 1.4 before free_elective in an 84-credit mid-degree scenario', () => {
      const courses: CourseEntry[] = [
        // 1.1 GE Foundation (6 cr via aliases)
        { code: '90642999', title: 'CHARM SCHOOL', credits: 3, grade: 'S', semester: '1/2567', isCompleted: true },
        { code: '90641007', title: 'DIGITAL CITIZEN', credits: 3, grade: 'S', semester: '2/2567', isCompleted: true },
        // 1.2 GE Language (9 cr)
        { code: '90644007', title: 'FOUNDATION ENGLISH 1', credits: 3, grade: 'S', semester: '1/2567', isCompleted: true },
        { code: '90644008', title: 'FOUNDATION ENGLISH 2', credits: 3, grade: 'S', semester: '2/2567', isCompleted: true },
        { code: '90644036', title: 'ENGLISH SKILL DEVELOPMENT', credits: 3, grade: 'C', semester: '3/2568', isCompleted: true },
        // 6 general 90xxxxxx GE courses (18 cr): 9 -> 1.3, 6 -> 1.4, 3 -> free_elective
        { code: '90642152', title: 'GE GENERAL 1', credits: 3, grade: 'B+', semester: '1/2568', isCompleted: true },
        { code: '90642120', title: 'GE GENERAL 2', credits: 3, grade: 'B+', semester: '2/2568', isCompleted: true },
        { code: '90642138', title: 'GE GENERAL 3', credits: 3, grade: 'B', semester: '2/2568', isCompleted: true },
        { code: '90642888', title: 'GE GENERAL 4', credits: 3, grade: 'S', semester: '3/2568', isCompleted: true },
        { code: '90643023', title: 'GE GENERAL 5', credits: 3, grade: 'B+', semester: '3/2568', isCompleted: true },
        { code: '90643040', title: 'GE GENERAL 6', credits: 3, grade: 'B+', semester: '1/2569', isCompleted: true },
        // 2.1 Core (15 cr)
        { code: '05016201', title: 'CALCULUS 1', credits: 3, grade: 'C+', semester: '1/2567', isCompleted: true },
        { code: '05206500', title: 'GENERAL BIOLOGY', credits: 3, grade: 'C', semester: '1/2567', isCompleted: true },
        { code: '05406002', title: 'PRINCIPLE STATISTICS', credits: 3, grade: 'C+', semester: '1/2567', isCompleted: true },
        { code: '05016210', title: 'LINEAR ALGEBRA 1', credits: 3, grade: 'C', semester: '2/2567', isCompleted: true },
        { code: '05406003', title: 'PROBABILITY', credits: 3, grade: 'B', semester: '1/2568', isCompleted: true },
        // 2.2 Mandatory: 11 completed (33 cr) + 4 in-progress (12 cr)
        { code: '05406140', title: 'SPECIAL TOPIC IN STAT', credits: 3, grade: 'C', semester: '1/2567', isCompleted: true },
        { code: '05406141', title: 'STAT THINKING', credits: 3, grade: 'B', semester: '2/2567', isCompleted: true },
        { code: '05406143', title: 'PYTHON', credits: 3, grade: 'B', semester: '2/2567', isCompleted: true },
        { code: '05406173', title: 'INTRO TO DATA SCIENCE', credits: 3, grade: 'B+', semester: '2/2567', isCompleted: true },
        { code: '05406097', title: 'OPERATIONS RESEARCH', credits: 3, grade: 'C', semester: '1/2568', isCompleted: true },
        { code: '05406098', title: 'REGRESSION', credits: 3, grade: 'C+', semester: '1/2568', isCompleted: true },
        { code: '05406142', title: 'BUSINESS ANALYTICS', credits: 3, grade: 'C+', semester: '1/2568', isCompleted: true },
        { code: '05406144', title: 'JAVA OOP', credits: 3, grade: 'C+', semester: '1/2568', isCompleted: true },
        { code: '05406099', title: 'STAT QUALITY CONTROL', credits: 3, grade: 'C+', semester: '2/2568', isCompleted: true },
        { code: '05406145', title: 'DATABASE MANAGEMENT', credits: 3, grade: 'C+', semester: '2/2568', isCompleted: true },
        { code: '05406146', title: 'STAT COMPUTING', credits: 3, grade: 'B', semester: '2/2568', isCompleted: true },
        { code: '05406102', title: 'DATA MINING', credits: 3, grade: '', semester: '1/2569', isCompleted: false },
        { code: '05406136', title: 'TIME SERIES', credits: 3, grade: '', semester: '1/2569', isCompleted: false },
        { code: '05406137', title: 'ANOVA', credits: 3, grade: '', semester: '1/2569', isCompleted: false },
        { code: '05406147', title: 'STATISTICAL PACKAGE', credits: 3, grade: '', semester: '1/2569', isCompleted: false },
        // 2.3 Stat Elective (3 cr)
        { code: '05406156', title: 'BUSINESS DECISION ANALYSIS', credits: 3, grade: 'C+', semester: '1/2569', isCompleted: true },
      ];

      const audit = auditGraduation(mockStatStudent, courses, 'special_problem', undefined, 'stat_2565');

      expect(audit.totalEarned).toBe(84);
      expect(audit.categories.ge_foundation.earnedCredits).toBe(6);
      expect(audit.categories.ge_lang.earnedCredits).toBe(9);
      expect(audit.categories.ge_science.earnedCredits).toBe(9);
      expect(audit.categories.ge_elective.earnedCredits).toBe(6);
      expect(audit.categories.stat_core.earnedCredits).toBe(15);
      expect(audit.categories.stat_mandatory.earnedCredits).toBe(33);
      expect(audit.categories.stat_mandatory.inProgressCredits).toBe(12);
      expect(audit.categories.stat_elective.earnedCredits).toBe(3);
      expect(audit.categories.alternative_study.earnedCredits).toBe(0);
      expect(audit.categories.free_elective.earnedCredits).toBe(3);
      expect(audit.categories.free_elective.courses.map((c) => c.code)).toEqual(['90643040']);
    });

    it('fills explicit ge_science first, then tops up partial ge_lang (1.2) and ge_elective (1.4) before free_elective', () => {
      const courses: CourseEntry[] = [
        // 1.1 Foundation (9 cr: 6 cr in 1.1 + 3 cr excess into GE pool)
        { code: '90641001', title: 'CHARM', credits: 3, grade: 'S', semester: '1/2567', isCompleted: true },
        { code: '90641002', title: 'DIGITAL', credits: 3, grade: 'S', semester: '1/2567', isCompleted: true },
        { code: '90641003', title: 'SPORT', credits: 3, grade: 'S', semester: '1/2567', isCompleted: true },
        // 1.2 Language (6 cr only -> needs 3 more)
        { code: '90644007', title: 'FE 1', credits: 3, grade: 'S', semester: '1/2567', isCompleted: true },
        { code: '90644008', title: 'FE 2', credits: 3, grade: 'S', semester: '2/2567', isCompleted: true },
        // 1.3 Explicit Faculty of Science course (3 cr) + general 90xxxxxx courses (15 cr)
        { code: '90642152', title: 'GENERAL GE BEFORE EXPLICIT', credits: 3, grade: 'A', semester: '1/2568', isCompleted: true },
        { code: '90642015', title: 'EXPLICIT FACULTY GE', credits: 3, grade: 'A', semester: '2/2568', isCompleted: true },
        { code: '90642120', title: 'GENERAL GE 2', credits: 3, grade: 'A', semester: '2/2568', isCompleted: true },
        { code: '90642138', title: 'GENERAL GE 3', credits: 3, grade: 'A', semester: '2/2568', isCompleted: true },
        { code: '90643023', title: 'GENERAL GE 4', credits: 3, grade: 'A', semester: '2/2568', isCompleted: true },
        { code: '90649001', title: 'GENERAL GE 5 OVERFLOW', credits: 3, grade: 'A', semester: '2/2568', isCompleted: true },
        // In-progress GE course should appear in free_elective since all 30 GE credits are filled
        { code: '90649002', title: 'IN PROGRESS EXTRA GE', credits: 3, grade: '', semester: '1/2569', isCompleted: false },
      ];

      const audit = auditGraduation(mockStatStudent, courses, 'special_problem', undefined, 'stat_2565');

      expect(audit.categories.ge_foundation.earnedCredits).toBe(6);
      expect(audit.categories.ge_science.earnedCredits).toBe(9);
      expect(audit.categories.ge_science.courses.map((c) => c.code)).toContain('90642015');
      expect(audit.categories.ge_lang.earnedCredits).toBe(9);
      expect(audit.categories.ge_elective.earnedCredits).toBe(6);
      expect(audit.categories.free_elective.earnedCredits).toBe(3);
      expect(audit.categories.free_elective.inProgressCredits).toBe(3);
    });

    it('places in-progress GE courses into the next unfilled GE bucket along cascade priority', () => {
      const courses: CourseEntry[] = [
        // 1.3 is full (9/9), 1.2 is partial (6/9), 1.4 is empty (0/6)
        { code: '90642015', title: 'SCI GE 1', credits: 3, grade: 'A', semester: '1/2567', isCompleted: true },
        { code: '90642024', title: 'SCI GE 2', credits: 3, grade: 'A', semester: '1/2567', isCompleted: true },
        { code: '90642026', title: 'SCI GE 3', credits: 3, grade: 'A', semester: '1/2567', isCompleted: true },
        { code: '90644007', title: 'FE 1', credits: 3, grade: 'S', semester: '1/2567', isCompleted: true },
        { code: '90644008', title: 'FE 2', credits: 3, grade: 'S', semester: '2/2567', isCompleted: true },
        // In-progress explicit science GE course when 1.3 is already full -> cascades to 1.2 (6/9)
        { code: '90642105', title: 'SCI GE 4 IP', credits: 3, grade: '', semester: '1/2568', isCompleted: false },
      ];

      const audit = auditGraduation(mockStatStudent, courses, 'special_problem', undefined, 'stat_2565');

      expect(audit.categories.ge_science.inProgressCredits).toBe(0);
      expect(audit.categories.ge_lang.inProgressCredits).toBe(3);
      expect(audit.categories.ge_elective.inProgressCredits).toBe(0);
    });

    it('tracks 1-of-3 science Core Choice Group in missingMandatory and overflows extra science courses to free_elective', () => {
      // Case A: 4 mandatory core completed, 0 science choices completed
      const noScienceCourses: CourseEntry[] = [
        { code: '05016201', title: 'CALCULUS 1', credits: 3, grade: 'B', semester: '1/2567', isCompleted: true },
        { code: '05406002', title: 'PRINCIPLE STATISTICS', credits: 3, grade: 'A', semester: '1/2567', isCompleted: true },
        { code: '05016210', title: 'LINEAR ALGEBRA 1', credits: 3, grade: 'B', semester: '2/2567', isCompleted: true },
        { code: '05406003', title: 'PROBABILITY', credits: 3, grade: 'B', semester: '1/2568', isCompleted: true },
      ];

      const auditMissingScience = auditGraduation(
        mockStatStudent,
        noScienceCourses,
        'special_problem',
        undefined,
        'stat_2565'
      );
      expect(auditMissingScience.categories.stat_core.earnedCredits).toBe(12);
      expect(auditMissingScience.categories.stat_core.isMet).toBe(false);
      const scienceChoiceMissing = auditMissingScience.missingMandatory.filter(
        (c) => c.category === 'stat_core'
      );
      expect(scienceChoiceMissing).toHaveLength(1);
      expect(scienceChoiceMissing[0].choiceCodes).toEqual(['05106030', '05206500', '05306003']);

      // Case B: 2 science choices completed -> first counts in stat_core (15/15), second overflows directly to free_elective
      const extraScienceCourses: CourseEntry[] = [
        ...noScienceCourses,
        { code: '05106030', title: 'GENERAL CHEMISTRY', credits: 3, grade: 'C+', semester: '1/2567', isCompleted: true },
        { code: '05306003', title: 'GENERAL PHYSICS', credits: 3, grade: 'B', semester: '2/2567', isCompleted: true },
      ];

      const auditExtraScience = auditGraduation(
        mockStatStudent,
        extraScienceCourses,
        'special_problem',
        undefined,
        'stat_2565'
      );
      expect(auditExtraScience.categories.stat_core.earnedCredits).toBe(15);
      expect(auditExtraScience.categories.stat_core.isMet).toBe(true);
      expect(auditExtraScience.missingMandatory.filter((c) => c.category === 'stat_core')).toHaveLength(0);
      expect(auditExtraScience.categories.ge_elective.earnedCredits).toBe(0);
      expect(auditExtraScience.categories.free_elective.earnedCredits).toBe(3);
      expect(auditExtraScience.categories.free_elective.courses.map((c) => c.code)).toEqual(['05306003']);
    });

    it('evaluates advisory prerequisite checks for 05406147 (and alias 05406174) and 05406152 without deducting earned credits', () => {
      // Unmet prerequisite: 05406002 is NOT completed, but 05406174 (in-progress) and 05406152 (completed) are present
      const unmetCourses: CourseEntry[] = [
        { code: '05406174', title: 'STATISTICAL PACKAGE', credits: 3, grade: '', semester: '1/2569', isCompleted: false },
        { code: '05406152', title: 'NONPARAMETRIC STATISTICS', credits: 3, grade: 'B+', semester: '2/2568', isCompleted: true },
      ];

      const auditUnmet = auditGraduation(
        mockStatStudent,
        unmetCourses,
        'special_problem',
        undefined,
        'stat_2565'
      );

      // Strictly non-blocking: earned credits from 05406152 are NOT deducted
      expect(auditUnmet.totalEarned).toBe(3);
      expect(auditUnmet.categories.stat_elective.earnedCredits).toBe(3);
      expect(auditUnmet.prerequisiteStatuses['05406147']?.isMet).toBe(false);
      expect(auditUnmet.prerequisiteStatuses['05406152']?.isMet).toBe(false);
      expect(auditUnmet.prerequisiteWarnings.map((w) => w.courseCode)).toEqual(
        expect.arrayContaining(['05406174', '05406152'])
      );

      // Satisfied prerequisite: 05406002 IS completed -> zero warnings
      const metCourses: CourseEntry[] = [
        { code: '05406002', title: 'PRINCIPLE STATISTICS', credits: 3, grade: 'A', semester: '1/2567', isCompleted: true },
        ...unmetCourses,
      ];

      const auditMet = auditGraduation(
        mockStatStudent,
        metCourses,
        'special_problem',
        undefined,
        'stat_2565'
      );

      expect(auditMet.prerequisiteStatuses['05406147']?.isMet).toBe(true);
      expect(auditMet.prerequisiteStatuses['05406152']?.isMet).toBe(true);
      expect(auditMet.prerequisiteWarnings).toEqual([]);
    });

    it('marks eligible to graduate at 127 credits across all three STAT 2565 alternative tracks', () => {
      const baseCompleted: CourseEntry[] = [
        // 1.1 Foundation (6 cr)
        { code: '90642999', title: 'CHARM SCHOOL', credits: 3, grade: 'S', semester: '1/2567', isCompleted: true },
        { code: '96641007', title: 'DIGITAL CITIZEN', credits: 3, grade: 'S', semester: '2/2567', isCompleted: true },
        // 1.2 Language (9 cr)
        { code: '90644007', title: 'FOUNDATION ENGLISH 1', credits: 3, grade: 'S', semester: '1/2567', isCompleted: true },
        { code: '90644008', title: 'FOUNDATION ENGLISH 2', credits: 3, grade: 'S', semester: '2/2567', isCompleted: true },
        { code: '90644036', title: 'ENGLISH SKILL DEV', credits: 3, grade: 'B', semester: '1/2568', isCompleted: true },
        // 1.3 Science GE (9 cr) + 1.4 GE Electives (6 cr)
        { code: '90642015', title: 'CREATIVE THINKING', credits: 3, grade: 'A', semester: '1/2568', isCompleted: true },
        { code: '90642111', title: 'FUN WITH CODING', credits: 3, grade: 'A', semester: '1/2568', isCompleted: true },
        { code: '90643006', title: 'MODERN MANAGEMENT', credits: 3, grade: 'A', semester: '2/2568', isCompleted: true },
        { code: '90642152', title: 'JOY OF SHARING', credits: 3, grade: 'A', semester: '2/2568', isCompleted: true },
        { code: '90643023', title: 'TECHNOPRENEURS', credits: 3, grade: 'A', semester: '1/2569', isCompleted: true },
        // 2.1 Core (15 cr)
        { code: '05016201', title: 'CALCULUS 1', credits: 3, grade: 'B', semester: '1/2567', isCompleted: true },
        { code: '05406002', title: 'PRINCIPLE STATISTICS', credits: 3, grade: 'A', semester: '1/2567', isCompleted: true },
        { code: '05016210', title: 'LINEAR ALGEBRA 1', credits: 3, grade: 'B', semester: '2/2567', isCompleted: true },
        { code: '05406003', title: 'PROBABILITY', credits: 3, grade: 'B', semester: '1/2568', isCompleted: true },
        { code: '05206500', title: 'GENERAL BIOLOGY', credits: 3, grade: 'B', semester: '1/2567', isCompleted: true },
        // 2.2 Mandatory (19 courses, 55 cr)
        ...STAT_2565_CURRICULUM.mandatoryCourses
          .filter((c) => c.category === 'stat_mandatory')
          .map((c) => ({
            code: c.code,
            title: c.titleEN,
            credits: c.credits,
            grade: 'A',
            semester: '1/2569',
            isCompleted: true,
          })),
        // 2.3 Electives (15 cr)
        { code: '05406149', title: 'ELEC 1', credits: 3, grade: 'A', semester: '1/2569', isCompleted: true },
        { code: '05406150', title: 'ELEC 2', credits: 3, grade: 'A', semester: '1/2569', isCompleted: true },
        { code: '05406152', title: 'NONPARAMETRIC', credits: 3, grade: 'A', semester: '2/2569', isCompleted: true },
        { code: '05406153', title: 'FINANCIAL MATH', credits: 3, grade: 'A', semester: '2/2569', isCompleted: true },
        { code: '05406156', title: 'BUSINESS DECISION', credits: 3, grade: 'A', semester: '1/2570', isCompleted: true },
        // 3. Free Electives (6 cr)
        { code: '01006001', title: 'FREE ELEC 1', credits: 3, grade: 'A', semester: '1/2570', isCompleted: true },
        { code: '01006002', title: 'FREE ELEC 2', credits: 3, grade: 'A', semester: '1/2570', isCompleted: true },
      ];

      const tracks = [
        { path: 'special_problem', code: '05406172', title: 'SPECIAL PROBLEM' },
        { path: 'coop', code: '05406168', title: 'CO-OPERATIVE EDUCATION' },
        { path: 'overseas_training', code: '05406169', title: 'OVERSEAS TRAINING' },
      ] as const;

      for (const track of tracks) {
        const audit = auditGraduation(
          mockStatStudent,
          [
            ...baseCompleted,
            { code: track.code, title: track.title, credits: 6, grade: 'S', semester: '2/2570', isCompleted: true },
          ],
          track.path,
          undefined,
          'stat_2565'
        );

        expect(audit.totalEarned).toBe(127);
        expect(audit.missingMandatory).toEqual([]);
        expect(audit.prerequisiteWarnings).toEqual([]);
        expect(Object.values(audit.categories).every((c) => c.isMet)).toBe(true);
        expect(audit.isEligibleToGraduate).toBe(true);
      }
    });
  });
});
