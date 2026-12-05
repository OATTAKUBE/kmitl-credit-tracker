import type {
  CurriculumDefinition,
  CurriculumCourse,
  MandatoryChoiceGroup,
  PrerequisiteRule,
  AlternativePath,
  AlternativePathOption,
  CategoryRequirement,
  CategoryId,
} from '../types';

/**
 * Requirements for B.Sc. in Applied Statistics and Data Analytics (Curriculum 2565), KMITL
 * Total: 127 credits
 */
export const STAT_REQUIREMENTS: Record<string, CategoryRequirement> = {
  ge_foundation: {
    groupTH: 'หมวดวิชาศึกษาทั่วไป',
    nameTH: 'หมวดวิชาศึกษาทั่วไป - กลุ่มวิชาพื้นฐาน',
    shortNameTH: 'กลุ่มวิชาพื้นฐาน',
    nameEN: 'GE Foundation',
    requiredCredits: 6,
  },
  ge_lang: {
    groupTH: 'หมวดวิชาศึกษาทั่วไป',
    nameTH: 'หมวดวิชาศึกษาทั่วไป - กลุ่มวิชาด้านภาษาและการสื่อสาร',
    shortNameTH: 'กลุ่มภาษาและการสื่อสาร',
    nameEN: 'GE Language & Communication',
    requiredCredits: 9,
  },
  ge_science: {
    groupTH: 'หมวดวิชาศึกษาทั่วไป',
    nameTH: 'หมวดวิชาศึกษาทั่วไป - กลุ่มวิชาตามเกณฑ์คณะวิทยาศาสตร์',
    shortNameTH: 'กลุ่มเกณฑ์คณะวิทยาศาสตร์',
    nameEN: 'Faculty of Science General Courses',
    requiredCredits: 9,
  },
  ge_elective: {
    groupTH: 'หมวดวิชาศึกษาทั่วไป',
    nameTH: 'หมวดวิชาศึกษาทั่วไป - กลุ่มวิชาเลือก',
    shortNameTH: 'กลุ่มวิชาเลือกทั่วไป',
    nameEN: 'GE Electives',
    requiredCredits: 6,
  },
  stat_core: {
    groupTH: 'หมวดวิชาเฉพาะ',
    nameTH: 'หมวดวิชาเฉพาะ - กลุ่มวิชาแกน',
    shortNameTH: 'กลุ่มวิชาแกนวิทยาศาสตร์และคณิตศาสตร์',
    nameEN: 'Core Courses',
    requiredCredits: 15,
  },
  stat_mandatory: {
    groupTH: 'หมวดวิชาเฉพาะ',
    nameTH: 'หมวดวิชาเฉพาะ - กลุ่มวิชาบังคับ',
    shortNameTH: 'วิชาบังคับสถิติประยุกต์',
    nameEN: 'Applied Statistics Mandatory',
    requiredCredits: 55,
  },
  stat_elective: {
    groupTH: 'หมวดวิชาเฉพาะ',
    nameTH: 'หมวดวิชาเฉพาะ - กลุ่มวิชาเลือก',
    shortNameTH: 'วิชาเลือกสถิติประยุกต์',
    nameEN: 'Statistics Electives',
    requiredCredits: 15,
  },
  alternative_study: {
    groupTH: 'หมวดวิชาเฉพาะ',
    nameTH: 'หมวดวิชาเฉพาะ - การศึกษาทางเลือก',
    shortNameTH: 'การศึกษาทางเลือก',
    nameEN: 'Alternative Study',
    requiredCredits: 6,
  },
  free_elective: {
    groupTH: 'หมวดวิชาเลือกเสรี',
    nameTH: 'หมวดวิชาเลือกเสรี',
    shortNameTH: 'วิชาเลือกเสรี',
    nameEN: 'Free Electives',
    requiredCredits: 6,
  },
};

export const STAT_ORDERED_CATEGORIES: CategoryId[] = [
  'ge_foundation',
  'ge_lang',
  'ge_science',
  'ge_elective',
  'stat_core',
  'stat_mandatory',
  'stat_elective',
  'alternative_study',
  'free_elective',
];

/**
 * Core Courses (15 credits required: 4 mandatory courses = 12 cr + 1 of 3 science choices = 3 cr)
 */
