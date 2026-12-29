import { parseProjectContext } from '../lib/projectContext';

interface ProjectContextTagProps {
  context?: string;
  compact?: boolean;
  className?: string;
}

export function ProjectContextTag({
  context,
  compact = false,
  className = '',
}: ProjectContextTagProps) {
  const parsed = parseProjectContext(context);
  if (!parsed.tagLabel) return null;

  let toneClass = 'border-hairline bg-surface-muted text-ink-muted';
  if (parsed.type === 'Lab') {
    toneClass = 'border-cobalt/25 bg-cobalt/[0.07] text-cobalt';
  } else if (parsed.type === 'Course Work') {
    toneClass = 'border-ink/20 bg-ink/[0.05] text-ink';
  } else if (parsed.type === 'Personal Work') {
    toneClass = 'border-hairline-strong bg-surface text-ink-muted';
  }

  const sizeClass = compact
    ? 'px-1.5 py-0.5 text-[10px] leading-tight'
    : 'px-2 py-0.5 text-[11px] leading-tight';

  return (
    <span
      title={parsed.tagLabel}
      className={`inline-flex items-center max-w-full rounded-md border font-medium truncate ${sizeClass} ${toneClass} ${className}`}
    >
      <span className="truncate">{parsed.tagLabel}</span>
    </span>
  );
}
