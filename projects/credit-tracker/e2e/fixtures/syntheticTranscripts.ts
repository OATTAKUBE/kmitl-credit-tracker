export type SyntheticCurriculumId = 'cs_2564' | 'stat_2564';
export type SyntheticAlternativePath = 'special_problem' | 'coop' | 'overseas_training';

export interface SyntheticStoredStudentInfo {
  name: string;
  studentId: string;
  degree: string;
  program: string;
}

export interface SyntheticStoredCourse {
  code: string;
  title: string;
  credits: number;
  grade: string;
  semester: string;
  isCompleted: boolean;
}

export interface SyntheticStoredAuditState {
  studentInfo: SyntheticStoredStudentInfo;
  courses: SyntheticStoredCourse[];
  path: SyntheticAlternativePath;
  curriculumId?: SyntheticCurriculumId;
  cumulativeGPA?: number;
}

export const AUDIT_STORAGE_KEY = 'kmitl_credit_tracker_v1';

/**
 * CS 2564 Partial + In-Progress + GE Overflow + Alias (66059001)
 * - Earned: 94 / 135 cr (remaining: 41, progress: 70%, GPA: 3.55)
 * - In-Progress: 2 courses, 6 cr (90644010 [ge_lang], 05506014 [cs_mandatory])
 * - Missing Mandatory:
 *   - special_problem: 8 (05506233, 05506014 [in-progress], 05506235, 05506237, 05506239, 05506013, 05506098, 05506099)
 *   - coop: 7 (replaces 05506098 & 05506099 with 05506117)
 * - Major Groups:
 *   - หมวดวิชาศึกษาทั่วไป: 27 / 30 (3 in-progress)
 *   - หมวดวิชาเฉพาะ: 64 / 99 (3 in-progress)
 *   - หมวดวิชาเลือกเสรี: 3 / 6 (from 90642106 GE overflow)
 */
export const CS_PARTIAL_INPROGRESS_OVERFLOW_TEXT = `
Unofficial Transcript
Name Mr. Test Computer Student ID 66059001
Degree Bachelor of Science Date of Graduation -
Program Computer Science Date Issued 04/12/2026

1st Semester, Year, 2023-2024
90641001 CHARM SCHOOL 3 S
90641007 DIGITAL CITIZEN 3 S
90644007 FOUNDATION ENGLISH 1 3 S
05506232 MATHEMATICS FOR COMPUTER SCIENCE 3 A
05506231 STATISTICS AND PROBABILITY 3 B+
05506003 FUNDAMENTAL COMPUTER PROGRAMMING 3 A
05506005 COMPUTER SCIENCE 3 B+

2nd Semester, Year, 2023-2024
90644008 FOUNDATION ENGLISH 2 3 S
90642101 GENERAL EDUCATION ELECTIVE ONE 3 A
90642102 GENERAL EDUCATION ELECTIVE TWO 3 A
05506001 DISCRETE MATHEMATICS 3 B
05506004 OBJECT-ORIENTED PROGRAMMING 3 A
05506008 COMPUTER ORGANIZATION AND ARCHITECTURE 3 B+
05506015 COMPUTER ETHICS: SOCIAL AND PROFESSIONAL ISSUES 3 A

1st Semester, Year, 2024-2025
90642103 GENERAL EDUCATION ELECTIVE THREE 3 B+
90642104 GENERAL EDUCATION ELECTIVE FOUR 3 A
05506250 LINEAR ALGEBRA FOR COMPUTER SCIENCE 3 B
05506006 DATA STRUCTURES AND ALGORITHMS 3 A
05506007 OPERATING SYSTEMS 3 B+
05506012 DATABASE SYSTEMS 3 B
05506234 BUSINESS ANALYSIS AND PROCESS MANAGEMENT 3 B+
05506017 SOFTWARE ENGINEERING 3 A
05506238 SEMINAR IN MODERN PLATFORM TECHNOLOGIES 1 S

2nd Semester, Year, 2024-2025
90642105 GENERAL EDUCATION ELECTIVE FIVE 3 A
90642106 GENERAL EDUCATION OVERFLOW COURSE 3 A
05506002 METHODS OF NUMERICAL COMPUTATION 3 B+
05506236 ANALYSIS AND DESIGN OF ALGORITHMS 3 B+
05506113 SOFTWARE ANALYSIS AND DESIGN 3 A
05506016 DATA COMMUNICATION AND NETWORK SYSTEMS 3 B
05506011 HUMAN-COMPUTER INTERACTION 3 A
05506210 ARTIFICIAL INTELLIGENCE 3 A
05506801 CLOUD NATIVE COMPUTING 3 B+

1st Semester, Year, 2025-2026
90644010 ACADEMIC ENGLISH WRITING 3
05506014 COMPUTER GRAPHICS 3

Total number of credit earned : 94
Cumulative GPA : 3.55
`.trim();

