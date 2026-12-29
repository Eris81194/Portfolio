import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { type ManagedProject } from '../context/PortfolioContext';
import { EditorialImage } from './EditorialImage';

interface HighlightsRouletteProps {
  projects: ManagedProject[];
}

export function HighlightsRoulette({ projects }: HighlightsRouletteProps) {
  const orderedProjects = useMemo(() => {
    const featured = projects.filter((p) => p.featured);
    const others = projects.filter((p) => !p.featured);
    return [...featured, ...others];
  }, [projects]);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = orderedProjects.length;

  const scrollToIndex = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track || count === 0) return;
      const wrapped = ((index % count) + count) % count;
      const card = track.children[wrapped] as HTMLElement | undefined;
      if (card) {
        track.scrollTo({
          left: card.offsetLeft - track.offsetLeft,
          behavior: 'smooth',
        });
      }
      setActiveIndex(wrapped);
    },
    [count]
  );

  // Track active card index when the user scrolls or swipes manually
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const cards = Array.from(track.children) as HTMLElement[];
        if (!cards.length) return;
        const scrollPos = track.scrollLeft + track.offsetLeft;
        let closestIdx = 0;
        let minDist = Infinity;
        cards.forEach((card, idx) => {
          const dist = Math.abs(card.offsetLeft - scrollPos);
          if (dist < minDist) {
            minDist = dist;
            closestIdx = idx;
          }
        });
        setActiveIndex(closestIdx);
      });
    };

    track.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      track.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(rafId);
    };
  }, [count]);

  // Gentle auto-advance roulette (pauses on hover, focus, or reduced-motion)
  useEffect(() => {
    if (paused || count <= 1) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % count;
        const track = trackRef.current;
        if (track) {
          const card = track.children[next] as HTMLElement | undefined;
          if (card) {
            track.scrollTo({
              left: card.offsetLeft - track.offsetLeft,
              behavior: 'smooth',
            });
          }
        }
        return next;
      });
    }, 4500);

    return () => window.clearInterval(timer);
  }, [paused, count]);

  if (count === 0) {
    return null;
  }

  return (
    <div
      className="space-y-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Compact roulette track */}
      <div
        ref={trackRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Selected project highlights"
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {orderedProjects.map((project, idx) => (
          <Link
            key={project.id}
            to={`/work/${project.id}`}
            aria-label={`${project.title}, ${idx + 1} of ${count}`}
            className="group snap-start shrink-0 w-[264px] sm:w-[292px] flex flex-col rounded-xl border border-hairline bg-surface overflow-hidden transition-colors duration-150 hover:border-hairline-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-surface-muted border-b border-hairline">
              <EditorialImage
                src={project.imageSrc}
                alt={project.imageAlt || project.title}
                fallbackTitle={project.title}
                fallbackMeta={`${project.category} · ${project.year}`}
                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
              />
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between gap-2">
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
                  <h3 className="font-display text-[16px] font-semibold leading-snug tracking-tight text-ink group-hover:text-cobalt transition-colors line-clamp-1">
                    {project.title}
                  </h3>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 mt-1 text-ink-subtle shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cobalt"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <p className="text-[12.5px] leading-[1.55] text-ink-muted line-clamp-2">
                {project.summary || project.overview}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Roulette controls & centered dot indicators */}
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
                  onClick={() => scrollToIndex(idx)}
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
              onClick={() => scrollToIndex(activeIndex - 1)}
              aria-label="Previous highlight"
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-hairline bg-surface text-ink hover:border-hairline-strong hover:text-cobalt transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex + 1)}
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
