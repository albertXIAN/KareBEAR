import React, { useState, useEffect, useRef, useId } from 'react';
import { useCareStore } from '../context/CareStoreContext.tsx';
import { StoryPage, StoryChoice, Dose } from '../utils/careStoreLogic.ts';
import { BearBadge, NameBearButton } from './BearArt.tsx';
import { StoryAnimation } from './StoryAnimation.tsx';
import { StoryDemoLibrary } from './StoryDemoLibrary.tsx';
import { StoryTranscriptToggle } from './StoryTranscriptToggle.tsx';
import { FeelingsCheckIn } from './FeelingsCheckIn.tsx';
import { animationSceneForPage } from '../utils/storyAnimations.ts';
import {
  Volume2,
  VolumeX,
  Home,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Circle,
  Sparkles,
  Star,
  Lock,
  BookOpen,
  Gamepad2,
  BriefcaseMedical,
  Heart,
  RotateCcw,
  MessageCircleHeart,
  Shirt,
  Droplets,
  Moon,
  Stethoscope,
  Thermometer,
  Ruler,
  Clock,
  Hand,
  Footprints,
  CupSoda,
  Utensils,
  Wind,
  Activity,
  ClipboardList,
  ShieldCheck,
  ArrowLeftRight,
  Play,
  Pencil,
  Users,
  UserRound,
  IdCard,
  Puzzle,
  Snowflake,
  Scale,
  Backpack,
  Pill,
} from 'lucide-react';

type StoryPhase = 'reading' | 'question' | 'tryAgain' | 'correct' | 'revealed' | 'done';

// The story bank shares SF Symbol names with iOS. Pictures support the words;
// they never replace a readable answer or signal which answer is right.
function ChoicePicture({ symbol }: { symbol: string }) {
  const Icon = /thermometer/.test(symbol) ? Thermometer
    : /stethoscope/.test(symbol) ? Stethoscope
    : /ruler/.test(symbol) ? Ruler
    : /scalemass/.test(symbol) ? Scale
    : /pencil/.test(symbol) ? Pencil
    : /puzzlepiece/.test(symbol) ? Puzzle
    : /person.crop.rectangle/.test(symbol) ? IdCard
    : /person.2/.test(symbol) ? Users
    : /person/.test(symbol) ? UserRound
    : /tshirt/.test(symbol) ? Shirt
    : /drop/.test(symbol) ? Droplets
    : /cup|mug/.test(symbol) ? CupSoda
    : /snowflake/.test(symbol) ? Snowflake
    : /fork|cake/.test(symbol) ? Utensils
    : /speaker/.test(symbol) ? Volume2
    : /moon|bed/.test(symbol) ? Moon
    : /clock/.test(symbol) ? Clock
    : /figure|shoe/.test(symbol) ? Footprints
    : /hand/.test(symbol) ? Hand
    : /wind|facemask/.test(symbol) ? Wind
    : /waveform|heart/.test(symbol) ? Heart
    : /arrow.left.and.right/.test(symbol) ? ArrowLeftRight
    : /list|clipboard/.test(symbol) ? ClipboardList
    : /shield/.test(symbol) ? ShieldCheck
    : /book/.test(symbol) ? BookOpen
    : /pills/.test(symbol) ? Pill
    : /bag/.test(symbol) ? Backpack
    : /cross/.test(symbol) ? BriefcaseMedical
    : /chart/.test(symbol) ? Activity
    : MessageCircleHeart;
  return <Icon className="h-6 w-6" aria-hidden="true" />;
}

interface PracticeStoryViewProps {
  pages: StoryPage[];
  heading: string;
  recordsProgress?: boolean;
  doneTitle: string;
  doneDetail: string;
  doneButton: string;
  secondaryButtonLabel?: string;
  onSecondaryAction?: () => void;
  onLeave?: () => void;
  onDone: () => void;
}