/**
 * CS 2564 Fully Eligible 135 Credits (66059002)
 * - Auto-detects cs_2564 and coop (05506117)
 * - Earned: 135 / 135 cr (remaining: 0, progress: 100%, GPA: 3.82)
 * - Missing Mandatory: 0, In-Progress: 0, Eligible: true
 */
export const CS_ELIGIBLE_COOP_TEXT = `
Unofficial Transcript
Name Ms. Graduated Computer Student ID 66059002
Degree Bachelor of Science Date of Graduation -
Program Computer Science Date Issued 04/12/2026

1st Semester, Year, 2022-2023
90642999 INTRODUCTION TO DESIGN THINKING 3 S
90641002 DIGITAL INTELLIGENCE 3 S
90644007 FOUNDATION ENGLISH 1 3 S
05506232 MATHEMATICS FOR COMPUTER SCIENCE 3 A
05506231 STATISTICS AND PROBABILITY 3 A
05506003 FUNDAMENTAL COMPUTER PROGRAMMING 3 A
05506005 COMPUTER SCIENCE 3 A

2nd Semester, Year, 2022-2023
90644008 FOUNDATION ENGLISH 2 3 S
90642101 GENERAL EDUCATION ELECTIVE ONE 3 A
05506233 CALCULUS FOR COMPUTER SCIENCE 3 B+
05506001 DISCRETE MATHEMATICS 3 A
05506004 OBJECT-ORIENTED PROGRAMMING 3 A
05506008 COMPUTER ORGANIZATION AND ARCHITECTURE 3 A
05506015 COMPUTER ETHICS: SOCIAL AND PROFESSIONAL ISSUES 3 A

1st Semester, Year, 2023-2024
90644010 ACADEMIC ENGLISH WRITING 3 A
90642102 GENERAL EDUCATION ELECTIVE TWO 3 A
05506250 LINEAR ALGEBRA FOR COMPUTER SCIENCE 3 B+
05506006 DATA STRUCTURES AND ALGORITHMS 3 A
05506007 OPERATING SYSTEMS 3 A
05506012 DATABASE SYSTEMS 3 A
05506234 BUSINESS ANALYSIS AND PROCESS MANAGEMENT 3 B+
05506017 SOFTWARE ENGINEERING 3 A
05506238 SEMINAR IN MODERN PLATFORM TECHNOLOGIES 1 S

2nd Semester, Year, 2023-2024
90642103 GENERAL EDUCATION ELECTIVE THREE 3 A
90642104 GENERAL EDUCATION ELECTIVE FOUR 3 A
05506002 METHODS OF NUMERICAL COMPUTATION 3 A
05506236 ANALYSIS AND DESIGN OF ALGORITHMS 3 A
05506113 SOFTWARE ANALYSIS AND DESIGN 3 A
05506016 DATA COMMUNICATION AND NETWORK SYSTEMS 3 A
05506011 HUMAN-COMPUTER INTERACTION 3 A

1st Semester, Year, 2024-2025
90642105 GENERAL EDUCATION ELECTIVE FIVE 3 A
05506210 ARTIFICIAL INTELLIGENCE 3 A
05506014 COMPUTER GRAPHICS 3 A
05506237 CONCEPTS AND MODELS OF PROGRAMMING LANGUAGES 3 A
05506239 PRACTICAL PROJECT 1 S
05506801 CS ELECTIVE ONE 3 A
05506802 CS ELECTIVE TWO 3 A

2nd Semester, Year, 2024-2025
05506235 DIGITAL INNOVATION AND TECHNOLOGY MANAGEMENT 3 A
IN DISRUPTIVE ERA
05506013 SEMINAR 1 S
05506803 CS ELECTIVE THREE 3 A
05506804 CS ELECTIVE FOUR 3 A
05506805 CS ELECTIVE FIVE 3 A
05506806 CS ELECTIVE SIX 3 A
01006001 FREE ELECTIVE ONE 3 A
01006002 FREE ELECTIVE TWO 3 A

1st Semester, Year, 2025-2026
05506117 COOPERATIVE EDUCATION 6 A

Total number of credit earned : 135
Cumulative GPA : 3.82
`.trim();

