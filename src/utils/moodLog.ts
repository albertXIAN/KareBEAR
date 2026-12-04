// Feelings log: what a child (or grown-up) reports about how recovery feels.
// Pure helpers so the grouping and summaries can be tested without React.

export type MoodKey = 'great' | 'okay' | 'meh' | 'sad' | 'hurting';

export type SymptomKey =
  | 'ouchie'
  | 'throat'
  | 'tummy'
  | 'hot'
  | 'sleepy'
  | 'itchy'
  | 'head'
  | 'cantSleep';

export interface MoodEntry {
  id: string;
  /** ISO timestamp. */
  at: string;
  mood: MoodKey;
  symptoms: SymptomKey[];
  /** 0 (no hurt) to 5 (worst hurt), only asked when something hurts. */
  hurt?: number;
  note?: string;
  by: 'child' | 'grown-up';
}

export interface MoodOption {
  key: MoodKey;
  emoji: string;
  /** Words a 5–8 year old would use. */
  childLabel: string;
  /** Plain words for the grown-up log. */
  parentLabel: string;
  /** Tailwind background for the face button and log chip. */
  tint: string;
  /** Higher is better; used for the weekly trend. */
  score: number;
}

export const MOOD_OPTIONS: MoodOption[] = [
  { key: 'great', emoji: '😄', childLabel: 'Super good', parentLabel: 'Great', tint: 'bg-mint', score: 5 },
  { key: 'okay', emoji: '🙂', childLabel: 'Okay', parentLabel: 'Okay', tint: 'bg-mint-soft', score: 4 },
  { key: 'meh', emoji: '😐', childLabel: 'So-so', parentLabel: 'So-so', tint: 'bg-butter', score: 3 },
  { key: 'sad', emoji: '😢', childLabel: 'Sad', parentLabel: 'Sad or upset', tint: 'bg-lilac', score: 2 },
  { key: 'hurting', emoji: '😣', childLabel: 'It hurts', parentLabel: 'In pain', tint: 'bg-coral', score: 1 },
];

export interface SymptomOption {
  key: SymptomKey;
  emoji: string;
  childLabel: string;
  parentLabel: string;
}

export const SYMPTOM_OPTIONS: SymptomOption[] = [
  { key: 'ouchie', emoji: '🩹', childLabel: 'My ouchie spot hurts', parentLabel: 'Pain at surgery site' },
  { key: 'throat', emoji: '🗣️', childLabel: 'My throat hurts', parentLabel: 'Sore throat' },
  { key: 'tummy', emoji: '🤢', childLabel: 'My tummy feels yucky', parentLabel: 'Nausea / tummy ache' },
  { key: 'head', emoji: '🤕', childLabel: 'My head hurts', parentLabel: 'Headache' },
  { key: 'hot', emoji: '🥵', childLabel: 'I feel hot', parentLabel: 'Feels hot / possible fever' },
  { key: 'itchy', emoji: '🐜', childLabel: "I'm itchy", parentLabel: 'Itchy' },
  { key: 'sleepy', emoji: '😴', childLabel: 'I feel sleepy', parentLabel: 'Very tired' },
  { key: 'cantSleep', emoji: '🌙', childLabel: "I can't sleep", parentLabel: 'Trouble sleeping' },
];

export const HURT_FACES = ['😊', '🙂', '😐', '😟', '😣', '😭'] as const;

const MOOD_KEYS = new Set<string>(MOOD_OPTIONS.map((m) => m.key));
const SYMPTOM_KEYS = new Set<string>(SYMPTOM_OPTIONS.map((s) => s.key));

export function moodOption(key: MoodKey): MoodOption {
  return MOOD_OPTIONS.find((m) => m.key === key) ?? MOOD_OPTIONS[1];
}

export function symptomOption(key: SymptomKey): SymptomOption | undefined {
  return SYMPTOM_OPTIONS.find((s) => s.key === key);
}

/** Drops anything malformed that came back from localStorage. */
export function sanitizeMoodLog(raw: unknown): MoodEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (e): e is MoodEntry =>
        !!e &&
        typeof e.id === 'string' &&
        typeof e.at === 'string' &&
        !Number.isNaN(Date.parse(e.at)) &&
        MOOD_KEYS.has(e.mood)
    )
    .map((e): MoodEntry => ({
      id: e.id,
      at: e.at,
      mood: e.mood,
      symptoms: Array.isArray(e.symptoms) ? e.symptoms.filter((s) => SYMPTOM_KEYS.has(s)) : [],
      hurt: typeof e.hurt === 'number' ? Math.max(0, Math.min(5, Math.round(e.hurt))) : undefined,
      note: typeof e.note === 'string' && e.note.trim() ? e.note.trim().slice(0, 500) : undefined,
      by: e.by === 'grown-up' ? 'grown-up' : 'child',
    }))
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

