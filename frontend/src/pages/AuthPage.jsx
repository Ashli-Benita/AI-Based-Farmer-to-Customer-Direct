import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Lock, Mic, Phone, Sprout, UserPlus } from 'lucide-react';
import SpeakButton from '../components/SpeakButton';
import { ROLE_HOME_ROUTE, useAuth } from '../context/authStore';
import { speakTamil } from '../services/speechService';

const REGISTRATION_ROLES = [
  { value: 'FARMER', emoji: '👨‍🌾', labelTa: 'விவசாயி', labelEn: 'Farmer' },
  { value: 'VILLAGE_ASSISTANT', emoji: '🧑‍💼', labelTa: 'கிராம உதவியாளர்', labelEn: 'Village Assistant' },
  { value: 'CONSUMER', emoji: '🛒', labelTa: 'வாங்குபவர்', labelEn: 'Consumer' },
  { value: 'RETAILER', emoji: '🏪', labelTa: 'சில்லறை வியாபாரி', labelEn: 'Retailer' },
];

export default function AuthPage() {
  const { isAuthenticated, user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState('login');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('FARMER');
  const [village, setVillage] = useState('');
  const [taluk, setTaluk] = useState('');
  const [district, setDistrict] = useState('');
  const [primaryCrops, setPrimaryCrops] = useState('');
  const [hasSmartphone, setHasSmartphone] = useState(true);

  if (isAuthenticated && user) {
    return <Navigate to={ROLE_HOME_ROUTE[user.role] || '/'} replace />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !loginPassword) {
      setError('Please enter your phone/email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedUser = await login({
        identifier: identifier.trim(),
        password: loginPassword,
      });
      const fallback = ROLE_HOME_ROUTE[loggedUser.role] || '/';
      const target = location.state?.from || fallback;
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^[0-9]{10,15}$/.test(phone.trim())) {
      setError('Phone number must be 10 to 15 digits.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if ((role === 'FARMER' || role === 'VILLAGE_ASSISTANT') && (!village.trim() || !district.trim())) {
      setError('Please enter both village and district.');
      return;
    }

    const payload = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || null,
      password,
      role,
      preferredLanguage: role === 'FARMER' || role === 'VILLAGE_ASSISTANT' ? 'ta' : 'en',
      village: role === 'FARMER' ? village.trim() : null,
      taluk: role === 'FARMER' ? taluk.trim() || null : null,
      district: role === 'FARMER' ? district.trim() : null,
      primaryCrops: role === 'FARMER' ? primaryCrops.trim() || null : null,
      hasSmartphone: role === 'FARMER' ? hasSmartphone : null,
      assignedVillage: role === 'VILLAGE_ASSISTANT' ? village.trim() : null,
      assignedDistrict: role === 'VILLAGE_ASSISTANT' ? district.trim() : null,
    };

    setSubmitting(true);
    try {
      const createdUser = await register(payload);
      navigate(ROLE_HOME_ROUTE[createdUser.role] || '/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-md sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 text-white">
              <Sprout className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                {mode === 'login' ? 'உள்நுழைக (Sign In)' : 'புதிய கணக்கு (Create Account)'}
              </h1>
              <p className="text-xs text-slate-500">
                10-digit Mobile Number &amp; Password • பாதுகாப்பான உள்நுழைவு
              </p>
            </div>
          </div>
          <SpeakButton
            text={
              mode === 'login'
                ? 'உள்நுழைய உங்கள் பத்து இலக்க கைபேசி எண்ணையும் ரகசிய எண்ணையும் உள்ளிட்டு பச்சை பொத்தானை அழுத்தவும்.'
                : 'புதிய கணக்கு தொடங்க முதலில் நீங்கள் யார் என்பதைத் தொட்டு, உங்கள் பெயர், கைபேசி எண், ஊர் மற்றும் ரகசிய எண்ணை உள்ளிடவும்.'
            }
            label="தமிழில் கேளுங்கள்"
          />
        </div>

        {/* Mode Tabs */}
        <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl bg-emerald-50 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === 'login'
                ? 'bg-white text-emerald-900 shadow-sm'
                : 'text-emerald-800 hover:bg-emerald-100/60'
            }`}
          >
            Login (உள்நுழைக)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === 'register'
                ? 'bg-white text-emerald-900 shadow-sm'
                : 'text-emerald-800 hover:bg-emerald-100/60'
            }`}
          >
            Register (பதிவு செய்க)
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-identifier" className="block text-sm font-semibold text-slate-700">
                Phone Number or Email
              </label>
              <div className="relative mt-1">
                <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="login-identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-semibold text-slate-700">
                Password
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="mt-6 space-y-4">
            <div>
              <span className="block text-sm font-bold text-slate-700">
                நீங்கள் யார்? (Tap Your Role)
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                {REGISTRATION_ROLES.map((item) => {
                  const active = role === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => {
                        setRole(item.value);
                        speakTamil(`${item.labelTa} தேர்வு செய்யப்பட்டது`, { lang: 'ta-IN' });
                      }}
                      className={`flex flex-col items-center rounded-2xl border-2 p-3 text-center transition ${
                        active
                          ? 'border-emerald-700 bg-emerald-50 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-emerald-300'
                      }`}
                    >
                      <span className="text-2xl" role="img" aria-hidden="true">
                        {item.emoji}
                      </span>
                      <span className="mt-1 text-sm font-extrabold text-slate-900">
                        {item.labelTa}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500">
                        {item.labelEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="register-full-name" className="block text-sm font-semibold text-slate-700">
                Full Name
              </label>
              <input
                id="register-full-name"
                name="fullName"
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Murugan S."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="register-phone" className="block text-sm font-semibold text-slate-700">
                  Phone Number
                </label>
                <input
                  id="register-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label htmlFor="register-email" className="block text-sm font-semibold text-slate-700">
                  Email <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            {(role === 'FARMER' || role === 'VILLAGE_ASSISTANT') && (
              <div className="space-y-4 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="register-village" className="block text-sm font-semibold text-slate-700">
                      {role === 'FARMER' ? 'Village' : 'Assigned Village'}
                    </label>
                    <input
                      id="register-village"
                      name="village"
                      type="text"
                      required
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                      placeholder="e.g. Oddanchatram"
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="register-district" className="block text-sm font-semibold text-slate-700">
                      {role === 'FARMER' ? 'District' : 'Assigned District'}
                    </label>
                    <input
                      id="register-district"
                      name="district"
                      type="text"
                      required
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="e.g. Dindigul"
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>

                {role === 'FARMER' && (
                  <>
                    <div>
                      <label htmlFor="register-taluk" className="block text-sm font-semibold text-slate-700">
                        Taluk <span className="font-normal text-slate-400">(optional)</span>
                      </label>
                      <input
                        id="register-taluk"
                        name="taluk"
                        type="text"
                        value={taluk}
                        onChange={(e) => setTaluk(e.target.value)}
                        placeholder="e.g. Oddanchatram Taluk"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="register-crops" className="block text-sm font-semibold text-slate-700">
                        Primary Crops <span className="font-normal text-slate-400">(optional)</span>
                      </label>
                      <input
                        id="register-crops"
                        name="primaryCrops"
                        type="text"
                        value={primaryCrops}
                        onChange={(e) => setPrimaryCrops(e.target.value)}
                        placeholder="e.g. Tomato, Small Onion"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-sm text-slate-700">
                      <input
                        id="register-smartphone"
                        name="hasSmartphone"
                        type="checkbox"
                        checked={hasSmartphone}
                        onChange={(e) => setHasSmartphone(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-emerald-700"
                      />
                      <span>I own a smartphone (farmers without smartphones can also be registered by a Village Assistant)</span>
                    </label>
                  </>
                )}
              </div>
            )}

            <div>
              <label htmlFor="register-password" className="block text-sm font-semibold text-slate-700">
                Password
              </label>
              <input
                id="register-password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? 'Creating Account...' : 'Create Account (கணக்கு தொடங்கு)'}</span>
            </button>
          </form>
        )}

        {/* Non-educated / Offline Farmer Help Card */}
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950">
          <p className="font-extrabold">
            படிக்கவோ தட்டச்சு செய்யவோ சிரமமா? (Need Help Without Typing?)
          </p>
          <p className="mt-1 text-amber-900">
            உங்கள் கிராம டிஜிட்டல் உதவியாளர் (Village Assistant) மூலம் கைபேசி இல்லாமலும் பதிவு
            செய்யலாம், அல்லது தமிழ் குரல் &amp; படங்கள் மூலம் முயற்சி செய்யலாம்:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              to="/easy-sell"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-2 font-bold text-slate-950 hover:bg-amber-300"
            >
              <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
              <span>படத்தைத் தொட்டு விற்க</span>
            </Link>
            <Link
              to="/voice-assistant"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 font-bold text-white hover:bg-emerald-800"
            >
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              <span>தமிழ் குரல் உதவியாளர்</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