/**
 * CS 2564 S-Grade-Only & Thai Student Name Boundary (66059003)
 * - Thai student name: นาย ทดสอบ เกรดเอส
 * - Only S grades, no Cumulative GPA line -> GPA falls back to 0 ('-')
 * - Earned: 9 / 135 cr
 */
export const CS_THAI_NAME_S_GRADE_ONLY_TEXT = `
Unofficial Transcript
Name นาย ทดสอบ เกรดเอส Student ID 66059003
Degree Bachelor of Science Date of Graduation -
Program Computer Science Date Issued 04/12/2026

1st Semester, Year, 2025-2026
90641001 CHARM SCHOOL 3 S
90641002 DIGITAL INTELLIGENCE 3 S
05506003 FUNDAMENTAL COMPUTER PROGRAMMING 3 S

Total number of credit earned : 9
`.trim();

/**
 * CS 2564 All Mandatory Passed, Electives Missing (66059004)
 * - All 6 math_mandatory (18) + all 21 cs_mandatory (57) + special_problem 05506098/05506099 (6) = 81 cr
 * - Missing Mandatory: 0 (Emerald empty state), yet isEligibleToGraduate: false (54 cr remaining)
 */
export const CS_ALL_MANDATORY_ONLY_TEXT = `
Unofficial Transcript
Name Mr. Mandatory Done Student ID 66059004
Degree Bachelor of Science Date of Graduation -
Program Computer Science Date Issued 04/12/2026

1st Semester, Year, 2024-2025
05506232 MATHEMATICS FOR COMPUTER SCIENCE 3 A
05506231 STATISTICS AND PROBABILITY 3 A
05506233 CALCULUS FOR COMPUTER SCIENCE 3 A
05506001 DISCRETE MATHEMATICS 3 A
05506250 LINEAR ALGEBRA FOR COMPUTER SCIENCE 3 A
05506002 METHODS OF NUMERICAL COMPUTATION 3 A
05506003 FUNDAMENTAL COMPUTER PROGRAMMING 3 A
05506005 COMPUTER SCIENCE 3 A
05506004 OBJECT-ORIENTED PROGRAMMING 3 A
05506008 COMPUTER ORGANIZATION AND ARCHITECTURE 3 A
05506015 COMPUTER ETHICS: SOCIAL AND PROFESSIONAL ISSUES 3 A
05506006 DATA STRUCTURES AND ALGORITHMS 3 A
05506007 OPERATING SYSTEMS 3 A
05506012 DATABASE SYSTEMS 3 A

2nd Semester, Year, 2024-2025
05506234 BUSINESS ANALYSIS AND PROCESS MANAGEMENT 3 A
05506017 SOFTWARE ENGINEERING 3 A
05506238 SEMINAR IN MODERN PLATFORM TECHNOLOGIES 1 S
05506236 ANALYSIS AND DESIGN OF ALGORITHMS 3 A
05506113 SOFTWARE ANALYSIS AND DESIGN 3 A
05506016 DATA COMMUNICATION AND NETWORK SYSTEMS 3 A
05506011 HUMAN-COMPUTER INTERACTION 3 A
05506210 ARTIFICIAL INTELLIGENCE 3 A
05506014 COMPUTER GRAPHICS 3 A
05506237 CONCEPTS AND MODELS OF PROGRAMMING LANGUAGES 3 A
05506235 DIGITAL INNOVATION AND TECHNOLOGY MANAGEMENT IN DISRUPTIVE ERA 3 A
05506239 PRACTICAL PROJECT 1 S
05506013 SEMINAR 1 S
05506098 SPECIAL PROBLEM 1 3 A
05506099 SPECIAL PROBLEM 2 3 A

Total number of credit earned : 81
Cumulative GPA : 4.00
`.trim();

/**
 * CS 2564 Aliases, Deduplication & Free Elective Overflow > 6 cr (66059008)
 * - Tests all 3 CS aliases: 90641007 -> 90641002, 05506009 -> 05506236, 05506018 -> 05506013
 * - Duplicate completed 90641002 after 90641007 is deduplicated (ge_foundation stays 6 cr, not 9)
 * - 3 free electives (01006001..01006003 = 9 cr) + 1 GE overflow (90642106 = 3 cr) = 12 / 6 cr in free_elective (progress bar capped at 100%)
 */
