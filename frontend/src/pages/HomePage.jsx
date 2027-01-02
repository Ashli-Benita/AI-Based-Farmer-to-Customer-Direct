import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  HandHelping,
  MapPin,
  Mic,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Users,
  Volume2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StatusBadge from '../components/StatusBadge';
import { useLanguage } from '../context/languageStore';
import {
  DEMO_LISTINGS,
  DEMO_TRANSPARENCY_CHART,
  USER_ROLES_INFO,
} from '../data/demoData';

const INNOVATIONS = [
  {
    title: 'Tamil Voice Assistant (ta-IN)',
    titleTa: 'தமிழ் குரல் உதவியாளர்',
    description:
      'Speak naturally in Tamil to list crops, ask for confirmation before saving, and listen to Tamil voice responses.',
    icon: Mic,
    link: '/voice-assistant',
    phase: 'Live Module 1',
  },
  {
    title: 'Assisted Farmer System',
    titleTa: 'கிராம உதவியாளர் சேவை',
    description:
      'Village digital assistants register consenting farmers without smartphones and manage listings with full audit tracking.',
    icon: HandHelping,
    link: '/assistant',
    phase: 'Live Module 2',
  },
  {
    title: 'AI Price Recommendation',
    titleTa: 'AI விலை வழிகாட்டல்',
    description:
      'Transparent price ranges derived from historical commodity, variety, market, and date records—with source & date shown.',
    icon: BrainCircuit,
    link: '/price-recommendation',
    phase: 'Phase 9',
  },
  {
    title: 'Supply Chain Transparency',
    titleTa: 'விலை வெளிப்படைத்தன்மை',
    description:
      'Compare farm-gate prices against verified or estimated wholesale and retail observations without guessing hidden profits.',
    icon: BarChart3,
    link: '/transparency',
    phase: 'Phase 10',
  },
];

