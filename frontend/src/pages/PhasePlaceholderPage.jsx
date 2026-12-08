import { Link } from 'react-router-dom';
import { ArrowLeft, Wrench } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';

/**
 * Clean placeholder for modules scheduled in upcoming development phases.
 * Ensures all navigation links work cleanly during Phase 2 verification without fake APIs.
 */
export default function PhasePlaceholderPage({ title, phase, summary }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-emerald-200 bg-white p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-800">
            <Wrench className="h-4 w-4" aria-hidden="true" />
            Scheduled for {phase}
          </span>
          <StatusBadge status="DEMO" customLabel="UI Route Ready" />
        </div>

        <h1 className="mt-5 text-2xl font-extrabold text-slate-900 sm:text-3xl">{title}</h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">{summary}</p>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
          We build FarmLink one verified phase at a time so every backend API, database table, and
          ML model is real rather than mocked.
        </div>

        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  );
}