export const CS_ALIAS_DEDUP_OVERFLOW_CAP_TEXT = `
Unofficial Transcript
Name Ms. Alias Overflow Student ID 66059008
Degree Bachelor of Science Date of Graduation -
Program Computer Science Date Issued 04/12/2026

1st Semester, Year, 2024-2025
90641001 CHARM SCHOOL 3 S
90641007 DIGITAL CITIZEN 3 S
90641002 DIGITAL INTELLIGENCE 3 A
90642101 GENERAL EDUCATION ELECTIVE ONE 3 A
90642102 GENERAL EDUCATION ELECTIVE TWO 3 A
90642103 GENERAL EDUCATION ELECTIVE THREE 3 A
90642104 GENERAL EDUCATION ELECTIVE FOUR 3 A
90642105 GENERAL EDUCATION ELECTIVE FIVE 3 A
90642106 GENERAL EDUCATION OVERFLOW SIX 3 A

2nd Semester, Year, 2024-2025
05506009 ALGORITHM ANALYSIS LEGACY 3 B+
05506018 SEMINAR LEGACY ALIAS 1 S
01006001 FREE ELECTIVE ONE 3 A
01006002 FREE ELECTIVE TWO 3 B+
01006003 FREE ELECTIVE THREE 3 A

Total number of credit earned : 37
Cumulative GPA : 3.72
`.trim();

/**
 * Stat 2564 Partial + Overseas Training In-Progress + stat_core 12/15 Nuance + GE Overflow (66059005)
 * - Auto-detects stat_2564 (9 categories, 3 tracks); initial path special_problem
 * - Earned: 60 / 127 cr (remaining: 67, GPA: 3.68)
 * - In-Progress: 2 courses, 6 cr (05406145 [stat_mandatory], 05406170 [alternative_study])
 * - stat_core: 12 / 15 earned (all 4 mandatory core courses passed, optional science core missing -> stat_core NOT met, yet 0 stat_core courses in Missing Mandatory tab)
 * - GE Overflow: 90649003 overflows ge_elective (6/6) -> free_elective (3/6)
 * - Major Groups:
 *   - หมวดวิชาศึกษาทั่วไป: 30 / 30 (4 categories, all met)
 *   - หมวดวิชาเฉพาะ: 27 / 91 (4 categories, 6 in-progress)
 *   - หมวดวิชาเลือกเสรี: 3 / 6 (1 category)
 * - Missing Mandatory: 17 on special_problem (16 stat_mandatory + 05406167), 17 on coop (16 + 05406168), 17 on overseas_training (16 + 05406170 [in-progress badge])
 */
export const STAT_PARTIAL_OVERSEAS_CORE_NUANCE_TEXT = `
Unofficial Transcript
Name Ms. Test Statistics Student ID 66059005
Degree Bachelor of Science Date of Graduation -
Program Applied Statistics and Data Analytics Date Issued 04/12/2026

1st Semester, Year, 2023-2024
90641001 CHARM SCHOOL 3 S
90641002 DIGITAL INTELLIGENCE 3 S
90644007 FOUNDATION ENGLISH 1 3 S
90642015 SCIENCE IN DAILY LIFE 3 B+
05016201 CALCULUS 1 3 B+
05406002 PRINCIPLES OF STATISTICS 3 A

2nd Semester, Year, 2023-2024
90644008 FOUNDATION ENGLISH 2 3 S
90642016 MODERN TECHNOLOGY FOR SCIENCE 3 A
90643021 GREEN SCIENCE AND SUSTAINABILITY 3 B+
05016210 LINEAR ALGEBRA 1 3 A
05406003 PROBABILITY 3 B+
05406096 STATISTICAL ANALYSIS 3 A

1st Semester, Year, 2024-2025
90644010 ACADEMIC ENGLISH WRITING 3 A
90649001 GENERAL ELECTIVE ALPHA 3 A
90649002 GENERAL ELECTIVE BETA 3 A
90649003 GENERAL ELECTIVE OVERFLOW 3 A
05406143 INTRODUCTION TO PYTHON PROGRAMMING 3 A
05406144 OBJECT-ORIENTED PROGRAMMING IN JAVA 3 B+
05406149 STATISTICAL MODELING 3 A

1st Semester, Year, 2025-2026
05406169 OVERSEAS PRACTICAL TRAINING 1 3 A
05406145 DATABASE MANAGEMENT 3
05406170 OVERSEAS PRACTICAL TRAINING 2 3

Total number of credit earned : 60
Cumulative GPA : 3.68
`.trim();

