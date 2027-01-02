import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Mic, ShoppingBag, Sprout, Volume2, VolumeX } from 'lucide-react';
import { isTamilTtsSupported, speakTamil, stopSpeaking } from '../services/speechService';

const PAGE_TAMIL_HELP = {
  '/': 'இது FarmLink முகப்புப் பக்கம். விளைபொருளை எளிதாக விற்க மஞ்சள் நிறப் பொத்தானைத் தொடவும். தமிழில் பேச பச்சை மைக் பொத்தானைத் தொடவும். பொருட்கள் வாங்க சந்தை பொத்தானைத் தொடவும்.',
  '/easy-sell': 'இது எளிய விற்பனைப் பக்கம். முதலில் நீங்கள் விற்கும் பயிர் படத்தைத் தொடவும். அடுத்து அளவு மற்றும் விலையைத் தேர்வு செய்து வெளியிடவும்.',
  '/voice-assistant': 'இது தமிழ் குரல் உதவியாளர் பக்கம். நடுவில் உள்ள பெரிய மைக் பொத்தானை அழுத்தி, என்னிடம் 50 கிலோ தக்காளி விற்பனைக்கு உள்ளது என்று தமிழில் சொல்லுங்கள்.',
  '/marketplace': 'இது நேரடி வேளாண் சந்தை. மேலே உள்ள பயிர் படங்களைத் தொட்டுப் பொருட்களைத் தேடலாம், அல்லது மைக் மூலம் பேசலாம். ஒவ்வொரு அட்டையிலும் கேள் பொத்தானை அழுத்தி விலையைக் கேட்கலாம்.',
  '/login': 'இது உள்நுழைவு மற்றும் பதிவுப் பக்கம். படிக்கத் தெரியாவிட்டால் கீழே உள்ள கிராம உதவியாளர் உதவியைப் பெறலாம், அல்லது உங்கள் கைபேசி எண் மற்றும் ரகசிய எண்ணை உள்ளிடவும்.',
  '/farmer/dashboard': 'இது விவசாயி டாஷ்போர்டு. பயிர் படத்தைத் தொட்டுப் புதிய விளைபொருளைச் சேர்க்கலாம், அல்லது பச்சை மஞ்சள் சிவப்பு பொத்தான்கள் மூலம் இருப்பை மாற்றலாம்.',
  '/orders': 'இது ஆர்டர் பக்கம். உங்கள் ஆர்டர்களின் நிலையை இங்கே பார்க்கலாம் மற்றும் உறுதிப்படுத்தலாம்.',
  '/price-recommendation': 'இது AI சந்தை விலை வழிகாட்டல் பக்கம். உங்கள் பயிரைத் தேர்வு செய்து இன்றைய நியாயமான சந்தை விலையை அறிந்து கொள்ளலாம்.',
  '/transparency': 'இது விலை வெளிப்படைத்தன்மை பக்கம். விவசாயி விலை, மொத்த விலை மற்றும் சில்லறை விலைகளை ஒப்பிட்டுப் பார்க்கலாம்.',
  '/assistant': 'இது கிராம உதவியாளர் பக்கம். கைபேசி இல்லாத விவசாயிகளை அவர்களின் சம்மதத்துடன் பதிவு செய்து பட்டியல் சேர்க்கலாம்.',
};

/**
 * Persistent bottom quick-access & Tamil audio-guide bar so non-educated users
 * always have one-tap visual navigation and spoken Tamil instructions on every page.
 */
export default function FloatingVoiceGuide() {
  const { pathname } = useLocation();
  const [speaking, setSpeaking] = useState(false);
  const ttsSupported = isTamilTtsSupported();

  const helpText =
    PAGE_TAMIL_HELP[pathname] ||
    (pathname.startsWith('/products/')
      ? 'இது பொருளின் முழு விவரப் பக்கம். விலை மற்றும் விவசாயி கைபேசி எண்ணைப் பார்த்து ஆர்டர் செய்யலாம்.'
      : PAGE_TAMIL_HELP['/']);

  const handleToggleHelp = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    speakTamil(helpText, {
      lang: 'ta-IN',
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
  };

  const navButtons = [
    { to: '/', icon: Home, labelTa: 'முகப்பு', labelEn: 'Home' },
    { to: '/easy-sell', icon: Sprout, labelTa: 'விற்க', labelEn: 'Sell' },
    { to: '/voice-assistant', icon: Mic, labelTa: 'பேசு', labelEn: 'Voice' },
    { to: '/marketplace', icon: ShoppingBag, labelTa: 'சந்தை', labelEn: 'Market' },
  ];

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 border-t-2 border-emerald-200 bg-white/95 px-3 py-2 shadow-lg backdrop-blur"
      role="region"
      aria-label="Easy Tamil Navigation and Audio Help"
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
        <div className="flex flex-1 items-center justify-around gap-1 sm:justify-start sm:gap-2">
          {navButtons.map((btn) => {
            const Icon = btn.icon;
            const active = pathname === btn.to;
            return (
              <Link
                key={btn.to}
                to={btn.to}
                className={`flex flex-col items-center rounded-xl px-2.5 py-1.5 text-center transition sm:flex-row sm:gap-2 sm:px-3.5 sm:py-2 ${
                  active
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="text-[11px] font-bold sm:text-xs">
                  {btn.labelTa} <span className="hidden md:inline">({btn.labelEn})</span>
                </span>
              </Link>
            );
          })}
        </div>

        {ttsSupported && (
          <button
            type="button"
            onClick={handleToggleHelp}
            className={`inline-flex shrink-0 items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-extrabold shadow-sm transition sm:px-4 sm:text-sm ${
              speaking
                ? 'bg-rose-600 text-white hover:bg-rose-700'
                : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
            }`}
          >
            {speaking ? (
              <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{speaking ? 'நிறுத்து (Stop)' : 'உதவி கேள் (Listen)'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
