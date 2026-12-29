import { type KeyboardEvent, type PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { type ManagedProject } from '../context/PortfolioContext';
import { EditorialImage } from './EditorialImage';
import { ProjectContextTag } from './ProjectContextTag';

interface HighlightsRouletteProps {
  projects: ManagedProject[];
}

interface SlotConfig {
  offset: number;
  transform: string;
  zIndex: number;
  slotOpacityClass: string;
  cardBorderClass: string;
  isInteractiveNeighbor: boolean;
}

function getSlotConfigs(count: number): SlotConfig[] {
  if (count <= 1) {
    return [
      {
        offset: 0,
        transform: 'translateX(0%) scale(1)',
        zIndex: 30,
        slotOpacityClass: 'opacity-100',
        cardBorderClass: 'border-hairline-strong shadow-[0_18px_40px_rgba(17,24,39,0.10)] hover:border-cobalt/60',
        isInteractiveNeighbor: false,
      },
    ];
  }

  if (count === 2) {
    return [
      {
        offset: 0,
        transform: 'translateX(0%) scale(1)',
        zIndex: 30,
        slotOpacityClass: 'opacity-100',
        cardBorderClass: 'border-hairline-strong shadow-[0_18px_40px_rgba(17,24,39,0.10)] hover:border-cobalt/60',
        isInteractiveNeighbor: false,
      },
      {
        offset: 1,
        transform: 'translateX(62%) scale(0.84)',
        zIndex: 20,
        slotOpacityClass: 'opacity-50 hover:opacity-80',
        cardBorderClass: 'border-hairline',
        isInteractiveNeighbor: true,
      },
    ];
  }

  if (count < 5) {
    return [
      {
        offset: -1,
        transform: 'translateX(-62%) scale(0.84)',
        zIndex: 20,
        slotOpacityClass: 'opacity-50 hover:opacity-80',
        cardBorderClass: 'border-hairline',
        isInteractiveNeighbor: true,
      },
      {
        offset: 0,
        transform: 'translateX(0%) scale(1)',
        zIndex: 30,
        slotOpacityClass: 'opacity-100',
        cardBorderClass: 'border-hairline-strong shadow-[0_18px_40px_rgba(17,24,39,0.10)] hover:border-cobalt/60',
        isInteractiveNeighbor: false,
      },
      {
        offset: 1,
        transform: 'translateX(62%) scale(0.84)',
        zIndex: 20,
        slotOpacityClass: 'opacity-50 hover:opacity-80',
        cardBorderClass: 'border-hairline',
        isInteractiveNeighbor: true,
      },
    ];
  }

  return [
    {
      offset: -2,
      transform: 'translateX(-108%) scale(0.7)',
      zIndex: 10,
      slotOpacityClass: 'opacity-[0.22] hover:opacity-50',
      cardBorderClass: 'border-hairline',
      isInteractiveNeighbor: false,
    },
    {
      offset: -1,
      transform: 'translateX(-62%) scale(0.84)',
      zIndex: 20,
      slotOpacityClass: 'opacity-55 hover:opacity-85',
      cardBorderClass: 'border-hairline',
      isInteractiveNeighbor: true,
    },
    {
      offset: 0,
      transform: 'translateX(0%) scale(1)',
      zIndex: 30,
      slotOpacityClass: 'opacity-100',
      cardBorderClass: 'border-hairline-strong shadow-[0_18px_40px_rgba(17,24,39,0.10)] hover:border-cobalt/60',
      isInteractiveNeighbor: false,
    },
    {
      offset: 1,
      transform: 'translateX(62%) scale(0.84)',
      zIndex: 20,
      slotOpacityClass: 'opacity-55 hover:opacity-85',
      cardBorderClass: 'border-hairline',
      isInteractiveNeighbor: true,
    },
    {
      offset: 2,
      transform: 'translateX(108%) scale(0.7)',
      zIndex: 10,
      slotOpacityClass: 'opacity-[0.22] hover:opacity-50',
      cardBorderClass: 'border-hairline',
      isInteractiveNeighbor: false,
    },
  ];
}

interface SlotLayer {
  uid: number;
  project: ManagedProject;
  isExiting: boolean;
  isEntered: boolean;
  enterDir: 1 | -1;
  exitDir: 1 | -1;
}

interface HighlightSlotProps {
  config: SlotConfig;
  project: ManagedProject;
  projectIndex: number;
  totalCount: number;
  direction: 1 | -1;
  onSelect: (index: number, explicitDirection?: 1 | -1) => void;
}

function HighlightCardBody({
  project,
  isActive,
}: {
  project: ManagedProject;
  isActive: boolean;
}) {
  return (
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
          <div className="flex items-center gap-1.5 text-[11px] text-ink-subtle tabular-nums min-w-0 overflow-hidden">
            <span className="shrink-0">{project.category}</span>
            <span aria-hidden="true" className="shrink-0">·</span>
            <span className="shrink-0">{project.year}</span>
            <ProjectContextTag context={project.context} compact className="min-w-0" />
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
}

function HighlightSlot({
  config,
  project,
  projectIndex,
  totalCount,
  direction,
  onSelect,
}: HighlightSlotProps) {
  const isActive = config.offset === 0;
  const uidRef = useRef(1);
  const currentProjectIdRef = useRef(project.id);
  const cleanupTimersRef = useRef<number[]>([]);
  const rafIdsRef = useRef<number[]>([]);

  const [layers, setLayers] = useState<SlotLayer[]>(() => [
    {
      uid: 0,
      project,
      isExiting: false,
      isEntered: true,
      enterDir: direction,
      exitDir: direction,
    },
  ]);

  useEffect(() => {
    if (currentProjectIdRef.current === project.id) {
      // Same project: refresh data in place without re-triggering fade
      setLayers((prev) => {
        const needsUpdate = prev.some((l) => !l.isExiting && l.project !== project);
        if (!needsUpdate) return prev;
        return prev.map((l) => (!l.isExiting ? { ...l, project } : l));
      });
      return;
    }

    currentProjectIdRef.current = project.id;
    const nextUid = uidRef.current++;

    setLayers((prev) => [
      ...prev.slice(-2).map((l) => ({
        ...l,
        isExiting: true,
        exitDir: direction,
      })),
      {
        uid: nextUid,
        project,
        isExiting: false,
        isEntered: false,
        enterDir: direction,
        exitDir: direction,
      },
    ]);

    // Trigger smooth enter transition on next paint frame
    const outerRaf = window.requestAnimationFrame(() => {
      const innerRaf = window.requestAnimationFrame(() => {
        setLayers((latest) =>
          latest.map((l) => (l.uid === nextUid ? { ...l, isEntered: true } : l))
        );
      });
      rafIdsRef.current.push(innerRaf);
    });
    rafIdsRef.current.push(outerRaf);

    // Remove faded-out layers after transition finishes
    const timer = window.setTimeout(() => {
      setLayers((latest) => latest.filter((l) => l.uid >= nextUid || !l.isExiting));
    }, 620);
    cleanupTimersRef.current.push(timer);
  }, [project, direction]);

  useEffect(() => {
    return () => {
      rafIdsRef.current.forEach((id) => window.cancelAnimationFrame(id));
      rafIdsRef.current = [];
      cleanupTimersRef.current.forEach((timer) => window.clearTimeout(timer));
      cleanupTimersRef.current = [];
    };
  }, []);

  return (
    <div
      style={{
        transform: config.transform,
        zIndex: config.zIndex,
      }}
      className={`absolute w-[264px] sm:w-[320px] h-[316px] sm:h-[336px] transition-opacity duration-200 ease-out motion-reduce:transition-none ${config.slotOpacityClass}`}
    >
      {layers.map((layer) => {
        const visible = !layer.isExiting && layer.isEntered;
        const layerTransform = layer.isExiting
          ? `translateX(${-layer.exitDir * 36}%) scale(0.94)`
          : layer.isEntered
            ? 'translateX(0%) scale(1)'
            : `translateX(${layer.enterDir * 36}%) scale(0.94)`;

        const layerClasses = `absolute inset-0 flex flex-col rounded-2xl border bg-surface overflow-hidden transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          config.cardBorderClass
        } ${visible ? 'opacity-100 z-10' : 'opacity-0 z-0'} ${
          layer.isExiting ? 'pointer-events-none' : ''
        }`;

        if (isActive) {
          return (
            <Link
              key={layer.uid}
              to={`/work/${layer.project.id}`}
              tabIndex={layer.isExiting ? -1 : 0}
              aria-hidden={layer.isExiting}
              aria-label={`${layer.project.title}, ${projectIndex + 1} of ${totalCount}`}
              style={{ transform: layerTransform }}
              className={`${layerClasses} group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt`}
            >
              <HighlightCardBody project={layer.project} isActive />
            </Link>
          );
        }

        return (
          <button
            key={layer.uid}
            type="button"
            tabIndex={layer.isExiting || !config.isInteractiveNeighbor ? -1 : 0}
            aria-hidden={layer.isExiting || Math.abs(config.offset) > 1}
            aria-label={`Show ${layer.project.title}`}
            onClick={() => onSelect(projectIndex, config.offset > 0 ? 1 : -1)}
            style={{ transform: layerTransform }}
            className={`${layerClasses} cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt`}
          >
            <HighlightCardBody project={layer.project} isActive={false} />
          </button>
        );
      })}
    </div>
  );
}

export function HighlightsRoulette({ projects }: HighlightsRouletteProps) {
  const orderedProjects = useMemo(() => {
    const featured = projects.filter((p) => p.featured);
    const others = projects.filter((p) => !p.featured);
    return [...featured, ...others];
  }, [projects]);

  const count = orderedProjects.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);
  const dragStartX = useRef<number | null>(null);

  // Keep active index valid if projects are added/removed
  useEffect(() => {
    if (count > 0 && activeIndex >= count) {
      setActiveIndex(0);
    }
  }, [count, activeIndex]);

  const goToIndex = useCallback(
    (index: number, explicitDirection?: 1 | -1) => {
      if (count === 0) return;
      const next = ((index % count) + count) % count;
      if (next === activeIndex) return;

      if (explicitDirection) {
        setDirection(explicitDirection);
      } else {
        const diff = next - activeIndex;
        if (count > 2 && diff > count / 2) setDirection(-1);
        else if (count > 2 && diff < -count / 2) setDirection(1);
        else setDirection(diff >= 0 ? 1 : -1);
      }
      setActiveIndex(next);
    },
    [count, activeIndex]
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
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % count);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [paused, count]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToIndex(activeIndex - 1, -1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToIndex(activeIndex + 1, 1);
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
      if (deltaX < 0) goToIndex(activeIndex + 1, 1);
      else goToIndex(activeIndex - 1, -1);
    }
  };

  if (count === 0) {
    return null;
  }

  const slots = getSlotConfigs(count);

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
      {/* Fixed-slot roulette stage with progressive transparency & smooth cross-fade */}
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
        className="relative h-[348px] sm:h-[372px] w-full overflow-hidden select-none touch-pan-y focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-canvas rounded-2xl"
      >
        <div className="absolute inset-0 flex items-center justify-center [mask-image:linear-gradient(to_right,transparent_0%,black_8%,black_92%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_8%,black_92%,transparent_100%)] sm:[mask-image:linear-gradient(to_right,transparent_0%,black_18%,black_82%,transparent_100%)] sm:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_18%,black_82%,transparent_100%)]">
          {slots.map((config) => {
            const projectIndex = ((activeIndex + config.offset) % count + count) % count;
            const project = orderedProjects[projectIndex];
            return (
              <HighlightSlot
                key={config.offset}
                config={config}
                project={project}
                projectIndex={projectIndex}
                totalCount={count}
                direction={direction}
                onSelect={goToIndex}
              />
            );
          })}
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => goToIndex(activeIndex - 1, -1)}
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              aria-label="Previous highlight"
              className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-40 w-9 h-9 inline-flex items-center justify-center rounded-full border border-hairline bg-surface/90 backdrop-blur-sm text-ink shadow-sm hover:border-hairline-strong hover:text-cobalt hover:bg-surface transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => goToIndex(activeIndex + 1, 1)}
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              aria-label="Next highlight"
              className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-40 w-9 h-9 inline-flex items-center justify-center rounded-full border border-hairline bg-surface/90 backdrop-blur-sm text-ink shadow-sm hover:border-hairline-strong hover:text-cobalt hover:bg-surface transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Centered dot indicators */}
      {count > 1 && (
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
      )}
    </div>
  );
}
