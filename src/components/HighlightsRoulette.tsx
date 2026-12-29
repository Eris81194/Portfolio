import { type KeyboardEvent, type PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { type ManagedProject } from '../context/PortfolioContext';
import { EditorialImage } from './EditorialImage';

interface HighlightsRouletteProps {
  projects: ManagedProject[];
}

function getCircularOffset(index: number, active: number, count: number): number {
  let diff = index - active;
  if (count <= 2) {
    return diff;
  }
  const half = count / 2;
  if (diff > half) diff -= count;
  if (diff < -half) diff += count;
  return diff;
}

export function HighlightsRoulette({ projects }: HighlightsRouletteProps) {
  const orderedProjects = useMemo(() => {
    const featured = projects.filter((p) => p.featured);
    const others = projects.filter((p) => !p.featured);
    return [...featured, ...others];
  }, [projects]);

  const count = orderedProjects.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const dragStartX = useRef<number | null>(null);

  // Keep active index valid if projects are added/removed
  useEffect(() => {
    if (count > 0 && activeIndex >= count) {
      setActiveIndex(0);
    }
  }, [count, activeIndex]);

  const goToIndex = useCallback(
    (index: number) => {
      if (count === 0) return;
      setActiveIndex(((index % count) + count) % count);
    },
    [count]
  );

  // Gentle auto-advance roulette (pauses on hover, focus, or reduced-motion)
  useEffect(() => {
    if (paused || count <= 1) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [paused, count]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToIndex(activeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToIndex(activeIndex + 1);
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null || count <= 1) return;
    const deltaX = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(deltaX) > 48) {
      goToIndex(deltaX < 0 ? activeIndex + 1 : activeIndex - 1);
    }
  };

  if (count === 0) {
    return null;
  }

  return (
    <div
      className="space-y-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        dragStartX.current = null;
      }}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={handleKeyDown}
    >
      {/* Stacked foreground + faded background roulette stage */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Selected project highlights"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragStartX.current = null;
        }}
        className="relative h-[348px] sm:h-[372px] w-full overflow-hidden flex items-center justify-center select-none touch-pan-y focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-canvas rounded-2xl"
      >
        {orderedProjects.map((project, idx) => {
          const offset = getCircularOffset(idx, activeIndex, count);
          const absOffset = Math.abs(offset);
          const isActive = offset === 0;
          const isVisibleNeighbor = absOffset === 1;
          const isFarNeighbor = absOffset === 2;

          // Position and fade cards behind the single foreground card
          let transform = 'translateX(0%) scale(1)';
          let opacityClass = 'opacity-100';
          let zIndex = 30;
          let pointerEvents: 'auto' | 'none' = 'auto';

          if (isVisibleNeighbor) {
            const dir = offset > 0 ? 1 : -1;
            transform = `translateX(${dir * 62}%) scale(0.84)`;
            opacityClass = 'opacity-[0.42] hover:opacity-75';
            zIndex = 20;
          } else if (isFarNeighbor) {
            const dir = offset > 0 ? 1 : -1;
            transform = `translateX(${dir * 108}%) scale(0.7)`;
            opacityClass = 'opacity-[0.18] hover:opacity-45';
            zIndex = 10;
          } else if (!isActive) {
            const dir = offset > 0 ? 1 : -1;
            transform = `translateX(${dir * 135}%) scale(0.62)`;
            opacityClass = 'opacity-0';
            zIndex = 0;
            pointerEvents = 'none';
          }

          const cardInner = (
            <>
              <div className="aspect-[16/10] w-full overflow-hidden bg-surface-muted border-b border-hairline">
                <EditorialImage
                  src={project.imageSrc}
                  alt={project.imageAlt || project.title}
                  fallbackTitle={project.title}
                  fallbackMeta={`${project.category} · ${project.year}`}
                  priority={isActive}
                  className={`w-full h-full object-cover transition-transform duration-300 ease-out ${
                    isActive ? 'group-hover:scale-[1.03]' : ''
                  }`}
                />
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-2 text-left">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-ink-subtle tabular-nums truncate">
                    <span>{project.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.year}</span>
                    {project.context && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{project.context}</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-[17px] font-semibold leading-snug tracking-tight text-ink group-hover:text-cobalt transition-colors line-clamp-1">
                      {project.title}
                    </h3>
                    {isActive && (
                      <ArrowUpRight
                        className="w-4 h-4 mt-0.5 text-ink-subtle shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cobalt"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </div>

                <p className="text-[13px] leading-[1.55] text-ink-muted line-clamp-2">
                  {project.summary || project.overview}
                </p>
              </div>
            </>
          );

          const sharedClass =
            'absolute w-[264px] sm:w-[320px] flex flex-col rounded-2xl border bg-surface overflow-hidden transition-[transform,opacity,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]';

          const cardStyle = {
            transform,
            zIndex,
            pointerEvents,
          };

          if (isActive) {
            return (
              <Link
                key={project.id}
                to={`/work/${project.id}`}
                aria-label={`${project.title}, ${idx + 1} of ${count}`}
                style={cardStyle}
                className={`${sharedClass} ${opacityClass} group border-hairline-strong shadow-[0_18px_40px_rgba(17,24,39,0.10)] hover:border-cobalt/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt`}
              >
                {cardInner}
              </Link>
            );
          }

          return (
            <button
              key={project.id}
              type="button"
              tabIndex={isVisibleNeighbor ? 0 : -1}
              aria-hidden={absOffset > 2}
              aria-label={`Show ${project.title}`}
              onClick={() => goToIndex(idx)}
              style={cardStyle}
              className={`${sharedClass} ${opacityClass} border-hairline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt`}
            >
              {cardInner}
            </button>
          );
        })}
      </div>

      {/* Centered dot indicators & prev/next controls */}
      {count > 1 && (
        <div className="grid grid-cols-3 items-center gap-4">
          <div aria-hidden="true" />

          <div
            className="flex items-center justify-center gap-2.5"
            role="tablist"
            aria-label="Choose highlight slide"
          >
            {orderedProjects.map((project, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={project.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Go to ${project.title}`}
                  onClick={() => goToIndex(idx)}
                  className={`rounded-full transition-all duration-200 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ${
                    isActive
                      ? 'w-3 h-3 bg-cobalt'
                      : 'w-2 h-2 bg-hairline-strong hover:bg-ink-subtle'
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => goToIndex(activeIndex - 1)}
              aria-label="Previous highlight"
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-hairline bg-surface text-ink hover:border-hairline-strong hover:text-cobalt transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => goToIndex(activeIndex + 1)}
              aria-label="Next highlight"
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-hairline bg-surface text-ink hover:border-hairline-strong hover:text-cobalt transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
