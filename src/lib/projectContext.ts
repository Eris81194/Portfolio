import { LIMITS } from './validation';

export type ProjectContextType = '' | 'Personal Work' | 'Lab' | 'Course Work' | 'Custom';

export const PROJECT_CONTEXT_OPTIONS: ReadonlyArray<{
  value: Exclude<ProjectContextType, ''>;
  label: string;
}> = [
  { value: 'Personal Work', label: 'Personal Work' },
  { value: 'Lab', label: 'Lab' },
  { value: 'Course Work', label: 'Course Work' },
  { value: 'Custom', label: 'Custom...' },
];

const COURSE_WORK_PREFIX = 'Course Work:';
export const MAX_COURSE_NAME_LENGTH = LIMITS.project.context - COURSE_WORK_PREFIX.length - 1;

export interface ParsedProjectContext {
  type: ProjectContextType;
  courseName: string;
  customContext: string;
  tagLabel: string;
}

export function parseProjectContext(raw?: string): ParsedProjectContext {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) {
    return { type: '', courseName: '', customContext: '', tagLabel: '' };
  }

  const lower = trimmed.toLowerCase();

  if (lower === 'personal work') {
    return {
      type: 'Personal Work',
      courseName: '',
      customContext: '',
      tagLabel: 'Personal Work',
    };
  }

  if (lower === 'lab') {
    return {
      type: 'Lab',
      courseName: '',
      customContext: '',
      tagLabel: 'Lab',
    };
  }

  if (lower === 'course work') {
    return {
      type: 'Course Work',
      courseName: '',
      customContext: '',
      tagLabel: 'Course Work',
    };
  }

  if (lower.startsWith('course work:')) {
    const courseName = trimmed.slice(COURSE_WORK_PREFIX.length).trim();
    return {
      type: 'Course Work',
      courseName,
      customContext: '',
      tagLabel: courseName ? `Course Work · ${courseName}` : 'Course Work',
    };
  }

  return {
    type: 'Custom',
    courseName: '',
    customContext: trimmed,
    tagLabel: trimmed,
  };
}

export function formatProjectContext(
  type: ProjectContextType,
  detail = ''
): string {
  if (!type) return '';
  if (type === 'Course Work') {
    const cleaned = detail.trim().slice(0, MAX_COURSE_NAME_LENGTH);
    return cleaned ? `${COURSE_WORK_PREFIX} ${cleaned}` : 'Course Work';
  }
  if (type === 'Custom') {
    return detail.trim().slice(0, LIMITS.project.context);
  }
  return type;
}
