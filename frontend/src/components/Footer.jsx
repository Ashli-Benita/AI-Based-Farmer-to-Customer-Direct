import { Link } from 'react-router-dom';
import { Sprout } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-emerald-100 bg-emerald-950 text-emerald-50">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <div className="flex items-center gap-2">
            <Sprout className="h-5 w-5 text-emerald-400" aria-hidden="true" />
            <span className="text-lg font-bold text-white">FarmLink</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-emerald-200">
            AI-Enabled Tamil Voice-Based Agricultural Marketplace connecting farmers, village
            assistants, consumers, and retailers with transparent market price data.
          </p>
          <p className="mt-3 text-xs text-emerald-300/90">
            Note: Logistics, cold storage, and distribution remain valuable parts of agricultural
            supply chains; FarmLink focuses on fair visibility and accessibility.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-300">
            Core Modules
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-emerald-100">
            <li>
              <Link to="/voice-assistant" className="hover:text-white hover:underline">
                Tamil Voice Assistant (ta-IN)
              </Link>
            </li>
            <li>
              <Link to="/assistant" className="hover:text-white hover:underline">
                Assisted Farmer System
              </Link>
            </li>
            <li>
              <Link to="/price-recommendation" className="hover:text-white hover:underline">
                AI-Based Price Recommendation
              </Link>
            </li>
            <li>
              <Link to="/transparency" className="hover:text-white hover:underline">
                Supply Chain Price Transparency
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-300">
            Architecture Stack
          </h3>
          <ul className="mt-3 space-y-1.5 text-sm text-emerald-100">
            <li>Frontend: React + Vite + Tailwind CSS + Recharts</li>
            <li>Backend: Java + Spring Boot + Spring Security (JWT)</li>
            <li>Database: MySQL 8.0 (Normalized Relational Schema)</li>
            <li>ML Service: Python + FastAPI + Scikit-learn</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-emerald-900 py-4 text-center text-xs text-emerald-300">
        FarmLink Academic Project • Built step-by-step (Phase 2: Frontend UI Foundation)
      </div>
    </footer>
  );
}
