import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  History,
  Mic,
  MicOff,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/authStore';
import { categoryApi, voiceApi } from '../services/api';
import {
  createSpeechProvider,
  isTamilTtsSupported,
  speakTamil,
  stopSpeaking,
} from '../services/speechService';

const SAMPLE_COMMANDS = [
  'என்னிடம் 50 கிலோ தக்காளி விற்பனைக்கு உள்ளது.',
  '50 கிலோ நாட்டுத் தக்காளி கிலோ 28 ரூபாய் விற்பனைக்கு உள்ளது',
  '100 கிலோ சின்ன வெங்காயம் 62 ரூபாய் விற்பனைக்கு உள்ளது',
  'தக்காளி சந்தை விலை என்ன?',
  'என் பட்டியல் காட்டு',
];

const UNITS = ['kg', 'quintal', 'bag', 'bunch', 'dozen', 'litre'];

/**
 * Tamil Voice Assistant (`ta-IN`) Page (Phase 6):
 * 1. Captures Tamil speech via SpeechProvider abstraction (with text fallback).
 * 2. Parses intent, crop, quantity, and price via Spring Boot `/api/voice/parse`.
 * 3. Speaks confirmation aloud in Tamil (`ta-IN`) and asks explicit farmer confirmation before saving.
 */
export default function VoiceAssistantPage() {
  const { isAuthenticated, user } = useAuth();
  const speechProvider = useMemo(() => createSpeechProvider(), []);
  const micSupported = speechProvider.isSupported();
  const ttsSupported = isTamilTtsSupported();

  const [listening, setListening] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [transcript, setTranscript] = useState('');
  const [parsing, setParsing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [parsedSession, setParsedSession] = useState(null);
  const [categories, setCategories] = useState([]);
  const [history, setHistory] = useState([]);

  // Editable confirmation fields
  const [confirmForm, setConfirmForm] = useState({
    categoryId: '',
    nameEn: '',
    nameTa: '',
    quantity: '',
    unit: 'kg',
    expectedPricePerUnit: '',
    locationVillage: user?.profile?.village || '',
    locationDistrict: user?.profile?.district || '',
  });

  const loadHistory = useCallback(async () => {
    if (!isAuthenticated) {
      setHistory([]);
      return;
    }
    try {
      const items = await voiceApi.listMySessions();
      setHistory(Array.isArray(items) ? items : []);
    } catch {
      setHistory([]);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    categoryApi
      .list()
      .then((list) => setCategories(Array.isArray(list) ? list : []))
      .catch(() => setCategories([]));
    loadHistory();

    return () => {
      speechProvider.stopListening();
      stopSpeaking();
    };
  }, [loadHistory, speechProvider]);

  const handleToggleMic = () => {
    setError('');
    if (listening) {
      speechProvider.stopListening();
      setListening(false);
      return;
    }

    const started = speechProvider.startListening({
      lang: 'ta-IN',
      onResult: (text) => {
        setTranscript(text);
      },
      onError: (msg) => {
        setError(msg);
        setListening(false);
      },
      onEnd: () => {
        setListening(false);
      },
    });
    if (started) {
      setListening(true);
    }
  };

  const handleParse = async (textOverride) => {
    const input = (textOverride ?? transcript).trim();
    if (!input) {
      setError('Please speak a Tamil command or type/select a command first.');
      return;
    }

    setError('');
    setSuccessMsg('');
    setParsing(true);
    try {
      const session = await voiceApi.parse(input, 'ta-IN');
      setParsedSession(session);

      setConfirmForm({
        categoryId: session.suggestedCategoryId
          ? String(session.suggestedCategoryId)
          : categories[0]?.id
            ? String(categories[0].id)
            : '',
        nameEn: session.extractedCommodityEn || '',
        nameTa: session.extractedCommodityTa || '',
        quantity: session.extractedQuantity ? String(session.extractedQuantity) : '',
        unit: session.extractedUnit || 'kg',
        expectedPricePerUnit: session.extractedPrice ? String(session.extractedPrice) : '',
        locationVillage: user?.profile?.village || '',
        locationDistrict: user?.profile?.district || '',
      });

      if (autoSpeak && session.spokenResponseTa) {
        speakTamil(session.spokenResponseTa, { lang: 'ta-IN' });
      }
      await loadHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setParsing(false);
    }
  };

  const handleConfirmSave = async (e) => {
    e.preventDefault();
    if (!parsedSession) return;
    setError('');
    setSuccessMsg('');

    if (!confirmForm.nameEn.trim() || Number(confirmForm.quantity) <= 0 || Number(confirmForm.expectedPricePerUnit) < 0.5) {
      setError('Please ensure crop name, quantity (> 0), and expected price (>= ₹0.50) are filled before confirming.');
      return;
    }

    setConfirming(true);
    try {
      const confirmed = await voiceApi.confirmSession(parsedSession.id, {
        categoryId: confirmForm.categoryId ? Number(confirmForm.categoryId) : null,
        nameEn: confirmForm.nameEn.trim(),
        nameTa: confirmForm.nameTa.trim() || null,
        variety: null,
        quantity: Number(confirmForm.quantity),
        unit: confirmForm.unit,
        expectedPricePerUnit: Number(confirmForm.expectedPricePerUnit),
        locationVillage: confirmForm.locationVillage.trim() || null,
        locationDistrict: confirmForm.locationDistrict.trim() || null,
      });

      setParsedSession(confirmed);
      setSuccessMsg('Confirmed! Your Tamil voice command has been published to the live marketplace.');
      if (autoSpeak && confirmed.spokenResponseTa) {
        speakTamil(confirmed.spokenResponseTa, { lang: 'ta-IN' });
      }
      await loadHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setConfirming(false);
    }
  };

  const handleCancel = async () => {
    if (!parsedSession) return;
    setError('');
    if (!isAuthenticated) {
      setParsedSession(null);
      return;
    }
    try {
      const cancelled = await voiceApi.cancelSession(parsedSession.id);
      setParsedSession(cancelled);
      if (autoSpeak && cancelled.spokenResponseTa) {
        speakTamil(cancelled.spokenResponseTa, { lang: 'ta-IN' });
      }
      await loadHistory();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-800 to-emerald-700 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              Module 1 • Tamil Voice Assistant (ta-IN)
            </span>
            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              தமிழ் குரல் உதவியாளர் (Tamil Voice Assistant)
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-emerald-100">
              Speak naturally in Tamil to create a farm listing, ask before saving, and hear Tamil
              responses aloud. Only text transcripts &amp; intents are stored—never raw audio.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !autoSpeak;
              setAutoSpeak(next);
              if (!next) stopSpeaking();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            {autoSpeak ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span>{autoSpeak ? 'Tamil Voice Output: ON' : 'Tamil Voice Output: MUTED'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
          {parsedSession?.createdProductId && (
            <div className="flex gap-2">
              <Link
                to={`/products/${parsedSession.createdProductId}`}
                className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                View Live Listing
              </Link>
              <Link
                to="/farmer/dashboard"
                className="rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
              >
                Farmer Dashboard
              </Link>
            </div>
          )}
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Mic & Tamil Text Fallback */}
        <section className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">
              1. Speak or Type Tamil Command
            </h2>
            <span className="text-xs font-medium text-slate-500">
              Provider: {speechProvider.name}
            </span>
          </div>

          {/* Big Farmer-Friendly Mic Button */}
          <div className="mt-5 flex flex-col items-center rounded-2xl border border-emerald-100 bg-emerald-50/60 p-6 text-center">
            <button
              type="button"
              onClick={handleToggleMic}
              disabled={!micSupported}
              className={`flex h-20 w-20 items-center justify-center rounded-full shadow-md transition ${
                listening
                  ? 'animate-pulse bg-rose-600 text-white hover:bg-rose-700'
                  : micSupported
                    ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                    : 'cursor-not-allowed bg-slate-300 text-slate-600'
              }`}
              aria-label={listening ? 'Stop listening' : 'Start Tamil speech recognition'}
            >
              {listening ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
            </button>
            <p className="mt-3 text-sm font-bold text-slate-900">
              {listening
                ? 'கேட்கிறேன்... தமிழில் பேசுங்கள் (Listening in ta-IN...)'
                : micSupported
                  ? 'மைக்கை அழுத்தி தமிழில் பேசுங்கள் (Tap Mic & Speak Tamil)'
                  : 'Microphone STT unavailable in this browser — use text fallback below'}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Example: &ldquo;என்னிடம் 50 கிலோ தக்காளி விற்பனைக்கு உள்ளது.&rdquo;
            </p>
          </div>

          {/* Text Input Fallback */}
          <div className="mt-5">
            <label htmlFor="voice-transcript" className="block text-sm font-semibold text-slate-700">
              Tamil / Tanglish Transcript (Text Fallback)
            </label>
            <textarea
              id="voice-transcript"
              name="transcriptText"
              rows={3}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="என்னிடம் 50 கிலோ தக்காளி விற்பனைக்கு உள்ளது."
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
            <button
              type="button"
              disabled={parsing}
              onClick={() => handleParse()}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{parsing ? 'Understanding Tamil...' : 'Understand Command (பொருள் அறிக)'}</span>
            </button>
          </div>

          {/* One-Click Demo Tamil Phrases */}
          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Try Sample Tamil Commands (One-Click):
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SAMPLE_COMMANDS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setTranscript(sample);
                    handleParse(sample);
                  }}
                  className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-left text-xs font-medium text-emerald-900 hover:bg-emerald-100"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Parsed Confirmation Card */}
        <section className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">
              2. Confirmation Before Saving
            </h2>
            {parsedSession?.spokenResponseTa && ttsSupported && (
              <button
                type="button"
                onClick={() => speakTamil(parsedSession.spokenResponseTa, { lang: 'ta-IN' })}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
              >
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>தமிழில் கேட்க (Replay)</span>
              </button>
            )}
          </div>

          {!parsedSession ? (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center">
              <Sparkles className="mx-auto h-9 w-9 text-emerald-600" aria-hidden="true" />
              <p className="mt-2 font-semibold text-slate-800">Waiting for a Tamil Voice Command</p>
              <p className="mt-1 text-xs text-slate-600">
                FarmLink always shows what it understood and asks for your confirmation before
                saving any product listing to MySQL.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {/* Intent & Tamil Response Box */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-xs font-semibold text-white">
                    Intent: {parsedSession.detectedIntent}
                  </span>
                  <span className="text-xs font-semibold text-emerald-900">
                    Status: {parsedSession.actionStatus}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-bold text-emerald-950">
                  {parsedSession.confirmationPromptTa}
                </p>
                <p className="mt-1 text-xs text-slate-700">{parsedSession.confirmationPromptEn}</p>
              </div>

              {/* Confirmation Form for CREATE_LISTING */}
              {parsedSession.detectedIntent === 'CREATE_LISTING' &&
                parsedSession.actionStatus === 'AWAITING_CONFIRMATION' && (
                  <form onSubmit={handleConfirmSave} className="space-y-3.5">
                    <div>
                      <label htmlFor="voice-confirm-category" className="block text-xs font-semibold text-slate-700">
                        Category
                      </label>
                      <select
                        id="voice-confirm-category"
                        name="categoryId"
                        required
                        value={confirmForm.categoryId}
                        onChange={(e) =>
                          setConfirmForm({ ...confirmForm, categoryId: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.nameEn} ({cat.nameTa})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="voice-confirm-name-en" className="block text-xs font-semibold text-slate-700">
                          Crop (English)
                        </label>
                        <input
                          id="voice-confirm-name-en"
                          name="nameEn"
                          type="text"
                          required
                          value={confirmForm.nameEn}
                          onChange={(e) =>
                            setConfirmForm({ ...confirmForm, nameEn: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="voice-confirm-name-ta" className="block text-xs font-semibold text-slate-700">
                          Tamil Name (தமிழ்)
                        </label>
                        <input
                          id="voice-confirm-name-ta"
                          name="nameTa"
                          type="text"
                          value={confirmForm.nameTa}
                          onChange={(e) =>
                            setConfirmForm({ ...confirmForm, nameTa: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label htmlFor="voice-confirm-quantity" className="block text-xs font-semibold text-slate-700">
                          Quantity
                        </label>
                        <input
                          id="voice-confirm-quantity"
                          name="quantity"
                          type="number"
                          step="0.01"
                          min="0.1"
                          required
                          value={confirmForm.quantity}
                          onChange={(e) =>
                            setConfirmForm({ ...confirmForm, quantity: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="voice-confirm-unit" className="block text-xs font-semibold text-slate-700">
                          Unit
                        </label>
                        <select
                          id="voice-confirm-unit"
                          name="unit"
                          value={confirmForm.unit}
                          onChange={(e) => setConfirmForm({ ...confirmForm, unit: e.target.value })}
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                        >
                          {UNITS.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="voice-confirm-price" className="block text-xs font-semibold text-slate-700">
                          Expected Price (₹)
                        </label>
                        <input
                          id="voice-confirm-price"
                          name="expectedPricePerUnit"
                          type="number"
                          step="0.01"
                          min="0.5"
                          required
                          value={confirmForm.expectedPricePerUnit}
                          onChange={(e) =>
                            setConfirmForm({
                              ...confirmForm,
                              expectedPricePerUnit: e.target.value,
                            })
                          }
                          placeholder="e.g. 28"
                          className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm ${
                            !confirmForm.expectedPricePerUnit
                              ? 'border-amber-400 bg-amber-50/40'
                              : 'border-slate-300'
                          }`}
                        />
                      </div>
                    </div>

                    {user?.role === 'FARMER' ? (
                      <div className="flex gap-3 pt-2">
                        <button
                          type="submit"
                          disabled={confirming}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                        >
                          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {confirming ? 'Saving...' : 'Confirm & Save (உறுதிப்படுத்தி சேமி)'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={handleCancel}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Cancel</span>
                        </button>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                        <p className="font-semibold">
                          Sign in as a Farmer to publish this confirmed voice listing to MySQL.
                        </p>
                        <Link
                          to="/login"
                          className="mt-2 inline-block rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800"
                        >
                          Go to Login / Farmer Registration
                        </Link>
                      </div>
                    )}
                  </form>
                )}

              {parsedSession.detectedIntent === 'CHECK_MARKET_PRICE' && (
                <Link
                  to="/price-recommendation"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  <span>Open AI Price Recommendation</span>
                </Link>
              )}

              {parsedSession.detectedIntent === 'VIEW_MY_LISTINGS' && user?.role === 'FARMER' && (
                <Link
                  to="/farmer/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  <span>Open My Farmer Listings</span>
                </Link>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Recent Voice Sessions (Transcript + Intent Only, No Audio) */}
      {isAuthenticated && (
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <History className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>Recent Voice Sessions (Transcripts &amp; Action Status Only)</span>
            </h2>
          </div>

          {history.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No saved voice sessions yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="pb-2 pr-4 font-semibold">Tamil Transcript</th>
                    <th className="pb-2 pr-4 font-semibold">Intent</th>
                    <th className="pb-2 pr-4 font-semibold">Extracted</th>
                    <th className="pb-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((row) => (
                    <tr key={row.id}>
                      <td className="py-2.5 pr-4 font-medium text-slate-900">
                        {row.transcriptText}
                      </td>
                      <td className="py-2.5 pr-4 text-slate-600">{row.detectedIntent}</td>
                      <td className="py-2.5 pr-4 text-slate-700">
                        {[
                          row.extractedQuantity ? `${row.extractedQuantity} ${row.extractedUnit || ''}` : null,
                          row.extractedCommodityEn,
                          row.extractedPrice ? `₹${row.extractedPrice}` : null,
                        ]
                          .filter(Boolean)
                          .join(' • ') || '—'}
                      </td>
                      <td className="py-2.5">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          {row.actionStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
