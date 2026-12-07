import React, { useState } from 'react';
import { useCareStore } from '../context/CareStoreContext.tsx';
import {
  Dose,
  DraftInstruction,
  SAMPLE_VISIT_TRANSCRIPT,
  THEME,
} from '../utils/careStoreLogic.ts';
import { BearBadge, EmmaAvatar, NameBearButton } from './BearArt.tsx';
import {
  Heart,
  Stethoscope,
  Users,
  CheckCircle2,
  Clock,
  Droplets,
  Star,
  Plus,
  Mic,
  Square,
  Sparkles,
  Trash2,
  Pencil,
  Check,
  X,
  PhoneCall,
  AlertTriangle,
  ShieldCheck,
  BookOpen,
  Compass,
  Lock,
} from 'lucide-react';

export const KareHeader: React.FC<{
  onOpenHelp: () => void;
  onOpenProfile: () => void;
}> = ({ onOpenHelp, onOpenProfile }) => {
  const store = useCareStore();

  return (
    <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-periwinkle bg-periwinkle-soft">
      <div className="flex items-start gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-xl bg-mint-soft flex items-center justify-center text-ink shrink-0 mt-0.5">
          <Heart className="w-4 h-4 fill-current" />
        </div>
        <div className="min-w-0">
          <div className="text-lg font-extrabold leading-tight text-ink">
            Kare<span className="text-coral-ink">BEAR</span>
          </div>
          <div className="mt-0.5 inline-flex items-center gap-1.5 rounded-full bg-mint-soft border border-periwinkle px-2.5 py-0.5 text-[11px] font-semibold text-ink max-w-full truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-periwinkle shrink-0" />
            <span className="truncate">{store.childSummary}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => store.setChildModeUnlocked(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-ink border border-periwinkle hover:bg-mint-soft transition cursor-pointer"
          aria-label="Open child's view"
        >
          <Users className="w-4 h-4" />
          <span className="hidden sm:inline">Child's View</span>
        </button>

        <button
          type="button"
          onClick={onOpenHelp}
          className="w-10 h-10 rounded-full bg-white border border-periwinkle flex items-center justify-center text-ink hover:bg-mint-soft transition cursor-pointer"
          aria-label="Care team help"
          title="Care team help"
        >
          <Stethoscope className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onOpenProfile}
          className="rounded-full bg-white p-0.5 border border-periwinkle hover:border-periwinkle-deep transition cursor-pointer"
          aria-label={`${store.childName || 'Child'}'s profile`}
          title="Profile & Setup"
        >
          <EmmaAvatar size={36} />
        </button>
      </div>
    </header>
  );
};

function getDoseEmoji(dose: Dose): string {
  const text = `${dose.name} ${dose.detail}`.toLowerCase();
  if (text.includes('popsicle') || text.includes('treat')) return '🍧';
  if (text.includes('sip') || text.includes('water') || text.includes('drink')) return '💧';
  if (text.includes('rest') || text.includes('sleep') || text.includes('pillow')) return '🌙';
  if (text.includes('cast') || text.includes('dry')) return '🩹';
  if (
    text.includes('medicine') ||
    text.includes('antibiotic') ||
    text.includes('dose') ||
    dose.amount
  )
    return '💊';
  return '🫶';
}

