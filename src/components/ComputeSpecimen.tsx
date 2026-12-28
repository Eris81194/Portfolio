import { useState } from 'react';
import { Cpu } from 'lucide-react';

interface ComputeSpecimenProps {
  compact?: boolean;
  interactive?: boolean;
}

const DISPATCH_STAGES = [
  { id: 'hash', label: '01. Spatial Hash Grid', ms: '0.42', threads: '256×1' },
  { id: 'curl', label: '02. Curl-Noise Force', ms: '1.18', threads: '128×1' },
  { id: 'draw', label: '03. Indirect Args Prep', ms: '0.19', threads: '64×1' },
];

const BUDGET_PRESETS = [
  { label: '250k', particles: '262,144', frameMs: '3.8 ms', barWidth: 28 },
  { label: '500k', particles: '524,288', frameMs: '6.9 ms', barWidth: 54 },
  { label: '1M', particles: '1,048,576', frameMs: '13.4 ms', barWidth: 88 },
];

export function ComputeSpecimen({ compact = false, interactive = false }: ComputeSpecimenProps) {
  const [presetIndex, setPresetIndex] = useState(2);
  const current = BUDGET_PRESETS[presetIndex];

  return (
    <div
      className={`w-full h-full bg-[#111317] text-white flex flex-col justify-between select-none ${
        compact ? 'p-6 md:p-7' : 'p-8 md:p-10'
      }`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
        <div>
          <p className="font-display font-semibold tracking-tight text-white text-lg md:text-xl leading-none">
            Compute Pipeline Profile
          </p>
          <p className="text-[12px] text-white/65 mt-1.5">
            HLSL structured buffers · zero CPU readback
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-medium text-white/80 shrink-0">
          <Cpu className="w-3.5 h-3.5 text-[#60a5fa]" aria-hidden="true" />
          <span>Unity GPU</span>
        </div>
      </div>

      {/* Kernel dispatch stages */}
      <div className={compact ? 'py-4 space-y-2.5' : 'py-6 space-y-3.5'}>
        {DISPATCH_STAGES.map((stage, i) => {
          const scaledWidth =
            i === 0
              ? current.barWidth * 0.42
              : i === 1
                ? current.barWidth * 0.92
                : current.barWidth * 0.22;

          return (
            <div key={stage.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-[12px] tabular-nums">
                <span className="text-white/90 font-medium">{stage.label}</span>
                <span className="text-white/60">
                  {stage.threads} · {stage.ms} ms
                </span>
              </div>
              <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#3b82f6] rounded-full transition-all duration-200 ease-out"
                  style={{ width: `${Math.min(100, Math.max(8, scaledWidth))}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4 pt-4 border-t border-white/15">
        <div>
          <p className="font-display font-semibold tracking-[-0.03em] text-white leading-none tabular-nums text-2xl md:text-3xl">
            {current.particles}
          </p>
          <p className="text-[12px] text-white/65 mt-1 tabular-nums">
            Particles · {current.frameMs} GPU pass
          </p>
        </div>

        {interactive ? (
          <div
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-white/10 border border-white/10"
            role="group"
            aria-label="Inspect particle count profile"
          >
            {BUDGET_PRESETS.map((preset, idx) => (
              <button
                key={preset.label}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPresetIndex(idx);
                }}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  idx === presetIndex
                    ? 'bg-white text-[#111317]'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-[12px] text-white/65 tabular-nums">
            Target 60+ fps
          </p>
        )}
      </div>
    </div>
  );
}
