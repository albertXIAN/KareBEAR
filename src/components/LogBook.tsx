import React, { useMemo, useState } from 'react';
import { Printer, Plus, Trash2, X, TrendingUp, TrendingDown, Minus, Lock } from 'lucide-react';
import { useCareStore } from '../context/CareStoreContext.tsx';
import { MoodFace, HurtFace, HURT_LEVELS } from './SimpleFace.tsx';
import {
  MOOD_OPTIONS,
  MoodEntry,
  MoodKey,
  SYMPTOM_OPTIONS,
  SymptomKey,
  formatEntryTime,
  groupMoodLogByDay,
  moodOption,
  needsGrownUpAttention,
  summarizeMoodLog,
  symptomOption,
} from '../utils/moodLog.ts';

const TREND_COPY = {
  better: { Icon: TrendingUp, text: 'Feeling better than earlier in the week' },
  worse: { Icon: TrendingDown, text: 'Feeling worse than earlier in the week' },
  steady: { Icon: Minus, text: 'About the same all week' },
} as const;

/** Lined-paper page with spiral holes. Purely decorative wrapper. */
const NotebookPage: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`logbook-page relative rounded-3xl border border-butter shadow-[0_6px_18px_rgb(43_51_64_/_0.10)] pl-11 pr-5 py-5 ${className}`}>
    <div className="absolute left-3 top-6 bottom-6 flex flex-col justify-between print:hidden" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <span key={i} className="block w-4 h-4 rounded-full bg-periwinkle-soft border-2 border-periwinkle" />
      ))}
    </div>
    {children}
  </div>
);

const EntryRow: React.FC<{ entry: MoodEntry; childName: string; onDelete: () => void }> = ({ entry, childName, onDelete }) => {
  const m = moodOption(entry.mood);
  const flagged = needsGrownUpAttention(entry);
  return (
    <li className="py-3 flex items-start gap-3 break-inside-avoid">
      <span
        className="shrink-0 w-12 h-12 flex items-center justify-center"
        aria-hidden="true"
      >
        <MoodFace mood={entry.mood} size={44} />
      </span>
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-sm font-extrabold text-ink">{formatEntryTime(entry)}</span>
          <span className="text-sm font-bold text-ink">{m.parentLabel}</span>
          {typeof entry.hurt === 'number' && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-coral-ink">
              <HurtFace level={entry.hurt} size={16} />
              Hurt {entry.hurt}/5
            </span>
          )}
          {flagged && (
            <span className="rounded-full bg-coral-soft border border-coral px-2 py-0.5 text-[11px] font-bold text-coral-ink">
              Check in
            </span>
          )}
        </div>
        {entry.symptoms.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Symptoms">
            {entry.symptoms.map((s) => {
              const opt = symptomOption(s);
              return opt ? (
                <li key={s} className="rounded-full bg-white border border-periwinkle px-2 py-0.5 text-xs font-semibold text-ink">
                  <span aria-hidden="true">{opt.emoji} </span>
                  {opt.parentLabel}
                </li>
              ) : null;
            })}
          </ul>
        )}
        {entry.note && <p className="text-sm font-medium text-ink italic">“{entry.note}”</p>}
        <p className="text-[11px] font-semibold text-ink-soft">
          {entry.by === 'child' ? `Told by ${childName}` : 'Grown-up note'}
        </p>
      </div>
      <button
        type="button"
        onClick={onDelete}
        className="shrink-0 p-2 rounded-full text-ink-soft hover:bg-coral-soft hover:text-coral-ink cursor-pointer print:hidden"
        aria-label={`Delete ${m.parentLabel} entry from ${formatEntryTime(entry)}`}
      >
        <Trash2 className="w-4 h-4" aria-hidden="true" />
      </button>
    </li>
  );
};

const AddNoteForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const store = useCareStore();
  const [mood, setMood] = useState<MoodKey>('okay');
  const [symptoms, setSymptoms] = useState<SymptomKey[]>([]);
  const [hurt, setHurt] = useState<number | null>(null);
  const [note, setNote] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    store.addMoodEntry({ mood, symptoms, hurt: hurt ?? undefined, note, by: 'grown-up' });
    onClose();
  };

  return (
    <form onSubmit={submit} className="rounded-3xl bg-white border border-periwinkle p-5 space-y-4 print:hidden">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-extrabold text-ink">Add a grown-up note</h3>
        <button type="button" onClick={onClose} className="p-1.5 rounded-full text-ink-soft hover:bg-periwinkle-soft cursor-pointer" aria-label="Close">
          <X className="w-4 h-4" />
        </button>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-xs font-bold text-ink-soft mb-1">How is {store.childName || 'your child'} doing?</legend>
        <div className="flex flex-wrap gap-2">
          {MOOD_OPTIONS.map((m) => (
            <button
              key={m.key}
              type="button"
              aria-pressed={mood === m.key}
              onClick={() => setMood(m.key)}
              className={`rounded-full px-3 py-1.5 text-sm font-bold text-ink border-2 cursor-pointer ${
                mood === m.key ? `${m.tint} border-periwinkle-deep` : 'bg-white border-periwinkle'
              }`}
            >
              <MoodFace mood={m.key} size={20} className="inline-block align-middle mr-1" />
              {m.parentLabel}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-xs font-bold text-ink-soft mb-1">Symptoms you noticed</legend>
        <div className="flex flex-wrap gap-2">
          {SYMPTOM_OPTIONS.map((s) => {
            const on = symptoms.includes(s.key);
            return (
              <button
                key={s.key}
                type="button"
                aria-pressed={on}
                onClick={() => setSymptoms((prev) => (on ? prev.filter((x) => x !== s.key) : [...prev, s.key]))}
                className={`rounded-full px-3 py-1.5 text-xs font-bold text-ink border cursor-pointer ${
                  on ? 'bg-lilac-soft border-periwinkle-deep' : 'bg-white border-periwinkle'
                }`}
              >
                <span aria-hidden="true">{s.emoji} </span>
                {s.parentLabel}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-xs font-bold text-ink-soft mb-1">Pain level (optional)</legend>
        <div className="flex gap-1.5">
          {HURT_LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              aria-pressed={hurt === level}
              aria-label={`Pain ${level} of 5`}
              onClick={() => setHurt(hurt === level ? null : level)}
              className={`flex-1 min-h-11 rounded-xl py-1 flex flex-col items-center border-2 cursor-pointer ${
                hurt === level ? 'bg-coral-soft border-coral-ink' : 'bg-white border-periwinkle'
              }`}
            >
              <HurtFace level={level} size={26} />
              <span className="block text-[10px] font-bold text-ink-soft">{level}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block space-y-1">
        <span className="text-xs font-bold text-ink-soft">Note (e.g., temperature, medicine given, questions for the doctor)</span>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          maxLength={500}
          className="w-full rounded-2xl bg-periwinkle-soft p-3 text-sm font-medium text-ink border border-periwinkle focus:outline-none focus:ring-2 focus:ring-ink"
        />
      </label>

      <button type="submit" className="w-full rounded-2xl bg-periwinkle py-3 text-sm font-bold text-ink hover:bg-periwinkle-strong cursor-pointer">
        Save to log book
      </button>
    </form>
  );
};

export const LogBookView: React.FC = () => {
  const store = useCareStore();
  const childName = store.childName || 'Your child';
  const [adding, setAdding] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const days = useMemo(() => groupMoodLogByDay(store.moodLog), [store.moodLog]);
  const summary = useMemo(() => summarizeMoodLog(store.moodLog, 7), [store.moodLog]);
  const maxCount = Math.max(1, ...summary.moodCounts.map((m) => m.count));
  const trend = summary.trend ? TREND_COPY[summary.trend] : null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-5 space-y-5 logbook-print-root">
      <div className="readable-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-ink">
            <span aria-hidden="true">📒 </span>
            {childName}'s Log Book
          </h2>
          <p className="text-sm font-medium text-ink">
            How {childName} has been feeling, in their own words. Bring it to appointments.
          </p>
          <p className="hidden print:block text-xs font-medium text-ink-soft mt-1">
            {store.recoveryFocus} recovery • Printed {new Date().toLocaleDateString()}
          </p>
        </div>
        <div className="flex gap-2 print:hidden">
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-white border border-periwinkle px-3.5 py-2.5 text-xs font-bold text-ink hover:bg-periwinkle-soft cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add note
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            disabled={store.moodLog.length === 0}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-periwinkle px-3.5 py-2.5 text-xs font-bold text-ink hover:bg-periwinkle-strong disabled:opacity-40 cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            Print for visit
          </button>
        </div>
      </div>

      {adding && <AddNoteForm onClose={() => setAdding(false)} />}

      {/* This week at a glance */}
      <NotebookPage>
        <span className="washi-tape absolute -top-3 left-1/2 -translate-x-1/2 rotate-[-2deg] rounded-sm bg-lilac/90 px-5 py-1 text-xs font-extrabold text-ink shadow-xs">
          Last 7 days
        </span>
        {summary.total === 0 ? (
          <p className="text-sm font-medium text-ink py-2">
            No check-ins yet this week. {childName} can tap a face on the <strong>Play</strong> screen any time, or you can add a note.
          </p>
        ) : (
          <div className="space-y-4 pt-1">
            <div>
              <p className="text-sm font-extrabold text-ink">
                {summary.total} check-in{summary.total === 1 ? '' : 's'}
                {summary.attentionCount > 0 && (
                  <span className="text-coral-ink"> • {summary.attentionCount} flagged to check in</span>
                )}
              </p>
              {trend && (
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold text-ink-soft">
                  <trend.Icon className="w-4 h-4" aria-hidden="true" />
                  {trend.text}
                </p>
              )}
            </div>

            <ul className="space-y-1.5" aria-label="Moods this week">
              {summary.moodCounts.map(({ option, count }) => (
                <li key={option.key} className="flex items-center gap-2">
                  <MoodFace mood={option.key} size={24} className="shrink-0" />
                  <span className="w-24 text-xs font-bold text-ink">{option.parentLabel}</span>
                  <span className="flex-1 h-3 rounded-full bg-white/70 border border-butter overflow-hidden" aria-hidden="true">
                    <span className={`block h-full ${option.tint}`} style={{ width: `${(count / maxCount) * 100}%` }} />
                  </span>
                  <span className="w-6 text-right text-xs font-extrabold text-ink">{count}</span>
                </li>
              ))}
            </ul>

            {(summary.topSymptoms.length > 0 || summary.highestHurt !== null) && (
              <div className="grid sm:grid-cols-2 gap-3">
                {summary.topSymptoms.length > 0 && (
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-ink-soft mb-1">Most mentioned</p>
                    <ul className="text-sm font-semibold text-ink space-y-0.5">
                      {summary.topSymptoms.slice(0, 4).map(({ option, count }) => (
                        <li key={option.key}>
                          <span aria-hidden="true">{option.emoji} </span>
                          {option.parentLabel} <span className="text-ink-soft">×{count}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {summary.highestHurt !== null && (
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-ink-soft mb-1">Highest pain</p>
                    <p className="text-sm font-semibold text-ink">
                      <HurtFace level={summary.highestHurt} size={20} className="inline-block align-middle mr-1" />
                      {summary.highestHurt} out of 5
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </NotebookPage>

      {/* Day-by-day pages */}
      {days.map((day) => (
        <NotebookPage key={day.key} className="break-inside-avoid-page">
          <h3 className="text-base font-extrabold text-ink">
            {day.label}
            <span className="ml-2 text-xs font-bold text-ink-soft">
              {day.entries.length} entr{day.entries.length === 1 ? 'y' : 'ies'}
            </span>
          </h3>
          <ul className="divide-y divide-butter">
            {day.entries.map((entry) => (
              <EntryRow key={entry.id} entry={entry} childName={childName} onDelete={() => store.removeMoodEntry(entry.id)} />
            ))}
          </ul>
        </NotebookPage>
      ))}

      <div className="readable-surface flex flex-col sm:flex-row sm:items-center justify-between gap-2 print:hidden">
        <p className="inline-flex items-start gap-2 text-xs font-medium text-ink">
          <Lock className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          The log book is saved only in this browser on this device. It is not sent to KareBEAR or anyone else.
        </p>
        {store.moodLog.length > 0 &&
          (confirmClear ? (
            <span className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  store.clearMoodLog();
                  setConfirmClear(false);
                }}
                className="rounded-xl bg-coral px-3 py-1.5 text-xs font-bold text-ink cursor-pointer"
              >
                Yes, erase all
              </button>
              <button type="button" onClick={() => setConfirmClear(false)} className="rounded-xl border border-periwinkle px-3 py-1.5 text-xs font-bold text-ink cursor-pointer">
                Keep
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="shrink-0 text-xs font-bold text-coral-ink hover:underline cursor-pointer"
            >
              Erase log book
            </button>
          ))}
      </div>
    </div>
  );
};