export const ScheduleView: React.FC<{
  onOpenCareTab: () => void;
}> = ({ onOpenCareTab }) => {
  const store = useCareStore();
  const weekDays = [
    { d: 'M', n: '12', state: 'done' },
    { d: 'T', n: '13', state: 'done' },
    { d: 'W', n: '14', state: 'today' },
    { d: 'T', n: '15', state: 'up' },
    { d: 'F', n: '16', state: 'up' },
    { d: 'S', n: '17', state: 'up' },
    { d: 'S', n: '18', state: 'up' },
  ];

  const hero = store.heroDose;

  return (
    <div className="max-w-5xl mx-auto px-4 py-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
      {/* Companion Status Column */}
      <div className="md:col-span-5 rounded-3xl bg-white p-6 border border-periwinkle shadow-2xs flex flex-col items-center text-center space-y-3">
        <BearBadge size={156} showsStatus />
        <h2
          className="text-2xl font-extrabold"
          style={{ color: store.bearMood.color }}
        >
          {store.bearMood.title}
        </h2>
        <p className="text-sm font-medium text-ink-soft">{store.bearMood.detail}</p>
        <NameBearButton />
        <div className="w-full pt-2 border-t border-periwinkle-soft flex items-center justify-around text-center">
          <div>
            <p className="text-xl font-extrabold text-ink">{store.stars} ⭐</p>
            <p className="text-xs font-semibold text-ink-soft">Stars earned</p>
          </div>
          <div>
            <p className="text-xl font-extrabold text-ink">
              {store.cups}/{store.maxCups} 💧
            </p>
            <p className="text-xs font-semibold text-ink-soft">Water cups</p>
          </div>
        </div>
      </div>

      {/* Schedule Column */}
      <div className="md:col-span-7 space-y-4">
        {/* Week Strip */}
        <div className="grid grid-cols-7 gap-1.5">
          {weekDays.map((item, idx) => {
            const isToday = item.state === 'today';
            const isDone = item.state === 'done';
            return (
              <div
                key={idx}
                className={`rounded-2xl py-2.5 flex flex-col items-center justify-center border ${
                  isToday
                    ? 'bg-periwinkle text-ink border-periwinkle'
                    : isDone
                    ? 'bg-mint-soft text-ink border-periwinkle'
                    : 'bg-white text-ink-soft border-periwinkle'
                }`}
              >
                <span className="text-[11px] font-bold opacity-85">{item.d}</span>
                <span className="text-sm font-extrabold">{item.n}</span>
              </div>
            );
          })}
        </div>

        {/* Hero Due Card */}
        {store.doses.length === 0 ? (
          <div className="rounded-3xl bg-white p-5 border border-periwinkle space-y-3">
            <h3 className="text-lg font-extrabold text-ink">No care steps yet</h3>
            <p className="text-sm font-medium text-ink-soft">
              Write a care step or record a care conversation in the Care &amp; Help tab to build today's schedule.
            </p>
            <button
              type="button"
              onClick={onOpenCareTab}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-periwinkle px-4 py-2.5 text-xs font-bold text-ink cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add care steps</span>
            </button>
          </div>
        ) : hero ? (
          <div className="rounded-3xl bg-white p-5 border-2 border-coral shadow-2xs space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-coral-soft px-2.5 py-1 text-xs font-bold text-coral-ink">
                  <span className="w-2 h-2 rounded-full bg-coral" />
                  <span>
                    {store.snoozed
                      ? 'Snoozed 10 minutes'
                      : hero.time
                      ? `Due now • ${hero.time}`
                      : 'Next care step'}
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-ink pt-1">{hero.name}</h3>
                <p className="text-sm font-medium text-ink-soft">
                  {hero.amount ? `${hero.amount} • ${hero.detail}` : hero.detail}
                </p>
              </div>
              <span className="text-3xl">{getDoseEmoji(hero)}</span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={store.tookMedicine}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-periwinkle py-3.5 px-4 text-sm font-bold text-ink hover:bg-periwinkle-strong transition cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark as Taken (+2 ⭐)</span>
              </button>
              <button
                type="button"
                onClick={store.snoozeDose}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-white py-3.5 px-4 text-sm font-bold text-ink-soft border border-periwinkle hover:bg-periwinkle-soft transition cursor-pointer"
              >
                <Clock className="w-4 h-4" />
                <span>{store.snoozed ? 'Snoozed' : 'Snooze 10 mins'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-mint-soft p-4 border border-periwinkle flex items-center justify-center gap-2 text-sm font-bold text-ink">
            <span>⭐</span>
            <span>Every care step for today is done!</span>
          </div>
        )}

        {/* Today's Schedule List */}
        {store.doses.length > 0 && (
          <div className="space-y-2.5">
            <div className="readable-surface flex items-center justify-between">
              <h3 className="text-base font-extrabold text-ink">Today's Schedule</h3>
              <button
                type="button"
                onClick={onOpenCareTab}
                className="text-xs font-bold text-ink hover:underline cursor-pointer"
              >
                Edit steps
              </button>
            </div>

            <div className="space-y-2.5">
              {store.doses.map((dose) => {
                const isDue = dose.status === 'due';
                const isDone = dose.status === 'done';
                return (
                  <div
                    key={dose.id}
                    className={`rounded-2xl bg-white p-3.5 border flex items-center gap-3 ${
                      isDue
                        ? 'border-2 border-coral'
                        : 'border-periwinkle'
                    }`}
                  >
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                        isDone
                          ? 'bg-mint-soft text-ink font-bold'
                          : isDue
                          ? 'bg-coral-soft'
                          : 'bg-periwinkle-soft'
                      }`}
                    >
                      {isDone ? '✓' : getDoseEmoji(dose)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-bold ${
                          isDone ? 'line-through text-ink-soft' : 'text-ink'
                        }`}
                      >
                        {dose.name}
                      </p>
                      <p className="text-xs font-medium text-ink-soft truncate">
                        {[dose.amount, dose.detail, dose.time]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                    </div>

                    {!isDone ? (
                      <button
                        type="button"
                        onClick={() => store.completeCareStep(dose.id)}
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                          isDue
                            ? 'bg-coral-soft text-coral-ink hover:bg-coral'
                            : 'bg-mint-soft text-ink hover:bg-mint'
                        }`}
                      >
                        {store.trailingLabelForDose(dose)}
                      </button>
                    ) : (
                      <span className="shrink-0 rounded-full bg-mint-soft px-3 py-1 text-xs font-bold text-ink">
                        Done
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const RewardsBearView: React.FC<{
  showsParentTools?: boolean;
}> = ({ showsParentTools = true }) => {
  const store = useCareStore();
  const remainingForPuppy = Math.max(0, store.puppyGoal - store.stars);
  const progressRatio = Math.min(1, store.stars / store.puppyGoal);

  const badges = [
    {
      id: 'helper',
      emoji: '🐧',
      name: 'Helper',
      unlocked: true,
      fill: THEME.tealSoft,
      border: THEME.swatchMint,
    },
    {
      id: 'story',
      emoji: '🦁',
      name: 'Story',
      unlocked: store.storyFinished || store.stars >= 10,
      fill: THEME.terraSoft,
      border: THEME.swatchCoral,
    },
    {
      id: 'steady',
      emoji: '💧',
      name: 'Sip Hero',
      unlocked: store.cups >= 5,
      fill: THEME.pinkSoft,
      border: THEME.swatchLilac,
    },
    {
      id: 'puppy',
      emoji: '🐶',
      name: 'Puppy',
      unlocked: store.puppyUnlocked || store.stars >= store.puppyGoal,
      fill: THEME.tealSoft,
      border: THEME.swatchMint,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
      {/* Left Bear Column */}
      <div className="md:col-span-5 rounded-3xl bg-white p-6 border border-periwinkle shadow-2xs flex flex-col items-center text-center space-y-3">
        <BearBadge size={156} showsStatus />
        <h2
          className="text-2xl font-extrabold"
          style={{ color: store.bearMood.color }}
        >
          {store.bearMood.title}
        </h2>
        <p className="text-sm font-medium text-ink-soft">{store.bearMood.detail}</p>
        <NameBearButton />
      </div>

      {/* Right Rewards & Care Actions Column */}
      <div className="md:col-span-7 space-y-4">
        {/* Stars Progress Card */}
        <div className="rounded-3xl bg-white p-5 border border-periwinkle shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-coral-soft px-3 py-1 text-xs font-extrabold text-coral-ink">
              ⭐ {store.stars} stars
            </span>
            <span className="text-xs font-bold text-ink">
              {remainingForPuppy === 0
                ? '🐶 Puppy Hero unlocked!'
                : `${remainingForPuppy} more for Puppy Hero`}
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-periwinkle-soft overflow-hidden">
            <div
              className="h-full rounded-full bg-coral transition-all duration-300"
              style={{ width: `${Math.round(progressRatio * 100)}%` }}
            />
          </div>
        </div>

        {/* Care Actions */}
        <div className="rounded-3xl bg-white p-5 border border-periwinkle shadow-2xs space-y-3">
          <h3 className="text-base font-extrabold text-ink">
            Care for {store.companionName}
          </h3>
          <div className="space-y-2">
            <button
              type="button"
              disabled={!store.heroDose}
              onClick={store.tookMedicine}
              className="w-full rounded-2xl p-3.5 bg-mint-soft border border-periwinkle flex items-center justify-between text-left disabled:opacity-50 cursor-pointer"
            >
              <div>
                <p className="text-sm font-bold text-ink">
                  💊 Give {store.companionName} medicine
                </p>
                <p className="text-xs font-medium text-ink-soft">
                  {store.heroDose
                    ? [store.heroDose.name, store.heroDose.amount].filter(Boolean).join(' • ')
                    : 'Every scheduled dose is done'}
                </p>
              </div>
              <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-ink">
                {store.heroDose ? '+2 ⭐' : 'Done'}
              </span>
            </button>

            <button
              type="button"
              disabled={store.coldTreats >= store.maxColdTreats}
              onClick={store.giveColdTreat}
              className="w-full rounded-2xl p-3.5 bg-lilac-soft border border-lilac flex items-center justify-between text-left disabled:opacity-50 cursor-pointer"
            >
              <div>
                <p className="text-sm font-bold text-ink">🍧 Offer a cold popsicle</p>
                <p className="text-xs font-medium text-ink-soft">
                  {store.coldTreats}/{store.maxColdTreats} soothing treats today
                </p>
              </div>
              <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-ink">
                {store.coldTreats < store.maxColdTreats ? '+1 ⭐' : 'Done'}
              </span>
            </button>

            <button
              type="button"
              disabled={store.cups >= store.maxCups}
              onClick={store.drinkCup}
              className="w-full rounded-2xl p-3.5 bg-mint-soft border border-periwinkle flex items-center justify-between text-left disabled:opacity-50 cursor-pointer"
            >
              <div>
                <p className="text-sm font-bold text-ink">💧 Offer a cold sip</p>
                <p className="text-xs font-medium text-ink-soft">
                  {store.cups}/{store.maxCups} cups today
                </p>
              </div>
              <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-ink">
                {store.cups < store.maxCups ? '+1 ⭐' : 'Full'}
              </span>
            </button>

            <button
              type="button"
              disabled={store.restHelps >= store.maxRest}
              onClick={store.helpRest}
              className="w-full rounded-2xl p-3.5 bg-coral-soft border border-coral flex items-center justify-between text-left disabled:opacity-50 cursor-pointer"
            >
              <div>
                <p className="text-sm font-bold text-ink">
                  🌙 Help {store.companionName} rest
                </p>
                <p className="text-xs font-medium text-ink-soft">
                  {store.restHelps}/{store.maxRest} quiet rests today
                </p>
              </div>
              <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-coral-ink">
                {store.restHelps < store.maxRest ? '+1 ⭐' : 'Rested'}
              </span>
            </button>

            {showsParentTools && (
              <button
                type="button"
                onClick={store.missCareStep}
                className="w-full rounded-2xl p-3 bg-white border border-periwinkle flex items-center justify-between text-left hover:bg-periwinkle-soft cursor-pointer"
              >
                <div>
                  <p className="text-xs font-bold text-ink-soft">
                    ⚠️ Simulate missed care step (Parent preview)
                  </p>
                  <p className="text-[11px] font-medium text-ink-soft">
                    Shows how {store.companionName} looks when a care step is missed
                  </p>
                </div>
                <span className="rounded-full bg-coral-soft px-2.5 py-0.5 text-[11px] font-bold text-coral-ink">
                  -2 ⭐
                </span>
              </button>
            )}
          </div>
        </div>

        {/* 8-Cup Hydration Tracker */}
        <div className="rounded-3xl bg-white p-5 border border-periwinkle shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-ink">Hydration</h3>
            <span className="text-xs font-bold text-ink">
              {store.cups}/{store.maxCups} cups
            </span>
          </div>
          <div className="grid grid-cols-8 gap-1.5">
            {Array.from({ length: store.maxCups }, (_, idx) => {
              const cupNumber = idx + 1;
              const filled = cupNumber <= store.cups;
              return (
                <button
                  key={cupNumber}
                  type="button"
                  onClick={() => store.setCupCount(cupNumber)}
                  aria-label={`Cup ${cupNumber} of ${store.maxCups}`}
                  className={`h-11 rounded-xl border flex items-center justify-center transition cursor-pointer ${
                    filled
                      ? 'bg-periwinkle border-periwinkle text-ink'
                      : 'bg-mint-soft border-periwinkle text-ink'
                  }`}
                >
                  <Droplets className="w-4 h-4" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Badges Grid */}
        <div className="space-y-2">
          <h3 className="readable-surface text-base font-extrabold text-ink">Badges</h3>
          <div className="grid grid-cols-4 gap-2.5">
            {badges.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl p-3 text-center border flex flex-col items-center justify-center gap-1"
                style={{
                  backgroundColor: b.unlocked ? b.fill : '#FFFFFF',
                  borderColor: b.unlocked ? b.border : THEME.border,
                  opacity: b.unlocked ? 1 : 0.5,
                }}
              >
                <span className="text-2xl">{b.emoji}</span>
                <span className="text-xs font-bold text-ink">{b.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Tells the grown-up exactly where the recording and transcript go, and that the transcript is deleted. */
const TranscriptPrivacyNotice: React.FC = () => {
  const store = useCareStore();
  return (
    <section
      aria-labelledby="transcript-privacy-title"
      className="rounded-3xl border border-periwinkle bg-periwinkle-soft p-4 space-y-2.5"
    >
      <h4 id="transcript-privacy-title" className="flex items-center gap-2 text-[15px] font-extrabold text-ink">
        <Lock className="w-4 h-4" aria-hidden="true" />
        Privacy: your recording and transcript
      </h4>
      <ul className="space-y-1.5 text-[13px] font-medium text-ink list-disc pl-5">
        <li>
          KareBEAR does not save audio. Your browser's speech recognition turns speech into text. Some browsers, such as Chrome, use an online speech service to do this.
        </li>
        <li>
          The transcript is used only to find the care steps. It is sent to the KareBEAR server for this, and, when AI extraction is turned on, to Google's Gemini service.
        </li>
        <li>
          <strong>The transcript is deleted as soon as the care steps are found.</strong> KareBEAR does not store it. Only the steps you review and approve are saved, on this device.
        </li>
      </ul>
      {store.recordingNoticeAccepted ? (
        <p className="flex items-center gap-1.5 text-xs font-bold text-mint-ink">
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          You have read this notice.
        </p>
      ) : (
        <button
          type="button"
          onClick={() => store.setRecordingNoticeAccepted(true)}
          className="w-full rounded-2xl bg-periwinkle py-3 text-sm font-bold text-ink hover:bg-periwinkle-strong cursor-pointer"
        >
          I understand. Continue
        </button>
      )}
    </section>
  );
};

/** Explains how extracted care steps relate to the original transcript. */
const TranscriptGroundingNote: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div
    role="note"
    className={`flex items-start gap-3 rounded-3xl border border-coral bg-coral-soft shadow-[0_4px_12px_rgb(43_51_64_/_0.08)] ${compact ? 'p-3' : 'p-4'}`}
  >
    <AlertTriangle aria-hidden="true" className={`shrink-0 text-coral-ink ${compact ? 'w-4 h-4 mt-0.5' : 'w-5 h-5'}`} />
    <div className="space-y-1">
      <p className={`font-extrabold text-coral-ink ${compact ? 'text-sm' : 'text-[15px]'}`}>Follow a doctor's advice</p>
      <p className={`font-medium text-ink ${compact ? 'text-[13px]' : 'text-sm'}`}>
        Every post-op care step comes from the conversation transcript or the words a grown-up types. KareBEAR does not add its own care instructions. Please only follow advice provided by a doctor.
      </p>
    </div>
  </div>
);

export const ParentCareView: React.FC = () => {
  const store = useCareStore();
  const [subScreen, setSubScreen] = useState<'home' | 'write' | 'record' | 'review'>('home');

  // Write form state
  const [manualTitle, setManualTitle] = useState('');
  const [manualDetail, setManualDetail] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDetail, setEditDetail] = useState('');

  // Record & Extract state
  const [transcript, setTranscript] = useState(SAMPLE_VISIT_TRANSCRIPT);
  const [isRecording, setIsRecording] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractSource, setExtractSource] = useState<'gemini' | 'local' | null>(null);
  const [drafts, setDrafts] = useState<DraftInstruction[]>([]);
  const [statusMessage, setStatusMessage] = useState('');
  const [transcriptDeleted, setTranscriptDeleted] = useState(false);

  const handleSaveManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle.trim() && !manualDetail.trim()) return;
    store.addParentInstruction(manualTitle, manualDetail, false, false);
    setManualTitle('');
    setManualDetail('');
    setStatusMessage('Saved care step to schedule and child story.');
    setSubScreen('home');
  };

  const handleStartEdit = (id: string, title: string, detail: string) => {
    setEditingId(id);
    setEditTitle(title);
    setEditDetail(detail);
  };

  const handleSaveEdit = (id: string) => {
    store.updateParentInstruction(id, editTitle, editDetail);
    setEditingId(null);
  };

  const handleToggleMic = () => {
    if (!store.recordingNoticeAccepted) return;
    if (isRecording) {
      setIsRecording(false);
      return;
    }

    const SpeechRecognitionCtor =
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setStatusMessage(
        'Live browser speech recognition is not supported in this browser; edit the transcript directly or use the sample visit transcript.'
      );
      return;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const recognition = new (SpeechRecognitionCtor as any)();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      setIsRecording(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const spoken = event.results?.[0]?.[0]?.transcript;
        if (spoken) {
          setTranscript((prev) => (prev ? `${prev} ${spoken}` : spoken));
        }
      };
      recognition.onend = () => setIsRecording(false);
      recognition.onerror = () => setIsRecording(false);
      recognition.start();
    } catch {
      setIsRecording(false);
    }
  };

  const handleExtractSteps = async () => {
    if (!transcript.trim() || !store.recordingNoticeAccepted) return;
    setIsExtracting(true);
    setStatusMessage('');
    try {
      const response = await fetch('/api/extract-steps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript,
          recoveryFocus: store.recoveryFocus,
        }),
      });
      const data = await response.json();
      const rawSteps: Array<{ title: string; detail: string }> = Array.isArray(data.steps)
        ? data.steps
        : [];
      setExtractSource(data.source === 'gemini' ? 'gemini' : 'local');
      setDrafts(
        rawSteps.map((s, idx) => ({
          id: `draft-${Date.now()}-${idx}`,
          title: s.title,
          detail: s.detail,
          approved: false,
        }))
      );
      // Privacy: the transcript is only needed to find the steps. Delete it now;
      // only the steps the grown-up approves are kept.
      setTranscript('');
      setTranscriptDeleted(true);
      setSubScreen('review');
    } catch {
      setStatusMessage('Could not extract steps right now. The transcript is still on this screen so you can try again.');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleSaveApprovedDrafts = () => {
    const approved = drafts.filter(
      (d) => d.approved && (d.title.trim().length > 0 || d.detail.trim().length > 0)
    );
    if (approved.length === 0) return;
    for (const item of approved) {
      store.addParentInstruction(item.title, item.detail, true, false);
    }
    setDrafts([]);
    setStatusMessage(
      `Approved and saved ${approved.length} care ${approved.length === 1 ? 'step' : 'steps'}.`
    );
    setSubScreen('home');
  };

  const approvedCount = drafts.filter((d) => d.approved).length;

  return (
    <div className="max-w-3xl mx-auto px-4 py-5 space-y-5">
      {subScreen === 'home' && (
        <>
          <div className="readable-surface flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-2xl font-extrabold text-ink">Care &amp; Help</h2>
              <p className="text-sm font-medium text-ink">
                Write care steps or extract them from a recorded care visit. You review and approve every step before {store.childName || 'your child'} sees it.
              </p>
            </div>
          </div>

          <TranscriptGroundingNote />

          {statusMessage && (
            <div className="rounded-2xl bg-mint-soft border border-periwinkle p-3.5 text-xs font-bold text-ink flex items-center justify-between">
              <span>{statusMessage}</span>
              <button
                type="button"
                onClick={() => setStatusMessage('')}
                className="text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Action Cards: Write vs Record */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => setSubScreen('write')}
              className="rounded-3xl bg-white p-5 border-2 border-periwinkle hover:border-periwinkle-deep text-left space-y-2 transition cursor-pointer"
            >
              <div className="w-10 h-10 rounded-2xl bg-mint-soft text-ink flex items-center justify-center">
                <Plus className="w-5 h-5" />
              </div>
              <h3 className="text-base font-extrabold text-ink">Write a care step</h3>
              <p className="text-xs font-medium text-ink-soft">
                Type a medicine dose, clock time, or home care step in your own words.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setSubScreen('record')}
              className="rounded-3xl bg-white p-5 border-2 border-coral hover:border-coral text-left space-y-2 transition cursor-pointer"
            >
              <div className="w-10 h-10 rounded-2xl bg-coral-soft text-coral-ink flex items-center justify-center">
                <Mic className="w-5 h-5" />
              </div>
              <h3 className="text-base font-extrabold text-ink">
                Record a conversation
              </h3>
              <p className="text-xs font-medium text-ink-soft">
                Turn spoken discharge notes into draft care steps that you edit and approve.
              </p>
            </button>
          </div>

          {/* Care Stage & Demo Switcher */}
          <div className="rounded-3xl bg-white p-5 border border-periwinkle space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-ink">
                  Journey &amp; Demo Examples
                </h3>
                <p className="text-xs font-medium text-ink-soft">
                  Switch between Tonsillectomy recovery and the Non-Waterproof Cast demonstration, or toggle the Pre-Op preparation game.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => store.loadSampleSteps('tonsillectomy')}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                    store.recoveryFocus.toLowerCase().includes('tonsil')
                      ? 'bg-periwinkle text-ink border-periwinkle'
                      : 'bg-periwinkle-soft text-ink border-periwinkle'
                  }`}
                >
                  Tonsillectomy steps
                </button>
                <button
                  type="button"
                  onClick={() => store.loadSampleSteps('cast')}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                    store.recoveryFocus.toLowerCase().includes('cast')
                      ? 'bg-periwinkle text-ink border-periwinkle'
                      : 'bg-periwinkle-soft text-ink border-periwinkle'
                  }`}
                >
                  Cast care demo (non-waterproof)
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-periwinkle-soft">
              <div>
                <p className="text-sm font-bold text-ink">
                  “Preparing for my operation” pre-op tour
                </p>
                <p className="text-xs font-medium text-ink-soft">
                  Shows the 11-page hospital preparation tour on the Child Play tab
                </p>
              </div>
              <button
                type="button"
                onClick={() => store.setPrepGameEnabled(!store.prepGameEnabled)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  store.prepGameEnabled
                    ? 'bg-periwinkle text-ink'
                    : 'bg-periwinkle-soft text-ink-soft'
                }`}
              >
                {store.prepGameEnabled ? 'Shown on Play tab' : 'Hidden'}
              </button>
            </div>
          </div>

          {/* Saved Care Steps List */}
          <div className="rounded-3xl bg-white p-5 border border-periwinkle space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-ink">
                Saved Care Steps ({store.parentInstructions.length})
              </h3>
              <span className="text-xs font-semibold text-ink-soft">
                Used in Schedule, Story &amp; Remember Game
              </span>
            </div>

            {store.parentInstructions.length === 0 ? (
              <p className="text-sm font-medium text-ink-soft py-3">
                No care steps saved yet. Use “Write a care step” or “Record a conversation” above.
              </p>
            ) : (
              <div className="space-y-2.5">
                {store.parentInstructions.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-periwinkle-soft p-4 border border-periwinkle space-y-2"
                  >
                    {editingId === item.id ? (
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full rounded-xl bg-white px-3 py-2 text-sm font-bold border border-periwinkle"
                          placeholder="Step title"
                        />
                        <textarea
                          value={editDetail}
                          onChange={(e) => setEditDetail(e.target.value)}
                          rows={2}
                          className="w-full rounded-xl bg-white px-3 py-2 text-xs font-medium border border-periwinkle"
                          placeholder="Step instruction"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(item.id)}
                            className="inline-flex items-center gap-1 rounded-xl bg-periwinkle px-3 py-1.5 text-xs font-bold text-ink cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-ink-soft border border-periwinkle cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-extrabold text-ink">{item.title}</p>
                            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-ink-soft border border-periwinkle">
                              {item.fromRecording ? 'From recording' : 'Written by grown-up'}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-ink">{item.detail}</p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(item.id, item.title, item.detail)}
                            className="p-2 rounded-xl bg-white text-ink border border-periwinkle hover:bg-mint-soft cursor-pointer"
                            aria-label={`Edit ${item.title}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => store.removeParentInstruction(item.id)}
                            className="p-2 rounded-xl bg-white text-coral-ink border border-periwinkle hover:bg-coral-soft cursor-pointer"
                            aria-label={`Delete ${item.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {subScreen === 'write' && (
        <form
          onSubmit={handleSaveManual}
          className="rounded-3xl bg-white p-6 border border-periwinkle space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-extrabold text-ink">Write a care step</h3>
            <button
              type="button"
              onClick={() => setSubScreen('home')}
              className="text-xs font-bold text-ink cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <TranscriptGroundingNote compact />
          <p className="text-xs font-medium text-ink-soft">
            Include an amount (like <code className="font-bold">5 mL</code>) or clock time (like{' '}
            <code className="font-bold">8:00 AM</code>) to automatically place it on today's schedule.
          </p>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-ink">Short title</label>
            <input
              type="text"
              value={manualTitle}
              onChange={(e) => setManualTitle(e.target.value)}
              placeholder="e.g., Morning pain medicine"
              className="w-full rounded-2xl bg-periwinkle-soft px-4 py-3 text-sm font-bold border border-periwinkle focus:outline-none focus:ring-2 focus:ring-ink"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-ink">
              Instruction for you and {store.childName || 'your child'}
            </label>
            <textarea
              value={manualDetail}
              onChange={(e) => setManualDetail(e.target.value)}
              rows={3}
              placeholder="e.g., Give 5 mL liquid medicine at 9:00 AM with a cool sip of water."
              className="w-full rounded-2xl bg-periwinkle-soft px-4 py-3 text-sm font-medium border border-periwinkle focus:outline-none focus:ring-2 focus:ring-ink"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setManualTitle('Afternoon cold sips');
                setManualDetail('Drink 3 small cold sips of water at 3:00 PM.');
              }}
              className="rounded-full bg-mint-soft px-3 py-1 text-xs font-bold text-ink cursor-pointer"
            >
              + Example: Cold sips
            </button>
            <button
              type="button"
              onClick={() => {
                setManualTitle('Evening medicine');
                setManualDetail('Give 5 mL medicine at 7:30 PM with a grown-up.');
              }}
              className="rounded-full bg-mint-soft px-3 py-1 text-xs font-bold text-ink cursor-pointer"
            >
              + Example: Evening 5 mL dose
            </button>
          </div>

          <button
            type="submit"
            disabled={!manualTitle.trim() && !manualDetail.trim()}
            className="w-full rounded-2xl bg-periwinkle py-3.5 text-sm font-bold text-ink disabled:opacity-40 cursor-pointer"
          >
            Save care step
          </button>
        </form>
      )}

      {subScreen === 'record' && (
        <div className="rounded-3xl bg-white p-6 border border-periwinkle space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-extrabold text-ink">Record a care conversation</h3>
            <button
              type="button"
              onClick={() => {
                setTranscript('');
                setIsRecording(false);
                setSubScreen('home');
              }}
              className="text-xs font-bold text-ink cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <TranscriptGroundingNote compact />
          <TranscriptPrivacyNotice />
          <p className="text-xs font-medium text-ink-soft">
            Record spoken discharge instructions or edit the transcript below. Next, you will review and approve each extracted step before saving.
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleMic}
              disabled={!store.recordingNoticeAccepted}
              className={`disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                isRecording
                  ? 'bg-coral text-ink'
                  : 'bg-mint-soft text-ink hover:bg-mint'
              }`}
            >
              {isRecording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              <span>{isRecording ? 'Stop recording' : 'Start microphone'}</span>
            </button>
            <button
              type="button"
              onClick={() => setTranscript(SAMPLE_VISIT_TRANSCRIPT)}
              className="rounded-2xl bg-periwinkle-soft px-3.5 py-2.5 text-xs font-bold text-ink border border-periwinkle cursor-pointer"
            >
              Load sample clinic transcript
            </button>
          </div>

          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={5}
            className="w-full rounded-2xl bg-periwinkle-soft p-4 text-sm font-medium text-ink border border-periwinkle focus:outline-none focus:ring-2 focus:ring-ink"
            placeholder="Spoken care instructions appear here..."
          />

          <button
            type="button"
            disabled={isExtracting || !transcript.trim() || !store.recordingNoticeAccepted}
            onClick={handleExtractSteps}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-periwinkle py-3.5 text-sm font-bold text-ink disabled:opacity-40 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {isExtracting ? 'Turning into care steps…' : 'Turn into care steps for review'}
            </span>
          </button>
        </div>
      )}

      {subScreen === 'review' && (
        <div className="rounded-3xl bg-white p-6 border border-periwinkle space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-extrabold text-ink">
                Review &amp; approve care steps
              </h3>
              <p className="text-xs font-medium text-ink-soft">
                Check each step against your paper discharge sheet. Approve the steps you want to show {store.childName || 'your child'}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setDrafts([]);
                setSubScreen('record');
              }}
              className="text-xs font-bold text-ink cursor-pointer"
            >
              Start over
            </button>
          </div>

          {transcriptDeleted && (
            <p role="status" className="flex items-start gap-2 rounded-2xl bg-mint-soft border border-mint px-3 py-2 text-xs font-bold text-mint-ink">
              <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>The transcript has been deleted. Only the steps you approve below will be saved.</span>
            </p>
          )}

          {extractSource && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-3 py-1 text-[11px] font-bold text-ink">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                {extractSource === 'gemini'
                  ? 'Extracted with Gemini • Requires grown-up approval'
                  : 'Extracted from transcript • Requires grown-up approval'}
              </span>
            </div>
          )}

          <div className="space-y-3">
            {drafts.map((draft, idx) => (
              <div
                key={draft.id}
                className={`rounded-2xl p-4 border-2 space-y-2.5 transition ${
                  draft.approved
                    ? 'bg-mint-soft/60 border-periwinkle'
                    : 'bg-periwinkle-soft border-periwinkle'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-ink-soft">
                    Step {idx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDrafts((prev) =>
                          prev.map((d) =>
                            d.id === draft.id ? { ...d, approved: !d.approved } : d
                          )
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                        draft.approved
                          ? 'bg-periwinkle text-ink'
                          : 'bg-white text-ink border border-periwinkle'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{draft.approved ? 'Approved' : 'Approve'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDrafts((prev) => prev.filter((d) => d.id !== draft.id))
                      }
                      className="p-1.5 rounded-full bg-white text-coral-ink border border-periwinkle cursor-pointer"
                      aria-label="Remove draft step"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) =>
                    setDrafts((prev) =>
                      prev.map((d) =>
                        d.id === draft.id ? { ...d, title: e.target.value } : d
                      )
                    )
                  }
                  className="w-full rounded-xl bg-white px-3 py-2 text-sm font-bold text-ink border border-periwinkle"
                  placeholder="Step title"
                />
                <textarea
                  value={draft.detail}
                  onChange={(e) =>
                    setDrafts((prev) =>
                      prev.map((d) =>
                        d.id === draft.id ? { ...d, detail: e.target.value } : d
                      )
                    )
                  }
                  rows={2}
                  className="w-full rounded-xl bg-white px-3 py-2 text-xs font-medium text-ink border border-periwinkle"
                  placeholder="Step detail"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                setDrafts((prev) => prev.map((d) => ({ ...d, approved: true })))
              }
              className="rounded-xl bg-mint-soft px-3.5 py-2 text-xs font-bold text-ink cursor-pointer"
            >
              Approve all
            </button>
            <button
              type="button"
              onClick={() =>
                setDrafts((prev) => [
                  ...prev,
                  {
                    id: `draft-${Date.now()}`,
                    title: 'New care step',
                    detail: '',
                    approved: true,
                  },
                ])
              }
              className="rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-ink border border-periwinkle cursor-pointer"
            >
              + Add another step
            </button>
          </div>

          <button
            type="button"
            disabled={approvedCount === 0}
            onClick={handleSaveApprovedDrafts}
            className="w-full rounded-2xl bg-periwinkle py-3.5 text-sm font-bold text-ink disabled:opacity-40 cursor-pointer"
          >
            {approvedCount === 0
              ? 'Approve steps to save'
              : `Save ${approvedCount} approved ${approvedCount === 1 ? 'step' : 'steps'}`}
          </button>
        </div>
      )}
    </div>
  );
};

export const HelpSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const store = useCareStore();
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-sheet-title"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-periwinkle-soft p-6 border border-periwinkle shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-coral-soft px-3 py-1 text-xs font-bold text-coral-ink">
            Grown-up guide
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-ink-soft hover:bg-white cursor-pointer"
            aria-label="Close help"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <h2 id="help-sheet-title" className="text-2xl font-extrabold text-ink">
          Hand this to a grown-up
        </h2>
        <p className="text-sm font-medium text-ink-soft">
          {store.childName || 'Your child'} may need help right now. Use your hospital discharge sheet for your care team’s phone number.
        </p>

        <div className="rounded-2xl bg-coral-soft border border-coral p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-coral-ink">
            <AlertTriangle className="w-4 h-4" />
            <span>Get help right away for:</span>
          </div>
          <ul className="space-y-1.5 text-xs font-semibold text-ink">
            <li>• Bright red blood from the mouth or nose</li>
            <li>• Trouble breathing or swallowing</li>
            <li>• Too sleepy or dizzy to drink small sips</li>
            <li>• Pain that does not improve after scheduled medicine</li>
          </ul>
        </div>

        <div className="rounded-2xl bg-white border border-periwinkle p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-ink">
            <PhoneCall className="w-4 h-4" />
            <span>Call the care clinic today if:</span>
          </div>
          <ul className="space-y-1.5 text-xs font-medium text-ink-soft">
            <li>• {store.childName || 'Your child'} has not had fluids for several hours</li>
            <li>• Fever reaches 101.5°F (38.6°C) or higher</li>
            <li>• For cast care: fingers or toes feel cold, numb, tingly, or the cast gets wet</li>
          </ul>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-2xl bg-periwinkle py-3.5 text-sm font-bold text-ink cursor-pointer"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export const ProfileSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const store = useCareStore();
  const [isEditing, setIsEditing] = useState(false);
  const [parentName, setParentName] = useState(store.parentName);
  const [email, setEmail] = useState(store.parentEmail);
  const [childName, setChildName] = useState(store.childName);
  const [age, setAge] = useState(parseInt(store.childAge, 10) || 7);
  const [recovery, setRecovery] = useState(store.recoveryFocus);
  const [newPassword, setNewPassword] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    store.updateProfile({
      parentName,
      email,
      childName,
      age: String(age),
      recovery,
    });
    if (newPassword.trim().length >= 4) {
      store.savePassword(newPassword.trim());
    }
    setIsEditing(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-sheet-title"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-periwinkle-soft p-6 border border-periwinkle shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => (isEditing ? setIsEditing(false) : onClose())}
            className="text-sm font-bold text-ink cursor-pointer"
          >
            {isEditing ? 'Cancel' : 'Close'}
          </button>
          <h2 id="profile-sheet-title" className="text-base font-extrabold text-ink">
            {isEditing ? 'Edit profile' : 'Profile'}
          </h2>
          {!isEditing ? (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="text-sm font-bold text-ink cursor-pointer"
            >
              Edit
            </button>
          ) : (
            <span className="w-10" />
          )}
        </div>

        <div className="flex flex-col items-center text-center space-y-1.5">
          <EmmaAvatar size={72} />
          <h3 className="text-2xl font-extrabold text-ink">
            {store.childName || 'Your child'}
          </h3>
          <p className="text-xs font-semibold text-ink-soft">{store.childSummary}</p>
        </div>

        {!isEditing ? (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white border border-periwinkle divide-y divide-periwinkle-soft text-sm">
              <div className="px-4 py-3 flex justify-between">
                <span className="font-semibold text-ink-soft">Grown-up</span>
                <span className="font-bold text-ink">{store.parentName}</span>
              </div>
              <div className="px-4 py-3 flex justify-between">
                <span className="font-semibold text-ink-soft">Email</span>
                <span className="font-bold text-ink">{store.parentEmail}</span>
              </div>
              <div className="px-4 py-3 flex justify-between">
                <span className="font-semibold text-ink-soft">Child</span>
                <span className="font-bold text-ink">
                  {store.childName} ({store.childAge} yrs)
                </span>
              </div>
              <div className="px-4 py-3 flex justify-between">
                <span className="font-semibold text-ink-soft">Focus</span>
                <span className="font-bold text-ink">{store.recoveryFocus}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  store.setChildModeUnlocked(true);
                }}
                className="rounded-2xl bg-white py-3 px-4 text-xs font-bold text-ink border border-periwinkle hover:bg-mint-soft flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>Open Child's View</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  store.openOnboardingFlow();
                }}
                className="rounded-2xl bg-white py-3 px-4 text-xs font-bold text-ink border border-periwinkle hover:bg-mint-soft flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>Replay Setup Tour</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-ink mb-1">Your name</label>
              <input
                type="text"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm font-medium border border-periwinkle"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm font-medium border border-periwinkle"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Child's name</label>
                <input
                  type="text"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm font-medium border border-periwinkle"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Child's age</label>
                <input
                  type="number"
                  min={1}
                  max={17}
                  value={age}
                  onChange={(e) => setAge(parseInt(e.target.value, 10) || 7)}
                  className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm font-medium border border-periwinkle"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1">
                Recovery focus
              </label>
              <input
                type="text"
                value={recovery}
                onChange={(e) => setRecovery(e.target.value)}
                className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm font-medium border border-periwinkle"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1">
                Child-mode lock password (optional update)
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Leave blank to keep current password"
                className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm font-medium border border-periwinkle"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-2xl bg-periwinkle py-3 text-sm font-bold text-ink cursor-pointer"
            >
              Save profile
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
