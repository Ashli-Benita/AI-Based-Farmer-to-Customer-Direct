import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  HandHelping,
  Mic,
  Sprout,
} from 'lucide-react';
import SimpleNumberStepper from '../components/SimpleNumberStepper';
import SpeakButton from '../components/SpeakButton';
import VisualCropPicker from '../components/VisualCropPicker';
import { VISUAL_CROPS } from '../data/visualCrops';
import { useAuth } from '../context/authStore';
import { categoryApi, marketApi, productApi } from '../services/api';
import { speakTamil } from '../services/speechService';

const DRAFT_KEY = 'farmlink_easy_sell_draft_v1';
const UNITS = [
  { value: 'kg', label: 'கிலோ (kg)' },
  { value: 'quintal', label: 'குவிண்டால் (quintal)' },
  { value: 'bag', label: 'மூட்டை (bag)' },
  { value: 'bunch', label: 'தார் (bunch)' },
  { value: 'dozen', label: 'டஜன் (dozen)' },
];

/**
 * 3-Step Visual & Voice-Guided Selling Wizard designed specifically for
 * farmers with limited reading or smartphone experience.
 */
export default function EasyFarmerSellPage() {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiHint, setAiHint] = useState('');
  const [error, setError] = useState('');
  const [publishedProduct, setPublishedProduct] = useState(null);

  const [draft, setDraft] = useState(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignore storage errors
    }
    return {
      emoji: '🍅',
      categoryId: '',
      nameEn: 'Country Tomato',
      nameTa: 'நாட்டுத் தக்காளி',
      variety: 'Nattu Thakkali',
      quantity: '50',
      unit: 'kg',
      expectedPricePerUnit: '28',
    };
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Ignore
    }
  }, [draft]);

  useEffect(() => {
    categoryApi
      .list()
      .then((list) => {
        const cats = Array.isArray(list) ? list : [];
        setCategories(cats);
        setDraft((prev) => {
          if (prev.categoryId) return prev;
          const veg = cats.find((c) => c.nameEn === 'Vegetables') || cats[0];
          return { ...prev, categoryId: veg?.id ? String(veg.id) : '' };
        });
      })
      .catch(() => {});
  }, []);

  const handleSelectCrop = (crop) => {
    setError('');
    setAiHint('');
    setDraft((prev) => ({
      ...prev,
      emoji: crop.emoji,
      categoryId: crop.categoryId || prev.categoryId,
      nameEn: crop.nameEn,
      nameTa: crop.nameTa,
      variety: crop.variety,
      unit: crop.unit || 'kg',
    }));
    setStep(2);
  };

  const handleFetchAiPrice = async () => {
    setError('');
    setAiLoading(true);
    try {
      const rec = await marketApi.recommend({
        commodity: draft.nameEn,
        variety: draft.variety,
        district: user?.profile?.district || '',
      });
      if (rec?.recommendedModal) {
        const modal = Number(rec.recommendedModal).toFixed(2);
        setDraft((prev) => ({ ...prev, expectedPricePerUnit: modal }));
        const msg = `${draft.nameTa} பரிந்துரைக்கப்பட்ட சந்தை விலை ${modal} ரூபாய்`;
        setAiHint(
          `AI பரிந்துரை: ₹${Number(rec.recommendedMin).toFixed(2)} – ₹${Number(rec.recommendedMax).toFixed(2)} / ${rec.unit} (ஆதாரம்: ${rec.sourceName})`
        );
        speakTamil(msg, { lang: 'ta-IN' });
      } else {
        setAiHint('இந்தப் பயிருக்கு சந்தை விலை பதிவு இல்லை. உங்கள் விலையைத் தேர்வு செய்யவும்.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handlePublish = async () => {
    setError('');
    if (!draft.nameEn || Number(draft.quantity) <= 0 || Number(draft.expectedPricePerUnit) < 0.5) {
      setError('அளவு மற்றும் விலையைச் சரியாகத் தேர்வு செய்யவும்.');
      return;
    }

    setSubmitting(true);
    try {
      const fallbackCatId = categories[0]?.id ? Number(categories[0].id) : 1;
      const created = await productApi.create({
        categoryId: Number(draft.categoryId || fallbackCatId),
        nameEn: draft.nameEn,
        nameTa: draft.nameTa,
        variety: draft.variety || null,
        quantity: Number(draft.quantity),
        unit: draft.unit,
        expectedPricePerUnit: Number(draft.expectedPricePerUnit),
        locationVillage: user?.profile?.village || null,
        locationDistrict: user?.profile?.district || null,
        availabilityStatus: 'AVAILABLE',
      });
      setPublishedProduct(created);
      sessionStorage.removeItem(DRAFT_KEY);
      speakTamil(
        `அருமை! உங்கள் ${draft.quantity} ${draft.unit} ${draft.nameTa} சந்தையில் சேர்க்கப்பட்டது.`,
        { lang: 'ta-IN' }
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCropEmoji =
    draft.emoji ||
    VISUAL_CROPS.find((c) => c.nameEn === draft.nameEn)?.emoji ||
    '🌾';

  const summaryTamilSpeech = `${draft.quantity} ${draft.unit} ${draft.nameTa}, ஒரு ${draft.unit} விலை ${draft.expectedPricePerUnit} ரூபாய். வெளியிட பச்சை பொத்தானை அழுத்தவும்.`;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Banner */}
      <div className="rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-800 to-emerald-700 p-6 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
              எளிய விவசாயி முறை • 3-Step Easy Sell
            </span>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              படத்தைத் தொட்டு எளிதாக விற்கவும்
            </h1>
            <p className="mt-1 text-sm text-emerald-100">
              Tap crop pictures &amp; big number buttons — zero typing needed!
            </p>
          </div>
          <SpeakButton
            size="lg"
            text="முதலில் நீங்கள் விற்கும் பயிர் படத்தைத் தொடவும். பிறகு அளவு மற்றும் விலையைத் தேர்வு செய்து வெளியிடவும்."
            label="வழிகாட்டி கேட்க"
            className="border-white/30 bg-white text-emerald-900 hover:bg-emerald-50"
          />
        </div>

        {/* 3-Step Progress Indicator */}
        {!publishedProduct && (
          <div className="mt-5 grid grid-cols-3 gap-2">
            {[
              { num: 1, label: '1. பயிர் (Crop)' },
              { num: 2, label: '2. அளவு & விலை' },
              { num: 3, label: '3. வெளியிடு (Save)' },
            ].map((item) => (
              <button
                key={item.num}
                type="button"
                onClick={() => setStep(item.num)}
                className={`rounded-xl py-2 text-xs font-bold transition sm:text-sm ${
                  step === item.num
                    ? 'bg-white text-emerald-950 shadow'
                    : step > item.num
                      ? 'bg-emerald-900/60 text-emerald-100'
                      : 'bg-white/15 text-white/80'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Published Confirmation View */}
      {publishedProduct ? (
        <div className="mt-8 rounded-3xl border-2 border-emerald-300 bg-emerald-50 p-8 text-center shadow-sm">
          <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-700" aria-hidden="true" />
          <h2 className="mt-4 text-2xl font-extrabold text-emerald-950">
            வெற்றிகரமாக சந்தையில் சேர்க்கப்பட்டது!
          </h2>
          <p className="mt-1 text-base font-semibold text-emerald-800">
            {selectedCropEmoji} {publishedProduct.nameTa} ({publishedProduct.nameEn}) —{' '}
            {publishedProduct.quantity} {publishedProduct.unit} @ ₹
            {Number(publishedProduct.expectedPricePerUnit).toFixed(2)}/{publishedProduct.unit}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to={`/products/${publishedProduct.id}`}
              className="rounded-2xl bg-emerald-700 px-6 py-3.5 text-base font-bold text-white shadow-sm hover:bg-emerald-800"
            >
              பட்டியலைப் பார்க்க (View Listing)
            </Link>
            <button
              type="button"
              onClick={() => {
                setPublishedProduct(null);
                setStep(1);
              }}
              className="rounded-2xl border-2 border-emerald-700 bg-white px-6 py-3.5 text-base font-bold text-emerald-900 hover:bg-emerald-100"
            >
              மற்றொரு பயிர் சேர்க்க (Add Another)
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* STEP 1: Choose Crop Picture or Speak Tamil */}
          {step === 1 && (
            <section className="mt-6 rounded-3xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    படி 1: எதை விற்கிறீர்கள்? (Tap a Crop)
                  </h2>
                  <p className="text-xs text-slate-600">
                    படத்தைத் தொட்டால் தானாக அடுத்த படிக்குச் செல்லும்.
                  </p>
                </div>
                <Link
                  to="/voice-assistant"
                  className="inline-flex items-center gap-2 rounded-2xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-800"
                >
                  <Mic className="h-4 w-4" aria-hidden="true" />
                  <span>குரலில் சொல்ல (Use Voice)</span>
                </Link>
              </div>

              <div className="mt-5">
                <VisualCropPicker
                  selectedNameEn={draft.nameEn}
                  categories={categories}
                  onSelectCrop={handleSelectCrop}
                />
              </div>
            </section>
          )}

          {/* STEP 2: Big Quantity & AI-Assisted Price Steppers */}
          {step === 2 && (
            <section className="mt-6 space-y-5 rounded-3xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-4xl" role="img" aria-hidden="true">
                    {selectedCropEmoji}
                  </span>
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900">
                      படி 2: {draft.nameTa} ({draft.nameEn})
                    </h2>
                    <p className="text-xs text-slate-600">
                      அளவு மற்றும் எதிர்பார்க்கும் விலையை + / - அழுத்தித் தேர்வு செய்யவும்.
                    </p>
                  </div>
                </div>
                <SpeakButton
                  text={`${draft.nameTa} தேர்வு செய்யப்பட்டது. எவ்வளவு கிலோ மற்றும் என்ன விலை என்பதைத் தேர்வு செய்யவும்.`}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <SimpleNumberStepper
                  id="easy-qty"
                  name="quantity"
                  label="அளவு (Quantity)"
                  value={draft.quantity}
                  onChange={(val) => setDraft({ ...draft, quantity: val })}
                  step={5}
                  min={1}
                  presets={[10, 25, 50, 100]}
                  unitLabel={draft.unit}
                />

                <SimpleNumberStepper
                  id="easy-price"
                  name="expectedPricePerUnit"
                  label={`ஒரு ${draft.unit} விலை (Price ₹)`}
                  value={draft.expectedPricePerUnit}
                  onChange={(val) => setDraft({ ...draft, expectedPricePerUnit: val })}
                  step={2}
                  min={1}
                  presets={[20, 30, 40, 60]}
                  prefix="₹"
                />
              </div>

              {/* Unit & 1-Tap AI Price */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="easy-unit" className="block text-sm font-bold text-slate-800">
                    அளவீடு (Unit)
                  </label>
                  <select
                    id="easy-unit"
                    name="unit"
                    value={draft.unit}
                    onChange={(e) => setDraft({ ...draft, unit: e.target.value })}
                    className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold"
                  >
                    {UNITS.map((u) => (
                      <option key={u.value} value={u.value}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col justify-end">
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={handleFetchAiPrice}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-emerald-600 bg-emerald-50 px-4 text-sm font-extrabold text-emerald-950 hover:bg-emerald-100 disabled:opacity-60"
                  >
                    <BrainCircuit className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                    <span>
                      {aiLoading ? 'சந்தை விலை பார்க்கிறது...' : 'சந்தை AI விலை போடு (Get AI Price)'}
                    </span>
                  </button>
                </div>
              </div>

              {aiHint && (
                <p className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">
                  {aiHint}
                </p>
              )}

              <div className="flex justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>பின்னால் (Back)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    speakTamil(summaryTamilSpeech, { lang: 'ta-IN' });
                    setStep(3);
                  }}
                  className="inline-flex items-center gap-2 rounded-2xl bg-emerald-700 px-6 py-3 text-sm font-extrabold text-white hover:bg-emerald-800"
                >
                  <span>அடுத்தது (Review)</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </section>
          )}

          {/* STEP 3: Visual Confirmation & Publish */}
          {step === 3 && (
            <section className="mt-6 rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-extrabold text-slate-900">
                  படி 3: சரிபார்த்து வெளியிடவும் (Confirm &amp; Publish)
                </h2>
                <SpeakButton size="lg" text={summaryTamilSpeech} label="தமிழில் சரிபார்" />
              </div>

              <div className="mt-5 flex flex-col items-center rounded-2xl border-2 border-emerald-200 bg-emerald-50/60 p-6 text-center">
                <span className="text-5xl" role="img" aria-hidden="true">
                  {selectedCropEmoji}
                </span>
                <p className="mt-3 text-2xl font-extrabold text-slate-900">
                  {draft.nameTa} ({draft.nameEn})
                </p>
                <div className="mt-4 grid w-full max-w-md grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white p-3 shadow-sm">
                    <span className="text-xs font-semibold text-slate-500">அளவு (Qty)</span>
                    <p className="mt-1 text-xl font-extrabold text-slate-900">
                      {draft.quantity} {draft.unit}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-3 shadow-sm">
                    <span className="text-xs font-semibold text-slate-500">விலை (Price)</span>
                    <p className="mt-1 text-xl font-extrabold text-emerald-900">
                      ₹{Number(draft.expectedPricePerUnit).toFixed(2)} / {draft.unit}
                    </p>
                  </div>
                </div>
              </div>

              {user?.role === 'FARMER' ? (
                <div className="mt-6 flex flex-wrap justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 px-5 py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>மாற்றம் செய் (Edit)</span>
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handlePublish}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-6 py-4 text-base font-extrabold text-white shadow-md hover:bg-emerald-800 disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    <span>
                      {submitting ? 'சேமிக்கிறது...' : 'சந்தையில் வெளியிடு (Publish Listing Now)'}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="mt-6 space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
                  <p className="font-bold">
                    விவசாயி கணக்கில் உள்நுழைந்தால் மட்டுமே சந்தையில் சேமிக்க முடியும்.
                  </p>
                  <p className="text-xs text-amber-900">
                    Sign in as a Farmer (your crop selection is saved automatically!) or ask your
                    Village Digital Assistant to publish it for you.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link
                      to="/login"
                      className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
                    >
                      விவசாயி உள்நுழைவு (Farmer Login)
                    </Link>
                    <Link
                      to="/assistant"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400 bg-white px-4 py-2.5 text-sm font-bold text-amber-950"
                    >
                      <HandHelping className="h-4 w-4" aria-hidden="true" />
                      <span>Village Assistant</span>
                    </Link>
                  </div>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
