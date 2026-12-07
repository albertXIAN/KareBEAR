import React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useCareStore } from '../context/CareStoreContext.tsx';

export function StoryTranscriptToggle() {
  const { storyTranscriptVisible, setStoryTranscriptVisible } = useCareStore();
  const Icon = storyTranscriptVisible ? EyeOff : Eye;

  return (
    <button
      type="button"
      aria-expanded={storyTranscriptVisible}
      onClick={() => setStoryTranscriptVisible(!storyTranscriptVisible)}
      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-periwinkle bg-white px-3.5 py-1.5 text-sm font-bold text-ink hover:bg-mint-soft transition cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      <span>{storyTranscriptVisible ? 'Hide transcript' : 'Show transcript'}</span>
    </button>
  );
}
