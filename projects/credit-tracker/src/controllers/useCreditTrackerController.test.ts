import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCreditTrackerController } from './useCreditTrackerController';
import { saveAuditState, loadAuditState } from '../models/storage';
import * as pdfExtractorModule from './pdfExtractor';

vi.mock('./pdfExtractor', () => ({
  extractTextFromPdf: vi.fn(),
}));

describe('useCreditTrackerController Hook', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('initializes with default empty state when storage is clear', () => {
    const { result } = renderHook(() => useCreditTrackerController());

    expect(result.current.auditResult).toBeNull();
    expect(result.current.isProcessing).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.currentPath).toBe('special_problem');
    expect(result.current.hasLoadedData).toBe(false);
  });

  it('restores cached audit state on mount', () => {
    saveAuditState({
      studentInfo: {
        name: 'Mr. Sample Student',
        studentId: '65050000',
        degree: 'Bachelor of Science',
        program: 'Computer Science',
      },
      courses: [
        {
          code: '05506003',
          title: 'PROGRAMMING FUNDAMENTALS',
          credits: 3,
          grade: 'C+',
          semester: '1st Semester, Year, 2024-2025',
          isCompleted: true,
        },
      ],
      path: 'coop',
      cumulativeGPA: 2.5,
    });

    const { result } = renderHook(() => useCreditTrackerController());

    expect(result.current.hasLoadedData).toBe(true);
    expect(result.current.currentPath).toBe('coop');
    expect(result.current.auditResult).not.toBeNull();
    expect(result.current.auditResult?.studentInfo.studentId).toBe('65050000');
  });

  it('switches study path and updates audit calculations on handlePathChange', () => {
    saveAuditState({
      studentInfo: {
        name: 'Mr. Sample Student',
        studentId: '65050000',
        degree: 'Bachelor of Science',
        program: 'Computer Science',
      },
      courses: [
        {
          code: '05506003',
          title: 'PROGRAMMING FUNDAMENTALS',
          credits: 3,
          grade: 'C+',
          semester: '1st Semester, Year, 2024-2025',
          isCompleted: true,
        },
      ],
      path: 'special_problem',
      cumulativeGPA: 3.0,
    });

    const { result } = renderHook(() => useCreditTrackerController());

    expect(result.current.currentPath).toBe('special_problem');
    const initialMissing = result.current.auditResult?.missingMandatory.length ?? 0;

    act(() => {
      result.current.handlePathChange('coop');
    });

    expect(result.current.currentPath).toBe('coop');
    expect(result.current.auditResult?.currentPath).toBe('coop');
    // Coop path has 1 mandatory course (05506117), special problem has 2 (05506098, 05506099)
    expect(result.current.auditResult?.missingMandatory.length).toBe(initialMissing - 1);
  });

  it('resets state and clears storage on handleReset', () => {
    saveAuditState({
      studentInfo: {
        name: 'Mr. Sample Student',
        studentId: '65050000',
        degree: 'Bachelor of Science',
        program: 'Computer Science',
      },
      courses: [
        {
          code: '05506003',
          title: 'PROGRAMMING FUNDAMENTALS',
          credits: 3,
          grade: 'C+',
          semester: '1st Semester, Year, 2024-2025',
          isCompleted: true,
        },
      ],
      path: 'special_problem',
      cumulativeGPA: 3.0,
    });

    const { result } = renderHook(() => useCreditTrackerController());
    expect(result.current.hasLoadedData).toBe(true);

    act(() => {
      result.current.handleReset();
    });

    expect(result.current.hasLoadedData).toBe(false);
    expect(result.current.auditResult).toBeNull();
    expect(result.current.error).toBeNull();
    expect(result.current.currentPath).toBe('special_problem');
  });

  it('rejects non-PDF files with Thai error message', async () => {
    const { result } = renderHook(() => useCreditTrackerController());
    const textFile = new File(['hello text'], 'test.txt', { type: 'text/plain' });

    await act(async () => {
      await result.current.handleFileUpload(textFile);
    });

    expect(result.current.error).toBe('กรุณาอัปโหลดไฟล์ PDF เท่านั้น');
    expect(result.current.hasLoadedData).toBe(false);
  });

  it('rejects PDF without transcript markers', async () => {
    const extractMock = vi.mocked(pdfExtractorModule.extractTextFromPdf);
    extractMock.mockResolvedValueOnce('Random invoice text without transcript marks');

    const { result } = renderHook(() => useCreditTrackerController());
    const dummyPdf = new File(['%PDF-1.4...'], 'random.pdf', { type: 'application/pdf' });

    await act(async () => {
      await result.current.handleFileUpload(dummyPdf);
    });

    expect(result.current.error).toBe(
      'ไม่พบข้อมูลทรานสคริปต์ KMITL ที่ถูกต้องในไฟล์นี้ กรุณาตรวจสอบไฟล์อีกครั้ง'
    );
    expect(result.current.hasLoadedData).toBe(false);
  });

  it('processes valid transcript PDF successfully and auto-detects coop path if coop course is enrolled', async () => {
    const extractMock = vi.mocked(pdfExtractorModule.extractTextFromPdf);
    const mockPdfText = `
Name Mr. Somsak Jaidee Student ID 65050123
Degree Bachelor of Science Date of Graduation N/A
Program Computer Science
COURSE TITLE CREDIT GRADE COURSE TITLE CREDIT GRADE
1st Semester, Year, 2024-2025
05506003 PROGRAMMING FUNDAMENTALS 3 A
05506117 COOPERATIVE EDUCATION 6 S
Total number of credit earned: 9
Cumulative GPA: 4.00
`;
    extractMock.mockResolvedValueOnce(mockPdfText);

    const { result } = renderHook(() => useCreditTrackerController());
    const validPdf = new File(['%PDF-1.4...'], 'transcript.pdf', { type: 'application/pdf' });

    await act(async () => {
      await result.current.handleFileUpload(validPdf);
    });

    expect(result.current.error).toBeNull();
    expect(result.current.hasLoadedData).toBe(true);
    expect(result.current.auditResult?.studentInfo.name).toBe('Mr. Somsak Jaidee');
    expect(result.current.currentPath).toBe('coop');
    expect(result.current.auditResult?.totalEarned).toBe(9);
  });

  it('handles PDF extraction errors gracefully', async () => {
    const extractMock = vi.mocked(pdfExtractorModule.extractTextFromPdf);
    extractMock.mockRejectedValueOnce(new Error('Corrupted PDF header'));

    const { result } = renderHook(() => useCreditTrackerController());
    const corruptPdf = new File(['corrupt data'], 'corrupt.pdf', { type: 'application/pdf' });

    await act(async () => {
      await result.current.handleFileUpload(corruptPdf);
    });

    expect(result.current.error).toBe('เกิดข้อผิดพลาดในการประมวลผลไฟล์ กรุณาลองใหม่อีกครั้ง');
    expect(result.current.isProcessing).toBe(false);
    expect(result.current.hasLoadedData).toBe(false);
  });

  it('resets overseas_training to special_problem when switching from stat_2565 to cs_2564', () => {
    saveAuditState({
      studentInfo: {
        name: 'นางสาวสถิติ ดีเด่น',
        studentId: '67050888',
        degree: 'Bachelor of Science',
        program: 'Applied Statistics and Data Analytics',
      },
      courses: [
        {
          code: '05406169',
          title: 'OVERSEAS TRAINING',
          credits: 6,
          grade: 'S',
          semester: '1st Semester, Year, 2027-2028',
          isCompleted: true,
        },
      ],
      path: 'overseas_training',
      curriculumId: 'stat_2565',
      cumulativeGPA: 3.5,
    });

    const { result } = renderHook(() => useCreditTrackerController());

    expect(result.current.currentCurriculum).toBe('stat_2565');
    expect(result.current.currentPath).toBe('overseas_training');
    expect(result.current.auditResult?.currentPath).toBe('overseas_training');

    act(() => {
      result.current.handleCurriculumChange('cs_2564');
    });

    expect(result.current.currentCurriculum).toBe('cs_2564');
    expect(result.current.currentPath).toBe('special_problem');
    expect(result.current.auditResult?.curriculumId).toBe('cs_2564');
    expect(result.current.auditResult?.currentPath).toBe('special_problem');
    expect(loadAuditState()?.curriculumId).toBe('cs_2564');
    expect(loadAuditState()?.path).toBe('special_problem');
  });

  it('preserves valid coop path when switching from stat_2565 to cs_2564', () => {
    saveAuditState({
      studentInfo: {
        name: 'นางสาวสถิติ สหกิจ',
        studentId: '67050889',
        degree: 'Bachelor of Science',
        program: 'Applied Statistics and Data Analytics',
      },
      courses: [
        {
          code: '05406168',
          title: 'CO-OPERATIVE EDUCATION',
          credits: 6,
          grade: 'S',
          semester: '1st Semester, Year, 2027-2028',
          isCompleted: true,
        },
      ],
      path: 'coop',
      curriculumId: 'stat_2565',
      cumulativeGPA: 3.4,
    });

    const { result } = renderHook(() => useCreditTrackerController());

    expect(result.current.currentCurriculum).toBe('stat_2565');
    expect(result.current.currentPath).toBe('coop');

    act(() => {
      result.current.handleCurriculumChange('cs_2564');
    });

    expect(result.current.currentCurriculum).toBe('cs_2564');
    expect(result.current.currentPath).toBe('coop');
    expect(result.current.auditResult?.currentPath).toBe('coop');
    expect(loadAuditState()?.path).toBe('coop');
  });

  it('auto-detects stat_2565 and overseas_training path when uploading transcript with 05406169', async () => {
    const extractMock = vi.mocked(pdfExtractorModule.extractTextFromPdf);
    extractMock.mockResolvedValueOnce(`
Name Miss Stat Student Student ID 67050123
Degree Bachelor of Science Date of Graduation N/A
Program Applied Statistics and Data Analytics
COURSE TITLE CREDIT GRADE COURSE TITLE CREDIT GRADE
1st Semester, Year, 2024-2025
05406173 INTRODUCTION TO DATA SCIENCE 3 A
05406169 OVERSEAS TRAINING 6
Total number of credit earned: 3
Cumulative GPA: 4.00
`);

    const { result } = renderHook(() => useCreditTrackerController());
    const validPdf = new File(['%PDF-1.4...'], 'stat.pdf', { type: 'application/pdf' });

    await act(async () => {
      await result.current.handleFileUpload(validPdf);
    });

    expect(result.current.currentCurriculum).toBe('stat_2565');
    expect(result.current.currentPath).toBe('overseas_training');
    expect(result.current.auditResult?.curriculumId).toBe('stat_2565');
    expect(result.current.auditResult?.currentPath).toBe('overseas_training');
  });

  it('normalizes stale cached cs_2564 + overseas_training state on mount', () => {
    saveAuditState({
      studentInfo: {
        name: 'นายคอม วิทยา',
        studentId: '65050777',
        degree: 'Bachelor of Science',
        program: 'Computer Science',
      },
      courses: [
        {
          code: '05506003',
          title: 'PROGRAMMING FUNDAMENTALS',
          credits: 3,
          grade: 'A',
          semester: '1st Semester, Year, 2024-2025',
          isCompleted: true,
        },
      ],
      path: 'overseas_training',
      curriculumId: 'cs_2564',
      cumulativeGPA: 3.8,
    });

    const { result } = renderHook(() => useCreditTrackerController());

    expect(result.current.currentCurriculum).toBe('cs_2564');
    expect(result.current.currentPath).toBe('special_problem');
    expect(result.current.auditResult?.currentPath).toBe('special_problem');
  });
});