/**
 * Stat 2564 Eligible 127 Credits on Overseas Training Track (66059006)
 * - Auto-detects stat_2564; initial path special_problem (1 missing: 05406167)
 * - Switching track to overseas_training makes missing = 0 and isEligibleToGraduate = true (127 / 127)
 */
export const STAT_ELIGIBLE_OVERSEAS_TEXT = `
Unofficial Transcript
Name Mr. Graduated Overseas Stat Student ID 66059006
Degree Bachelor of Science Date of Graduation -
Program Applied Statistics and Data Analytics Date Issued 04/12/2026

1st Semester, Year, 2022-2023
90641001 CHARM SCHOOL 3 S
90641002 DIGITAL INTELLIGENCE 3 S
90644007 FOUNDATION ENGLISH 1 3 S
90642015 SCIENCE IN DAILY LIFE 3 A
05016201 CALCULUS 1 3 B+
05016210 LINEAR ALGEBRA 1 3 A
05406002 PRINCIPLES OF STATISTICS 3 A

2nd Semester, Year, 2022-2023
90644008 FOUNDATION ENGLISH 2 3 S
90642016 MODERN TECHNOLOGY FOR SCIENCE 3 A
90643021 GREEN SCIENCE AND SUSTAINABILITY 3 A
05406003 PROBABILITY 3 A
05106030 GENERAL CHEMISTRY 3 A
05406096 STATISTICAL ANALYSIS 3 A
05406097 OPERATIONS RESEARCH 3 A

1st Semester, Year, 2023-2024
90644010 ACADEMIC ENGLISH WRITING 3 A
90649001 GENERAL ELECTIVE ALPHA 3 A
90649002 GENERAL ELECTIVE BETA 3 A
05406098 REGRESSION AND CORRELATION ANALYSIS 3 A
05406099 STATISTICAL QUALITY CONTROL 3 A
05406100 MATHEMATICAL STATISTICS 3 A
05406102 DATA MINING AND APPLICATIONS 3 A

2nd Semester, Year, 2023-2024
05406136 TIME SERIES AND FORECASTING 3 A
05406137 ANALYSIS OF VARIANCE AND DESIGN OF EXPERIMENTS 3 A
05406138 RESEARCH METHODOLOGY 3 A
05406139 ACTUARIAL STATISTICS 3 A
05406140 SPECIAL TOPICS IN BUSINESS STATISTICS 3 A
05406141 STATISTICAL THINKING FOR BUSINESS 3 A
05406142 INTRODUCTION TO BUSINESS ANALYTICS 3 A

1st Semester, Year, 2024-2025
05406143 INTRODUCTION TO PYTHON PROGRAMMING 3 A
05406144 OBJECT-ORIENTED PROGRAMMING IN JAVA 3 A
05406145 DATABASE MANAGEMENT 3 A
05406146 STATISTICAL PROGRAMMING AND DATA ANALYSIS 3 A
05406147 STATISTICAL SOFTWARE PACKAGES 3 A
05406148 SEMINAR 1 S
05406149 STAT ELECTIVE ONE 3 A
05406150 STAT ELECTIVE TWO 3 A

2nd Semester, Year, 2024-2025
05406151 STAT ELECTIVE THREE 3 A
05406152 STAT ELECTIVE FOUR 3 A
05406153 STAT ELECTIVE FIVE 3 A
01006001 FREE ELECTIVE ONE 3 A
01006002 FREE ELECTIVE TWO 3 A

1st Semester, Year, 2025-2026
05406169 OVERSEAS PRACTICAL TRAINING 1 3 A
05406170 OVERSEAS PRACTICAL TRAINING 2 3 A

Total number of credit earned : 127
Cumulative GPA : 3.92
`.trim();

/**
 * Stat 2564 Eligible 127 Credits on Coop Track (66059007)
 * - Auto-detects stat_2564 AND coop (05406168)
 * - Earned: 127 / 127 cr, Eligible: true, Missing: 0, In-Progress: 0
 */
export const STAT_ELIGIBLE_COOP_TEXT = STAT_ELIGIBLE_OVERSEAS_TEXT
  .replace('Mr. Graduated Overseas Stat', 'Ms. Coop Statistics')
  .replace('66059006', '66059007')
  .replace(
    '05406169 OVERSEAS PRACTICAL TRAINING 1 3 A\n05406170 OVERSEAS PRACTICAL TRAINING 2 3 A',
    '05406168 COOPERATIVE EDUCATION 6 A'
  );

