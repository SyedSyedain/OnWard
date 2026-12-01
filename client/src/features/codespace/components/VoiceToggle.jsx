import { Volume2, VolumeX } from 'lucide-react';
import { setAuto, useVoiceSettings } from '../voice.js';

/** Speaks new replies by themselves. Only there when the server has voices. */
export default function VoiceToggle() {
  const { available, auto } = useVoiceSettings();
  if (!available) return null;
  const Icon = auto ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      onClick={() => setAuto(!auto)}
      aria-pressed={auto}
      title={auto ? 'New replies are spoken' : 'Speak new replies'}
      aria-label={auto ? 'Voice on' : 'Voice off'}
      className={`ml-auto flex h-9 min-w-9 shrink-0 items-center justify-center gap-1.5 rounded-full border px-2.5 font-ui text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
        auto ? 'border-accent bg-accent text-ink' : 'border-ink-3 text-paper-3 hover:border-faint hover:text-paper-2'
      }`}
    >
      <Icon className="size-3.5" aria-hidden />
      <span className="hidden @min-[22rem]:inline">{auto ? 'Voice on' : 'Voice off'}</span>
    </button>
  );
}
