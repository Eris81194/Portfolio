import { type KeyboardEvent, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Plus } from 'lucide-react';
import {
  cleanCategoryLabel,
  findCanonicalCategory,
  normalizeCategoryKey,
} from '../lib/projectCategories';
import { LIMITS } from '../lib/validation';

interface CategoryComboboxProps {
  id: string;
  value: string;
  options: string[];
  required?: boolean;
  className?: string;
  onChange: (value: string) => void;
  onCreateCategory?: (name: string) => Promise<string>;
}

export function CategoryCombobox({
  id,
  value,
  options,
  required = false,
  className = '',
  onChange,
  onCreateCategory,
}: CategoryComboboxProps) {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [open, setOpen] = useState(false);
  const [hasTyped, setHasTyped] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const trimmed = cleanCategoryLabel(value);
  const canonicalMatch = findCanonicalCategory(options, trimmed);
  const canCreate = Boolean(trimmed) && !canonicalMatch;

  const filteredOptions = useMemo(() => {
    if (!hasTyped || !trimmed) return options;
    const key = normalizeCategoryKey(trimmed);
    return options.filter((opt) => normalizeCategoryKey(opt).includes(key));
  }, [hasTyped, options, trimmed]);

  // Close on outside pointer click
  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setHasTyped(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const selectOption = (option: string) => {
    setError('');
    setFeedback('');
    onChange(option);
    setOpen(false);
    setHasTyped(false);
    setHighlightedIndex(-1);
  };

  const handleCreate = async () => {
    if (!canCreate || adding) return;
    setError('');
    setFeedback('');
    if (!onCreateCategory) {
      selectOption(trimmed);
      return;
    }
    setAdding(true);
    try {
      const saved = await onCreateCategory(trimmed);
      onChange(saved || trimmed);
      setFeedback(`Added "${saved || trimmed}" to categories.`);
      setOpen(false);
      setHasTyped(false);
      setHighlightedIndex(-1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save category.');
    } finally {
      setAdding(false);
    }
  };

  const totalItems = filteredOptions.length + (canCreate ? 1 : 0);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setHighlightedIndex(0);
      } else if (totalItems > 0) {
        setHighlightedIndex((prev) => (prev + 1) % totalItems);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setHighlightedIndex(Math.max(0, totalItems - 1));
      } else if (totalItems > 0) {
        setHighlightedIndex((prev) => (prev <= 0 ? totalItems - 1 : prev - 1));
      }
    } else if (e.key === 'Escape') {
      if (open) {
        e.preventDefault();
        setOpen(false);
        setHasTyped(false);
        setHighlightedIndex(-1);
      }
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
        selectOption(filteredOptions[highlightedIndex]);
      } else if (canCreate) {
        void handleCreate();
      } else if (canonicalMatch) {
        selectOption(canonicalMatch);
      } else {
        setOpen(false);
      }
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          autoComplete="off"
          required={required}
          maxLength={LIMITS.project.category}
          value={value}
          placeholder="Select or type a category..."
          onFocus={() => {
            setOpen(true);
            setHasTyped(false);
          }}
          onChange={(e) => {
            setFeedback('');
            setError('');
            setHasTyped(true);
            onChange(e.target.value);
            setOpen(true);
            setHighlightedIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          className={`${className} pr-10`}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Toggle category list"
          onClick={() => {
            if (open) {
              setOpen(false);
              setHasTyped(false);
            } else {
              setHasTyped(false);
              setOpen(true);
              inputRef.current?.focus();
            }
          }}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center rounded-md text-ink-subtle hover:text-ink transition-colors cursor-pointer"
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {open && (totalItems > 0 || trimmed) && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 mt-1.5 z-50 max-h-60 overflow-y-auto rounded-xl border border-hairline bg-surface shadow-[0_12px_32px_rgba(17,24,39,0.12)] py-1.5"
        >
          {filteredOptions.map((option, idx) => {
            const isSelected = canonicalMatch === option;
            const isHighlighted = idx === highlightedIndex;
            return (
              <li key={option} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => selectOption(option)}
                  className={`w-full px-3.5 py-2 text-left text-[13px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isHighlighted
                      ? 'bg-cobalt/8 text-cobalt'
                      : isSelected
                        ? 'text-ink font-medium bg-canvas/70'
                        : 'text-ink-muted hover:bg-canvas hover:text-ink'
                  }`}
                >
                  <span className="truncate">{option}</span>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-cobalt shrink-0" aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}

          {canCreate && (
            <li
              role="option"
              aria-selected={false}
              className={filteredOptions.length > 0 ? 'mt-1 pt-1 border-t border-hairline' : ''}
            >
              <button
                type="button"
                disabled={adding}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setHighlightedIndex(filteredOptions.length)}
                onClick={() => void handleCreate()}
                className={`w-full px-3.5 py-2 text-left text-[13px] font-medium flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60 ${
                  highlightedIndex === filteredOptions.length
                    ? 'bg-cobalt/10 text-cobalt'
                    : 'text-cobalt hover:bg-cobalt/8'
                }`}
              >
                <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {adding ? `Saving "${trimmed}"...` : `Add "${trimmed}" to categories`}
                </span>
              </button>
            </li>
          )}
        </ul>
      )}

      {error ? (
        <p role="alert" className="mt-1.5 text-[11px] font-medium text-[#b91c1c]">
          {error}
        </p>
      ) : feedback ? (
        <p className="mt-1.5 text-[11px] font-medium text-cobalt">{feedback}</p>
      ) : canCreate && !open ? (
        <p className="mt-1.5 text-[11px] text-ink-subtle">
          New category — will be saved to the database when you save this project.
        </p>
      ) : null}
    </div>
  );
}
