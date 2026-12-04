import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  createMoodEntry,
  groupMoodLogByDay,
  needsGrownUpAttention,
  sanitizeMoodLog,
  summarizeMoodLog,
  type MoodEntry,
} from './moodLog.ts';

const at = (iso: string, mood: MoodEntry['mood'], extra: Partial<MoodEntry> = {}): MoodEntry => ({
  id: `id-${iso}`,
  at: new Date(iso).toISOString(),
  mood,
  symptoms: [],
  by: 'child',
  ...extra,
});

describe('createMoodEntry', () => {
  test('dedupes symptoms, clamps hurt and trims the note', () => {
    const entry = createMoodEntry(
      { mood: 'hurting', symptoms: ['throat', 'throat', 'bogus' as never], hurt: 9, note: '  sore  ', by: 'child' },
      new Date('2026-12-04T09:00:00')
    );
    assert.deepEqual(entry.symptoms, ['throat']);
    assert.equal(entry.hurt, 5);
    assert.equal(entry.note, 'sore');
    assert.equal(entry.at, new Date('2026-12-04T09:00:00').toISOString());
  });

  test('drops an empty note', () => {
    const entry = createMoodEntry({ mood: 'okay', symptoms: [], note: '   ', by: 'grown-up' });
    assert.equal(entry.note, undefined);
  });
});

describe('sanitizeMoodLog', () => {
  test('keeps valid entries newest first and drops broken ones', () => {
    const log = sanitizeMoodLog([
      at('2026-12-01T08:00:00', 'okay'),
      { id: 'x', at: 'not a date', mood: 'okay' },
      { id: 'y', at: '2026-12-02T08:00:00', mood: 'angry' },
      null,
      at('2026-12-03T08:00:00', 'great', { symptoms: ['tummy', 'nope' as never] }),
    ]);
    assert.equal(log.length, 2);
    assert.equal(log[0].mood, 'great');
    assert.deepEqual(log[0].symptoms, ['tummy']);
  });

  test('returns an empty list for non-arrays', () => {
    assert.deepEqual(sanitizeMoodLog(undefined), []);
    assert.deepEqual(sanitizeMoodLog({}), []);
  });
});

describe('needsGrownUpAttention', () => {
  test('flags pain, sadness, high hurt and feeling hot', () => {
    assert.equal(needsGrownUpAttention({ mood: 'hurting', symptoms: [] }), true);
    assert.equal(needsGrownUpAttention({ mood: 'sad', symptoms: [] }), true);
    assert.equal(needsGrownUpAttention({ mood: 'okay', symptoms: [], hurt: 3 }), true);
    assert.equal(needsGrownUpAttention({ mood: 'okay', symptoms: ['hot'] }), true);
    assert.equal(needsGrownUpAttention({ mood: 'great', symptoms: ['sleepy'], hurt: 1 }), false);
  });
});

describe('groupMoodLogByDay', () => {
  test('labels today and yesterday and keeps newest first', () => {
    const now = new Date('2026-12-04T18:00:00');
    const days = groupMoodLogByDay(
      [
        at('2026-12-03T09:00:00', 'meh'),
        at('2026-12-04T08:00:00', 'okay'),
        at('2026-12-04T12:00:00', 'great'),
        at('2026-12-01T12:00:00', 'sad'),
      ],
      now
    );
    assert.deepEqual(days.map((d) => d.label.split(',')[0]).slice(0, 2), ['Today', 'Yesterday']);
    assert.equal(days[0].entries[0].mood, 'great');
    assert.equal(days.length, 3);
  });
});

describe('summarizeMoodLog', () => {
  const now = new Date('2026-12-07T20:00:00');

  test('counts moods and symptoms in the window only', () => {
    const summary = summarizeMoodLog(
      [
        at('2026-11-20T09:00:00', 'hurting', { symptoms: ['throat'] }),
        at('2026-12-05T09:00:00', 'hurting', { symptoms: ['throat', 'hot'], hurt: 4 }),
        at('2026-12-06T09:00:00', 'meh', { symptoms: ['throat'], hurt: 2 }),
      ],
      7,
      now
    );
    assert.equal(summary.total, 2);
    assert.equal(summary.topSymptoms[0].option.key, 'throat');
    assert.equal(summary.topSymptoms[0].count, 2);
    assert.equal(summary.highestHurt, 4);
    assert.equal(summary.attentionCount, 1);
    assert.equal(summary.trend, null);
  });

  test('reports a better trend when later check-ins are happier', () => {
    const summary = summarizeMoodLog(
      [
        at('2026-12-02T09:00:00', 'hurting'),
        at('2026-12-03T09:00:00', 'sad'),
        at('2026-12-06T09:00:00', 'okay'),
        at('2026-12-07T09:00:00', 'great'),
      ],
      7,
      now
    );
    assert.equal(summary.trend, 'better');
  });
});
