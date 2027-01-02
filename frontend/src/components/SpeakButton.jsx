import { Volume2 } from 'lucide-react';
import { isTamilTtsSupported, speakTamil } from '../services/speechService';

/**
 * Accessible Tamil/English audio helper button for low-literacy farmers.
 * Reads any instruction, crop summary, or price aloud in Tamil (`ta-IN`).
 */
export default function SpeakButton({
  text,
  label = 'தமிழில் கேளுங்கள்',
  className = '',
  size = 'sm',
}) {
  if (!isTamilTtsSupported() || !text) {
    return null;
  }

  const sizeClasses =
    size === 'lg'
      ? 'px-4 py-2.5 text-sm gap-2 rounded-xl'
      : 'px-3 py-1.5 text-xs gap-1.5 rounded-lg';

  return (
    <button
      type="button"
      onClick={() => speakTamil(text, { lang: 'ta-IN' })}
      className={`inline-flex items-center border border-emerald-200 bg-emerald-50 font-semibold text-emerald-900 transition hover:bg-emerald-100 active:scale-[0.98] ${sizeClasses} ${className}`}
      title="Listen in Tamil"
    >
      <Volume2 className={size === 'lg' ? 'h-4 w-4 shrink-0' : 'h-3.5 w-3.5 shrink-0'} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
