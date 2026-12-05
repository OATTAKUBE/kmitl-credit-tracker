import { describe, it, expect } from 'vitest';
import { extractLinesFromPageItems, type PdfPositionedTextItem } from './pdfExtractor';
import { parseTranscriptText } from '../models/parser';
import { auditGraduation } from '../models/calculator';

describe('pdfExtractor — Column-Aware KMITL Transcript Layout', () => {
  it('separates two-column KMITL transcript rows cleanly without merging left and right courses on the same Y coordinate', () => {
    const pageWidth = 595.28;
    const twoColumnItems: PdfPositionedTextItem[] = [
      // Full-width student header
      { str: 'Name', x: 31, y: 722 },
      { str: 'Mr. Two Column', x: 65, y: 722 },
      { str: 'Student ID', x: 292, y: 722 },
      { str: '67050001', x: 349, y: 722 },
      { str: 'Degree', x: 31, y: 695 },
      { str: 'Bachelor of Science', x: 65, y: 695 },
      { str: 'Program', x: 31, y: 682 },
      { str: 'Computer Science', x: 65, y: 682 },

      // Dual-column table header
      { str: 'COURSE TITLE', x: 116, y: 669 },
      { str: 'CREDIT', x: 257, y: 669 },
      { str: 'GRADE', x: 280, y: 669 },
      { str: 'COURSE TITLE', x: 388, y: 669 },
      { str: 'CREDIT', x: 529, y: 669 },
      { str: 'GRADE', x: 552, y: 669 },

      // Row y=656: Left has semester header, Right has 05506063
      { str: '1st Semester, Year, 2024-2025', x: 91, y: 656 },
      { str: '05506063', x: 303, y: 656 },
      { str: 'SOFTWARE PROJECT MANAGEMENT', x: 337, y: 656 },
      { str: '3', x: 537, y: 656 },

      // Row y=646: Left has 90642999 CHARM SCHOOL 3 S, Right has 05506239 PRACTICAL PROJECT 1
      { str: '90642999', x: 31, y: 646 },
      { str: 'CHARM SCHOOL', x: 65, y: 646 },
      { str: '3', x: 265, y: 646 },
      { str: 'S', x: 285, y: 646 },
      { str: '05506239', x: 303, y: 646 },
      { str: 'PRACTICAL PROJECT', x: 337, y: 646 },
      { str: '1', x: 537, y: 646 },

      // Row y=635: Left has 90644007 FOUNDATION ENGLISH 1 3 S, Right has 05506276 (wrapped title) 6
      { str: '90644007', x: 31, y: 635 },
      { str: 'FOUNDATION ENGLISH 1', x: 65, y: 635 },
      { str: '3', x: 265, y: 635 },
      { str: 'S', x: 285, y: 635 },
      { str: '05506276', x: 303, y: 635 },
      { str: 'INTELLIGENT SYSTEMS WITH INTERNET OF', x: 337, y: 635 },
      { str: '6', x: 537, y: 635 },

      // Row y=624: Right continuation line + Left semester 2
      { str: '2nd Semester, Year, 2026-2027', x: 89, y: 624 },
      { str: 'THINGS AND ANALYTICS', x: 337, y: 624 },

      // Row y=613: Left 05506018 SEMINAR 1, Right summary
      { str: '05506018', x: 31, y: 613 },
      { str: 'SEMINAR', x: 65, y: 613 },
      { str: '1', x: 265, y: 613 },
      { str: 'Total number of credit earned: 6', x: 340, y: 613 },

      // Row y=600: Continue next column divider in left column, GPA in right column
      { str: '----------------------------- Continue next column -----------------------------', x: 31, y: 600 },
      { str: 'Cumulative GPA: 3.05', x: 365, y: 600 },
    ];

    const text = extractLinesFromPageItems(twoColumnItems, pageWidth);
    const parsed = parseTranscriptText(text);
    const audit = auditGraduation(parsed.studentInfo, parsed.allCourses, 'special_problem', parsed.summary.cumulativeGPA, 'cs_2564');

    expect(parsed.studentInfo.studentId).toBe('67050001');
    expect(parsed.allCourses).toHaveLength(6);

    const charm = parsed.allCourses.find((c) => c.code === '90642999');
    expect(charm?.isCompleted).toBe(true);
    expect(charm?.credits).toBe(3);
    expect(charm?.grade).toBe('S');

    const eng1 = parsed.allCourses.find((c) => c.code === '90644007');
    expect(eng1?.isCompleted).toBe(true);
    expect(eng1?.credits).toBe(3);

    const practical = parsed.allCourses.find((c) => c.code === '05506239');
    expect(practical?.isCompleted).toBe(false);
    expect(practical?.credits).toBe(1);
    expect(practical?.semester).toBe('2nd Semester, Year, 2026-2027');

    const smartSys = parsed.allCourses.find((c) => c.code === '05506276');
    expect(smartSys?.title).toBe('INTELLIGENT SYSTEMS WITH INTERNET OF THINGS AND ANALYTICS');
    expect(smartSys?.credits).toBe(6);

    expect(audit.categories.ge_foundation.earnedCredits).toBe(3);
    expect(audit.categories.ge_lang.earnedCredits).toBe(3);
    expect(audit.totalEarned).toBe(6);
  });

  it('preserves single-column page layout cleanly', () => {
    const items: PdfPositionedTextItem[] = [
      { str: 'Name', x: 31, y: 722 },
      { str: 'Miss Single Column', x: 65, y: 722 },
      { str: 'Student ID', x: 292, y: 722 },
      { str: '67050002', x: 349, y: 722 },
      { str: '1st Semester, Year, 2024-2025', x: 91, y: 656 },
      { str: '05506003', x: 31, y: 646 },
      { str: 'PROGRAMMING FUNDAMENTALS', x: 65, y: 646 },
      { str: '3', x: 265, y: 646 },
      { str: 'A', x: 285, y: 646 },
    ];

    const text = extractLinesFromPageItems(items, 595.28);
    const parsed = parseTranscriptText(text);
    expect(parsed.studentInfo.studentId).toBe('67050002');
    expect(parsed.allCourses).toHaveLength(1);
    expect(parsed.allCourses[0].code).toBe('05506003');
    expect(parsed.allCourses[0].grade).toBe('A');
  });
});