export default function HomePage() {
  const { lang, t } = useLanguage();

  return (
    <div className="bg-white">
      {/* 1. Hero Section */}
      <section className="border-b border-emerald-100 bg-gradient-to-b from-emerald-50/80 via-white to-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-100/70 px-3.5 py-1 text-xs font-semibold text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              {t('heroBadge')}
            </span>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl lg:leading-tight">
              {t('heroTitle')}
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {t('heroDesc')}
            </p>

            {/* Primary Farmer-Friendly Action Buttons */}
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                to="/easy-sell"
                className="inline-flex items-center gap-2.5 rounded-xl bg-amber-400 px-6 py-3.5 text-base font-extrabold text-slate-950 shadow-sm transition hover:bg-amber-300"
              >
                <Sprout className="h-5 w-5" aria-hidden="true" />
                <span>{t('ctaEasySell')}</span>
              </Link>

              <Link
                to="/voice-assistant"
                className="inline-flex items-center gap-2.5 rounded-xl bg-emerald-700 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-800"
              >
                <Mic className="h-5 w-5" aria-hidden="true" />
                <span>{t('ctaVoice')}</span>
              </Link>

              <Link
                to="/marketplace"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-white px-6 py-3.5 text-base font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                <span>{t('ctaMarketplace')}</span>
              </Link>
            </div>
          </div>

          {/* Illustrative Tamil Voice Workflow Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-md">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Tamil Voice Example (ta-IN)
                    </h2>
                    <p className="text-xs text-slate-500">Live ta-IN speech &amp; confirmation</p>
                  </div>
                </div>
                <StatusBadge status="DEMO" customLabel="UI Preview" />
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-xl bg-emerald-50 p-3.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                    Farmer Speaks (Tamil)
                  </p>
                  <p className="mt-1 text-base font-semibold text-slate-900">
                    &ldquo;என்னிடம் 50 கிலோ தக்காளி விற்பனைக்கு உள்ளது.&rdquo;
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Extracted Draft (Requires Confirmation)
                  </p>
                  <dl className="mt-2 grid grid-cols-2 gap-2 text-xs sm:text-sm">
                    <div>
                      <dt className="text-slate-500">Intent</dt>
                      <dd className="font-semibold text-slate-900">CREATE_LISTING</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Commodity</dt>
                      <dd className="font-semibold text-slate-900">Tomato (தக்காளி)</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Quantity</dt>
                      <dd className="font-semibold text-slate-900">50 kg</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Confirmation</dt>
                      <dd className="font-semibold text-emerald-700">Pending Farmer Yes/No</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Four Core Innovations */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {t('innovationsTitle')}
          </h2>
          <p className="mt-2 text-slate-600">{t('innovationsSubtitle')}</p>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {INNOVATIONS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.link}
                className="group flex flex-col justify-between rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                      {item.phase}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">
                    {lang === 'ta' ? item.titleTa : item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
                </div>

                <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700">
                  <span>Open module</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Clearly Labeled Demo Marketplace Preview */}
      <section className="border-y border-emerald-100 bg-emerald-50/40 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {t('demoMarketTitle')}
                </h2>
                <StatusBadge status="DEMO" customLabel="Demo Data" />
              </div>
              <p className="mt-2 text-slate-600">{t('demoMarketSubtitle')}</p>
            </div>
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:underline"
            >
              <span>View Marketplace Module</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {DEMO_LISTINGS.map((crop) => (
              <article
                key={crop.id}
                className="flex flex-col justify-between rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {lang === 'ta' ? crop.nameTa : crop.nameEn}
                      </h3>
                      <p className="text-xs font-medium text-emerald-700">
                        {lang === 'ta' ? crop.nameEn : crop.nameTa} • {crop.variety}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <StatusBadge status={crop.verificationStatus} />
                    <StatusBadge status="DEMO" customLabel="Demo" />
                  </div>

                  <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-3">
                    <div>
                      <span className="text-2xl font-extrabold text-emerald-800">
                        ₹{crop.expectedPricePerUnit}
                      </span>
                      <span className="text-xs text-slate-500"> / {crop.unit}</span>
                    </div>
                    <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900">
                      {crop.quantity} {crop.unit} avail.
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    <span>{crop.location}</span>
                  </p>
                  <p>
                    Farmer: <strong className="text-slate-800">{crop.farmerName}</strong>
                  </p>
                  <p className="text-slate-500">Channel: {crop.listedBy}</p>
                  <p className="text-[11px] text-slate-400">{crop.updatedDate}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Supply Chain Price Transparency Preview Chart (Recharts) */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <StatusBadge status="DEMO" customLabel="Demo Chart • Recharts Verified" />
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {t('transparencyPreviewTitle')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {t('transparencyPreviewSubtitle')}
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-700" />
                <span>
                  <strong>Farmer Price:</strong> Expected selling price set by farmer/assistant
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                <span>
                  <strong>Wholesale Observation:</strong> Mandis / market modal observation
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
                <span>
                  <strong>Retail Observation:</strong> Observed consumer retail price
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm sm:p-6 lg:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Sample Price Comparison (₹ / kg) — Demo Preview Data
              </h3>
              <span className="text-xs text-slate-500">Live data in Phase 10</span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={DEMO_TRANSPARENCY_CHART}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="commodity" tick={{ fontSize: 12 }} />
                  <YAxis unit="₹" tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="farmerPrice" name="Farmer Expected (₹/kg)" fill="#047857" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="wholesaleObserved" name="Wholesale Obs. (₹/kg)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="retailObserved" name="Retail Obs. (₹/kg)" fill="#64748b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Five User Roles */}
      <section className="border-t border-emerald-100 bg-slate-50 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6 text-emerald-700" aria-hidden="true" />
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {t('rolesTitle')}
            </h2>
          </div>
          <p className="mt-2 max-w-2xl text-slate-600">{t('rolesSubtitle')}</p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {USER_ROLES_INFO.map((item) => (
              <Link
                key={item.role}
                to={item.route}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  {item.roleTa}
                </p>
                <h3 className="mt-1 text-base font-bold text-slate-900">{item.role}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
