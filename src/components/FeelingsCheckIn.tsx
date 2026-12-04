import React, { useEffect, useState } from 'react';
import { Volume2, ArrowLeft, Check } from 'lucide-react';
import { useCareStore } from '../context/CareStoreContext.tsx';
import { BearBadge } from './BearArt.tsx';
import { MoodFace, HurtFace, HURT_LEVELS } from './SimpleFace.tsx';
import {
  MOOD_OPTIONS,
  MoodKey,
  SYMPTOM_OPTIONS,
  SymptomKey,
  formatEntryTime,
  moodOption,
  needsGrownUpAttention,
} from '../utils/moodLog.ts';

type Step = 'mood' | 'body' | 'done';

function speak(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const line = new SpeechSynthesisUtterance(text);
  line.rate = 0.9;
  window.speechSynthesis.speak(line);
}

const HearButton: React.FC<{ text: string }> = ({ text }) => (
  <button
    type="button"
    onClick={() => speak(text)}
    className="shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-full bg-periwinkle-soft border border-periwinkle text-ink hover:bg-periwinkle cursor-pointer"
    aria-label="Read this out loud"
  >
    <Volume2 className="w-5 h-5" aria-hidden="true" />
  </button>
);

/** Child-facing "How do you feel?" check-in. Each answer is saved to the grown-up's log book. */
export const FeelingsCheckIn: React.FC = () => {
  const store = useCareStore();
  const bear = store.companionName;
  const [step, setStep] = useState<Step>('mood');
  const [mood, setMood] = useState<MoodKey | null>(null);
  const [symptoms, setSymptoms] = useState<SymptomKey[]>([]);
  const [hurt, setHurt] = useState<number | null>(null);
  const [needsHelp, setNeedsHelp] = useState(false);

  useEffect(() => () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  }, []);

  const last = store.moodLog[0];
  const askHurt = mood === 'hurting' || symptoms.some((s) => s === 'ouchie' || s === 'throat' || s === 'head' || s === 'tummy');

  const moodQuestion = `How do you feel right now? Tap a face.`;
  const bodyQuestion = `Does anything in your body feel yucky? Tap all that are true.`;
  const hurtQuestion = `How big is the hurt?`;

  const reset = () => {
    setStep('mood');
    setMood(null);
    setSymptoms([]);
    setHurt(null);
  };

  const pickMood = (key: MoodKey) => {
    setMood(key);
    setStep('body');
  };

  const toggleSymptom = (key: SymptomKey) =>
    setSymptoms((prev) => (prev.includes(key) ? prev.filter((s) => s !== key) : [...prev, key]));

  const save = () => {
    if (!mood) return;
    const entry = store.addMoodEntry({
      mood,
      symptoms,
      hurt: askHurt && hurt !== null ? hurt : undefined,
      by: 'child',
    });
    const help = needsGrownUpAttention(entry);
    setNeedsHelp(help);
    setStep('done');
    speak(
      help
        ? `Thank you for telling me. Let's tell your grown-up too, so they can help.`
        : `Thank you! I put it in our log book.`
    );
  };

  return (
    <section
      aria-labelledby="feelings-title"
      className="rounded-3xl bg-white p-5 border-2 border-lilac shadow-2xs space-y-4"
    >
      {step === 'mood' && (
        <>
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <p className="text-xs font-extrabold uppercase tracking-wider text-coral-ink">Feelings check-in</p>
              <h3 id="feelings-title" className="text-xl font-extrabold text-ink mt-0.5">
                How do you feel right now?
              </h3>
              <p className="text-sm font-medium text-ink-soft">Tap a face. {bear} wants to know!</p>
            </div>
            <HearButton text={moodQuestion} />
          </div>

          <div role="group" aria-label="How do you feel?" className="grid grid-cols-5 gap-2">
            {MOOD_OPTIONS.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => pickMood(m.key)}
                className={`${m.tint} rounded-2xl min-h-20 px-1 py-2 flex flex-col items-center justify-center gap-1 border-2 border-transparent hover:border-periwinkle-deep focus-visible:outline-3 focus-visible:outline-ink transition cursor-pointer`}
              >
                <MoodFace mood={m.key} size={44} />
                <span className="text-[11px] sm:text-xs font-bold text-ink leading-tight text-center">{m.childLabel}</span>
              </button>
            ))}
          </div>

          {last && (
            <p className="text-xs font-semibold text-ink-soft">
              <MoodFace mood={last.mood} size={20} className="inline-block align-middle mr-1" />
              Last time ({formatEntryTime(last)}): {moodOption(last.mood).childLabel}
            </p>
          )}
        </>
      )}

      {step === 'body' && mood && (
        <>
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={reset}
              className="shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-full bg-white border border-periwinkle text-ink cursor-pointer"
              aria-label="Back to faces"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="flex-1">
              <p className="text-xs font-extrabold uppercase tracking-wider text-coral-ink">
                <MoodFace mood={mood} size={18} className="inline-block align-text-bottom mr-1" />
                {moodOption(mood).childLabel}
              </p>
              <h3 id="feelings-title" className="text-xl font-extrabold text-ink mt-0.5">
                Does anything feel yucky?
              </h3>
              <p className="text-sm font-medium text-ink-soft">Tap all that are true.</p>
            </div>
            <HearButton text={bodyQuestion} />
          </div>

          <div role="group" aria-label="Body feelings" className="grid grid-cols-2 gap-2">
            {SYMPTOM_OPTIONS.map((s) => {
              const on = symptoms.includes(s.key);
              return (
                <button
                  key={s.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleSymptom(s.key)}
                  className={`min-h-14 rounded-2xl px-3 py-2 flex items-center gap-2 text-left border-2 transition cursor-pointer ${
                    on ? 'bg-lilac-soft border-periwinkle-deep' : 'bg-white border-periwinkle hover:bg-periwinkle-soft'
                  }`}
                >
                  <span className="text-2xl" aria-hidden="true">{s.emoji}</span>
                  <span className="flex-1 text-sm font-bold text-ink leading-snug">{s.childLabel}</span>
                  {on && <Check className="w-4 h-4 text-ink shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          {askHurt && (
            <div className="rounded-2xl bg-coral-soft border border-coral p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p id="hurt-label" className="text-base font-extrabold text-ink">{hurtQuestion}</p>
                <HearButton text={`${hurtQuestion} Tap a face. The first face means no hurt. The last face means the biggest hurt.`} />
              </div>
              <div role="radiogroup" aria-labelledby="hurt-label" className="grid grid-cols-6 gap-1.5">
                {HURT_LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    role="radio"
                    aria-checked={hurt === level}
                    aria-label={level === 0 ? 'No hurt' : level === 5 ? 'Biggest hurt' : `Hurt level ${level} of 5`}
                    onClick={() => setHurt(level)}
                    className={`min-h-12 rounded-xl flex items-center justify-center border-2 transition cursor-pointer ${
                      hurt === level ? 'bg-white border-ink' : 'bg-white/70 border-transparent hover:border-coral'
                    }`}
                  >
                    <HurtFace level={level} size={34} />
                  </button>
                ))}
              </div>
              <div className="flex justify-between text-[11px] font-bold text-coral-ink">
                <span>No hurt</span>
                <span>Biggest hurt</span>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={save}
            className="w-full min-h-14 rounded-2xl bg-periwinkle px-4 py-3 text-lg font-bold text-ink hover:bg-periwinkle-strong cursor-pointer"
          >
            {symptoms.length === 0 ? `Nothing else. Tell ${bear}!` : `Tell ${bear}`}
          </button>
        </>
      )}

      {step === 'done' && (
        <div className="flex flex-col items-center text-center gap-3" aria-live="polite">
          <BearBadge size={96} />
          <h3 id="feelings-title" className="text-xl font-extrabold text-ink">
            {needsHelp ? 'Thank you for telling me 💜' : 'Thank you! 📒'}
          </h3>
          <p className="text-base font-medium text-ink">
            {needsHelp
              ? "Let's tell your grown-up too, so they can help you feel better."
              : `${bear} put it in your log book. You can tell ${bear} again any time.`}
          </p>
          <button
            type="button"
            onClick={reset}
            className="min-h-12 rounded-2xl bg-white border border-periwinkle px-5 py-2.5 text-base font-bold text-ink hover:bg-periwinkle-soft cursor-pointer"
          >
            Done
          </button>
        </div>
      )}
    </section>
  );
};