export const STAT_CORE_COURSES: CurriculumCourse[] = [
  {
    code: '05016201',
    titleTH: 'แคลคูลัส 1',
    titleEN: 'CALCULUS 1',
    credits: 3,
    category: 'stat_core',
    yearSem: 'ชั้นปี 1 ภาคเรียนที่ 1',
    isMandatory: true,
  },
  {
    code: '05406002',
    titleTH: 'หลักสถิติ',
    titleEN: 'PRINCIPLE STATISTICS',
    credits: 3,
    category: 'stat_core',
    yearSem: 'ชั้นปี 1 ภาคเรียนที่ 1',
    isMandatory: true,
  },
  {
    code: '05016210',
    titleTH: 'พีชคณิตเชิงเส้น 1',
    titleEN: 'LINEAR ALGEBRA 1',
    credits: 3,
    category: 'stat_core',
    yearSem: 'ชั้นปี 1 ภาคเรียนที่ 2',
    isMandatory: true,
  },
  {
    code: '05406003',
    titleTH: 'ความน่าจะเป็น',
    titleEN: 'PROBABILITY',
    credits: 3,
    category: 'stat_core',
    yearSem: 'ชั้นปี 2 ภาคเรียนที่ 1',
    isMandatory: true,
  },
  {
    code: '05106030',
    titleTH: 'เคมีทั่วไป',
    titleEN: 'GENERAL CHEMISTRY',
    credits: 3,
    category: 'stat_core',
    yearSem: 'ชั้นปี 1 ภาคเรียนที่ 1',
    isMandatory: false,
  },
  {
    code: '05206500',
    titleTH: 'ชีววิทยาทั่วไป',
    titleEN: 'GENERAL BIOLOGY',
    credits: 3,
    category: 'stat_core',
    yearSem: 'ชั้นปี 1 ภาคเรียนที่ 1',
    isMandatory: false,
  },
  {
    code: '05306003',
    titleTH: 'ฟิสิกส์ทั่วไป',
    titleEN: 'GENERAL PHYSICS',
    credits: 3,
    category: 'stat_core',
    yearSem: 'ชั้นปี 1 ภาคเรียนที่ 1',
    isMandatory: false,
  },
];

/**
 * Mandatory Statistics Courses (19 courses, 55 credits)
 * Aligned with STAT 2565 study plan (05406173 replaces 05406096).
 */
