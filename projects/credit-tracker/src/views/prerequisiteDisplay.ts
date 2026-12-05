import type { PrerequisiteCourseRef } from '../models/types';

export const AMBER_WARNING_PILL_CLASSES =
  'inline-flex items-center gap-1 text-xs font-medium text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] px-2.5 py-0.5 rounded-full shrink-0 tabular-nums';

export function formatPrerequisiteCourseList(
  courses: readonly PrerequisiteCourseRef[]
): string {
  return courses.map((course) => `${course.code} ${course.titleTH}`).join(', ');
}
