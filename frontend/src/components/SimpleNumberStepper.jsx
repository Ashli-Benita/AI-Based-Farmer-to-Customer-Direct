import { Minus, Plus } from 'lucide-react';

/**
 * Large tap-friendly numeric stepper + preset chips for farmers who prefer
 * tapping numbers instead of typing on a small mobile keyboard.
 */
export default function SimpleNumberStepper({
  id,
  name,
  label,
  value,
  onChange,
  step = 5,
  min = 1,
  presets = [10, 25, 50, 100],
  unitLabel = '',
  prefix = '',
}) {
  const numericVal = Number(value) || 0;

  const adjust = (delta) => {
    const next = Math.max(min, Number((numericVal + delta).toFixed(2)));
    onChange(String(next));
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
      <label htmlFor={id} className="block text-sm font-bold text-slate-800">
        {label}
      </label>

      <div className="mt-2.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => adjust(-step)}
          aria-label={`Decrease ${label} by ${step}`}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-800 shadow-sm hover:bg-slate-100 active:scale-95"
        >
          <Minus className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="relative flex-1">
          {prefix && (
            <span className="pointer-events-none absolute left-3 top-3 text-base font-bold text-slate-500">
              {prefix}
            </span>
          )}
          <input
            id={id}
            name={name || id}
            type="number"
            step="0.01"
            min={min}
            required
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`h-12 w-full rounded-xl border border-slate-300 bg-white text-center text-lg font-extrabold text-slate-900 focus:border-emerald-600 focus:outline-none ${
              prefix ? 'pl-7 pr-3' : 'px-3'
            }`}
          />
        </div>

        <button
          type="button"
          onClick={() => adjust(step)}
          aria-label={`Increase ${label} by ${step}`}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm hover:bg-emerald-800 active:scale-95"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {presets.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(String(preset))}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                numericVal === preset
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-emerald-200 bg-white text-emerald-900 hover:bg-emerald-50'
              }`}
            >
              {prefix}
              {preset}
              {unitLabel ? ` ${unitLabel}` : ''}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