export const PracticeStoryView: React.FC<PracticeStoryViewProps> = ({
  pages,
  heading,
  recordsProgress = true,
  doneTitle,
  doneDetail,
  doneButton,
  secondaryButtonLabel,
  onSecondaryAction,
  onLeave,
  onDone,
}) => {
  const store = useCareStore();
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<StoryPhase>('reading');
  const [selectedID, setSelectedID] = useState<string | null>(null);
  const [localMisses, setLocalMisses] = useState<Record<string, number>>({});
  const [speaking, setSpeaking] = useState(false);
  const [triedOnPage, setTriedOnPage] = useState(false);
  const [animationPauseToken, setAnimationPauseToken] = useState(0);
  const answerLocked = useRef(false);
  const questionID = useId();
  const feedbackID = useId();

  const page = pages[Math.min(index, Math.max(0, pages.length - 1))];
  const youngerReader = Number(store.childAge) >= 1 && Number(store.childAge) <= 6;

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = youngerReader ? 0.85 : 0.94;
    utterance.pitch = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const handleToggleSpeech = () => {
    setAnimationPauseToken(token => token + 1);
    if (speaking) {
      stopSpeech();
      return;
    }
    if (!page) return;
    const textToRead = phase === 'reading'
      ? `${page.title}. ${page.speech} ${page.more}`
      : phase === 'correct' || phase === 'revealed'
        ? `${phase === 'correct' ? (page.interaction === 'talk' ? 'Thanks for talking it through.' : 'You got it!') : 'Let’s work it out together.'} ${page.reveal}`
        : phase === 'tryAgain'
          ? `Here is a clue. ${page.speech} ${page.more} You can listen again, then try another answer.`
          : page.interaction === 'talk'
            ? `${page.question} Tell or show your grown-up. Ask them about anything you are unsure of.`
            : `${page.question} Choose one. ${page.choices.map((c, i) => `Choice ${i + 1}. ${c.label}`).join('. ')}`;
    speakText(textToRead);
  };

  const handlePickChoice = (choice: StoryChoice) => {
    if (!page || phase !== 'question' || answerLocked.current) return;
    answerLocked.current = true;
    stopSpeech();
    setSelectedID(choice.id);

    if (choice.isCorrect) {
      if (recordsProgress) {
        store.markStoryCleared(page.id);
      }
      setPhase('correct');
      return;
    }

    if (recordsProgress) {
      const missCount = store.recordStoryMiss(page.id);
      setPhase(missCount >= 2 ? 'revealed' : 'tryAgain');
    } else {
      const nextMiss = (localMisses[page.id] ?? 0) + 1;
      setLocalMisses((prev) => ({ ...prev, [page.id]: nextMiss }));
      setPhase(nextMiss >= 2 ? 'revealed' : 'tryAgain');
    }
  };

  const handleNextPage = () => {
    stopSpeech();
    setSelectedID(null);
    answerLocked.current = false;
    setTriedOnPage(false);
    if (index + 1 < pages.length) {
      setIndex(index + 1);
      setPhase('reading');
    } else {
      setPhase('done');
    }
  };

  const handlePrevPage = () => {
    stopSpeech();
    setSelectedID(null);
    answerLocked.current = false;
    setTriedOnPage(false);
    if (phase !== 'reading' && phase !== 'done') {
      setPhase('reading');
      return;
    }
    if (index > 0) {
      setIndex(index - 1);
      setPhase('reading');
    }
  };

  const handleRestart = () => {
    stopSpeech();
    setIndex(0);
    setSelectedID(null);
    answerLocked.current = false;
    setTriedOnPage(false);
    setPhase('reading');
  };

  if (!page) return null;

  const animationScene = animationSceneForPage(page.id);
  const flaggedPages = pages.filter((p) => store.needsParentTalk(p.id));

  return (
    <div className="flex flex-col min-h-full bg-periwinkle-soft">
      {/* Story Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-periwinkle bg-periwinkle-soft">
        <div className="flex items-center gap-2.5">
          <span className="text-lg font-extrabold text-ink">
            Kare<span className="text-coral-ink">BEAR</span>
          </span>
          {onLeave && (
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onLeave();
              }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-bold text-ink border border-periwinkle hover:bg-mint-soft transition cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {phase !== 'done' && <StoryTranscriptToggle />}
          <span className="text-xs font-bold text-ink-soft bg-white px-3 py-1 rounded-full border border-periwinkle">
            {phase === 'done' ? 'Complete' : `Page ${index + 1} of ${pages.length}`}
          </span>
          {phase !== 'done' && (
            <button
              type="button"
              onClick={handleToggleSpeech}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-bold border transition cursor-pointer ${
                speaking
                  ? 'bg-periwinkle text-ink border-periwinkle'
                  : 'bg-white text-ink border-periwinkle hover:bg-mint-soft'
              }`}
              aria-label={speaking ? 'Stop reading aloud' : 'Listen to page'}
            >
              {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{speaking ? 'Stop' : 'Listen'}</span>
            </button>
          )}
        </div>
      </div>

      {phase !== 'done' && (
        <div className="h-1.5 bg-periwinkle" aria-hidden="true">
          <div className="h-full rounded-r-full bg-periwinkle transition-all" style={{ width: `${((index + 1) / pages.length) * 100}%` }} />
        </div>
      )}

      {/* Main Content */}
      {phase === 'done' ? (
        <div className="flex-1 max-w-2xl w-full mx-auto px-4 py-8 space-y-6">
          <div className="rounded-3xl bg-white p-6 border border-periwinkle shadow-xs text-center space-y-4">
            <div className="flex justify-center">
              <BearBadge size={128} showsStatus variant="sit" />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-3.5 py-1 text-xs font-bold text-ink">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{heading}</span>
            </div>
            <h2 className="text-2xl font-extrabold text-ink">{doneTitle}</h2>
            <p className="text-base font-medium text-ink-soft max-w-lg mx-auto">{doneDetail}</p>

            {recordsProgress && flaggedPages.length > 0 && (
              <div className="rounded-2xl bg-coral-soft border border-coral p-4 text-left space-y-2">
                <div className="flex items-center gap-2 text-sm font-extrabold text-coral-ink">
                  <MessageCircleHeart className="w-4 h-4" />
                  <span>Good pages to talk over with a grown-up:</span>
                </div>
                <ul className="space-y-1 text-sm font-semibold text-ink">
                  {flaggedPages.map((fp) => (
                    <li key={fp.id}>• {fp.title}: {fp.reveal}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={onDone}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-periwinkle px-5 py-3.5 text-base font-bold text-ink hover:bg-periwinkle-strong transition cursor-pointer"
              >
                <span>{doneButton}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              {secondaryButtonLabel && onSecondaryAction && (
                <button
                  type="button"
                  onClick={onSecondaryAction}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3.5 text-base font-bold text-ink border border-periwinkle hover:bg-mint-soft transition cursor-pointer"
                >
                  <Gamepad2 className="w-4 h-4" />
                  <span>{secondaryButtonLabel}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-white px-4 py-3.5 text-sm font-bold text-ink-soft border border-periwinkle hover:bg-periwinkle-soft transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Read again</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 max-w-4xl w-full mx-auto px-4 py-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* Left / Top Bear Stage */}
          <div className={`md:col-span-5 rounded-3xl bg-white p-5 border border-periwinkle shadow-2xs flex items-center text-center gap-3 ${phase === 'reading' ? 'flex-col' : 'flex-row md:flex-col'}`}>
            <span className="text-xs font-extrabold uppercase tracking-wider text-ink-soft">
              {heading}
            </span>
            {phase === 'reading' && animationScene ? (
              <StoryAnimation key={page.id} transcriptVisible={store.storyTranscriptVisible} pauseToken={animationPauseToken} scene={animationScene} bearName={store.companionName} onNarrate={speakText} onStopNarration={stopSpeech} />
            ) : (
              <BearBadge size={phase === 'reading' ? 148 : 80} showsStatus speaking={speaking} variant={page.id.startsWith('prep-') ? 'doctor' : 'sit'} />
            )}
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-3 py-1 text-xs font-bold text-ink">
                {phase === 'reading' ? `${store.companionName} is ${page.expression.toLowerCase()}` : page.interaction === 'talk' ? 'Try it together' : `Help ${store.companionName} choose`}
              </span>
              {phase === 'reading' && <p className="text-sm font-semibold text-ink-soft">{page.scene}</p>}
            </div>
          </div>

          {/* Right / Bottom Story & Question Block */}
          <div className="md:col-span-7 space-y-4">
            <div className="rounded-3xl bg-white p-5 sm:p-6 border border-periwinkle shadow-2xs space-y-4">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-2xl font-extrabold text-ink">{page.title}</h2>
                {store.isStoryCleared(page.id) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-mint-soft px-2.5 py-1 text-xs font-bold text-ink">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Done
                  </span>
                )}
              </div>

              {phase === 'reading' ? (
                <>
                  <div hidden={!store.storyTranscriptVisible} className="space-y-4">
                    <p className="text-lg font-semibold text-ink leading-relaxed">
                      “{page.speech}”
                    </p>
                    <div className="rounded-2xl bg-periwinkle-soft p-3.5 border border-periwinkle">
                      <p className="text-sm font-medium text-ink-soft">{page.more}</p>
                    </div>
                  </div>

                  {/* Interactive "Try it" activity card for Pre-Op pages */}
                  {page.tryTitle && page.tryDetail && (
                    <div className="rounded-2xl bg-mint-soft border border-periwinkle p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-extrabold text-ink">
                          Try it: {page.tryTitle}
                        </span>
                        <button
                          type="button"
                          onClick={() => setTriedOnPage((t) => !t)}
                          className="min-h-11 rounded-full bg-periwinkle px-3 py-1 text-sm font-bold text-ink hover:bg-periwinkle-strong transition cursor-pointer"
                        >
                          {triedOnPage ? 'Practiced ✓' : 'Practice now'}
                        </button>
                      </div>
                      <p className="text-sm font-medium text-ink">{page.tryDetail}</p>
                    </div>
                  )}

                  <div className="pt-2 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handlePrevPage}
                      disabled={index === 0}
                      className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-ink border border-periwinkle disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        answerLocked.current = false;
                        setSelectedID(null);
                        setPhase('question');
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-periwinkle px-5 py-3.5 text-base font-bold text-ink hover:bg-periwinkle-strong transition cursor-pointer"
                    >
                      <span>{page.interaction === 'talk' ? 'Try it together' : `Help ${store.companionName} choose`}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-ink-soft">{page.interaction === 'talk' ? 'A moment with your grown-up.' : 'Choose one answer. Take your time.'}</p>
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        setPhase('reading');
                      }}
                      className="shrink-0 min-h-11 rounded-full bg-white px-3 py-1 text-sm font-bold text-ink border border-periwinkle cursor-pointer"
                    >
                      See the story
                    </button>
                  </div>

                  <h3 id={questionID} className="text-xl sm:text-2xl leading-snug font-extrabold text-ink">{page.question}</h3>

                  {page.interaction === 'talk' && phase === 'question' && (
                    <div className="rounded-2xl bg-mint-soft border border-periwinkle p-4 space-y-4">
                      <p className="text-base font-medium text-ink">Tell or show your grown-up. Ask them about anything you are unsure of.</p>
                      <button type="button" onClick={() => {
                        if (answerLocked.current) return;
                        answerLocked.current = true;
                        stopSpeech();
                        if (recordsProgress) store.markStoryCleared(page.id);
                        setPhase('correct');
                      }} className="w-full min-h-14 rounded-2xl bg-periwinkle px-4 py-3 text-lg font-bold text-ink cursor-pointer">We talked it through</button>
                    </div>
                  )}

                  <div className="space-y-3" role="group" aria-labelledby={questionID}>
                    {page.choices.map((choice) => {
                      const isSelected = selectedID === choice.id;
                      const showCorrect =
                        (phase === 'correct' || phase === 'revealed') && choice.isCorrect;
                      const showWrong =
                        (phase === 'tryAgain' || phase === 'revealed') &&
                        isSelected &&
                        !choice.isCorrect;

                      let btnStyle =
                        'bg-white border-periwinkle text-ink hover:border-periwinkle-deep';
                      if (showCorrect) {
                        btnStyle = 'bg-mint-soft border-periwinkle text-ink';
                      } else if (showWrong) {
                        btnStyle = 'bg-coral-soft border-coral text-ink';
                      }

                      return (
                        <button
                          key={choice.id}
                          type="button"
                          disabled={phase !== 'question'}
                          aria-pressed={isSelected}
                          aria-describedby={phase !== 'question' ? feedbackID : undefined}
                          onClick={() => handlePickChoice(choice)}
                          className={`w-full min-h-20 text-left rounded-2xl p-4 border-2 font-bold text-lg leading-snug transition flex items-center gap-4 cursor-pointer disabled:cursor-default focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink ${btnStyle}`}
                        >
                          <span className="shrink-0 flex h-12 w-12 items-center justify-center rounded-2xl bg-lilac-soft text-ink">
                            <ChoicePicture symbol={choice.symbol} />
                          </span>
                          <span className="flex-1">{choice.label}</span>
                          {showCorrect && <CheckCircle2 className="w-5 h-5 text-ink shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {phase === 'tryAgain' && (
                    <div id={feedbackID} role="status" className="rounded-2xl bg-coral-soft border border-coral p-4 space-y-3">
                      <p className="text-sm font-extrabold text-coral-ink">
                        Let’s use a clue
                      </p>
                      <p hidden={!store.storyTranscriptVisible} className="text-base font-medium text-ink">{page.speech} {page.more}</p>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => speakText(`${page.speech} ${page.more}`)} className="min-h-11 rounded-xl border border-coral bg-white px-4 py-2 text-sm font-bold text-ink cursor-pointer">Hear the clue</button>
                        <button type="button" onClick={() => {
                          stopSpeech();
                          answerLocked.current = false;
                          setSelectedID(null);
                          setPhase('question');
                        }} className="min-h-11 rounded-xl bg-periwinkle px-4 py-2 text-sm font-bold text-ink cursor-pointer">Try another answer</button>
                      </div>
                    </div>
                  )}

                  {phase === 'correct' && (
                    <div id={feedbackID} role="status" className="rounded-2xl bg-mint-soft border border-periwinkle p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-extrabold text-ink">{page.interaction === 'talk' ? 'Thanks for talking it through' : 'You got it!'}</p>
                        <p className="text-base font-medium text-ink mt-1">{page.reveal}</p>
                      </div>
                      <button
                        type="button"
                        onClick={handleNextPage}
                        className="min-h-12 shrink-0 inline-flex items-center gap-1.5 rounded-2xl bg-periwinkle px-4 py-2.5 text-base font-bold text-ink cursor-pointer"
                      >
                        <span>{index + 1 < pages.length ? 'Next page' : 'Finish'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {phase === 'revealed' && (
                    <div id={feedbackID} role="status" className="rounded-2xl bg-coral-soft border border-coral p-4 space-y-3">
                      <div>
                        <p className="text-sm font-extrabold text-coral-ink">
                          Let’s work it out together
                        </p>
                        <p className="text-base font-medium text-ink mt-1">{page.reveal}</p>
                        <p className="text-sm font-medium text-ink-soft mt-2">You can practise this one with a grown-up.</p>
                      </div>
                      <button
                        type="button"
                        onClick={handleNextPage}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-2xl bg-periwinkle px-4 py-3 text-sm font-bold text-ink cursor-pointer"
                      >
                        <span>{index + 1 < pages.length ? 'Next page' : 'Finish'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const StoryGameView: React.FC<{
  onHome: () => void;
  onGame: () => void;
}> = ({ onHome, onGame }) => {
  const store = useCareStore();
  return (
    <PracticeStoryView
      pages={store.storyPages}
      heading={`${store.companionName}'s story`}
      recordsProgress={true}
      doneTitle={`You finished ${store.companionName}'s story!`}
      doneDetail={`You read every care step with ${store.companionName}. Now you can play the Remember game or check your To-dos.`}
      doneButton="Back to Play"
      secondaryButtonLabel="Play Remember game"
      onSecondaryAction={onGame}
      onLeave={onHome}
      onDone={onHome}
    />
  );
};

export const RememberGameView: React.FC<{ onHome: () => void }> = ({ onHome }) => {
  const store = useCareStore();
  const instructions = store.parentInstructions;

  const [round, setRound] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [status, setStatus] = useState<'prompt' | 'correct' | 'tryAgain' | 'finished'>('prompt');

  const target = instructions[round % Math.max(1, instructions.length)];
  const youngerReader = Number(store.childAge) >= 1 && Number(store.childAge) <= 6;
  const choiceLimit = youngerReader ? 2 : 3;
  const seenTitles = new Set(target ? [target.title.trim().toLowerCase()] : []);
  const otherSteps = instructions.filter((item) => {
    const title = item.title.trim().toLowerCase();
    if (seenTitles.has(title) || item.detail.trim().toLowerCase() === target?.detail.trim().toLowerCase()) return false;
    seenTitles.add(title);
    return true;
  });
  const matchChoices = target ? [target, ...otherSteps.slice(0, choiceLimit - 1)] : [];
  const answerPosition = round % Math.max(1, matchChoices.length);
  const displayedChoices = [...matchChoices.slice(answerPosition), ...matchChoices.slice(0, answerPosition)];
  const guidedReview = displayedChoices.length === 1;

  useEffect(() => () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  }, []);

  const speakClue = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = youngerReader ? 0.85 : 0.94;
    window.speechSynthesis.speak(u);
  };

  const stopClue = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  };

  const leaveGame = () => {
    stopClue();
    onHome();
  };

  if (instructions.length === 0) {
    return (
      <div className="min-h-full bg-periwinkle-soft p-6 max-w-xl mx-auto space-y-4">
        <button
          type="button"
          onClick={leaveGame}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-ink border border-periwinkle cursor-pointer"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </button>
        <div className="rounded-3xl bg-white p-6 border border-periwinkle text-center space-y-3">
          <BearBadge size={112} showsStatus />
          <h2 className="text-xl font-extrabold text-ink">Waiting for care steps</h2>
          <p className="text-sm font-medium text-ink-soft">
            Once a grown-up saves care steps in the Care &amp; Help tab, you can match them here!
          </p>
        </div>
      </div>
    );
  }

  const handleSelect = (id: string) => {
    if (status === 'correct' || status === 'finished') return;
    stopClue();
    setPickedId(id);
    if (id === target.id) {
      setStatus('correct');
    } else {
      setStatus('tryAgain');
    }
  };

  const handleNext = () => {
    stopClue();
    setPickedId(null);
    if (round + 1 < instructions.length) {
      setRound(round + 1);
      setStatus('prompt');
    } else {
      setStatus('finished');
    }
  };

  return (
    <div className="min-h-full bg-periwinkle-soft flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-periwinkle">
        <div className="flex items-center gap-2.5">
          <span className="text-lg font-extrabold text-ink">
            Kare<span className="text-coral-ink">BEAR</span>
          </span>
          <button
            type="button"
            onClick={leaveGame}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ink border border-periwinkle cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>
        </div>
        <span className="text-xs font-bold text-ink-soft bg-white px-3 py-1 rounded-full border border-periwinkle">
          Step {Math.min(round + 1, instructions.length)} of {instructions.length}
        </span>
      </div>

      <div className="flex-1 max-w-2xl w-full mx-auto p-4 sm:p-6 space-y-5">
        {status === 'finished' ? (
          <div className="rounded-3xl bg-white p-6 border border-periwinkle text-center space-y-4">
            <BearBadge size={120} showsStatus />
            <h2 className="text-2xl font-extrabold text-ink">
              You practised every care step!
            </h2>
            <p className="text-sm font-medium text-ink-soft">
              You and {store.companionName} can look at these steps again whenever you need to.
            </p>
            <div className="flex gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={leaveGame}
                className="rounded-2xl bg-periwinkle px-6 py-3 text-sm font-bold text-ink cursor-pointer"
              >
                Back to Play
              </button>
              <button
                type="button"
                onClick={() => {
                  stopClue();
                  setRound(0);
                  setPickedId(null);
                  setStatus('prompt');
                }}
                className="rounded-2xl bg-white px-5 py-3 text-sm font-bold text-ink border border-periwinkle cursor-pointer"
              >
                Play again
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="rounded-3xl bg-white p-5 border border-periwinkle flex flex-col sm:flex-row items-center gap-4">
              <BearBadge size={96} showsStatus />
              <div className="space-y-2 text-center sm:text-left flex-1">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-ink">
                    Remember game
                  </span>
                  <button
                    type="button"
                    onClick={() => speakClue(guidedReview
                      ? `${target.title}. ${target.detail}. Tell or show your grown-up how you will do this together.`
                      : `${target.detail}. Which care step matches? ${displayedChoices.map((item, i) => `Choice ${i + 1}. ${item.title}`).join('. ')}`)}
                    className="inline-flex min-h-11 items-center gap-1 rounded-full bg-mint-soft px-3 py-1 text-sm font-bold text-ink cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Listen
                  </button>
                </div>
                <p className="text-base font-bold text-ink">
                  “{target.detail}”
                </p>
                <p className="text-sm font-medium text-ink-soft">
                  {guidedReview ? 'Tell or show your grown-up how you will do this step together.' : 'Which care step matches? Choose one card.'}
                </p>
              </div>
            </div>

            {guidedReview ? (
              <div className="rounded-2xl bg-white border border-periwinkle p-5 space-y-4">
                <h3 className="text-xl font-extrabold text-ink">{target.title}</h3>
                <p className="text-base font-medium text-ink-soft">Ask your grown-up about anything you are unsure of.</p>
                {status !== 'correct' && (
                  <button type="button" onClick={() => handleSelect(target.id)} className="w-full min-h-14 rounded-2xl bg-periwinkle p-4 text-lg font-bold text-ink cursor-pointer">We practised this step</button>
                )}
              </div>
            ) : <div className="grid grid-cols-1 gap-3" role="group" aria-label="Choose the matching care step">
              {displayedChoices.map((item) => {
                const isSelected = pickedId === item.id;
                const isRight = status === 'correct' && item.id === target.id;
                const isWrong = status === 'tryAgain' && isSelected && item.id !== target.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={status === 'correct' || isWrong}
                    aria-pressed={isSelected}
                    onClick={() => handleSelect(item.id)}
                    className={`min-h-20 rounded-2xl p-5 text-left border-2 transition cursor-pointer disabled:cursor-default focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                      isRight
                        ? 'bg-mint-soft border-periwinkle-deep'
                        : isWrong
                        ? 'bg-coral-soft border-coral'
                        : 'bg-white border-periwinkle hover:border-periwinkle-deep'
                    }`}
                  >
                    <p className="flex items-center gap-3 text-lg font-extrabold text-ink"><ClipboardList className="h-6 w-6 shrink-0" aria-hidden="true" />{item.title}{isRight && <CheckCircle2 className="h-6 w-6 shrink-0 ml-auto" aria-hidden="true" />}</p>
                  </button>
                );
              })}
            </div>}

            {status === 'tryAgain' && (
              <div role="status" className="rounded-2xl bg-coral-soft border border-coral p-4 text-base font-bold text-ink">
                Listen to the care step again, then try another card. A grown-up can help.
              </div>
            )}

            {status === 'correct' && (
              <div role="status" className="rounded-2xl bg-mint-soft border border-periwinkle p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <p className="text-base font-extrabold text-ink">{guidedReview ? 'Thanks for practising together.' : `That matches “${target.title}”!`}</p>
                  <p className="text-base font-medium text-ink mt-1">{target.detail}</p>
                </div>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex min-h-12 shrink-0 items-center gap-1.5 rounded-2xl bg-periwinkle px-4 py-2.5 text-base font-bold text-ink cursor-pointer"
                >
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export const QuestHubView: React.FC<{
  openStory: () => void;
  openGame: () => void;
  openPrep: () => void;
  openDemos: () => void;
}> = ({ openStory, openGame, openPrep, openDemos }) => {
  const store = useCareStore();
  const prepDoneCount = store.prepPages.filter((p) => store.isStoryCleared(p.id)).length;

  return (
    <div className="max-w-5xl mx-auto px-4 py-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
      {/* Companion Column */}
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

      {/* Activities & To-Dos Column */}
      <div className="md:col-span-7 space-y-4">
        <FeelingsCheckIn />
        <button type="button" onClick={openDemos} className="w-full rounded-3xl bg-periwinkle p-5 text-left text-ink flex items-center gap-4 cursor-pointer hover:bg-periwinkle-strong">
          <span className="h-14 w-14 shrink-0 rounded-2xl bg-white/15 flex items-center justify-center"><Play size={26} aria-hidden="true" /></span>
          <span className="flex-1"><span className="block text-xl font-extrabold">Watch with {store.companionName}</span><span className="block text-sm mt-1 text-ink-soft">See the cuff, IV, mask and medicine in action.</span></span>
          <ArrowRight size={22} aria-hidden="true" />
        </button>
        {/* To-Dos Card */}
        <div className="rounded-3xl bg-white p-5 border border-periwinkle shadow-2xs space-y-3">
          <div>
            <h3 className="text-lg font-extrabold text-ink">To-dos</h3>
            <p className="text-xs font-medium text-ink-soft">
              Each finished to-do adds 2 stars toward badges.
            </p>
          </div>

          {store.doses.length === 0 ? (
            <p className="text-sm font-medium text-ink-soft">
              A grown-up has not added care steps yet.
            </p>
          ) : (
            <div className="divide-y divide-periwinkle-soft">
              {store.doses.map((dose: Dose) => {
                const done = dose.status === 'done';
                return (
                  <button
                    key={dose.id}
                    type="button"
                    disabled={done}
                    onClick={() => store.completeCareStep(dose.id)}
                    className="w-full py-3 flex items-start gap-3 text-left hover:bg-periwinkle-soft/60 rounded-xl px-2 transition cursor-pointer disabled:cursor-default"
                  >
                    {done ? (
                      <CheckCircle2 className="w-6 h-6 text-ink shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-6 h-6 text-ink-soft shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-base font-bold ${
                          done ? 'line-through text-ink-soft' : 'text-ink'
                        }`}
                      >
                        {dose.name}
                      </p>
                      {dose.detail && (
                        <p className="text-xs font-medium text-ink-soft mt-0.5">{dose.detail}</p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        done
                          ? 'bg-mint-soft text-ink'
                          : 'bg-coral-soft text-coral-ink'
                      }`}
                    >
                      {done ? 'Done' : '+2 ⭐'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Interactive Games List */}
        <div className="space-y-3">
          {store.prepGameEnabled && (
            <button
              type="button"
              onClick={openPrep}
              className="w-full rounded-3xl bg-white p-4 border-2 border-periwinkle hover:border-periwinkle-deep shadow-2xs flex items-center gap-3.5 text-left transition cursor-pointer"
            >
              <div className="w-12 h-12 rounded-2xl bg-periwinkle text-ink flex items-center justify-center shrink-0">
                <BriefcaseMedical className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-base font-extrabold text-ink">
                  Preparing for my operation
                </h4>
                <p className="text-xs font-medium text-ink-soft">
                  Meet scrubs, vitals, the cuff, the IV, and the mask.
                </p>
                <span className="text-[11px] font-bold text-ink-soft">
                  {prepDoneCount === store.prepPages.length
                    ? 'Finished'
                    : `${store.prepPages.length} pages`}
                </span>
              </div>
              <div className="w-9 h-9 rounded-full bg-mint-soft text-ink flex items-center justify-center shrink-0">
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          )}

          <button
            type="button"
            onClick={openStory}
            className="w-full rounded-3xl bg-white p-4 border-2 border-periwinkle hover:border-periwinkle-deep shadow-2xs flex items-center gap-3.5 text-left transition cursor-pointer"
          >
            <div className="w-12 h-12 rounded-2xl bg-periwinkle text-ink flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-base font-extrabold text-ink">
                {store.companionName}'s story
              </h4>
              <p className="text-xs font-medium text-ink-soft">
                {store.parentInstructions.length === 0
                  ? 'A short hello while care steps are on the way.'
                  : 'Explore your care steps, make choices, and practise with a grown-up.'}
              </p>
              <span className="text-[11px] font-bold text-ink-soft">
                {store.storyFinished ? 'Finished' : `${store.storyPages.length} pages`}
              </span>
            </div>
            <div className="w-9 h-9 rounded-full bg-mint-soft text-ink flex items-center justify-center shrink-0">
              <ArrowRight className="w-4 h-4" />
            </div>
          </button>

          <button
            type="button"
            onClick={openGame}
            className="w-full rounded-3xl bg-white p-4 border-2 border-periwinkle hover:border-periwinkle-deep shadow-2xs flex items-center gap-3.5 text-left transition cursor-pointer"
          >
            <div className="w-12 h-12 rounded-2xl bg-periwinkle text-ink flex items-center justify-center shrink-0">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-base font-extrabold text-ink">Remember game</h4>
              <p className="text-xs font-medium text-ink-soft">
                Read or listen, then match and practise your care steps.
              </p>
              <span className="text-[11px] font-bold text-ink-soft">
                {store.parentInstructions.length === 0
                  ? 'Waiting'
                  : `${store.parentInstructions.length} steps`}
              </span>
            </div>
            <div className="w-9 h-9 rounded-full bg-mint-soft text-ink flex items-center justify-center shrink-0">
              <ArrowRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export const QuestHomeView: React.FC<{
  renderRewardsTab: () => React.ReactNode;
}> = ({ renderRewardsTab }) => {
  const store = useCareStore();
  const [screen, setScreen] = useState<'hub' | 'story' | 'game' | 'prep' | 'rewards' | 'demos'>('hub');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [lockNote, setLockNote] = useState('');

  const childDisplay = store.childName.trim() || 'friend';

  const handleUnlockParent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!store.passwordMatches(passwordInput)) {
      setLockNote('That password does not match. (Default demo password: karebear)');
      return;
    }
    setPasswordInput('');
    setLockNote('');
    setShowPasswordModal(false);
    store.setChildModeUnlocked(false);
  };

  if (screen === 'demos') {
    return <StoryDemoLibrary onHome={() => setScreen('hub')} />;
  }

  if (screen === 'story') {
    return (
      <StoryGameView
        onHome={() => setScreen('hub')}
        onGame={() => setScreen('game')}
      />
    );
  }

  if (screen === 'game') {
    return <RememberGameView onHome={() => setScreen('hub')} />;
  }

  if (screen === 'prep') {
    return (
      <PracticeStoryView
        pages={store.prepPages}
        heading="Preparing for my operation"
        recordsProgress={true}
        doneTitle="You know these helpers"
        doneDetail="You met the clothes, the body checks, the cuff, the IV pole, and the anaesthesia mask. You can ask questions, hold a hand, and play this tour again."
        doneButton="Back to home"
        onLeave={() => setScreen('hub')}
        onDone={() => setScreen('hub')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="cozy-room" aria-hidden="true" />
      {/* Child Mode Top Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-periwinkle bg-periwinkle-soft">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-mint-soft flex items-center justify-center text-ink">
            <Heart className="w-4 h-4 fill-current" />
          </div>
          <h1 className="text-xl font-extrabold text-ink">Hi, {childDisplay}</h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setPasswordInput('');
            setLockNote('');
            setShowPasswordModal(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-ink border border-periwinkle hover:bg-mint-soft transition cursor-pointer"
          aria-label="Grown-up password"
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Grown-up</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        {screen === 'rewards' ? (
          renderRewardsTab()
        ) : (
          <QuestHubView
            openStory={() => setScreen('story')}
            openGame={() => setScreen('game')}
            openPrep={() => setScreen('prep')}
            openDemos={() => setScreen('demos')}
          />
        )}
      </main>

      {/* Child Bottom Tab Bar */}
      <nav
        aria-label="Child navigation"
        className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-periwinkle flex px-2 py-1.5"
      >
        <button
          type="button"
          onClick={() => setScreen('hub')}
          className={`flex-1 mx-1 py-2 rounded-full flex flex-col items-center justify-center gap-1 text-xs font-bold cursor-pointer transition-colors ${
            screen !== 'rewards' ? 'bg-lilac-soft text-ink' : 'text-ink-soft hover:bg-periwinkle-soft'
          }`}
        >
          <Sparkles className="w-5 h-5" />
          <span>Play</span>
        </button>
        <button
          type="button"
          onClick={() => setScreen('rewards')}
          className={`flex-1 mx-1 py-2 rounded-full flex flex-col items-center justify-center gap-1 text-xs font-bold cursor-pointer transition-colors ${
            screen === 'rewards' ? 'bg-lilac-soft text-ink' : 'text-ink-soft hover:bg-periwinkle-soft'
          }`}
        >
          <Star className="w-5 h-5" />
          <span>Rewards</span>
        </button>
      </nav>

      {/* Grown-up Password Modal */}
      {showPasswordModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="grownup-lock-title"
        >
          <form
            onSubmit={handleUnlockParent}
            className="w-full max-w-md rounded-3xl bg-periwinkle-soft p-6 border border-periwinkle shadow-xl space-y-4"
          >
            <h2 id="grownup-lock-title" className="text-2xl font-extrabold text-ink">
              Grown-up password
            </h2>
            <p className="text-sm font-medium text-ink-soft">
              Type the account password to open the parent view. (Demo password:{' '}
              <code className="font-bold text-ink">karebear</code>)
            </p>
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Password"
              className="w-full rounded-2xl bg-white px-4 py-3.5 text-base font-medium border border-periwinkle focus:outline-none focus:ring-2 focus:ring-ink"
              autoFocus
            />
            {lockNote && (
              <p className="text-xs font-bold text-coral-ink">{lockNote}</p>
            )}
            <div className="space-y-2 pt-1">
              <button
                type="submit"
                className="w-full rounded-2xl bg-periwinkle py-3.5 text-base font-bold text-ink hover:bg-periwinkle-strong transition cursor-pointer"
              >
                Open parent view
              </button>
              <button
                type="button"
                onClick={() => setShowPasswordModal(false)}
                className="w-full rounded-2xl bg-white py-3 text-sm font-bold text-ink border border-periwinkle cursor-pointer"
              >
                Stay here
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
