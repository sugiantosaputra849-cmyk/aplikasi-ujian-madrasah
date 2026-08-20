// Audio warning synthesizer using Web Speech API & Web Audio API synthesizer

export function playCheatingWarningSound(violationType: 1 | 2) {
  if (typeof window === 'undefined') return;

  // 1. Play synthesized alarm siren sound using Web Audio API
  try {
    const AudioContext = window.AudioContext || (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
    if (AudioContext) {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      
      if (violationType === 1) {
        // Warning 1: Double alert beep
        osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
        osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.3);
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.35);
        osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.65);
      } else {
        // Warning 2: Severe long alarm siren
        osc.frequency.setValueAtTime(1000, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(300, ctx.currentTime + 0.4);
        osc.frequency.linearRampToValueAtTime(1000, ctx.currentTime + 0.8);
        osc.frequency.linearRampToValueAtTime(300, ctx.currentTime + 1.2);
      }

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + (violationType === 1 ? 0.8 : 1.3));

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + (violationType === 1 ? 0.8 : 1.3));
    }
  } catch (err) {
    console.warn('AudioContext alert failed:', err);
  }

  // 2. Play speech message using SpeechSynthesis
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel(); // Stop any pending speech

    const textMessage =
      violationType === 1
        ? 'Anda terdeteksi menyontek!'
        : 'Akun anda telah diblokir, silahkan hubungi admin!';

    const utterance = new SpeechSynthesisUtterance(textMessage);
    utterance.lang = 'id-ID'; // Indonesian
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // Try finding Indonesian voice if available
    const voices = window.speechSynthesis.getVoices();
    const idVoice = voices.find((v) => v.lang.includes('id') || v.lang.includes('ID'));
    if (idVoice) {
      utterance.voice = idVoice;
    }

    window.speechSynthesis.speak(utterance);
  }
}