export function createMoodEntry(
  input: Omit<MoodEntry, 'id' | 'at'>,
  now: Date = new Date()
): MoodEntry {
  const symptoms = Array.from(new Set(input.symptoms.filter((s) => SYMPTOM_KEYS.has(s))));
  const note = input.note?.trim();
  return {
    id: `mood-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    at: now.toISOString(),
    mood: input.mood,
    symptoms,
    hurt: input.hurt === undefined ? undefined : Math.max(0, Math.min(5, Math.round(input.hurt))),
    note: note ? note.slice(0, 500) : undefined,
    by: input.by,
  };
}

/** True when a grown-up should check in soon. */
export function needsGrownUpAttention(entry: Pick<MoodEntry, 'mood' | 'symptoms' | 'hurt'>): boolean {
  return (
    entry.mood === 'hurting' ||
    entry.mood === 'sad' ||
    (entry.hurt ?? 0) >= 3 ||
    entry.symptoms.includes('hot')
  );
}

function localDayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export interface MoodDay {
  /** Local date, YYYY-MM-DD. */
  key: string;
  label: string;
  entries: MoodEntry[];
}

/** Groups newest-first by local calendar day. */
export function groupMoodLogByDay(entries: MoodEntry[], now: Date = new Date()): MoodDay[] {
  const todayKey = localDayKey(now);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const yesterdayKey = localDayKey(yesterday);

  const days = new Map<string, MoodEntry[]>();
  for (const entry of [...entries].sort((a, b) => Date.parse(b.at) - Date.parse(a.at))) {
    const key = localDayKey(new Date(entry.at));
    const list = days.get(key) ?? [];
    list.push(entry);
    days.set(key, list);
  }

  return Array.from(days, ([key, list]) => {
    const label =
      key === todayKey
        ? 'Today'
        : key === yesterdayKey
        ? 'Yesterday'
        : new Date(list[0].at).toLocaleDateString(undefined, {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
          });
    return { key, label, entries: list };
  });
}

export interface MoodSummary {
  total: number;
  /** Check-ins per mood, in MOOD_OPTIONS order. */
  moodCounts: Array<{ option: MoodOption; count: number }>;
  /** Most reported first; only symptoms seen at least once. */
  topSymptoms: Array<{ option: SymptomOption; count: number }>;
  highestHurt: number | null;
  /** Average mood score, newer half minus older half. Positive = feeling better. */
  trend: 'better' | 'worse' | 'steady' | null;
  attentionCount: number;
}

export function summarizeMoodLog(
  entries: MoodEntry[],
  days = 7,
  now: Date = new Date()
): MoodSummary {
  const since = now.getTime() - days * 24 * 60 * 60 * 1000;
  const recent = entries
    .filter((e) => Date.parse(e.at) >= since && Date.parse(e.at) <= now.getTime())
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at));

  const moodCounts = MOOD_OPTIONS.map((option) => ({
    option,
    count: recent.filter((e) => e.mood === option.key).length,
  }));

  const symptomCounts = new Map<SymptomKey, number>();
  for (const e of recent) for (const s of e.symptoms) symptomCounts.set(s, (symptomCounts.get(s) ?? 0) + 1);
  const topSymptoms = SYMPTOM_OPTIONS.map((option) => ({ option, count: symptomCounts.get(option.key) ?? 0 }))
    .filter((s) => s.count > 0)
    .sort((a, b) => b.count - a.count);

  const hurts = recent.map((e) => e.hurt).filter((h): h is number => typeof h === 'number');

  let trend: MoodSummary['trend'] = null;
  if (recent.length >= 4) {
    const half = Math.floor(recent.length / 2);
    const avg = (list: MoodEntry[]) => list.reduce((sum, e) => sum + moodOption(e.mood).score, 0) / list.length;
    const diff = avg(recent.slice(recent.length - half)) - avg(recent.slice(0, half));
    trend = diff >= 0.5 ? 'better' : diff <= -0.5 ? 'worse' : 'steady';
  }

  return {
    total: recent.length,
    moodCounts,
    topSymptoms,
    highestHurt: hurts.length ? Math.max(...hurts) : null,
    trend,
    attentionCount: recent.filter(needsGrownUpAttention).length,
  };
}

export function formatEntryTime(entry: MoodEntry): string {
  return new Date(entry.at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}
