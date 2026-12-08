/**
 * Speech-to-Text (STT) Provider Interface & Browser Web Speech Implementation (`ta-IN`).
 * Keeping speech recognition behind a provider abstraction allows FarmLink to swap in
 * external STT services (e.g., Whisper, Google Cloud Speech, Azure) later without UI rewrites.
 */

export class BrowserWebSpeechProvider {
  constructor() {
    this.recognition = null;
  }

  get name() {
    return 'Browser Web Speech API (ta-IN)';
  }

  isSupported() {
    if (typeof window === 'undefined') return false;
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  startListening({ lang = 'ta-IN', onResult, onError, onEnd }) {
    if (!this.isSupported()) {
      onError?.('Browser speech recognition is not supported here. Please use the Tamil text input below.');
      return false;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.stopListening();

    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      let transcript = '';
      let isFinal = false;
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          isFinal = true;
        }
      }
      onResult?.(transcript.trim(), isFinal);
    };

    recognition.onerror = (event) => {
      const errorMessages = {
        'not-allowed': 'Microphone permission denied. Please allow mic access or use text input.',
        'no-speech': 'No speech detected. Please speak clearly or type your Tamil command.',
        network: 'Speech recognition requires an internet connection in this browser. You can use text fallback anytime.',
      };
      onError?.(errorMessages[event.error] || `Speech error (${event.error}). Use text fallback below.`);
    };

    recognition.onend = () => {
      this.recognition = null;
      onEnd?.();
    };

    this.recognition = recognition;
    recognition.start();
    return true;
  }

  stopListening() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // Ignore stop errors if recognition already ended
      }
      this.recognition = null;
    }
  }
}

export function createSpeechProvider() {
  return new BrowserWebSpeechProvider();
}

export function isTamilTtsSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakTamil(text, { lang = 'ta-IN', onStart, onEnd } = {}) {
  if (!isTamilTtsSupported() || !text) {
    return false;
  }
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.95;

  const voices = window.speechSynthesis.getVoices();
  const tamilVoice = voices.find((v) => v.lang?.toLowerCase().startsWith('ta'));
  if (tamilVoice) {
    utterance.voice = tamilVoice;
  }

  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking() {
  if (isTamilTtsSupported()) {
    window.speechSynthesis.cancel();
  }
}