export const STAT_MANDATORY_COURSES: CurriculumCourse[] = [
  {
    code: '05406140',
    titleTH: 'หัวข้อพิเศษทางด้านสถิติเชิงธุรกิจ',
    titleEN: 'SPECIAL TOPIC IN STATISTICS FOR BUSINESS',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 1 ภาคเรียนที่ 1',
    isMandatory: true,
  },
  {
    code: '05406143',
    titleTH: 'การเขียนโปรแกรมไพธอนเบื้องต้น',
    titleEN: 'PYTHON PROGRAMMING FUNDAMENTALS',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 1 ภาคเรียนที่ 2',
    isMandatory: true,
  },
  {
    code: '05406141',
    titleTH: 'การคิดเชิงสถิติเพื่อธุรกิจ',
    titleEN: 'STATISTICAL THINKING FOR BUSINESS',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 1 ภาคเรียนที่ 2',
    isMandatory: true,
  },
  {
    code: '05406173',
    titleTH: 'วิทยาการข้อมูลเบื้องต้น',
    titleEN: 'INTRODUCTION TO DATA SCIENCE',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 1 ภาคเรียนที่ 2',
    isMandatory: true,
  },
  {
    code: '05406097',
    titleTH: 'การวิจัยดำเนินงาน',
    titleEN: 'OPERATIONS RESEARCH',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 2 ภาคเรียนที่ 1',
    isMandatory: true,
  },
  {
    code: '05406098',
    titleTH: 'การวิเคราะห์การถดถอยและสหสัมพันธ์',
    titleEN: 'REGRESSION AND CORRELATION ANALYSIS',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 2 ภาคเรียนที่ 1',
    isMandatory: true,
  },
  {
    code: '05406144',
    titleTH: 'การเขียนโปรแกรมเชิงออบเจกต์ด้วยภาษาจาวา',
    titleEN: 'OBJECT-ORIENTED PROGRAMMING USING JAVA',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 2 ภาคเรียนที่ 1',
    isMandatory: true,
  },
  {
    code: '05406142',
    titleTH: 'การวิเคราะห์ธุรกิจเบื้องต้น',
    titleEN: 'FUNDAMENTALS BUSINESS ANALYTICS',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 2 ภาคเรียนที่ 1',
    isMandatory: true,
  },
  {
    code: '05406099',
    titleTH: 'การควบคุมคุณภาพเชิงสถิติ',
    titleEN: 'STATISTICAL QUALITY CONTROL',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 2 ภาคเรียนที่ 2',
    isMandatory: true,
  },
  {
    code: '05406100',
    titleTH: 'สถิติคณิตศาสตร์',
    titleEN: 'MATHEMATICAL STATISTICS',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 2 ภาคเรียนที่ 2',
    isMandatory: true,
  },
  {
    code: '05406145',
    titleTH: 'การจัดการฐานข้อมูล',
    titleEN: 'DATABASE MANAGEMENT',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 2 ภาคเรียนที่ 2',
    isMandatory: true,
  },
  {
    code: '05406146',
    titleTH: 'การเขียนโปรแกรมเชิงสถิติและการวิเคราะห์ข้อมูล',
    titleEN: 'STATISTICAL COMPUTING AND DATA ANALYSIS',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 2 ภาคเรียนที่ 2',
    isMandatory: true,
  },
  {
    code: '05406102',
    titleTH: 'การทำเหมืองข้อมูลและการประยุกต์ใช้',
    titleEN: 'DATA MINING AND ITS APPLICATIONS',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 3 ภาคเรียนที่ 1',
    isMandatory: true,
  },
  {
    code: '05406136',
    titleTH: 'อนุกรมเวลาและการพยากรณ์',
    titleEN: 'TIME SERIES AND FORECASTING',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 3 ภาคเรียนที่ 1',
    isMandatory: true,
  },
  {
    code: '05406137',
    titleTH: 'การวิเคราะห์ความแปรปรวนและการวางแผนการทดลอง',
    titleEN: 'ANALYSIS OF VARIANCE AND EXPERIMENTAL DESIGNS',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 3 ภาคเรียนที่ 1',
    isMandatory: true,
  },
  {
    code: '05406147',
    titleTH: 'โปรแกรมสำเร็จรูปเชิงสถิติ',
    titleEN: 'STATISTICAL PACKAGE',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 3 ภาคเรียนที่ 1',
    isMandatory: true,
  },
  {
    code: '05406138',
    titleTH: 'ระเบียบวิธีวิจัย',
    titleEN: 'RESEARCH METHODOLOGY',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 3 ภาคเรียนที่ 2',
    isMandatory: true,
  },
  {
    code: '05406139',
    titleTH: 'สถิติประกันชีวิต',
    titleEN: 'ACTUARIAL STATISTICS',
    credits: 3,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 3 ภาคเรียนที่ 2',
    isMandatory: true,
  },
  {
    code: '05406148',
    titleTH: 'สัมมนา',
    titleEN: 'SEMINAR',
    credits: 1,
    category: 'stat_mandatory',
    yearSem: 'ชั้นปี 4 ภาคเรียนที่ 1',
    isMandatory: true,
  },
];

/**
 * Alternative Study Paths for Applied Statistics 2565 (1 course, 6 credits each)
 */
export const STAT_ALTERNATIVE_PATHS: Record<AlternativePath, AlternativePathOption | undefined> = {
  special_problem: {
    nameTH: 'ปัญหาพิเศษ (Special Problem)',
    nameEN: 'Special Problem',
    credits: 6,
    courses: [
      {
        code: '05406172',
        titleTH: 'ปัญหาพิเศษ',
        titleEN: 'SPECIAL PROBLEM',
        credits: 6,
        category: 'alternative_study',
        yearSem: 'ชั้นปี 4 ภาคเรียนที่ 2',
        isMandatory: false,
      },
    ],
  },
  coop: {
    nameTH: 'สหกิจศึกษา (Cooperative Education)',
    nameEN: 'Cooperative Education',
    credits: 6,
    courses: [
      {
        code: '05406168',
        titleTH: 'สหกิจศึกษา',
        titleEN: 'CO-OPERATIVE EDUCATION',
        credits: 6,
        category: 'alternative_study',
        yearSem: 'ชั้นปี 4 ภาคเรียนที่ 2',
        isMandatory: false,
      },
    ],
  },
  overseas_training: {
    nameTH: 'การฝึกงานต่างประเทศ (Overseas Internship)',
    nameEN: 'Overseas Internship',
    credits: 6,
    courses: [
      {
        code: '05406169',
        titleTH: 'การปฏิบัติการฝึกงานต่างประเทศ',
        titleEN: 'OVERSEAS TRAINING',
        credits: 6,
        category: 'alternative_study',
        yearSem: 'ชั้นปี 4 ภาคเรียนที่ 2',
        isMandatory: false,
      },
    ],
  },
};

