import type { StudentInfo, CourseEntry, AlternativePath, CurriculumId } from './types';

export const STORAGE_KEY = 'kmitl_credit_tracker_v1';

export interface StoredAuditState {
  studentInfo: StudentInfo;
  courses: CourseEntry[];
  path: AlternativePath;
  curriculumId?: CurriculumId;
  cumulativeGPA?: number;
}

/**
 * Safely resolves the active LocalStorage instance across browser, jsdom, and node environments.
 */
function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    if (typeof localStorage !== 'undefined' && localStorage) {
      return localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Saves current audit state (student info, parsed courses, selected path, curriculumId, and GPA)
 * to browser LocalStorage.
 */
export function saveAuditState(state: StoredAuditState): void {
  const storage = getStorage();
  if (!storage) return;

  try {
    const serialized = JSON.stringify(state);
    storage.setItem(STORAGE_KEY, serialized);
  } catch (error) {
    console.error('Failed to save audit state to localStorage:', error);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCourseEntryShape(value: unknown): value is CourseEntry {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.code === 'string' &&
    typeof value.title === 'string' &&
    typeof value.credits === 'number' &&
    typeof value.grade === 'string' &&
    typeof value.semester === 'string' &&
    typeof value.isCompleted === 'boolean'
  );
}

function normalizeCurriculumId(value: unknown): CurriculumId | undefined {
  if (value === 'cs_2564' || value === 'stat_2565') {
    return value;
  }
  // Transparent migration for sessions cached before STAT 2565 replacement
  if (value === 'stat_2564') {
    return 'stat_2565';
  }
  return undefined;
}

function isStoredAuditState(value: unknown): value is StoredAuditState {
  if (!isRecord(value)) {
    return false;
  }

  const studentInfo = value.studentInfo;
  if (
    !isRecord(studentInfo) ||
    typeof studentInfo.studentId !== 'string' ||
    studentInfo.studentId.length === 0
  ) {
    return false;
  }

  if (!Array.isArray(value.courses) || !value.courses.every(isCourseEntryShape)) {
    return false;
  }

  if (
    value.curriculumId !== undefined &&
    normalizeCurriculumId(value.curriculumId) === undefined
  ) {
    return false;
  }

  if (value.cumulativeGPA !== undefined && typeof value.cumulativeGPA !== 'number') {
    return false;
  }

  return (
    value.path === 'special_problem' ||
    value.path === 'coop' ||
    value.path === 'overseas_training'
  );
}

/**
 * Loads and validates cached audit state from browser LocalStorage.
 * Returns null if no cached state exists or if data is corrupted/incomplete.
 */
export function loadAuditState(): StoredAuditState | null {
  const storage = getStorage();
  if (!storage) return null;

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isStoredAuditState(parsed)) {
      return null;
    }

    const migratedCurriculumId = normalizeCurriculumId(parsed.curriculumId);
    if (migratedCurriculumId !== undefined && migratedCurriculumId !== parsed.curriculumId) {
      return {
        ...parsed,
        curriculumId: migratedCurriculumId,
      };
    }

    return parsed;
  } catch (error) {
    console.warn('Failed to load audit state from localStorage:', error);
    return null;
  }
}

/**
 * Clears cached audit state from browser LocalStorage.
 */
export function clearAuditState(): void {
  const storage = getStorage();
  if (!storage) return;

  try {
    storage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear audit state from localStorage:', error);
  }
}
