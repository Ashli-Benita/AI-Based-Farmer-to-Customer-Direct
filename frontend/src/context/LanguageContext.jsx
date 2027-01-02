import { useState } from 'react';
import { LanguageContext } from './languageStore';

const translations = {
  en: {
    brandSubtitle: 'Tamil Voice Agri-Marketplace',
    navHome: 'Home',
    navMarketplace: 'Marketplace',
    navVoice: 'Tamil Voice',
    navAssistant: 'Village Assistant',
    navPrices: 'AI Prices',
    navTransparency: 'Transparency',
    navLogin: 'Login / Register',
    heroBadge: 'Academic Prototype • Tamil Voice & Assisted Marketplace',
    heroTitle: 'Direct Farm-to-Buyer Connections, Powered by Tamil Voice & Transparent Prices',
    heroDesc:
      'FarmLink empowers farmers to list produce using Tamil voice commands or a village digital assistant, understand fair market prices with AI, and view transparent supply chain price observations—while respecting essential transport, storage, and distribution partners.',
    ctaEasySell: 'Easy Picture Sell (எளிதாக விற்க)',
    ctaVoice: 'Try Tamil Voice Assistant',
    ctaMarketplace: 'Explore Marketplace',
    innovationsTitle: 'Four Core Innovations',
    innovationsSubtitle:
      'Designed for accessibility, fair price discovery, and clear supply-chain visibility.',
    demoMarketTitle: 'Sample Marketplace Listings (Demo Preview)',
    demoMarketSubtitle:
      'Preview cards below use clearly labeled demo data. Click Explore Marketplace above to browse live MySQL listings.',
    transparencyPreviewTitle: 'Supply Chain Price Transparency (Demo Preview)',
    transparencyPreviewSubtitle:
      'Compare farm-gate expected prices against market wholesale and retail observations. We label every observation as Verified, Estimated, or Unavailable and never present estimated spreads as actual intermediary profits.',
    rolesTitle: 'Five Role-Based Portals',
    rolesSubtitle:
      'Each user role receives dedicated workflows and permissions secured by Spring Security & JWT.',
  },
  ta: {
    brandSubtitle: 'தமிழ் குரல் வேளாண் சந்தை',
    navHome: 'முகப்பு',
    navMarketplace: 'சந்தை',
    navVoice: 'தமிழ் குரல்',
    navAssistant: 'கிராம உதவியாளர்',
    navPrices: 'AI விலை',
    navTransparency: 'விலை வெளிப்படைத்தன்மை',
    navLogin: 'உள்நுழைக / பதிவு',
    heroBadge: 'கல்வித் திட்டம் • தமிழ் குரல் & நேரடி வேளாண் சந்தை',
    heroTitle: 'தமிழ் குரல் மற்றும் வெளிப்படையான விலையுடன் நேரடி விவசாய சந்தை',
    heroDesc:
      'விவசாயிகள் தமிழ் குரல் கட்டளைகள் அல்லது கிராம டிஜிட்டல் உதவியாளர் மூலம் விளைபொருட்களைப் பட்டியலிடவும், AI உதவியுடன் சந்தை விலையை அறியவும், வெளிப்படையான விநியோகச் சங்கிலி விலைகளைப் பார்க்கவும் FarmLink உதவுகிறது.',
    ctaEasySell: 'படத்தைத் தொட்டு எளிதாக விற்க',
    ctaVoice: 'தமிழ் குரல் உதவியாளர்',
    ctaMarketplace: 'சந்தையைப் பார்க்க',
    innovationsTitle: 'நான்கு முக்கிய புதுமைகள்',
    innovationsSubtitle:
      'எளிய பயன்பாடு, நியாயமான விலை வழிகாட்டல் மற்றும் வெளிப்படையான விநியோகத் தகவல்களுக்காக உருவாக்கப்பட்டது.',
    demoMarketTitle: 'மாதிரி சந்தை பட்டியல்கள் (Demo)',
    demoMarketSubtitle:
      'கீழே உள்ளவை மாதிரி (Demo) அட்டைகள் மட்டுமே. நேரடி MySQL பட்டியல்களைப் பார்க்க "சந்தையைப் பார்க்க" என்பதைத் திறக்கவும்.',
    transparencyPreviewTitle: 'விநியோகச் சங்கிலி விலை வெளிப்படைத்தன்மை (மாதிரி)',
    transparencyPreviewSubtitle:
      'விவசாயி விலை, மொத்த விற்பனை மற்றும் சில்லறை விலைகளை ஒப்பிடுங்கள். ஒவ்வொரு விலையும் சரிபார்க்கப்பட்டதா அல்லது மதிப்பிடப்பட்டதா எனத் தெளிவாகக் காட்டப்படும்.',
    rolesTitle: 'ஐந்து பயனர் நிலைகள்',
    rolesSubtitle:
      'ஒவ்வொரு பயனருக்கும் பாதுகாப்பான தனிப்பயன் டாஷ்போர்டு (Spring Security & JWT).',
  },
};

/**
 * Provides English/Tamil UI translations across all pages without prop drilling.
 */
export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en');

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'ta' : 'en'));
  };

  const t = (key) => translations[lang]?.[key] ?? translations.en[key] ?? key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}