export const STAT_2565_CODE_ALIASES: Record<string, string> = {
  '90642999': '90641001', // CHARM SCHOOL -> โรงเรียนสร้างเสน่ห์
  '90641007': '90641002', // DIGITAL CITIZEN -> ความฉลาดทางดิจิทัล
  '96641007': '90641002', // DIGITAL CITIZEN (study plan typo code)
  '05406174': '05406147', // STATISTICAL PACKAGE (Academic Council 2/2567 code)
  '05406167': '05406172', // SPECIAL PROBLEM legacy code
  '05406170': '05406169', // OVERSEAS TRAINING legacy code
};

const GE_FOUNDATION_CODES = new Set(['90641001', '90641002', '90641003']);
export const GE_SCIENCE_EXPLICIT_CODES = new Set([
  '90642015',
  '90642024',
  '90642026',
  '90642105',
  '90642111',
  '90642115',
  '90642117',
  '90642119',
  '90642124',
  '90643006',
  '90643015',
  '90643021',
  '90643030',
]);
const STAT_CORE_CODES = new Set(STAT_CORE_COURSES.map((c) => c.code));
const STAT_MANDATORY_CODES = new Set(STAT_MANDATORY_COURSES.map((c) => c.code));

export function classifyStatCourse(code: string): CategoryId {
  const canonical = STAT_2565_CODE_ALIASES[code] ?? code;

  if (GE_FOUNDATION_CODES.has(canonical)) {
    return 'ge_foundation';
  }
  if (/^90644\d{3}$/.test(canonical)) {
    return 'ge_lang';
  }
  if (GE_SCIENCE_EXPLICIT_CODES.has(canonical)) {
    return 'ge_science';
  }
  if (/^90\d{6}$/.test(canonical)) {
    return 'ge_elective';
  }
  if (STAT_CORE_CODES.has(canonical)) {
    return 'stat_core';
  }
  if (STAT_MANDATORY_CODES.has(canonical)) {
    return 'stat_mandatory';
  }
  if (/^05406\d{3}$/.test(canonical)) {
    return 'stat_elective';
  }
  return 'free_elective';
}

export const STAT_MANDATORY_CHOICE_GROUPS: readonly MandatoryChoiceGroup[] = [
  {
    id: 'stat_core_science',
    category: 'stat_core',
    requiredCount: 1,
    credits: 3,
    titleTH: 'เลือก 1 วิชา: เคมีทั่วไป / ชีววิทยาทั่วไป / ฟิสิกส์ทั่วไป',
    titleEN: 'Choose 1: General Chemistry / General Biology / General Physics',
    yearSem: 'ชั้นปี 1 ภาคเรียนที่ 1',
    optionCodes: ['05106030', '05206500', '05306003'],
  },
];

export const STAT_2565_PREREQUISITES: Readonly<Record<string, PrerequisiteRule>> = {
  '05406147': {
    requiredCourses: [{ code: '05406002', titleTH: 'หลักสถิติ' }],
    note: 'มติสภาวิชาการครั้งที่ 2/2567',
  },
  '05406152': {
    requiredCourses: [{ code: '05406002', titleTH: 'หลักสถิติ' }],
    note: 'มติสภาวิชาการครั้งที่ 2/2567',
  },
};

export const STAT_2565_CURRICULUM: CurriculumDefinition = {
  metadata: {
    id: 'stat_2565',
    nameTH: 'วท.บ. สถิติประยุกต์และการวิเคราะห์ข้อมูล (หลักสูตร 2565)',
    nameEN: 'B.Sc. in Applied Statistics and Data Analytics (2565)',
    facultyTH: 'คณะวิทยาศาสตร์ สจล.',
    degreeTH: 'วิทยาศาสตรบัณฑิต',
    degreeEN: 'Bachelor of Science',
    year: 2565,
    totalRequired: 127,
    badgeLabel: 'STAT 2565',
  },
  orderedCategoryIds: STAT_ORDERED_CATEGORIES,
  requirements: STAT_REQUIREMENTS,
  mandatoryCourses: [...STAT_CORE_COURSES.filter((c) => c.isMandatory), ...STAT_MANDATORY_COURSES],
  mandatoryChoiceGroups: STAT_MANDATORY_CHOICE_GROUPS,
  prerequisites: STAT_2565_PREREQUISITES,
  alternativePaths: STAT_ALTERNATIVE_PATHS,
  codeAliases: STAT_2565_CODE_ALIASES,
  geCascadeOrder: ['ge_science', 'ge_lang', 'ge_elective'],
  classifyCourse: classifyStatCourse,
};
