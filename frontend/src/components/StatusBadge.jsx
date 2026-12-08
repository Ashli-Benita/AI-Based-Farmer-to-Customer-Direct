import { CheckCircle2, Clock, HelpCircle, Sparkles } from 'lucide-react';

const STATUS_STYLES = {
  VERIFIED: {
    label: 'Verified Price',
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Icon: CheckCircle2,
  },
  ESTIMATED: {
    label: 'Estimated',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    Icon: Clock,
  },
  UNAVAILABLE: {
    label: 'Ref. Unavailable',
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
    Icon: HelpCircle,
  },
  DEMO: {
    label: 'Demo Data',
    classes: 'bg-sky-50 text-sky-800 border-sky-200',
    Icon: Sparkles,
  },
};

/**
 * Displays a consistent, accessible indicator for price verification or demo state.
 */
export default function StatusBadge({ status = 'DEMO', customLabel }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.DEMO;
  const { Icon } = config;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${config.classes}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{customLabel || config.label}</span>
    </span>
  );
}