/**
 * Stat 2564 5-Course GE Overflow Boundary (66059012)
 * - 2 ge_science (6 cr: 90642015, 90642016) + 3 ge_elective (9 cr: 90649001..90649003) = 15 cr
 * - Under stat_2564 (ge_elective req 6): 90649003 overflows to free_elective (3 / 6)
 * - Under cs_2564 (ge_elective req 15): all 5 courses fit in ge_elective (15 / 15), free_elective drops to 0 / 6
 */
export const STAT_FIVE_GE_OVERFLOW_TEXT = `
Unofficial Transcript
Name Ms. Stat GE Five Student ID 66059012
Degree Bachelor of Science Date of Graduation -
Program Applied Statistics and Data Analytics Date Issued 04/12/2026

1st Semester, Year, 2024-2025
90642015 SCIENCE IN DAILY LIFE 3 B+
90642016 MODERN TECHNOLOGY FOR SCIENCE 3 A
90649001 GENERAL ELECTIVE ALPHA 3 A
90649002 GENERAL ELECTIVE BETA 3 A
90649003 GENERAL ELECTIVE OVERFLOW 3 A

Total number of credit earned : 15
Cumulative GPA : 3.90
`.trim();

/**
 * CS 2564 All Mandatory Passed + 1 Non-Mandatory In-Progress GE Course (66059013)
 * - missingMandatory: 0, inProgressCourses: 1 (90644010, 3 cr), isEligibleToGraduate: false (54 cr remaining)
 */
export const CS_MANDATORY_DONE_WITH_INPROGRESS_GE_TEXT = CS_ALL_MANDATORY_ONLY_TEXT
  .replace('Mr. Mandatory Done', 'Ms. Mandatory Done Pending GE')
  .replace('66059004', '66059013')
  .replace(
    'Total number of credit earned : 81',
    `1st Semester, Year, 2025-2026\n90644010 ACADEMIC ENGLISH WRITING 3\n\nTotal number of credit earned : 81`
  );

export const NON_TRANSCRIPT_TEXT = `
University Notice
Faculty of Science Announcement
Academic Calendar 2025-2026
No course records or transcript markers here.
`.trim();

export function createSyntheticPdfFile(name = 'synthetic-transcript.pdf'): File {
  return new File(['%PDF-1.4 synthetic'], name, { type: 'application/pdf' });
}

export function createNonPdfFile(name = 'notes.txt', mimeType = 'text/plain'): File {
  return new File(['not a pdf'], name, { type: mimeType });
}

export function createStoredCsState(
  overrides: Partial<SyntheticStoredAuditState> = {}
): SyntheticStoredAuditState {
  return {
    studentInfo: {
      name: 'Mr. Cached Computer',
      studentId: '66059090',
      degree: 'Bachelor of Science',
      program: 'Computer Science',
    },
    courses: [
      {
        code: '05506003',
        title: 'FUNDAMENTAL COMPUTER PROGRAMMING',
        credits: 3,
        grade: 'A',
        semester: '1st Semester, Year, 2024-2025',
        isCompleted: true,
      },
      {
        code: '05506014',
        title: 'COMPUTER GRAPHICS',
        credits: 3,
        grade: '',
        semester: '1st Semester, Year, 2025-2026',
        isCompleted: false,
      },
    ],
    path: 'special_problem',
    curriculumId: 'cs_2564',
    cumulativeGPA: 4.0,
    ...overrides,
  };
}

export function createStoredStatState(
  overrides: Partial<SyntheticStoredAuditState> = {}
): SyntheticStoredAuditState {
  return {
    studentInfo: {
      name: 'Ms. Cached Statistics',
      studentId: '66059091',
      degree: 'Bachelor of Science',
      program: 'Applied Statistics and Data Analytics',
    },
    courses: [
      {
        code: '05406096',
        title: 'STATISTICAL ANALYSIS',
        credits: 3,
        grade: 'A',
        semester: '1st Semester, Year, 2024-2025',
        isCompleted: true,
      },
      {
        code: '05406170',
        title: 'OVERSEAS PRACTICAL TRAINING 2',
        credits: 3,
        grade: '',
        semester: '1st Semester, Year, 2025-2026',
        isCompleted: false,
      },
    ],
    path: 'overseas_training',
    curriculumId: 'stat_2564',
    cumulativeGPA: 3.75,
    ...overrides,
  };
}
